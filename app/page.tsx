import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";
import { SITE_URL } from "@/lib/supabase-server";

// A főoldal saját canonicalja (a gyökér-layout szándékosan nem ad meg ilyet,
// hogy az aloldalak ne örököljék a főoldalra mutató canonicalt).
export const metadata: Metadata = {
  alternates: { canonical: SITE_URL },
  openGraph: { url: SITE_URL }
};

export default function HomePage() {
  return <HomeClient />;
}
