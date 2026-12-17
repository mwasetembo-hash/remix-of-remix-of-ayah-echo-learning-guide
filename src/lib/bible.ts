import index from "@/data/bible/index.json";
export type Version = "WEB" | "ASV";
export interface BibleVerse { verse: number; text: string; translationNote?: string; }
export interface BibleBook { number: number; code: string; name: string; testament: string; chapterCount: number; verseCounts: number[]; }
export interface BookText extends BibleBook { version: Version; chapters: BibleVerse[][]; }
export const books: BibleBook[] = index;
export const versions = { WEB: "World English Bible", ASV: "American Standard Version" };
export const TOTAL_CHAPTERS = 1189;
export function bookByNumber(number: number) { return books.find((b) => b.number === number) ?? books[0]; }
export function reference(book: number, chapter: number, verse?: number) { return `${bookByNumber(book)?.name ?? ""} ${chapter}${verse ? `:${verse}` : ""}`; }
export function nextChapter(book: number, chapter: number, direction: number) {
  const current = bookByNumber(book);
  if (!current) return { book: 1, chapter: 1 };
  const target = chapter + direction;
  if (target > current.chapterCount) return book < 66 ? { book: book + 1, chapter: 1 } : { book, chapter };
  if (target < 1) return book > 1 ? { book: book - 1, chapter: bookByNumber(book - 1)?.chapterCount ?? 1 } : { book, chapter };
  return { book, chapter: target };
}
export function parseReference(query: string) {
  const match = query.trim().match(/^(.+?)\s+(\d+)(?::(\d+)(?:-(\d+))?)?$/);
  if (!match) return null;
  const name = (match[1] ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const book = books.find((b) => [b.name.toLowerCase().replace(/[^a-z0-9]/g, ""),b.code.toLowerCase(),b.name === "Psalms" ? "psalm" : ""].includes(name));
  const chapter = Number(match[2]); const verse = match[3] ? Number(match[3]) : null;
  if (!book || chapter < 1 || chapter > book.chapterCount || (verse && (verse < 1 || verse > (book.verseCounts[chapter - 1] ?? 0)))) return null;
  return { book: book.number, chapter, verse };
}
export function dailyReading(day: number, totalDays = 365, startBook = 1, endBook = 66) {
  const all = books.filter((b) => b.number >= startBook && b.number <= endBook).flatMap((b) => Array.from({ length: b.chapterCount }, (_, i) => ({ book: b.number, chapter: i + 1 })));
  const start = Math.floor(((day - 1) / totalDays) * all.length);
  const end = Math.floor((day / totalDays) * all.length);
  return all.slice(start, end);
}
export function chapterKey(book: number, chapter: number) { return `${book}:${chapter}`; }
