# Tutor KB split — naye topic kaise jodein (30 Dec 2026, v1056 se)

`assets/tutor-kb.js` ab **monolith nahi hai**. Ye sirf chhoti core file hai:
pehle 8 Ram/computer-RAM entry (`window.ER_KB_CORE`) + manifest
(`window.ER_KB_MANIFEST`, shard naamon ki list).

Baaki saari entry subject/topic shard mein hain:

- `assets/tutor-kb/<subject>-<topic>-<n>.js` — har shard ~120 entry,
  format `ER_KB_SHARD("naam",[[origId,"keys|...","Hindi jawab","English jawab"],...])`
- `assets/tutor-kb/idx-<bucket>.js` — phrase index, key phrase ke pehle
  akshar ke hisaab se (a–z, 0, hi1, hi2, x),
  format `ER_KB_IDX("a",{"phrase":[[entryId,shardIndex],...]})`

Student ke phone par sirf core + 1–3 index bucket + sawal se juda
1 subject/topic shard load hota hai. Poori knowledge file download nahi hoti.

## Hourly teaching batch ke liye niyam

1. **Monolith dobara mat banao.** `assets/tutor-kb.js` mein entry concat
   karke badi file mat bhejo. Aisa karne se phone phir bhaari ho jayega.
2. Naye 120 topic pehle entries JSON mein rakho: har entry
   `["key1|key2|...","Hindi detail jawab example ke saath","English jawab"]`.
3. Purani saari entry shard se ikatthi karo (origId order mein), naye topic
   ant mein jodo, phir split script chalao:

   ```
   python3 docs/tutor/split_kb.py entries.json out/ <naya-version>
   ```

   Script subject/topic classify karke shard + index + core dobara banata hai.
   Entries preserve hote hain; kul ginati pehle se 120 zyada honi chahiye,
   kam kabhi nahi.
4. Push kram: pehle naye/badle shard + index file, phir `assets/tutor.js`
   aur `mobile/index.html` mein `kbVer` naya version, phir
   `assets/tutor-kb.js` (core+manifest) sabse baad mein, phir `sw.js`
   cache naam `examrankers-v<version>`.
5. Probe jaanch zaroor karo: greeting, `tum kaun ho`, `maths` akela,
   `ram ki patni ka naam`, `ram kon tha`, `computer ram kya hai`,
   ek syllabus sawal, ek unknown sawal, aur naye batch ke kuch topic
   alag-alag subject se. Jawab mein `सीधा जवाब` label nahi hona chahiye.
6. Ek writer rule: doosra batch ya layout/split kaam chal raha ho to
   overlapping publish mat karo; newest code par rebase karo.

Tutor ke niyam wahi hain: apna tutor system, dusra/bahari AI nahi,
pehchan `amarjit`, detail jawab example ke saath, subject naam akela ho to
chapter list, Ram aur computer RAM alag, pakka na ho to invent nahi.
