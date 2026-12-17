import type { Metadata } from "next";
import MarketClient from "@/components/market/MarketClient";
import { SITE_URL } from "@/lib/supabase-server";

export const metadata: Metadata = {
  title: "Piactér — árak, trendek, hozamok",
  description:
    "Montenegrói ingatlanpiaci intelligencia: €/m² árak és trendek városonként, kínálat, becsült bérleti hozamok és árcsökkentés-követő.",
  alternates: { canonical: `${SITE_URL}/market` },
  openGraph: { url: `${SITE_URL}/market` }
};

export default function MarketPage() {
  return <MarketClient />;
}
