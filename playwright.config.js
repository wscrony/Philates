import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";
const servers = [{ command: "npm run dev", url: baseURL, reuseExistingServer: true }];
const streamlit = process.env.STREAMLIT_TEST === "1";

if (streamlit) {
	servers.push({
		command:
			"python -m streamlit run streamlit_app.py --server.headless=true --server.address=127.0.0.1 " +
			"--server.port=8512 --server.baseUrlPath=academy",
		url: "http://127.0.0.1:8512/academy/_stcore/health",
	});
}

export default defineConfig({
	testDir: "tests",
	testIgnore: streamlit ? [] : ["**/streamlit.spec.js"],
	// Avoid resetting parallel asset requests on the local Python preview server.
	workers: 1,
	use: {
		baseURL,
		channel: process.env.BROWSER_CHANNEL || "chrome",
		reducedMotion: "reduce",
	},
	webServer: servers,
});
