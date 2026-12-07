import { Suspense } from "react";
import { MenuView } from "./MenuView";

export const metadata = { title: "المنيو | Guacci Buffet" };

export default function MenuPage() {
  return (
    <Suspense>
      <MenuView />
    </Suspense>
  );
}
