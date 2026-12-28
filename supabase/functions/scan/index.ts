// DocuHome "scan" Edge Function: reads a receipt / warranty / insurance / repair document
// with Google Gemini (free tier) and returns the product fields as JSON.
// Flash-Lite first: it has the biggest free daily quota; if its quota is used up we try the next model.
// Secret needed: GEMINI_API_KEY (Supabase → Edge Functions → Secrets). Optional: GEMINI_MODEL.

const KEY = Deno.env.get("GEMINI_API_KEY");
const MODELS = (Deno.env.get("GEMINI_MODEL") || "gemini-flash-lite-latest,gemini-flash-latest,gemini-2.5-flash-lite")
  .split(",").map((m) => m.trim()).filter(Boolean);
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });

// language: the language of the site for this user. Contact roles stay in Hebrew: the site stores them that way and translates them.
const buildPrompt = (today: string, known: unknown, language: string) => `You are the document agent of DocuHome, a home-documents app (Israel, ${language} UI). The attached image(s) are documents a user uploaded for ONE household product: a purchase receipt/invoice, a warranty certificate, an insurance policy, a repair/technician invoice, or a user manual. Hebrew or English.
Today is ${today}. Known values for this product (keep consistent): ${JSON.stringify(known || {})}.
Reply with ONLY one JSON object:
{"docType":"receipt|warranty|insurance|repair|manual|other",
 "name":"short ${language} product name as people say it, e.g. ${language === "English" ? "Bosch 8 kg washing machine" : "מכונת כביסה בוש 8 ק״ג"}" or null,
 "cat":"kitchen|tech|furn|laundry|elec|other" (kitchen=fridges, ovens, dishwashers, small kitchen appliances; tech=TV, computers, phones; furn=furniture; laundry=washers/dryers; elec=other home electrical e.g. AC, heaters, vacuum) or null,
 "brand":"brand and model" or null,"serial":"serial number" or null,"store":"seller name" or null,
 "buyDate":"YYYY-MM-DD" or null,"price":number in ILS incl. VAT or null,
 "warrantyMonths":number or null,"warEnd":"YYYY-MM-DD" or null,
 "insCo":string or null,"insNo":string or null,"insEnd":"YYYY-MM-DD" or null,
 "repair":{"date":"YYYY-MM-DD","who":"technician/lab","cost":number,"desc":"what was fixed, ${language}"} or null,
 "contacts":[{"role":"one of: שירות יבואן רשמי | ספק / חנות | טכנאי | ביטוח","name":"${language} display name","detail":"hours or short note in ${language}, or empty","phone":"as printed"}] (only contacts with a phone number visible; [] if none),
 "summary":"one short ${language} sentence: what the document is and anything important"}
Use null for anything not visible. Israeli dates are day/month/year. Never invent values.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return out({ error: "bad_request" }, 405);
  if (!KEY) return out({ error: "no_key" }, 500);

  // only signed-in DocuHome users
  const who = await fetch(`${Deno.env.get("SUPABASE_URL")}/auth/v1/user`, {
    headers: { Authorization: req.headers.get("authorization") || "", apikey: req.headers.get("apikey") || "" },
  });
  if (!who.ok) return out({ error: "not_signed_in" }, 401);

  let body: { images?: { mime: string; data: string }[]; known?: unknown; today?: string; lang?: string };
  try { body = await req.json(); } catch { return out({ error: "bad_request" }, 400); }
  const images = (body.images || []).slice(0, 3).filter((i) =>
    i && /^image\/(jpeg|png|webp)$/.test(i.mime) && typeof i.data === "string" && i.data.length < 7_000_000);
  if (!images.length) return out({ error: "image_rejected" }, 400);
  const today: string = /^\d{4}-\d{2}-\d{2}$/.test(body.today || "") ? body.today as string : new Date().toISOString().slice(0, 10);

  const payload = {
    contents: [{ parts: [{ text: buildPrompt(today, body.known, body.lang === "en" ? "English" : "Hebrew") }, ...images.map((i) => ({ inline_data: { mime_type: i.mime, data: i.data } }))] }],
    generationConfig: { responseMimeType: "application/json", temperature: 0 },
  };
  let limited = false;
  for (const model of MODELS) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": KEY }, body: JSON.stringify(payload),
    });
    if (r.status === 404) continue; // model name not available: try the next one
    if (r.status === 429 || r.status === 503) { limited = true; continue; } // quota used up / busy: next model
    if (r.status === 400 || r.status === 403) {
      const t = await r.text();
      return out({ error: /API key|API_KEY|permission/i.test(t) ? "bad_key" : "image_rejected", detail: t.slice(0, 300) }, 502);
    }
    if (!r.ok) return out({ error: "refused", detail: (await r.text()).slice(0, 300) }, 502);
    const j = await r.json();
    const text = (j.candidates?.[0]?.content?.parts || []).map((p: { text?: string }) => p.text || "").join("");
    try {
      const s = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
      return out({ result: JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1)), model });
    } catch { return out({ error: "invalid_json" }, 502); }
  }
  return out({ error: limited ? "rate_limited" : "no_model" }, limited ? 429 : 502);
});
