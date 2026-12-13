"use client";

import { useEffect, useState } from "react";

import { currentSubscription, dropForeignSubscription, pushSupported, stopPush, vapidPublicKey } from "@/lib/push/client";
import { createClient } from "@/lib/supabase/client";

type State = "hidden" | "off" | "on" | "blocked" | "failed" | "busy";

const TEXT: Record<Exclude<State, "hidden">, string> = {
  off: "Get an alert on this device when something here changes.",
  busy: "One moment…",
  on: "Alerts are on for this device. Signing out turns them off.",
  blocked: "Your browser is blocking alerts from this site. Allow them in its settings, then reload.",
  failed: "That did not work. Reload the page and try again.",
};

export function AlertsSwitch() {
  const [state, setState] = useState<State>("hidden");

  useEffect(() => {
    if (!vapidPublicKey || !pushSupported()) return;
    dropForeignSubscription()
      .then((s) => setState(s ? "on" : Notification.permission === "denied" ? "blocked" : "off"))
      .catch(() => setState("failed"));
  }, []);

  if (state === "hidden") return null;

  const turnOn = async () => {
    setState("busy");
    try {
      if ((await Notification.requestPermission()) !== "granted") return setState("blocked");
      await navigator.serviceWorker.register("/sw.js");
      const registration = await navigator.serviceWorker.ready;
      // A fresh address: one left by whoever used this browser before must not be reused.
      await stopPush();
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidPublicKey });
      const { endpoint, keys } = subscription.toJSON();
      const { error } = await createClient()
        .from("push_subscriptions")
        .insert({ endpoint: endpoint ?? "", p256dh: keys?.p256dh ?? "", auth_key: keys?.auth ?? "" });
      if (error) {
        await subscription.unsubscribe();
        throw new Error(error.code);
      }
      setState("on");
    } catch (error) {
      console.error("turn on alerts failed:", error instanceof Error ? error.message : error);
      setState("failed");
    }
  };

  const turnOff = async () => {
    setState("busy");
    try {
      const subscription = await currentSubscription();
      if (subscription) {
        const { error } = await createClient().from("push_subscriptions").delete().eq("endpoint", subscription.endpoint);
        // The address dies with the unsubscribe below, so a row left behind is dropped by the sender.
        if (error) console.error("remove alert address failed:", error.code);
      }
      await stopPush();
      setState("off");
    } catch (error) {
      console.error("turn off alerts failed:", error instanceof Error ? error.message : error);
      setState("failed");
    }
  };

  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
      <p aria-live="polite">{TEXT[state]}</p>
      {state === "on" ? (
        <button type="button" onClick={turnOff} className="button button-quiet shrink-0">
          Turn off
        </button>
      ) : state === "off" || state === "failed" ? (
        <button type="button" onClick={turnOn} className="button button-primary shrink-0">
          Turn on alerts
        </button>
      ) : null}
    </div>
  );
}
