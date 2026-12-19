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

test("사진을 가리는 배지 없이 시니어 안내 하단에 제작 정보를 모아 둔다", async ({ page }) => {
	await page.goto("/");
	await expect(page.locator(".invite-photo")).toHaveText("");
	await page.locator(".senior-invite").click();
	await expect(page.locator("#welcome figcaption, #visit figcaption")).toHaveCount(0);
	await expect(page.locator("footer .media-note")).toContainText("컴퓨터로 합성한 음성");
});

test("동작을 고르면 해당 자세 사진과 세 단계 설명만 표시된다", async ({ page }) => {
	await page.goto("/senior.html#chair");
	await expect(page.locator("#heels")).toBeVisible();
	for (const id of ["knee", "march", "heels"]) {
		const button = page.locator(`.move-options button[aria-controls="${id}"]`);
		await button.click();
		await expect(button).toHaveAttribute("aria-pressed", "true");
		await expect(page.locator('.move-options [aria-pressed="true"]')).toHaveCount(1);
		const active = page.locator("#movement article:visible");
		await expect(active).toHaveAttribute("id", id);
		await active.getByText("사진으로 두 자세 비교하기", { exact: true }).click();
		await expect(active.locator("img")).toBeVisible();
		await expect(active.locator("img")).toHaveAttribute("src", `images/seated-${id}.webp`);
		await expect(active.locator("img")).toHaveJSProperty("naturalWidth", 1440);
		await expect(active.locator("img")).toHaveJSProperty("naturalHeight", 860);
		await expect(active.locator("li")).toHaveCount(3);
	}
});

test("동작별로 음성과 한국어 자막이 있는 영상을 직접 재생하고 동작을 바꾸면 이전 영상이 멈춘다", async ({ page }) => {
	await page.goto("/senior.html");
	await page.getByRole("link", { name: "의자 운동 따라하기" }).click();
	let previous;
	for (const id of ["heels", "knee", "march"]) {
		if (previous) {
			await page.locator(`.move-options [aria-controls="${id}"]`).click();
			await expect(previous).toHaveJSProperty("paused", true);
		}
		const lesson = page.locator(`#${id}`);
		const video = lesson.locator("video");
		await expect(lesson.locator(".lesson-info")).toContainText("한국어 음성 · 한글 자막");
		await expect(video).toHaveJSProperty("autoplay", false);
		await expect(video).toHaveJSProperty("paused", true);
		await expect(video).toHaveAttribute("preload", "none");
		await expect(video).toHaveAttribute("poster", `videos/${id}.webp?v=5`);
		await expect(video).toHaveAttribute("src", `videos/${id}.mp4?v=5`);
		await expect(lesson.locator("a[download]")).toHaveAttribute("href", `videos/${id}.mp4?v=5`);
		await lesson.locator("[data-play]").click();
		await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeGreaterThan(0);
		expect(await video.evaluate((el) => el.duration)).toBeGreaterThan(30);
		expect(await video.evaluate((el) => el.captureStream().getAudioTracks().length)).toBeGreaterThan(0);
		const captions = video.locator('track[kind="captions"][srclang="ko"]');
		await expect(captions).toHaveJSProperty("default", false);
		await captions.evaluate((el) => {
			el.track.mode = "hidden";
		});
		await expect.poll(() => captions.evaluate((el) => el.track.cues?.length ?? 0)).toBeGreaterThan(0);
		previous = video;
	}
});

test("미리보기에서는 발을 가리지 않고 재생 후 기본 영상 조작을 제공한다", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/senior.html?move=knee#chair");
	const cover = page.getByRole("button", { name: "한쪽 무릎 펴기 따라하기 영상 재생" });
	const video = page.locator("#knee-video");
	await expect(video).toHaveJSProperty("controls", false);
	await cover.press("Enter");
	await expect(cover).toHaveCount(0);
	await expect(video).toHaveJSProperty("controls", true);
	await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeGreaterThan(0);
	await expect(page.locator("#knee [data-play]")).toBeFocused();
	await page.keyboard.press("Space");
	await expect(video).toHaveJSProperty("paused", true);
});

test("의자 운동의 느린 재생과 다시 시작이 작동하고 리포머 영상과 동시에 재생되지 않는다", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 720 });
	await page.goto("/senior.html#chair");
	const video = page.locator("#heels-video");
	const play = page.locator("#heels [data-play]");
	const slow = page.locator("#heels [data-slow]");
	await slow.click();
	await expect(slow).toHaveAttribute("aria-pressed", "true");
	await play.click();
	await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeGreaterThan(0);
	await expect(video).toHaveJSProperty("playbackRate", 0.75);
	await slow.click();
	await expect(video).toHaveJSProperty("playbackRate", 1);
	// Python's static preview does not support byte ranges. Let it play before rewinding.
	await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeGreaterThan(1.5);
	await play.click();
	await expect(video).toHaveJSProperty("paused", true);
	await page.locator("#heels [data-restart]").click();
	await expect(video).toHaveJSProperty("paused", false);
	await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeLessThan(1);
	await page.locator("#film-play").click();
	await expect(video).toHaveJSProperty("paused", true);
	// Wait for the reformer's first frame before resuming through the native video API.
	await expect.poll(() => page.locator("#film").evaluate((el) => el.currentTime)).toBeGreaterThan(0);
	await video.evaluate((el) => el.play());
	await expect(video).toHaveJSProperty("paused", false);
	await expect(page.locator("#film")).toHaveJSProperty("paused", true);
});

test("큰 글씨를 켜면 영상 밖에도 음성과 맞는 큰 자막이 표시된다", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 720 });
	await page.goto("/senior.html?move=knee#chair");
	const panel = page.locator("#knee .large-captions");
	await expect(panel).toBeHidden();
	await page.locator("#text-size").click();
	await expect(panel).toBeVisible();
	await page.locator("#knee [data-play]").click();
	await expect(panel).toContainText("한쪽씩 무릎을 펴");
	await page.locator("#knee [data-play]").click();
	await expect(panel).toContainText("한쪽씩 무릎을 펴");
	await page.locator("#text-size").click();
	await expect(panel).toBeHidden();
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
	await expect(site.locator("#heels img")).toHaveJSProperty("naturalWidth", 1440);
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
	await page.locator("#march [data-play]").click();
	await expect(button).toContainText("듣기");
	await expect(page.locator("#march-video")).toHaveJSProperty("paused", false);
	await button.click();
	await expect(page.locator("#march-video")).toHaveJSProperty("paused", true);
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
