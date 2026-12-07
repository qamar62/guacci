import { HeroSlider } from "@/components/home/HeroSlider";
import { BestSellers, Categories, FAQ, Featured, FinalCTA, Gallery, HowItWorks, Marquee, Occasions, Stats, Testimonials, Welcome, WhatsAppTeaser, WhyUs } from "@/components/home/Sections";

export default function Home() {
  return (
    <>
      <HeroSlider />
      <Marquee />
      <Welcome />
      <Categories />
      <Featured />
      <Stats />
      <HowItWorks />
      <Occasions />
      <WhatsAppTeaser />
      <BestSellers />
      <WhyUs />
      <Testimonials />
      <Gallery />
      <FAQ />
      <FinalCTA />
    </>
  );
}
