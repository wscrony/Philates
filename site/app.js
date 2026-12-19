const programs = {
	private: {
		label: "Private Lesson",
		audience:
			"로즈 코치와 단둘이 한 가지 주제를 깊이 다룹니다. 처음 쓰는 기구에서 천천히 반복하거나, 익숙한 동작에서 매번 힘이 들어가는 부분을 자세히 살펴볼 수 있어요.",
		example: "수업 예시 · 팔을 뻗을 때 어깨에 힘이 든다면",
		steps: [
			"매트에 누워 천장을 향해 팔을 뻗어요. 손끝이 멀어질 때 어깨와 등이 매트에서 언제 떨어지는지 살펴봅니다.",
			"리포머의 손잡이를 잡고 팔을 내렸다 올려 봅니다. 코치와 함께 팔을 움직이는 범위를 줄여 보고, 숨을 멈추는 지점이 달라졌는지 비교해요.",
			"서서 높은 곳에 손을 뻗는 동작으로 돌아갑니다. 어떤 설명이 가장 쉽게 떠오르는지 골라 일상에서 기억할 한 문장으로 정리합니다.",
		],
		reflection:
			"평소 어떤 동작에서 유독 힘이 드나요? 한 동작을 반복할 때 말로 설명을 듣는 편과 시범을 먼저 보는 편 중 어느 쪽이 더 편한가요?",
		inquiry: "첫 수업이 가능한 날짜와 한 회 수업 시간, 일대일 수강료가 궁금합니다.",
		placeholder: "예) 기구부터 배울 수 있나요?",
	},
	duet: {
		label: "Duet Lesson",
		audience:
			"가족이나 친구와 함께 한 명의 코치에게 배우는 2인 수업입니다. 함께 하고 싶은 주제를 정한 뒤 동작의 크기, 반복 횟수와 쉬는 시점을 각자에게 맞춥니다.",
		example: "수업 예시 · 두 사람의 운동 경험이 다르다면",
		steps: [
			"두 분 모두 매트에 앉아 몸통을 좌우로 기울여 봅니다. 각자 어느 방향이 편한지, 바닥을 짚은 손에 힘이 얼마나 실리는지 이야기합니다.",
			"체어에서는 처음 배우는 분이 짧은 범위에서 페달의 반응을 익혀요. 경험이 있는 분은 페달을 올리고 내리는 시간을 같게 맞춰 봅니다.",
			"다시 매트에서 같은 동작을 합니다. 한 분은 손으로 바닥을 짚는 힘을, 다른 분은 돌아오는 속도를 살피며 각자의 연습 주제를 정리해요.",
		],
		reflection:
			"두 분이 각각 해 본 운동과 함께 배우고 싶은 동작은 무엇인가요? 두 사람 모두 꾸준히 올 수 있는 요일도 정해 보세요.",
		inquiry: "두 사람이 함께 시작할 수 있는 일정과 1인당 수강료, 한 명만 결석할 때의 규정이 궁금합니다.",
		placeholder: "예) 한 명만 초보여도 될까요?",
	},
	training: {
		label: "Teacher Training",
		audience:
			"예비 강사와 수업 중에 쓰는 표현을 더 쉽게 다듬고 싶은 현직 강사를 위한 과정입니다. 직접 동작을 해 본 뒤, 다른 사람에게 같은 동작을 가르쳐 봅니다.",
		example: "실습 예시 · 처음 듣는 사람도 이해할 수 있는 말 찾기",
		steps: [
			"브리지를 직접 해 보며 누운 자세에서 골반을 들어 올리고 다시 내려놓을 때 바닥에 닿는 부분이 어떻게 달라지는지 적어 봅니다.",
			"짝에게 동작 이름을 쓰지 않고 출발 자세와 첫 움직임을 설명해요. 상대가 멈추거나 질문한 순간의 표현을 그대로 기록합니다.",
			"한 문장을 더 짧게 바꾸거나 손으로 방향을 보여 준 뒤 다시 안내합니다. 짝이 이해한 내용과 처음 의도한 내용이 일치했는지 확인합니다.",
		],
		reflection:
			"내가 직접 할 때는 익숙한데 설명하려면 막히는 동작이 있나요? 그 동작을 누구에게 가르치고 싶은지도 생각해 보세요.",
		inquiry:
			"다음 교육 일정과 수강료, 참여 조건 및 지도 실습 방식이 궁금합니다. 수료 기준과 증서 발급 여부도 안내 부탁드립니다.",
		placeholder: "예) 직장과 병행할 수 있나요?",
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

const topicButtons = document.querySelectorAll(".faq-filters button");
for (const button of topicButtons) {
	button.addEventListener("click", () => {
		for (const topic of topicButtons) {
			const selected = topic === button;
			topic.setAttribute("aria-pressed", String(selected));
			document.getElementById(topic.dataset.topic).hidden = !selected;
		}
	});
}

const programDialog = document.querySelector("#program-dialog");
const guide = document.querySelector("#program-guide");
guide.addEventListener("click", () => programDialog.close());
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
		document.querySelector("#example-title").textContent = program.example;
		document.querySelector(".example-steps").replaceChildren(
			...program.steps.map((step) => {
				const item = document.createElement("li");
				item.textContent = step;
				return item;
			}),
		);
		document.querySelector("#reflection").textContent = program.reflection;
		guide.href = id === "training" ? "#training" : "#first-lesson";
		guide.textContent = id === "training" ? "실습 주제 보기" : "첫 수업 안내 보기";
		programDialog.showModal();
		programDialog.scrollTop = 0;
	});
});

function composeMessage() {
	const program = programs[interest.value];
	question.placeholder = program?.placeholder ?? "예) 기구는 처음이어도 될까요?";
	const course = interest.value
		? `${interest.selectedOptions[0].text}에 관심이 있어요.`
		: "제게 맞는 수업을 추천받고 싶어요.";
	const preference = time.value ? `${time.value}에 수업을 희망합니다.` : "";
	message.textContent = [
		"안녕하세요, 로즈 코치님!",
		course,
		preference,
		program?.inquiry ?? "가능한 일정과 수강료를 알려 주실 수 있을까요?",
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
		} else if (button.dataset.consult) {
			interest.value = button.dataset.consult;
		}
		composeMessage();
		consultDialog.showModal();
		consultDialog.scrollTop = 0;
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
