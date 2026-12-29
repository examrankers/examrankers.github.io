# ExamRankers AI Tutor — Open Source

Ye tutor Amarjit ka banaya apna tutor system hai: site ke sawal+solution,
apne niyam aur apna knowledge bank. Koi dusra AI model nahi hai.
**Koi bhi ise sikha sakta hai** — nayi jaankari jodna aasan hai.

## Files
- `assets/tutor.js` — tutor ka dimag (samajh, jawab, seekhna, search/time/weather/news)
- `assets/tutor-kb.js` — knowledge bank (subject jaankari, formula, trick)
- `mobile/index.html` — mobile tutor (wahi niyam)
- `docs/tutor/` — ye kagaz: license, contribution niyam, template

## Tutor ko kaise sikhaayein
1. `assets/tutor-kb.js` kholo. Har entry is dhang ki hai:
   `["key1|key2|hindi key", "Hindi jawab", "English answer"],`
2. Nayi entry `docs/tutor/kb-template.json` dekh kar banao.
3. Jawab apne shabdon me likho: pehle seedha jawab, phir formula/trick,
   aam galti. Hindi aur English dono.
4. GitHub par Pull Request bhejo, ya issue me entry likh kar bhejo.

## Niyam (sabke liye)
- Sirf aam, pakke tathya. Kisi site ke paid sawal copy nahi.
- Badalne wali baat (date, vacancy, cutoff, padadhikari ka naam) KB me nahi —
  wo search se date+source ke saath aati hai.
- Pakka na ho to entry mat banao. Tutor invent nahi karta.
- Niji jaankari (naam, email, phone, pata) aur koi secret kabhi nahi.
- **Live badlaav jaanch ke baad hi lagega.** Galat jaankari seedha live nahi
  hogi — pehle parkh (watchdog test) PASS, phir live.

## Seekhna jaari rahega
Company ke har batch me scraper (Obscura / free search) se nayi jaankari
jama karke, jaanch karke, knowledge bank badhaya jayega.

License: `docs/tutor/LICENSE-TUTOR` (MIT, sirf tutor files ke liye).

## Website se jodna
`tutor-join.html` page se koi bhi form bhar kar jaankari bhej sakta hai
(GitHub issue banta hai, jaanch ke baad live). Band karne ka control
Amarjit ke paas hai: page me `TUTOR_JOIN_OPEN = false` karte hi band.
