const opening = document.querySelector("#opening");
const experience = document.querySelector("#experience");
const openButton = document.querySelector("#open-letter");
const envelope = document.querySelector(".envelope");
const letterCopy = document.querySelector("#letter-copy");
const cursor = document.querySelector("#letter-cursor");
const skipButton = document.querySelector("#skip-typing");
const replayButton = document.querySelector("#replay-typing");
const letterSeal = document.querySelector(".letter-signoff-mark");
const musicPlayer = document.querySelector("#music-player");
const audio = document.querySelector("#background-audio");
const musicToggle = document.querySelector("#music-toggle");
const musicDockToggle = document.querySelector("#music-dock-toggle");
const musicMute = document.querySelector("#music-mute");
const musicVolume = document.querySelector("#music-volume");
const musicStatus = document.querySelector("#music-status");

const letterParagraphs = [
  "My dearest Baby,",
  "Happy 18th Monthsary, Babe!",
  "I still feel lucky to have you in my life. Eighteen months may sound like a number, but for me, every month represents countless memories, little moments, laughter, challenges, and reasons to keep choosing you.",
  "One thing that makes me especially happy is that this will be our second Christmas together. I'm grateful that I get to experience another Christmas with you. I hope we continue creating beautiful memories together, celebrating more holidays, and sharing more moments that we will remember for years.",
  "I also know that this year has not been easy. We have lost people who were important to us. I know how much Dignos meant to you, and Jerrold was also someone important to us both. Even though they are no longer here with us, the memories and moments we shared with them will always have a special place in our hearts.",
  "I hope we continue to find strength in one another, especially during difficult days.",
  "Babe, thank you for staying, understanding me, and being part of my life. I may not always find the perfect words to express how much you mean to me, but I hope you never doubt how grateful I am to have you.",
  "As we celebrate our 18th month together, I wish for more Christmas celebrations, more anniversaries, more adventures, and more years of choosing each other.",
  "Merry Christmas and Happy 18th Monthsary, my yangi:).",
  "I love you, Baby.",
  "Always yours,\nMark ❤️"
];

let typingTimer = null;
let paragraphIndex = 0;
let characterIndex = 0;
let paragraphNode = null;
let hasOpened = false;

// Reveal the experience and begin the letter only after the visitor opens it.
openButton.addEventListener("click", () => {
  if (hasOpened) return;
  hasOpened = true;
  envelope.classList.add("is-open");
  openButton.disabled = true;
  startMusic();
  window.setTimeout(() => {
    opening.classList.add("is-leaving");
    experience.classList.add("is-visible");
    experience.setAttribute("aria-hidden", "false");
    document.body.classList.add("experience-open");
    startTyping();
    window.setTimeout(() => document.querySelector("#letter").scrollIntoView({ behavior: "smooth" }), 450);
  }, 650);
});

// Reset typing state so skipping or replaying never duplicates the letter.
function startTyping() {
  window.clearTimeout(typingTimer);
  letterCopy.replaceChildren();
  paragraphIndex = 0;
  characterIndex = 0;
  paragraphNode = null;
  letterSeal.classList.remove("is-visible");
  cursor.classList.add("is-active");
  skipButton.hidden = false;
  replayButton.hidden = true;
  typeNextCharacter();
}

function typeNextCharacter() {
  if (paragraphIndex >= letterParagraphs.length) {
    finishTyping();
    return;
  }
  if (!paragraphNode) {
    paragraphNode = document.createElement("p");
    letterCopy.appendChild(paragraphNode);
  }
  const paragraph = letterParagraphs[paragraphIndex];
  if (characterIndex < paragraph.length) {
    paragraphNode.append(paragraph[characterIndex]);
    characterIndex += 1;
    typingTimer = window.setTimeout(typeNextCharacter, paragraph[characterIndex - 1] === "," || paragraph[characterIndex - 1] === "." ? 115 : 31);
    return;
  }
  paragraphIndex += 1;
  characterIndex = 0;
  paragraphNode = null;
  typingTimer = window.setTimeout(typeNextCharacter, 230);
}

function finishTyping() {
  window.clearTimeout(typingTimer);
  cursor.classList.remove("is-active");
  letterSeal.classList.add("is-visible");
  skipButton.hidden = true;
  replayButton.hidden = false;
}

skipButton.addEventListener("click", () => {
  letterCopy.replaceChildren(...letterParagraphs.map((text) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    return paragraph;
  }));
  finishTyping();
});
replayButton.addEventListener("click", startTyping);

// Bring content into view gently as it enters the viewport.
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("is-visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.14 });
document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

// A few slow, low-contrast hearts add movement without competing with the letter.
const floaties = document.querySelector("#floaties");
for (let index = 0; index < 8; index += 1) {
  const heart = document.createElement("span");
  const isPetal = index % 4 === 3;
  heart.className = isPetal ? "floaty floaty--petal" : "floaty";
  heart.textContent = isPetal ? "❀" : index % 3 === 0 ? "✦" : "♡";
  heart.style.left = `${8 + ((index * 37) % 88)}%`;
  heart.style.setProperty("--size", `${10 + (index % 3) * 4}px`);
  heart.style.setProperty("--duration", `${18 + (index % 4) * 4}s`);
  heart.style.setProperty("--delay", `${-((index * 3) % 20)}s`);
  heart.style.setProperty("--drift", `${(index % 2 ? 1 : -1) * (12 + index * 2)}px`);
  floaties.appendChild(heart);
}

let musicPlaying = false;
let isMuted = false;
let audioUnavailable = false;

audio.addEventListener("error", () => {
  audioUnavailable = true;
  musicPlaying = false;
  setMusicState(false);
});
audio.addEventListener("ended", () => setMusicState(false));
musicToggle.addEventListener("click", () => musicPlaying ? stopMusic() : startMusic());
musicDockToggle.addEventListener("click", () => {
  setMusicDockExpanded(!musicPlayer.classList.contains("is-expanded"));
});
document.addEventListener("pointerdown", (event) => {
  if (!musicPlayer.contains(event.target)) setMusicDockExpanded(false, false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMusicDockExpanded(false);
});
musicMute.addEventListener("click", () => {
  isMuted = !isMuted;
  audio.muted = isMuted;
  musicMute.setAttribute("aria-label", isMuted ? "Unmute music" : "Mute music");
  musicMute.textContent = isMuted ? "×" : "♪";
});
musicVolume.addEventListener("input", () => {
  audio.volume = Number(musicVolume.value);
});

// Play only the supplied track; do not substitute generated music when it is unavailable.
async function startMusic() {
  if (musicPlaying) return;
  audio.volume = Number(musicVolume.value);
  try {
    await audio.play();
    musicPlaying = true;
    audioUnavailable = false;
  } catch {
    musicPlaying = false;
    audioUnavailable = true;
  }
  setMusicState(musicPlaying);
}

function stopMusic() {
  musicPlaying = false;
  audio.pause();
  setMusicState(false);
}

function setMusicState(playing) {
  musicPlayer.classList.toggle("is-playing", playing && !isMuted);
  musicToggle.setAttribute("aria-pressed", String(playing));
  musicToggle.setAttribute("aria-label", playing ? "Pause romantic background music" : "Play romantic background music");
  musicStatus.textContent = audioUnavailable ? "MP3 unavailable" : playing ? "now playing" : "sound off";
}

function setMusicDockExpanded(expanded, restoreFocus = true) {
  musicPlayer.classList.toggle("is-expanded", expanded);
  musicDockToggle.setAttribute("aria-expanded", String(expanded));
  musicDockToggle.setAttribute("aria-label", expanded ? "Hide music controls" : "Show music controls");
  if (restoreFocus && !expanded && musicPlayer.contains(document.activeElement)) musicDockToggle.focus();
}
