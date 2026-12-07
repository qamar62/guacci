// ─────────────────────────────────────────────────────────────
//  All business details live here. Edit this file first.
// ─────────────────────────────────────────────────────────────

export type Lang = "ar" | "en";
export type L = { ar: string; en: string };

export const site = {
  name: { ar: "غواتشي", en: "Guacci" } as L,
  tagline: {
    ar: "أجمل وألذ البوفيهات المنزلية التي تتشرف بها أمام ضيوفك",
    en: "The most beautiful home-style buffets to honour your guests",
  } as L,
  managed: { ar: "بإدارة إماراتية", en: "Emirati-managed" } as L,
  city: { ar: "أبوظبي", en: "Abu Dhabi" } as L,
  whatsapp: "971503312171", // digits only, used for wa.me links
  phoneDisplay: "+971 50 331 2171",
  email: "orders@guacci.ae", // TODO: confirm with client
  instagram: "https://www.instagram.com/guacci_buffet/",
  tiktok: "https://www.tiktok.com/@guacci_buffet",
  threads: "https://www.threads.com/@guacci_buffet",
  hours: { ar: "يومياً ٩ صباحاً – ١١ مساءً", en: "Daily 9am – 11pm" } as L, // TODO: confirm
  currency: "AED",
  vatNote: { ar: "الأسعار شاملة ضريبة القيمة المضافة", en: "Prices include VAT" } as L,
  deliveryFee: 50,
  freeDeliveryOver: 1500,
  minOrder: 300,
  noticeHours: 24,
  coupon: { code: "GUACCI10", percent: 10 }, // TODO: confirm with client
  instagramFollowers: "38.5K",
};

export const deliveryAreas: { ar: string; en: string; keys: string[] }[] = [
  { ar: "جزيرة أبوظبي", en: "Abu Dhabi Island", keys: ["جزيرة", "island", "corniche", "كورنيش", "downtown", "الكورنيش"] },
  { ar: "خليفة سيتي", en: "Khalifa City", keys: ["خليفة", "khalifa"] },
  { ar: "مدينة محمد بن زايد", en: "Mohammed Bin Zayed City", keys: ["محمد بن زايد", "mbz", "mohammed bin zayed", "mohamed bin zayed"] },
  { ar: "شخبوط", en: "Shakhbout City", keys: ["شخبوط", "shakhbout"] },
  { ar: "الريم", en: "Al Reem Island", keys: ["الريم", "reem"] },
  { ar: "السعديات", en: "Saadiyat", keys: ["السعديات", "سعديات", "saadiyat"] },
  { ar: "ياس", en: "Yas Island", keys: ["ياس", "yas"] },
  { ar: "الراحة", en: "Al Raha", keys: ["الراحة", "raha"] },
  { ar: "الشامخة", en: "Al Shamkha", keys: ["الشامخة", "shamkha"] },
  { ar: "الفلاح", en: "Al Falah", keys: ["الفلاح", "falah"] },
  { ar: "مدينة الرياض", en: "Riyadh City", keys: ["مدينة الرياض", "riyadh"] },
  { ar: "مصفح", en: "Musaffah", keys: ["مصفح", "musaffah", "mussafah"] },
  { ar: "البطين", en: "Al Bateen", keys: ["البطين", "bateen"] },
  { ar: "المشرف", en: "Al Mushrif", keys: ["المشرف", "mushrif"] },
  { ar: "الخالدية", en: "Al Khalidiyah", keys: ["الخالدية", "khalidiya", "khalidiyah"] },
  { ar: "بين الجسرين", en: "Between the Bridges", keys: ["بين الجسرين", "bain al jessrain", "between the bridges"] },
];

export const outOfAreaKeys = ["دبي", "dubai", "الشارقة", "sharjah", "العين", "al ain", "عجمان", "ajman", "رأس الخيمة", "ras al", "الفجيرة", "fujairah", "الرويس", "ruwais"];

const arDigits = "٠١٢٣٤٥٦٧٨٩";
export function toArDigits(s: string | number) {
  return String(s).replace(/\d/g, (d) => arDigits[Number(d)]);
}

export function formatPrice(n: number, lang: Lang = "ar") {
  const num = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(n));
  return lang === "ar" ? `${toArDigits(num)} د.إ` : `AED ${num}`;
}

export function num(n: number | string, lang: Lang) {
  return lang === "ar" ? toArDigits(n) : String(n);
}

export function img(id: string, w = 1200) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
}

export function waLink(text: string, phone = site.whatsapp) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function t(l: L, lang: Lang) {
  return l[lang];
}
