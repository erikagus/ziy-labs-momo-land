import { Capacitor } from "@capacitor/core";
import { AD_CONFIG, AdTriggerMode } from "../config/monetization";

let sessionAdShown = false;
let initialized = false;

interface CapacitorAdMobPlugin {
  initialize?: (options: Record<string, unknown>) => Promise<void>;
  prepareInterstitial?: (options: Record<string, unknown>) => Promise<void>;
  showInterstitial?: () => Promise<void>;
}

function getNativeAdMob(): CapacitorAdMobPlugin | null {
  if (!Capacitor.isNativePlatform()) return null;
  const plugins = (window as unknown as { Capacitor?: { Plugins?: Record<string, unknown> } })
    ?.Capacitor?.Plugins;
  const admob = plugins?.AdMob as CapacitorAdMobPlugin | undefined;
  return admob ?? null;
}

/**
 * Initializes Google Play Designed-for-Families compliant AdMob configuration
 * (child-directed treatment + G-rated max content) when native plugin is present.
 */
export async function initAds(): Promise<void> {
  if (initialized || !AD_CONFIG.enabled) return;
  initialized = true;

  const admob = getNativeAdMob();
  if (!admob?.initialize) return;

  try {
    await admob.initialize({
      requestTrackingAuthorization: false,
      tagForChildDirectedTreatment: AD_CONFIG.childDirected,
      tagForUnderAgeOfConsent: AD_CONFIG.childDirected,
      maxAdContentRating: AD_CONFIG.maxAdContentRating,
    });
    if (admob.prepareInterstitial) {
      await admob.prepareInterstitial({
        adId: AD_CONFIG.androidTestInterstitialId,
        isTesting: true,
      });
    }
  } catch {
    // Never block offline toddler gameplay if ad SDK is unreachable
  }
}

export function hasShownSessionAd(): boolean {
  return sessionAdShown;
}

/**
 * Enforces strictly max 1 interstitial per session at the configured trigger.
 */
export async function maybeShowPromoInterstitial(source: AdTriggerMode): Promise<boolean> {
  if (!AD_CONFIG.enabled) return false;
  if (sessionAdShown) return false;
  if (source !== AD_CONFIG.triggerMode) return false;

  sessionAdShown = true;
  const admob = getNativeAdMob();
  if (!admob?.showInterstitial) {
    return false;
  }

  try {
    await admob.showInterstitial();
    return true;
  } catch {
    return false;
  }
}
