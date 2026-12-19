import { expect, test } from "@playwright/test";

for (const width of [320, 1440]) {
	test(`${width}px 화면에서 수업 안내와 교육 과정을 탐색할 수 있다`, async ({ page }) => {
		await page.setViewportSize({ width, height: 840 });
		await page.goto("/");
		await page.evaluate(() => document.fonts.ready);
		await expect(page.locator("#first-lesson .lesson-steps li")).toHaveCount(4);
		const modules = page.locator("#training .modules details");
		await expect(modules).toHaveCount(4);
		await expect(modules.first()).toHaveJSProperty("open", true);
		for (const id of ["first-lesson", "training"]) {
			if (width <= 800) await page.locator("#menu-toggle").click();
			await page.locator(`#navigation a[href="#${id}"]`).click();
			await expect(page.locator(`#${id}`)).toBeInViewport();
			if (id === "first-lesson") {
				const log = page.locator("#first-lesson .lesson-log");
				await log.locator("summary").click();
				await expect(log.locator("p")).toHaveCount(3);
				await expect(log.locator("p").last()).toBeVisible();
			} else {
				await modules.nth(1).locator("summary").click();
				await expect(modules.nth(1)).toHaveJSProperty("open", true);
			}
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
		}
	});
}

test("프로그램별 수업 예시와 안내 링크가 연결된다", async ({ page }) => {
	await page.goto("/");
	const dialog = page.locator("#program-dialog");
	const guide = dialog.locator("#program-guide");
	for (const name of ["private", "duet", "training"]) {
		await page.locator(`#programs [data-program="${name}"]`).click();
		await expect(dialog.locator(".example-steps li")).toHaveCount(3);
		const target = name === "training" ? "#training" : "#first-lesson";
		await expect(guide).toHaveAttribute("href", target);
		await guide.click();
		await expect(dialog).toBeHidden();
		await expect(page.locator(target)).toBeInViewport();
	}
});

test("FAQ에서 선택한 주제의 질문만 표시한다", async ({ page }) => {
	await page.goto("/");
	const topics = page.locator("#faq .faq-filters button[data-topic]");
	const groups = page.locator("#faq .faq-group");
	await expect(topics).toHaveCount(4);
	await expect(groups).toHaveCount(4);
	await expect(topics.first()).toHaveAttribute("aria-pressed", "true");
	for (const index of [1, 2, 3, 0]) {
		await topics.nth(index).click();
		await expect(topics.nth(index)).toHaveAttribute("aria-pressed", "true");
		await expect(page.locator('#faq .faq-filters button[aria-pressed="true"]')).toHaveCount(1);
		await expect(page.locator("#faq .faq-group:visible")).toHaveCount(1);
		await expect(groups.nth(index)).toBeVisible();
		await expect(groups.nth(index).locator("details")).toHaveCount(3);
	}
});

test("교육 과정 상담을 듀엣 수업으로 변경하면 상담 문구가 바뀐다", async ({ page }) => {
	await page.goto("/");
	await page.locator("#training [data-consult]").click();
	const dialog = page.locator("#consult-dialog");
	await expect(dialog).toBeVisible();
	const interest = dialog.locator("#interest");
	const message = dialog.locator("#message");
	await expect(interest).toHaveValue("training");
	await expect(message).toContainText("실습");
	await interest.selectOption("duet");
	await expect(message).toContainText("두 사람");
	await expect(message).not.toContainText("실습");
});
