import { FacetQuickGrid } from "@/components/home/facet-quick-grid";
import { HeroSection } from "@/components/home/hero-section";
import { SellSection } from "@/components/home/sell-section";
import { BuySection } from "@/components/home/buy-section";
import { TradeSection } from "@/components/home/trade-section";
import { SeekSection } from "@/components/home/seek-section";
import { ClosingSection } from "@/components/home/closing-section";

export default function HomePage() {
  return (
    <div className="bg-night text-bone">
      {/* Vollbreites 4-Spalten-Diagonal-Hero-Accordion über gesamte Viewport-Breite */}
      <FacetQuickGrid />

      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-8 space-y-6 sm:space-y-8">
        <HeroSection />
        <SellSection />
        <BuySection />
        <TradeSection />
        <SeekSection />
        <ClosingSection />
      </div>
    </div>
  );
}
