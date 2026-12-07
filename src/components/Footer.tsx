"use client";
import Link from "next/link";
import { MapPin, Clock, Phone, Truck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { site, waLink } from "@/lib/site";
import { categories } from "@/lib/menu";
import { Logo } from "./Logo";
import { InstagramIcon, TikTokIcon, WhatsAppIcon } from "./Icons";

export function Footer() {
  const { tr, tl } = useApp();
  return (
    <footer className="grain pattern relative overflow-hidden bg-ink text-cream/70">
      <div className="pointer-events-none absolute inset-x-0 -bottom-10 text-center select-none font-latin text-[22vw] font-bold leading-none outline-word" dir="ltr">
        GUACCI
      </div>
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo light />
          <p className="mt-6 leading-relaxed">{tl(site.tagline)} — {tl(site.managed)} 👩🏻‍🍳</p>
          <div className="mt-6 flex gap-3">
            {[
              { href: site.instagram, icon: InstagramIcon, label: "Instagram" },
              { href: site.tiktok, icon: TikTokIcon, label: "TikTok" },
              { href: waLink("مرحبا"), icon: WhatsAppIcon, label: "WhatsApp" },
            ].map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-cream transition hover:border-gold hover:bg-gold hover:text-ink">
                <s.icon />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="mb-5 text-lg text-gold-light">{tr("المنيو", "Menu")}</h4>
          <ul className="space-y-3">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/menu?category=${c.id}`} className="transition hover:text-gold-light">{tl(c.name)}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-5 text-lg text-gold-light">{tr("روابط", "Links")}</h4>
          <ul className="space-y-3">
            <li><Link href="/#occasions" className="hover:text-gold-light">{tr("المناسبات", "Occasions")}</Link></li>
            <li><Link href="/#how" className="hover:text-gold-light">{tr("طريقة الطلب", "How to order")}</Link></li>
            <li><Link href="/#faq" className="hover:text-gold-light">{tr("الأسئلة الشائعة", "FAQ")}</Link></li>
            <li><Link href="/whatsapp-demo" className="hover:text-gold-light">{tr("مساعد واتساب الذكي", "Smart WhatsApp assistant")}</Link></li>
            <li><Link href="/dashboard" className="hover:text-gold-light">{tr("لوحة الطلبات", "Orders dashboard")}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-5 text-lg text-gold-light">{tr("تواصل معنا", "Contact")}</h4>
          <ul className="space-y-4">
            <li className="flex gap-3"><Phone className="h-5 w-5 shrink-0 text-gold" /><a href={`tel:+${site.whatsapp}`} dir="ltr">{site.phoneDisplay}</a></li>
            <li className="flex gap-3"><Truck className="h-5 w-5 shrink-0 text-gold" />{tr("التوصيل لمدينة أبوظبي فقط", "Delivery within Abu Dhabi city only")}</li>
            <li className="flex gap-3"><Clock className="h-5 w-5 shrink-0 text-gold" />{tl(site.hours)}</li>
            <li className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-gold" />{tr("مطبخ منزلي مرخّص — أبوظبي", "Licensed home kitchen — Abu Dhabi")}</li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-6 text-sm md:flex-row">
          <span>© {new Date().getFullYear()} Guacci Buffet · {tl(site.vatNote)}</span>
          <span className="text-cream/40">{tr("صُمم وطُوّر بواسطة", "Designed & built by")} <a href="https://qaam.work" className="text-gold-light/80 hover:text-gold-light">QAM</a></span>
        </div>
      </div>
    </footer>
  );
}
