import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './tests/e2e',
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? 'github' : 'list',
	use: {
		baseURL: 'http://localhost:4322',
		trace: 'on-first-retry',
	},
	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] },
		},
	],
	webServer: process.env.PLAYWRIGHT_EXTERNAL_SERVER
		? undefined
		: {
				command: 'node ./node_modules/astro/bin/astro.mjs preview --port 4322',
				url: 'http://localhost:4322',
				reuseExistingServer: false,
				timeout: 30_000,
			},
});
