#!/usr/bin/env python3
"""Tutor Brain index: python3 build_index.py <pdf-root> <output-folder>
Subject folders -> <subject>/chunks-*.json.gz + index.json.gz + manifest.json
Sirf haq wali PDF (NCERT, apni notes, public domain, site ke apne solution).
Paid coaching PDF nahi. Roman Hindi aur Devanagari ek roop mein khoj."""
import gzip,hashlib,json,os,re,subprocess,sys
from collections import defaultdict
CHUNK_CHARS=600; MIN_CHUNK=100; CHUNKS_PER_FILE=500
DEV={'अ':'a','आ':'aa','इ':'i','ई':'ee','उ':'u','ऊ':'oo','ऋ':'ri','ए':'e','ऐ':'ai','ओ':'o','औ':'au','क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ng','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'ny','ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'sh','ष':'sh','स':'s','ह':'h','ा':'aa','ि':'i','ी':'ee','ु':'u','ू':'oo','ृ':'ri','े':'e','ै':'ai','ो':'o','ौ':'au','ं':'n','ँ':'n','ः':'h','्':'','़':'','ॐ':'om'}
STOP=set("hai hain ka ki ke mein me par se aur ya ko ne bhi ye yah woh wo the a an is are of to in on for and or kya".split())
def dev_to_roman(s): return "".join(DEV.get(c,c) for c in s)
def norm_tokens(s):
 s=re.sub(r"[^a-z0-9 ]+"," ",dev_to_roman(str(s).lower())); out=[]
 for w in s.split():
  w=re.sub(r"(aa|ee|oo)",lambda m:m.group(1)[0],w).replace("ph","f").replace("v","w").replace("z","j")
  if w in STOP or len(w)<=2: continue
  if len(w)>3:
   w=w[0]+re.sub(r"[aeiou]","",w[1:]); w=re.sub(r"(.)\1+",r"\1",w)
  if len(w)>=2: out.append(w)
 return out
def pdf_text(p):
 try: return subprocess.run(["pdftotext","-layout",p,"-"],capture_output=True,timeout=180).stdout.decode("utf-8","replace")
 except Exception: return ""
def clean(t):
 t=re.sub(r"[ \t]+"," ",re.sub(r"-\n","",t))
 return "\n".join(l.strip() for l in t.split("\n") if len(l.strip())>2 and not re.fullmatch(r"[\d\s\.\-|/]+",l.strip()))
def make_chunks(text):
 buf=""
 for p in [x.strip() for x in re.split(r"\n{2,}|\n",text) if x.strip()]:
  if len(buf)+len(p)+1>CHUNK_CHARS and len(buf)>=MIN_CHUNK: yield buf; buf=p
  else: buf=(buf+" "+p).strip()
 if len(buf)>=MIN_CHUNK: yield buf
def write_gz(path,obj):
 with gzip.open(path,"wt",encoding="utf-8") as f: json.dump(obj,f,ensure_ascii=False,separators=(",",":"))
 return os.path.getsize(path)
def build_subject(src,dst):
 os.makedirs(dst,exist_ok=True); seen=set(); chunks=[]; skipped=[]; files=[]
 for root,_d,fns in os.walk(src):
  for fn in sorted(fns):
   if fn.lower().endswith((".pdf",".txt",".md")): files.append(os.path.join(root,fn))
 for path in files:
  text=clean(pdf_text(path) if path.lower().endswith(".pdf") else open(path,encoding="utf-8",errors="replace").read())
  if len(text)<MIN_CHUNK: skipped.append(os.path.basename(path)); continue
  source=os.path.splitext(os.path.basename(path))[0]
  for c in make_chunks(text):
   h=hashlib.md5(c.encode()).hexdigest()
   if h in seen: continue
   seen.add(h); chunks.append({"t":c,"s":source})
 index=defaultdict(list)
 for i,c in enumerate(chunks):
  tf=defaultdict(int)
  for t in norm_tokens(c["t"]): tf[t]+=1
  for t,n in tf.items(): index[t].append([i,n])
 limit=max(50,len(chunks)//5)
 index={t:v for t,v in index.items() if len(v)<=limit}
 total=0; nf=0
 for st in range(0,len(chunks),CHUNKS_PER_FILE):
  total+=write_gz(os.path.join(dst,f"chunks-{nf:03d}.json.gz"),chunks[st:st+CHUNKS_PER_FILE]); nf+=1
 total+=write_gz(os.path.join(dst,"index.json.gz"),{"n":len(chunks),"per":CHUNKS_PER_FILE,"idx":index})
 return {"files":len(files),"chunks":len(chunks),"chunk_files":nf,"skipped":skipped,"bytes":total}
def main(src,dst):
 os.makedirs(dst,exist_ok=True)
 subs=[d for d in sorted(os.listdir(src)) if os.path.isdir(os.path.join(src,d))] or ["."]
 man={}
 for sub in subs:
  name="general" if sub=="." else sub; print(f"[{name}] index ban raha hai...")
  man[name]=build_subject(os.path.join(src,sub),os.path.join(dst,name))
  i=man[name]; print(f"  {i['files']} files, {i['chunks']} tukde, {i['bytes']//1024} KB gzip, chhodi {len(i['skipped'])}")
 json.dump(man,open(os.path.join(dst,"manifest.json"),"w"),ensure_ascii=False,indent=1)
 print(f"Kul: {sum(v['chunks'] for v in man.values())} tukde, {sum(v['bytes'] for v in man.values())//1024} KB gzip")
if __name__=="__main__":
 if len(sys.argv)!=3: print(__doc__); sys.exit(1)
 main(sys.argv[1],sys.argv[2])
