import { expect, test } from "@playwright/test";

for (const [width, height] of [
	[1440, 900],
	[390, 844],
]) {
	test(`Streamlit에서 ${width}px 화면 전체에 사이트와 상담 창을 표시한다`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		await page.goto("http://127.0.0.1:8512/academy/");
		const iframe = page.locator('iframe[title="st.iframe"]');
		const site = iframe.contentFrame();
		await expect(site.getByRole("heading", { level: 1 })).toContainText("Pilates");
		await expect(site.locator("#first-lesson .lesson-steps li")).toHaveCount(4);
		await expect(site.locator("#training .modules details")).toHaveCount(4);
		await expect(iframe).toHaveCSS("height", height + "px");
		await expect(iframe).toHaveCSS("width", width + "px");
		await expect(site.locator('[data-slide][aria-hidden="false"] img')).toHaveJSProperty("naturalWidth", 1830);
		if (width < 800) {
			await site.locator("#menu-toggle").click();
			await site.locator('#navigation a[href="#programs"]').click();
		} else {
			await site.locator('.hero-content a[href="#programs"]').click();
		}
		await expect(site.locator("#programs")).toBeInViewport();
		await site.locator('[data-program="duet"]').click();
		await expect(site.locator("#program-dialog .example-steps li")).toHaveCount(3);
		await site.locator("#program-dialog [data-consult]").click();
		await expect(site.locator("#message")).toContainText("듀엣 레슨");
		await expect(site.locator("#message")).toContainText("1인당 수강료");
	});
}
