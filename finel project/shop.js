// לוגיקת החנות, הקניות והקודים הסודיים.
window.MonkeyJumpShop = (() => {
  const shopMenu = document.querySelector("#shop-menu");
  const shopTotalPointsElement = document.querySelector("#shop-total-points");
  const shopShieldCountElement = document.querySelector("#shop-shield-count");
  const buyShieldButton = document.querySelector("#buy-shield-button");
  const shieldPriceElement = document.querySelector("#shield-price");
  const doublePointsShopCountElement = document.querySelector("#double-points-shop-count");
  const buyDoublePointsButton = document.querySelector("#buy-double-points-button");
  const doublePointsPriceElement = document.querySelector("#double-points-price");
  const shopCodeInput = document.querySelector("#shop-code");
  const redeemCodeButton = document.querySelector("#redeem-code-button");
  const codeMessage = document.querySelector("#code-message");
  const resetSaveConfirmation = document.querySelector("#reset-save-confirmation");
  const cancelSaveResetButton = document.querySelector("#cancel-save-reset-button");
  const confirmSaveResetButton = document.querySelector("#confirm-save-reset-button");
  const closeShopButton = document.querySelector("#close-shop-button");
  const pauseMenu = document.querySelector("#pause-menu");
  const shieldPrice = 35;
  const doublePointsPrice = 40;

  function create({
    getState,
    setProgress,
    refreshDisplays,
    pauseGame,
    resumeGame,
    resetProgress,
    restartGame,
  }) {
    let shopIsFree = false;

    // מעדכן את פרטי החנות לפי מצב המשחק וההתקדמות השמורה.
    function updateDisplays(state) {
      const currentShieldPrice = shopIsFree ? 0 : shieldPrice;
      const currentDoublePointsPrice = shopIsFree ? 0 : doublePointsPrice;

      shopTotalPointsElement.textContent = state.totalPoints;
      shopShieldCountElement.textContent = state.shieldCount;
      shieldPriceElement.textContent = currentShieldPrice;
      buyShieldButton.disabled = state.totalPoints < currentShieldPrice;
      doublePointsShopCountElement.textContent = state.doublePointsCount;
      doublePointsPriceElement.textContent = currentDoublePointsPrice;
      buyDoublePointsButton.disabled = state.totalPoints < currentDoublePointsPrice;
    }

    function hide() {
      shopMenu.hidden = true;
      resetSaveConfirmation.hidden = true;
    }

    // משהה את המשחק לפני פתיחת החנות, ומונע קנייה בזמן מסך פתיחה או משחק זוגי.
    function open() {
      const state = getState();
      if (state.isDuelMode || state.isTitleScreen || state.isPaused || state.gameOver) return;

      pauseGame();
      pauseMenu.hidden = true;
      shopMenu.hidden = false;
      refreshDisplays();
      closeShopButton.focus();
    }

    function close() {
      if (shopMenu.hidden) return;

      hide();
      resumeGame();
    }

    // קונה מגן או ניקוד כפול, ומעדכן את השמירה ואת התצוגה.
    function buyShield() {
      const state = getState();
      const price = shopIsFree ? 0 : shieldPrice;
      if (state.totalPoints < price) return;

      setProgress({
        totalPoints: state.totalPoints - price,
        shieldCount: state.shieldCount + 1,
      });
      refreshDisplays();
    }

    function buyDoublePoints() {
      const state = getState();
      const price = shopIsFree ? 0 : doublePointsPrice;
      if (state.totalPoints < price) return;

      setProgress({
        totalPoints: state.totalPoints - price,
        doublePointsCount: state.doublePointsCount + 1,
      });
      refreshDisplays();
    }

    // בודק את הקוד שהוזן ומבקש אישור נפרד לפני איפוס שמירה.
    function redeemCode() {
      const code = shopCodeInput.value;
      codeMessage.textContent = "";
      resetSaveConfirmation.hidden = true;

      if (!/^\d{4}$/.test(code)) {
        codeMessage.textContent = "יש להזין קוד בן ארבע ספרות.";
        return;
      }

      if (code === "0207") {
        shopIsFree = true;
        codeMessage.textContent = "הקוד הופעל — כל הקניות בחנות בחינם.";
      } else if (code === "0000") {
        shopIsFree = false;
        codeMessage.textContent = "החנות חזרה למחירים הרגילים. הניקוד, השיא והמלאי נשמרו.";
      } else if (code === "0001") {
        codeMessage.textContent = "קוד איפוס: יש לאשר לפני מחיקת השמירה.";
        resetSaveConfirmation.hidden = false;
        confirmSaveResetButton.focus();
      } else {
        codeMessage.textContent = "הקוד לא קיים.";
        return;
      }

      shopCodeInput.value = "";
      refreshDisplays();
    }

    function cancelSaveReset() {
      resetSaveConfirmation.hidden = true;
      shopCodeInput.focus();
    }

    function confirmSaveReset() {
      resetProgress();
      shopIsFree = false;
      resetSaveConfirmation.hidden = true;
      codeMessage.textContent = "השמירה אופסה. אפשר להשתמש בקוד שוב בכל עת.";
      refreshDisplays();
      restartGame();
    }

    buyShieldButton.addEventListener("click", buyShield);
    buyDoublePointsButton.addEventListener("click", buyDoublePoints);
    redeemCodeButton.addEventListener("click", redeemCode);
    cancelSaveResetButton.addEventListener("click", cancelSaveReset);
    confirmSaveResetButton.addEventListener("click", confirmSaveReset);
    closeShopButton.addEventListener("click", close);
    shopCodeInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") redeemCode();
    });

    return { open, close, hide, updateDisplays };
  }

  return { create };
})();
