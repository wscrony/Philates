const menu = document.querySelector("#navigation");
const toggle = document.querySelector("#menu-toggle");
const links = [...menu.querySelectorAll('a[href^="#"]')];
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
	if (open) menu.querySelector("a").focus({ preventScroll: true });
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
matchMedia("(max-width: 1120px)").addEventListener("change", () => setMenu(false));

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

const sizeButton = document.querySelector("#text-size");
function setSize(large) {
	document.documentElement.toggleAttribute("data-large", large);
	sizeButton.setAttribute("aria-pressed", String(large));
}
function restoreSize() {
	try {
		setSize(localStorage.getItem("rose-large") === "yes");
	} catch {
		// The setting still works for the current page when storage is blocked.
	}
}
restoreSize();
window.addEventListener("pageshow", restoreSize);
sizeButton.addEventListener("click", () => {
	const large = !document.documentElement.hasAttribute("data-large");
	setSize(large);
	try {
		localStorage.setItem("rose-large", large ? "yes" : "no");
	} catch {
		// Some embedded browsers disable local storage.
	}
});

const message = document.querySelector("#message");
const copyStatus = document.querySelector("#copy-status");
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
