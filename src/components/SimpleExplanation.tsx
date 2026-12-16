import { useServerFn } from "@tanstack/react-start";
import { Baby, GraduationCap, Lightbulb, LoaderCircle, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { QuranVerse, Surah } from "@/data/quran";
import { askStudyCompanion } from "@/lib/quran-ai.functions";

interface SimpleExplanationProps {
  surah: Surah;
  verse: QuranVerse;
  open: boolean;
}

const CHILD_FRIENDLY_QUESTION = `Explain this verse so a curious 10-year-old can understand it, while remaining useful to adults. Use warm, simple English without talking down to the reader. Use exactly three short labelled lines: "In simple words:", "What it teaches:", and "A thought to carry:". Keep the whole answer under 130 words. Do not add stories, historical claims, religious rulings, or details unsupported by the supplied verse. Use plain text only, without markdown formatting.`;
const ADULT_QUESTION = `Explain the supplied verse for an adult learner in clear, accessible English. Use exactly three short labelled lines: "Meaning:", "Reflection:", and "A thought to carry:". Keep the whole answer under 160 words. Distinguish reflection from established interpretation. Do not add historical claims, religious rulings, or details unsupported by the supplied verse. Use plain text only, without markdown formatting.`;
type Audience = "child" | "adult";

export function SimpleExplanation({ surah, verse, open }: SimpleExplanationProps) {
  const [audience, setAudience] = useState<Audience>("child");
  const [answers, setAnswers] = useState<Partial<Record<Audience, string>>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const explainFn = useServerFn(askStudyCompanion);
  const answer = answers[audience] ?? "";

  async function explain() {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const result = await explainFn({
        data: {
          surahNumber: surah.number,
          surahName: surah.name,
          verseNumber: verse.number,
          arabic: verse.arabic,
          english: verse.english,
          question: audience === "child" ? CHILD_FRIENDLY_QUESTION : ADULT_QUESTION,
          history: [],
        },
      });
      if (result.ok) setAnswers((current) => ({ ...current, [audience]: result.answer }));
      else setError(result.error);
    } catch {
      setError("The simple explanation is unavailable right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="simple-explanation" aria-live="polite">
      <div className="simple-explanation-heading">
        <Lightbulb size={17} aria-hidden="true" />
        <div><strong>Simple meaning</strong><span>Clear for children, helpful for everyone</span></div>
      </div>
      <div className="explanation-audience" role="group" aria-label="Explanation audience">
        <Button type="button" variant="outline" disabled={loading} aria-pressed={audience === "child"} onClick={() => { setAudience("child"); setError(""); }}><Baby size={16} />For a child</Button>
        <Button type="button" variant="outline" disabled={loading} aria-pressed={audience === "adult"} onClick={() => { setAudience("adult"); setError(""); }}><GraduationCap size={16} />For an adult learner</Button>
      </div>
      {loading ? (
        <p className="simple-loading"><LoaderCircle size={16} className="spin" /> Making this verse easier to understand…</p>
      ) : null}
      {answer ? <p className="simple-answer">{answer}</p> : null}
      {!answer && !loading && !error ? <Button variant="outline" type="button" onClick={() => void explain()}>{audience === "child" ? "Explain in simple words" : "Explain for an adult learner"}</Button> : null}
      {error ? (
        <div className="simple-error" role="alert">
          <p>{error}</p>
          <Button variant="outline" type="button" onClick={() => void explain()}><RotateCcw size={13} /> Try again</Button>
        </div>
      ) : null}
      <small>AI simplifies the supplied translation; it does not replace qualified teaching.</small>
    </div>
  );
}
