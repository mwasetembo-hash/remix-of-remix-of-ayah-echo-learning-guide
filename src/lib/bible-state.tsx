import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Version } from "./bible";
export interface Annotation { bookmark: boolean; highlight: boolean; note: string; }
export interface ReaderState { version: Version; book: number; chapter: number; theme: "light" | "dark" | "sepia"; fontSize: number; annotations: Record<string, Annotation>; completed: string[]; prayers: { id: string; text: string; date: string }[]; }
export const defaultReader: ReaderState = { version: "WEB", book: 43, chapter: 3, theme: "light", fontSize: 20, annotations: {}, completed: [], prayers: [] };
const StateContext = createContext<{ state: ReaderState; update: (change: Partial<ReaderState>) => void; annotate: (key: string, change: Partial<Annotation>) => void; ready: boolean }>({ state: defaultReader, update: () => {}, annotate: () => {}, ready: false });
export function BibleStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(defaultReader); const [ready, setReady] = useState(false);
  useEffect(() => { try { const raw = localStorage.getItem("holy-bible-reader"); if (raw) { const data = JSON.parse(raw) as Partial<ReaderState>; setState({ ...defaultReader, ...data }); } } catch { /* Fresh reader state */ } setReady(true); }, []);
  useEffect(() => { if (ready) { try { localStorage.setItem("holy-bible-reader", JSON.stringify(state)); } catch { /* Storage can be blocked */ } } }, [state,ready]);
  function update(change: Partial<ReaderState>) { setState((current) => ({ ...current, ...change })); }
  function annotate(key: string, change: Partial<Annotation>) { setState((current) => ({ ...current, annotations: { ...current.annotations, [key]: { bookmark: false, highlight: false, note: "", ...current.annotations[key], ...change } } })); }
  return <StateContext.Provider value={{ state, update, annotate, ready }}>{children}</StateContext.Provider>;
}
export function useBibleState() { return useContext(StateContext); }
