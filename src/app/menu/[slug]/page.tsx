import { notFound } from "next/navigation";
import { getItem, menu } from "@/lib/menu";
import { ItemView } from "./ItemView";

export function generateStaticParams() {
  return menu.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getItem(slug);
  return { title: item ? `${item.name.ar} | ${item.name.en} — Guacci` : "Guacci" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getItem(slug)) notFound();
  return <ItemView slug={slug} />;
}
