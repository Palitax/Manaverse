import { FacetQuickGrid } from "@/components/home/facet-quick-grid";
import { HeroSection } from "@/components/home/hero-section";
import { SellSection } from "@/components/home/sell-section";
import { BuySection } from "@/components/home/buy-section";
import { TradeSection } from "@/components/home/trade-section";
import { SeekSection } from "@/components/home/seek-section";
import { ClosingSection } from "@/components/home/closing-section";

export default function HomePage() {
  return (
    <div className="bg-[#16171B] text-bone [--mf-forge-btn-bg:#16171B]">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-8 space-y-6 sm:space-y-8">
        <FacetQuickGrid />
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
