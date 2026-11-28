window.GameAds = (function () {
  // === REPLACE WITH YOUR REAL ADMOB UNIT IDS BEFORE PUBLISHING ===
  const IS_TESTING = true;
  const AD_IDS = {
    banner: 'ca-app-pub-3940256099942544/6300978111',
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917'
  };

  let initialized = false;
  let bannerVisible = false;
  let raceCount = 0;

  function getAdMob() {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob
      ? window.Capacitor.Plugins.AdMob
      : null;
  }

  function getHaptics() {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics
      ? window.Capacitor.Plugins.Haptics
      : null;
  }

  async function init() {
    const AdMob = getAdMob();
    if (!AdMob || initialized) return;
    try {
      await AdMob.initialize({ initializeForTesting: IS_TESTING });
      initialized = true;
      try {
        const consent = await AdMob.requestConsentInfo();
        if (consent.isConsentFormAvailable && consent.status === 'REQUIRED') {
          await AdMob.showConsentForm();
        }
      } catch (_) {}
      await showBanner();
      prepareInterstitial();
      prepareRewarded();
    } catch (e) {
      console.log('AdMob init skipped:', e);
    }
  }

  async function showBanner() {
    const AdMob = getAdMob();
    if (!AdMob || !initialized || bannerVisible) return;
    try {
      await AdMob.showBanner({
        adId: AD_IDS.banner,
        adSize: 'ADAPTIVE_BANNER',
        position: 'BOTTOM_CENTER',
        margin: 0,
        isTesting: IS_TESTING
      });
      bannerVisible = true;
    } catch (_) {}
  }

  async function hideBanner() {
    const AdMob = getAdMob();
    if (!AdMob || !initialized || !bannerVisible) return;
    try {
      await AdMob.hideBanner();
      bannerVisible = false;
    } catch (_) {}
  }

  async function prepareInterstitial() {
    const AdMob = getAdMob();
    if (!AdMob || !initialized) return;
    try {
      await AdMob.prepareInterstitial({ adId: AD_IDS.interstitial, isTesting: IS_TESTING });
    } catch (_) {}
  }

  async function maybeShowInterstitial() {
    raceCount++;
    if (raceCount % 2 !== 0) return; // Show every 2 races
    const AdMob = getAdMob();
    if (!AdMob || !initialized) return;
    try {
      await AdMob.showInterstitial();
    } catch (_) {}
    prepareInterstitial();
  }

  async function prepareRewarded() {
    const AdMob = getAdMob();
    if (!AdMob || !initialized) return;
    try {
      await AdMob.prepareRewardVideoAd({ adId: AD_IDS.rewarded, isTesting: IS_TESTING });
    } catch (_) {}
  }

  async function showRewarded(onRewardEarned) {
    const AdMob = getAdMob();
    // Browser preview fallback so you can test the button without Android
    if (!AdMob || !initialized) {
      if (typeof onRewardEarned === 'function') onRewardEarned();
      return;
    }
    try {
      const reward = await AdMob.showRewardVideoAd();
      if (reward && typeof onRewardEarned === 'function') {
        onRewardEarned();
      }
    } catch (_) {
      // If ad wasn't ready yet, reload for next time
    }
    prepareRewarded();
  }

  async function vibrate(style) {
    const Haptics = getHaptics();
    if (!Haptics) return;
    try {
      await Haptics.impact({ style: style || 'LIGHT' });
    } catch (_) {}
  }

  return { init, showBanner, hideBanner, maybeShowInterstitial, showRewarded, vibrate };
})();
