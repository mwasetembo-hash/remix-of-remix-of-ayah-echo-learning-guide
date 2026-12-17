import type { BookText, Version } from "./bible";
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("holy-bible-v1", 1);
    request.onupgradeneeded = () => { const db = request.result; db.createObjectStore("books"); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error("Offline storage is unavailable."));
  });
}
export async function storedBook(version: Version, number: number): Promise<BookText | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("books", "readonly"); const req = tx.objectStore("books").get(`${version}:${number}`);
    req.onsuccess = () => resolve((req.result as BookText | undefined) ?? null);
    req.onerror = () => reject(new Error("Saved scripture could not be opened."));
    tx.oncomplete = () => db.close();
  });
}
export async function saveBook(book: BookText) {
  const db = await openDatabase();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("books", "readwrite");tx.objectStore("books").put(book, `${book.version}:${book.number}`);
    tx.oncomplete = () => { db.close(); resolve(); };tx.onerror = () => { db.close(); reject(new Error("Not enough storage to save scripture.")); };
  });
}
export async function loadBook(version: Version, number: number): Promise<BookText> {
  try { const cached = await storedBook(version, number); if (cached) return cached; } catch { /* Online reading remains available. */ }
  const response = await fetch(`/bible/${version}/${String(number).padStart(2,"0")}.json`);
  if (!response.ok) throw new Error("This book could not be loaded. Connect to the internet or download the translation first.");
  const data = await response.json() as BookText;
  if (data.number !== number || data.version !== version) throw new Error("Scripture data did not match the requested book.");
  try { await saveBook(data); } catch { /* Continue reading without cache. */ }
  return data;
}
export async function downloadTranslation(version: Version, onProgress: (count: number) => void) {
  for (let number = 1; number <= 66; number++) { const book = await loadBook(version, number); await saveBook(book); onProgress(number); }
}
