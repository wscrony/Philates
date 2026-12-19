import { expect, test } from "@playwright/test";

for (const width of [1440, 375]) {
	test(`${width}px 화면에서 메뉴로 각 섹션에 이동할 수 있다`, async ({ page }) => {
		await page.setViewportSize({ width, height: 860 });
		await page.goto("/");
		await page.evaluate(() => document.fonts.ready);
		const heading = page.getByRole("heading", { level: 1 });
		await expect(heading).toContainText("Pilates");
		await expect(heading).toContainText("Rose");
		const menu = page.locator("#menu-toggle");
		const nav = page.locator("#navigation");
		for (const id of ["about", "programs", "studio", "faq"]) {
			if (width <= 800) {
				await expect(menu).toHaveAttribute("aria-expanded", "false");
				await menu.click();
				await expect(menu).toHaveAttribute("aria-expanded", "true");
			}
			await nav.locator(`a[href="#${id}"]`).click();
			if (width <= 800) await expect(menu).toHaveAttribute("aria-expanded", "false");
			await expect(page.locator(`#${id}`)).toBeInViewport();
		}
		const question = page.locator("#faq details").first();
		const initiallyOpen = await question.evaluate((item) => item.open);
		await question.locator("summary").press("Enter");
		await expect(question).toHaveJSProperty("open", !initiallyOpen);
		await question.locator("summary").press("Space");
		await expect(question).toHaveJSProperty("open", initiallyOpen);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
	});
}

test("대표 사진을 앞뒤로 넘길 수 있다", async ({ page }) => {
	await page.goto("/");
	const slides = page.locator("[data-slide]");
	await expect(slides).toHaveCount(3);
	const current = page.locator('[data-slide][aria-hidden="false"]');
	await expect(current).toHaveCount(1);
	const initial = await slides.evaluateAll((items) => items.findIndex((item) => item.ariaHidden === "false"));
	await page.locator("#hero-next").press("Enter");
	await expect(slides.nth(initial)).not.toHaveAttribute("aria-hidden", "false");
	await expect(current).toHaveCount(1);
	await page.locator("#hero-prev").click();
	await expect(slides.nth(initial)).toHaveAttribute("aria-hidden", "false");
	await expect(current).toHaveCount(1);
});

test("선택한 프로그램으로 상담을 시작하고 Esc로 닫을 수 있다", async ({ page }) => {
	await page.goto("/");
	const programs = page.locator("#programs button[data-program]");
	const details = page.locator("#program-dialog");
	const consult = page.locator("#consult-dialog");
	await expect(programs).toHaveCount(3);
	for (const program of await programs.all()) {
		await program.click();
		await expect(details).toBeVisible();
		await details.locator("[data-consult]").click();
		await expect(consult).toBeVisible();
		await expect(consult.locator("#interest")).toHaveValue(await program.getAttribute("data-program"));
		await page.keyboard.press("Escape");
		await expect(consult).toBeHidden();
	}
});

for (const denied of [false, true]) {
	test(`클립보드 권한 ${denied ? "거부" : "허용"} 시 상담 문구 복사를 처리한다`, async ({ page }) => {
		const errors = [];
		page.on("pageerror", (error) => errors.push(error.message));
		await page.setViewportSize({ width: 320, height: 568 });
		await page.addInitScript((denied) => {
			Object.defineProperty(navigator, "clipboard", {
				value: {
					async writeText(message) {
						window.copyAttempt = message;
						if (denied) throw new DOMException("Clipboard denied", "NotAllowedError");
					},
				},
			});
		}, denied);
		await page.goto("/");
		await page.locator("[data-consult]:visible").first().click();
		await page.locator("#interest").selectOption("private");
		await page.locator("#time").selectOption("평일 저녁");
		await page.locator("#question").fill("첫 수업은 어떻게 진행되나요?");
		await page.locator("#copy-message").click();
		await expect.poll(() => page.evaluate(() => window.copyAttempt)).toMatch(/프라이빗 레슨.*평일 저녁.*첫 수업/s);
		const status = page.getByRole("status");
		await expect(status).toBeInViewport({ ratio: 0.99 });
		if (denied) {
			await expect(status).toContainText("직접 복사");
			expect(await page.evaluate(() => window.getSelection().toString())).toContain("평일 저녁");
		} else {
			await expect(status).toContainText("복사했어요");
		}
		await page.locator("#interest").selectOption("");
		await expect(status).toBeEmpty();
		await expect(page.locator("#message")).toContainText("추천받고 싶어요");
		await page.locator("#consult-dialog .dismiss").click();
		await expect(page.locator("#consult-dialog")).toBeHidden();
		expect(errors).toEqual([]);
	});
}

test("스튜디오의 기구를 고르면 사진과 설명이 함께 바뀐다", async ({ page }) => {
	await page.goto("/#studio");
	const details = page.locator(".equipment details");
	for (const index of [1, 2, 0]) {
		const item = details.nth(index);
		await item.locator("summary").click();
		await expect(item.locator("p").first()).toBeVisible();
		await expect(item.locator("p").filter({ hasText: "수업 예시" })).toBeVisible();
		await expect(page.locator(".equipment details[open]")).toHaveCount(1);
		await expect(page.locator(".studio-photos img:visible")).toHaveAttribute(
			"alt",
			[/체어/, /리포머/, /래더 배럴/][index],
		);
	}
});

test("모바일에서 메뉴를 닫고 사진을 양쪽으로 넘길 수 있다", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/");
	const menu = page.locator("#menu-toggle");
	await menu.click();
	await page.keyboard.press("Escape");
	await expect(menu).toBeFocused();
	await expect(page.locator("#navigation")).toBeHidden();
	for (const [from, to, number] of [
		[100, 280, "03"],
		[280, 100, "01"],
	]) {
		await page.mouse.move(from, 550);
		await page.mouse.down();
		await page.mouse.move(to, 550, { steps: 5 });
		await page.mouse.up();
		await expect(page.locator("#current-slide")).toHaveText(number);
	}
});
