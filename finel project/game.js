// קישורים לאלמנטים המרכזיים במסכי המשחק השונים.
const scene = document.querySelector(".scene");
const pillar = document.querySelector("#a");
const fallingItems = document.querySelector(".falling-items");
const monkeyLeft = document.querySelector("#monkey-left");
const monkeyRight = document.querySelector("#monkey-right");
const scoreElement = document.querySelector("#score");
const highScoreElement = document.querySelector("#high-score");
const totalPointsElement = document.querySelector("#total-points");
const gameOverElement = document.querySelector("#game-over");
const finalScoreElement = document.querySelector("#final-score");
const restartButton = document.querySelector("#restart-button");
const pauseButton = document.querySelector("#pause-button");
const pauseMenu = document.querySelector("#pause-menu");
const continueButton = document.querySelector("#continue-button");
const resetButton = document.querySelector("#reset-button");
const pauseReturnTitleButton = document.querySelector("#pause-return-title-button");
const shieldButton = document.querySelector("#shield-button");
const shieldCountElement = document.querySelector("#shield-count");
const shieldOverlay = document.querySelector("#shield-overlay");
const doublePointsButton = document.querySelector("#double-points-button");
const doublePointsCountElement = document.querySelector("#double-points-count");
const startScreen = document.querySelector("#start-screen");
const playButton = document.querySelector("#play-button");
const returnTitleButton = document.querySelector("#return-title-button");
const demoStage = document.querySelector("#demo-stage");
const demoScoreElement = document.querySelector("#demo-score");
const demoEnemy = document.querySelector("#demo-enemy");
const duelButton = document.querySelector("#duel-button");
const duelScreen = document.querySelector("#duel-screen");
const muteButton = document.querySelector("#mute-button");
const muteButtonLabel = document.querySelector("#mute-button-label");
const duelPauseButton = document.querySelector("#duel-pause-button");
const duelPauseMenu = document.querySelector("#duel-pause-menu");
const duelResumeButton = document.querySelector("#duel-resume-button");
const duelResetButton = document.querySelector("#duel-reset-button");
const duelPauseReturnTitleButton = document.querySelector("#duel-pause-return-title-button");
const duelGameOver = document.querySelector("#duel-game-over");
const duelResultTitle = document.querySelector("#duel-result-title");
const duelResultText = document.querySelector("#duel-result-text");
const duelRestartButton = document.querySelector("#duel-restart-button");
const duelReturnTitleButton = document.querySelector("#duel-return-title-button");
const duelPillarOne = document.querySelector("#duel-pillar-one");
const duelPillarTwo = document.querySelector("#duel-pillar-two");
const duelMonkeyOneLeft = document.querySelector("#duel-monkey-one-left");
const duelMonkeyOneRight = document.querySelector("#duel-monkey-one-right");
const duelMonkeyTwoLeft = document.querySelector("#duel-monkey-two-left");
const duelMonkeyTwoRight = document.querySelector("#duel-monkey-two-right");
const duelFallingOne = document.querySelector("#duel-falling-one");
const duelFallingTwo = document.querySelector("#duel-falling-two");
const duelScoreOneElement = document.querySelector("#duel-score-one");
const duelScoreTwoElement = document.querySelector("#duel-score-two");
const duelHighOneElement = document.querySelector("#duel-high-one");
const duelHighTwoElement = document.querySelector("#duel-high-two");
const {
  backgroundMusic,
  hitSound,
  switchSound,
  shieldSound,
  gameSounds,
  playSound,
  startBackgroundMusic,
  resumeBackgroundMusic,
  setMuted,
  isMuted,
} = window.MonkeyJumpAudio;
// נתוני האויבים, הניקוד וההתקדמות נשמרים כאן לאורך הסבב.
const itemTypes = [
  { src: "assets/basic-bat.png", probability: 50, fallDuration: 1500 },
  { src: "assets/speed-bat.png", probability: 22, fallDuration: 1000 },
  { src: "assets/stone-bat.png", probability: 22, fallDuration: 1500 },
  { src: "assets/ultimate-bat.png", probability: 6, fallDuration: 500 },
];
const highScoreKey = "finelProjectHighScore";
const totalPointsKey = "finelProjectTotalPoints";
const shieldCountKey = "finelProjectShieldCount";
const doublePointsCountKey = "finelProjectDoublePointsCount";
let score = 0;
let highScore = Number(localStorage.getItem(highScoreKey)) || 0;
let totalPoints = Number(localStorage.getItem(totalPointsKey)) || 0;
let shieldCount = Number(localStorage.getItem(shieldCountKey)) || 0;
let doublePointsCount = Number(localStorage.getItem(doublePointsCountKey)) || 0;
let spawnTimeout;
let nextSpawnAt;
let remainingSpawnDelay = 1000;
let collisionFrame;
let audioUnlocked = false;
let isPaused = false;
let isTitleScreen = true;
let shieldActive = false;
let doublePointsActive = false;
let soundsPlayingBeforePause = [];
let demoWaveTimeout;
let demoDodgeTimeout;
let demoScoreTimeout;
let isDuelMode = false;
let duelOver = false;
let duelTimeoutOne;
let duelTimeoutTwo;
let duelAnimationFrame;
let duelPaused = false;
let duelNextSpawnAt = [0, 0];
let duelRemainingSpawnDelays = [0, 0];
let duelSoundsPlayingBeforePause = [];
let duelScores = [0, 0];
let duelHighScores = [
  Number(localStorage.getItem("finelProjectDuelHighOne")) || 0,
  Number(localStorage.getItem("finelProjectDuelHighTwo")) || 0,
];

// מחבר את החנות למצב המשחק בלי לערבב את הלוגיקה שלה בקובץ הראשי.
const shop = window.MonkeyJumpShop.create({
  getState: () => ({
    totalPoints,
    shieldCount,
    doublePointsCount,
    isDuelMode,
    isTitleScreen,
    isPaused,
    gameOver: !gameOverElement.hidden,
  }),
  setProgress: (updates) => {
    if ("totalPoints" in updates) {
      totalPoints = updates.totalPoints;
      localStorage.setItem(totalPointsKey, totalPoints);
    }
    if ("shieldCount" in updates) {
      shieldCount = updates.shieldCount;
      localStorage.setItem(shieldCountKey, shieldCount);
    }
    if ("doublePointsCount" in updates) {
      doublePointsCount = updates.doublePointsCount;
      localStorage.setItem(doublePointsCountKey, doublePointsCount);
    }
  },
  refreshDisplays: updatePersistentDisplays,
  pauseGame,
  resumeGame,
  resetProgress: resetSavedProgress,
  restartGame: startGame,
});

highScoreElement.textContent = highScore;
updatePersistentDisplays();

// מאפשר לדפדפן להפעיל מוזיקה רק לאחר אינטראקציה ראשונה של המשתמש.
function unlockAudio(event) {
  if (audioUnlocked) return;

  audioUnlocked = true;
  if ((event.type === "keydown" && event.key === "1")
    || (event.target instanceof HTMLElement && event.target.closest("#mute-button"))) return;

  startBackgroundMusic();
}

function toggleMute() {
  const muted = !isMuted();
  setMuted(muted);
  muteButton.setAttribute("aria-pressed", String(muted));
  muteButtonLabel.textContent = muted ? "בטל השתקה" : "השתק";

  const gameIsActive = !isPaused && !duelPaused && !duelOver
    && gameOverElement.hidden;
  if (!muted && audioUnlocked && (isTitleScreen || gameIsActive)) {
    resumeBackgroundMusic();
  }
}

document.addEventListener("pointerdown", unlockAudio, { once: true });
document.addEventListener("keydown", unlockAudio, { once: true });

// מקשי השליטה, החלפת צדדים והפעלת החנות.
document.addEventListener("mousedown", (event) => {
  if (!isDuelMode || duelOver) return;
  if (event.target instanceof HTMLElement
    && event.target.closest("button")) return;

  if (event.button === 2) {
    event.preventDefault();
    toggleDuelPause();
    return;
  }
  if (event.button !== 0 || duelPaused) return;

  event.preventDefault();
  toggleDuelPlayer(1);
});

document.addEventListener("contextmenu", (event) => {
  if (isDuelMode) event.preventDefault();
});

document.addEventListener("keydown", (event) => {
  const targetIsTextField = event.target instanceof HTMLElement
    && (event.target.isContentEditable
      || ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName));
  if (targetIsTextField) return;

  if (!event.shiftKey && !event.ctrlKey && !event.altKey && event.key === "1") {
    event.preventDefault();
    if (!event.repeat) toggleMute();
    return;
  }

  if (isDuelMode) {
    if (event.key.toLowerCase() === "p") {
      event.preventDefault();
      if (!event.repeat) toggleDuelPause();
      return;
    }

    if (event.code === "Space") {
      event.preventDefault();
      if (!event.repeat && !duelOver && !duelPaused) toggleDuelPlayer(0);
      return;
    }

    if (event.key === "Escape") return;
  }

  if (event.shiftKey && event.key.toLowerCase() === "a") {
    event.preventDefault();
    shop.open();
    return;
  }

  if (!event.shiftKey && !event.ctrlKey && !event.altKey
    && event.key.toLowerCase() === "a") {
    event.preventDefault();
    if (!event.repeat && !isTitleScreen && !isDuelMode) activateShield();
    return;
  }

  if (!event.shiftKey && !event.ctrlKey && !event.altKey
    && event.key.toLowerCase() === "s") {
    event.preventDefault();
    if (!event.repeat && !isTitleScreen && !isDuelMode) activateDoublePoints();
    return;
  }

  if (event.code !== "Space") return;

  event.preventDefault();
  if (event.repeat || isTitleScreen || !gameOverElement.hidden || isPaused) return;

  scene.classList.toggle("is-right");
  if (shieldActive) positionShieldOverMonkey();
  playSound(switchSound);
});

// מוסיף ניקוד לסבב, מעדכן את השיא ושומר נקודות.
function updateScore() {
  const pointsEarned = doublePointsActive ? 2 : 1;
  score += pointsEarned;
  totalPoints += pointsEarned;
  scoreElement.textContent = score;
  localStorage.setItem(totalPointsKey, totalPoints);
  updatePersistentDisplays();

  if (score > highScore) {
    highScore = score;
    highScoreElement.textContent = highScore;
    localStorage.setItem(highScoreKey, highScore);
  }
}

// מרענן את הניקוד, המלאי וכפתורי השדרוג במסך.
function updatePersistentDisplays() {
  highScoreElement.textContent = highScore;
  totalPointsElement.textContent = totalPoints;
  shieldCountElement.textContent = shieldCount;
  shieldButton.disabled = shieldCount === 0 || shieldActive || isPaused || !gameOverElement.hidden;
  doublePointsCountElement.textContent = doublePointsCount;
  doublePointsButton.disabled = doublePointsCount === 0
    || doublePointsActive || isPaused || !gameOverElement.hidden;
  doublePointsButton.classList.toggle("is-active", doublePointsActive);
  doublePointsButton.setAttribute(
    "aria-label",
    doublePointsActive ? "ניקוד כפול פעיל" : "הפעל ניקוד כפול",
  );
  shop.updateDisplays({
    totalPoints,
    shieldCount,
    doublePointsCount,
    isPaused,
    gameOver: !gameOverElement.hidden,
  });
}

// מאפס את כל ההתקדמות השמורה בעקבות אישור בקוד החנות.
function resetSavedProgress() {
  for (const key of [
    highScoreKey,
    totalPointsKey,
    shieldCountKey,
    doublePointsCountKey,
  ]) {
    localStorage.removeItem(key);
  }

  highScore = 0;
  totalPoints = 0;
  shieldCount = 0;
  doublePointsCount = 0;
}

// מפעיל את שדרוג הניקוד הכפול שנקנה בחנות.
function activateDoublePoints() {
  if (doublePointsCount <= 0 || doublePointsActive || isPaused || !gameOverElement.hidden) return;

  doublePointsCount -= 1;
  doublePointsActive = true;
  localStorage.setItem(doublePointsCountKey, doublePointsCount);
  updatePersistentDisplays();
}

// מפעיל מגן חד-פעמי וממקם אותו על הקוף הפעיל.
function activateShield() {
  if (shieldCount <= 0 || shieldActive || isPaused || !gameOverElement.hidden) return;

  shieldCount -= 1;
  shieldActive = true;
  positionShieldOverMonkey();
  shieldOverlay.hidden = false;
  localStorage.setItem(shieldCountKey, shieldCount);
  updatePersistentDisplays();
  playSound(shieldSound);
}

// מחשב את מיקום המגן ומזהה חפיפה בין הדמויות לאויבים.
// מצמיד את תמונת המגן למיקום הקוף הנוכחי.
function positionShieldOverMonkey() {
  const activeMonkey = scene.classList.contains("is-right")
    ? monkeyRight
    : monkeyLeft;
  const bounds = activeMonkey.getBoundingClientRect();

  shieldOverlay.style.left = `${bounds.left + bounds.width / 2}px`;
  shieldOverlay.style.top = `${bounds.top + bounds.height / 2}px`;
}

// בודק אם שתי תיבות תמונה חופפות.
function overlaps(first, second) {
  const firstBounds = first.getBoundingClientRect();
  const secondBounds = second.getBoundingClientRect();

  return firstBounds.left < secondBounds.right
    && firstBounds.right > secondBounds.left
    && firstBounds.top < secondBounds.bottom
    && firstBounds.bottom > secondBounds.top;
}

// מצמצם שוליים שקופים כדי שפגיעה תירשם רק במגע שנראה לעין.
function overlapsDuelSprites(item, monkey) {
  const itemBounds = item.getBoundingClientRect();
  const monkeyBounds = monkey.getBoundingClientRect();
  const itemInsetX = itemBounds.width * 0.15;
  const itemInsetY = itemBounds.height * 0.15;
  const monkeyInsetX = monkeyBounds.width * 0.15;
  const monkeyInsetY = monkeyBounds.height * 0.15;

  return itemBounds.left + itemInsetX < monkeyBounds.right - monkeyInsetX
    && itemBounds.right - itemInsetX > monkeyBounds.left + monkeyInsetX
    && itemBounds.top + itemInsetY < monkeyBounds.bottom - monkeyInsetY
    && itemBounds.bottom - itemInsetY > monkeyBounds.top + monkeyInsetY;
}

// מחליף את הקוף לצד השני בעמוד של השחקן שנבחר.
function toggleDuelPlayer(playerIndex) {
  const pillar = playerIndex === 0 ? duelPillarOne : duelPillarTwo;
  pillar.classList.toggle("is-right");
  playSound(switchSound);
}

// שומר את הניקוד הנפרד של כל שחקן במצב 1 על 1.
function updateDuelScores() {
  duelScoreOneElement.textContent = duelScores[0];
  duelScoreTwoElement.textContent = duelScores[1];
  duelHighOneElement.textContent = duelHighScores[0];
  duelHighTwoElement.textContent = duelHighScores[1];
}

// מוסיף נקודה לשחקן ושומר שיא אישי אם נשבר.
function addDuelScore(playerIndex) {
  if (duelOver) return;

  duelScores[playerIndex] += 1;
  if (duelScores[playerIndex] > duelHighScores[playerIndex]) {
    duelHighScores[playerIndex] = duelScores[playerIndex];
    localStorage.setItem(
      playerIndex === 0
        ? "finelProjectDuelHighOne"
        : "finelProjectDuelHighTwo",
      duelHighScores[playerIndex],
    );
  }
  updateDuelScores();
}

// מחזיר את הקוף שנמצא כרגע בצד הפעיל של השחקן.
function getActiveDuelMonkey(playerIndex) {
  if (playerIndex === 0) {
    return duelPillarOne.classList.contains("is-right")
      ? duelMonkeyOneRight
      : duelMonkeyOneLeft;
  }

  return duelPillarTwo.classList.contains("is-right")
    ? duelMonkeyTwoRight
    : duelMonkeyTwoLeft;
}

// עוצר את המשחק ומציג תוצאה כשאחד השחקנים נפגע.
function endDuel(loserIndex) {
  if (duelOver) return;

  duelOver = true;
  window.clearTimeout(duelTimeoutOne);
  window.clearTimeout(duelTimeoutTwo);
  window.cancelAnimationFrame(duelAnimationFrame);
  setDuelItemsPaused(true);
  updateDuelScores();

  const winnerIndex = loserIndex === 0 ? 1 : 0;
  duelResultTitle.textContent = `שחקן ${winnerIndex + 1} ניצח!`;
  duelResultText.textContent =
    `ניקוד סופי: שחקן 1 - ${duelScores[0]} | שחקן 2 - ${duelScores[1]}`;
  duelGameOver.hidden = false;
  duelRestartButton.focus();
  playSound(hitSound);
}

// מקפיא או מחדש את האנימציה של האויבים שכבר נוצרו.
function setDuelItemsPaused(paused) {
  const playState = paused ? "paused" : "running";

  for (const container of [duelFallingOne, duelFallingTwo]) {
    for (const item of container.querySelectorAll(".duel-falling-item")) {
      item.style.animationPlayState = playState;
    }
  }
}

// משהה או מחדש את כל מצב 1 על 1, כולל טיימרים ומוזיקה.
function toggleDuelPause() {
  if (!isDuelMode || duelOver) return;

  if (duelPaused) {
    resumeDuel();
    return;
  }

  duelPaused = true;
  duelRemainingSpawnDelays = duelNextSpawnAt.map(
    (spawnAt) => Math.max(0, spawnAt - Date.now()),
  );
  window.clearTimeout(duelTimeoutOne);
  window.clearTimeout(duelTimeoutTwo);
  window.cancelAnimationFrame(duelAnimationFrame);
  setDuelItemsPaused(true);
  duelSoundsPlayingBeforePause = gameSounds.filter((audio) => !audio.paused);
  gameSounds.forEach((audio) => audio.pause());
  document.body.classList.add("duel-paused");
  duelPauseMenu.hidden = false;
  duelResumeButton.focus();
}

function resumeDuel() {
  if (!duelPaused) return;

  duelPaused = false;
  setDuelItemsPaused(false);
  document.body.classList.remove("duel-paused");
  duelPauseMenu.hidden = true;
  if (!isMuted()) {
    const musicWasPlaying = duelSoundsPlayingBeforePause.includes(backgroundMusic);
    duelSoundsPlayingBeforePause.forEach((audio) => {
      const playback = audio.play();
      if (playback) {
        playback.catch((error) => {
          console.error("Audio playback failed:", error);
        });
      }
    });
    if (audioUnlocked && !musicWasPlaying) resumeBackgroundMusic();
  }
  duelSoundsPlayingBeforePause = [];
  scheduleDuelSpawn(0, duelRemainingSpawnDelays[0]);
  scheduleDuelSpawn(1, duelRemainingSpawnDelays[1]);
  duelAnimationFrame = window.requestAnimationFrame(checkDuelCollisions);
  duelPauseButton.focus();
}

// יוצר אויב באזור של השחקן ומתחיל את הנפילה שלו.
function spawnDuelItem(playerIndex) {
  if (duelOver) return;

  const itemType = chooseItem();
  if (!itemType) return;

  const playerPillar = playerIndex === 0 ? duelPillarOne : duelPillarTwo;
  const container = playerIndex === 0 ? duelFallingOne : duelFallingTwo;
  const pillarBounds = playerPillar.getBoundingClientRect();
  const containerBounds = container.getBoundingClientRect();
  const itemWidth = 110;
  const spawnOnLeft = Math.random() < 0.5;
  const item = document.createElement("img");

  item.src = itemType.src;
  item.alt = "";
  item.className = "duel-falling-item";
  item.style.left = `${spawnOnLeft
    ? pillarBounds.left - containerBounds.left + 100 - itemWidth
    : pillarBounds.right - containerBounds.left - 100}px`;
  item.style.animation = `fall ${itemType.fallDuration}ms linear forwards`;
  item.addEventListener("animationend", () => {
    item.remove();
    if (!duelOver) addDuelScore(playerIndex);
  }, { once: true });

  container.append(item);
}

// יוצר אויבים בקצב נפרד לכל שחקן.
function scheduleDuelSpawn(playerIndex, delay) {
  if (duelOver || !isDuelMode) return;

  const defaultDelay = playerIndex === 0
    ? 900 + Math.random() * 500
    : 1150 + Math.random() * 600;
  const nextDelay = Number.isFinite(delay) ? delay : defaultDelay;
  if (duelPaused) {
    duelRemainingSpawnDelays[playerIndex] = nextDelay;
    return;
  }
  duelNextSpawnAt[playerIndex] = Date.now() + nextDelay;
  const timeout = window.setTimeout(() => {
    spawnDuelItem(playerIndex);
    scheduleDuelSpawn(playerIndex);
  }, nextDelay);

  if (playerIndex === 0) duelTimeoutOne = timeout;
  else duelTimeoutTwo = timeout;
}

// בודק בכל פריים אם אויב פוגע בקוף באחד משני הצדדים.
function checkDuelCollisions() {
  if (!isDuelMode || duelOver) return;

  for (let playerIndex = 0; playerIndex < 2; playerIndex += 1) {
    const activeMonkey = getActiveDuelMonkey(playerIndex);
    const container = playerIndex === 0 ? duelFallingOne : duelFallingTwo;

    for (const item of container.querySelectorAll(".duel-falling-item")) {
      if (overlapsDuelSprites(item, activeMonkey)) {
        endDuel(playerIndex);
        return;
      }
    }
  }

  duelAnimationFrame = window.requestAnimationFrame(checkDuelCollisions);
}

// מסיים את הסבב הרגיל כשהקוף נפגע.
function endGame() {
  if (!gameOverElement.hidden) return;

  window.clearTimeout(spawnTimeout);
  window.cancelAnimationFrame(collisionFrame);
  doublePointsActive = false;
  backgroundMusic.pause();
  playSound(hitSound);
  document.body.classList.add("game-paused");
  pauseButton.disabled = true;
  finalScoreElement.textContent = score;
  gameOverElement.hidden = false;
  updatePersistentDisplays();
  restartButton.focus();
}

// עוצר או מחדש את האנימציה של כל האויבים שכבר נוצרו.
function setFallingItemsPaused(paused) {
  const playState = paused ? "paused" : "running";

  for (const item of fallingItems.querySelectorAll(".falling-item")) {
    item.style.animationPlayState = playState;
  }
}

// עוצר את טיימרי ההדגמה ומסתיר את האויב שלה.
function stopTitleDemo() {
  window.clearTimeout(demoWaveTimeout);
  window.clearTimeout(demoDodgeTimeout);
  window.clearTimeout(demoScoreTimeout);
  demoEnemy.hidden = true;
}

// מריץ הדגמה מתחלפת של התחמקויות וניקוד במסך הכותרת.
function startTitleDemo() {
  stopTitleDemo();
  let demoScore = 0;
  let wave = 0;
  demoStage.classList.remove("is-right", "shield-active", "double-active");
  demoScoreElement.textContent = demoScore;

  function runDemoWave() {
    const monkeyOnRight = demoStage.classList.contains("is-right");
    const doublePointsShown = wave % 3 === 2;
    const shieldShown = wave % 4 === 1;
    const enemy = itemTypes[wave % itemTypes.length];

    demoStage.classList.toggle("double-active", doublePointsShown);
    demoStage.classList.toggle("shield-active", shieldShown);
    demoEnemy.src = enemy.src;
    demoEnemy.style.left = monkeyOnRight ? "auto" : "calc(50% - 75px)";
    demoEnemy.style.right = monkeyOnRight ? "calc(50% - 75px)" : "auto";
    demoEnemy.hidden = false;
    demoEnemy.style.animation = "none";
    void demoEnemy.offsetWidth;
    demoEnemy.style.animation = `demo-fall ${enemy.fallDuration}ms linear forwards`;

    const dodgeDelay = Math.min(120, enemy.fallDuration * 0.12);
    demoDodgeTimeout = window.setTimeout(() => {
      demoStage.classList.toggle("is-right");
    }, dodgeDelay);

    demoScoreTimeout = window.setTimeout(() => {
      demoScore += doublePointsShown ? 2 : 1;
      demoScoreElement.textContent = demoScore;
      demoEnemy.hidden = true;
      demoStage.classList.remove("shield-active");
    }, enemy.fallDuration);

    wave += 1;
    demoWaveTimeout = window.setTimeout(runDemoWave, 2000);
  }

  runDemoWave();
}

// עוצר את הסבב הנוכחי ומחזיר את המשתמש למסך הכותרת.
function showTitleScreen() {
  window.clearTimeout(spawnTimeout);
  window.cancelAnimationFrame(collisionFrame);
  window.clearTimeout(duelTimeoutOne);
  window.clearTimeout(duelTimeoutTwo);
  window.cancelAnimationFrame(duelAnimationFrame);
  isDuelMode = false;
  duelOver = false;
  duelPaused = false;
  duelSoundsPlayingBeforePause = [];
  duelScreen.hidden = true;
  duelGameOver.hidden = true;
  duelPauseMenu.hidden = true;
  duelFallingOne.replaceChildren();
  duelFallingTwo.replaceChildren();
  duelPillarOne.classList.remove("is-right");
  duelPillarTwo.classList.remove("is-right");
  document.body.classList.remove("duel-active", "duel-paused");
  gameSounds.forEach((audio) => audio.pause());
  isPaused = false;
  isTitleScreen = true;
  soundsPlayingBeforePause = [];
  shieldActive = false;
  doublePointsActive = false;
  shieldOverlay.hidden = true;
  score = 0;
  scoreElement.textContent = score;
  scene.classList.remove("is-right");
  fallingItems.replaceChildren();
  document.body.classList.remove("game-paused");
  document.body.classList.add("title-screen-active");
  startScreen.hidden = false;
  gameOverElement.hidden = true;
  pauseMenu.hidden = true;
  shop.hide();
  pauseButton.disabled = true;
  if (audioUnlocked) startBackgroundMusic();
  updatePersistentDisplays();
  startTitleDemo();
}

// עוצר ומחדש את המשחק הרגיל בלי לאבד את הזמן שנותר להופעת האויב הבא.
// עוצר את המשחק הרגיל ושומר את הזמן שנותר להופעת אויב.
function pauseGame() {
  if (isPaused || !gameOverElement.hidden) return;

  isPaused = true;
  remainingSpawnDelay = Math.max(0, nextSpawnAt - Date.now());
  window.clearTimeout(spawnTimeout);
  window.cancelAnimationFrame(collisionFrame);
  setFallingItemsPaused(true);
  soundsPlayingBeforePause = gameSounds.filter((audio) => !audio.paused);
  gameSounds.forEach((audio) => audio.pause());
  document.body.classList.add("game-paused");
  pauseMenu.hidden = false;
  updatePersistentDisplays();
  continueButton.focus();
}

// ממשיך את המשחק הרגיל מאותה נקודה ומחזיר את המוזיקה.
function resumeGame() {
  if (!isPaused) return;

  isPaused = false;
  setFallingItemsPaused(false);
  document.body.classList.remove("game-paused");
  pauseMenu.hidden = true;
  if (!isMuted()) {
    const musicWasPlaying = soundsPlayingBeforePause.includes(backgroundMusic);
    soundsPlayingBeforePause.forEach((audio) => {
      const playback = audio.play();
      if (playback) {
        playback.catch((error) => {
          console.error("Audio playback failed:", error);
        });
      }
    });
    if (audioUnlocked && !musicWasPlaying) resumeBackgroundMusic();
  }
  soundsPlayingBeforePause = [];
  scheduleNextSpawn(remainingSpawnDelay);
  collisionFrame = window.requestAnimationFrame(checkCollisions);
  updatePersistentDisplays();
  pauseButton.focus();
}

// בודק פגיעות במצב לשחקן יחיד ומפעיל מגן אם יש.
function checkCollisions() {
  if (!gameOverElement.hidden || isPaused) return;

  const activeMonkey = scene.classList.contains("is-right")
    ? monkeyRight
    : monkeyLeft;
  const items = fallingItems.querySelectorAll(".falling-item");

  for (const item of items) {
    if (overlaps(item, activeMonkey)) {
      if (shieldActive) {
        shieldActive = false;
        shieldOverlay.hidden = true;
        item.remove();
        updatePersistentDisplays();
        return collisionFrame = window.requestAnimationFrame(checkCollisions);
      }

      endGame();
      return;
    }
  }

  collisionFrame = window.requestAnimationFrame(checkCollisions);
}

// בוחר סוג אויב לפי ההסתברויות שהוגדרו בראש הקובץ.
function chooseItem() {
  const roll = Math.random() * 100;
  let probabilityLimit = 0;

  return itemTypes.find((item) => {
    probabilityLimit += item.probability;
    return roll < probabilityLimit;
  });
}

// מציב אויב חדש מעל המסלול ומתחיל את האנימציה שלו.
function spawnItem() {
  const itemType = chooseItem();
  if (!itemType) {
    console.error("Could not select an enemy image.");
    return;
  }

  const item = document.createElement("img");
  const pillarBounds = pillar.getBoundingClientRect();
  const itemWidth = 110;
  const spawnOnLeft = Math.random() < 0.5;
  let animationStarted = false;
  let loadFailed = false;

  const startFall = () => {
    if (animationStarted || loadFailed) return;

    animationStarted = true;
    item.style.animation = `fall ${itemType.fallDuration}ms linear forwards`;
    if (isPaused) item.style.animationPlayState = "paused";
  };

  const handleImageError = () => {
    if (animationStarted || loadFailed) return;

    loadFailed = true;
    console.error(`Failed to load enemy image: ${itemType.src}`);
    item.remove();
  };

  item.alt = "";
  item.className = "falling-item";
  item.style.left = `${spawnOnLeft
    ? pillarBounds.left + 150 - itemWidth
    : pillarBounds.right - 150}px`;
  item.style.width = `${itemWidth}px`;
  item.addEventListener("load", startFall, { once: true });
  item.addEventListener("error", handleImageError, { once: true });
  item.addEventListener("animationend", () => {
    item.remove();
    if (gameOverElement.hidden) updateScore();
  }, { once: true });

  item.src = itemType.src;
  fallingItems.append(item);

  if (item.complete) {
    if (item.naturalWidth > 0) {
      startFall();
    } else {
      handleImageError();
    }
  }
}

// קובע מתי יופיע האויב הבא במצב לשחקן יחיד.
function scheduleNextSpawn(delay) {
  nextSpawnAt = Date.now() + delay;
  spawnTimeout = window.setTimeout(() => {
    if (!isPaused && gameOverElement.hidden) {
      spawnItem();
      remainingSpawnDelay = 1000;
      scheduleNextSpawn(remainingSpawnDelay);
    }
  }, delay);
}

// מאתחל משחק חדש לשני שחקנים ומפעיל את הטיימרים שלהם.
function startDuel() {
  stopTitleDemo();
  window.clearTimeout(spawnTimeout);
  window.cancelAnimationFrame(collisionFrame);
  window.clearTimeout(duelTimeoutOne);
  window.clearTimeout(duelTimeoutTwo);
  window.cancelAnimationFrame(duelAnimationFrame);
  gameSounds.forEach((audio) => audio.pause());
  isTitleScreen = false;
  isDuelMode = true;
  duelOver = false;
  duelPaused = false;
  duelSoundsPlayingBeforePause = [];
  duelScores = [0, 0];
  updateDuelScores();
  duelPillarOne.classList.remove("is-right");
  duelPillarTwo.classList.remove("is-right");
  duelFallingOne.replaceChildren();
  duelFallingTwo.replaceChildren();
  startScreen.hidden = true;
  duelGameOver.hidden = true;
  gameOverElement.hidden = true;
  pauseMenu.hidden = true;
  duelPauseMenu.hidden = true;
  shop.hide();
  duelScreen.hidden = false;
  document.body.classList.remove("title-screen-active", "game-paused", "duel-paused");
  document.body.classList.add("duel-active");
  duelRemainingSpawnDelays = [0, 0];
  scheduleDuelSpawn(0);
  scheduleDuelSpawn(1, 1450 + Math.random() * 600);
  duelAnimationFrame = window.requestAnimationFrame(checkDuelCollisions);
  if (audioUnlocked) startBackgroundMusic();
}

// מאתחל סבב יחיד ומתחיל את הטיימרים וההתנגשויות שלו.
function startGame() {
  stopTitleDemo();
  isDuelMode = false;
  duelOver = false;
  duelPaused = false;
  duelScreen.hidden = true;
  duelGameOver.hidden = true;
  duelPauseMenu.hidden = true;
  duelFallingOne.replaceChildren();
  duelFallingTwo.replaceChildren();
  document.body.classList.remove("duel-active", "duel-paused");
  window.clearTimeout(duelTimeoutOne);
  window.clearTimeout(duelTimeoutTwo);
  window.cancelAnimationFrame(duelAnimationFrame);
  window.clearTimeout(spawnTimeout);
  window.cancelAnimationFrame(collisionFrame);
  gameSounds.forEach((audio) => audio.pause());
  backgroundMusic.currentTime = 0;
  hitSound.currentTime = 0;
  switchSound.currentTime = 0;
  isPaused = false;
  isTitleScreen = false;
  shieldActive = false;
  doublePointsActive = false;
  shieldOverlay.hidden = true;
  score = 0;
  scoreElement.textContent = score;
  scene.classList.remove("is-right");
  fallingItems.replaceChildren();
  document.body.classList.remove("game-paused");
  document.body.classList.remove("title-screen-active");
  gameOverElement.hidden = true;
  startScreen.hidden = true;
  pauseMenu.hidden = true;
  shop.hide();
  pauseButton.disabled = false;
  if (audioUnlocked) startBackgroundMusic();
  remainingSpawnDelay = 1000;
  scheduleNextSpawn(remainingSpawnDelay);
  collisionFrame = window.requestAnimationFrame(checkCollisions);
  updatePersistentDisplays();
}

// מחבר את הכפתורים לפעולות המתאימות ומציג את מסך הכותרת בהפעלה.
restartButton.addEventListener("click", startGame);
playButton.addEventListener("click", startGame);
duelButton.addEventListener("click", startDuel);
returnTitleButton.addEventListener("click", showTitleScreen);
duelRestartButton.addEventListener("click", startDuel);
duelReturnTitleButton.addEventListener("click", showTitleScreen);
duelPauseButton.addEventListener("click", toggleDuelPause);
duelResumeButton.addEventListener("click", resumeDuel);
duelResetButton.addEventListener("click", startDuel);
duelPauseReturnTitleButton.addEventListener("click", showTitleScreen);
pauseButton.addEventListener("click", pauseGame);
continueButton.addEventListener("click", resumeGame);
resetButton.addEventListener("click", startGame);
pauseReturnTitleButton.addEventListener("click", showTitleScreen);
shieldButton.addEventListener("click", activateShield);
doublePointsButton.addEventListener("click", activateDoublePoints);
muteButton.addEventListener("click", toggleMute);
window.addEventListener("resize", () => {
  if (shieldActive) positionShieldOverMonkey();
});
showTitleScreen();