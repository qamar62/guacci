import { AutomationMap, DemoHero, Simulator } from "./Simulator";

export const metadata = { title: "مساعد واتساب الذكي | Guacci WhatsApp Assistant" };

export default function Page() {
  return (
    <>
      <DemoHero />
      <Simulator />
      <AutomationMap />
    </>
  );
}
