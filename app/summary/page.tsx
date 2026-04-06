import { SummaryPage } from "@/components/summary-page";
import type { PricingCycle } from "@/lib/pricing";

type SummaryRouteProps = {
  searchParams?: Promise<{
    cycle?: string;
  }>;
};

export default async function SummaryRoute({ searchParams }: SummaryRouteProps) {
  const params = searchParams ? await searchParams : undefined;
  const initialCycle: PricingCycle = params?.cycle === "weekly" ? "weekly" : "monthly";

  return <SummaryPage initialCycle={initialCycle} />;
}
