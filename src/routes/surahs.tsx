import { createFileRoute } from "@tanstack/react-router";
import { SurahLibrary } from "@/components/SurahLibrary";

export const Route = createFileRoute("/surahs")({
  head: () => ({ meta: [
    { title: "All 114 Surahs — The Holy Quran Library" },
    { name: "description", content: "Search all 114 Quran surahs by English or Arabic name, meaning, or number, and open every verse in Arabic and English." },
    { property: "og:title", content: "All 114 Surahs — The Holy Quran Library" },
    { property: "og:description", content: "Browse the complete Quran in traditional order with Arabic names, English meanings, and verse counts." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: SurahLibrary,
});