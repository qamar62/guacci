"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getItem, type MenuItem, type Variant } from "@/lib/menu";
import { site, type Lang, type L } from "@/lib/site";

export type CartLine = { key: string; slug: string; variantId: string; qty: number };

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  tr: (ar: string, en: string) => string;
  tl: (l: L) => string;
  lines: (CartLine & { item: MenuItem; variant: Variant; total: number })[];
  add: (slug: string, variantId: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  coupon: string | null;
  applyCoupon: (code: string) => boolean;
  drawerOpen: boolean;
  setDrawerOpen: (o: boolean) => void;
  toast: string | null;
  showToast: (m: string) => void;
};

const AppCtx = createContext<Ctx | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage unavailable */
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");
  const [raw, setRaw] = useState<CartLine[]>([]);
  const [coupon, setCoupon] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLangState(load<Lang>("g_lang", "ar"));
    setRaw(load<CartLine[]>("g_cart", []));
    setCoupon(load<string | null>("g_coupon", null));
    setReady(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (ready) save("g_lang", lang);
  }, [lang, ready]);

  useEffect(() => {
    if (ready) save("g_cart", raw);
  }, [raw, ready]);
  useEffect(() => {
    if (ready) save("g_coupon", coupon);
  }, [coupon, ready]);

  const tr = useCallback((ar: string, en: string) => (lang === "ar" ? ar : en), [lang]);
  const tl = useCallback((l: L) => l[lang], [lang]);

  const showToast = useCallback((m: string) => {
    setToast(m);
    window.setTimeout(() => setToast((cur) => (cur === m ? null : cur)), 2600);
  }, []);

  const lines = useMemo(
    () =>
      raw
        .map((l) => {
          const item = getItem(l.slug);
          const variant = item?.variants.find((v) => v.id === l.variantId) ?? item?.variants[0];
          if (!item || !variant) return null;
          return { ...l, item, variant, total: variant.price * l.qty };
        })
        .filter(Boolean) as Ctx["lines"],
    [raw],
  );

  const add = useCallback((slug: string, variantId: string, qty = 1) => {
    const key = `${slug}__${variantId}`;
    setRaw((cur) => {
      const ex = cur.find((c) => c.key === key);
      if (ex) return cur.map((c) => (c.key === key ? { ...c, qty: c.qty + qty } : c));
      return [...cur, { key, slug, variantId, qty }];
    });
  }, []);
  const setQty = useCallback((key: string, qty: number) => {
    setRaw((cur) => (qty <= 0 ? cur.filter((c) => c.key !== key) : cur.map((c) => (c.key === key ? { ...c, qty } : c))));
  }, []);
  const remove = useCallback((key: string) => setRaw((cur) => cur.filter((c) => c.key !== key)), []);
  const clear = useCallback(() => setRaw([]), []);

  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const discount = coupon ? Math.round((subtotal * site.coupon.percent) / 100) : 0;
  const delivery = subtotal === 0 || subtotal >= site.freeDeliveryOver ? 0 : site.deliveryFee;
  const total = subtotal - discount + delivery;
  const count = lines.reduce((s, l) => s + l.qty, 0);

  const applyCoupon = useCallback((code: string) => {
    if (code.trim().toUpperCase() === site.coupon.code) {
      setCoupon(site.coupon.code);
      return true;
    }
    return false;
  }, []);

  const value: Ctx = {
    lang,
    setLang: setLangState,
    tr,
    tl,
    lines,
    add,
    setQty,
    remove,
    clear,
    count,
    subtotal,
    discount,
    delivery,
    total,
    coupon,
    applyCoupon,
    drawerOpen,
    setDrawerOpen,
    toast,
    showToast,
  };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp must be used inside AppProvider");
  return c;
}
