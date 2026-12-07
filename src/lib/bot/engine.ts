/**
 * Guacci WhatsApp assistant — conversation engine.
 *
 * Pure and framework-free: the same engine powers
 *   • the live simulator on /whatsapp-demo (runs in the browser), and
 *   • the real WhatsApp webhook at /api/whatsapp/webhook (Evolution API).
 *
 * handle(session, input) → { session, replies, events, order? }
 */

import { getItem, menu, categories, type MenuItem, type CategoryId } from "../menu";
import { deliveryAreas, formatPrice, outOfAreaKeys, site, toArDigits, type Lang } from "../site";

/* ─────────── Types ─────────── */

export type Button = { id: string; title: string; desc?: string };
export type Reply = { text: string; buttons?: Button[]; image?: string };
export type BotEvent = {
  type: "intent" | "entities" | "quote" | "order" | "notify" | "schedule" | "handoff" | "area" | "lang" | "payment";
  label: string;
};

type Step =
  | "main"
  | "menu_cat"
  | "menu_item"
  | "item_detail"
  | "occasion"
  | "guests"
  | "package"
  | "upsell"
  | "date"
  | "slot"
  | "area"
  | "name"
  | "confirm"
  | "track"
  | "human"
  | "after_order";

export type Draft = {
  occasion?: string;
  guests?: number;
  slug?: string;
  addCoffee?: boolean;
  date?: string; // yyyy-mm-dd
  slot?: string;
  area?: string;
  name?: string;
};

export type Session = {
  lang: Lang;
  step: Step;
  draft: Draft;
  options: Button[];
  name?: string;
  lastOrderId?: string;
  ordersCount: number;
};

export type CreatedOrder = {
  id: string;
  customer: string;
  area: string;
  eventDate: string;
  slot: string;
  guests: number;
  items: string;
  total: number;
  occasion?: string;
};

export type Input = { text?: string; buttonId?: string };
export type Ctx = { now?: Date; phone?: string; pushName?: string; orderId?: () => string };
export type Result = { session: Session; replies: Reply[]; events: BotEvent[]; order?: CreatedOrder; fallback?: boolean };

/* ─────────── Helpers ─────────── */

const AR_RE = /[\u0600-\u06FF]/;
const normDigits = (s: string) => s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
const norm = (s: string) =>
  normDigits(s)
    .toLowerCase()
    .replace(/[إأآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[ًٌٍَُِّْـ]/g, "")
    .trim();
const has = (text: string, words: string[]) => words.some((w) => text.includes(norm(w)));

const T = (lang: Lang, ar: string, en: string) => (lang === "ar" ? ar : en);
const n = (lang: Lang, v: number | string) => (lang === "ar" ? toArDigits(v) : String(v));
const price = (lang: Lang, v: number) => formatPrice(v, lang);

export function newSession(lang: Lang = "ar"): Session {
  return { lang, step: "main", draft: {}, options: [], ordersCount: 0 };
}

/** Price for a package at a given guest count. */
export function quotePrice(item: MenuItem, guests: number) {
  const unit = item.unit.en;
  if (unit === "per guest") {
    const d = guests >= 100 ? 0.88 : guests >= 50 ? 0.93 : 1;
    return Math.round(item.price * guests * d);
  }
  if (unit === "per box") return item.price * guests;
  const base = item.variants[0];
  const per = Math.max(1, base.guests);
  return Math.ceil(guests / per) * base.price;
}
const coffeePrice = (guests: number) => (guests > 50 ? 700 : 450);

function fmtDate(iso: string, lang: Lang) {
  const d = new Date(iso + "T12:00:00");
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-AE-u-nu-arab" : "en-GB", { weekday: "long", day: "numeric", month: "long" }).format(d);
}
const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* ─────────── Entity extraction (free text understanding) ─────────── */

const occasionWords: { id: string; ar: string; en: string; keys: string[] }[] = [
  { id: "majlis", ar: "عزيمة / مجلس", en: "Gathering / majlis", keys: ["عزيمه", "عزومه", "عزايم", "مجلس", "غدا", "عشا", "gathering", "majlis", "dinner", "lunch", "family"] },
  { id: "wedding", ar: "ملكة / عرس", en: "Engagement / wedding", keys: ["ملكه", "عرس", "زواج", "خطوبه", "wedding", "engagement"] },
  { id: "party", ar: "عيد ميلاد / حفلة", en: "Birthday / party", keys: ["ميلاد", "حفله", "تخرج", "استقبال مولود", "birthday", "party", "graduation", "baby"] },
  { id: "corporate", ar: "اجتماع / شركة", en: "Meeting / corporate", keys: ["اجتماع", "شركه", "مكتب", "دوام", "meeting", "office", "corporate", "company"] },
  { id: "breakfast", ar: "فطور / صباحية", en: "Breakfast / morning", keys: ["فطور", "صباحيه", "ريوق", "breakfast", "morning"] },
];

const dayNames: { idx: number; keys: string[] }[] = [
  { idx: 0, keys: ["الاحد", "sunday"] },
  { idx: 1, keys: ["الاثنين", "monday"] },
  { idx: 2, keys: ["الثلاثاء", "tuesday"] },
  { idx: 3, keys: ["الاربعاء", "wednesday"] },
  { idx: 4, keys: ["الخميس", "thursday"] },
  { idx: 5, keys: ["الجمعه", "friday"] },
  { idx: 6, keys: ["السبت", "saturday"] },
];

export function parseGuests(raw: string): number | undefined {
  const t = norm(raw);
  const m = t.match(/(\d{1,4})\s*(شخص|اشخاص|نفر|ضيف|ضيوف|نفس|حبه|بوكس|guest|guests|people|pax|persons|person)?/);
  if (m && (m[2] || /^\s*\d{1,4}\s*$/.test(t))) return Number(m[1]);
  const words: [string[], number][] = [
    [["عشرين", "twenty"], 20],
    [["ثلاثين", "thirty"], 30],
    [["اربعين", "forty"], 40],
    [["خمسين", "fifty"], 50],
    [["مية", "ميه", "مائه", "hundred"], 100],
    [["عشره", "عشر", "ten"], 10],
    [["خمسطعش", "خمسة عشر", "fifteen"], 15],
  ];
  for (const [k, v] of words) if (has(t, k)) return v;
  return undefined;
}

export function parseDate(raw: string, now: Date): string | undefined {
  const t = norm(raw);
  const base = new Date(now);
  if (has(t, ["بعد بكره", "بعد باچر", "بعد باكر", "day after tomorrow"])) {
    base.setDate(base.getDate() + 2);
    return isoDay(base);
  }
  if (has(t, ["بكره", "باچر", "باكر", "غدا", "tomorrow"])) {
    base.setDate(base.getDate() + 1);
    return isoDay(base);
  }
  if (has(t, ["اليوم", "الحين", "today", "tonight"])) return isoDay(base);
  for (const d of dayNames) {
    if (has(t, d.keys)) {
      let diff = (d.idx - base.getDay() + 7) % 7;
      if (diff === 0) diff = 7;
      base.setDate(base.getDate() + diff);
      return isoDay(base);
    }
  }
  const m = t.match(/(\d{1,2})\s*[\/\-.]\s*(\d{1,2})(?:\s*[\/\-.]\s*(\d{2,4}))?/);
  if (m) {
    const day = Number(m[1]);
    const month = Number(m[2]) - 1;
    let year = m[3] ? Number(m[3]) : base.getFullYear();
    if (year < 100) year += 2000;
    const d = new Date(year, month, day, 12);
    if (!m[3] && d < now) d.setFullYear(d.getFullYear() + 1);
    if (!isNaN(d.getTime())) return isoDay(d);
  }
  return undefined;
}

export function parseSlot(raw: string): string | undefined {
  const t = norm(raw);
  const m = t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm|ص|م|الصبح|صباحا|العصر|المغرب|مساء|المسا|بالليل|الليل)?/);
  if (m) {
    let h = Number(m[1]);
    const suffix = m[3] ?? "";
    const pm = /pm|م|مساء|المسا|الليل|بالليل|المغرب|العصر/.test(suffix) && !/ص|am|الصبح|صباحا/.test(suffix);
    if (pm && h < 12) h += 12;
    if (!suffix && h >= 1 && h <= 6) h += 12; // "7" → evening default for events
    if (!suffix && h >= 7 && h <= 11 && /مسا|ليل|عشا/.test(t)) h += 12;
    if (h >= 0 && h <= 23) return `${String(h).padStart(2, "0")}:${m[2] ?? "00"}`;
  }
  if (has(t, ["ظهر", "غدا", "lunch", "noon"])) return "13:00";
  if (has(t, ["عصر", "afternoon"])) return "16:00";
  if (has(t, ["مغرب", "evening"])) return "18:30";
  if (has(t, ["عشا", "dinner", "night"])) return "20:30";
  if (has(t, ["صبح", "فطور", "morning", "breakfast"])) return "09:00";
  return undefined;
}

export function matchArea(raw: string): { ok: true; area: (typeof deliveryAreas)[number] } | { ok: false; outside: boolean } {
  const t = norm(raw);
  if (outOfAreaKeys.some((k) => t.includes(norm(k)))) return { ok: false, outside: true };
  for (const a of deliveryAreas) if (a.keys.some((k) => t.includes(norm(k)))) return { ok: true, area: a };
  if (has(t, ["ابوظبي", "abu dhabi", "abudhabi"])) return { ok: true, area: deliveryAreas[0] };
  return { ok: false, outside: false };
}

function detectOccasion(t: string) {
  return occasionWords.find((o) => has(t, o.keys));
}

/* ─────────── Reply builders ─────────── */

function mainMenu(s: Session, greet = false): Reply[] {
  const L = s.lang;
  const hello = s.name ? T(L, `أهلاً ${s.name} 🌸`, `Welcome back ${s.name} 🌸`) : T(L, "أهلاً وسهلاً بك في غواتشي 🌸", "Welcome to Guacci 🌸");
  const intro = greet
    ? `${hello}\n${T(L, "أنا مساعدة غواتشي الذكية، أقدر أساعدك تختار البوفيه، أحسب لك السعر، وأحجز موعدك في أقل من دقيقة ✨", "I'm Guacci's smart assistant — I can help you pick a buffet, get an instant quote and book your date in under a minute ✨")}`
    : T(L, "كيف أقدر أخدمك؟ 👇", "How can I help? 👇");
  const buttons: Button[] = [
    { id: "book", title: T(L, "🍽️ احجز بوفيه / عرض سعر", "🍽️ Book a buffet / quote") },
    { id: "menu", title: T(L, "📖 المنيو والأسعار", "📖 Menu & prices") },
    { id: "track", title: T(L, "📦 تتبع طلبي", "📦 Track my order") },
    { id: "areas", title: T(L, "🚚 مناطق التوصيل", "🚚 Delivery areas") },
    { id: "human", title: T(L, "👩🏻‍💼 كلم موظفة", "👩🏻‍💼 Talk to the team") },
  ];
  s.step = "main";
  s.options = buttons;
  return [{ text: intro, buttons }];
}

function categoryMenu(s: Session): Reply[] {
  const L = s.lang;
  const buttons = categories.map((c) => ({ id: `cat:${c.id}`, title: c.name[L], desc: c.blurb[L] }));
  buttons.push({ id: "main", title: T(L, "↩️ القائمة الرئيسية", "↩️ Main menu"), desc: "" });
  s.step = "menu_cat";
  s.options = buttons;
  return [{ text: T(L, "📖 منيو غواتشي — اختر الفئة:", "📖 Guacci menu — choose a category:"), buttons }];
}

function itemsMenu(s: Session, cat: CategoryId): Reply[] {
  const L = s.lang;
  const items = menu.filter((m) => m.category === cat);
  const lines = items.map((m) => `• *${m.name[L]}* — ${price(L, m.price)} ${m.unit[L]}\n  ${m.short[L]}`).join("\n");
  const buttons = items.map((m) => ({ id: `item:${m.slug}`, title: m.name[L] }));
  buttons.push({ id: "menu", title: T(L, "↩️ رجوع للفئات", "↩️ Back to categories") });
  s.step = "menu_item";
  s.options = buttons;
  const c = categories.find((x) => x.id === cat)!;
  return [{ text: `*${c.name[L]}*\n\n${lines}\n\n${T(L, "اختر صنف لعرض التفاصيل 👇", "Pick one for details 👇")}`, buttons, image: c.image }];
}

function itemDetail(s: Session, item: MenuItem): Reply[] {
  const L = s.lang;
  const contents = item.contents ? `\n\n${T(L, "يشمل:", "Includes:")}\n${item.contents.map((c) => `✔️ ${c[L]}`).join("\n")}` : "";
  const buttons: Button[] = [
    { id: `bookitem:${item.slug}`, title: T(L, "✅ احجز هذا", "✅ Book this") },
    { id: `cat:${item.category}`, title: T(L, "↩️ رجوع", "↩️ Back") },
    { id: "main", title: T(L, "🏠 القائمة الرئيسية", "🏠 Main menu") },
  ];
  s.step = "item_detail";
  s.options = buttons;
  return [
    {
      image: item.image,
      text: `*${item.name[L]}*\n${item.description[L]}\n\n💰 ${price(L, item.price)} ${item.unit[L]} · ${item.serves[L]}${contents}`,
      buttons,
    },
  ];
}

function askOccasion(s: Session): Reply[] {
  const L = s.lang;
  const buttons = occasionWords.map((o) => ({ id: `occ:${o.id}`, title: o[L] }));
  s.step = "occasion";
  s.options = buttons;
  return [{ text: T(L, "حياك الله 🤍 خلنا نجهز لك عرض السعر.\nوش نوع المناسبة؟", "Lovely! Let's prepare your quote.\nWhat's the occasion?"), buttons }];
}

function askGuests(s: Session): Reply[] {
  const L = s.lang;
  const buttons = [15, 20, 30, 50, 100].map((g) => ({ id: `g:${g}`, title: T(L, `${n(L, g)} شخص`, `${g} guests`) }));
  s.step = "guests";
  s.options = buttons;
  return [{ text: T(L, "كم عدد الضيوف تقريباً؟ 👥\n(اكتب الرقم أو اختر)", "Roughly how many guests? 👥\n(type a number or pick one)"), buttons }];
}

function suggestions(occ: string | undefined): MenuItem[] {
  const by = (slugs: string[]) => slugs.map((x) => getItem(x)!).filter(Boolean);
  switch (occ) {
    case "wedding":
      return by(["royal-emirati-buffet", "grill-buffet", "dessert-station"]);
    case "party":
      return by(["party-finger-buffet", "cheese-platter", "dessert-station"]);
    case "corporate":
      return by(["breakfast-box", "mixed-sandwich-tray", "karak-tea-station"]);
    case "breakfast":
      return by(["emirati-breakfast-buffet", "breakfast-box", "cheese-platter"]);
    default:
      return by(["royal-emirati-buffet", "majlis-gathering-buffet", "grill-buffet"]);
  }
}

function askPackage(s: Session, events: BotEvent[]): Reply[] {
  const L = s.lang;
  const g = s.draft.guests!;
  const opts = suggestions(s.draft.occasion);
  const lines = opts.map((m, i) => `${["1️⃣", "2️⃣", "3️⃣"][i]} *${m.name[L]}* — ${price(L, quotePrice(m, g))}\n   ${m.short[L]}`).join("\n\n");
  const buttons = opts.map((m) => ({ id: `pkg:${m.slug}`, title: `${m.name[L]} · ${price(L, quotePrice(m, g))}` }));
  buttons.push({ id: "menu", title: T(L, "📖 أشوف المنيو كامل", "📖 See full menu") });
  s.step = "package";
  s.options = buttons;
  events.push({ type: "quote", label: T(L, `حساب ٣ عروض لـ ${n(L, g)} شخص`, `Calculated 3 quotes for ${g} guests`) });
  return [{ text: T(L, `ممتاز 👌 هذي أنسب الباقات لـ *${n(L, g)} شخص*:\n\n${lines}\n\nالأسعار شاملة الضريبة والتنسيق والسخانات.`, `Great 👌 Best packages for *${g} guests*:\n\n${lines}\n\nPrices include VAT, styling and chafing dishes.`), buttons }];
}

function askUpsell(s: Session): Reply[] {
  const L = s.lang;
  const cp = coffeePrice(s.draft.guests!);
  const buttons = [
    { id: "up:yes", title: T(L, `☕ نعم أضيفه (+${price(L, cp)})`, `☕ Yes, add it (+${price(L, cp)})`) },
    { id: "up:no", title: T(L, "لا شكراً", "No thanks") },
  ];
  s.step = "upsell";
  s.options = buttons;
  return [{ text: T(L, "اختيار موفق 😍\nتحب نضيف *ركن القهوة العربية والتمر* مع قهوجي بالزي الإماراتي؟ أغلب عملائنا يضيفونه للعزايم ✨", "Great choice 😍\nWould you like to add our *Arabic coffee & dates corner* with a server in traditional dress? Most of our guests add it ✨"), buttons }];
}

function askDate(s: Session, now: Date): Reply[] {
  const L = s.lang;
  const days: Button[] = [];
  for (let i = 1; i <= 4; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    days.push({ id: `d:${isoDay(d)}`, title: i === 1 ? T(L, "بكرة", "Tomorrow") + ` · ${fmtDate(isoDay(d), L)}` : fmtDate(isoDay(d), L) });
  }
  s.step = "date";
  s.options = days;
  return [{ text: T(L, "📅 متى المناسبة؟\nاختر يوم أو اكتب التاريخ (مثال: ٢٠/١٢ أو الخميس)", "📅 When is the event?\nPick a day or type a date (e.g. 20/12 or Thursday)"), buttons: days }];
}

function askSlot(s: Session): Reply[] {
  const L = s.lang;
  const buttons = [
    { id: "s:09:00", title: T(L, "☀️ الصبح ٩:٠٠", "☀️ Morning 9:00") },
    { id: "s:13:00", title: T(L, "🌤️ الظهر ١:٠٠", "🌤️ Lunch 1:00 pm") },
    { id: "s:19:00", title: T(L, "🌙 المغرب ٧:٠٠", "🌙 Evening 7:00 pm") },
    { id: "s:21:00", title: T(L, "✨ العشاء ٩:٠٠", "✨ Dinner 9:00 pm") },
  ];
  s.step = "slot";
  s.options = buttons;
  return [{ text: T(L, "⏰ الساعة كم تبي البوفيه يكون جاهز؟", "⏰ What time should the buffet be ready?"), buttons }];
}

function askArea(s: Session): Reply[] {
  const L = s.lang;
  const buttons = deliveryAreas.slice(0, 6).map((a) => ({ id: `a:${a.en}`, title: a[L] }));
  s.step = "area";
  s.options = buttons;
  return [{ text: T(L, "📍 وين المناسبة؟ اكتب اسم المنطقة في أبوظبي\n(نوصل داخل مدينة أبوظبي فقط)", "📍 Where is the event? Type your Abu Dhabi area\n(we deliver within Abu Dhabi city only)"), buttons }];
}

function orderTotals(d: Draft) {
  const item = getItem(d.slug!)!;
  const pkg = quotePrice(item, d.guests!);
  const coffee = d.addCoffee ? coffeePrice(d.guests!) : 0;
  const sub = pkg + coffee;
  const delivery = sub >= site.freeDeliveryOver ? 0 : site.deliveryFee;
  return { item, pkg, coffee, delivery, total: sub + delivery };
}

function summary(s: Session): Reply[] {
  const L = s.lang;
  const d = s.draft;
  const { item, pkg, coffee, delivery, total } = orderTotals(d);
  const area = deliveryAreas.find((a) => a.en === d.area)!;
  const occ = occasionWords.find((o) => o.id === d.occasion);
  const text = T(
    L,
    `🧾 *ملخص طلبك*\n\n🍽️ ${item.name.ar} — ${toArDigits(d.guests!)} شخص: ${price(L, pkg)}${coffee ? `\n☕ ركن القهوة والتمر: ${price(L, coffee)}` : ""}\n🚚 التوصيل والتركيب: ${delivery ? price(L, delivery) : "مجاني 🎁"}\n━━━━━━━━━━\n💰 *الإجمالي: ${price(L, total)}*\n\n${occ ? `🎉 ${occ.ar}\n` : ""}📅 ${fmtDate(d.date!, L)} — ${toArDigits(d.slot!)}\n📍 ${area.ar}\n👤 ${d.name}\n\nأأكد لك الطلب؟`,
    `🧾 *Your order*\n\n🍽️ ${item.name.en} — ${d.guests} guests: ${price(L, pkg)}${coffee ? `\n☕ Coffee & dates corner: ${price(L, coffee)}` : ""}\n🚚 Delivery & setup: ${delivery ? price(L, delivery) : "Free 🎁"}\n━━━━━━━━━━\n💰 *Total: ${price(L, total)}*\n\n${occ ? `🎉 ${occ.en}\n` : ""}📅 ${fmtDate(d.date!, L)} — ${d.slot}\n📍 ${area.en}\n👤 ${d.name}\n\nShall I confirm?`,
  );
  const buttons = [
    { id: "confirm", title: T(L, "✅ أكّد الطلب", "✅ Confirm order") },
    { id: "edit", title: T(L, "✏️ تعديل", "✏️ Change something") },
    { id: "cancel", title: T(L, "✖️ إلغاء", "✖️ Cancel") },
  ];
  s.step = "confirm";
  s.options = buttons;
  return [{ text, buttons }];
}

/** Moves the booking flow to the next missing field. */
function nextBookingStep(s: Session, events: BotEvent[], now: Date): Reply[] {
  const d = s.draft;
  if (!d.occasion) return askOccasion(s);
  if (!d.guests) return askGuests(s);
  if (!d.slug) return askPackage(s, events);
  if (d.addCoffee === undefined) {
    if (d.slug === "arabic-coffee-station") d.addCoffee = false;
    else return askUpsell(s);
  }
  if (!d.date) return askDate(s, now);
  if (!d.slot) return askSlot(s);
  if (!d.area) return askArea(s);
  if (!d.name) {
    s.step = "name";
    s.options = [];
    return [{ text: T(s.lang, "آخر شي 🙏 باسم منو نسجل الطلب؟", "Last thing 🙏 What name should we put the order under?") }];
  }
  return summary(s);
}

/* ─────────── Main handler ─────────── */

export function handle(prev: Session | undefined, input: Input, ctx: Ctx = {}): Result {
  const now = ctx.now ?? new Date();
  const events: BotEvent[] = [];
  const isNew = !prev;
  const s: Session = prev ? { ...prev, draft: { ...prev.draft }, options: [...prev.options] } : newSession();
  if (!s.name && ctx.pushName) s.name = ctx.pushName;

  const rawText = (input.text ?? "").trim();
  const t = norm(rawText);

  // Language: follow the customer
  if (rawText && /[a-z]/i.test(rawText) && !AR_RE.test(rawText) && !/^\s*[\d\s:\/.-]+\s*$/.test(rawText) && s.lang !== "en") {
    s.lang = "en";
    events.push({ type: "lang", label: "Language → English" });
  } else if (rawText && AR_RE.test(rawText) && s.lang !== "ar") {
    s.lang = "ar";
    events.push({ type: "lang", label: "اللغة ← العربية" });
  }
  const L = s.lang;

  // Resolve a button: explicit id, numeric choice, or matching title
  let choice = input.buttonId;
  if (!choice && rawText && s.options.length) {
    const numMatch = t.match(/^(\d{1,2})$/);
    if (numMatch && s.step !== "guests") {
      const opt = s.options[Number(numMatch[1]) - 1];
      if (opt) choice = opt.id;
    }
    if (!choice) {
      const exact = s.options.find((o) => norm(o.title).includes(t) && t.length > 2);
      if (exact) choice = exact.id;
    }
  }

  const reply = (r: Reply[]): Result => ({ session: s, replies: r, events });

  // ── Website order hand-off ("New website order #GB-1234")
  const webOrder = rawText.match(/(?:طلب جديد من الموقع|website order)\s*#?\s*(GB-\d{4})/i);
  if (webOrder) {
    s.lastOrderId = webOrder[1];
    s.step = "after_order";
    events.push({ type: "intent", label: T(L, "طلب من الموقع", "Website order detected") });
    events.push({ type: "order", label: `${webOrder[1]} → ${T(L, "لوحة الطلبات", "dashboard")}` });
    events.push({ type: "notify", label: T(L, "تنبيه للمطبخ والإدارة", "Kitchen & admin notified") });
    events.push({ type: "payment", label: T(L, "إرسال رابط دفع", "Payment link sent") });
    s.options = [
      { id: "track", title: T(L, "📦 تتبع الطلب", "📦 Track order") },
      { id: "human", title: T(L, "👩🏻‍💼 كلم موظفة", "👩🏻‍💼 Talk to the team") },
    ];
    return reply([
      {
        text: T(
          L,
          `استلمنا طلبك رقم *${webOrder[1]}* 🤍 شكراً لثقتك بغواتشي!\n\n💳 لتأكيد الحجز ادفع العربون من الرابط الآمن:\nhttps://pay.guacci.ae/${webOrder[1]}\n\nبنرسل لك تذكير قبل المناسبة بيوم 🔔`,
          `We've received order *${webOrder[1]}* 🤍 Thank you for choosing Guacci!\n\n💳 Confirm with the deposit via this secure link:\nhttps://pay.guacci.ae/${webOrder[1]}\n\nWe'll remind you a day before 🔔`,
        ),
        buttons: s.options,
      },
    ]);
  }

  // ── Global intents (work from any step unless a button was chosen)
  if (!choice) {
    if (has(t, ["الغاء", "cancel", "stop"]) && s.step !== "main") choice = "cancel";
    else if (has(t, ["موظف", "موظفه", "انسان", "اكلم احد", "human", "agent", "staff", "call me", "اتصل"])) choice = "human";
    else if (has(t, ["القائمه الرئيسيه", "main menu", "start", "ابدا"])) choice = "main";
    else if (/gb-?\d{4}/i.test(rawText)) choice = "track_id";
    else if (has(t, ["وين طلبي", "تتبع", "طلبي", "track", "where is my order", "order status"])) choice = "track";
    else if (has(t, ["توصل", "توصيل", "مناطق", "deliver", "delivery", "areas"]) && !["area"].includes(s.step)) choice = "areas";
    else if (has(t, ["منيو", "قائمه", "اسعار", "الاسعار", "menu", "prices", "price list"]) && !["package"].includes(s.step)) choice = "menu";
    else if (has(t, ["شكرا", "مشكور", "يعطيك العافيه", "thanks", "thank you"])) {
      return reply([{ text: T(L, "العفو، حيّاك الله في أي وقت 🤍", "You're most welcome — anytime 🤍") }]);
    }
  }

  // ── First message: greet, and try to understand a full request in one go
  if (isNew || (s.step === "main" && !choice)) {
    const occ = detectOccasion(t);
    const guests = parseGuests(rawText);
    const date = parseDate(rawText, now);
    const wantsBooking = has(t, ["ابي", "ابغى", "ابغي", "اريد", "بوفيه", "حجز", "احجز", "اطلب", "عرض سعر", "كم سعر", "book", "order", "buffet", "quote", "need", "want", "catering"]);
    if (wantsBooking || occ || guests) {
      s.draft = {};
      if (occ) s.draft.occasion = occ.id;
      if (guests && guests >= 5) s.draft.guests = guests;
      if (date) s.draft.date = date;
      const found = [occ && occ[L], guests && T(L, `${n(L, guests)} شخص`, `${guests} guests`), date && fmtDate(date, L)].filter(Boolean);
      events.push({ type: "intent", label: T(L, "نية: حجز بوفيه", "Intent: book a buffet") });
      if (found.length) events.push({ type: "entities", label: T(L, `فهمت: ${found.join(" · ")}`, `Understood: ${found.join(" · ")}`) });
      const greet: Reply = {
        text: isNew
          ? T(L, `أهلاً وسهلاً بك في غواتشي 🌸${found.length ? `\nفهمت عليك: ${found.join(" · ")} ✔️` : ""}`, `Welcome to Guacci 🌸${found.length ? `\nGot it: ${found.join(" · ")} ✔️` : ""}`)
          : T(L, found.length ? `تمام، فهمت: ${found.join(" · ")} ✔️` : "تمام 👌", found.length ? `Sure — got it: ${found.join(" · ")} ✔️` : "Sure 👌"),
      };
      return reply([greet, ...nextBookingStep(s, events, now)]);
    }
    if (isNew || has(t, ["السلام", "مرحبا", "هلا", "hi", "hello", "hey", "مساء", "صباح"])) {
      events.push({ type: "intent", label: T(L, "تحية — عرض القائمة", "Greeting — show menu") });
      return reply(mainMenu(s, true));
    }
  }

  // ── Button / choice routing
  if (choice) {
    if (choice === "main") return reply(mainMenu(s));
    if (choice === "menu") {
      events.push({ type: "intent", label: T(L, "تصفح المنيو", "Browse menu") });
      return reply(categoryMenu(s));
    }
    if (choice.startsWith("cat:")) return reply(itemsMenu(s, choice.slice(4) as CategoryId));
    if (choice.startsWith("item:")) {
      const it = getItem(choice.slice(5));
      if (it) return reply(itemDetail(s, it));
    }
    if (choice === "book") {
      events.push({ type: "intent", label: T(L, "نية: حجز بوفيه", "Intent: book a buffet") });
      s.draft = {};
      return reply(nextBookingStep(s, events, now));
    }
    if (choice.startsWith("bookitem:")) {
      const it = getItem(choice.slice(9))!;
      s.draft = { slug: it.slug, occasion: it.category === "breakfast" ? "breakfast" : "majlis" };
      events.push({ type: "intent", label: T(L, `حجز: ${it.name.ar}`, `Book: ${it.name.en}`) });
      return reply(nextBookingStep(s, events, now));
    }
    if (choice.startsWith("occ:")) {
      s.draft.occasion = choice.slice(4);
      return reply(nextBookingStep(s, events, now));
    }
    if (choice.startsWith("g:")) {
      s.draft.guests = Number(choice.slice(2));
      return reply(nextBookingStep(s, events, now));
    }
    if (choice.startsWith("pkg:")) {
      s.draft.slug = choice.slice(4);
      return reply(nextBookingStep(s, events, now));
    }
    if (choice === "up:yes" || choice === "up:no") {
      s.draft.addCoffee = choice === "up:yes";
      if (s.draft.addCoffee) events.push({ type: "quote", label: T(L, "بيع إضافي: ركن القهوة ☕", "Upsell accepted: coffee corner ☕") });
      return reply(nextBookingStep(s, events, now));
    }
    if (choice.startsWith("d:")) {
      s.draft.date = choice.slice(2);
      return reply(nextBookingStep(s, events, now));
    }
    if (choice.startsWith("s:")) {
      s.draft.slot = choice.slice(2);
      return reply(nextBookingStep(s, events, now));
    }
    if (choice.startsWith("a:")) {
      s.draft.area = choice.slice(2);
      events.push({ type: "area", label: T(L, "المنطقة ضمن نطاق التوصيل ✓", "Area within delivery zone ✓") });
      if (!s.draft.name && s.name) s.draft.name = s.name;
      return reply(nextBookingStep(s, events, now));
    }
    if (choice === "edit") {
      const buttons = [
        { id: "e:guests", title: T(L, "👥 عدد الضيوف", "👥 Guests") },
        { id: "e:slug", title: T(L, "🍽️ الباقة", "🍽️ Package") },
        { id: "e:date", title: T(L, "📅 التاريخ والوقت", "📅 Date & time") },
        { id: "e:area", title: T(L, "📍 المنطقة", "📍 Area") },
      ];
      s.options = buttons;
      return reply([{ text: T(L, "وش تحب تعدل؟", "What would you like to change?"), buttons }]);
    }
    if (choice.startsWith("e:")) {
      const f = choice.slice(2);
      if (f === "guests") { s.draft.guests = undefined; s.draft.slug = undefined; }
      if (f === "slug") s.draft.slug = undefined;
      if (f === "date") { s.draft.date = undefined; s.draft.slot = undefined; }
      if (f === "area") s.draft.area = undefined;
      return reply(nextBookingStep(s, events, now));
    }
    if (choice === "cancel") {
      s.draft = {};
      events.push({ type: "intent", label: T(L, "إلغاء الطلب الحالي", "Current request cancelled") });
      return reply([{ text: T(L, "تم الإلغاء 👍 إذا احتجت أي شي أنا موجودة.", "Cancelled 👍 I'm here whenever you need me.") }, ...mainMenu(s)]);
    }
    if (choice === "confirm" && s.step === "confirm") {
      const d = s.draft;
      const { item, total, coffee } = orderTotals(d);
      const id = ctx.orderId ? ctx.orderId() : `GB-${Math.floor(1000 + Math.random() * 9000)}`;
      const area = deliveryAreas.find((a) => a.en === d.area)!;
      const occ = occasionWords.find((o) => o.id === d.occasion);
      const order: CreatedOrder = {
        id,
        customer: d.name!,
        area: area.ar,
        eventDate: d.date!,
        slot: d.slot!,
        guests: d.guests!,
        items: `${item.name.ar} × ${d.guests}${coffee ? "، ركن القهوة" : ""}`,
        total,
        occasion: occ?.ar,
      };
      s.lastOrderId = id;
      s.ordersCount += 1;
      s.name = d.name;
      s.draft = {};
      s.step = "after_order";
      const remind = new Date(d.date + "T12:00:00");
      remind.setDate(remind.getDate() - 1);
      events.push({ type: "order", label: T(L, `تم إنشاء الطلب ${id} — ${price("ar", total)}`, `Order ${id} created — ${price("en", total)}`) });
      events.push({ type: "notify", label: T(L, "إشعار واتساب للإدارة والمطبخ", "WhatsApp alert sent to admin & kitchen") });
      events.push({ type: "payment", label: T(L, "إرسال رابط دفع العربون (٥٠٪)", "50% deposit link sent") });
      events.push({ type: "schedule", label: T(L, `تذكير مجدول: ${fmtDate(isoDay(remind), "ar")} ١٠ص`, `Reminder scheduled: ${fmtDate(isoDay(remind), "en")} 10am`) });
      events.push({ type: "schedule", label: T(L, "طلب تقييم بعد المناسبة بيوم ⭐", "Review request the day after ⭐") });
      const buttons = [
        { id: "track", title: T(L, "📦 تتبع الطلب", "📦 Track order") },
        { id: "book", title: T(L, "➕ طلب جديد", "➕ New order") },
      ];
      s.options = buttons;
      return {
        session: s,
        events,
        order,
        replies: [
          {
            text: T(
              L,
              `تم تأكيد طلبك 🎉\nرقم الطلب: *${id}*\n\n💳 لتثبيت الحجز ادفع العربون (${price(L, Math.round(total / 2))}) من الرابط الآمن:\nhttps://pay.guacci.ae/${id}\n\n🔔 بنرسل لك تذكير قبل المناسبة بيوم، وفريقنا بيوصل قبل الموعد بساعة للتركيب.\nشكراً لاختيارك غواتشي 🤍`,
              `Your order is confirmed 🎉\nOrder number: *${id}*\n\n💳 Secure your booking with the deposit (${price(L, Math.round(total / 2))}):\nhttps://pay.guacci.ae/${id}\n\n🔔 We'll remind you a day before, and our team arrives an hour early to set up.\nThank you for choosing Guacci 🤍`,
            ),
            buttons,
          },
        ],
      };
    }
    if (choice === "track") {
      events.push({ type: "intent", label: T(L, "تتبع طلب", "Track order") });
      if (s.lastOrderId) {
        s.options = [{ id: "main", title: T(L, "🏠 القائمة الرئيسية", "🏠 Main menu") }];
        return reply([{ text: T(L, `📦 طلبك *${s.lastOrderId}*\nالحالة: ✅ مؤكد — المطبخ بيبدأ التحضير يوم المناسبة.\nبيوصلك إشعار لما يطلع المندوب 🚚`, `📦 Order *${s.lastOrderId}*\nStatus: ✅ Confirmed — the kitchen starts preparing on the day.\nYou'll get a message when the driver leaves 🚚`), buttons: s.options }]);
      }
      s.step = "track";
      s.options = [];
      return reply([{ text: T(L, "عطني رقم الطلب لو سمحت (مثال: GB-1048)", "Please send your order number (e.g. GB-1048)") }]);
    }
    if (choice === "track_id") {
      const id = rawText.match(/gb-?\d{4}/i)![0].toUpperCase().replace(/^GB-?/, "GB-");
      events.push({ type: "intent", label: T(L, `بحث عن الطلب ${id}`, `Lookup ${id}`) });
      s.step = "main";
      s.options = [{ id: "main", title: T(L, "🏠 القائمة الرئيسية", "🏠 Main menu") }];
      return reply([{ text: T(L, `📦 الطلب *${id}*\nالحالة: 👩🏻‍🍳 قيد التحضير\nالتوصيل في الموعد المحدد إن شاء الله.`, `📦 Order *${id}*\nStatus: 👩🏻‍🍳 Being prepared\nDelivery on schedule.`), buttons: s.options }]);
    }
    if (choice === "areas") {
      events.push({ type: "intent", label: T(L, "استفسار: مناطق التوصيل", "Question: delivery areas") });
      const list = deliveryAreas.map((a) => `• ${a[L]}`).join("\n");
      s.step = "main";
      s.options = [
        { id: "book", title: T(L, "🍽️ احجز بوفيه", "🍽️ Book a buffet") },
        { id: "main", title: T(L, "🏠 القائمة الرئيسية", "🏠 Main menu") },
      ];
      return reply([{ text: T(L, `🚚 نوصل داخل *مدينة أبوظبي فقط*:\n${list}\n\nرسوم التوصيل ${price(L, site.deliveryFee)}، ومجاني للطلبات فوق ${price(L, site.freeDeliveryOver)} 🎁`, `🚚 We deliver within *Abu Dhabi city only*:\n${list}\n\nDelivery ${price(L, site.deliveryFee)}, free over ${price(L, site.freeDeliveryOver)} 🎁`), buttons: s.options }]);
    }
    if (choice === "human") {
      s.step = "human";
      s.options = [{ id: "main", title: T(L, "🤖 رجوع للمساعدة الذكية", "🤖 Back to the assistant") }];
      events.push({ type: "handoff", label: T(L, "تحويل لموظفة + تنبيه فوري", "Handed to a human + instant alert") });
      events.push({ type: "notify", label: T(L, "تنبيه واتساب للإدارة مع ملخص المحادثة", "Admin alerted with chat summary") });
      return reply([{ text: T(L, "أبشر 🤍 حولتك لفريق غواتشي، بترد عليك موظفة خلال دقائق.\nوقت العمل: يومياً ٩ص – ١١م", "Of course 🤍 I've passed you to the Guacci team — someone will reply within minutes.\nHours: daily 9am – 11pm"), buttons: s.options }]);
    }
  }

  // ── Free-text answers for the current step
  switch (s.step) {
    case "occasion": {
      const occ = detectOccasion(t);
      if (occ) {
        s.draft.occasion = occ.id;
        return reply(nextBookingStep(s, events, now));
      }
      s.draft.occasion = "majlis";
      return reply(nextBookingStep(s, events, now));
    }
    case "guests": {
      const g = parseGuests(rawText);
      if (g && g >= 5 && g <= 1000) {
        s.draft.guests = g;
        if (g > 300) events.push({ type: "notify", label: T(L, "مناسبة كبيرة — تنبيه للإدارة", "Large event — admin alerted") });
        return reply(nextBookingStep(s, events, now));
      }
      return reply([{ text: T(L, "اكتب عدد الضيوف بالأرقام لو سمحت (من ٥ وفوق) 🙏", "Please type the number of guests (5 or more) 🙏"), buttons: s.options }]);
    }
    case "date": {
      const d = parseDate(rawText, now);
      if (d) {
        const min = new Date(now.getTime() + site.noticeHours * 3600_000);
        if (new Date(d + "T23:59:00") < min) {
          return reply([{ text: T(L, `نعتذر 🙏 نحتاج ${n(L, site.noticeHours)} ساعة على الأقل لتجهيز البوفيه. اختر يوم من بكرة وطالع:`, `Sorry 🙏 we need at least ${site.noticeHours} hours' notice. Please choose tomorrow or later:`), buttons: s.options }]);
        }
        s.draft.date = d;
        return reply(nextBookingStep(s, events, now));
      }
      return reply([{ text: T(L, "ما فهمت التاريخ 😅 اكتبه مثل ٢٠/١٢ أو اختر من الأيام:", "I didn't catch the date 😅 Type it like 20/12 or pick a day:"), buttons: s.options }]);
    }
    case "slot": {
      const sl = parseSlot(rawText);
      if (sl) {
        s.draft.slot = sl;
        return reply(nextBookingStep(s, events, now));
      }
      return reply([{ text: T(L, "اكتب الوقت مثل ٧ مساءً أو اختر 👇", "Type a time like 7pm or pick one 👇"), buttons: s.options }]);
    }
    case "area": {
      const m = matchArea(rawText);
      if (m.ok) {
        s.draft.area = m.area.en;
        events.push({ type: "area", label: T(L, `${m.area.ar} ضمن نطاق التوصيل ✓`, `${m.area.en} is within the delivery zone ✓`) });
        if (!s.draft.name && s.name) s.draft.name = s.name;
        return reply(nextBookingStep(s, events, now));
      }
      if (m.outside) {
        events.push({ type: "area", label: T(L, "خارج نطاق التوصيل ✗", "Outside delivery zone ✗") });
        return reply([{ text: T(L, "نعتذر منك 🙏 حالياً التوصيل داخل مدينة أبوظبي فقط. إذا عندك عنوان داخل أبوظبي اكتبه لي:", "So sorry 🙏 we currently deliver within Abu Dhabi city only. If you have an Abu Dhabi address, send it here:"), buttons: s.options }]);
      }
      return reply([{ text: T(L, "ما لقيت المنطقة 🤔 اختر من القائمة أو اكتب اسمها بشكل ثاني:", "I couldn't find that area 🤔 Pick one or try another name:"), buttons: s.options }]);
    }
    case "name": {
      if (rawText.length >= 2) {
        s.draft.name = rawText.slice(0, 40);
        return reply(nextBookingStep(s, events, now));
      }
      break;
    }
    case "package": {
      const g = parseGuests(rawText);
      if (g && g >= 5) {
        s.draft.guests = g;
        return reply(nextBookingStep(s, events, now));
      }
      break;
    }
    case "upsell": {
      if (has(t, ["نعم", "اي", "ايوه", "اكيد", "تمام", "yes", "sure", "ok"])) {
        s.draft.addCoffee = true;
        events.push({ type: "quote", label: T(L, "بيع إضافي: ركن القهوة ☕", "Upsell accepted: coffee corner ☕") });
      } else s.draft.addCoffee = false;
      return reply(nextBookingStep(s, events, now));
    }
    case "confirm": {
      if (has(t, ["نعم", "اكد", "تمام", "اوكي", "yes", "confirm", "ok"])) return handle(s, { buttonId: "confirm" }, ctx);
      break;
    }
    case "track": {
      return reply([{ text: T(L, "ما لقيت رقم الطلب 🤔 الرقم يبدأ بـ GB- مثل GB-1048", "I couldn't find an order number 🤔 It starts with GB- e.g. GB-1048"), buttons: s.options }]);
    }
    case "human": {
      events.push({ type: "notify", label: T(L, "رسالة جديدة للموظفة", "New message forwarded to staff") });
      return reply([]); // staff replies personally
    }
  }

  // ── Didn't understand
  return {
    session: s,
    events,
    fallback: true,
    replies: [{ text: T(L, "عذراً ما فهمت عليك تماماً 🙏 اختر من الخيارات:", "Sorry, I didn't quite get that 🙏 Choose an option:") }, ...mainMenu(s)],
  };
}

/** Plain-text rendering for WhatsApp transports without interactive buttons. */
export function renderText(r: Reply, lang: Lang): string {
  if (!r.buttons?.length) return r.text;
  const nums = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"];
  const opts = r.buttons.map((b, i) => `${nums[i] ?? `${i + 1}.`} ${b.title}`).join("\n");
  return `${r.text}\n\n${opts}\n\n_${lang === "ar" ? "اكتب رقم الخيار" : "Reply with the option number"}_`;
}
