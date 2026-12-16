import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, BookOpen, Search, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { searchSurahs } from "@/lib/surah-search";

export function SurahLibrary() {
  const [query, setQuery] = useState("");
  const surahs = searchSurahs(query);
  return <main className="surah-library">
    <header className="library-topbar">
      <Link to="/" className="library-brand"><BookOpen size={24} /><strong>THE HOLY QURAN</strong><span lang="ar" dir="rtl">القرآن الكريم</span></Link>
      <Button asChild variant="outline"><Link to="/" hash="reader"><ArrowLeft size={16} />Back to reading</Link></Button>
    </header>
    <section className="library-content" aria-labelledby="library-title">
      <div className="library-heading"><div><span className="section-kicker">The complete Quran</span><h1 id="library-title">The 114 surahs</h1><p>القرآن الكريم <span>·</span> 6,236 Arabic–English verses</p></div><BookOpen className="library-heading-icon" size={56} aria-hidden="true" /></div>
      <label className="library-search"><Search size={20} aria-hidden="true" /><span className="sr-only">Search surahs</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, meaning, or number" />{query ? <Button variant="ghost" size="icon" type="button" aria-label="Clear library search" onClick={() => setQuery("")}><X size={18} /></Button> : null}</label>
      <p className="library-count" role="status">{surahs.length} {surahs.length === 1 ? "surah" : "surahs"}{query ? " found" : " in traditional order"}</p>
      <div className="library-grid">
        {surahs.map((surah) => <Link className="library-surah" key={surah.number} to="/" search={{ surah: surah.number }} hash="reader" aria-label={`Read ${surah.name}, surah ${surah.number}`}>
          <span className="library-number">{String(surah.number).padStart(2, "0")}</span>
          <div className="library-surah-copy"><h2>{surah.name}</h2><p>{surah.meaning}</p><small>{surah.verseCount} verses · {surah.revelation}</small></div>
          <span className="library-arabic" lang="ar" dir="rtl">{surah.arabicName}</span><ArrowUpRight className="library-arrow" size={16} aria-hidden="true" />
        </Link>)}
      </div>
      {!surahs.length ? <div className="library-empty"><Search size={28} /><h2>No surahs found</h2><p>Try another name, Arabic word, meaning, or surah number.</p><Button type="button" variant="outline" onClick={() => setQuery("")}>Show all 114 surahs</Button></div> : null}
    </section>
  </main>;
}