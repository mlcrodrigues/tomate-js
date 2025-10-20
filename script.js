let timer;
let timeLeft;
let isRunning = false;

document.addEventListener("DOMContentLoaded", () => {
  const timeDisplay = document.getElementById("time");
  if (!timeDisplay) return;

  const startBtn = document.getElementById("start");
  const pauseBtn = document.getElementById("pause");
  const resetBtn = document.getElementById("reset");

  const initialTime = getInitialTime();
  timeLeft = initialTime;

  startBtn.addEventListener("click", startTimer);
  pauseBtn.addEventListener("click", pauseTimer);
  resetBtn.addEventListener("click", resetTimer);

  updateDisplay();

  function getInitialTime() {
    const text = timeDisplay.textContent;
    const [min, sec] = text.split(":").map(Number);
    return min * 60 + sec;
  }

  function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60).toString().padStart(2, "0");
    const seconds = (timeLeft % 60).toString().padStart(2, "0");
    timeDisplay.textContent = `${minutes}:${seconds}`;
  }

  function startTimer() {
    if (isRunning) return;
    isRunning = true;
    timer = setInterval(() => {
      if (timeLeft > 0) {
        timeLeft--;
        updateDisplay();
      } else {
        clearInterval(timer);
        isRunning = false;
        alert("⏰ Tempo encerrado!");
      }
    }, 1000);
  }

  function pauseTimer() {
    clearInterval(timer);
    isRunning = false;
  }

  function resetTimer() {
    clearInterval(timer);
    timeLeft = initialTime;
    isRunning = false;
    updateDisplay();
  }
});