const tableSelect = document.getElementById("tableSelect");
const startBtn = document.getElementById("startBtn");
const questionBox = document.getElementById("questionBox");
const choices = document.getElementById("choices");
const feedback = document.getElementById("feedback");
const nextBtn = document.getElementById("nextBtn");
const progressText = document.getElementById("progressText");
const scoreText = document.getElementById("scoreText");

let currentAnswer = null;
let score = 0;
let questionCount = 0;
let answered = false;

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildQuestion() {
  const selectedTable = tableSelect.value;
  const table = selectedTable === "all"
    ? getRandomInt(2, 9)
    : Number(selectedTable);
  const multiplier = getRandomInt(1, 9);
  const answer = table * multiplier;

  const wrongAnswers = new Set([answer]);
  while (wrongAnswers.size < 4) {
    const offset = getRandomInt(-3, 3);
    const candidate = answer + offset;
    if (candidate > 0) {
      wrongAnswers.add(candidate);
    }
  }

  const options = Array.from(wrongAnswers).sort(() => Math.random() - 0.5);
  currentAnswer = answer;
  answered = false;

  questionBox.textContent = `${table} × ${multiplier} = ?`;
  choices.innerHTML = "";
  options.forEach((value) => {
    const button = document.createElement("button");
    button.className = "choice-btn";
    button.textContent = value;
    button.addEventListener("click", () => handleAnswer(value));
    choices.appendChild(button);
  });

  feedback.textContent = "천천히 생각해 보세요!";
  nextBtn.classList.add("hidden");
}

function handleAnswer(value) {
  if (answered) return;
  answered = true;
  questionCount += 1;
  const buttons = Array.from(choices.querySelectorAll("button"));

  buttons.forEach((button) => {
    const isCorrect = Number(button.textContent) === currentAnswer;
    if (isCorrect) {
      button.classList.add("correct");
    }
    if (Number(button.textContent) === value && Number(button.textContent) !== currentAnswer) {
      button.classList.add("wrong");
    }
  });

  if (value === currentAnswer) {
    score += 1;
    feedback.textContent = "정답! 🌟 정말 잘했어요!";
    playSound("correct");
    createSparkle();
  } else {
    feedback.textContent = `아쉬워요! 정답은 ${currentAnswer}예요.`;
    playSound("wrong");
  }

  progressText.textContent = `문제 ${questionCount}개`;
  scoreText.textContent = `점수: ${score}`;
  nextBtn.classList.remove("hidden");
}

function createSparkle() {
  const sparkle = document.createElement("div");
  sparkle.className = "sparkle";
  sparkle.textContent = "✨";
  sparkle.style.left = `${Math.random() * 80 + 10}%`;
  sparkle.style.top = `${Math.random() * 60 + 20}%`;
  document.body.appendChild(sparkle);

  setTimeout(() => sparkle.remove(), 1000);
}

function playSound(type) {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  const now = audioContext.currentTime;

  oscillator.type = type === "correct" ? "triangle" : type === "wrong" ? "sawtooth" : "square";
  oscillator.frequency.setValueAtTime(type === "correct" ? 880 : type === "wrong" ? 220 : 660, now);

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.start(now);
  oscillator.stop(now + 0.2);
  setTimeout(() => audioContext.close(), 250);
}

startBtn.addEventListener("click", () => {
  score = 0;
  questionCount = 0;
  progressText.textContent = "문제 0개";
  scoreText.textContent = "점수: 0";
  playSound("start");
  buildQuestion();
});

nextBtn.addEventListener("click", () => {
  playSound("start");
  buildQuestion();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  });
}
