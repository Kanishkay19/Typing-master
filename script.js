// Elements
const textEl = document.getElementById("text");
const inputEl = document.getElementById("input");
const startBtn = document.getElementById("start");
const restartBtn = document.getElementById("restart");
const newBtn = document.getElementById("new");
const wpmEl = document.getElementById("wpm");
const cpmEl = document.getElementById("cpm");
const accEl = document.getElementById("accuracy");
const timeEl = document.getElementById("time");
const durationSel = document.getElementById("duration");
const bestEl = document.getElementById("best");

// Passages (short & varied)
const PASSAGES = [
  "Typing fast is a skill that improves with patience and practice.",
  "Pink sunsets over the city feel like cotton candy in the sky.",
  "A calm mind thinks clearly while a focused mind acts wisely.",
  "Small daily steps build habits that create massive change.",
  "The quick brown fox jumps over the lazy dog near the river.",
  "Discipline is doing what needs to be done even when you do not feel like it.",
  "Dream big, start small, and move forward with steady energy.",
  "Every expert was once a beginner who chose to continue.",
  "Practice makes progress and progress brings confidence.",
  "Curiosity leads the way to new ideas and bright solutions."
];

let target = "";
let timer = null;
let totalTime = 60;
let timeLeft = totalTime;
let started = false;

let index = 0;           // current char index
let correctChars = 0;    // only correct chars count
let typedChars = 0;      // all typed chars
let mistakes = 0;

// Load best for selected duration
function loadBest() {
  const key = `bestWpm_${totalTime}`;
  const best = Number(localStorage.getItem(key) || 0);
  bestEl.textContent = best.toString();
}

// Save best WPM for current duration
function updateBest(wpm) {
  const key = `bestWpm_${totalTime}`;
  const best = Number(localStorage.getItem(key) || 0);
  if (wpm > best) {
    localStorage.setItem(key, String(Math.floor(wpm)));
    bestEl.textContent = Math.floor(wpm).toString();
  }
}

// Render passage with spans
function setPassage(text) {
  textEl.innerHTML = "";
  [...text].forEach((ch, i) => {
    const span = document.createElement("span");
    span.textContent = ch;
    span.classList.add("char");
    if (i === 0) span.classList.add("current");
    textEl.appendChild(span);
  });
}

// Pick a random passage
function randomPassage() {
  const next = PASSAGES[Math.floor(Math.random() * PASSAGES.length)];
  target = next;
  index = 0;
  correctChars = 0;
  typedChars = 0;
  mistakes = 0;
  setPassage(target);
  inputEl.value = "";
  updateStats();
}

// Start the timer once typing begins
function startTimer() {
  if (timer) clearInterval(timer);
  timeLeft = totalTime;
  timeEl.textContent = timeLeft.toString();
  timer = setInterval(() => {
    timeLeft--;
    timeEl.textContent = timeLeft.toString();
    updateStats();
    if (timeLeft <= 0) {
      clearInterval(timer);
      timer = null;
      inputEl.disabled = true;
      finalize();
    }
  }, 1000);
}

// Calculate and display stats
function updateStats() {
  const elapsed = totalTime - timeLeft;
  const minutes = elapsed > 0 ? (elapsed / 60) : 1/60; // avoid divide by zero

  const cpm = Math.max(0, Math.round(correctChars / minutes)); // correct chars per minute
  const wpm = Math.max(0, Math.round((correctChars / 5) / minutes));
  const accuracy = typedChars > 0 ? Math.max(0, Math.min(100, Math.round((correctChars / typedChars) * 100))) : 100;

  cpmEl.textContent = cpm.toString();
  wpmEl.textContent = wpm.toString();
  accEl.textContent = `${accuracy}%`;
}

// When finished, lock input and maybe update best
function finalize() {
  updateStats();
  updateBest(Number(wpmEl.textContent));
}

// Reset run (but keep the same passage)
function resetRun() {
  if (timer) clearInterval(timer);
  timer = null;
  timeLeft = totalTime;
  timeEl.textContent = timeLeft.toString();
  started = false;

  index = 0;
  correctChars = 0;
  typedChars = 0;
  mistakes = 0;

  // reset classes
  const spans = textEl.querySelectorAll(".char");
  spans.forEach(s => { s.className = "char"; });
  if (spans[0]) spans[0].classList.add("current");

  inputEl.value = "";
  inputEl.disabled = false;
  inputEl.focus();
  updateStats();
}

// Apply typing logic
function handleTyping(e) {
  if (!started && e.data !== null) {
    started = true;
    startTimer();
  }
  const spans = textEl.querySelectorAll(".char");
  const val = inputEl.value;

  // Backspace handling: move index back and clear classes
  if (e.inputType === "deleteContentBackward") {
    if (index > 0) {
      index--;
      // typedChars++; // Usually backspace not counted as typed char, so commented out
      const span = spans[index];
      // adjust correctChars if we are erasing a previously correct char
      if (span.classList.contains("correct")) correctChars--;
      // mistakes isn't adjusted back; typical tests keep mistakes
      span.className = "char";
      spans.forEach(s => s.classList.remove("current"));
      span.classList.add("current");
      updateStats();
    }
    return;
  }

  // Regular character input
  const ch = val[index];
  if (ch == null) return; // nothing new

  typedChars++;

  const span = spans[index];
  const targetCh = target[index];

  if (ch === targetCh) {
    span.classList.remove("wrong");
    span.classList.add("correct");
    correctChars++;
  } else {
    span.classList.remove("correct");
    span.classList.add("wrong");
    mistakes++;
  }

  // advance cursor
  spans.forEach(s => s.classList.remove("current"));
  if (index + 1 < spans.length) {
    spans[index + 1].classList.add("current");
  }

  index++;

  // If user finishes the whole passage before time ends, auto-load a new one
  if (index >= target.length) {
    // brief lock to show completion feeling
    setTimeout(() => {
      randomPassage();
    }, 100);
  }

  updateStats();
}

// Buttons
startBtn.addEventListener("click", () => {
  resetRun();
  inputEl.focus();
});

restartBtn.addEventListener("click", () => {
  resetRun();
});

newBtn.addEventListener("click", () => {
  randomPassage();
  resetRun();
});

// Duration change
durationSel.addEventListener("change", () => {
  totalTime = Number(durationSel.value);
  loadBest();
  resetRun();
});

// Init
(function init() {
  totalTime = Number(durationSel.value);
  loadBest();
  randomPassage();
  inputEl.addEventListener("beforeinput", () => {}); // keep iOS happy
  inputEl.addEventListener("input", handleTyping);
})();