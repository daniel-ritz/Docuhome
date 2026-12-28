// DocuHome "reminders" Edge Function: emails users whose warranty or insurance is about to end.
// Called once a day by the database (supabase/reminders.sql), which also decides who gets an email.
// Sends through a Gmail account, because that reaches any address without owning a domain.
// Secrets needed: GMAIL_USER (the Gmail address), GMAIL_APP_PASSWORD (a 16-letter Google app password).
// "Verify JWT" must be off for this function: the caller is checked by the x-reminders-token header.

import nodemailer from "npm:nodemailer@11";

type Item = { item_id: string; name: string | null; kind: "warranty" | "insurance"; end_date: string; days: number };
type Person = { user_id: string; email: string; name: string | null; items: Item[] };

const SITE = "https://docuhome.vercel.app";
const USER = (Deno.env.get("GMAIL_USER") || "").trim();
const PASSWORD = (Deno.env.get("GMAIL_APP_PASSWORD") || "").replace(/\s/g, ""); // Google shows it with spaces
const MAX_EMAILS = 400; // Gmail allows about 500 a day
const MAX_MS = 110_000; // the free plan stops a function after 150 seconds

const out = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

function adminKey() {
  try {
    const key = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default;
    if (key) return key as string;
  } catch { /* older projects only have the key below */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
}

async function rpc(name: string, args: unknown) {
  const key = adminKey();
  const headers: Record<string, string> = { apikey: key, "Content-Type": "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/${name}`, {
    method: "POST", headers, body: JSON.stringify(args),
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${name}: ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : null;
}

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const clean = (s: string | null, max: number) => (s || "").replace(/\s+/g, " ").trim().slice(0, max);
const when = (n: number) => n === 0 ? "היום" : n === 1 ? "מחר" : n === 2 ? "בעוד יומיים" : `בעוד ${n} ימים`;
const date = (iso: string) => iso.split("-").reverse().join("/");
const title = (i: Item) => `${i.kind === "warranty" ? "האחריות" : "הביטוח"} על ${clean(i.name, 80) || "מוצר ללא שם"}`;
const ends = (i: Item) => `${i.kind === "warranty" ? "מסתיימת" : "מסתיים"} ${when(i.days)}`;

// Spam filters are wary of a new sender and of links to free hosting (vercel.app), so the email stays
// plain: calm wording, and one link whose full address is visible.
function buildEmail(person: Person) {
  const { items } = person;
  const name = clean(person.name, 40);
  const hello = name ? `שלום ${name},` : "שלום,";
  const intro = items.length === 1
    ? "זו תזכורת על תאריך ששמור בחשבון שלך ב-DocuHome:"
    : "זו תזכורת על תאריכים ששמורים בחשבון שלך ב-DocuHome:";
  const tip = "אם משהו במוצר לא עובד כמו שצריך, כדאי לפנות לשירות לפני שהתוקף מסתיים.";
  const why = "המייל נשלח כי בחשבון שלך ב-DocuHome מופעלות תזכורות במייל. אפשר לכבות אותן או לשנות כמה ימים מראש בעמוד התזכורות באתר:";
  const rows = items.map((i) => `
    <tr><td style="padding:14px 16px;border:1px solid #d5dbe5;border-radius:10px;background:#f6f8fb">
      <div style="font-size:17px;font-weight:bold">${escape(title(i))}</div>
      <div style="color:#444c5e;font-size:15px;padding-top:4px">${ends(i)}, ב-${date(i.end_date)}</div>
    </td></tr><tr><td style="height:10px"></td></tr>`).join("");
  return {
    subject: items.length === 1 ? `${title(items[0])} ${ends(items[0])}` : `${items.length} תאריכים מתקרבים ב-DocuHome`,
    text: [hello, intro, "", ...items.map((i) => `- ${title(i)} ${ends(i)}, ב-${date(i.end_date)}`), "", tip, "", why, `${SITE}/reminders`].join("\n"),
    html: `<!doctype html><html lang="he" dir="rtl"><body style="margin:0;background:#ffffff">
<div dir="rtl" style="max-width:520px;margin:0 auto;padding:24px 16px;font-family:Arial,sans-serif;text-align:right;color:#0b1433">
  <p style="font-size:20px;font-weight:bold;margin:0 0 20px">DocuHome</p>
  <p style="font-size:16px;margin:0 0 4px">${escape(hello)}</p>
  <p style="font-size:16px;margin:0 0 16px">${intro}</p>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" dir="rtl">${rows}</table>
  <p style="font-size:16px;margin:8px 0 20px">${tip}</p>
  <p style="font-size:13px;color:#5b6375;margin:0;border-top:1px solid #d5dbe5;padding-top:14px">${why}
    <a href="${SITE}/reminders" style="color:#0b5cad">${SITE}/reminders</a></p>
</div></body></html>`,
  };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return out({ error: "bad_request" }, 405);
  const token = req.headers.get("x-reminders-token");
  if (!token) return out({ error: "not_allowed" }, 401);

  let people: Person[];
  try { people = await rpc("reminders_due", { p_token: token }); } catch (e) {
    const detail = String(e);
    return /bad token/.test(detail) ? out({ error: "not_allowed" }, 401) : out({ error: "database", detail }, 500);
  }
  if (!USER || !PASSWORD) return out({ error: "missing_gmail_secrets" }, 500);

  const started = Date.now();
  const mail = nodemailer.createTransport({
    host: Deno.env.get("SMTP_HOST") || "smtp.gmail.com",
    port: Number(Deno.env.get("SMTP_PORT")) || 465, // Supabase blocks 25 and 587
    secure: true,
    pool: true,
    maxConnections: 1,
    auth: { user: USER, pass: PASSWORD },
  });
  let sent = 0, failed = 0, error = "";
  try {
    for (const person of people.slice(0, MAX_EMAILS)) {
      if (Date.now() - started > MAX_MS) break; // whoever is left gets the email tomorrow
      try {
        await mail.sendMail({ from: { name: "DocuHome", address: USER }, to: person.email, ...buildEmail(person) });
      } catch (e) {
        failed++;
        const { code, responseCode, message } = e as { code?: string; responseCode?: number; message?: string };
        error = code === "EAUTH" ? "gmail_login_refused" : String(message).replace(/\S+@\S+/g, "…").slice(0, 200);
        // one address that does not exist must not stop the rest; a login problem or a full daily quota must
        const badAddress = code === "EENVELOPE" || (responseCode ?? 0) >= 550;
        if (!badAddress || /5\.4\.5/.test(message || "")) break;
        continue;
      }
      await rpc("reminders_sent", { p_token: token, p_user: person.user_id, p_items: person.items });
      sent++;
    }
  } catch (e) {
    error = String(e).slice(0, 200); // could not record a send: stop, so nobody gets duplicates
  } finally {
    mail.close();
  }
  return out({ due: people.length, sent, failed, ...(error && { error }) }, error && !sent ? 502 : 200);
});
