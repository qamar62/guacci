"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Grid2x2, Grid3x3, Search, SlidersHorizontal, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { categories, IMG, menu, type CategoryId } from "@/lib/menu";
import { formatPrice } from "@/lib/site";
import { PageHero } from "@/components/PageHero";
import { PackageCard } from "@/components/PackageCard";

type Sort = "popular" | "low" | "high";

export function MenuView() {
  const { tr, tl, lang } = useApp();
  const params = useSearchParams();
  const initialCat = (params.get("category") as CategoryId | null) ?? "all";
  const [cat, setCat] = useState<CategoryId | "all">(categories.some((c) => c.id === initialCat) ? initialCat : "all");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [max, setMax] = useState(600);
  const [sort, setSort] = useState<Sort>("popular");
  const [cols, setCols] = useState<3 | 4>(3);
  const [drawer, setDrawer] = useState(false);

  const list = useMemo(() => {
    let l = menu.filter((m) => (cat === "all" || m.category === cat) && m.price <= max);
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      l = l.filter((m) => m.name.ar.includes(s) || m.name.en.toLowerCase().includes(s) || m.short.ar.includes(s) || m.short.en.toLowerCase().includes(s));
    }
    if (sort === "low") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "popular") l = [...l].sort((a, b) => Number(!!b.bestseller) - Number(!!a.bestseller));
    return l;
  }, [cat, q, max, sort]);

  const Filters = (
    <div className="space-y-8">
      <div>
        <h4 className="mb-4 text-lg font-bold">{tr("الفئات", "Categories")}</h4>
        <ul className="space-y-1">
          {[{ id: "all" as const, name: { ar: "الكل", en: "All" } }, ...categories].map((c) => {
            const count = c.id === "all" ? menu.length : menu.filter((m) => m.category === c.id).length;
            const active = cat === c.id;
            return (
              <li key={c.id}>
                <button onClick={() => { setCat(c.id); setDrawer(false); }} className={`relative flex w-full items-center justify-between rounded-xl px-4 py-3 text-start font-semibold transition ${active ? "text-gold-light" : "text-ink hover:bg-cream"}`}>
                  {active && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-xl bg-ink" />}
                  <span className="relative">{tl(c.name)}</span>
                  <span className={`relative rounded-full px-2 text-xs ${active ? "bg-gold text-ink" : "bg-cream"}`}>{count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <h4 className="mb-4 text-lg font-bold">{tr("السعر يبدأ من", "Starting price")}</h4>
        <input type="range" min={40} max={600} step={10} value={max} onChange={(e) => setMax(Number(e.target.value))} className="w-full accent-[#c9a45c]" aria-label="Max price" />
        <div className="mt-2 flex justify-between text-sm"><span>{formatPrice(40, lang)}</span><span className="font-bold text-ink">{formatPrice(max, lang)}</span></div>
      </div>
      <div className="rounded-2xl bg-ink p-6 text-cream">
        <p className="font-display text-xl text-gold-light">{tr("تبي بوفيه على ذوقك؟", "Want a custom buffet?")}</p>
        <p className="mt-2 text-sm text-cream/70">{tr("راسل مساعدنا على الواتساب ونجهزه لك.", "Message our assistant on WhatsApp and we'll tailor it.")}</p>
      </div>
    </div>
  );

  return (
    <>
      <PageHero title={tr("المنيو والباقات", "Menu & packages")} kicker={tr("بوفيهات · صواني · فطور · حلويات · ضيافة", "Buffets · Platters · Breakfast · Sweets · Hospitality")} image={IMG.spread} crumbs={[{ label: tr("المنيو", "Menu") }]} />
      <section className="bg-cream/50 py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-3xl bg-white p-6 shadow-sm">{Filters}</div>
          </aside>
          <div>
            <div className="mb-8 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute top-1/2 start-4 h-5 w-5 -translate-y-1/2 text-body/50" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("ابحث: مجبوس، أجبان، فطور…", "Search: machboos, cheese, breakfast…")} className="h-12 w-full rounded-full border border-ink/10 bg-white ps-12 pe-4 outline-none focus:border-gold" />
              </div>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-12 rounded-full border border-ink/10 bg-white px-4 font-semibold outline-none" aria-label="Sort">
                <option value="popular">{tr("الأكثر طلباً", "Most popular")}</option>
                <option value="low">{tr("السعر: الأقل", "Price: low to high")}</option>
                <option value="high">{tr("السعر: الأعلى", "Price: high to low")}</option>
              </select>
              <div className="hidden gap-1 rounded-full bg-white p-1 md:flex">
                {([3, 4] as const).map((c) => (
                  <button key={c} onClick={() => setCols(c)} className={`flex h-10 w-10 items-center justify-center rounded-full ${cols === c ? "bg-ink text-gold-light" : ""}`} aria-label={`${c} columns`}>
                    {c === 3 ? <Grid2x2 className="h-4 w-4" /> : <Grid3x3 className="h-4 w-4" />}
                  </button>
                ))}
              </div>
              <button onClick={() => setDrawer(true)} className="flex h-12 items-center gap-2 rounded-full bg-ink px-5 font-bold text-gold-light lg:hidden">
                <SlidersHorizontal className="h-4 w-4" /> {tr("فلترة", "Filters")}
              </button>
            </div>
            <p className="mb-6 text-sm">{tr(`${list.length} صنف`, `${list.length} items`)}</p>
            <motion.div layout className={`grid gap-6 sm:grid-cols-2 ${cols === 3 ? "xl:grid-cols-3" : "xl:grid-cols-4"}`}>
              <AnimatePresence mode="popLayout">
                {list.map((m, i) => (
                  <PackageCard key={m.slug} item={m} index={i} />
                ))}
              </AnimatePresence>
            </motion.div>
            {list.length === 0 && <p className="py-20 text-center text-lg">{tr("لا توجد نتائج — جرّب كلمة أخرى.", "No results — try another word.")}</p>}
          </div>
        </div>
      </section>
      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-[70] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-6">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-2xl font-bold">{tr("فلترة", "Filters")}</h3>
                <button onClick={() => setDrawer(false)} className="flex h-10 w-10 items-center justify-center rounded-full bg-cream" aria-label="Close"><X className="h-5 w-5" /></button>
              </div>
              {Filters}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
