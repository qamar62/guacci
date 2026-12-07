import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center bg-ink px-5 pt-20 text-center">
      <p className="font-latin text-8xl font-bold text-gold">404</p>
      <h1 className="mt-4 text-3xl font-bold text-cream">الصفحة غير موجودة</h1>
      <Link href="/" className="mt-8 rounded-full bg-gold px-8 py-3 font-bold text-ink">العودة للرئيسية</Link>
    </section>
  );
}
