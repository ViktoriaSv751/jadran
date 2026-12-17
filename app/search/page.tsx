import type { Metadata } from "next";
import { Suspense } from "react";
import { SITE_URL } from "@/lib/supabase-server";
import SearchClient from "@/components/SearchClient";

// A szűrő-paraméteres változatok (?country=…&type=…) mind ide kanonizálnak, így
// nem keletkezik végtelen számú duplikált URL. Az indexelendő, szűrt
// találati oldalak a statikus /l/{ország}/{facet} landingek.
export const metadata: Metadata = {
  title: "Ingatlankeresés térképen — 12 ország",
  description:
    "Külföldi ingatlanok keresése térképen és listában: szűrés ország, város, típus, ár, alapterület és Golden Visa-jogosultság szerint Montenegrótól Dubajig.",
  alternates: { canonical: `${SITE_URL}/search` },
  openGraph: { url: `${SITE_URL}/search` }
};

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-400">…</div>}>
      <SearchClient />
    </Suspense>
  );
}
