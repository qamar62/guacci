"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, Bot, CalendarCheck, ChefHat, ChevronDown, Flower2, HandPlatter, MessageCircle, Quote, Sparkles, Star, Truck, Leaf, ShieldCheck, Clock3, BellRing } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { categories, IMG, menu, occasions, type CategoryId } from "@/lib/menu";
import { num, site, waLink } from "@/lib/site";
import { Img } from "../Img";
import { Reveal } from "../Reveal";
import { Kicker, SectionTitle } from "../SectionTitle";
import { PackageCard } from "../PackageCard";
import { InstagramIcon, WhatsAppIcon } from "../Icons";

/* ───────────── Marquee ───────────── */
export function Marquee() {
  const { tr } = useApp();
  const words = [
    tr("مجبوس", "Machboos"),
    tr("هريس", "Harees"),
    tr("لقيمات", "Luqaimat"),
    tr("صواني أجبان", "Cheese platters"),
    tr("بلاليط", "Balaleet"),
    tr("قهوة عربية", "Arabic coffee"),
    tr("ثريد", "Thareed"),
    tr("محطة حلا", "Dessert bar"),
  ];
  const row = [...words, ...words];
  return (
    <div className="relative z-10 -mt-6 overflow-hidden py-6">
      <div className="-rotate-2 bg-gold py-5 shadow-xl">
        <div className="marquee-track flex w-max animate-marquee gap-10">
          {[...row, ...row].map((w, i) => (
            <span key={i} className="flex items-center gap-10 font-display text-2xl font-bold text-ink md:text-3xl">
              {w}
              <Sparkles className="h-5 w-5" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────────── Welcome / About ───────────── */
export function Welcome() {
  const { tr } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-40, 80]);
  const features = [
    { icon: ChefHat, t: tr("طبخ بيتي أصيل", "Authentic home cooking"), d: tr("وصفات إماراتية متوارثة تُطبخ يوم مناسبتك بمكونات طازجة.", "Handed-down Emirati recipes, cooked fresh on the day of your event.") },
    { icon: Flower2, t: tr("تنسيق يبهر ضيوفك", "Styling that wows"), d: tr("سخانات فاخرة، ستاندات، وزهور طبيعية — جاهزة للتصوير.", "Premium chafing dishes, stands and fresh flowers — camera-ready.") },
    { icon: Truck, t: tr("توصيل وتركيب في الموعد", "On-time delivery & setup"), d: tr("نوصل ونرتب البوفيه في بيتك داخل مدينة أبوظبي.", "We deliver and set up in your home across Abu Dhabi city.") },
  ];
  return (
    <section ref={ref} className="relative overflow-hidden bg-white py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 lg:grid-cols-2">
        <div className="relative h-[520px] md:h-[600px]">
          <motion.div style={{ y: y1 }} className="absolute top-0 start-0 h-[70%] w-[64%] overflow-hidden rounded-3xl shadow-2xl">
            <Img src={IMG.chafing} alt={tr("بوفيه غواتشي", "Guacci buffet")} w={900} className="h-full w-full" />
          </motion.div>
          <motion.div style={{ y: y2 }} className="absolute bottom-0 end-0 h-[62%] w-[56%] overflow-hidden rounded-3xl border-8 border-white shadow-2xl">
            <Img src={IMG.floral} alt={tr("تنسيق الطاولة", "Table styling")} w={800} className="h-full w-full" />
          </motion.div>
          <Reveal delay={0.3} className="absolute bottom-16 start-4 z-10 rounded-3xl bg-ink p-6 text-cream shadow-2xl md:start-10">
            <div className="font-display text-5xl font-bold text-gold">{tr("+٥٠٠", "500+")}</div>
            <div className="mt-1 text-sm text-cream/70">{tr("مناسبة في أبوظبي", "events in Abu Dhabi")}</div>
          </Reveal>
        </div>
        <div>
          <SectionTitle
            kicker={tr("مرحباً بكم في غواتشي", "Welcome to Guacci")}
            title={<>{tr("ضيافة إماراتية", "Emirati hospitality,")} <span className="gold-text">{tr("بلمسة فاخرة", "with a luxury touch")}</span></>}
            text={tr(
              "غواتشي مطبخ منزلي بإدارة إماراتية في أبوظبي. نجهز لك بوفيه كامل يليق بمناسبتك — من العزايم العائلية والملكة إلى الصباحيات واجتماعات الشركات — ونهتم بكل تفصيلة حتى تتفرغ لضيوفك.",
              "Guacci is an Emirati-managed home kitchen in Abu Dhabi. We prepare complete buffets worthy of your occasion — from family gatherings and engagements to morning coffees and corporate meetings — and take care of every detail so you can focus on your guests.",
            )}
          />
          <div className="mt-10 space-y-6">
            {features.map((f, i) => (
              <Reveal key={f.t} delay={0.1 * i} className="flex gap-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-cream text-gold-dark">
                  <f.icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">{f.t}</h3>
                  <p className="mt-1 leading-relaxed">{f.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Categories ───────────── */
export function Categories() {
  const { tr, tl } = useApp();
  return (
    <section className="bg-cream py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <SectionTitle center kicker={tr("تصفح حسب الفئة", "Shop by category")} title={tr("كل ما تحتاجه لمناسبتك", "Everything your occasion needs")} />
        <div className="mt-16 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.08}>
              <Link href={`/menu?category=${c.id}`} className="group flex flex-col items-center text-center">
                <div className="relative aspect-square w-full max-w-48 overflow-hidden rounded-full ring-4 ring-white shadow-xl transition duration-500 group-hover:ring-gold">
                  <Img src={c.image} alt={tl(c.name)} w={500} className="h-full w-full transition duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-ink/0 transition group-hover:bg-ink/20" />
                </div>
                <h3 className="mt-5 text-xl font-bold transition group-hover:text-gold-dark">{tl(c.name)}</h3>
                <p className="mt-1 text-sm">{tl(c.blurb)}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Featured packages ───────────── */
export function Featured() {
  const { tr, lang } = useApp();
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;
  const items = menu.filter((m) => m.featured).slice(0, 4);
  return (
    <section className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle kicker={tr("باقاتنا المميزة", "Signature packages")} title={tr("بوفيهات يتكلم عنها الضيوف", "Buffets your guests talk about")} />
          <Link href="/menu" className="group flex items-center gap-2 rounded-full border border-ink/15 px-6 py-3 font-bold text-ink transition hover:border-gold hover:bg-gold">
            {tr("المنيو الكامل", "Full menu")} <Arrow className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((m, i) => (
            <PackageCard key={m.slug} item={m} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Stats ───────────── */
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const { lang } = useApp();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 2, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, to]);
  return (
    <span ref={ref}>
      {num(v.toLocaleString("en-US"), lang)}
      {suffix}
    </span>
  );
}

export function Stats() {
  const { tr } = useApp();
  const stats = [
    { to: 38500, s: "+", l: tr("متابع على انستغرام", "Instagram followers") },
    { to: 500, s: "+", l: tr("مناسبة ناجحة", "Events catered") },
    { to: 40, s: "+", l: tr("صنف في المنيو", "Dishes on the menu") },
    { to: 24, s: tr(" ساعة", "h"), l: tr("مدة تأكيد الطلب", "Order notice") },
  ];
  return (
    <section className="grain pattern relative overflow-hidden bg-ink py-24">
      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 text-center sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.l} delay={i * 0.1}>
            <div className="font-display text-5xl font-bold text-gold md:text-6xl">
              <Counter to={s.to} suffix={s.s} />
            </div>
            <div className="mt-3 text-cream/70">{s.l}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────── How it works ───────────── */
export function HowItWorks() {
  const { tr } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const steps = [
    { icon: MessageCircle, t: tr("راسلنا على واتساب", "Message us on WhatsApp"), d: tr("مساعدنا الذكي يرد فوراً ٢٤/٧ ويعرض لك المنيو والأسعار.", "Our smart assistant replies instantly 24/7 with the menu and prices.") },
    { icon: HandPlatter, t: tr("اختر الباقة", "Choose your package"), d: tr("حدد نوع المناسبة وعدد الضيوف، ونحسب لك السعر مباشرة.", "Pick your occasion and guest count — we quote instantly.") },
    { icon: CalendarCheck, t: tr("أكّد الموعد", "Confirm the date"), d: tr("اختر اليوم والوقت والمنطقة، ويصلك تأكيد ورقم الطلب.", "Choose day, time and area — get a confirmation and order number.") },
    { icon: Truck, t: tr("نوصل ونرتّب", "We deliver & set up"), d: tr("نصل قبل الموعد، نرتب البوفيه ونترك لك الضيافة.", "We arrive early, set up the buffet and leave you to host.") },
  ];
  return (
    <section id="how" ref={ref} className="scroll-mt-20 bg-cream py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <SectionTitle center kicker={tr("طريقة الطلب", "How it works")} title={tr("من رسالة واتساب… إلى بوفيه في بيتك", "From one WhatsApp message to a buffet at home")} />
        <div className="relative mt-20">
          <div className="absolute inset-x-[12%] top-10 hidden h-[2px] bg-gold/20 lg:block">
            <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-right bg-gold ltr:origin-left" />
          </div>
          <div className="grid gap-12 lg:grid-cols-4">
            {steps.map((s, i) => (
              <Reveal key={s.t} delay={i * 0.12} className="relative text-center">
                <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-ink text-gold shadow-xl ring-8 ring-cream">
                  <s.icon className="h-8 w-8" />
                  <span className="absolute -top-1 -end-1 flex h-7 w-7 items-center justify-center rounded-full bg-gold text-sm font-bold text-ink">{i + 1}</span>
                </div>
                <h3 className="mt-6 text-xl font-bold">{s.t}</h3>
                <p className="mx-auto mt-2 max-w-60 leading-relaxed">{s.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Occasions ───────────── */
export function Occasions() {
  const { tr, tl } = useApp();
  return (
    <section id="occasions" className="scroll-mt-20 bg-white py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <SectionTitle kicker={tr("لكل مناسبة", "For every occasion")} title={tr("مهما كانت مناسبتك، عندنا البوفيه المناسب", "Whatever the occasion, we have the buffet")} />
        <div className="mt-14 grid auto-rows-[300px] gap-5 md:grid-cols-6">
          {occasions.map((o, i) => (
            <Reveal key={o.id} delay={i * 0.06} className={i < 2 ? "md:col-span-3" : "md:col-span-2"}>
              <a
                href={waLink(tr(`مرحبا غواتشي، عندي ${tl(o.name)} وأبي أعرف الباقات المناسبة`, `Hi Guacci, I'm planning: ${tl(o.name)}. Which packages do you recommend?`))}
                target="_blank"
                rel="noreferrer"
                className="group relative block h-full overflow-hidden rounded-3xl"
              >
                <Img src={o.image} alt={tl(o.name)} w={900} className="absolute inset-0 h-full w-full transition duration-[1.2s] group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <h3 className="text-2xl font-bold text-cream md:text-3xl">{tl(o.name)}</h3>
                  <p className="mt-1 text-cream/75">{tl(o.text)}</p>
                  <span className="mt-4 inline-flex translate-y-4 items-center gap-2 rounded-full bg-wa px-4 py-2 text-sm font-bold text-white opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    <WhatsAppIcon className="h-4 w-4" /> {tr("اسألنا عن الباقة", "Ask for a package")}
                  </span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Best sellers with tabs ───────────── */
export function BestSellers() {
  const { tr, tl } = useApp();
  const [tab, setTab] = useState<CategoryId | "all">("all");
  const tabs: { id: CategoryId | "all"; label: string }[] = [{ id: "all", label: tr("الكل", "All") }, ...categories.map((c) => ({ id: c.id, label: tl(c.name) }))];
  const list = (tab === "all" ? menu.filter((m) => m.bestseller) : menu.filter((m) => m.category === tab)).slice(0, 4);
  return (
    <section className="bg-cream py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <SectionTitle center kicker={tr("الأكثر طلباً", "Best sellers")} title={tr("اختيارات ضيوفنا المفضلة", "Our guests' favourites")} />
        <div className="no-scrollbar mx-auto mt-10 flex max-w-full gap-2 overflow-x-auto rounded-full bg-white p-1.5 shadow-sm sm:w-fit">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className="relative shrink-0 rounded-full px-5 py-2.5 text-sm font-bold">
              {tab === t.id && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className={`relative ${tab === t.id ? "text-gold-light" : "text-ink"}`}>{t.label}</span>
            </button>
          ))}
        </div>
        <motion.div layout className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((m, i) => (
              <PackageCard key={m.slug} item={m} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

/* ───────────── WhatsApp automation teaser ───────────── */
const teaser = [
  { from: "c", ar: "السلام عليكم، أبي بوفيه لعزيمة ٣٠ شخص يوم الخميس", en: "Hi, I need a buffet for 30 guests on Thursday" },
  { from: "b", ar: "وعليكم السلام ومرحبا بك في غواتشي 🌸\nالبوفيه الإماراتي الملكي لـ ٣٠ شخص: ٢٬٥٥٠ د.إ\nتبي أحجز لك الخميس؟", en: "Welcome to Guacci 🌸\nRoyal Emirati Buffet for 30: AED 2,550\nShall I book Thursday for you?" },
  { from: "c", ar: "إي، الساعة ٧ المسا في خليفة سيتي", en: "Yes, 7pm in Khalifa City" },
  { from: "b", ar: "تم الحجز ✅ رقم طلبك GB-1049\nبنذكرك قبل المناسبة بيوم 🔔", en: "Booked ✅ Order GB-1049\nWe'll remind you a day before 🔔" },
];

export function WhatsAppTeaser() {
  const { tr, lang } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (shown >= teaser.length) return;
    const id = window.setTimeout(() => setShown((s) => s + 1), shown === 0 ? 400 : 1300);
    return () => window.clearTimeout(id);
  }, [inView, shown]);
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;
  const points = [
    { icon: Clock3, t: tr("رد فوري ٢٤/٧ بالعربي والإنجليزي", "Instant 24/7 replies in Arabic & English") },
    { icon: Sparkles, t: tr("حاسبة أسعار حسب عدد الضيوف", "Instant quotes by guest count") },
    { icon: CalendarCheck, t: tr("حجز الموعد والمنطقة ورقم طلب تلقائي", "Books date, area & issues an order number") },
    { icon: BellRing, t: tr("تذكير قبل المناسبة وطلب تقييم بعدها", "Reminder before, review request after") },
    { icon: ShieldCheck, t: tr("يحوّل لموظف عند الحاجة", "Hands over to a human when needed") },
  ];
  return (
    <section ref={ref} className="grain relative overflow-hidden bg-ink py-24 md:py-32">
      <div className="absolute -top-40 -end-40 h-[500px] w-[500px] rounded-full bg-wa/10 blur-3xl" />
      <div className="absolute -bottom-40 -start-40 h-[500px] w-[500px] rounded-full bg-gold/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 lg:grid-cols-2">
        <div>
          <Kicker light>{tr("جديد: مساعد واتساب الذكي", "New: smart WhatsApp assistant")}</Kicker>
          <h2 className="mt-4 text-4xl font-bold leading-[1.25] text-cream md:text-5xl">
            {tr("اطلب بوفيهك في", "Book your buffet in")} <span className="gold-text">{tr("أقل من دقيقة", "under a minute")}</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-cream/70">
            {tr("ما في انتظار ولا رسائل ضايعة. مساعد غواتشي يرد على كل عميل فوراً، يحسب السعر، يحجز الموعد، ويرسل الطلب مباشرة للمطبخ.", "No waiting and no lost messages. Guacci's assistant answers every customer instantly, quotes, books the date and sends the order straight to the kitchen.")}
          </p>
          <ul className="mt-8 space-y-4">
            {points.map((p, i) => (
              <Reveal key={p.t} delay={i * 0.08} className="flex items-center gap-4 text-cream">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-gold"><p.icon className="h-5 w-5" /></span>
                {p.t}
              </Reveal>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/whatsapp-demo" className="flex items-center gap-2 rounded-full bg-wa px-7 py-4 font-bold text-white transition hover:brightness-110">
              <Bot className="h-5 w-5" /> {tr("جرّب المساعد الآن", "Try the assistant")}
            </Link>
            <Link href="/dashboard" className="flex items-center gap-2 rounded-full border border-white/20 px-7 py-4 font-bold text-cream transition hover:border-gold hover:text-gold-light">
              {tr("لوحة الطلبات", "Orders dashboard")} <Arrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <Reveal className="mx-auto w-full max-w-sm">
          <div className="rounded-[2.6rem] bg-black p-3 shadow-2xl ring-1 ring-white/10">
            <div className="overflow-hidden rounded-[2rem]">
              <div className="flex items-center gap-3 bg-wa-dark px-4 py-3 text-white">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ink font-latin text-xs text-gold">G</div>
                <div>
                  <div className="text-sm font-bold">Guacci غواتشي ✓</div>
                  <div className="text-[11px] text-white/70">{tr("متصل الآن", "online")}</div>
                </div>
              </div>
              <div className="wa-bg flex h-[430px] flex-col gap-2 p-3">
                <AnimatePresence>
                  {teaser.slice(0, shown).map((m, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 12, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className={`max-w-[82%] whitespace-pre-line rounded-xl px-3 py-2 text-[13px] leading-relaxed text-ink shadow-sm ${m.from === "c" ? "self-end bg-[#d9fdd3]" : "self-start bg-white"}`}
                    >
                      {m[lang]}
                    </motion.div>
                  ))}
                </AnimatePresence>
                {shown < teaser.length && inView && (
                  <div className={`flex gap-1 rounded-xl bg-white px-3 py-3 shadow-sm ${teaser[shown]?.from === "c" ? "self-end" : "self-start"}`}>
                    {[0, 1, 2].map((d) => (
                      <motion.span key={d} className="h-1.5 w-1.5 rounded-full bg-body/50" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: d * 0.15 }} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── Why choose us ───────────── */
export function WhyUs() {
  const { tr } = useApp();
  const items = [
    { icon: Leaf, t: tr("مكونات طازجة يومياً", "Fresh ingredients daily"), d: tr("نطبخ في نفس يوم المناسبة، بدون تجميد.", "Cooked on the day — nothing frozen.") },
    { icon: ShieldCheck, t: tr("مطبخ مرخّص ونظيف", "Licensed, spotless kitchen"), d: tr("معايير سلامة غذاء بلدية أبوظبي.", "Abu Dhabi Municipality food-safety standards.") },
    { icon: Flower2, t: tr("تنسيق وزهور مجاناً", "Free styling & flowers"), d: tr("مع كل بوفيه فوق ٢٠ شخص.", "With every buffet of 20+ guests.") },
    { icon: Clock3, t: tr("دقة في المواعيد", "Always on time"), d: tr("نصل قبل الموعد بساعة للترتيب.", "We arrive an hour early to set up.") },
  ];
  return (
    <section className="bg-white py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-16 px-5 lg:grid-cols-[1fr_1.3fr]">
        <div className="relative overflow-hidden rounded-3xl">
          <Img src={IMG.serving} alt="" w={900} className="h-full min-h-[420px] w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
          <div className="absolute bottom-0 p-8">
            <Quote className="h-10 w-10 text-gold" />
            <p className="mt-3 font-display text-2xl leading-relaxed text-cream">
              {tr("«ضيفك ضيفنا… ونبيه يطلع من عندك وهو يمدح السفرة.»", "“Your guest is our guest — we want them leaving full of praise for your table.”")}
            </p>
            <p className="mt-3 text-sm text-gold-light">{tr("— مؤسسة غواتشي", "— Guacci founder")}</p>
          </div>
        </div>
        <div>
          <SectionTitle kicker={tr("لماذا غواتشي", "Why Guacci")} title={tr("التفاصيل الصغيرة تصنع الفرق", "Small details make the difference")} />
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {items.map((it, i) => (
              <Reveal key={it.t} delay={i * 0.08} className="rounded-3xl bg-cream p-7 transition hover:-translate-y-1 hover:shadow-xl">
                <it.icon className="h-8 w-8 text-gold-dark" />
                <h3 className="mt-4 text-xl font-bold">{it.t}</h3>
                <p className="mt-2 leading-relaxed">{it.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Testimonials (PLACEHOLDER reviews) ───────────── */
// TODO: replace with real customer reviews (Instagram comments / Google reviews) before launch
const reviews = [
  { name: { ar: "أم حمد", en: "Umm Hamad" }, area: { ar: "خليفة سيتي", en: "Khalifa City" }, text: { ar: "البوفيه كان قمة في الترتيب والطعم، والضيوف ما وقفوا يسألون من وين. شكراً غواتشي!", en: "The buffet was beautifully arranged and delicious — guests kept asking where it was from. Thank you Guacci!" } },
  { name: { ar: "سارة الكتبي", en: "Sara Al Ketbi" }, area: { ar: "الريم", en: "Al Reem" }, text: { ar: "طلبت صينية الأجبان لعيد ميلاد بنتي، كانت تحفة وكمية ممتازة.", en: "Ordered the cheese platter for my daughter's birthday — stunning and generous." } },
  { name: { ar: "محمد النعيمي", en: "Mohammed Al Nuaimi" }, area: { ar: "ياس", en: "Yas" }, text: { ar: "الحجز عن طريق الواتساب سهل جداً، وصلني التأكيد فوراً ووصلوا قبل الموعد.", en: "Booking on WhatsApp was so easy — instant confirmation and they arrived early." } },
];

export function Testimonials() {
  const { tr, tl } = useApp();
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((x) => (x + 1) % reviews.length), 5500);
    return () => window.clearInterval(id);
  }, []);
  const r = reviews[i];
  return (
    <section className="grain pattern relative overflow-hidden bg-ink-2 py-24 md:py-32">
      <div className="relative mx-auto max-w-4xl px-5 text-center">
        <Kicker light>{tr("آراء عملائنا", "Testimonials")}</Kicker>
        <div className="mt-10 flex justify-center gap-1">
          {[...Array(5)].map((_, k) => (
            <Star key={k} className="h-5 w-5 fill-gold text-gold" />
          ))}
        </div>
        <div className="relative mt-8 min-h-[190px]">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }}>
              <p className="font-display text-2xl leading-relaxed text-cream md:text-3xl">«{tl(r.text)}»</p>
              <p className="mt-6 font-bold text-gold-light">{tl(r.name)}</p>
              <p className="text-sm text-cream/50">{tl(r.area)}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-8 flex justify-center gap-2">
          {reviews.map((_, k) => (
            <button key={k} onClick={() => setI(k)} className={`h-2 rounded-full transition-all ${k === i ? "w-8 bg-gold" : "w-2 bg-white/30"}`} aria-label={`Review ${k + 1}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Instagram gallery ───────────── */
export function Gallery() {
  const { tr } = useApp();
  const pics = [IMG.chafing, IMG.floral, IMG.cheese2, IMG.feast2, IMG.gourmet, IMG.fruitBuffet, IMG.mezze, IMG.buffetA];
  return (
    <section className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle kicker="@guacci_buffet" title={tr("من حسابنا على انستغرام", "From our Instagram")} />
          <a href={site.instagram} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] px-6 py-3 font-bold text-white">
            <InstagramIcon /> {tr("تابعنا", "Follow us")}
          </a>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4">
          {pics.map((p, i) => (
            <Reveal key={p + i} delay={(i % 4) * 0.06} className="group relative overflow-hidden rounded-2xl">
              <a href={site.instagram} target="_blank" rel="noreferrer" className="block h-full">
                <Img src={p} alt="Guacci Instagram" w={600} className="aspect-square w-full transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 flex items-center justify-center bg-ink/0 opacity-0 transition group-hover:bg-ink/40 group-hover:opacity-100">
                  <InstagramIcon className="h-8 w-8 text-white" />
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── FAQ ───────────── */
export function FAQ() {
  const { tr, lang } = useApp();
  const [open, setOpen] = useState<number | null>(0);
  const faqs = [
    { q: tr("هل توصلون خارج أبوظبي؟", "Do you deliver outside Abu Dhabi?"), a: tr("حالياً التوصيل داخل مدينة أبوظبي فقط (الجزيرة، خليفة، محمد بن زايد، الريم، ياس، السعديات، الراحة وغيرها).", "Currently we deliver within Abu Dhabi city only (the island, Khalifa, MBZ, Reem, Yas, Saadiyat, Al Raha and more).") },
    { q: tr("كم لازم أطلب قبل المناسبة؟", "How far in advance should I order?"), a: tr(`نحتاج ${num(site.noticeHours, lang)} ساعة على الأقل، وللمناسبات الكبيرة (+٥٠ شخص) يفضل قبل ٣ أيام.`, `At least ${site.noticeHours} hours; for large events (50+ guests) ideally 3 days ahead.`) },
    { q: tr("هل التنسيق والسخانات مشمولة؟", "Are styling and chafing dishes included?"), a: tr("نعم، كل البوفيهات تشمل السخانات والتنسيق، والزهور مجاناً للطلبات فوق ٢٠ شخص.", "Yes — every buffet includes chafing dishes and styling; flowers are free for 20+ guests.") },
    { q: tr("كيف أدفع؟", "How do I pay?"), a: tr("بعد تأكيد الطلب يصلك رابط دفع آمن على الواتساب، أو الدفع عند التوصيل للطلبات الصغيرة.", "After confirmation you receive a secure payment link on WhatsApp, or pay on delivery for small orders.") },
    { q: tr("هل أقدر أعدل المنيو؟", "Can I customise the menu?"), a: tr("أكيد! راسلنا على الواتساب ونجهز لك بوفيه على ذوقك.", "Of course! Message us on WhatsApp and we'll tailor the buffet to you.") },
  ];
  return (
    <section id="faq" className="scroll-mt-20 bg-cream py-24 md:py-32">
      <div className="mx-auto max-w-3xl px-5">
        <SectionTitle center kicker={tr("الأسئلة الشائعة", "FAQ")} title={tr("كل اللي تحتاج تعرفه", "Everything you need to know")} />
        <div className="mt-12 space-y-3">
          {faqs.map((f, i) => (
            <div key={f.q} className="overflow-hidden rounded-2xl bg-white">
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 p-6 text-start text-lg font-bold text-ink">
                {f.q}
                <motion.span animate={{ rotate: open === i ? 180 : 0 }}><ChevronDown className="h-5 w-5 text-gold-dark" /></motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <p className="px-6 pb-6 leading-relaxed">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Final CTA ───────────── */
export function FinalCTA() {
  const { tr } = useApp();
  return (
    <section className="relative overflow-hidden">
      <Img src={IMG.feast2} alt="" w={2000} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 bg-ink/80" />
      <div className="relative mx-auto max-w-4xl px-5 py-28 text-center">
        <Reveal>
          <h2 className="text-4xl font-bold leading-[1.3] text-cream md:text-6xl">
            {tr("جاهزين نشرّفك", "Ready to make you proud")} <span className="gold-text">{tr("أمام ضيوفك", "in front of your guests")}</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-cream/75">{tr("أرسل لنا رسالة الآن واحصل على عرض سعر خلال دقيقة.", "Send us a message now and get a quote within a minute.")}</p>
          <a href={waLink(tr("مرحبا غواتشي 👋 أبي عرض سعر", "Hi Guacci 👋 I'd like a quote"))} target="_blank" rel="noreferrer" className="mt-10 inline-flex items-center gap-3 rounded-full bg-wa px-9 py-5 text-lg font-bold text-white shadow-2xl shadow-wa/30 transition hover:scale-105">
            <WhatsAppIcon className="h-6 w-6" /> <span dir="ltr">{site.phoneDisplay}</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
