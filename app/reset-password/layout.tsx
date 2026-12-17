import type { Metadata } from "next";

// Felhasználó-specifikus / privát felület: nem indexeljük (a robots.txt is
// tiltja). A noindex megakadályozza, hogy külső linkek miatt mégis bekerüljön.
export const metadata: Metadata = {
  title: "Jelszó visszaállítása",
  robots: { index: false, follow: false }
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
