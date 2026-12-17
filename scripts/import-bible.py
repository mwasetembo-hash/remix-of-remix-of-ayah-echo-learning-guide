"""Import unmodified WEB scripture from official USFX and ASV from Scrollmapper JSON.
Usage: python3 scripts/import-bible.py /tmp/web-source /tmp/ASV.json
"""
import json, sys, re, xml.etree.ElementTree as ET, hashlib
from pathlib import Path
root=Path(sys.argv[1]); asv=json.load(open(sys.argv[2])); out=Path('public/bible'); out.mkdir(parents=True,exist_ok=True)
web=ET.parse(root/'engwebp_usfx.xml').getroot()
all_names=ET.parse(root/'BookNames.xml').getroot().findall('book')
names=all_names[:39]+all_names[-27:]
assert len(names)==66
index=[]; datasets={"WEB":[],"ASV":[]}
for i,name in enumerate(names,1):
 code=name.attrib['code']; title=name.attrib['short']; node=web.find(f"book[@id='{code}']")
 assert node is not None
 chapters=[]; current_chapter=0; current_verse=None; fragments=[]; notes=[]
 def add(text):
  if current_verse is not None and text:fragments.append(text)
 def flush():
  global current_verse, fragments, notes
  if current_verse is not None:
   text=re.sub(r'\s+',' ',''.join(fragments)).strip()
   assert text or notes,(code,current_chapter,current_verse)
   record={'verse':current_verse,'text':text}
   if not text: record['translationNote']=' '.join(notes)
   chapters[current_chapter-1].append(record)
   current_verse=None; fragments=[];notes=[]
 def walk(el):
  global current_chapter,current_verse,fragments,notes
  if el.tag=='f':
   if current_verse is not None:notes.extend(re.sub(r'\s+',' ',''.join(ft.itertext())).strip() for ft in el.findall('ft'))
   return
  if el.tag in ['f','x','s','r','d','toc','h','id','ide','ip','imt','is']: return
  if el.tag=='c':
   flush();current_chapter=int(el.attrib['id']);assert current_chapter==len(chapters)+1;chapters.append([])
  elif el.tag=='v':
   flush();current_verse=int(el.attrib['id']);fragments=[]
  elif el.tag=='ve':flush()
  else:
   add(el.text)
   for child in el:
    walk(child);add(child.tail)
 walk(node);flush()
 av=[c['verses'] for c in asv['books'][i-1]['chapters']]
 assert len(chapters)==len(av),(code,len(chapters),len(av))
 for ch,vs in enumerate(chapters,1):
  assert [v['verse'] for v in vs]==list(range(1,len(vs)+1)),(code,ch)
 for ch,vs in enumerate(av,1):
  assert [v['verse'] for v in vs]==list(range(1,len(vs)+1)),(code,ch)
 item={'number':i,'code':code,'name':title,'testament':'Old Testament' if i<=39 else 'New Testament','chapterCount':len(chapters),'verseCounts':[len(c) for c in chapters]}
 index.append(item)
 for version,cs in [('WEB',chapters),('ASV',av)]:
  book={**item,'version':version,'chapters':cs};datasets[version].append(book)
  p=out/version/f'{i:02}.json';p.parent.mkdir(exist_ok=True);p.write_text(json.dumps(book,ensure_ascii=False,separators=(',',':')))
print('Books',len(index),'Chapters',sum(b['chapterCount'] for b in index))
for v,bs in datasets.items():print(v,'Verses',sum(len(c) for b in bs for c in b['chapters']))
Path('src/data/bible/index.json').write_text(json.dumps(index,indent=2))
Path('src/data/bible/verification.json').write_text(json.dumps({v:{'books':66,'chapters':sum(len(b['chapters']) for b in bs),'verses':sum(len(c) for b in bs for c in b['chapters']),'sha256':hashlib.sha256(json.dumps(bs,ensure_ascii=False).encode()).hexdigest()} for v,bs in datasets.items()},indent=2))
# Complete seeded corpus, publicly readable but not user-writable.
sql='''CREATE TABLE public.bible_books (version text NOT NULL, book_number integer NOT NULL CHECK(book_number BETWEEN 1 AND 66), name text NOT NULL, chapters jsonb NOT NULL, PRIMARY KEY(version, book_number));
GRANT SELECT ON public.bible_books TO anon, authenticated;
GRANT ALL ON public.bible_books TO service_role;
ALTER TABLE public.bible_books ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone may read scripture" ON public.bible_books FOR SELECT TO anon, authenticated USING (true);
CREATE TABLE public.bible_annotations (user_id uuid NOT NULL, reference text NOT NULL, bookmarked boolean NOT NULL DEFAULT false, highlight text NOT NULL DEFAULT '', note text NOT NULL DEFAULT '', PRIMARY KEY(user_id,reference));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.bible_annotations TO authenticated;
GRANT ALL ON public.bible_annotations TO service_role;
ALTER TABLE public.bible_annotations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Readers own annotations" ON public.bible_annotations FOR ALL TO authenticated USING ((select auth.uid())=user_id) WITH CHECK ((select auth.uid())=user_id);
'''
for v,bs in datasets.items():
 for b in bs:
  chapters=json.dumps(b['chapters'],ensure_ascii=False,separators=(',',':')).replace("'","''")
  sql+=f"INSERT INTO public.bible_books (version,book_number,name,chapters) VALUES ('{v}',{b['number']},'{b['name'].replace(chr(39),chr(39)*2)}','{chapters}'::jsonb);\n"
Path('.lovable/bible-seed.sql').write_text(sql)
