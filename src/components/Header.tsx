"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, ShoppingBag, X, Globe, Bot, LayoutDashboard } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Logo } from "./Logo";
import { WhatsAppIcon } from "./Icons";
import { formatPrice, site, waLink } from "@/lib/site";

export function Header() {
  const { tr, lang, setLang, count, subtotal, setDrawerOpen } = useApp();
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 220 && !open);
    setSolid(y > 40);
  });
  useEffect(() => setOpen(false), [pathname]);

  const nav = [
    { href: "/", label: tr("الرئيسية", "Home") },
    { href: "/menu", label: tr("المنيو", "Menu") },
    { href: "/#occasions", label: tr("المناسبات", "Occasions") },
    { href: "/#how", label: tr("طريقة الطلب", "How to order") },
    { href: "/whatsapp-demo", label: tr("مساعد واتساب", "WhatsApp bot"), icon: Bot },
    { href: "/dashboard", label: tr("لوحة الطلبات", "Dashboard"), icon: LayoutDashboard },
  ];

  return (
    <>
      <motion.header
        animate={{ y: hidden ? "-110%" : "0%" }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${solid || pathname.startsWith("/dashboard") ? "bg-ink/90 shadow-lg shadow-black/20 backdrop-blur-xl" : "bg-transparent"}`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5">
          <Link href="/" aria-label="Guacci home">
            <Logo light />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => {
              const active = n.href === "/" ? pathname === "/" : !n.href.includes("#") && pathname.startsWith(n.href);
              return (
                <Link key={n.href} href={n.href} className="relative rounded-full px-4 py-2 text-[15px] font-medium text-cream/85 transition hover:text-gold-light">
                  {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white/10" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                  <span className="relative flex items-center gap-1.5">
                    {n.icon && <n.icon className="h-4 w-4 text-gold" />}
                    {n.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="flex h-11 items-center gap-1.5 rounded-full border border-white/15 px-3.5 text-sm font-semibold text-cream transition hover:border-gold hover:text-gold-light"
              aria-label="Switch language"
            >
              <Globe className="h-4 w-4" />
              {lang === "ar" ? "EN" : "عربي"}
            </button>
            <button
              onClick={() => setDrawerOpen(true)}
              className="relative flex h-11 items-center gap-2 rounded-full bg-gold px-4 text-sm font-bold text-ink transition hover:bg-gold-light"
              aria-label={tr("السلة", "Cart")}
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden whitespace-nowrap sm:inline">{formatPrice(subtotal, lang)}</span>
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 15 }}
                    className="absolute -top-1.5 -end-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] text-gold-light ring-2 ring-gold"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <a
              href={waLink(tr("مرحبا غواتشي 👋", "Hi Guacci 👋"))}
              target="_blank"
              rel="noreferrer"
              className="hidden h-11 items-center gap-2 rounded-full bg-wa px-4 text-sm font-bold text-white transition hover:brightness-110 md:flex"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {tr("اطلب الآن", "Order now")}
            </a>
            <button onClick={() => setOpen(true)} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-cream lg:hidden" aria-label="Menu">
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: lang === "ar" ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: lang === "ar" ? "100%" : "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 34 }}
              className="pattern absolute inset-y-0 start-0 flex w-[86%] max-w-sm flex-col bg-ink p-6"
            >
              <div className="flex items-center justify-between">
                <Logo light />
                <button onClick={() => setOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-cream" aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-10 flex flex-col gap-1">
                {nav.map((n, i) => (
                  <motion.div key={n.href} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.05 }}>
                    <Link href={n.href} onClick={() => setOpen(false)} className="flex items-center gap-3 border-b border-white/10 py-4 font-display text-2xl text-cream">
                      {n.icon && <n.icon className="h-5 w-5 text-gold" />}
                      {n.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <a href={waLink(tr("مرحبا غواتشي 👋", "Hi Guacci 👋"))} target="_blank" rel="noreferrer" className="mt-auto flex items-center justify-center gap-2 rounded-full bg-wa py-4 font-bold text-white">
                <WhatsAppIcon /> {site.phoneDisplay}
              </a>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
