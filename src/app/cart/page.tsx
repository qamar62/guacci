"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, LayoutDashboard, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { deliveryAreas, formatPrice, site, waLink } from "@/lib/site";
import { menu } from "@/lib/menu";
import { addOrder, newOrderId } from "@/lib/orders";
import { Img } from "@/components/Img";
import { FreeDeliveryBar } from "@/components/CartDrawer";
import { PackageCard } from "@/components/PackageCard";
import { WhatsAppIcon } from "@/components/Icons";

const slots = ["08:00", "10:00", "12:00", "13:00", "16:00", "18:00", "19:00", "20:00", "21:00"];

function minDate() {
  const d = new Date(Date.now() + site.noticeHours * 3600_000);
  return d.toISOString().slice(0, 10);
}

export default function CartPage() {
  const { lines, setQty, remove, subtotal, discount, delivery, total, coupon, applyCoupon, clear, tr, tl, lang, showToast } = useApp();
  const [code, setCode] = useState("");
  const [codeErr, setCodeErr] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", area: deliveryAreas[0].ar, date: minDate(), slot: "19:00", occasion: "", notes: "" });
  const [done, setDone] = useState<{ id: string; url: string } | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });
  const belowMin = subtotal > 0 && subtotal < site.minOrder;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (belowMin) return;
    const id = newOrderId();
    const area = deliveryAreas.find((a) => a.ar === form.area)!;
    const itemsTxt = lines.map((l) => `• ${tl(l.item.name)} (${tl(l.variant.label)}) × ${l.qty} = ${formatPrice(l.total, lang)}`).join("\n");
    const msg = tr(
      `🧾 طلب جديد من الموقع #${id}\n\n${itemsTxt}\n\nالمجموع: ${formatPrice(subtotal, "ar")}${discount ? `\nالخصم (${coupon}): -${formatPrice(discount, "ar")}` : ""}\nالتوصيل: ${delivery ? formatPrice(delivery, "ar") : "مجاني"}\nالإجمالي: ${formatPrice(total, "ar")}\n\n👤 ${form.name}\n📞 ${form.phone}\n📍 ${area.ar}\n📅 ${form.date} — ${form.slot}${form.occasion ? `\n🎉 ${form.occasion}` : ""}${form.notes ? `\n📝 ${form.notes}` : ""}`,
      `🧾 New website order #${id}\n\n${itemsTxt}\n\nSubtotal: ${formatPrice(subtotal, "en")}${discount ? `\nDiscount (${coupon}): -${formatPrice(discount, "en")}` : ""}\nDelivery: ${delivery ? formatPrice(delivery, "en") : "Free"}\nTotal: ${formatPrice(total, "en")}\n\n👤 ${form.name}\n📞 ${form.phone}\n📍 ${area.en}\n📅 ${form.date} — ${form.slot}${form.occasion ? `\n🎉 ${form.occasion}` : ""}${form.notes ? `\n📝 ${form.notes}` : ""}`,
    );
    addOrder({
      id,
      createdAt: Date.now(),
      customer: form.name,
      phone: form.phone,
      area: area.ar,
      eventDate: form.date,
      slot: form.slot,
      guests: Math.max(...lines.map((l) => l.variant.guests)),
      items: lines.map((l) => `${l.item.name.ar} × ${l.qty}`).join("، "),
      total,
      status: "new",
      source: "website",
      occasion: form.occasion || undefined,
      paid: false,
    });
    const url = waLink(msg);
    window.open(url, "_blank");
    setDone({ id, url });
    clear();
    showToast(tr("تم إرسال طلبك ✅", "Order sent ✅"));
  };

  const input = "h-12 w-full rounded-xl border border-ink/10 bg-white px-4 outline-none transition focus:border-gold";

  return (
    <>
      <div className="h-20 bg-ink" />
      <section className="min-h-[70vh] bg-cream/60 py-14">
        <div className="mx-auto max-w-7xl px-5">
          <h1 className="text-4xl font-bold md:text-5xl">{tr("سلة الطلب", "Your order")}</h1>

          <AnimatePresence mode="wait">
            {done ? (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto mt-12 max-w-xl rounded-3xl bg-white p-10 text-center shadow-xl">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}>
                  <CheckCircle2 className="mx-auto h-20 w-20 text-wa" />
                </motion.div>
                <h2 className="mt-6 text-3xl font-bold">{tr("تم استلام طلبك!", "Order received!")}</h2>
                <p className="mt-3 text-lg">{tr("رقم الطلب", "Order number")}: <b className="font-latin text-ink">{done.id}</b></p>
                <p className="mt-2">{tr("أرسلنا تفاصيل الطلب على الواتساب، وسيصلك التأكيد ورابط الدفع خلال دقائق.", "Your order details were sent on WhatsApp — confirmation and a payment link will follow in minutes.")}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <a href={done.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-wa px-6 py-3 font-bold text-white"><WhatsAppIcon /> {tr("فتح الواتساب", "Open WhatsApp")}</a>
                  <Link href="/dashboard" className="flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-bold text-gold-light"><LayoutDashboard className="h-5 w-5" /> {tr("شاهد الطلب في لوحة التحكم", "See it in the dashboard")}</Link>
                </div>
              </motion.div>
            ) : lines.length === 0 ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-16 text-center">
                <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-white"><ShoppingBag className="h-12 w-12 text-gold" /></div>
                <p className="mt-6 text-2xl font-bold text-ink">{tr("سلتك فارغة", "Your cart is empty")}</p>
                <Link href="/menu" className="mt-6 inline-block rounded-full bg-ink px-8 py-4 font-bold text-gold-light">{tr("تصفح المنيو", "Browse the menu")}</Link>
                <div className="mt-20 grid gap-6 text-start sm:grid-cols-2 lg:grid-cols-4">
                  {menu.filter((m) => m.bestseller).slice(0, 4).map((m, i) => <PackageCard key={m.slug} item={m} index={i} />)}
                </div>
              </motion.div>
            ) : (
              <motion.form key="cart" onSubmit={submit} className="mt-10 grid gap-8 lg:grid-cols-[1fr_400px]">
                <div className="space-y-6">
                  <div className="space-y-3 rounded-3xl bg-white p-6">
                    <FreeDeliveryBar />
                    <AnimatePresence initial={false}>
                      {lines.map((l) => (
                        <motion.div key={l.key} layout exit={{ opacity: 0, x: 80, height: 0, marginTop: 0 }} className="flex items-center gap-4 border-b border-ink/5 py-4 last:border-0">
                          <Img src={l.item.image} alt={tl(l.item.name)} w={300} className="h-24 w-24 shrink-0 rounded-2xl" />
                          <div className="flex-1">
                            <Link href={`/menu/${l.item.slug}`} className="text-lg font-bold text-ink hover:text-gold-dark">{tl(l.item.name)}</Link>
                            <p className="text-sm">{tl(l.variant.label)} · {formatPrice(l.variant.price, lang)}</p>
                            <div className="mt-2 flex items-center gap-1 rounded-full bg-cream p-1 w-fit">
                              <button type="button" onClick={() => setQty(l.key, l.qty - 1)} className="flex h-8 w-8 items-center justify-center rounded-full bg-white" aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
                              <span className="w-7 text-center font-bold">{l.qty}</span>
                              <button type="button" onClick={() => setQty(l.key, l.qty + 1)} className="flex h-8 w-8 items-center justify-center rounded-full bg-white" aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-3">
                            <span className="whitespace-nowrap text-lg font-bold text-ink">{formatPrice(l.total, lang)}</span>
                            <button type="button" onClick={() => remove(l.key)} className="text-body/50 hover:text-red-600" aria-label="Remove"><Trash2 className="h-5 w-5" /></button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  <div className="rounded-3xl bg-white p-6">
                    <h2 className="text-2xl font-bold">{tr("تفاصيل التوصيل", "Delivery details")}</h2>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      <label className="space-y-1.5"><span className="text-sm font-semibold text-ink">{tr("الاسم", "Name")}</span><input required value={form.name} onChange={set("name")} className={input} placeholder={tr("مثال: أم سلطان", "e.g. Sara")} /></label>
                      <label className="space-y-1.5"><span className="text-sm font-semibold text-ink">{tr("رقم الجوال", "Mobile")}</span><input required type="tel" dir="ltr" value={form.phone} onChange={set("phone")} className={`${input} text-start`} placeholder="+971 5x xxx xxxx" /></label>
                      <label className="space-y-1.5"><span className="text-sm font-semibold text-ink">{tr("المنطقة (أبوظبي)", "Area (Abu Dhabi)")}</span>
                        <select value={form.area} onChange={set("area")} className={input}>{deliveryAreas.map((a) => <option key={a.ar} value={a.ar}>{tl(a)}</option>)}</select>
                      </label>
                      <label className="space-y-1.5"><span className="text-sm font-semibold text-ink">{tr("المناسبة", "Occasion")}</span><input value={form.occasion} onChange={set("occasion")} className={input} placeholder={tr("عزيمة، ملكة، عيد ميلاد…", "Gathering, birthday…")} /></label>
                      <label className="space-y-1.5"><span className="text-sm font-semibold text-ink">{tr("التاريخ", "Date")}</span><input required type="date" min={minDate()} value={form.date} onChange={set("date")} className={input} /></label>
                      <label className="space-y-1.5"><span className="text-sm font-semibold text-ink">{tr("وقت التقديم", "Serving time")}</span>
                        <select value={form.slot} onChange={set("slot")} className={input}>{slots.map((s) => <option key={s}>{s}</option>)}</select>
                      </label>
                      <label className="space-y-1.5 sm:col-span-2"><span className="text-sm font-semibold text-ink">{tr("ملاحظات", "Notes")}</span><textarea value={form.notes} onChange={set("notes")} rows={3} className={`${input} h-auto py-3`} placeholder={tr("حساسية، ألوان التنسيق، موقع البيت…", "Allergies, styling colours, location pin…")} /></label>
                    </div>
                  </div>
                </div>

                <aside className="lg:sticky lg:top-28 lg:self-start">
                  <div className="rounded-3xl bg-ink p-7 text-cream">
                    <h2 className="text-2xl font-bold text-cream">{tr("ملخص الطلب", "Order summary")}</h2>
                    <div className="mt-6 flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-gold" />
                        <input value={code} onChange={(e) => { setCode(e.target.value); setCodeErr(false); }} placeholder={tr("كود الخصم", "Promo code")} className={`h-12 w-full rounded-xl bg-white/10 ps-9 pe-3 text-cream outline-none placeholder:text-cream/40 ${codeErr ? "ring-2 ring-red-400" : ""}`} />
                      </div>
                      <button type="button" onClick={() => { if (applyCoupon(code)) showToast(tr("تم تطبيق الخصم 🎉", "Discount applied 🎉")); else setCodeErr(true); }} className="rounded-xl bg-gold px-4 font-bold text-ink">{tr("تطبيق", "Apply")}</button>
                    </div>
                    <p className="mt-2 text-xs text-cream/50">{tr(`جرّب ${site.coupon.code} لخصم أول طلب`, `Try ${site.coupon.code} for your first order`)}</p>
                    <dl className="mt-6 space-y-3 text-cream/80">
                      <div className="flex justify-between"><dt>{tr("المجموع", "Subtotal")}</dt><dd>{formatPrice(subtotal, lang)}</dd></div>
                      {discount > 0 && <div className="flex justify-between text-gold-light"><dt>{tr("الخصم", "Discount")} ({coupon})</dt><dd>-{formatPrice(discount, lang)}</dd></div>}
                      <div className="flex justify-between"><dt>{tr("التوصيل والتركيب", "Delivery & setup")}</dt><dd>{delivery ? formatPrice(delivery, lang) : tr("مجاني", "Free")}</dd></div>
                      <div className="flex justify-between border-t border-white/10 pt-4 text-xl font-bold text-cream"><dt>{tr("الإجمالي", "Total")}</dt><dd className="text-gold-light">{formatPrice(total, lang)}</dd></div>
                    </dl>
                    {belowMin && <p className="mt-4 rounded-xl bg-red-500/15 p-3 text-sm text-red-200">{tr(`الحد الأدنى للطلب ${formatPrice(site.minOrder, "ar")}`, `Minimum order is ${formatPrice(site.minOrder, "en")}`)}</p>}
                    <button disabled={belowMin} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-wa py-4 text-lg font-bold text-white transition hover:brightness-110 disabled:opacity-40">
                      <WhatsAppIcon /> {tr("أرسل الطلب عبر واتساب", "Send order on WhatsApp")}
                    </button>
                    <p className="mt-3 text-center text-xs text-cream/50">{tl(site.vatNote)}</p>
                  </div>
                </aside>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
