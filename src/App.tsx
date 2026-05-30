export default function App() {
  return (
    <div className="page">
      <a href="#main" className="skip">Skip to main content</a>

      <header className="nav">
        <div className="container nav-inner">
          <a href="#top" className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="1" y="1" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M5 9h8M5 6h8M5 12h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"/>
              </svg>
            </span>
            <span className="brand-name">PotLend</span>
            <span className="brand-tag mono">v0.1 · testnet</span>
          </a>
          <nav className="nav-links" aria-label="Primary">
            <a href="#mechanism">Mechanism</a>
            <a href="#fees">Fees</a>
            <a href="#risk">Risk</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a href="#cta" className="btn btn-ghost btn-sm">view demo</a>
        </div>
      </header>

      <main id="main">
        {/* HERO */}
        <section className="hero" id="top">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="eyebrow mono">
                <span className="dot" aria-hidden="true" />
                lending primitive · portaldot
              </div>
              <h1 className="display">
                borrow POT against POT.<br />
                <span className="mono numeric">7d · 5% · </span>on-chain.
              </h1>
              <p className="lede">
                a lending primitive for Portaldot. no token, no yield games, just the mechanism.
              </p>
              <div className="cta-row">
                <a href="#cta" className="btn btn-primary">view the demo →</a>
                <a href="#contract" className="btn btn-ghost">read the contract</a>
              </div>
              <dl className="hero-meta">
                <div>
                  <dt>max LTV</dt>
                  <dd className="mono numeric">70%</dd>
                </div>
                <div>
                  <dt>flat interest</dt>
                  <dd className="mono numeric">5.00%</dd>
                </div>
                <div>
                  <dt>term</dt>
                  <dd className="mono numeric">7 days</dd>
                </div>
                <div>
                  <dt>liq. trigger</dt>
                  <dd className="mono numeric">HF &lt; 1.0</dd>
                </div>
              </dl>
            </div>

            <aside className="panel hero-panel" aria-label="Live position preview">
              <header className="panel-head">
                <div className="panel-title">
                  <span className="status-dot" aria-hidden="true" />
                  position #5GrwvaEF…utQY
                </div>
                <span className="panel-sub mono">simulated · contract read pending</span>
              </header>

              <div className="panel-body">
                <div className="row">
                  <span className="row-label">collateral</span>
                  <span className="row-val mono numeric">1,000.00 POT</span>
                </div>
                <div className="row">
                  <span className="row-label">borrowed</span>
                  <span className="row-val mono numeric">650.00 POT</span>
                </div>
                <div className="row">
                  <span className="row-label">debt + interest</span>
                  <span className="row-val mono numeric">682.50 POT</span>
                </div>

                <div className="meter">
                  <div className="meter-head">
                    <span className="row-label">current LTV</span>
                    <span className="meter-val mono numeric">65.00%</span>
                  </div>
                  <div className="bar" role="img" aria-label="LTV bar at 65%, max 70%">
                    <div className="bar-fill" style={{ width: '65%' }} />
                    <div className="bar-marker" style={{ left: '70%' }} aria-hidden="true">
                      <span className="mono">70</span>
                    </div>
                  </div>
                </div>

                <div className="health">
                  <div>
                    <span className="row-label">health factor</span>
                    <div className="health-val mono numeric">1.31</div>
                  </div>
                  <div>
                    <span className="row-label">expires</span>
                    <div className="health-val mono numeric">5d 14h 22m</div>
                  </div>
                </div>

                <div className="panel-foot mono">
                  <span>portaldot://contract</span>
                  <span className="ellipsis">5GrwvaEF…utQY</span>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="section" id="mechanism">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow mono"><span className="dash" aria-hidden="true" />01 / mechanism</span>
              <h2 className="h2">three steps. one contract.</h2>
              <p className="section-lede">
                no order books, no rate curves, no governance theatre. the math is fixed and visible.
              </p>
            </div>

            <ol className="steps">
              <li className="step">
                <div className="step-num mono">01</div>
                <h3 className="step-title">deposit POT</h3>
                <p className="step-body">
                  send POT to the lending contract. it becomes your collateral, custodied by code, withdrawable on repay.
                </p>
                <div className="step-meta mono">
                  <span>min</span><span className="numeric">10 POT</span>
                </div>
              </li>
              <li className="step">
                <div className="step-num mono">02</div>
                <h3 className="step-title">borrow up to 70%</h3>
                <p className="step-body">
                  draw POT against your deposit at a fixed <span className="mono numeric">70%</span> LTV. the borrow arrives in the same transaction.
                </p>
                <div className="step-meta mono">
                  <span>max LTV</span><span className="numeric">70.00%</span>
                </div>
              </li>
              <li className="step">
                <div className="step-num mono">03</div>
                <h3 className="step-title">repay within 7 days</h3>
                <p className="step-body">
                  return principal + <span className="mono numeric">5%</span> flat. collateral unlocks. miss the window and liquidation triggers.
                </p>
                <div className="step-meta mono">
                  <span>interest</span><span className="numeric">5.00% flat</span>
                </div>
              </li>
            </ol>
          </div>
        </section>

        {/* FEES */}
        <section className="section section-alt" id="fees">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow mono"><span className="dash" aria-hidden="true" />02 / fee routing</span>
              <h2 className="h2">two paths. both auto-routed.</h2>
              <p className="section-lede">
                the protocol earns on repay and on liquidation. nothing else. nothing hidden. addresses are public.
              </p>
            </div>

            <div className="fee-grid">
              <article className="fee-card">
                <div className="fee-head">
                  <span className="fee-label mono">path A · repay</span>
                  <span className="fee-pct mono numeric">20%</span>
                </div>
                <p className="fee-body">
                  on successful repay, the borrower returns principal + 5% flat interest. <span className="mono numeric">20%</span> of that interest transfers to <span className="mono">PROTOCOL_FEE_WALLET</span>. the remaining <span className="mono numeric">80%</span> stays in the contract reserve.
                </p>
                <div className="fee-flow mono">
                  <div className="flow-row">
                    <span>borrower</span>
                    <span className="flow-arrow" aria-hidden="true">──▶</span>
                    <span>contract</span>
                  </div>
                  <div className="flow-row indented">
                    <span className="flow-leg" aria-hidden="true">└─</span>
                    <span className="numeric">80% interest</span>
                    <span className="flow-arrow" aria-hidden="true">▶</span>
                    <span>contract reserve</span>
                  </div>
                  <div className="flow-row indented">
                    <span className="flow-leg" aria-hidden="true">└─</span>
                    <span className="numeric">20% interest</span>
                    <span className="flow-arrow" aria-hidden="true">▶</span>
                    <span>fee wallet</span>
                  </div>
                </div>
              </article>

              <article className="fee-card">
                <div className="fee-head">
                  <span className="fee-label mono">path B · liquidate</span>
                  <span className="fee-pct mono numeric">5%</span>
                </div>
                <p className="fee-body">
                  if a position's health factor drops below <span className="mono numeric">1.0</span> or expires unpaid, anyone can call <span className="mono">liquidate()</span>. <span className="mono numeric">5%</span> of seized collateral goes to the protocol; the rest covers the outstanding debt.
                </p>
                <div className="fee-flow mono">
                  <div className="flow-row">
                    <span>position</span>
                    <span className="flow-arrow" aria-hidden="true">──▶</span>
                    <span>liquidator</span>
                  </div>
                  <div className="flow-row indented">
                    <span className="flow-leg" aria-hidden="true">└─</span>
                    <span className="numeric">95% collateral</span>
                    <span className="flow-arrow" aria-hidden="true">▶</span>
                    <span>debt repay</span>
                  </div>
                  <div className="flow-row indented">
                    <span className="flow-leg" aria-hidden="true">└─</span>
                    <span className="numeric">5% collateral</span>
                    <span className="flow-arrow" aria-hidden="true">▶</span>
                    <span>fee wallet</span>
                  </div>
                </div>
              </article>
            </div>

            <div className="fee-foot mono" id="contract">
              <span className="fee-foot-label">PROTOCOL_FEE_WALLET</span>
              <span className="fee-foot-val numeric">5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY</span>
              <a href="#cta" className="fee-foot-link">verify on explorer →</a>
            </div>
          </div>
        </section>

        {/* RISK */}
        <section className="section" id="risk">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow mono"><span className="dash" aria-hidden="true" />03 / risk</span>
              <h2 className="h2">what can go wrong, plainly.</h2>
              <p className="section-lede">
                Borrowing is custodial in code, not custodial in trust. Read this section. It is not marketing.
              </p>
            </div>

            <div className="risk-grid">
              <div className="risk-item">
                <div className="risk-key mono">liquidation threshold</div>
                <div className="risk-val mono numeric">HF &lt; 1.0</div>
                <p className="risk-body">
                  If your position's health factor drops below 1.0 — through price movement against your collateral or an expired term — the position becomes liquidatable. Any caller can trigger it on-chain.
                </p>
              </div>
              <div className="risk-item">
                <div className="risk-key mono">expiry behaviour</div>
                <div className="risk-val mono numeric">T + 7d 00h</div>
                <p className="risk-body">
                  At exactly 7 days from borrow, the loan enters expired state. Unpaid expired loans are liquidatable regardless of LTV. There is no grace period.
                </p>
              </div>
              <div className="risk-item">
                <div className="risk-key mono">interest accrual</div>
                <div className="risk-val mono numeric">5.00% flat</div>
                <p className="risk-body">
                  Interest is flat, not compounding, and computed against the borrowed principal at origination. Early repayment owes the full 5%. There is no rebate.
                </p>
              </div>
              <div className="risk-item">
                <div className="risk-key mono">collateral asset</div>
                <div className="risk-val mono numeric">POT only</div>
                <p className="risk-body">
                  Self-collateralized: both sides of the loan are POT. This eliminates price-oracle risk between assets but exposes you to POT-network risk in full.
                </p>
              </div>
              <div className="risk-item">
                <div className="risk-key mono">audit status</div>
                <div className="risk-val mono numeric">unaudited</div>
                <p className="risk-body">
                  The contract has not been audited. It is a hackathon submission running on Portaldot testnet. Do not deposit production-value funds.
                </p>
              </div>
              <div className="risk-item">
                <div className="risk-key mono">protocol upgrades</div>
                <div className="risk-val mono numeric">no upgrade path planned</div>
                <p className="risk-body">
                  The deployed contract has no admin keys, no upgrade path, no pause function. The behaviour you read in source is the behaviour you get, indefinitely.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section section-alt" id="faq">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow mono"><span className="dash" aria-hidden="true" />04 / faq</span>
              <h2 className="h2">the questions that come up.</h2>
            </div>

            <div className="faq">
              <details>
                <summary>
                  <span>Why no token?</span>
                  <span className="faq-icon" aria-hidden="true">+</span>
                </summary>
                <div className="faq-body">
                  Tokens introduce governance, vesting, distribution, and a class of speculative pressure that has nothing to do with the lending mechanism. The protocol earns fees in POT. That's the model.
                </div>
              </details>
              <details>
                <summary>
                  <span>Why borrower-only? Where's the lender side?</span>
                  <span className="faq-icon" aria-hidden="true">+</span>
                </summary>
                <div className="faq-body">
                  There is no lender pool. The contract holds deposited POT as collateral and lends from its reserve. On repay, principal and interest are transferred back — interest is split between the protocol fee wallet and the reserve. It's a self-collateralized loan, structurally closer to a stablecoin CDP than to Aave. No depositors to underwrite, no yield to advertise.
                </div>
              </details>
              <details>
                <summary>
                  <span>What happens if I don't repay in 7 days?</span>
                  <span className="faq-icon" aria-hidden="true">+</span>
                </summary>
                <div className="faq-body">
                  At T+7 days the position is liquidatable by anyone. Your collateral is seized, debt is settled from it, the protocol takes 5%, and any residue returns to your address. No emails, no warnings, no cure period.
                </div>
              </details>
              <details>
                <summary>
                  <span>How are fees collected? Can the team rug them?</span>
                  <span className="faq-icon" aria-hidden="true">+</span>
                </summary>
                <div className="faq-body">
                  Both fee paths route directly to <span className="mono">PROTOCOL_FEE_WALLET</span> in the same transaction as repay or liquidation. The wallet is a public address. The contract has no admin function to redirect it.
                </div>
              </details>
              <details>
                <summary>
                  <span>Where is the contract address?</span>
                  <span className="faq-icon" aria-hidden="true">+</span>
                </summary>
                <div className="faq-body">
                  In the GitHub README, in this page's footer, and on the Portaldot block explorer. We keep one source of truth and link out to it. If you're seeing a different address anywhere, it isn't us.
                </div>
              </details>
              <details>
                <summary>
                  <span>Is there a mobile app?</span>
                  <span className="faq-icon" aria-hidden="true">+</span>
                </summary>
                <div className="faq-body">
                  No. It's a Substrate contract. Bring your own wallet.
                </div>
              </details>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="section cta-section" id="cta">
          <div className="container cta-inner">
            <div>
              <span className="eyebrow mono"><span className="dash" aria-hidden="true" />05 / try it</span>
              <h2 className="h2">watch the demo. read the source.</h2>
              <p className="section-lede">
                This is a working MVP on Portaldot testnet — not a launch, not a waitlist. Two links. Both end somewhere real.
              </p>
            </div>
            <div className="cta-actions">
              <a href="#" className="btn btn-primary btn-lg">view the demo →</a>
              <a href="#" className="btn btn-ghost btn-lg">read the contract on GitHub</a>
              <div className="cta-meta mono">
                <span>contract</span>
                <span className="numeric">5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="brand-mark" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
                <rect x="1" y="1" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M5 9h8M5 6h8M5 12h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"/>
              </svg>
            </span>
            <span>PotLend</span>
            <span className="mono footer-tag">portaldot testnet · unaudited</span>
          </div>
          <div className="footer-links">
            <a href="#mechanism">mechanism</a>
            <a href="#fees">fees</a>
            <a href="#risk">risk</a>
            <a href="#faq">faq</a>
            <a href="#cta">github</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
