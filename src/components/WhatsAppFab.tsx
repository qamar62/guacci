"use client";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { waLink } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";

export function WhatsAppFab() {
  const { tr } = useApp();
  const path = usePathname();
  if (path.startsWith("/whatsapp-demo") || path.startsWith("/dashboard")) return null;
  return (
    <motion.a
      href={waLink(tr("مرحبا غواتشي، أبي أستفسر عن البوفيهات", "Hi Guacci, I'd like to ask about your buffets"))}
      target="_blank"
      rel="noreferrer"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 1.2, type: "spring" }}
      className="group fixed bottom-6 end-6 z-40 flex items-center gap-2 rounded-full bg-wa p-4 text-white shadow-xl shadow-wa/30"
      aria-label="WhatsApp"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-wa opacity-30" />
      <WhatsAppIcon className="relative h-7 w-7" />
      <span className="relative hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-bold transition-all duration-500 group-hover:max-w-40 md:inline">
        {tr("تحدث معنا", "Chat with us")}
      </span>
    </motion.a>
  );
}
