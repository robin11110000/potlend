import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const previewHost = process.env.LOCUS_PREVIEW_HOST;
const apiProxyTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:8080';

export default defineConfig({
	plugins: [react()],
	server: {
		host: '0.0.0.0',
		// Bind to the sandbox-allocated port. Sourced from the config (not just
		// the `--port $PORT` CLI flag) so Vite re-derives the same port on every
		// restart — config-change reloads, `npm run dev`, supervisor revives —
		// and can never silently drift onto its default (5173) where the preview
		// proxy can't reach it. strictPort makes a genuine collision fail loudly.
		port: Number(process.env.PORT || '5173'),
		strictPort: true,
		allowedHosts: 'all',
		proxy: {
			'/api': apiProxyTarget,
		},
		hmr: previewHost
			? {
					host: previewHost,
					clientPort: 443,
					protocol: 'wss',
				}
			: undefined,
	},
});
