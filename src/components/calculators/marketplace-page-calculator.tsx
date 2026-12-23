import { AmazonAcosCalculator } from "@/components/calculators/amazon-acos-calculator";
import { AmazonStorageCalculator } from "@/components/calculators/amazon-storage-calculator";
import {
  MarketplaceProfitCalculator,
  type MarketplaceProfitType,
} from "@/components/calculators/marketplace-profit-calculator";
import { MarketplaceComparisonCalculator } from "@/components/calculators/marketplace-comparison-calculator";
import { ShopifyMonthlyCalculator } from "@/components/calculators/shopify-monthly-calculator";
import type { MarketplaceCalculatorKind } from "@/config/marketplace-pages/types";

export function MarketplacePageCalculator({
  calculator,
  marketplace,
  phase,
  slug,
}: {
  calculator: MarketplaceCalculatorKind;
  marketplace: MarketplaceProfitType;
  phase?: string;
  slug: string;
}) {
  switch (calculator) {
    case "acos":
      return <AmazonAcosCalculator />;
    case "storage":
      return <AmazonStorageCalculator />;
    case "monthly":
      return <ShopifyMonthlyCalculator />;
    case "comparison":
      return <MarketplaceComparisonCalculator />;
    default:
      return <MarketplaceProfitCalculator marketplace={marketplace} phase={phase ?? slug} />;
  }
}
