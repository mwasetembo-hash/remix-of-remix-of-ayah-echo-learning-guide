import { Link } from "@tanstack/react-router";
import { BookOpen, Compass, Headphones, Home, UserRound, Search, Cross } from "lucide-react";
import type { ReactNode } from "react";
import { useBibleState } from "@/lib/bible-state";
import { Button } from "@/components/ui/button";
export function BibleShell({ children }: { children: ReactNode }) {
  const { state } = useBibleState();
  return <div className={`bible-app theme-${state.theme}`}>
    <aside className="bible-sidebar"><Link to="/" className="bible-logo"><span><Cross size={24} /></span><div><strong>HOLY BIBLE</strong><small>COMPLETE SCRIPTURE</small></div></Link>
      <nav aria-label="Main navigation"><Link to="/"><Home size={20} />Home</Link><Link to="/bible"><BookOpen size={20} />Bible</Link><Link to="/discover"><Compass size={20} />Discover</Link><Link to="/audio"><Headphones size={20} />Audio</Link><Link to="/profile"><UserRound size={20} />Profile</Link></nav>
      <div className="sidebar-bottom"><Cross size={20} /><p>“Your word is a lamp to my feet, and a light for my path.”</p><small>PSALMS 119:105 · WEB</small><hr /><small>MWASE DIGITAL SOLUTIONS</small></div>
    </aside>
    <div className="bible-main"><header className="bible-topbar"><Link to="/" className="mobile-bible-logo"><Cross size={22} /><strong>HOLY BIBLE</strong></Link><span className="desktop-greeting">Complete Scripture — Read, Study &amp; Listen</span><div><Button asChild variant="ghost" size="icon"><Link to="/discover" aria-label="Search the Bible"><Search size={20} /></Link></Button><Button asChild variant="outline" size="icon"><Link to="/profile" aria-label="Your profile"><UserRound size={18} /></Link></Button></div></header>{children}<footer className="bible-footer">MWASE DIGITAL SOLUTIONS <span>·</span> Scripture: WEB &amp; ASV · <a href="/bible/SOURCES.md" target="_blank" rel="noreferrer">Sources &amp; permissions</a></footer></div>
    <nav className="bible-mobile-nav" aria-label="Mobile navigation"><Link to="/"><Home size={19} />Home</Link><Link to="/bible"><BookOpen size={19} />Bible</Link><Link to="/discover"><Compass size={19} />Discover</Link><Link to="/audio"><Headphones size={19} />Audio</Link><Link to="/profile"><UserRound size={19} />Profile</Link></nav>
  </div>;
}
