"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, BellRing, Bot, CalendarClock, Camera, CheckCheck, ChevronDown, CreditCard, Globe, LayoutDashboard, List, MapPin, Mic, MoreVertical, Paperclip,
  Phone, RotateCcw, Send, Smile, Sparkles, UserRound, Video, Zap, MessageSquareText, Calculator, Brain, Workflow, Server, Smartphone, ChefHat,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { handle, type BotEvent, type Button, type Reply, type Session } from "@/lib/bot/engine";
import { addOrder, newOrderId } from "@/lib/orders";
import { formatPrice, num } from "@/lib/site";
import { IMG } from "@/lib/menu";
import { Img } from "@/components/Img";
import { Kicker } from "@/components/SectionTitle";
import { Reveal } from "@/components/Reveal";

type Msg = { id: number; from: "me" | "bot"; text: string; buttons?: Button[]; image?: string; time: string; read?: boolean };
type LogItem = BotEvent & { id: number; time: string };

const nowTime = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** Light WhatsApp markdown: *bold* and _italic_ */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*[^*\n]+\*|_[^_\n]+_|https?:\/\/\S+)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("*") && p.endsWith("*") ? (
          <b key={i}>{p.slice(1, -1)}</b>
        ) : p.startsWith("_") && p.endsWith("_") ? (
          <i key={i}>{p.slice(1, -1)}</i>
        ) : p.startsWith("http") ? (
          <span key={i} className="break-all text-sky-700 underline" dir="ltr">{p}</span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

const eventStyle: Record<BotEvent["type"], { icon: typeof Zap; color: string }> = {
  intent: { icon: Brain, color: "bg-violet-500/15 text-violet-300" },
  entities: { icon: Sparkles, color: "bg-fuchsia-500/15 text-fuchsia-300" },
  quote: { icon: Calculator, color: "bg-amber-500/15 text-amber-300" },
  order: { icon: CheckCheck, color: "bg-emerald-500/15 text-emerald-300" },
  notify: { icon: BellRing, color: "bg-sky-500/15 text-sky-300" },
  schedule: { icon: CalendarClock, color: "bg-orange-500/15 text-orange-300" },
  handoff: { icon: UserRound, color: "bg-rose-500/15 text-rose-300" },
  area: { icon: MapPin, color: "bg-teal-500/15 text-teal-300" },
  lang: { icon: Globe, color: "bg-indigo-500/15 text-indigo-300" },
  payment: { icon: CreditCard, color: "bg-lime-500/15 text-lime-300" },
};

export function Simulator() {
  const { tr, lang } = useApp();
  const [session, setSession] = useState<Session | undefined>();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [log, setLog] = useState<LogItem[]>([]);
  const [orders, setOrders] = useState<{ id: string; total: number; customer: string }[]>([]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [sheet, setSheet] = useState<Button[] | null>(null);
  const [stats, setStats] = useState({ msgs: 0, ms: 0 });
  const idRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<Session | undefined>(undefined);
  const queue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  const push = (m: Omit<Msg, "id" | "time">) => setMsgs((cur) => [...cur, { ...m, id: ++idRef.current, time: nowTime() }]);

  const send = (text?: string, buttonId?: string, label?: string) => {
    const shown = label ?? text;
    if (!shown?.trim()) return;
    queue.current = queue.current.then(async () => {
      push({ from: "me", text: shown, read: false });
      setInput("");
      setSheet(null);
      const t0 = performance.now();
      const result = handle(sessionRef.current, { text: buttonId ? undefined : text, buttonId }, { orderId: newOrderId, pushName: undefined });
      const elapsed = performance.now() - t0;
      sessionRef.current = result.session;
      setSession(result.session);
      await new Promise((r) => setTimeout(r, 350));
      setMsgs((cur) => cur.map((m) => (m.from === "me" ? { ...m, read: true } : m)));
      // events stream into the log as the bot "thinks"
      for (const e of result.events) {
        setLog((cur) => [{ ...e, id: ++idRef.current, time: nowTime() }, ...cur].slice(0, 40));
        await new Promise((r) => setTimeout(r, 160));
      }
      for (const r of result.replies as Reply[]) {
        setTyping(true);
        await new Promise((res) => setTimeout(res, Math.min(1400, 500 + r.text.length * 4)));
        setTyping(false);
        push({ from: "bot", text: r.text, buttons: r.buttons, image: r.image });
      }
      if (result.order) {
        const o = result.order;
        addOrder({ ...o, createdAt: Date.now(), phone: "+971 5x xxx xxxx", status: "new", source: "whatsapp-bot", paid: false });
        setOrders((cur) => [{ id: o.id, total: o.total, customer: o.customer }, ...cur]);
      }
      setStats((s) => ({ msgs: s.msgs + 1, ms: Math.max(1, Math.round(elapsed)) }));
    });
  };

  const reset = () => {
    sessionRef.current = undefined;
    setSession(undefined);
    setMsgs([]);
    setLog([]);
    setSheet(null);
  };

  const runScript = (lines: string[]) => {
    reset();
    lines.forEach((l) => send(l));
  };

  const scenarios = [
    { icon: "🍽️", label: tr("عزيمة ٣٠ شخص يوم الخميس", "Gathering for 30 on Thursday"), run: () => runScript(["السلام عليكم، أبي بوفيه لعزومة ٣٠ شخص يوم الخميس"]) },
    { icon: "🇬🇧", label: tr("عميل يكتب بالإنجليزي", "English-speaking customer"), run: () => runScript(["Hi, I need catering for a birthday party, 40 guests"]) },
    { icon: "📍", label: tr("عميل من دبي (خارج النطاق)", "Customer in Dubai (out of zone)"), run: () => runScript(["مرحبا أبي صينية أجبان", "3", "1", "1", "1", "دبي"]) },
    { icon: "📖", label: tr("تصفح المنيو والأسعار", "Browse menu & prices"), run: () => runScript(["هلا", "المنيو"]) },
    { icon: "📦", label: tr("تتبع طلب", "Track an order"), run: () => runScript(["وين طلبي GB-1046"]) },
    { icon: "🌐", label: tr("طلب وصل من الموقع", "Order arriving from the website"), run: () => runScript(["🧾 طلب جديد من الموقع #GB-1051\n• صينية الأجبان الفاخرة × 1\nالإجمالي: ٥٥٠ د.إ"]) },
    { icon: "👩🏻‍💼", label: tr("يبي يكلم موظفة", "Wants a human"), run: () => runScript(["ممكن أكلم موظفة؟"]) },
  ];

  const lastBot = [...msgs].reverse().find((m) => m.from === "bot");

  return (
    <section className="bg-[#0f1412] py-14">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-[280px_minmax(0,400px)_1fr]">
        {/* Scenarios */}
        <div className="order-2 lg:order-1">
          <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
            <h3 className="flex items-center gap-2 text-lg font-bold text-cream"><Zap className="h-5 w-5 text-gold" />{tr("جرّب سيناريو جاهز", "Try a scenario")}</h3>
            <p className="mt-1 text-sm text-cream/50">{tr("أو اكتب أي رسالة كأنك عميل", "or type anything as a customer")}</p>
            <div className="mt-5 space-y-2">
              {scenarios.map((s) => (
                <button key={s.label} onClick={s.run} className="flex w-full items-center gap-3 rounded-2xl bg-white/5 px-4 py-3 text-start text-sm font-semibold text-cream/90 transition hover:bg-gold hover:text-ink">
                  <span className="text-lg">{s.icon}</span>
                  {s.label}
                </button>
              ))}
            </div>
            <button onClick={reset} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 py-3 text-sm font-bold text-cream/70 hover:text-cream">
              <RotateCcw className="h-4 w-4" /> {tr("محادثة جديدة", "New conversation")}
            </button>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <div className="font-display text-2xl font-bold text-gold">{num(stats.msgs, lang)}</div>
              <div className="text-xs text-cream/50">{tr("رسائل تمت معالجتها", "Messages handled")}</div>
            </div>
            <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <div className="font-display text-2xl font-bold text-wa">{tr("فوري", "Instant")}</div>
              <div className="text-xs text-cream/50">{tr("زمن الرد", "Response time")}</div>
            </div>
          </div>
        </div>

        {/* Phone */}
        <div className="order-1 mx-auto w-full max-w-[400px] lg:order-2">
          <div className="relative rounded-[3rem] bg-black p-3 shadow-[0_40px_120px_-20px_rgba(37,211,102,0.25)] ring-1 ring-white/15">
            <div className="absolute top-3 left-1/2 z-20 h-6 w-28 -translate-x-1/2 rounded-b-2xl bg-black" />
            <div className="relative flex h-[720px] flex-col overflow-hidden rounded-[2.4rem] bg-[#efe7dd]" dir={lang === "ar" ? "rtl" : "ltr"}>
              {/* WA header */}
              <div className="flex items-center gap-3 bg-wa-dark px-3 pb-3 pt-8 text-white">
                <ArrowLeft className="h-5 w-5 rtl:rotate-180" />
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ink ring-1 ring-gold/50">
                  <span className="font-latin text-sm font-bold text-gold">G</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1 text-[15px] font-bold">Guacci غواتشي <span className="flex h-4 w-4 items-center justify-center rounded-full bg-wa text-[9px]">✓</span></div>
                  <div className="text-[11px] text-white/75">{typing ? tr("يكتب…", "typing…") : tr("حساب تجاري · متصل", "Business account · online")}</div>
                </div>
                <Video className="h-5 w-5" />
                <Phone className="h-5 w-5" />
                <MoreVertical className="h-5 w-5" />
              </div>

              {/* messages */}
              <div ref={scrollRef} className="wa-bg no-scrollbar flex-1 space-y-2 overflow-y-auto px-3 py-4">
                <div className="mx-auto w-fit rounded-lg bg-[#fff5c4] px-3 py-1.5 text-center text-[11px] text-[#54656f] shadow-sm">
                  🔒 {tr("الرسائل مشفرة تماماً. مساعد غواتشي يرد تلقائياً ٢٤/٧", "Messages are end-to-end encrypted. Guacci's assistant replies 24/7")}
                </div>
                {msgs.length === 0 && (
                  <div className="mx-auto mt-24 max-w-[260px] text-center text-sm text-[#54656f]">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow"><Bot className="h-8 w-8 text-wa-dark" /></div>
                    {tr("اكتب «مرحبا» أو اختر سيناريو للبدء 👋", "Type “hi” or pick a scenario to start 👋")}
                  </div>
                )}
                <AnimatePresence initial={false}>
                  {msgs.map((m) => (
                    <motion.div key={m.id} initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={`flex flex-col ${m.from === "me" ? "items-end" : "items-start"}`}>
                      <div className={`relative max-w-[85%] rounded-xl px-2.5 pb-1.5 pt-1.5 text-[13.5px] leading-[1.55] text-[#111b21] shadow-sm ${m.from === "me" ? "bg-[#d9fdd3]" : "bg-white"}`}>
                        {m.image && (
                          <div className="-mx-1 -mt-0.5 mb-1.5 overflow-hidden rounded-lg">
                            <Img src={m.image} alt="" w={500} className="h-36 w-full" />
                          </div>
                        )}
                        <div dir="auto" className="whitespace-pre-line px-0.5 text-start"><Rich text={m.text} /></div>
                        <div className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-[#667781]">
                          {m.time}
                          {m.from === "me" && <CheckCheck className={`h-3.5 w-3.5 ${m.read ? "text-sky-500" : ""}`} />}
                        </div>
                      </div>
                      {m.from === "bot" && m.buttons && m.buttons.length > 0 && (
                        m.buttons.length <= 3 ? (
                          <div className="mt-1 flex w-[85%] flex-col gap-1">
                            {m.buttons.map((b) => (
                              <button key={b.id} disabled={m.id !== lastBot?.id} onClick={() => send(undefined, b.id, b.title)} className="rounded-xl bg-white py-2 text-center text-[13px] font-semibold text-[#027eb5] shadow-sm transition enabled:hover:bg-[#f5f6f6] disabled:opacity-60">
                                {b.title}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <button disabled={m.id !== lastBot?.id} onClick={() => setSheet(m.buttons!)} className="mt-1 flex w-[85%] items-center justify-center gap-2 rounded-xl bg-white py-2 text-[13px] font-semibold text-[#027eb5] shadow-sm disabled:opacity-60">
                            <List className="h-4 w-4" /> {tr("عرض الخيارات", "View options")}
                          </button>
                        )
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
                {typing && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex w-fit gap-1 rounded-xl bg-white px-3 py-3 shadow-sm">
                    {[0, 1, 2].map((d) => (
                      <motion.span key={d} className="h-1.5 w-1.5 rounded-full bg-[#8696a0]" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: d * 0.15 }} />
                    ))}
                  </motion.div>
                )}
              </div>

              {/* input */}
              <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-2 bg-[#f0f2f5] px-2 py-2">
                <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-3 py-2.5">
                  <Smile className="h-5 w-5 shrink-0 text-[#54656f]" />
                  <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={tr("اكتب رسالة", "Message")} className="min-w-0 flex-1 bg-transparent text-sm text-[#111b21] outline-none" />
                  <Paperclip className="h-5 w-5 shrink-0 text-[#54656f]" />
                  <Camera className="h-5 w-5 shrink-0 text-[#54656f]" />
                </div>
                <button className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#00a884] text-white" aria-label="Send">
                  {input ? <Send className="h-5 w-5 rtl:rotate-180" /> : <Mic className="h-5 w-5" />}
                </button>
              </form>

              {/* list sheet */}
              <AnimatePresence>
                {sheet && (
                  <motion.div className="absolute inset-0 z-30 flex flex-col justify-end bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(null)}>
                    <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 320 }} className="max-h-[75%] overflow-y-auto rounded-t-2xl bg-white pb-4" onClick={(e) => e.stopPropagation()}>
                      <div className="sticky top-0 flex items-center justify-between border-b bg-white px-4 py-3">
                        <span className="font-bold text-[#111b21]">{tr("اختر", "Choose")}</span>
                        <button onClick={() => setSheet(null)} aria-label="Close"><ChevronDown className="h-5 w-5 text-[#54656f]" /></button>
                      </div>
                      {sheet.map((b) => (
                        <button key={b.id} onClick={() => send(undefined, b.id, b.title)} className="flex w-full items-center justify-between gap-3 border-b border-[#f0f2f5] px-4 py-3.5 text-start hover:bg-[#f5f6f6]">
                          <span>
                            <span className="block text-[14px] text-[#111b21]">{b.title}</span>
                            {b.desc && <span className="block text-xs text-[#667781]">{b.desc}</span>}
                          </span>
                          <span className="h-4 w-4 shrink-0 rounded-full border-2 border-[#8696a0]" />
                        </button>
                      ))}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Behind the scenes */}
        <div className="order-3 space-y-5">
          <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-cream"><Workflow className="h-5 w-5 text-wa" />{tr("خلف الكواليس — الأتمتة لحظياً", "Behind the scenes — live automation")}</h3>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-wa"><span className="h-2 w-2 animate-pulse rounded-full bg-wa" />LIVE</span>
            </div>
            <div className="no-scrollbar mt-4 h-[330px] space-y-2 overflow-y-auto">
              {log.length === 0 && <p className="pt-24 text-center text-sm text-cream/40">{tr("هنا تظهر كل خطوة يقوم بها المساعد تلقائياً…", "Every automatic step the assistant takes appears here…")}</p>}
              <AnimatePresence initial={false}>
                {log.map((e) => {
                  const st = eventStyle[e.type];
                  return (
                    <motion.div key={e.id} layout initial={{ opacity: 0, x: lang === "ar" ? -30 : 30 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${st.color}`}><st.icon className="h-4 w-4" /></span>
                      <span className="flex-1 text-sm text-cream/90">{e.label}</span>
                      <span className="font-latin text-[10px] text-cream/40">{e.time}</span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-cream"><ChefHat className="h-5 w-5 text-gold" />{tr("طلبات أنشأها المساعد", "Orders created by the bot")}</h3>
              <Link href="/dashboard" className="flex items-center gap-1 text-sm font-bold text-gold-light hover:underline"><LayoutDashboard className="h-4 w-4" />{tr("اللوحة", "Dashboard")}</Link>
            </div>
            <div className="mt-4 space-y-2">
              {orders.length === 0 ? (
                <p className="text-sm text-cream/40">{tr("أكمل حجز في المحادثة وشاهد الطلب يظهر هنا وفي لوحة الطلبات.", "Complete a booking in the chat and watch it appear here and in the dashboard.")}</p>
              ) : (
                orders.map((o) => (
                  <motion.div key={o.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center justify-between rounded-2xl bg-emerald-500/10 p-3 ring-1 ring-emerald-400/30">
                    <span className="font-latin text-sm font-bold text-emerald-300">{o.id}</span>
                    <span className="text-sm text-cream/80">{o.customer}</span>
                    <span className="text-sm font-bold text-cream">{formatPrice(o.total, lang)}</span>
                  </motion.div>
                ))
              )}
            </div>
          </div>
          <p className="text-xs text-cream/40">{session ? `${tr("الخطوة الحالية", "Current step")}: ${session.step}` : ""}</p>
        </div>
      </div>
    </section>
  );
}

/* ───────── Automation map & architecture ───────── */
export function AutomationMap() {
  const { tr } = useApp();
  const flows = [
    { icon: MessageSquareText, t: tr("رد ترحيبي فوري", "Instant welcome"), d: tr("كل رسالة يرد عليها خلال ثانية — حتى الساعة ٣ الفجر.", "Every message answered within a second — even at 3am.") },
    { icon: Brain, t: tr("فهم الطلب من أول رسالة", "Understands the first message"), d: tr("يستخرج المناسبة وعدد الضيوف والتاريخ من كلام العميل.", "Extracts occasion, guests and date from free text.") },
    { icon: Calculator, t: tr("عرض سعر ذكي + بيع إضافي", "Smart quote + upsell"), d: tr("يقترح ٣ باقات بأسعارها ويعرض ركن القهوة.", "Suggests 3 priced packages and offers the coffee corner.") },
    { icon: MapPin, t: tr("تحقق من منطقة التوصيل", "Delivery-zone check"), d: tr("يعتذر تلقائياً لطلبات خارج أبوظبي.", "Politely declines orders outside Abu Dhabi.") },
    { icon: CreditCard, t: tr("رقم طلب ورابط دفع", "Order number & payment link"), d: tr("يرسل رابط العربون ويسجل الطلب في اللوحة.", "Sends the deposit link and logs the order.") },
    { icon: BellRing, t: tr("تنبيه للإدارة والمطبخ", "Owner & kitchen alerts"), d: tr("واتساب فوري لصاحبة المشروع بكل التفاصيل.", "Instant WhatsApp to the owner with all details.") },
    { icon: CalendarClock, t: tr("تذكير قبل المناسبة", "Day-before reminder"), d: tr("رسالة تذكير وتأكيد الموقع قبل بيوم.", "Reminder and location check the day before.") },
    { icon: Sparkles, t: tr("طلب تقييم وصور", "Review & photo request"), d: tr("بعد المناسبة يطلب تقييم وصور لنشرها في انستغرام.", "Asks for a review and photos for Instagram afterwards.") },
  ];
  const arch = [
    { icon: Smartphone, t: tr("رقم واتساب غواتشي", "Guacci WhatsApp number"), s: "+971 50 331 2171" },
    { icon: Server, t: "Evolution API", s: tr("بوابة واتساب مستضافة ذاتياً", "Self-hosted WhatsApp gateway") },
    { icon: Bot, t: tr("محرك المساعد", "Assistant engine"), s: "Next.js /api/whatsapp/webhook" },
    { icon: LayoutDashboard, t: tr("لوحة الطلبات", "Orders dashboard"), s: tr("+ تنبيهات المطبخ", "+ kitchen alerts") },
  ];
  return (
    <>
      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="max-w-2xl">
            <Kicker>{tr("ماذا يفعل المساعد", "What the assistant does")}</Kicker>
            <h2 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">{tr("٨ أتمتات تشتغل عنك ٢٤ ساعة", "8 automations working for you 24/7")}</h2>
          </Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {flows.map((f, i) => (
              <Reveal key={f.t} delay={(i % 4) * 0.08} className="group relative overflow-hidden rounded-3xl bg-cream p-6 transition hover:-translate-y-1 hover:shadow-xl">
                <span className="absolute -top-3 -end-1 font-latin text-7xl font-bold text-gold/15">{i + 1}</span>
                <f.icon className="h-8 w-8 text-gold-dark" />
                <h3 className="mt-4 text-lg font-bold">{f.t}</h3>
                <p className="mt-2 text-sm leading-relaxed">{f.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="grain pattern relative overflow-hidden bg-ink py-24">
        <div className="relative mx-auto max-w-7xl px-5">
          <Reveal className="mx-auto max-w-2xl text-center">
            <Kicker light>{tr("كيف يعمل", "How it connects")}</Kicker>
            <h2 className="mt-4 text-4xl font-bold text-cream md:text-5xl">{tr("نفس رقمكم… بذكاء أكثر", "Your same number — much smarter")}</h2>
            <p className="mt-4 text-cream/60">{tr("بدون تغيير رقم الواتساب أو تطبيق جديد للعملاء.", "No new number and no app for customers to install.")}</p>
          </Reveal>
          <div className="mt-16 grid items-center gap-4 md:grid-cols-4">
            {arch.map((a, i) => (
              <Reveal key={a.t} delay={i * 0.12} className="relative">
                <div className="rounded-3xl bg-white/5 p-6 text-center ring-1 ring-white/10">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/15 text-gold"><a.icon className="h-7 w-7" /></div>
                  <h3 className="mt-4 text-lg font-bold text-cream">{a.t}</h3>
                  <p className="mt-1 text-sm text-cream/50" dir="auto">{a.s}</p>
                </div>
                {i < arch.length - 1 && (
                  <motion.div className="absolute top-1/2 -end-4 z-10 hidden h-0.5 w-8 bg-gradient-to-r from-gold to-wa md:block" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.6, delay: i * 0.3 }} />
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function DemoHero() {
  const { tr } = useApp();
  const chips = [tr("عربي + إنجليزي", "Arabic + English"), tr("يعمل ٢٤/٧", "Works 24/7"), tr("حجز وعرض سعر تلقائي", "Auto quotes & bookings"), tr("نفس رقم الواتساب", "Same WhatsApp number")];
  return (
    <section className="relative overflow-hidden bg-[#0f1412] pt-32 pb-6">
      <div className="absolute inset-0 opacity-25"><Img src={IMG.chafing} alt="" w={2000} priority className="h-full w-full" /></div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#0f1412]/70 via-[#0f1412]/90 to-[#0f1412]" />
      <div className="relative mx-auto max-w-4xl px-5 text-center">
        <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full bg-wa/15 px-4 py-2 text-sm font-bold text-wa ring-1 ring-wa/30">
          <Bot className="h-4 w-4" /> {tr("عرض تجريبي مباشر", "Live interactive demo")}
        </motion.span>
        <h1 className="mt-6 text-4xl font-bold leading-[1.25] text-cream md:text-6xl">
          {tr("مساعد غواتشي الذكي", "Guacci's smart assistant")} <span className="text-wa">{tr("على واتساب", "on WhatsApp")}</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-cream/70">
          {tr("جرّبه بنفسك: اكتب كأنك عميل يبي يحجز بوفيه، وشاهد كيف يرد، يحسب السعر، يحجز، وينبّه الإدارة — كل شي تلقائي.", "Try it yourself: write as a customer booking a buffet and watch it reply, quote, book and alert the owner — fully automatic.")}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {chips.map((c) => (
            <span key={c} className="rounded-full bg-white/5 px-4 py-2 text-sm text-cream/80 ring-1 ring-white/10">✓ {c}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
