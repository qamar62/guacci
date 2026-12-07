"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Plus, Users } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { MenuItem } from "@/lib/menu";
import { formatPrice } from "@/lib/site";
import { Img } from "./Img";

export function AddButton({ slug, variantId, className = "" }: { slug: string; variantId: string; className?: string }) {
  const { add, showToast, tr, setDrawerOpen } = useApp();
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        add(slug, variantId);
        setDone(true);
        showToast(tr("تمت الإضافة إلى السلة", "Added to cart"));
        window.setTimeout(() => setDone(false), 1600);
        window.setTimeout(() => setDrawerOpen(true), 500);
      }}
      className={`flex h-11 w-11 items-center justify-center rounded-full bg-ink text-gold-light transition hover:bg-gold hover:text-ink ${className}`}
      aria-label={tr("أضف إلى السلة", "Add to cart")}
    >
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.span key="c" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
            <Check className="h-5 w-5" />
          </motion.span>
        ) : (
          <motion.span key="p" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
            <Plus className="h-5 w-5" />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

export function PackageCard({ item, index = 0 }: { item: MenuItem; index?: number }) {
  const { tl, lang } = useApp();
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_2px_30px_-12px_rgba(12,11,9,0.25)] ring-1 ring-ink/5"
    >
      <Link href={`/menu/${item.slug}`} className="relative block aspect-[4/3] overflow-hidden">
        <Img src={item.image} alt={tl(item.name)} w={800} className="h-full w-full transition duration-[1.2s] ease-out group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-80" />
        <div className="absolute top-4 start-4 flex flex-col items-start gap-2">
          {item.badge && <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink">{tl(item.badge)}</span>}
        </div>
        <span className="absolute bottom-4 start-4 flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-semibold text-cream backdrop-blur">
          <Users className="h-3.5 w-3.5" /> {tl(item.serves)}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <Link href={`/menu/${item.slug}`}>
          <h3 className="text-xl font-bold leading-snug transition group-hover:text-gold-dark">{tl(item.name)}</h3>
        </Link>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed">{tl(item.short)}</p>
        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <span className="text-xs text-body/70">{lang === "ar" ? "يبدأ من" : "From"}</span>
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-display text-2xl font-bold text-ink">{formatPrice(item.price, lang)}</span>
              <span className="text-xs">/ {tl(item.unit)}</span>
            </div>
          </div>
          <AddButton slug={item.slug} variantId={item.variants[0].id} />
        </div>
      </div>
    </motion.div>
  );
}
