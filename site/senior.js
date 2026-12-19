const film = document.querySelector("#film");
const play = document.querySelector("#film-play");
const slow = document.querySelector("#film-slow");
const filmError = document.querySelector("#film-error");
const choices = document.querySelectorAll(".move-options button");
const listen = document.querySelector("#read-aloud");
const listenStatus = document.querySelector("#listen-status");
const voice = window.speechSynthesis;
let speech;

function stopReading() {
	if (!speech) return;
	speech = null;
	voice.cancel();
	listen.querySelector("span").textContent = "동작 설명 듣기";
	listenStatus.textContent = "";
}

for (const button of choices) {
	button.addEventListener("click", () => {
		stopReading();
		for (const choice of choices) {
			const selected = button === choice;
			choice.setAttribute("aria-pressed", String(selected));
			document.getElementById(choice.getAttribute("aria-controls")).hidden = !selected;
		}
	});
}

// Only read the public safety notes and the selected movement, never the visitor's draft.
if (voice && window.SpeechSynthesisUtterance) {
	listen.parentElement.hidden = false;
	listen.addEventListener("click", () => {
		if (speech) return stopReading();
		film.pause();
		const parts = document.querySelectorAll(
			".chair-setup p, #movement article:not([hidden]) .instructions :is(h3, p, li)",
		);
		const lines = Array.from(parts, (part) => part.innerText.trim()).flatMap((text) => text.split(/\.\s+/));
		function readNext() {
			if (!lines.length) return stopReading();
			const line = new SpeechSynthesisUtterance(lines.shift());
			line.lang = "ko-KR";
			line.rate = 0.87;
			line.onend = () => {
				if (speech === line) readNext();
			};
			line.onerror = () => {
				if (speech !== line) return;
				stopReading();
				listenStatus.textContent = "이 기기에서 한국어 음성을 재생할 수 없어요. 상단의 큰 글씨를 이용해 보세요.";
			};
			speech = line;
			voice.speak(line);
		}
		listen.querySelector("span").textContent = "읽기 멈추기";
		listenStatus.textContent = "주의사항부터 읽어 드립니다.";
		readNext();
	});
	window.addEventListener("pagehide", stopReading);
}

function showVideoError() {
	filmError.textContent = "영상을 재생할 수 없어요. 기구의 움직임을 설명한 글을 확인해 주세요.";
}
film.addEventListener("error", showVideoError);
film.addEventListener("play", () => {
	stopReading();
	filmError.textContent = "";
	play.textContent = "일시 정지";
});
film.addEventListener("pause", () => {
	play.textContent = film.ended ? "다시 보기" : "영상 재생";
});
film.addEventListener("ratechange", () => {
	slow.setAttribute("aria-pressed", String(film.playbackRate === 0.5));
});
play.addEventListener("click", () => {
	if (film.paused) {
		film.play().catch((error) => {
			if (error.name !== "AbortError") showVideoError();
		});
	} else {
		film.pause();
	}
});
slow.addEventListener("click", () => {
	film.playbackRate = film.playbackRate === 0.5 ? 1 : 0.5;
});

const questions = document.querySelector("#questions");
function draftQuestions() {
	const family = questions.querySelector('input[name="for"]:checked').value === "family";
	const selected = questions.querySelectorAll('input[type="checkbox"]:checked');
	message.textContent = [
		"안녕하세요, 로즈 코치님.",
		family ? "가족이 처음 필라테스를 배우려고 해요." : "시니어 필라테스를 처음 시작하고 싶어요.",
		"첫 수업이 가능한 날짜와 수업 시간, 수강료를 알려 주실 수 있나요?",
		...Array.from(selected, (input) => input.value),
	].join("\n");
	copyStatus.textContent = "";
}
questions.addEventListener("change", draftQuestions);
window.addEventListener("pageshow", draftQuestions);
draftQuestions();
