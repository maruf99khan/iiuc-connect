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

/**
 * This browser's subscription, if it is the signed-in member's. One that belongs to nobody who is
 * signed in is stopped. A failed question changes nothing.
 */
export async function dropForeignSubscription() {
  const subscription = await currentSubscription();
  if (!subscription) return null;
  // Loaded only when a browser has alerts, so other visitors do not pay for it.
  const { createClient } = await import("@/lib/supabase/client");
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getSession();
  if (auth.session) {
    const { data, error } = await supabase.from("push_subscriptions").select("id").eq("endpoint", subscription.endpoint).maybeSingle();
    if (error) throw new Error(error.code);
    if (data) return subscription;
  }
  await subscription.unsubscribe();
  return null;
}
