// ניהול צלילי המשחק והמוזיקה במקום אחד.
window.MonkeyJumpAudio = (() => {
  const backgroundMusic = new Audio("assets/background-music.mp3");
  const hitSound = new Audio("assets/kill-sound.wav");
  const switchSound = new Audio("assets/side-switch.wav");
  const shieldSound = new Audio("assets/shield-activation.wav");
  const gameSounds = [backgroundMusic, hitSound, switchSound, shieldSound];
  let muted = false;

  backgroundMusic.loop = true;

  function playSound(audio) {
    if (muted) return;

    audio.currentTime = 0;
    const playback = audio.play();
    if (playback) {
      playback.catch((error) => {
        console.error("Audio playback failed:", error);
      });
    }
  }

  function startBackgroundMusic() {
    if (muted) return;

    backgroundMusic.currentTime = 0;
    playSound(backgroundMusic);
  }

  function resumeBackgroundMusic() {
    if (muted) return;

    const playback = backgroundMusic.play();
    if (playback) {
      playback.catch((error) => {
        console.error("Audio playback failed:", error);
      });
    }
  }

  function setMuted(value) {
    muted = value;
    if (muted) gameSounds.forEach((audio) => audio.pause());
  }

  return {
    backgroundMusic,
    hitSound,
    switchSound,
    shieldSound,
    gameSounds,
    playSound,
    startBackgroundMusic,
    resumeBackgroundMusic,
    setMuted,
    isMuted: () => muted,
  };
})();
