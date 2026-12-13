/** Browser side of phone alerts. Unset public key means alerts are not offered. */
export const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

export const pushSupported = () =>
  typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

export async function currentSubscription() {
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration("/sw.js");
  return (await registration?.pushManager.getSubscription()) ?? null;
}

/** Stops alerts in this browser. The sender drops the dead address the next time it tries it. */
export async function stopPush() {
  await (await currentSubscription())?.unsubscribe();
}
