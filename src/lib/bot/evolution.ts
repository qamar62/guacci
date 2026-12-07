// Thin client for Evolution API (self-hosted WhatsApp gateway).
// Docs: https://doc.evolution-api.com

const BASE = process.env.EVOLUTION_API_URL?.replace(/\/$/, "");
const KEY = process.env.EVOLUTION_API_KEY ?? "";
const INSTANCE = process.env.EVOLUTION_INSTANCE ?? "guacci";

export const evolutionConfigured = () => Boolean(BASE && KEY);

async function post(path: string, body: unknown) {
  if (!evolutionConfigured()) return { skipped: true };
  const res = await fetch(`${BASE}${path}/${INSTANCE}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: KEY },
    body: JSON.stringify(body),
  });
  if (!res.ok) console.error("[evolution]", path, res.status, await res.text().catch(() => ""));
  return { ok: res.ok };
}

export const sendText = (number: string, text: string) => post("/message/sendText", { number, text, delay: 900 });

export const sendImage = (number: string, media: string, caption: string) =>
  post("/message/sendMedia", { number, mediatype: "image", mimetype: "image/jpeg", media, caption, delay: 900 });
