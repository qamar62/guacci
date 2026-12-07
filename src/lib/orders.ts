// Demo order store (browser localStorage). In production these come from the
// database that the WhatsApp webhook and the website checkout both write to.

export type OrderStatus = "new" | "confirmed" | "preparing" | "out" | "delivered";
export type OrderSource = "whatsapp-bot" | "website" | "instagram";

export type Order = {
  id: string;
  createdAt: number;
  customer: string;
  phone: string;
  area: string;
  eventDate: string; // yyyy-mm-dd
  slot: string;
  guests: number;
  items: string;
  total: number;
  status: OrderStatus;
  source: OrderSource;
  occasion?: string;
  paid?: boolean;
};

export const statusMeta: Record<OrderStatus, { ar: string; en: string; color: string }> = {
  new: { ar: "جديد", en: "New", color: "bg-sky-100 text-sky-800" },
  confirmed: { ar: "مؤكد", en: "Confirmed", color: "bg-amber-100 text-amber-800" },
  preparing: { ar: "قيد التحضير", en: "Preparing", color: "bg-violet-100 text-violet-800" },
  out: { ar: "في الطريق", en: "Out for delivery", color: "bg-orange-100 text-orange-800" },
  delivered: { ar: "تم التوصيل", en: "Delivered", color: "bg-emerald-100 text-emerald-800" },
};

const KEY = "g_orders";

export function newOrderId() {
  return `GB-${Math.floor(1000 + Math.random() * 9000)}`;
}

function dayOffset(d: number) {
  const x = new Date();
  x.setDate(x.getDate() + d);
  return x.toISOString().slice(0, 10);
}

// PLACEHOLDER demo data
export function seedOrders(): Order[] {
  const now = Date.now();
  const h = 3600_000;
  return [
    { id: "GB-1048", createdAt: now - 1.2 * h, customer: "أم سلطان", phone: "+971 50 *** 1182", area: "خليفة سيتي", eventDate: dayOffset(2), slot: "19:00", guests: 30, items: "البوفيه الإماراتي الملكي × 30", total: 2550, status: "new", source: "whatsapp-bot", occasion: "عزيمة", paid: false },
    { id: "GB-1047", createdAt: now - 3 * h, customer: "شركة الريم للاستشارات", phone: "+971 2 *** 4410", area: "الريم", eventDate: dayOffset(1), slot: "08:30", guests: 20, items: "بوكس الفطور × 20، محطة الكرك", total: 1200, status: "confirmed", source: "website", occasion: "اجتماع", paid: true },
    { id: "GB-1046", createdAt: now - 5 * h, customer: "مريم الظاهري", phone: "+971 55 *** 9034", area: "مدينة محمد بن زايد", eventDate: dayOffset(1), slot: "20:00", guests: 20, items: "صينية الأجبان الفاخرة، صينية ساندويتشات", total: 900, status: "preparing", source: "instagram", occasion: "عيد ميلاد", paid: true },
    { id: "GB-1045", createdAt: now - 8 * h, customer: "خالد المنصوري", phone: "+971 50 *** 7721", area: "السعديات", eventDate: dayOffset(0), slot: "18:30", guests: 50, items: "بوفيه المشاوي × 50، ركن القهوة", total: 4867, status: "out", source: "whatsapp-bot", occasion: "ملكة", paid: true },
    { id: "GB-1044", createdAt: now - 26 * h, customer: "نورة الكعبي", phone: "+971 56 *** 3390", area: "شخبوط", eventDate: dayOffset(-1), slot: "13:00", guests: 25, items: "بوفيه العزايم × 25", total: 1625, status: "delivered", source: "whatsapp-bot", occasion: "غداء عائلي", paid: true },
    { id: "GB-1043", createdAt: now - 30 * h, customer: "حمدان الشامسي", phone: "+971 50 *** 6642", area: "ياس", eventDate: dayOffset(-1), slot: "21:00", guests: 40, items: "بوفيه الحفلات × 40، محطة الحلويات", total: 3200, status: "delivered", source: "website", occasion: "تخرج", paid: true },
    { id: "GB-1042", createdAt: now - 50 * h, customer: "عائشة الحمادي", phone: "+971 52 *** 1209", area: "الراحة", eventDate: dayOffset(-2), slot: "09:00", guests: 15, items: "بوفيه الفطور الإماراتي × 15", total: 675, status: "delivered", source: "whatsapp-bot", occasion: "صباحية", paid: true },
  ];
}

export function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Order[];
  } catch {
    /* ignore */
  }
  const s = seedOrders();
  saveOrders(s);
  return s;
}

export function saveOrders(o: Order[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(o));
    window.dispatchEvent(new Event("g_orders"));
  } catch {
    /* ignore */
  }
}

export function addOrder(o: Order) {
  const all = loadOrders();
  saveOrders([o, ...all.filter((x) => x.id !== o.id)]);
}
