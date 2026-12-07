"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock3, Flower2, Minus, Plus, ShieldCheck, Truck, Users } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getItem, menu } from "@/lib/menu";
import { formatPrice, num, site, waLink } from "@/lib/site";
import { Img } from "@/components/Img";
import { PackageCard } from "@/components/PackageCard";
import { WhatsAppIcon } from "@/components/Icons";
import { SectionTitle } from "@/components/SectionTitle";

export function ItemView({ slug }: { slug: string }) {
  const item = getItem(slug)!;
  const { tr, tl, lang, add, showToast, setDrawerOpen } = useApp();
  const router = useRouter();
  const [variant, setVariant] = useState(item.variants[0]);
  const [qty, setQty] = useState(1);
  const [photo, setPhoto] = useState(item.gallery[0]);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [tab, setTab] = useState<"desc" | "tips" | "delivery">("desc");
  const [added, setAdded] = useState(false);

  const related = menu.filter((m) => m.category === item.category && m.slug !== item.slug).concat(menu.filter((m) => m.bestseller && m.category !== item.category)).slice(0, 4);
  const total = variant.price * qty;

  const addToCart = () => {
    add(item.slug, variant.id, qty);
    setAdded(true);
    showToast(tr("تمت الإضافة إلى السلة", "Added to cart"));
    window.setTimeout(() => setAdded(false), 1600);
    window.setTimeout(() => setDrawerOpen(true), 450);
  };

  const enquiry = tr(
    `مرحبا غواتشي 👋\nأبي أطلب: ${item.name.ar}\nالحجم: ${variant.label.ar}\nالكمية: ${qty}\nالمجموع التقريبي: ${formatPrice(total, "ar")}`,
    `Hi Guacci 👋\nI'd like to order: ${item.name.en}\nSize: ${variant.label.en}\nQty: ${qty}\nEstimated total: ${formatPrice(total, "en")}`,
  );

  return (
    <>
      <div className="h-20 bg-ink" />
      <section className="bg-white py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-2">
          {/* gallery */}
          <div>
            <div
              className="relative aspect-square cursor-zoom-in overflow-hidden rounded-3xl bg-cream"
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              }}
              onMouseLeave={() => setZoom(null)}
            >
              <AnimatePresence mode="wait">
                <motion.div key={photo} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full w-full">
                  <div className="h-full w-full transition-transform duration-200" style={{ transform: zoom ? "scale(1.8)" : "scale(1)", transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "center" }}>
                    <Img src={photo} alt={tl(item.name)} w={1400} priority className="h-full w-full" />
                  </div>
                </motion.div>
              </AnimatePresence>
              {item.badge && <span className="absolute top-5 start-5 rounded-full bg-gold px-4 py-1.5 text-sm font-bold text-ink">{tl(item.badge)}</span>}
            </div>
            {item.gallery.length > 1 && (
              <div className="mt-4 flex gap-3">
                {item.gallery.map((g) => (
                  <button key={g} onClick={() => setPhoto(g)} className={`h-20 w-20 overflow-hidden rounded-2xl ring-2 transition ${photo === g ? "ring-gold" : "ring-transparent opacity-70"}`} aria-label="Photo">
                    <Img src={g} alt="" w={200} className="h-full w-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* info */}
          <div>
            <p className="font-semibold text-gold-dark">{tl(item.serves)}</p>
            <h1 className="mt-2 text-4xl font-bold leading-tight md:text-5xl">{tl(item.name)}</h1>
            <p className="mt-4 text-lg leading-relaxed">{tl(item.description)}</p>

            <div className="mt-8 flex items-baseline gap-3">
              <AnimatePresence mode="wait">
                <motion.span key={total} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} className="whitespace-nowrap font-display text-4xl font-bold text-ink">
                  {formatPrice(total, lang)}
                </motion.span>
              </AnimatePresence>
              <span className="text-sm">{tl(site.vatNote)}</span>
            </div>

            <div className="mt-8">
              <p className="mb-3 flex items-center gap-2 font-bold text-ink"><Users className="h-4 w-4 text-gold-dark" />{tr("اختر الحجم / عدد الضيوف", "Choose size / guests")}</p>
              <div className="flex flex-wrap gap-2">
                {item.variants.map((v) => (
                  <button key={v.id} onClick={() => setVariant(v)} className="relative rounded-full border border-ink/10 px-5 py-2.5 font-semibold">
                    {variant.id === v.id && <motion.span layoutId="variant" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
                    <span className={`relative ${variant.id === v.id ? "text-gold-light" : "text-ink"}`}>{tl(v.label)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="flex h-14 items-center gap-2 rounded-full bg-cream p-1.5">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="flex h-11 w-11 items-center justify-center rounded-full bg-white" aria-label="Decrease"><Minus className="h-4 w-4" /></button>
                <span className="w-8 text-center text-lg font-bold">{num(qty, lang)}</span>
                <button onClick={() => setQty(qty + 1)} className="flex h-11 w-11 items-center justify-center rounded-full bg-white" aria-label="Increase"><Plus className="h-4 w-4" /></button>
              </div>
              <button onClick={addToCart} className="group relative flex h-14 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full bg-ink px-8 font-bold text-gold-light">
                <span className="absolute inset-0 translate-y-full bg-gold transition-transform duration-500 group-hover:translate-y-0" />
                <span className="relative flex items-center gap-2 group-hover:text-ink">
                  {added ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                  {added ? tr("تمت الإضافة", "Added") : tr("أضف إلى السلة", "Add to cart")}
                </span>
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              <button onClick={() => { add(item.slug, variant.id, qty); router.push("/cart"); }} className="h-14 flex-1 rounded-full border-2 border-ink font-bold text-ink transition hover:bg-ink hover:text-gold-light">
                {tr("اطلب الآن", "Buy now")}
              </button>
              <a href={waLink(enquiry)} target="_blank" rel="noreferrer" className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-wa font-bold text-white">
                <WhatsAppIcon /> {tr("اسأل على واتساب", "Ask on WhatsApp")}
              </a>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { i: Truck, t: tr("توصيل أبوظبي", "Abu Dhabi delivery") },
                { i: Flower2, t: tr("تنسيق مجاني", "Free styling") },
                { i: Clock3, t: tr(`قبل ${num(site.noticeHours, lang)} ساعة`, `${site.noticeHours}h notice`) },
                { i: ShieldCheck, t: tr("مطبخ مرخّص", "Licensed kitchen") },
              ].map((b) => (
                <div key={b.t} className="flex flex-col items-center gap-2 rounded-2xl bg-cream p-4 text-center text-sm font-semibold text-ink">
                  <b.i className="h-5 w-5 text-gold-dark" />
                  {b.t}
                </div>
              ))}
            </div>

            {/* tabs */}
            <div className="mt-10">
              <div className="flex gap-1 border-b border-ink/10">
                {([
                  ["desc", tr("المحتويات", "What's included")],
                  ["tips", tr("نصائح التقديم", "Serving tips")],
                  ["delivery", tr("التوصيل", "Delivery")],
                ] as const).map(([id, label]) => (
                  <button key={id} onClick={() => setTab(id)} className={`relative px-4 py-3 font-bold ${tab === id ? "text-ink" : "text-body/60"}`}>
                    {label}
                    {tab === id && <motion.span layoutId="tab-line" className="absolute inset-x-0 -bottom-px h-0.5 bg-gold" />}
                  </button>
                ))}
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="py-6 leading-relaxed">
                  {tab === "desc" &&
                    (item.contents ? (
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {item.contents.map((c) => (
                          <li key={c.en} className="flex items-center gap-2"><Check className="h-4 w-4 text-gold-dark" />{tl(c)}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>{tl(item.description)}</p>
                    ))}
                  {tab === "tips" && <p>{tr("ننصح بترك السخانات مشغلة طوال وقت الضيافة، وتقديم الحلا بعد الأطباق الرئيسية بنصف ساعة. فريقنا يرتب كل شيء قبل وصول الضيوف.", "Keep the chafing dishes lit throughout and serve dessert about 30 minutes after mains. Our team sets everything up before your guests arrive.")}</p>}
                  {tab === "delivery" && <p>{tr(`التوصيل داخل مدينة أبوظبي فقط. رسوم التوصيل ${formatPrice(site.deliveryFee, "ar")}، ومجاني للطلبات فوق ${formatPrice(site.freeDeliveryOver, "ar")}. نصل قبل الموعد بساعة للتركيب.`, `Delivery within Abu Dhabi city only. Delivery fee ${formatPrice(site.deliveryFee, "en")}, free over ${formatPrice(site.freeDeliveryOver, "en")}. We arrive an hour early to set up.`)}</p>}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-cream py-20">
        <div className="mx-auto max-w-7xl px-5">
          <SectionTitle kicker={tr("قد يعجبك أيضاً", "You may also like")} title={tr("أكمل سفرتك", "Complete your table")} />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((m, i) => (
              <PackageCard key={m.slug} item={m} index={i} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
