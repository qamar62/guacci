"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatPrice, site } from "@/lib/site";
import { Img } from "./Img";

export function FreeDeliveryBar() {
  const { subtotal, tr, lang } = useApp();
  const pct = Math.min(100, (subtotal / site.freeDeliveryOver) * 100);
  const left = site.freeDeliveryOver - subtotal;
  return (
    <div className="rounded-2xl bg-cream p-4">
      <p className="text-sm font-semibold text-ink">
        {left > 0
          ? tr(`أضف ${formatPrice(left, "ar")} للحصول على توصيل مجاني 🚚`, `Add ${formatPrice(left, "en")} more for free delivery 🚚`)
          : tr("مبروك! التوصيل مجاني لطلبك ✨", "Your order qualifies for free delivery ✨")}
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-cream-2">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-gold-dark to-gold-light" initial={false} animate={{ width: `${pct}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
      </div>
      <span className="sr-only">{lang}</span>
    </div>
  );
}

export function CartDrawer() {
  const { drawerOpen, setDrawerOpen, lines, setQty, remove, subtotal, tr, tl, lang } = useApp();
  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <motion.aside
            initial={{ x: lang === "ar" ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: lang === "ar" ? "-100%" : "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 34 }}
            className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-white"
          >
            <div className="flex items-center justify-between border-b border-ink/10 p-6">
              <h3 className="flex items-center gap-2 text-2xl font-bold"><ShoppingBag className="h-6 w-6 text-gold" />{tr("سلة الطلب", "Your order")}</h3>
              <button onClick={() => setDrawerOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full bg-cream" aria-label="Close cart"><X className="h-5 w-5" /></button>
            </div>
            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-cream"><ShoppingBag className="h-10 w-10 text-gold" /></div>
                <p className="text-lg font-semibold text-ink">{tr("سلتك فارغة", "Your cart is empty")}</p>
                <Link href="/menu" onClick={() => setDrawerOpen(false)} className="rounded-full bg-ink px-6 py-3 font-bold text-gold-light">{tr("تصفح المنيو", "Browse the menu")}</Link>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-4 overflow-y-auto p-6">
                  <FreeDeliveryBar />
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <motion.div key={l.key} layout exit={{ opacity: 0, x: 60, height: 0 }} className="flex gap-4 rounded-2xl border border-ink/5 p-3">
                        <Img src={l.item.image} alt={tl(l.item.name)} w={300} className="h-20 w-20 shrink-0 rounded-xl" />
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-bold leading-snug text-ink">{tl(l.item.name)}</p>
                              <p className="text-xs">{tl(l.variant.label)}</p>
                            </div>
                            <button onClick={() => remove(l.key)} className="text-body/50 hover:text-red-600" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                          </div>
                          <div className="mt-auto flex items-center justify-between">
                            <div className="flex items-center gap-1 rounded-full bg-cream p-1">
                              <button onClick={() => setQty(l.key, l.qty - 1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-white" aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
                              <span className="w-6 text-center text-sm font-bold">{l.qty}</span>
                              <button onClick={() => setQty(l.key, l.qty + 1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-white" aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
                            </div>
                            <span className="whitespace-nowrap font-bold text-ink">{formatPrice(l.total, lang)}</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <div className="space-y-3 border-t border-ink/10 p-6">
                  <div className="flex justify-between text-lg font-bold text-ink"><span>{tr("المجموع", "Subtotal")}</span><span>{formatPrice(subtotal, lang)}</span></div>
                  <Link href="/cart" onClick={() => setDrawerOpen(false)} className="flex w-full items-center justify-center rounded-full bg-ink py-4 font-bold text-gold-light transition hover:bg-gold hover:text-ink">
                    {tr("إتمام الطلب", "Checkout")}
                  </Link>
                  <button onClick={() => setDrawerOpen(false)} className="w-full text-sm font-semibold underline-offset-4 hover:underline">{tr("متابعة التسوق", "Continue browsing")}</button>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
