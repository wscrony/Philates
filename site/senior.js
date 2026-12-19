const videos = document.querySelectorAll(".player video");
const choices = document.querySelectorAll(".move-options button");
const listen = document.querySelector("#read-aloud");
const listenLabel = listen.querySelector("span");
const listenPrompt = listenLabel.textContent;
const listenStatus = document.querySelector("#listen-status");
const voice = window.speechSynthesis;
let speech;

function stopReading() {
	if (!speech) return;
	speech = null;
	voice.cancel();
	listenLabel.textContent = listenPrompt;
	listenStatus.textContent = "";
}

function stopOtherMedia(active) {
	stopReading();
	for (const video of videos) {
		if (video !== active && !video.paused) video.pause();
	}
}

window.addEventListener("pagehide", () => stopOtherMedia());

function selectExercise(button) {
	if (button.getAttribute("aria-pressed") === "true") return;
	stopOtherMedia();
	for (const choice of choices) {
		const selected = button === choice;
		choice.setAttribute("aria-pressed", String(selected));
		document.getElementById(choice.getAttribute("aria-controls")).hidden = !selected;
	}
}

const initialMove = new URLSearchParams(location.search).get("move");
for (const button of choices) {
	if (button.getAttribute("aria-controls") === initialMove) selectExercise(button);
	button.addEventListener("click", () => selectExercise(button));
}

// Only read the public safety notes and the selected movement, never the visitor's draft.
if (voice && window.SpeechSynthesisUtterance) {
	listen.parentElement.hidden = false;
	listen.addEventListener("click", () => {
		if (speech) return stopReading();
		stopOtherMedia();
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
		listenLabel.textContent = "읽기 멈추기";
		listenStatus.textContent = "주의사항부터 읽어 드립니다.";
		readNext();
	});
}

// The captions in the MP4 scale down with the picture. Repeat them in large type
// outside the player so that a paused phone's controls cannot cover the words.
function addLargeCaptions(video) {
	const track = video.textTracks[0];
	if (!track) return;
	const panel = document.createElement("div");
	panel.className = "large-captions";
	panel.textContent = "영상을 재생하면 여기에 큰 자막이 나와요.";
	video.after(panel);
	video.addEventListener("play", () => {
		if (track.mode === "disabled") track.mode = "hidden";
	});
	track.addEventListener("cuechange", () => {
		const cue = track.activeCues?.[0];
		if (cue) panel.textContent = cue.text;
	});
	video.querySelector("track").addEventListener("error", () => panel.remove());
	video.addEventListener("ended", () => {
		panel.textContent = "운동을 마쳤어요. 다시 보려면 ‘처음부터’를 누르세요.";
	});
}

// Listen to the video itself so native playback controls also silence other media.
for (const video of videos) {
	addLargeCaptions(video);
	const player = video.closest(".player");
	const play = player.querySelector("[data-play]");
	const slow = player.querySelector("[data-slow]");
	const speed = Number(slow.dataset.slow);
	const status = player.querySelector(".video-error");
	function showVideoError() {
		status.textContent = player.classList.contains("lesson-player")
			? "영상을 재생할 수 없어요. 세 단계 설명과 자세 사진을 확인해 주세요."
			: "영상을 재생할 수 없어요. 기구의 움직임을 설명한 글을 확인해 주세요.";
	}
	function start() {
		stopOtherMedia(video);
		video.play().catch((error) => {
			if (error.name !== "AbortError") showVideoError();
		});
	}
	// Show the whole pose until the first play. Keep native controls as the no-script fallback.
	if (player.classList.contains("lesson-player")) {
		const frame = document.createElement("div");
		frame.className = "lesson-frame";
		const cover = document.createElement("button");
		cover.className = "lesson-cover";
		cover.setAttribute("aria-label", video.getAttribute("aria-label") + " 재생");
		cover.setAttribute("aria-controls", video.id);
		video.before(frame);
		frame.append(video, cover);
		video.controls = false;
		cover.addEventListener("click", start);
		video.addEventListener(
			"play",
			() => {
				video.controls = true;
				if (document.activeElement === cover) play.focus({ preventScroll: true });
				cover.remove();
			},
			{ once: true },
		);
	}
	video.addEventListener("error", showVideoError);
	video.addEventListener("play", () => {
		if (video.paused) return;
		stopOtherMedia(video);
		status.textContent = "";
		play.textContent = "일시 정지";
	});
	video.addEventListener("pause", () => {
		play.textContent = video.ended ? "다시 보기" : "영상 재생";
	});
	video.addEventListener("ratechange", () => {
		const reduced = video.playbackRate === speed;
		slow.setAttribute("aria-pressed", String(reduced));
		slow.textContent = reduced ? "보통 속도로" : "느리게 보기";
	});
	play.addEventListener("click", () => {
		if (video.paused) start();
		else video.pause();
	});
	slow.addEventListener("click", () => {
		const rate = video.playbackRate === speed ? 1 : speed;
		video.defaultPlaybackRate = rate;
		video.playbackRate = rate;
	});
	player.querySelector("[data-restart]")?.addEventListener("click", () => {
		video.currentTime = 0;
		start();
	});
}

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
