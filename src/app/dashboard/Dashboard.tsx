"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, CalendarDays, ChevronLeft, ChevronRight, Clock3, Globe2, MessageCircle, RotateCcw, Search, ShoppingBag, TrendingUp, Users, Wallet, Instagram } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { loadOrders, saveOrders, seedOrders, statusMeta, type Order, type OrderStatus } from "@/lib/orders";
import { formatPrice, num } from "@/lib/site";

const flow: OrderStatus[] = ["new", "confirmed", "preparing", "out", "delivered"];

const customerMsg: Record<OrderStatus, { ar: string; en: string }> = {
  new: { ar: "", en: "" },
  confirmed: { ar: "تم تأكيد طلبك ✅", en: "Your order is confirmed ✅" },
  preparing: { ar: "المطبخ بدأ تحضير بوفيهك 👩🏻‍🍳", en: "The kitchen has started your buffet 👩🏻‍🍳" },
  out: { ar: "طلبك في الطريق 🚚", en: "Your order is on the way 🚚" },
  delivered: { ar: "تم التوصيل — بالعافية! ونطلب تقييمك ⭐", en: "Delivered — enjoy! Review request sent ⭐" },
};

const sourceMeta = {
  "whatsapp-bot": { ar: "مساعد واتساب", en: "WhatsApp bot", icon: Bot, color: "#25d366" },
  website: { ar: "الموقع", en: "Website", icon: Globe2, color: "#c9a45c" },
  instagram: { ar: "انستغرام", en: "Instagram", icon: Instagram, color: "#dd2a7b" },
} as const;

export function Dashboard() {
  const { tr, lang, showToast } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  useEffect(() => {
    const load = () => setOrders(loadOrders());
    load();
    window.addEventListener("g_orders", load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("g_orders", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  const update = (id: string, dir: 1 | -1) => {
    const next = orders.map((o) => {
      if (o.id !== id) return o;
      const i = Math.min(flow.length - 1, Math.max(0, flow.indexOf(o.status) + dir));
      return { ...o, status: flow[i], paid: flow[i] !== "new" ? true : o.paid };
    });
    setOrders(next);
    saveOrders(next);
    const o = next.find((x) => x.id === id)!;
    if (dir === 1 && customerMsg[o.status].ar) showToast(tr(`واتساب للعميل: «${customerMsg[o.status].ar}»`, `WhatsApp to customer: “${customerMsg[o.status].en}”`));
  };

  const today = new Date().toISOString().slice(0, 10);
  const kpi = useMemo(() => {
    const week = orders.filter((o) => Date.now() - o.createdAt < 7 * 86400_000);
    const revenue = week.reduce((s, o) => s + o.total, 0);
    const bot = orders.filter((o) => o.source === "whatsapp-bot").length;
    return {
      revenue,
      count: week.length,
      pending: orders.filter((o) => o.status === "new").length,
      todayEvents: orders.filter((o) => o.eventDate === today).length,
      botShare: orders.length ? Math.round((bot / orders.length) * 100) : 0,
      guests: week.reduce((s, o) => s + o.guests, 0),
    };
  }, [orders, today]);

  const days = useMemo(() => {
    const out: { label: string; value: number; key: string }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const sum = orders.filter((o) => new Date(o.createdAt).toISOString().slice(0, 10) === key).reduce((s, o) => s + o.total, 0);
      // gentle baseline so the demo chart never looks empty (PLACEHOLDER)
      const base = [1800, 2400, 1500, 3100, 2700, 3600, 0][6 - i] ?? 0;
      out.push({ key, value: sum + base, label: new Intl.DateTimeFormat(lang === "ar" ? "ar-AE-u-nu-arab" : "en-GB", { weekday: "short" }).format(d) });
    }
    return out;
  }, [orders, lang]);
  const maxDay = Math.max(...days.map((d) => d.value), 1);

  const sources = useMemo(() => {
    const total = orders.length || 1;
    return (Object.keys(sourceMeta) as (keyof typeof sourceMeta)[]).map((k) => ({ k, pct: Math.round((orders.filter((o) => o.source === k).length / total) * 100) }));
  }, [orders]);

  const upcoming = orders.filter((o) => o.eventDate >= today && o.status !== "delivered").sort((a, b) => (a.eventDate + a.slot).localeCompare(b.eventDate + b.slot)).slice(0, 5);

  const list = orders.filter((o) => (filter === "all" || o.status === filter) && (!q || `${o.id} ${o.customer} ${o.area} ${o.items}`.toLowerCase().includes(q.toLowerCase())));

  const fmtDay = (iso: string) => new Intl.DateTimeFormat(lang === "ar" ? "ar-AE-u-nu-arab" : "en-GB", { weekday: "short", day: "numeric", month: "short" }).format(new Date(iso + "T12:00:00"));
  const ago = (t: number) => {
    const m = Math.round((Date.now() - t) / 60000);
    if (m < 60) return tr(`قبل ${num(Math.max(1, m), lang)} د`, `${Math.max(1, m)}m ago`);
    const h = Math.round(m / 60);
    if (h < 24) return tr(`قبل ${num(h, lang)} س`, `${h}h ago`);
    return tr(`قبل ${num(Math.round(h / 24), lang)} يوم`, `${Math.round(h / 24)}d ago`);
  };

  // donut
  let acc = 0;
  const R = 54;
  const C = 2 * Math.PI * R;

  return (
    <section className="min-h-screen bg-[#f6f3ee] pb-20 pt-28">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-gold-dark"><span className="h-2 w-2 animate-pulse rounded-full bg-wa" />{tr("مباشر · يتحدث تلقائياً من واتساب والموقع", "Live · auto-updates from WhatsApp & website")}</p>
            <h1 className="mt-2 text-4xl font-bold">{tr("لوحة طلبات غواتشي", "Guacci orders dashboard")}</h1>
          </div>
          <div className="flex gap-2">
            <Link href="/whatsapp-demo" className="flex items-center gap-2 rounded-full bg-wa px-5 py-3 text-sm font-bold text-white"><MessageCircle className="h-4 w-4" />{tr("جرّب المساعد", "Try the bot")}</Link>
            <button onClick={() => { const s = seedOrders(); saveOrders(s); setOrders(s); }} className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-ink shadow-sm"><RotateCcw className="h-4 w-4" />{tr("إعادة البيانات", "Reset demo")}</button>
          </div>
        </div>

        {/* KPIs */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {[
            { icon: Wallet, l: tr("مبيعات ٧ أيام", "7-day sales"), v: formatPrice(kpi.revenue, lang), c: "text-ink" },
            { icon: ShoppingBag, l: tr("طلبات الأسبوع", "Orders this week"), v: num(kpi.count, lang), c: "text-ink" },
            { icon: Clock3, l: tr("بانتظار التأكيد", "Awaiting confirmation"), v: num(kpi.pending, lang), c: "text-sky-700" },
            { icon: Bot, l: tr("طلبات عبر المساعد", "Booked by the bot"), v: `${num(kpi.botShare, lang)}%`, c: "text-[#128c4a]" },
            { icon: Users, l: tr("ضيوف هذا الأسبوع", "Guests served"), v: num(kpi.guests, lang), c: "text-ink" },
          ].map((k, i) => (
            <motion.div key={k.l} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="rounded-3xl bg-white p-5 shadow-sm">
              <k.icon className="h-5 w-5 text-gold-dark" />
              <div className={`mt-3 whitespace-nowrap font-display text-2xl font-bold md:text-3xl ${k.c}`}>{k.v}</div>
              <div className="mt-1 text-sm">{k.l}</div>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.6fr_1fr_1.2fr]">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">{tr("المبيعات اليومية", "Daily sales")}</h3>
              <span className="flex items-center gap-1 text-sm font-bold text-[#128c4a]"><TrendingUp className="h-4 w-4" />+{num(18, lang)}%</span>
            </div>
            <div className="mt-6 flex h-52 items-stretch gap-3">
              {days.map((d, i) => (
                <div key={d.key} className="group flex h-full flex-1 flex-col items-center gap-2">
                  <span className="whitespace-nowrap text-[10px] font-bold text-ink opacity-0 transition group-hover:opacity-100">{formatPrice(d.value, lang)}</span>
                  <div className="flex w-full flex-1 items-end">
                    <motion.div initial={{ height: 0 }} animate={{ height: `${(d.value / maxDay) * 100}%` }} transition={{ delay: 0.2 + i * 0.06, type: "spring", damping: 18 }} className={`w-full rounded-t-xl ${i === 6 ? "bg-gold" : "bg-ink/80 group-hover:bg-ink"}`} style={{ minHeight: 4 }} />
                  </div>
                  <span className="text-xs">{d.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h3 className="font-bold">{tr("مصدر الطلبات", "Order sources")}</h3>
            <div className="mt-4 flex items-center gap-5">
              <svg viewBox="0 0 140 140" className="h-32 w-32 -rotate-90">
                <circle cx="70" cy="70" r={R} fill="none" stroke="#f1ece4" strokeWidth="18" />
                {sources.map((s) => {
                  const len = (s.pct / 100) * C;
                  const el = <motion.circle key={s.k} cx="70" cy="70" r={R} fill="none" stroke={sourceMeta[s.k].color} strokeWidth="18" strokeDasharray={`${len} ${C}`} strokeDashoffset={-acc} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />;
                  acc += len;
                  return el;
                })}
              </svg>
              <ul className="space-y-2 text-sm">
                {sources.map((s) => (
                  <li key={s.k} className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: sourceMeta[s.k].color }} />{sourceMeta[s.k][lang]} <b className="text-ink">{num(s.pct, lang)}%</b></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="rounded-3xl bg-ink p-6 text-cream shadow-sm">
            <h3 className="flex items-center gap-2 font-bold text-cream"><CalendarDays className="h-5 w-5 text-gold" />{tr("المناسبات القادمة", "Upcoming events")}</h3>
            <ul className="mt-4 space-y-3">
              {upcoming.map((o) => (
                <li key={o.id} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 rounded-xl bg-white/10 py-2 text-center text-xs font-bold text-gold-light">{fmtDay(o.eventDate)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{o.customer}</span>
                    <span className="block text-xs text-cream/50">{num(o.guests, lang)} {tr("ضيف", "guests")} · {o.area} · <span dir="ltr">{o.slot}</span></span>
                  </span>
                </li>
              ))}
              {upcoming.length === 0 && <li className="text-sm text-cream/50">{tr("لا توجد مناسبات قادمة", "No upcoming events")}</li>}
            </ul>
          </div>
        </div>

        {/* Pipeline */}
        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl font-bold">{tr("مسار الطلبات", "Order pipeline")}</h3>
            <p className="text-sm">{tr("حرّك الطلب للمرحلة التالية ← يصل العميل إشعار واتساب تلقائي", "Move an order forward → the customer gets an automatic WhatsApp update")}</p>
          </div>
          <div className="no-scrollbar mt-5 grid auto-cols-[260px] grid-flow-col gap-4 overflow-x-auto pb-2 lg:auto-cols-auto lg:grid-flow-row lg:grid-cols-5">
            {flow.map((st) => {
              const col = orders.filter((o) => o.status === st);
              return (
                <div key={st} className="rounded-2xl bg-[#f6f3ee] p-3">
                  <div className="mb-3 flex items-center justify-between px-1">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusMeta[st].color}`}>{statusMeta[st][lang]}</span>
                    <span className="text-xs font-bold">{num(col.length, lang)}</span>
                  </div>
                  <div className="space-y-2">
                    <AnimatePresence>
                      {col.map((o) => {
                        const S = sourceMeta[o.source];
                        return (
                          <motion.div key={o.id} layout layoutId={o.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="rounded-xl bg-white p-3 shadow-sm">
                            <div className="flex items-center justify-between">
                              <span className="font-latin text-xs font-bold text-ink">{o.id}</span>
                              <span className="flex items-center gap-1 text-[10px] font-semibold" style={{ color: S.color }}><S.icon className="h-3 w-3" />{S[lang]}</span>
                            </div>
                            <p className="mt-1 truncate text-sm font-bold text-ink">{o.customer}</p>
                            <p className="truncate text-xs">{o.items}</p>
                            <div className="mt-2 flex items-center justify-between">
                              <span className="whitespace-nowrap text-sm font-bold text-ink">{formatPrice(o.total, lang)}</span>
                              <div className="flex gap-1">
                                {st !== "new" && <button onClick={() => update(o.id, -1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f6f3ee]" aria-label="Back"><ChevronRight className="h-4 w-4 ltr:rotate-180" /></button>}
                                {st !== "delivered" && <button onClick={() => update(o.id, 1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-gold-light" aria-label="Next status"><ChevronLeft className="h-4 w-4 ltr:rotate-180" /></button>}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="me-auto text-xl font-bold">{tr("كل الطلبات", "All orders")}</h3>
            <div className="relative">
              <Search className="absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-body/50" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("بحث…", "Search…")} className="h-10 rounded-full bg-[#f6f3ee] ps-9 pe-4 text-sm outline-none" />
            </div>
            <select value={filter} onChange={(e) => setFilter(e.target.value as OrderStatus | "all")} className="h-10 rounded-full bg-[#f6f3ee] px-4 text-sm font-semibold outline-none" aria-label="Filter">
              <option value="all">{tr("كل الحالات", "All statuses")}</option>
              {flow.map((f) => <option key={f} value={f}>{statusMeta[f][lang]}</option>)}
            </select>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-start text-xs text-body/70">
                  {[tr("الطلب", "Order"), tr("العميل", "Customer"), tr("المناسبة", "Event"), tr("المنطقة", "Area"), tr("الضيوف", "Guests"), tr("المصدر", "Source"), tr("الحالة", "Status"), tr("المبلغ", "Total")].map((h) => (
                    <th key={h} className="px-3 py-3 text-start font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map((o) => {
                  const S = sourceMeta[o.source];
                  return (
                    <tr key={o.id} className="border-b border-ink/5 transition hover:bg-[#faf8f4]">
                      <td className="px-3 py-3"><span className="font-latin font-bold text-ink">{o.id}</span><span className="block text-xs text-body/60">{ago(o.createdAt)}</span></td>
                      <td className="px-3 py-3"><span className="font-semibold text-ink">{o.customer}</span><span className="block text-xs text-body/60" dir="ltr">{o.phone}</span></td>
                      <td className="px-3 py-3">{fmtDay(o.eventDate)} · <span dir="ltr">{o.slot}</span><span className="block text-xs text-body/60">{o.occasion}</span></td>
                      <td className="px-3 py-3">{o.area}</td>
                      <td className="px-3 py-3">{num(o.guests, lang)}</td>
                      <td className="px-3 py-3"><span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: S.color }}><S.icon className="h-3.5 w-3.5" />{S[lang]}</span></td>
                      <td className="px-3 py-3"><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusMeta[o.status].color}`}>{statusMeta[o.status][lang]}</span></td>
                      <td className="whitespace-nowrap px-3 py-3 font-bold text-ink">{formatPrice(o.total, lang)}{o.paid && <span className="ms-2 text-[10px] text-[#128c4a]">✓ {tr("مدفوع", "paid")}</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-body/60">{tr("بيانات تجريبية للعرض — في النسخة الفعلية تُحفظ الطلبات في قاعدة بيانات وتصل من رقم الواتساب الحقيقي.", "Demo data — in production, orders are stored in a database and arrive from the real WhatsApp number.")}</p>
      </div>
    </section>
  );
}
