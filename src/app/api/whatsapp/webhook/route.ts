/**
 * WhatsApp webhook for Evolution API.
 *
 * In Evolution API set the instance webhook to:
 *   https://<your-domain>/api/whatsapp/webhook   (event: MESSAGES_UPSERT)
 *
 * Test without WhatsApp:
 *   curl -X POST http://localhost:3000/api/whatsapp/webhook \
 *     -H 'content-type: application/json' \
 *     -d '{"event":"messages.upsert","data":{"key":{"remoteJid":"971500000000@s.whatsapp.net","fromMe":false},"pushName":"Sara","message":{"conversation":"ابي بوفيه ٣٠ شخص"}}}'
 */
import { NextResponse } from "next/server";
import { handle, renderText, type Session } from "@/lib/bot/engine";
import { aiAnswer } from "@/lib/bot/ai";
import { evolutionConfigured, sendImage, sendText } from "@/lib/bot/evolution";
import { formatPrice, img } from "@/lib/site";

export const dynamic = "force-dynamic";

// NOTE: in-memory sessions are fine for a single PM2 process / demo.
// For production with several instances, store sessions in Redis or the database.
const sessions = new Map<string, { s: Session; at: number }>();
const TTL = 1000 * 60 * 60 * 24;

type EvoMsg = {
  event?: string;
  data?: {
    key?: { remoteJid?: string; fromMe?: boolean };
    pushName?: string;
    message?: {
      conversation?: string;
      extendedTextMessage?: { text?: string };
      buttonsResponseMessage?: { selectedButtonId?: string; selectedDisplayText?: string };
      listResponseMessage?: { singleSelectReply?: { selectedRowId?: string }; title?: string };
    };
  };
};

export async function GET() {
  return NextResponse.json({ ok: true, service: "guacci-whatsapp-bot", evolution: evolutionConfigured(), sessions: sessions.size });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as EvoMsg;
  const ev = (body.event ?? "").toLowerCase().replace("_", ".");
  if (ev && ev !== "messages.upsert") return NextResponse.json({ ignored: ev });

  const d = body.data;
  const jid = d?.key?.remoteJid ?? "";
  if (!jid || d?.key?.fromMe || jid.endsWith("@g.us") || jid === "status@broadcast") return NextResponse.json({ ignored: true });

  const m = d?.message ?? {};
  const text = m.conversation ?? m.extendedTextMessage?.text ?? m.buttonsResponseMessage?.selectedDisplayText ?? m.listResponseMessage?.title;
  const buttonId = m.buttonsResponseMessage?.selectedButtonId ?? m.listResponseMessage?.singleSelectReply?.selectedRowId;
  if (!text && !buttonId) return NextResponse.json({ ignored: "no-text" });

  const number = jid.split("@")[0];
  const cached = sessions.get(number);
  const prev = cached && Date.now() - cached.at < TTL ? cached.s : undefined;

  const result = handle(prev, { text, buttonId }, { pushName: prev ? undefined : d?.pushName?.split(" ")[0] });
  sessions.set(number, { s: result.session, at: Date.now() });

  const lang = result.session.lang;
  const outgoing: { text: string; image?: string }[] = [];

  if (result.fallback && text) {
    const ai = await aiAnswer(text, lang);
    if (ai) outgoing.push({ text: ai });
    else outgoing.push(...result.replies.map((r) => ({ text: renderText(r, lang), image: r.image })));
  } else {
    outgoing.push(...result.replies.map((r) => ({ text: renderText(r, lang), image: r.image })));
  }

  for (const o of outgoing) {
    if (o.image) await sendImage(number, o.image.startsWith("http") ? o.image : img(o.image, 900), o.text);
    else await sendText(number, o.text);
  }

  // Alerts to the owner
  const admin = process.env.ADMIN_WHATSAPP;
  if (admin) {
    if (result.order) {
      const o = result.order;
      await sendText(admin, `🔔 طلب جديد ${o.id}\n👤 ${o.customer} (+${number})\n🍽️ ${o.items}\n👥 ${o.guests} شخص\n📅 ${o.eventDate} ${o.slot}\n📍 ${o.area}\n💰 ${formatPrice(o.total, "ar")}`);
      // TODO: persist the order to your DB here and schedule the reminder (n8n / cron)
    }
    if (result.events.some((e) => e.type === "handoff")) {
      await sendText(admin, `👩🏻‍💼 عميل يطلب التحدث مع موظفة: +${number}\nhttps://wa.me/${number}`);
    }
  }

  return NextResponse.json({ ok: true, sent: outgoing.length, dryRun: !evolutionConfigured(), replies: outgoing, events: result.events, order: result.order ?? null });
}
