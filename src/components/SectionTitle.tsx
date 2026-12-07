import { Reveal } from "./Reveal";

export function Kicker({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-3 text-sm font-semibold tracking-wide ${light ? "text-gold-light" : "text-gold-dark"}`}>
      <span className="h-px w-8 bg-gold" />
      {children}
    </span>
  );
}

export function SectionTitle({ kicker, title, text, light = false, center = false }: { kicker: string; title: React.ReactNode; text?: string; light?: boolean; center?: boolean }) {
  return (
    <Reveal className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <Kicker light={light}>{kicker}</Kicker>
      <h2 className={`mt-4 text-4xl font-bold leading-[1.25] md:text-5xl ${light ? "text-cream" : "text-ink"}`}>{title}</h2>
      {text && <p className={`mt-5 text-lg leading-relaxed ${light ? "text-cream/70" : "text-body"}`}>{text}</p>}
    </Reveal>
  );
}
