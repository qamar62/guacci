"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Img } from "./Img";
import { useApp } from "@/context/AppContext";

export function PageHero({ title, kicker, image, crumbs = [] }: { title: string; kicker?: string; image: string; crumbs?: { href?: string; label: string }[] }) {
  const { tr } = useApp();
  return (
    <section className="relative flex h-[46vh] min-h-[340px] items-end overflow-hidden bg-ink">
      <motion.div className="absolute inset-0" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 2, ease: "easeOut" }}>
        <Img src={image} alt="" w={2000} priority className="h-full w-full" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-12">
        <nav className="mb-4 flex flex-wrap items-center gap-2 text-sm text-cream/60">
          <Link href="/" className="hover:text-gold-light">{tr("الرئيسية", "Home")}</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-2">
              <span>/</span>
              {c.href ? <Link href={c.href} className="hover:text-gold-light">{c.label}</Link> : <span className="text-gold-light">{c.label}</span>}
            </span>
          ))}
        </nav>
        {kicker && <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-2 font-semibold text-gold">{kicker}</motion.p>}
        <h1 className="overflow-hidden text-4xl font-bold text-cream md:text-6xl">
          <motion.span className="block pb-2" initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>{title}</motion.span>
        </h1>
      </div>
    </section>
  );
}
