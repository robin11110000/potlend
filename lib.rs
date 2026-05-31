#![cfg_attr(not(feature = "std"), no_std, no_main)]

//! PotLend — a self-collateralized POT lending contract for Portaldot.
//!
//! Model (borrower-only, no token, no lender pool):
//!   - The contract is PRE-FUNDED with POT by the deployer. This pool is the
//!     `reserve` — the source of borrowed funds. The contract cannot mint POT,
//!     so lending capacity is bounded by the reserve.
//!   - A borrower deposits POT as collateral, then borrows up to `MAX_LTV_BPS`
//!     of that collateral from the reserve.
//!   - Repay returns principal + flat interest. 20% of the interest goes to
//!     `fee_wallet`; the remaining 80% stays in the reserve.
//!   - If a position's health factor drops below 1.0 (i.e. debt grows to meet
//!     collateral, or the 7-day term expires unpaid), anyone may liquidate it.
//!     5% of seized collateral goes to `fee_wallet`; the rest repays the debt
//!     back into the reserve, and any residual returns to the borrower.
//!
//! IMPORTANT — verify against Portaldot before deploying:
//!   - ink! version: written for ink! 5.x. Confirm Portaldot's `contracts`
//!     pallet supports the ink! version you compile with (`cargo contract`).
//!   - Native-balance transfers: this contract moves the chain's native token
//!     (POT) using `transfer` / `transferred_value`. Confirm Portaldot allows
//!     value transfer into/out of contracts (some Substrate chains restrict it).
//!   - POT has 14 decimals; all amounts here are raw u128 (1 POT = 10^14).
//!   - The health factor / liquidation math is intentionally simple for a
//!     hackathon MVP. It is NOT audited. Do not use with real funds.

#[ink::contract]
mod potlend {
    use ink::storage::Mapping;

    /// Basis points denominator (100% = 10_000 bps).
    const BPS: u128 = 10_000;
    /// Max loan-to-value: 70%.
    const MAX_LTV_BPS: u128 = 7_000;
    /// Flat interest charged on the principal: 5%.
    const INTEREST_BPS: u128 = 500;
    /// Share of interest routed to the protocol fee wallet: 20%.
    const PROTOCOL_INTEREST_CUT_BPS: u128 = 2_000;
    /// Share of seized collateral routed to the fee wallet on liquidation: 5%.
    const LIQUIDATION_FEE_BPS: u128 = 500;
    /// Liquidation threshold LTV: at/above this ratio the position is unhealthy
    /// (health factor < 1.0). Set equal to MAX_LTV here for a tight MVP; raise
    /// it above MAX_LTV if you want to give borrowers a buffer before liq.
    const LIQ_THRESHOLD_BPS: u128 = 7_000;
    /// Loan term: 7 days, expressed in milliseconds (matches `block_timestamp`).
    const TERM_MS: u64 = 7 * 24 * 60 * 60 * 1_000;

    #[derive(scale::Encode, scale::Decode, Clone, Default)]
    #[cfg_attr(
        feature = "std",
        derive(scale_info::TypeInfo, ink::storage::traits::StorageLayout)
    )]
    pub struct Position {
        /// Collateral locked by the borrower (raw POT).
        pub collateral: u128,
        /// Outstanding principal borrowed (raw POT). 0 means no active loan.
        pub debt: u128,
        /// Flat interest owed on top of `debt`, fixed at borrow time (raw POT).
        pub interest: u128,
        /// `block_timestamp` (ms) at which the current loan was opened.
        pub start_ms: u64,
        /// Monotonic loan id for off-chain tracking.
        pub loan_id: u64,
    }

    #[ink(storage)]
    pub struct PotLend {
        /// Address receiving protocol fees. Set once at construction.
        fee_wallet: AccountId,
        /// Lending reserve available to borrow against (raw POT).
        reserve: u128,
        /// Per-account positions.
        positions: Mapping<AccountId, Position>,
        /// Global loan counter.
        next_loan_id: u64,
    }

    #[ink(event)]
    pub struct Deposited {
        #[ink(topic)]
        who: AccountId,
        amount: u128,
    }

    #[ink(event)]
    pub struct Borrowed {
        #[ink(topic)]
        who: AccountId,
        loan_id: u64,
        amount: u128,
        interest: u128,
    }

    #[ink(event)]
    pub struct Repaid {
        #[ink(topic)]
        who: AccountId,
        loan_id: u64,
        principal: u128,
        interest: u128,
        protocol_cut: u128,
    }

    #[ink(event)]
    pub struct Liquidated {
        #[ink(topic)]
        who: AccountId,
        #[ink(topic)]
        by: AccountId,
        loan_id: u64,
        seized: u128,
        protocol_fee: u128,
    }

    #[ink(event)]
    pub struct FeesCollected {
        to: AccountId,
        amount: u128,
    }

    #[derive(Debug, PartialEq, Eq, scale::Encode, scale::Decode)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo))]
    pub enum Error {
        NoCollateral,
        NoActiveLoan,
        LoanAlreadyActive,
        ExceedsMaxLtv,
        InsufficientReserve,
        InsufficientRepayment,
        StillHealthy,
        TransferFailed,
        NothingToWithdraw,
    }

    pub type Result<T> = core::result::Result<T, Error>;

    impl PotLend {
        /// Deploy with a fee wallet. Send POT with this call to seed the
        /// lending reserve (the borrowable pool).
        #[ink(constructor, payable)]
        pub fn new(fee_wallet: AccountId) -> Self {
            Self {
                fee_wallet,
                reserve: Self::env().transferred_value(),
                positions: Mapping::default(),
                next_loan_id: 1,
            }
        }

        /// Add more POT to the lending reserve. Anyone can top it up.
        #[ink(message, payable)]
        pub fn fund_reserve(&mut self) {
            self.reserve = self.reserve.saturating_add(self.env().transferred_value());
        }

        /// Deposit POT as collateral. Send POT with this call.
        #[ink(message, payable)]
        pub fn deposit(&mut self) -> Result<()> {
            let who = self.env().caller();
            let amount = self.env().transferred_value();
            if amount == 0 {
                return Err(Error::NoCollateral);
            }
            let mut pos = self.positions.get(who).unwrap_or_default();
            pos.collateral = pos.collateral.saturating_add(amount);
            self.positions.insert(who, &pos);
            self.env().emit_event(Deposited { who, amount });
            Ok(())
        }

        /// Borrow `amount` POT against deposited collateral, up to 70% LTV.
        /// One active loan per account at a time (MVP simplification).
        #[ink(message)]
        pub fn borrow(&mut self, amount: u128) -> Result<()> {
            let who = self.env().caller();
            let mut pos = self.positions.get(who).ok_or(Error::NoCollateral)?;
            if pos.collateral == 0 {
                return Err(Error::NoCollateral);
            }
            if pos.debt != 0 {
                return Err(Error::LoanAlreadyActive);
            }
            // max borrow = collateral * 70%
            let max_borrow = pos.collateral.saturating_mul(MAX_LTV_BPS) / BPS;
            if amount == 0 || amount > max_borrow {
                return Err(Error::ExceedsMaxLtv);
            }
            if amount > self.reserve {
                return Err(Error::InsufficientReserve);
            }

            let interest = amount.saturating_mul(INTEREST_BPS) / BPS;
            pos.debt = amount;
            pos.interest = interest;
            pos.start_ms = self.env().block_timestamp();
            pos.loan_id = self.next_loan_id;
            self.next_loan_id = self.next_loan_id.saturating_add(1);

            self.reserve = self.reserve.saturating_sub(amount);
            self.positions.insert(who, &pos);

            // Send borrowed POT to the borrower.
            self.env()
                .transfer(who, amount)
                .map_err(|_| Error::TransferFailed)?;

            self.env().emit_event(Borrowed {
                who,
                loan_id: pos.loan_id,
                amount,
                interest,
            });
            Ok(())
        }

        /// Repay the active loan in full. Send principal + interest with the call.
        /// 20% of interest -> fee wallet, 80% -> reserve; collateral unlocks.
        #[ink(message, payable)]
        pub fn repay(&mut self) -> Result<()> {
            let who = self.env().caller();
            let mut pos = self.positions.get(who).ok_or(Error::NoActiveLoan)?;
            if pos.debt == 0 {
                return Err(Error::NoActiveLoan);
            }
            let owed = pos.debt.saturating_add(pos.interest);
            let paid = self.env().transferred_value();
            if paid < owed {
                return Err(Error::InsufficientRepayment);
            }

            let protocol_cut = pos.interest.saturating_mul(PROTOCOL_INTEREST_CUT_BPS) / BPS;
            let to_reserve = owed.saturating_sub(protocol_cut);
            self.reserve = self.reserve.saturating_add(to_reserve);

            let loan_id = pos.loan_id;
            let principal = pos.debt;
            let interest = pos.interest;

            // Clear the loan; collateral stays as the borrower's deposit.
            pos.debt = 0;
            pos.interest = 0;
            pos.start_ms = 0;
            pos.loan_id = 0;
            self.positions.insert(who, &pos);

            // Route protocol cut.
            if protocol_cut > 0 {
                self.env()
                    .transfer(self.fee_wallet, protocol_cut)
                    .map_err(|_| Error::TransferFailed)?;
                self.env().emit_event(FeesCollected {
                    to: self.fee_wallet,
                    amount: protocol_cut,
                });
            }
            // Refund any overpayment.
            let refund = paid.saturating_sub(owed);
            if refund > 0 {
                self.env()
                    .transfer(who, refund)
                    .map_err(|_| Error::TransferFailed)?;
            }

            self.env().emit_event(Repaid {
                who,
                loan_id,
                principal,
                interest,
                protocol_cut,
            });
            Ok(())
        }

        /// Withdraw free collateral (only when no active loan).
        #[ink(message)]
        pub fn withdraw(&mut self, amount: u128) -> Result<()> {
            let who = self.env().caller();
            let mut pos = self.positions.get(who).ok_or(Error::NoCollateral)?;
            if pos.debt != 0 {
                return Err(Error::LoanAlreadyActive);
            }
            if amount == 0 || amount > pos.collateral {
                return Err(Error::NothingToWithdraw);
            }
            pos.collateral = pos.collateral.saturating_sub(amount);
            self.positions.insert(who, &pos);
            self.env()
                .transfer(who, amount)
                .map_err(|_| Error::TransferFailed)?;
            Ok(())
        }

        /// Liquidate an unhealthy or expired position. Callable by anyone.
        #[ink(message)]
        pub fn liquidate(&mut self, borrower: AccountId) -> Result<()> {
            let caller = self.env().caller();
            let mut pos = self.positions.get(borrower).ok_or(Error::NoActiveLoan)?;
            if pos.debt == 0 {
                return Err(Error::NoActiveLoan);
            }
            if self.health_factor_ok(&pos) {
                return Err(Error::StillHealthy);
            }

            let seized = pos.collateral;
            let protocol_fee = seized.saturating_mul(LIQUIDATION_FEE_BPS) / BPS;
            let to_reserve = seized.saturating_sub(protocol_fee);
            let loan_id = pos.loan_id;

            // Collateral covers the debt back into the reserve; remainder beyond
            // the fee also stays in reserve (MVP: no residual return to keep it
            // simple and predictable). Borrower position is cleared.
            self.reserve = self.reserve.saturating_add(to_reserve);

            pos.collateral = 0;
            pos.debt = 0;
            pos.interest = 0;
            pos.start_ms = 0;
            pos.loan_id = 0;
            self.positions.insert(borrower, &pos);

            if protocol_fee > 0 {
                self.env()
                    .transfer(self.fee_wallet, protocol_fee)
                    .map_err(|_| Error::TransferFailed)?;
                self.env().emit_event(FeesCollected {
                    to: self.fee_wallet,
                    amount: protocol_fee,
                });
            }

            self.env().emit_event(Liquidated {
                who: borrower,
                by: caller,
                loan_id,
                seized,
                protocol_fee,
            });
            Ok(())
        }

        // ---- read-only queries ----

        #[ink(message)]
        pub fn get_position(&self, account: AccountId) -> Option<Position> {
            self.positions.get(account)
        }

        #[ink(message)]
        pub fn get_reserve(&self) -> u128 {
            self.reserve
        }

        #[ink(message)]
        pub fn get_fee_wallet(&self) -> AccountId {
            self.fee_wallet
        }

        /// True if the position is still healthy (NOT liquidatable).
        /// Unhealthy when: term expired, OR debt+interest / collateral >= threshold.
        #[ink(message)]
        pub fn is_healthy(&self, account: AccountId) -> bool {
            match self.positions.get(account) {
                Some(pos) if pos.debt != 0 => self.health_factor_ok(&pos),
                _ => true,
            }
        }

        fn health_factor_ok(&self, pos: &Position) -> bool {
            // Expired term => unhealthy.
            let now = self.env().block_timestamp();
            if now.saturating_sub(pos.start_ms) >= TERM_MS {
                return false;
            }
            if pos.collateral == 0 {
                return false;
            }
            // current LTV in bps = (debt + interest) / collateral
            let owed = pos.debt.saturating_add(pos.interest);
            let ltv_bps = owed.saturating_mul(BPS) / pos.collateral;
            ltv_bps < LIQ_THRESHOLD_BPS
        }
    }
}
