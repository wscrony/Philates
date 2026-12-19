import { expect, test } from "@playwright/test";

for (const id of ["heels", "knee", "march"]) {
	test(`Streamlit에서 ${id} 바로가기로 준비 안내와 해당 영상을 열고 재생한다`, async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto(`http://127.0.0.1:8512/academy/?guide=${id}`);
		const site = page.frameLocator('iframe[title="st.iframe"]');
		await expect(site.locator(".chair-setup")).toBeInViewport();
		const lesson = site.locator(`#${id}`);
		await expect(lesson).toBeVisible();
		const video = lesson.locator("video");
		await expect(video).toHaveJSProperty("paused", true);
		await lesson.locator("[data-play]").click();
		await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeGreaterThan(0);
		await expect(video).toHaveJSProperty("videoWidth", 1440);
		await expect(video).toHaveJSProperty("videoHeight", 1152);
		await video.evaluate((el) => {
			el.textTracks[0].mode = "hidden";
			el.currentTime = 28;
		});
		await expect.poll(() => video.evaluate((el) => el.textTracks[0].cues?.length ?? 0)).toBeGreaterThanOrEqual(16);
		await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeGreaterThan(28);
		await lesson.locator("[data-restart]").click();
		await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeLessThan(2);
		const pending = page.waitForEvent("download");
		await lesson.locator("a[download]").click();
		const file = await pending;
		expect(file.suggestedFilename()).toMatch(/\.mp4$/);
		expect(await file.failure()).toBeNull();
	});
}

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
