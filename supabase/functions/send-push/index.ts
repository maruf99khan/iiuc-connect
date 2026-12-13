// Pushes the notices that the database hands out to browsers that asked (D-082). pg_cron calls
// it every five minutes when something is due (private.run_push_job), with the email job's secret.
//
// Secrets (dashboard -> Edge Functions -> Secrets): VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and
// VAPID_SUBJECT (mailto: or https:). Without them nothing is claimed, so nothing is lost.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

import { NOTIFICATION_TEXT } from "../send-emails/text.ts";

type Due = { endpoint: string; p256dh: string; auth_key: string; kind: string; link: string };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const secret = req.headers.get("x-job-secret");
  if (!secret) return json({ error: "Not allowed." }, 401);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  // The secret is checked first, by an empty claim, so a stranger learns nothing and starts nothing.
  const allowed = await db.rpc("claim_pushes", { p_secret: secret, p_limit: 0 });
  if (allowed.error) {
    console.error("claim refused:", allowed.error.code);
    return json({ error: "Not allowed." }, allowed.error.code === "42501" ? 401 : 500);
  }

  const publicKey = Deno.env.get("VAPID_PUBLIC_KEY");
  const privateKey = Deno.env.get("VAPID_PRIVATE_KEY");
  const subject = Deno.env.get("VAPID_SUBJECT");
  if (!publicKey || !privateKey || !subject) return json({ skipped: "The VAPID secrets are not set." });
  webpush.setVapidDetails(subject, publicKey, privateKey);

  const { data, error } = await db.rpc("claim_pushes", { p_secret: secret, p_limit: 50 });
  if (error) {
    console.error("claim failed:", error.code);
    return json({ error: "Could not read the queue." }, 500);
  }

  const results = await Promise.all(
    (data as Due[]).map(async (due) => {
      const title = NOTIFICATION_TEXT[due.kind as keyof typeof NOTIFICATION_TEXT] ?? "Something changed.";
      try {
        await webpush.sendNotification(
          { endpoint: due.endpoint, keys: { p256dh: due.p256dh, auth: due.auth_key } },
          JSON.stringify({ title, link: due.link }),
          { TTL: 24 * 60 * 60, timeout: 10_000 },
        );
        return true;
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          const dropped = await db.rpc("drop_push_subscription", { p_secret: secret, p_endpoint: due.endpoint });
          if (dropped.error) console.error("could not drop a dead address:", dropped.error.code);
        } else {
          console.error("push failed:", status);
        }
        return false;
      }
    }),
  );
  return json({ sent: results.filter(Boolean).length, due: results.length });
});
