import { quranIndex } from "@/data/quran";

function normalize(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, "").replace(/[أإآ]/g, "ا").replace(/[^\p{L}\p{N}]/gu, "");
}

export function searchSurahs(query: string) {
  const term = normalize(query.trim());
  if (!term) return quranIndex;
  return quranIndex.filter((surah) => [surah.name, surah.arabicName, surah.meaning, String(surah.number)].some((value) => normalize(value).includes(term)));
}