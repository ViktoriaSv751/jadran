import { createClient } from "@supabase/supabase-js";

/**
 * Szerver-oldali Supabase kliens (nincs session, csak publikus olvasás).
 * A SSR metaadatokhoz (generateMetadata) és a sitemaphoz használjuk.
 * Null, ha nincsenek env változók.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseServer =
  url && anon
    ? createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } })
    : null;

/**
 * Kanonikus (élő) domain. Ha a NEXT_PUBLIC_SITE_URL hiányzik a build-környezetből,
 * NE "localhost" kerüljön a canonical / sitemap / hreflang címekbe (az a Google
 * szemében minden oldalt egy elérhetetlen kanonikusra mutatna), hanem az éles domain.
 * Helyi fejlesztésnél (NODE_ENV=development) marad a localhost.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://proopify.app")
).replace(/\/$/, "");
