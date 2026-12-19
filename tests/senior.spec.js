import { expect, test } from "@playwright/test";

for (const width of [320, 1440]) {
	test(`${width}px에서 시니어 안내로 이동하고 큰 글씨 설정을 유지한다`, async ({ page }) => {
		await page.setViewportSize({ width, height: 840 });
		await page.goto("/");
		const link = page.locator(".hero").getByRole("link", { name: "시니어 첫 수업" });
		await expect(link).toBeInViewport();
		await link.click();
		await expect(page.locator("#welcome-title")).toContainText("시니어");
		const button = page.locator("#text-size");
		const size = () =>
			page
				.locator("#heels li")
				.first()
				.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
		const initial = await size();
		await expect(button).toHaveAttribute("aria-pressed", "false");
		await button.press("Enter");
		await expect(button).toHaveAttribute("aria-pressed", "true");
		await expect.poll(size).toBeGreaterThan(initial);
		await page.reload();
		await expect(button).toHaveAttribute("aria-pressed", "true");
		await expect.poll(size).toBeGreaterThan(initial);
		await page.evaluate(() => document.fonts.ready);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
		await page.locator(".brand").click();
		await expect(button).toHaveAttribute("aria-pressed", "true");
		await button.click();
		await expect(button).toHaveAttribute("aria-pressed", "false");
	});
}

test("동작을 고르면 해당 그림과 세 단계 설명만 표시된다", async ({ page }) => {
	await page.goto("/senior.html#chair");
	await expect(page.locator("#heels")).toBeVisible();
	for (const id of ["knee", "march", "heels"]) {
		const button = page.locator(`.move-options button[aria-controls="${id}"]`);
		await button.click();
		await expect(button).toHaveAttribute("aria-pressed", "true");
		await expect(page.locator('.move-options [aria-pressed="true"]')).toHaveCount(1);
		const active = page.locator("#movement article:visible");
		await expect(active).toHaveAttribute("id", id);
		await expect(active.locator("img")).toHaveJSProperty("naturalWidth", 680);
		await expect(active.locator("li")).toHaveCount(3);
	}
});

test("리포머 영상은 직접 재생하고 절반 속도와 보통 속도를 전환할 수 있다", async ({ page }) => {
	await page.goto("/senior.html#reformer");
	const film = page.locator("#film");
	const play = page.locator("#film-play");
	const slow = page.locator("#film-slow");
	await expect(film).toHaveJSProperty("paused", true);
	await play.click();
	await expect.poll(() => film.evaluate((video) => video.currentTime)).toBeGreaterThan(0);
	await slow.click();
	await expect(slow).toHaveAttribute("aria-pressed", "true");
	await expect(film).toHaveJSProperty("playbackRate", 0.5);
	await slow.click();
	await expect(slow).toHaveAttribute("aria-pressed", "false");
	await expect(film).toHaveJSProperty("playbackRate", 1);
	await play.click();
	await expect(film).toHaveJSProperty("paused", true);
});

test("가족을 위한 질문을 선택하고 해제하면 최종 문의 문구만 복사된다", async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(navigator, "clipboard", {
			value: {
				async writeText(text) {
					window.copied = text;
				},
			},
		});
	});
	await page.goto("/senior.html#inquiry");
	const questions = page.locator("#questions");
	const message = page.locator("#message");
	await expect(message).not.toContainText("가족");
	await questions.getByRole("radio", { name: "가족을 위해" }).check();
	await expect(message).toContainText("가족");
	const chair = questions.getByRole("checkbox", { name: "의자에 앉아서 시작하기" });
	await chair.check();
	await questions.getByRole("checkbox", { name: "계단과 엘리베이터" }).check();
	await expect(message).toContainText("일반 의자");
	await expect(message).toContainText("엘리베이터");
	await chair.uncheck();
	await expect(message).not.toContainText("일반 의자");
	await expect(message).toContainText("엘리베이터");
	await page.locator("#copy-message").click();
	await expect(page.locator("#copy-status")).toContainText("복사했어요");
	expect(await page.evaluate(() => window.copied)).toBe(await message.textContent());
});

test("큰 글씨 안내장을 PDF로 내려받을 수 있다", async ({ page }) => {
	await page.goto("/senior.html#visit");
	const link = page.locator("#visit a[download]");
	await expect(link).toHaveAttribute("href", "senior-guide.pdf");
	const pending = page.waitForEvent("download");
	await link.click();
	const file = await pending;
	expect(file.suggestedFilename()).toMatch(/\.pdf$/);
	expect(await file.failure()).toBeNull();
});

test("Streamlit 시니어 바로가기에서 안내 페이지와 PDF가 열린다", async ({ page }) => {
	test.skip(!process.env.STREAMLIT_TEST, "로컬 Streamlit 서버가 필요합니다.");
	await page.goto("http://127.0.0.1:8512/academy/?guide=senior#chair");
	const site = page.frameLocator('iframe[title="st.iframe"]');
	await expect(site.locator("#welcome-title")).toContainText("시니어");
	await expect(site.locator("#heels img")).toHaveJSProperty("naturalWidth", 680);
	const url = await site.locator("#visit a[download]").evaluate((link) => link.href);
	const response = await page.request.get(url);
	expect(response.ok()).toBe(true);
	expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("음성은 주의사항과 선택한 동작만 읽고 다른 동작을 고르면 멈춘다", async ({ page }) => {
	await page.addInitScript(() => {
		window.spoken = [];
		Object.defineProperty(window, "speechSynthesis", {
			value: {
				speak(line) {
					window.spoken.push(line.text);
					window.currentLine = line;
				},
				cancel() {
					window.currentLine = null;
				},
			},
		});
	});
	await page.goto("/senior.html#chair");
	const button = page.locator("#read-aloud");
	await page.locator('[aria-controls="march"]').click();
	await button.click();
	await expect(button).toContainText("멈추기");
	const narration = await page.evaluate(() => {
		for (let i = 0; i < 30 && window.currentLine; i++) window.currentLine.onend();
		return window.spoken.join("\n");
	});
	expect(narration).toMatch(/의자.*의료진.*발 번갈아 들기.*오른발/s);
	expect(narration).not.toMatch(/뒤꿈치 들기|무릎 펴기|수강료/);
	await expect(button).toContainText("듣기");
	await button.click();
	await page.locator('[aria-controls="heels"]').click();
	await expect(button).toContainText("듣기");
	expect(await page.evaluate(() => window.currentLine)).toBeNull();
});

test("브라우저의 저장 기능과 음성이 없어도 큰 글씨와 기구 안내를 제공한다", async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(window, "localStorage", {
			get() {
				throw new DOMException("Blocked", "SecurityError");
			},
		});
		Object.defineProperty(window, "speechSynthesis", { value: undefined });
	});
	await page.goto("/senior.html");
	await page.locator("#text-size").click();
	await expect(page.locator("#text-size")).toHaveAttribute("aria-pressed", "true");
	await expect(page.locator("#read-aloud")).toBeHidden();
	await expect(page.locator("#film-guide")).toContainText("스프링");
	await page.locator('[aria-controls="knee"]').click();
	await expect(page.locator("#knee")).toBeVisible();
});
