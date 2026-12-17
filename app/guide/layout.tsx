import type { Metadata } from "next";
import { SITE_URL } from "@/lib/supabase-server";

// A page.tsx kliens-komponens ("use client"), ezért nem exportálhat metaadatot —
// ide kerül az oldal saját title/description/canonical értéke. Enélkül a
// gyökér-layout alapértékeit örökölné (a főoldal címe és leírása).
export const metadata: Metadata = {
  title: "Vásárlási útmutató külföldi ingatlanhoz lépésről lépésre",
  description:
    "Külföldi ingatlanvásárlás lépésről lépésre: keresés, jogi átvilágítás, foglaló és szerződés, közjegyző, kataszteri bejegyzés, adók és mellékköltségek — országonkénti szabályokkal külföldi vevőknek.",
  alternates: { canonical: `${SITE_URL}/guide` },
  openGraph: { url: `${SITE_URL}/guide` }
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
