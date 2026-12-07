import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Toast } from "@/components/Toast";
import { WhatsAppFab } from "@/components/WhatsAppFab";

export const metadata: Metadata = {
  title: "غواتشي بوفيه | Guacci Buffet — بوفيهات منزلية فاخرة في أبوظبي",
  description:
    "أجمل وألذ البوفيهات المنزلية التي تتشرف بها أمام ضيوفك، بإدارة إماراتية. بوفيهات، صواني أجبان، فطور، حلويات وضيافة مع التوصيل داخل مدينة أبوظبي.",
  keywords: ["بوفيه أبوظبي", "بوفيه منزلي", "كيترنج أبوظبي", "عزايم", "Abu Dhabi buffet catering", "Guacci"],
  openGraph: {
    title: "Guacci Buffet غواتشي",
    description: "بوفيهات منزلية فاخرة بإدارة إماراتية — التوصيل داخل أبوظبي",
    locale: "ar_AE",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#0c0b09" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body>
        <AppProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <Toast />
          <WhatsAppFab />
        </AppProvider>
      </body>
    </html>
  );
}
