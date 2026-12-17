import type { MetadataRoute } from "next";
import { supabaseServer, SITE_URL } from "@/lib/supabase-server";
import { COUNTRY_CODES, COUNTRY_BY_CODE, citySlug, isCountryCode } from "@/lib/geo";
import { ARTICLES } from "@/lib/articles";
import { getPublishedPosts } from "@/lib/blog";
import { BLOG_POSTS } from "@/lib/blog/posts";
import { TYPE_FACETS, typeFacetSlug, INTENT_SLUG } from "@/lib/facets";

// Óránként újragenerálódik (ISR). Korábban a build pillanatában egyszer
// rögzült, így az új hirdetések a következő deployig kimaradtak belőle.
export const revalidate = 3600;

/** Dinamikus sitemap: statikus oldalak + ország-landingek + minden aktív hirdetés. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Csak PUBLIKUS oldalak (a /favorites felhasználó-specifikus és a robots is
  // tiltja — ezért kimarad a sitemapből).
  // A /search szándékosan NINCS itt: a szerver-render csak egy betöltés-jelzőt
  // ad (a találatok kliensoldalon jönnek), így „Feltérképezve – jelenleg nincs
  // indexelve" lenne belőle. A kereshető, szűrt tartalmat a /l/… landingek adják.
  const staticRoutes = ["", "/market", "/guide", "/pricing", "/tudastar", "/blog", "/celpontok", "/kalkulatorok"].map((p) => ({
    url: `${SITE_URL}${p}`,
    changeFrequency: "daily" as const,
    priority: p === "" ? 1 : 0.7
  }));

  // Ország-landing oldalak (SEO).
  const countryRoutes = COUNTRY_CODES.map((c) => ({
    url: `${SITE_URL}/l/${c}`,
    changeFrequency: "daily" as const,
    priority: 0.8
  }));

  // Tudástár-cikkek. Ezek a leginkább „linkelhető" oldalaink — az információs
  // keresésekre (állampolgárság, Golden Visa, mellékköltségek) ezek rangsorolnak,
  // ezért kapnak magas prioritást.
  const articleRoutes = ARTICLES.map((a) => ({
    url: `${SITE_URL}/tudastar/${a.slug}`,
    lastModified: new Date(a.updated),
    changeFrequency: "monthly" as const,
    priority: a.category === "country" ? 0.8 : 0.9
  }));

  // Kód-alapú, többnyelvű SEO-blogcikkek (lib/blog/posts.ts). Ezek korábban
  // KIMARADTAK a sitemapből (csak a DB-s cikkek voltak benne), pedig ezek a
  // legnagyobb keresési potenciálú oldalak.
  const codeBlogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: new Date(p.date),
    changeFrequency: "monthly" as const,
    priority: 0.8
  }));
  const codeSlugs = new Set(BLOG_POSTS.map((p) => p.slug));

  // CMS-ből publikált blogcikkek (a tulajdonos által írt tartalom). Ha egy DB-s
  // cikk slugja egyezik egy kód-alapúval, a kód-alapú nyer (a /blog/[slug] is így
  // dönt) — ne kerüljön kétszer a sitemapbe.
  const posts = (await getPublishedPosts()).filter((p) => !codeSlugs.has(p.slug));
  const blogRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
    changeFrequency: "monthly" as const,
    priority: 0.7
  }));

  let listingRoutes: MetadataRoute.Sitemap = [];
  let cityRoutes: MetadataRoute.Sitemap = [];
  if (supabaseServer) {
    // Lapozva olvasunk: a Supabase/PostgREST alapból max. 1000 sort ad vissza
    // egy kérésre — enélkül 1000 hirdetés fölött a többi csendben kimaradna.
    const rows: { id: string; created_at: string | null; country: string; city: string; type: string }[] = [];
    const PAGE = 1000;
    for (let from = 0; from < 50000; from += PAGE) {
      const { data, error } = await supabaseServer
        .from("listings")
        .select("id, created_at, country, city, type")
        .eq("status", "active")
        .order("id", { ascending: true })
        .range(from, from + PAGE - 1);
      if (error || !data) break;
      rows.push(...data);
      if (data.length < PAGE) break;
    }

    listingRoutes = rows.map((l) => ({
      url: `${SITE_URL}/listing/${l.id}`,
      lastModified: l.created_at ? new Date(l.created_at) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.8
    }));

    // Facet-oldalak — CSAK a valós kínálatúak (a vékony, üres oldalak
    // `noindex`-esek és nem kerülnek a sitemapbe).
    const seen = new Set<string>();
    const add = (url: string, priority: number) => {
      if (seen.has(url)) return;
      seen.add(url);
      cityRoutes.push({ url, changeFrequency: "daily" as const, priority });
    };
    for (const l of rows) {
      const code = String(l.country);
      if (!isCountryCode(code)) continue;
      // Város-oldal (van hozzá hirdetés).
      if (l.city) add(`${SITE_URL}/l/${code}/${citySlug(String(l.city))}`, 0.75);
      // Típus-oldal (a facetelt típusokra, ahol van hirdetés).
      const t = String(l.type);
      if ((TYPE_FACETS as string[]).includes(t)) {
        add(`${SITE_URL}/l/${code}/${typeFacetSlug(t as (typeof TYPE_FACETS)[number])}`, 0.7);
      }
    }
    // Szándék-oldalak (Golden Visa) — minden programos országhoz, függetlenül
    // az aktuális kínálattól (önálló tartalmi értékük van).
    for (const code of COUNTRY_CODES) {
      if (COUNTRY_BY_CODE[code].goldenVisa) {
        add(`${SITE_URL}/l/${code}/${INTENT_SLUG}`, 0.85);
      }
    }
  }

  return [
    ...staticRoutes,
    ...countryRoutes,
    ...cityRoutes,
    ...articleRoutes,
    ...codeBlogRoutes,
    ...blogRoutes,
    ...listingRoutes
  ];
}
