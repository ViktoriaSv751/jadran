import type { Metadata } from "next";
import { SITE_URL } from "@/lib/supabase-server";

// A page.tsx kliens-komponens ("use client"), ezért nem exportálhat metaadatot —
// ide kerül az oldal saját title/description/canonical értéke. Enélkül a
// gyökér-layout alapértékeit örökölné (a főoldal címe és leírása).
export const metadata: Metadata = {
  title: "Árak: irodai csomagok és hirdetés-kiemelés",
  description:
    "Proopify árak ingatlanirodáknak és hirdetőknek: Start, Pro és Premium csomag 3 hónap ingyenes próbaidővel, kártya nélkül; hirdetés-kiemelés 7 napra 5 €, 30 napra 15 €.",
  alternates: { canonical: `${SITE_URL}/pricing` },
  openGraph: { url: `${SITE_URL}/pricing` }
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
