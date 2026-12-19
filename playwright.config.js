import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
	testDir: "tests",
	use: {
		baseURL,
		channel: process.env.BROWSER_CHANNEL || "chrome",
		reducedMotion: "reduce",
	},
	webServer: { command: "npm run dev", url: baseURL, reuseExistingServer: true },
});
