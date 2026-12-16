// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
	output: 'server',
	adapter: vercel({
		webAnalytics: { enabled: true },
	}),
	vite: {
		server: {
			proxy: {
				'/api': 'http://localhost:3000',
			},
		},
	},
});
