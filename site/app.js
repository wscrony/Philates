const programs = {
	private: {
		label: "Private Lesson",
		audience: "처음 기구를 접하거나, 평소 어렵게 느꼈던 동작을 집중해서 배우고 싶은 분",
		curriculum: "매트에서 호흡과 자세를 살핀 뒤에 체어나 리포머를 사용해 중심을 유지하는 연습을 합니다.",
		format: "로즈 코치와 일대일로 수업하며 그날의 움직임에 맞춰 기구와 순서를 조절합니다.",
	},
	duet: {
		label: "Duet Lesson",
		audience: "친구나 가족과 함께 규칙적으로 운동을 시작하고 싶은 두 분",
		curriculum: "같은 주제의 동작을 각자의 속도로 익히고, 호흡에 맞춰 짧은 동작들을 이어 봅니다.",
		format: "두 분이 한 조로 참여하고 스프링 강도와 동작 범위는 각자에게 맞게 조절합니다.",
	},
	training: {
		label: "Teacher Training",
		audience: "필라테스 강사를 준비하거나 수업에서 동작을 설명하는 방법을 더 배우고 싶은 분",
		curriculum: "기본 동작을 분석하고, 다양한 자세를 관찰하며, 동작의 핵심을 말로 전달하는 방법을 배웁니다.",
		format: "코치의 시범을 따라 해 본 다음 짧은 수업을 직접 진행하고 피드백을 받습니다.",
	},
};

const menu = document.querySelector("#navigation");
const toggle = document.querySelector("#menu-toggle");
const links = [...menu.querySelectorAll("a")];
const sections = links.map((link) => document.querySelector(link.hash));

function setMenu(open) {
	if (open === menu.classList.contains("open")) return;
	menu.classList.toggle("open", open);
	toggle.setAttribute("aria-expanded", String(open));
	toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
}

toggle.addEventListener("click", () => {
	const open = !menu.classList.contains("open");
	setMenu(open);
	if (open) links[0].focus({ preventScroll: true });
});
document.addEventListener("click", (event) => {
	if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
	if (event.key === "Escape" && menu.classList.contains("open")) {
		setMenu(false);
		toggle.focus();
	}
});
document.addEventListener("focusin", (event) => {
	if (!event.target.closest(".header-inner")) setMenu(false);
});
matchMedia("(max-width: 800px)").addEventListener("change", () => setMenu(false));

function updateLocation() {
	const last = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
	const index = last
		? links.length - 1
		: sections.findLastIndex((section) => section.getBoundingClientRect().top <= window.innerHeight * 0.32);
	if (index < 0 || links[index].hasAttribute("aria-current")) return;
	menu.querySelector("[aria-current]")?.removeAttribute("aria-current");
	links[index].setAttribute("aria-current", "location");
}

window.addEventListener("scroll", updateLocation, { passive: true });
window.addEventListener("resize", updateLocation);
updateLocation();

const slides = [...document.querySelectorAll("[data-slide]")];
const gallery = document.querySelector(".hero-gallery");
let current = 0;
function moveSlide(delta) {
	slides[current].setAttribute("aria-hidden", "true");
	current = (current + slides.length + delta) % slides.length;
	slides[current].setAttribute("aria-hidden", "false");
	document.querySelector("#current-slide").textContent = String(current + 1).padStart(2, "0");
	document.querySelector(".progress").style.setProperty("--step", current * 100 + "%");
	document.querySelector("#slide-announcement").textContent =
		`${current + 1} / ${slides.length}. ${slides[current].querySelector("img").alt}`;
}

document.querySelector("#hero-prev").addEventListener("click", () => moveSlide(-1));
document.querySelector("#hero-next").addEventListener("click", () => moveSlide(1));

let startX;
gallery.addEventListener("pointerdown", (event) => {
	if (!event.isPrimary) return;
	gallery.setPointerCapture(event.pointerId);
	startX = event.clientX;
});
gallery.addEventListener("pointerup", (event) => {
	const delta = event.clientX - startX;
	if (event.isPrimary && Math.abs(delta) > 45) moveSlide(delta < 0 ? 1 : -1);
	startX = undefined;
});
gallery.addEventListener("pointercancel", () => {
	startX = undefined;
});
gallery.addEventListener("dragstart", (event) => event.preventDefault());

const photos = document.querySelectorAll(".studio-photos img");
document.querySelectorAll(".equipment details").forEach((detail, index) => {
	detail.addEventListener("toggle", () => {
		if (!detail.open) return;
		photos.forEach((photo, i) => {
			photo.hidden = i !== index;
		});
	});
});

const programDialog = document.querySelector("#program-dialog");
const consultDialog = document.querySelector("#consult-dialog");
const interest = document.querySelector("#interest");
const time = document.querySelector("#time");
const question = document.querySelector("#question");
const message = document.querySelector("#message");
const copyStatus = document.querySelector("#copy-status");

document.querySelectorAll("dialog").forEach((dialog) => {
	dialog.querySelector(".dismiss").addEventListener("click", () => dialog.close());
	dialog.addEventListener("click", (event) => {
		if (event.target === dialog) dialog.close();
	});
});

document.querySelectorAll("[data-program]").forEach((button) => {
	const id = button.dataset.program;
	const program = programs[id];
	const title = button.querySelector(".program-name").textContent.trim();
	interest.add(new Option(title, id));
	button.addEventListener("click", () => {
		programDialog.dataset.selection = id;
		document.querySelector("#selected-label").textContent = program.label;
		document.querySelector("#selected-title").textContent = title;
		document.querySelector("#audience").textContent = program.audience;
		document.querySelector("#curriculum").textContent = program.curriculum;
		document.querySelector("#format").textContent = program.format;
		programDialog.showModal();
	});
});

function composeMessage() {
	const course = interest.value
		? `${interest.selectedOptions[0].text}에 관심이 있어요.`
		: "제게 맞는 수업을 추천받고 싶어요.";
	const preference = time.value ? `${time.value}에 수업을 희망합니다.` : "";
	message.textContent = [
		"안녕하세요, 로즈 코치님!",
		course,
		preference,
		"가능한 일정과 수강료를 알려 주실 수 있을까요?",
		question.value.trim(),
	]
		.filter(Boolean)
		.join("\n");
	copyStatus.textContent = "";
}

document.querySelectorAll("[data-consult]").forEach((button) => {
	button.setAttribute("aria-haspopup", "dialog");
	button.addEventListener("click", () => {
		if (programDialog.open) {
			interest.value = programDialog.dataset.selection;
			programDialog.close();
		}
		composeMessage();
		consultDialog.showModal();
	});
});
consultDialog.addEventListener("input", composeMessage);

document.querySelector("#copy-message").addEventListener("click", async () => {
	try {
		await navigator.clipboard.writeText(message.textContent);
		copyStatus.textContent = "복사했어요. 코치에게 보낼 메시지에 붙여 넣어 주세요.";
	} catch {
		const selection = window.getSelection();
		selection.selectAllChildren(message);
		copyStatus.textContent = "자동 복사가 차단됐어요. 선택된 문구를 직접 복사해 주세요.";
	}
	copyStatus.scrollIntoView({ block: "nearest" });
});
