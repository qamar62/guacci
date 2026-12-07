// Optional: when no rule matches, let Claude answer the customer's free-text question
// using Guacci's facts. Enabled only when ANTHROPIC_API_KEY is set.
import { menu } from "../menu";
import { deliveryAreas, site, type Lang } from "../site";

const facts = () =>
  [
    `Business: Guacci (غواتشي) — Emirati-managed home buffet catering in Abu Dhabi. Delivery within Abu Dhabi city only.`,
    `Areas: ${deliveryAreas.map((a) => a.en).join(", ")}.`,
    `Delivery fee AED ${site.deliveryFee}, free over AED ${site.freeDeliveryOver}. Minimum order AED ${site.minOrder}. Notice: ${site.noticeHours} hours. Prices include VAT.`,
    `Menu: ${menu.map((m) => `${m.name.en} / ${m.name.ar}: AED ${m.price} ${m.unit.en} (${m.serves.en})`).join("; ")}.`,
  ].join("\n");

export async function aiAnswer(question: string, lang: Lang): Promise<string | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL ?? "claude-haiku-5-5",
        max_tokens: 300,
        system: `You are the warm WhatsApp assistant of Guacci buffet. Reply in ${lang === "ar" ? "Gulf Arabic (Emirati tone)" : "English"}, max 3 short sentences, using only these facts. If unsure, say a team member will follow up. Never invent prices.\n\n${facts()}`,
        messages: [{ role: "user", content: question }],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    return data.content?.find((c) => c.type === "text")?.text ?? null;
  } catch {
    return null;
  }
}
