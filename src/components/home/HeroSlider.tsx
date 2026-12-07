"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Star, Truck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { IMG } from "@/lib/menu";
import { num, site, waLink } from "@/lib/site";
import { Img } from "../Img";
import { WhatsAppIcon } from "../Icons";

const slides = [
  {
    img: IMG.chafing,
    kicker: { ar: "بوفيهات منزلية فاخرة · أبوظبي", en: "Luxury home buffets · Abu Dhabi" },
    lines: { ar: ["بوفيهات", "تليق بضيوفك"], en: ["Buffets worthy", "of your guests"] },
    text: { ar: "أجمل وألذ البوفيهات المنزلية بإدارة إماراتية — نطبخ، ننسّق، ونوصل إلى مجلسك.", en: "Beautiful, delicious home-style buffets, Emirati-managed — we cook, style and deliver to your majlis." },
  },
  {
    img: IMG.feast,
    kicker: { ar: "عزايم · ملكة · صباحيات", en: "Gatherings · Engagements · Mornings" },
    lines: { ar: ["عزيمتك", "علينا"], en: ["Your gathering,", "our pleasure"] },
    text: { ar: "مجبوس، ثريد، هريس ولقيمات بطعم البيت — بتنسيق يبهر ضيوفك من أول نظرة.", en: "Machboos, thareed, harees and luqaimat that taste like home — styled to impress at first sight." },
  },
  {
    img: IMG.cheese,
    kicker: { ar: "صواني جاهزة · توصيل سريع", en: "Ready platters · Fast delivery" },
    lines: { ar: ["صواني الأجبان", "والفطور"], en: ["Cheese platters", "& breakfast"] },
    text: { ar: "صينية الأجبان الفاخرة تكفي ٢٠ شخص، وصواني الساندويتشات والفطور لاجتماعاتك.", en: "Our signature cheese platter serves 20, plus sandwich and breakfast trays for your meetings." },
  },
];

const DURATION = 7000;

export function HeroSlider() {
  const { tr, tl, lang } = useApp();
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const go = useCallback((d: number) => setState(([i]) => [(i + d + slides.length) % slides.length, d]), []);

  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => go(1), DURATION);
    return () => window.clearTimeout(id);
  }, [index, paused, go]);

  const s = slides[index];
  const next = slides[(index + 1) % slides.length];
  const rtl = lang === "ar";
  const PrevIcon = rtl ? ChevronRight : ChevronLeft;
  const NextIcon = rtl ? ChevronLeft : ChevronRight;
  const Arrow = rtl ? ArrowLeft : ArrowRight;

  return (
    <section
      className="relative h-[100svh] min-h-[680px] overflow-hidden bg-ink"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* slides */}
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={index}
          custom={dir}
          className="absolute inset-0"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragEnd={(_, info) => {
            if (Math.abs(info.offset.x) > 80) go((info.offset.x < 0 ? 1 : -1) * (rtl ? -1 : 1));
          }}
          variants={{
            enter: (d: number) => ({ clipPath: d > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)", zIndex: 2 }),
            center: { clipPath: "inset(0 0 0 0%)", zIndex: 2, scale: 1, filter: "brightness(1)" },
            exit: { zIndex: 1, scale: 1.08, filter: "brightness(0.4)" },
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 1.1, ease: [0.77, 0, 0.18, 1] }}
        >
          <motion.div className="absolute inset-0" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: DURATION / 1000 + 1.5, ease: "linear" }}>
            <Img src={s.img} alt="" w={2000} priority className="h-full w-full" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-l from-black/85 via-black/55 to-black/20 ltr:bg-gradient-to-r" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-black/40" />
        </motion.div>
      </AnimatePresence>

      {/* giant outlined word */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-24 z-[3] select-none whitespace-nowrap text-center font-latin text-[18vw] font-bold leading-none outline-word"
        animate={{ x: ["-3%", "3%", "-3%"] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        dir="ltr"
      >
        GUACCI BUFFET
      </motion.div>

      {/* floating decor */}
      <svg className="pointer-events-none absolute top-32 end-[12%] z-[4] h-16 w-16 animate-float text-gold/60" viewBox="0 0 64 64" fill="none" stroke="currentColor" aria-hidden>
        <path d="M32 4l8 20 20 8-20 8-8 20-8-20-20-8 20-8z" />
      </svg>
      <svg className="pointer-events-none absolute bottom-[30%] start-[46%] z-[4] hidden h-10 w-10 animate-float text-gold/40 [animation-delay:2s] md:block" viewBox="0 0 64 64" fill="none" stroke="currentColor" aria-hidden>
        <circle cx="32" cy="32" r="22" />
        <circle cx="32" cy="32" r="12" />
      </svg>

      {/* content */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-5 pt-20">
        <AnimatePresence mode="wait">
          <motion.div key={index} className="max-w-2xl" initial="hidden" animate="show" exit="exit">
            <motion.span
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { delay: 0.4 } }, exit: { opacity: 0 } }}
              className="inline-flex items-center gap-3 rounded-full border border-gold/40 bg-black/30 px-4 py-2 text-sm font-semibold text-gold-light backdrop-blur"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
              {tl(s.kicker)}
            </motion.span>
            <h1 className="mt-6 text-5xl font-bold leading-[1.2] text-cream sm:text-6xl md:text-7xl lg:text-8xl">
              {s.lines[lang].map((line, i) => (
                <span key={line} className="block overflow-hidden pb-2">
                  <motion.span
                    className={`block ${i === 1 ? "gold-text" : ""}`}
                    variants={{ hidden: { y: "110%" }, show: { y: 0, transition: { delay: 0.5 + i * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] } }, exit: { y: "-110%", transition: { duration: 0.4 } } }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.p
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { delay: 0.85 } }, exit: { opacity: 0 } }}
              className="mt-6 max-w-xl text-lg leading-relaxed text-cream/80 md:text-xl"
            >
              {tl(s.text)}
            </motion.p>
            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { delay: 1 } }, exit: { opacity: 0 } }}
              className="mt-9 flex flex-wrap gap-3"
            >
              <a
                href={waLink(tr("مرحبا غواتشي 👋 أبي أطلب بوفيه", "Hi Guacci 👋 I'd like to order a buffet"))}
                target="_blank"
                rel="noreferrer"
                className="group relative flex items-center gap-2 overflow-hidden rounded-full bg-wa px-7 py-4 font-bold text-white"
              >
                <span className="absolute inset-0 -translate-x-full bg-white/20 transition-transform duration-500 group-hover:translate-x-0 rtl:translate-x-full" />
                <WhatsAppIcon className="relative h-5 w-5" />
                <span className="relative">{tr("اطلب عبر واتساب", "Order on WhatsApp")}</span>
              </a>
              <Link href="/menu" className="group flex items-center gap-2 rounded-full border border-cream/30 px-7 py-4 font-bold text-cream backdrop-blur transition hover:border-gold hover:bg-gold hover:text-ink">
                {tr("تصفح المنيو", "Explore the menu")}
                <Arrow className="h-4 w-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* trust row */}
        <div className="mt-12 flex flex-wrap items-center gap-6 text-sm text-cream/75">
          <span className="flex items-center gap-2"><Star className="h-4 w-4 fill-gold text-gold" />{tr(`+${num(site.instagramFollowers, lang)} متابع على انستغرام`, `${site.instagramFollowers}+ Instagram followers`)}</span>
          <span className="flex items-center gap-2"><Truck className="h-4 w-4 text-gold" />{tr("التوصيل داخل مدينة أبوظبي", "Delivery across Abu Dhabi city")}</span>
          <span className="flex items-center gap-2">👩🏻‍🍳 {tl(site.managed)}</span>
        </div>
      </div>

      {/* spinning badge */}
      <div className="absolute bottom-28 end-6 z-10 hidden h-36 w-36 md:block lg:end-16">
        <svg viewBox="0 0 200 200" className="h-full w-full animate-spin-slow text-gold-light" aria-hidden style={{ direction: "ltr" }}>
          <defs>
            <path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
          </defs>
          <text fontSize="14" letterSpacing="4" fill="currentColor" fontFamily="Cinzel Variable, serif" direction="ltr">
            <textPath href="#circ">GUACCI • BUFFET • ABU DHABI • EMIRATI •</textPath>
          </text>
        </svg>
        <div className="absolute inset-0 m-auto flex h-20 w-20 flex-col items-center justify-center rounded-full bg-gold text-center text-ink">
          <span className="text-[10px] font-bold leading-tight">{tr("خصم", "SAVE")}</span>
          <span className="font-display text-2xl font-bold leading-none">{num(10, lang)}%</span>
          <span className="text-[9px] font-semibold">{tr("أول طلب", "1st order")}</span>
        </div>
      </div>

      {/* controls */}
      <div className="absolute inset-x-0 bottom-0 z-10">
        <div className="mx-auto flex max-w-7xl items-end justify-between gap-6 px-5 pb-8">
          <div className="flex flex-1 items-center gap-3">
            {slides.map((_, i) => (
              <button key={i} onClick={() => setState([i, i > index ? 1 : -1])} className="group h-8 flex-1 max-w-28" aria-label={`Slide ${i + 1}`}>
                <span className="block h-[3px] overflow-hidden rounded-full bg-white/20">
                  {i === index ? (
                    <motion.span
                      key={`${index}-${paused}`}
                      className="block h-full origin-left bg-gold rtl:origin-right"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: paused ? 0.02 : 1 }}
                      transition={{ duration: paused ? 0.2 : DURATION / 1000, ease: "linear" }}
                    />
                  ) : (
                    <span className={`block h-full ${i < index ? "bg-gold/60" : ""}`} />
                  )}
                </span>
              </button>
            ))}
            <span className="ms-2 font-latin text-sm text-cream/60" dir="ltr">
              0{index + 1} / 0{slides.length}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => go(-1)} className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-cream transition hover:bg-gold hover:text-ink" aria-label="Previous slide">
              <PrevIcon className="h-5 w-5" />
            </button>
            <button onClick={() => go(1)} className="group relative flex h-16 items-center gap-3 overflow-hidden rounded-full border border-white/20 pe-5 ps-1 text-cream transition hover:border-gold" aria-label="Next slide">
              <span className="h-14 w-14 overflow-hidden rounded-full">
                <Img src={next.img} alt="" w={200} className="h-full w-full transition duration-700 group-hover:scale-125" />
              </span>
              <span className="hidden text-start text-xs sm:block">
                <span className="block text-cream/50">{tr("التالي", "Next")}</span>
                <span className="font-semibold">{next.lines[lang][0]}</span>
              </span>
              <NextIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
