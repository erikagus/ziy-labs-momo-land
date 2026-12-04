import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

export async function impactLight(): Promise<void> {
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // No-op on desktop web browsers
  }
}

export async function impactMedium(): Promise<void> {
  try {
    await Haptics.impact({ style: ImpactStyle.Medium });
  } catch {
    // No-op on desktop web browsers
  }
}

export async function notifySuccess(): Promise<void> {
  try {
    await Haptics.notification({ type: NotificationType.Success });
  } catch {
    // No-op on desktop web browsers
  }
}
