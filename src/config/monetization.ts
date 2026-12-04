export const MONETIZATION_MODE = "FREE_PROMO_ADS" as const;

export const IS_ALL_FREE_PROMO = MONETIZATION_MODE === "FREE_PROMO_ADS";

export type AdTriggerMode = "natural_break" | "after_splash";

export const AD_CONFIG = {
  enabled: true,
  maxInterstitialsPerSession: 1,
  triggerMode: "natural_break" as AdTriggerMode,
  childDirected: true,
  maxAdContentRating: "G" as const,
  /** Google AdMob official Android interstitial test unit ID for debug builds */
  androidTestInterstitialId: "ca-app-pub-3940256099942544/1033173712",
} as const;
