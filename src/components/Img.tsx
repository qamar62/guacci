"use client";
import { useEffect, useRef, useState } from "react";
import { img } from "@/lib/site";
import { LogoMark } from "./Logo";

/** Unsplash ID or /public path, with a branded fallback if the photo fails to load. */
export function Img({ src, alt, w = 1200, className = "", priority = false }: { src: string; alt: string; w?: number; className?: string; priority?: boolean }) {
  const [err, setErr] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  const url = src.startsWith("/") || src.startsWith("http") ? src : img(src, w);
  useEffect(() => {
    setErr(false);
    const el = ref.current;
    // the error may have fired before hydration
    if (el && el.complete && el.naturalWidth === 0) setErr(true);
  }, [url]);
  if (err)
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-ink-2 via-ink to-gold-dark/60 text-gold ${className}`} role="img" aria-label={alt}>
        <LogoMark className="h-1/4 w-1/4 max-h-20 max-w-20 opacity-70" />
      </div>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={url} alt={alt} loading={priority ? "eager" : "lazy"} onError={() => setErr(true)} className={`object-cover ${className}`} />
  );
}
