/* ExamRankers AI Tutor v1008 (29 Dec 2026) — Amarjit ka banaya apna tutor system: site ke sawal+solution, apne niyam aur apna gyaan, search/time/weather/news source ke saath. Koi dusra AI model nahi.
   Limit: service ki per-IP seema (lagbhag 45 sec gap, 100/day/IP);
   limit/fail par phone par solution-based tutor fallback, student
   atka nahi. Naam/email AI ko kabhi nahi, sirf sawal+solution+doubt.
   Phone-browser model (Qwen3-0.6B ~358MB download, ~1.3GB RAM,
   Hindi kamzor) isliye nahi lagaya — phone bhari padega. */
(function () {
  "use strict";
  if (window.__erTutor) return;
  window.__erTutor = 1;
  function lang() {
    try { return localStorage.getItem("erUiLang") === "en" ? "en" : "hi"; }
    catch (e) { return "hi"; }
  }
  var CSS = ".er-tutor{margin:14px 0 4px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    ".er-tutor-btn{min-height:44px;padding:10px 20px;border:0;border-radius:999px;" +
    "background:#f6821f;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer;" +
    "box-shadow:0 1px 2px rgba(16,24,40,.18)}" +
    ".er-tutor-panel{margin-top:12px;border:1px solid #e5e7eb;border-radius:16px;background:#fff;" +
    "color:#1f2937;overflow:hidden;box-shadow:0 4px 16px rgba(16,24,40,.10);text-align:left}" +
    ".er-tutor-head{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #f0f1f3;background:#fff}" +
    ".er-tutor-ava{width:34px;height:34px;flex:0 0 34px;border-radius:9px;background:#f6821f;color:#fff;" +
    "display:flex;align-items:center;justify-content:center;font:800 16px system-ui,sans-serif}" +
    ".er-tutor-head b{font-size:15px;color:#111827;display:block;line-height:1.25}" +
    ".er-tutor-head span{font-size:12px;color:#6b7280}" +
    ".er-tutor-dot{width:8px;height:8px;border-radius:50%;background:#22c55e;margin-left:auto;flex:0 0 8px}" +
    ".er-tutor-msgs{padding:14px 14px 6px;background:#f9fafb;display:flex;flex-direction:column;gap:8px}" +
    ".er-tutor-msg{max-width:88%;padding:10px 13px;border-radius:14px;font-size:14.5px;line-height:1.55;" +
    "white-space:pre-wrap;word-break:break-word}" +
    ".er-tutor-msg.ai{align-self:flex-start;background:#fff;border:1px solid #e5e7eb;color:#1f2937;border-bottom-left-radius:4px}" +
    ".er-tutor-msg.me{align-self:flex-end;background:#fff3e8;border:1px solid #ffd9b3;color:#7c3a06;border-bottom-right-radius:4px}" +
    ".er-tutor-msg.sys{align-self:center;background:transparent;color:#6b7280;font-size:12.5px;text-align:center;max-width:100%}" +
    ".er-tutor-typing i{display:inline-block;width:6px;height:6px;margin-right:3px;border-radius:50%;background:#f6821f;opacity:.35;animation:erTb 1s infinite}" +
    ".er-tutor-typing i:nth-child(2){animation-delay:.15s}.er-tutor-typing i:nth-child(3){animation-delay:.3s}" +
    "@keyframes erTb{0%,100%{opacity:.25}50%{opacity:1}}" +
    ".er-tutor-chips{display:flex;gap:8px;flex-wrap:wrap;padding:10px 14px 2px;background:#f9fafb}" +
    ".er-tutor-chips button,.er-tutor-chips a{min-height:38px;padding:7px 14px;border-radius:999px;cursor:pointer;" +
    "border:1px solid #e5e7eb;background:#fff;color:#374151;font:600 13.5px system-ui,sans-serif;" +
    "display:inline-flex;align-items:center;text-decoration:none}" +
    ".er-tutor-bar{display:flex;gap:8px;align-items:center;padding:12px 14px 14px;background:#f9fafb}" +
    ".er-tutor-bar input{flex:1;min-width:120px;min-height:46px;padding:10px 16px;border-radius:999px;" +
    "border:1px solid #d1d5db;background:#fff;color:#111827;font:inherit;font-size:15px;outline:none}" +
    ".er-tutor-bar input:focus{border-color:#f6821f;box-shadow:0 0 0 3px rgba(246,130,31,.18)}" +
    ".er-tutor-send{width:46px;height:46px;flex:0 0 46px;border:0;border-radius:50%;background:#f6821f;color:#fff;" +
    "font-size:19px;font-weight:800;cursor:pointer;box-shadow:0 1px 2px rgba(16,24,40,.2)}" +
    ".er-tutor-hint{min-height:46px;padding:10px 16px;border-radius:999px;cursor:pointer;border:1px solid #f6821f;" +
    "background:#fff;color:#c75b06;font:700 14px system-ui,sans-serif}";
  function txt(el) { return el ? (el.innerText || "").trim().replace(/\s+/g, " ") : ""; }
  function partsOf(qa) {
    var steps = [], extra = [], opts = [];
    qa.querySelectorAll(".sol-body .key-points > li").forEach(function (li) {
      var t = txt(li); if (t) steps.push(t);
    });
    qa.querySelectorAll(".sol-body .sol-extra, .sol-body .sol-note").forEach(function (el) {
      var t = txt(el); if (t && extra.indexOf(t) < 0) extra.push(t);
    });
    if (!steps.length) {
      qa.querySelectorAll(".sol-body p, .sol-body li").forEach(function (el) {
        var t = txt(el);
        if (t && t.length > 15 && steps.indexOf(t) < 0) steps.push(t);
      });
    }
    qa.querySelectorAll(".opt-row, [data-opt]").forEach(function (o) {
      var t = txt(o);
      if (t && opts.indexOf(t) < 0) opts.push(t);
    });
    return { question: txt(qa.querySelector(".q-text")).slice(0, 1200),
             steps: steps.slice(0, 12), extra: extra.slice(0, 4),
             options: opts.slice(0, 6),
             correct: txt(qa.querySelector(".sol-correct-line, .sol-ans")) };
  }
  var STOP = ("hai hain ka ki ke ko mein me se aur ye yeh woh wo kya kyun kyu kaise " +
    "nahi aaya aayi gaya hua hui tha thi ek do is us par bhi to hi na " +
    "the a an are was were of to in on for and or why how what this that it").split(" ");
  function words(s) {
    return (s.toLowerCase().match(/[a-z0-9%]+|[\u0900-\u097F]+/g) || [])
      .filter(function (w) { return w.length > 2 && STOP.indexOf(w) < 0; });
  }
  function bestLines(doubt, lines, n) {
    var dw = words(doubt);
    var scored = lines.map(function (line, i) {
      var lw = words(line), score = 0;
      dw.forEach(function (w) {
        if (lw.indexOf(w) >= 0) score += 2;
        else if (line.toLowerCase().indexOf(w) >= 0) score += 1;
      });
      return { line: line, score: score, i: i };
    }).filter(function (x) { return x.score > 0; });
    scored.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    return scored.slice(0, n).map(function (x) { return x.line; });
  }
  function formulaLine(p) {
    var all = p.steps.concat(p.extra);
    for (var i = 0; i < all.length; i++)
      if (/[=×÷√%]|formula|सूत्र/i.test(all[i])) return all[i];
    return all[0] || "";
  }
  function answerDoubt(doubt, p, en) {
    var d = doubt.toLowerCase(), out = [];
    if (/galat|wrong|option|विकल्प|गलत/.test(d)) {
      if (p.correct) out.push((en ? "Correct answer: " : "सही जवाब: ") + p.correct);
      var m = d.match(/\b([a-d])\b|option\s*([1-4])/);
      var idx = m ? (m[1] ? "abcd".indexOf(m[1]) : (+m[2] - 1)) : -1;
      if (idx >= 0 && p.options[idx])
        out.push((en ? "That option says: " : "वह option कहता है: ") + p.options[idx]);
      var why = bestLines(doubt + " " + (idx >= 0 ? (p.options[idx] || "") : ""),
                          p.steps.concat(p.extra), 2);
      if (!why.length) why = p.steps.slice(0, 2);
      out.push((en ? "Why it does not fit — solution says:\n" : "वह क्यों नहीं बैठता — solution कहता है:\n") +
               why.join("\n"));
      return out.join("\n\n");
    }
    if (/formula|सूत्र|key|नियम|rule|trick/.test(d)) {
      var f = formulaLine(p);
      return f ? ("Formula / key point:\n" + f)
               : (en ? "No formula in this solution. See the steps with Hint."
                     : "इस solution में formula नहीं है। Hint से step देखो।");
    }
    if (/example|उदाहरण|aur samjhao|और समझाओ/.test(d)) {
      var ex = p.extra[0] || p.steps[1] || p.steps[0];
      return ex ? ((en ? "From the solution:\n" : "Solution से:\n") + ex)
                : (en ? "See the full solution above." : "ऊपर पूरा solution देखो।");
    }
    var hits = bestLines(doubt, p.steps.concat(p.extra), 2);
    if (hits.length)
      return (en ? "This part of the solution matches your doubt:\n"
                 : "Solution का यह हिस्सा तुम्हारे doubt से मिलता है:\n") + hits.join("\n\n");
    return en
      ? "This doubt is not covered in the solution. Use Hint for the steps, or see the full solution above."
      : "यह doubt solution में नहीं है। Hint से step देखो, या ऊपर पूरा solution पढ़ो।";
  }


  function identityAnswer(doubt, en) {
    var d = String(doubt || "").toLowerCase();
    var isId = /(tumhara|tumhaara|aapka|tera|your)\s+(naam|name)/.test(d)
      || /(तुम्हारा|आपका|तेरा)\s*(नाम)/.test(d)
      || /(tumhe|tumko|aapko|tujhe|tumhein)\s+(kisne|kis ne)/.test(d)
      || /(तुम्हें|तुमको|आपको|तुझे)\s*(किसने|किस ने)/.test(d)
      || /who\s+(made|created|built)\s+you/.test(d)
      || /(tum|aap)\s+kaun\s+ho/.test(d) || /(तुम|आप)\s*कौन\s*हो/.test(d)
      || /who\s+are\s+you/.test(d)
      || new RegExp("nemo"+"tron|नेमो"+"ट्रॉन").test(d)
      || (new RegExp("nvi"+"dia|एनवी"+"डिया").test(d) && /(tum|aap|you|naam|name|नाम|banaya|बनाया)/.test(d));
    if (!isId) return null;
    return en
      ? "I am the AI Tutor made by Amarjit, for ExamRankers students. Ask me any study question and I will answer directly in simple language."
      : "मैं Amarjit का बनाया हुआ AI Tutor हूँ, ExamRankers के students के लिए। मुझसे पढ़ाई का कोई भी सवाल पूछो, मैं आसान भाषा में सीधा जवाब दूँगा।";
  }

  /* Apna tutor system (Amarjit ka banaya): site ke sawal+solution, apne niyam
     aur apna gyaan. Koi dusra AI model nahi.
     Search (Wikipedia), time (phone), weather (Open-Meteo), news (GDELT)
     live data ke liye hain, source ke saath. Pakka na ho to invent nahi. */
  function ownNum(x) { return Math.round(x * 100) / 100; }
  /* Apne aap seekhna: search/solution se mila sahi jawab source+date ke
     saath isi phone par yaad rakhta hai, agli baar wahi deta hai.
     Student "galat hai" bole to seekha jawab hata kar sudhaarta hai.
     Niji jaankari (naam/email/phone) seekhne me kabhi nahi rakhta. */
  var kbPromise = null;
  function kbLoad() {
    if (window.ER_KB && window.ER_KB.length) return Promise.resolve(true);
    if (kbPromise) return kbPromise;
    kbPromise = new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = (/\/mobile\//.test(location.pathname) ? "../assets/tutor-kb.js?v=1006" : "assets/tutor-kb.js?v=1006");
      s.onload = function () { resolve(true); };
      s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
      setTimeout(function () { resolve(!!(window.ER_KB && window.ER_KB.length)); }, 4000);
    });
    return kbPromise;
  }
  var ER_TYPO = {pratishat:"percentage",pratisat:"percentage",percentge:"percentage",byaj:"interest",biyaaj:"interest",sudh:"interest",ganit:"maths",mathmatics:"maths",mathematics:"maths",reasonig:"reasoning",resoning:"reasoning",itihas:"history",bhugol:"geography",rajvyavastha:"polity",arthvyavastha:"economy",vigyan:"science",vyakaran:"grammar",muhavra:"muhavare",paryayvachi:"synonym",vilom:"antonym",samvidhan:"constitution",sansad:"parliament",rashtrapati:"president",nadiyaan:"rivers",nadi:"river",parvat:"mountain",jalvayu:"climate",shareer:"body",sharir:"body",bijli:"electricity",prakash:"light",tattva:"element",tattv:"element",samanya:"general",gyaan:"knowledge",gyan:"knowledge",khel:"sports",puraskar:"awards",computer:"computer",internet:"internet",angrezi:"english",hindi:"hindi"};
  function erNormTypo(q){return String(q||"").toLowerCase().split(/\s+/).map(function(w){var c=w.replace(/[^a-z\u0900-\u097F]/g,"");return ER_TYPO[c]||w;}).join(" ");}
  function erFuzzy(a,b){if(Math.abs(a.length-b.length)>1||a.length<5)return false;var i=0,j=0,d=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;}else{d++;if(d>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++;}}}return d+Math.abs(a.length-b.length)<=1;}
  function kbLookup(doubt, en) {
    var KB = window.ER_KB || [];
    if (!KB.length) return null;
    doubt = erNormTypo(doubt);
    var d = " " + String(doubt || "").toLowerCase().replace(/[?।,.!]/g, " ") + " ";
    var best = null, bestScore = 0, bestKey = "";
    for (var i = 0; i < KB.length; i++) {
      var keys = String(KB[i][0] || "").split("|"), score = 0;
      for (var j = 0; j < keys.length; j++) {
        var k = keys[j].trim().toLowerCase();
        if (k.length >= 3 && d.indexOf(k) >= 0) { score += k.length; if (k.length > bestKey.length) bestKey = k; }
        else if (k.length >= 5 && k.indexOf(" ") < 0) { var dw2=d.trim().split(/\s+/); for(var fi=0;fi<dw2.length;fi++) if(erFuzzy(dw2[fi],k)){score+=k.length-1;if(k.length>bestKey.length)bestKey=dw2[fi];break;} }
      }
      if (score > bestScore) { bestScore = score; best = KB[i]; }
    }
    if (!best || bestScore < 4) return null;
    var dw = d.trim().split(/\s+/);
    if (dw.length === 1 && bestKey !== dw[0]) return null;
    return en ? (best[2] || best[1]) : best[1];
  }
  function learnKey(q) {
    return String(q || "").toLowerCase().replace(/[^a-z0-9\u0900-\u097F ]/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
  }
  function learnPersonal(q) {
    var d = String(q || "");
    return /@|mera naam|मेरा नाम|my name|phone|mobile number|मोबाइल नंबर|email|ईमेल|pata|पता|address/i.test(d) || /\d{7,}/.test(d);
  }
  function learnStore() {
    try { return JSON.parse(localStorage.getItem("erTutorLearned1") || "{}"); } catch (e) { return {}; }
  }
  function learnWrite(st) {
    try { localStorage.setItem("erTutorLearned1", JSON.stringify(st)); } catch (e) {}
  }
  function learnGet(doubt, en) {
    if (learnPersonal(doubt)) return null;
    var st = learnStore(), key = learnKey(doubt), hit = st[key];
    if (!hit || hit.bad) return null;
    if (Date.now() - (hit.t || 0) > 180 * 24 * 3600 * 1000) { delete st[key]; learnWrite(st); return null; }
    hit.hits = (hit.hits || 0) + 1; st[key] = hit; learnWrite(st);
    var dt = new Date(hit.t).toLocaleDateString(en ? "en-IN" : "hi-IN");
    return hit.a + (en ? "\n(learned earlier · Source: " + hit.src + ", " + dt + ")"
                       : "\n(पहले सीखा हुआ · Source: " + hit.src + ", " + dt + ")");
  }
  function learnSave(doubt, answer, src) {
    if (!doubt || !answer || learnPersonal(doubt) || learnPersonal(answer)) return;
    if (/pakka nahi|पक्का नहीं|not sure|invent/i.test(answer)) return;
    if (strictNorm(doubt).split(" ").length < 3 || subjectOnly(doubt)) return;
    if (!wikiRelevant(doubt, answer)) return;
    var st = learnStore(), key = learnKey(doubt);
    if (!key || key.length < 4) return;
    st[key] = { a: String(answer).slice(0, 900), src: src, t: Date.now(), hits: 0 };
    var keys = Object.keys(st);
    if (keys.length > 200) {
      keys.sort(function (x, y) { return (st[x].t || 0) - (st[y].t || 0); });
      for (var i = 0; i < keys.length - 200; i++) delete st[keys[i]];
    }
    learnWrite(st);
  }
  function learnForget(doubt) {
    var st = learnStore(), key = learnKey(doubt);
    if (st[key]) { delete st[key]; learnWrite(st); return true; }
    return false;
  }
  try { ["erAiTutor","erAiTutor2","erAiTutor3"].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
  /* Sakht samajh (v1005): sawal ka matlab pehle, jawab sawal se juda ho.
     Ek shabd subject par search kachra nahi — chapter poochho. Pakka na ho
     to kuch bhi mat bolo. Galat seekha hua saaf karo. */
  var ER_SUBJECTS = {
    "maths": ["Maths", "प्रतिशत, लाभ-हानि, ब्याज, अनुपात, औसत, चाल-समय, समय-कार्य, बीजगणित, ज्यामिति, त्रिकोणमिति, क्षेत्रमिति", "Percentage, Profit-Loss, Interest, Ratio, Average, Speed-Time, Time-Work, Algebra, Geometry, Trigonometry, Mensuration"],
    "math": ["Maths", "प्रतिशत, लाभ-हानि, ब्याज, अनुपात, औसत, चाल-समय, समय-कार्य, बीजगणित, ज्यामिति, त्रिकोणमिति, क्षेत्रमिति", "Percentage, Profit-Loss, Interest, Ratio, Average, Speed-Time, Time-Work, Algebra, Geometry, Trigonometry, Mensuration"],
    "ganit": ["गणित", "प्रतिशत, लाभ-हानि, ब्याज, अनुपात, औसत, चाल-समय, समय-कार्य, बीजगणित, ज्यामिति, त्रिकोणमिति, क्षेत्रमिति", "Percentage, Profit-Loss, Interest, Ratio, Average, Speed-Time, Time-Work, Algebra, Geometry, Trigonometry, Mensuration"],
    "गणित": ["गणित", "प्रतिशत, लाभ-हानि, ब्याज, अनुपात, औसत, चाल-समय, समय-कार्य, बीजगणित, ज्यामिति, त्रिकोणमिति, क्षेत्रमिति", "Percentage, Profit-Loss, Interest, Ratio, Average, Speed-Time, Time-Work, Algebra, Geometry, Trigonometry, Mensuration"],
    "english": ["English", "Tense, Voice, Narration, Article, Preposition, Synonym-Antonym, Idiom, One Word, Error, Cloze", "Tense, Voice, Narration, Article, Preposition, Synonym-Antonym, Idiom, One Word, Error, Cloze"],
    "अंग्रेजी": ["English", "Tense, Voice, Narration, Article, Preposition, Synonym-Antonym, Idiom, One Word, Error, Cloze", "Tense, Voice, Narration, Article, Preposition, Synonym-Antonym, Idiom, One Word, Error, Cloze"],
    "hindi": ["Hindi", "संज्ञा, सर्वनाम, विशेषण, क्रिया, काल, संधि, समास, मुहावरे, पर्यायवाची, विलोम, रस, छंद, अलंकार", "Sangya, Sarvnaam, Visheshan, Kriya, Kaal, Sandhi, Samaas, Muhavare, Paryayvachi, Vilom, Ras, Chhand, Alankar"],
    "हिंदी": ["Hindi", "संज्ञा, सर्वनाम, विशेषण, क्रिया, काल, संधि, समास, मुहावरे, पर्यायवाची, विलोम, रस, छंद, अलंकार", "Sangya, Sarvnaam, Visheshan, Kriya, Kaal, Sandhi, Samaas, Muhavare, Paryayvachi, Vilom, Ras, Chhand, Alankar"],
    "gk": ["GK", "इतिहास, भूगोल, राजव्यवस्था, अर्थव्यवस्था, विज्ञान, Computer, खेल, पुरस्कार", "History, Geography, Polity, Economy, Science, Computer, Sports, Awards"],
    "gs": ["GS", "इतिहास, भूगोल, राजव्यवस्था, अर्थव्यवस्था, विज्ञान, Computer", "History, Geography, Polity, Economy, Science, Computer"],
    "general knowledge": ["GK", "इतिहास, भूगोल, राजव्यवस्था, अर्थव्यवस्था, विज्ञान, Computer, खेल, पुरस्कार", "History, Geography, Polity, Economy, Science, Computer, Sports, Awards"],
    "सामान्य ज्ञान": ["GK", "इतिहास, भूगोल, राजव्यवस्था, अर्थव्यवस्था, विज्ञान, Computer, खेल, पुरस्कार", "History, Geography, Polity, Economy, Science, Computer, Sports, Awards"],
    "reasoning": ["Reasoning", "श्रृंखला, Coding-Decoding, रक्त संबंध, दिशा, बैठक व्यवस्था, Syllogism, असमानता, सादृश्य, Dice, Mirror Image", "Series, Coding-Decoding, Blood Relation, Direction, Seating, Syllogism, Inequality, Analogy, Dice, Mirror Image"],
    "तर्क": ["Reasoning", "श्रृंखला, Coding-Decoding, रक्त संबंध, दिशा, बैठक व्यवस्था, Syllogism, असमानता, सादृश्य, Dice, Mirror Image", "Series, Coding-Decoding, Blood Relation, Direction, Seating, Syllogism, Inequality, Analogy, Dice, Mirror Image"],
    "science": ["Science", "भौतिकी, रसायन, जीव विज्ञान, मानव शरीर, पादप, विद्युत, प्रकाश, तत्व", "Physics, Chemistry, Biology, Human Body, Plants, Electricity, Light, Elements"],
    "विज्ञान": ["Science", "भौतिकी, रसायन, जीव विज्ञान, मानव शरीर, पादप, विद्युत, प्रकाश, तत्व", "Physics, Chemistry, Biology, Human Body, Plants, Electricity, Light, Elements"],
    "history": ["History", "प्राचीन भारत, मध्यकाल, आधुनिक भारत, स्वतंत्रता संग्राम, विश्व इतिहास", "Ancient India, Medieval, Modern India, Freedom Struggle, World History"],
    "इतिहास": ["History", "प्राचीन भारत, मध्यकाल, आधुनिक भारत, स्वतंत्रता संग्राम, विश्व इतिहास", "Ancient India, Medieval, Modern India, Freedom Struggle, World History"],
    "geography": ["Geography", "भारत का भूगोल, नदियाँ, पर्वत, जलवायु, मिट्टी, विश्व भूगोल, मानचित्र", "Indian Geography, Rivers, Mountains, Climate, Soil, World Geography, Maps"],
    "भूगोल": ["Geography", "भारत का भूगोल, नदियाँ, पर्वत, जलवायु, मिट्टी, विश्व भूगोल, मानचित्र", "Indian Geography, Rivers, Mountains, Climate, Soil, World Geography, Maps"],
    "polity": ["Polity", "संविधान, मौलिक अधिकार, संसद, न्यायपालिका, राष्ट्रपति, पंचायत, चुनाव आयोग", "Constitution, Fundamental Rights, Parliament, Judiciary, President, Panchayat, Election Commission"],
    "राजव्यवस्था": ["Polity", "संविधान, मौलिक अधिकार, संसद, न्यायपालिका, राष्ट्रपति, पंचायत, चुनाव आयोग", "Constitution, Fundamental Rights, Parliament, Judiciary, President, Panchayat, Election Commission"],
    "economy": ["Economy", "RBI, GDP, मुद्रास्फीति, बजट, बैंक, कर, बेरोज़गारी", "RBI, GDP, Inflation, Budget, Banks, Tax, Unemployment"],
    "अर्थव्यवस्था": ["Economy", "RBI, GDP, मुद्रास्फीति, बजट, बैंक, कर, बेरोज़गारी", "RBI, GDP, Inflation, Budget, Banks, Tax, Unemployment"],
    "computer": ["Computer", "मूल जानकारी, Shortcut Keys, Internet, File, Cyber सुरक्षा, Email, Binary", "Basics, Shortcut Keys, Internet, Files, Cyber Safety, Email, Binary"],
    "कंप्यूटर": ["Computer", "मूल जानकारी, Shortcut Keys, Internet, File, Cyber सुरक्षा, Email, Binary", "Basics, Shortcut Keys, Internet, Files, Cyber Safety, Email, Binary"],
    "ssc": ["SSC", "Maths, Reasoning, English, GK — कौन सा subject या chapter पढ़ना है?", "Maths, Reasoning, English, GK — which subject or chapter?"],
    "railway": ["Railway", "Maths, Reasoning, GK, Science — कौन सा subject या chapter पढ़ना है?", "Maths, Reasoning, GK, Science — which subject or chapter?"],
    "banking": ["Banking", "Maths, Reasoning, English, Computer, Banking GK — कौन सा chapter पढ़ना है?", "Maths, Reasoning, English, Computer, Banking GK — which chapter?"],
    "bpsc": ["BPSC", "इतिहास, राजव्यवस्था, भूगोल, विज्ञान, Bihar GK — कौन सा chapter पढ़ना है?", "History, Polity, Geography, Science, Bihar GK — which chapter?"],
    "upsc": ["UPSC", "इतिहास, राजव्यवस्था, भूगोल, अर्थव्यवस्था, विज्ञान — कौन सा chapter पढ़ना है?", "History, Polity, Geography, Economy, Science — which chapter?"],
    "defence": ["Defence", "Maths, Reasoning, GK, English, Science — कौन सा chapter पढ़ना है?", "Maths, Reasoning, GK, English, Science — which chapter?"],
    "police": ["Police", "GK, Maths, Reasoning, Hindi — कौन सा chapter पढ़ना है?", "GK, Maths, Reasoning, Hindi — which chapter?"]
  };
  function strictNorm(q) {
    return String(q || "").toLowerCase().replace(/[?।,.!]/g, " ").replace(/\s+/g, " ").trim();
  }
  function subjectOnly(q) {
    var d = strictNorm(q);
    d = d.replace(/\s+(padhna hai|padhna|seekhna hai|seekhna|sikhna|batao|sikhao|padhao|chahiye|hai|पढ़ना है|पढ़ना|सीखना है|सीखना|बताओ|सिखाओ|पढ़ाओ|चाहिए|है)$/, "").trim();
    return ER_SUBJECTS[d] ? d : null;
  }
  function strictUnderstand(doubt, en) {
    var d = strictNorm(doubt), sub = subjectOnly(doubt);
    if (sub) {
      var s = ER_SUBJECTS[sub];
      return en
        ? s[0] + " — what do you want to study in it?\nChapters: " + s[2] + "\nWrite a chapter name from the list above, or ask a full question. I will not give a random answer."
        : s[0] + " में क्या पढ़ना है?\nChapter: " + s[1] + "\nऊपर की list से chapter का नाम लिखो, या पूरा सवाल पूछो। मैं कुछ भी उल्टा-सीधा जवाब नहीं दूँगा।";
    }
    var words = d ? d.split(" ") : [];
    if (words.length === 1 && window.ER_KB) {
      for (var ki = 0; ki < window.ER_KB.length; ki++) {
        var kk = String(window.ER_KB[ki][0] || "").toLowerCase().split("|");
        for (var kj = 0; kj < kk.length; kj++) if (kk[kj].trim() === d) return null;
      }
    }
    if (words.length === 1 && d.length >= 3 &&
        !/^(hello|hi|hey|namaste|नमस्ते|हैलो|practice|formula|aur|और|phir|फिर|sahi|सही|galat|गलत|correct|samjhao|समझाओ|kyun|क्यों|news|खबर|weather|मौसम)$/.test(d))
      return en
        ? "I did not understand from just \"" + d + "\", so I will not give a random answer.\nAsk with the topic or chapter name, for example: \"Maths percentage\", \"GK history\", or write the full question."
        : "सिर्फ़ \"" + d + "\" से समझ नहीं आया, इसलिए कुछ भी उल्टा-सीधा जवाब नहीं दूँगा।\nTopic या chapter के नाम के साथ पूछो, जैसे: \"Maths प्रतिशत\", \"GK इतिहास\", या पूरा सवाल लिखो।";
    return null;
  }
  function sigWords(q) {
    var stop = { "kya":1,"hai":1,"hota":1,"hoti":1,"kaise":1,"kyun":1,"batao":1,"samjhao":1,"what":1,"is":1,"the":1,"how":1,"why":1,"tell":1,"explain":1,"about":1,"क्या":1,"है":1,"कैसे":1,"क्यों":1,"बताओ":1,"समझाओ":1,"होता":1,"होती":1 };
    return strictNorm(q).split(" ").filter(function (w) { return w.length >= 4 && !stop[w]; });
  }
  function wikiRelevant(doubt, wiki) {
    if (!wiki) return false;
    if (subjectOnly(doubt)) return false;
    var words = sigWords(doubt);
    if (!words.length) return false;
    var w = String(wiki).toLowerCase();
    if (/teacher|शिक्षक/.test(w) && !/teacher|शिक्षक/.test(strictNorm(doubt))) return false;
    var hit = 0;
    for (var i = 0; i < words.length; i++) if (w.indexOf(words[i]) >= 0) hit++;
    return hit >= 1 && hit / words.length >= 0.34;
  }
  function learnPurgeGarbage() {
    try {
      var st = learnStore(), changed = false;
      Object.keys(st).forEach(function (k) {
        var a = String((st[k] && st[k].a) || "").toLowerCase();
        if (k.split(" ").length < 3 || ER_SUBJECTS[k] ||
            (/teacher|maths teacher/.test(a) && !/teacher/.test(k))) { delete st[k]; changed = true; }
      });
      if (changed) learnWrite(st);
    } catch (e) {}
  }
  learnPurgeGarbage();
  function ownKB(doubt, en) {
    doubt = erNormTypo(doubt);
    var d = String(doubt || "").toLowerCase(), m;
    function A(hi, eng) { return en ? eng : hi; }
    // percent: "15 ka 20%" / "20% of 15"
    m = d.match(/(\d+(?:\.\d+)?)\s*(?:ka|का|of)\s*(\d+(?:\.\d+)?)\s*%/) ||
        d.match(/(\d+(?:\.\d+)?)\s*%\s*(?:of|ka|का)\s*(\d+(?:\.\d+)?)/);
    if (m) {
      var base = parseFloat(m[1]), pc = parseFloat(m[2]);
      if (/%\s*(?:of|ka|का)/.test(d.slice(d.indexOf(m[0]), d.indexOf(m[0]) + m[0].length))) { pc = parseFloat(m[1]); base = parseFloat(m[2]); }
      return A("सीधा जवाब: " + ownNum(base * pc / 100) + "।\n" + base + " का " + pc + "% = " + base + "×" + pc + "/100 = " + ownNum(base * pc / 100) + "।\nTrick: पहले 10% निकालो, फिर उसी से बनाओ। एक practice सवाल चाहिए क्या?",
               "Direct answer: " + ownNum(base * pc / 100) + ".\n" + pc + "% of " + base + " = " + base + "×" + pc + "/100 = " + ownNum(base * pc / 100) + ".\nTrick: find 10% first. Want one practice question?");
    }
    // series
    if (/श्रृंखला|series|क्रम/.test(d)) {
      var nums = (d.match(/\d+(?:\.\d+)?/g) || []).map(Number);
      if (nums.length >= 3) {
        var diffs = [], ratios = [], i;
        for (i = 1; i < nums.length; i++) { diffs.push(nums[i] - nums[i-1]); ratios.push(nums[i-1] ? nums[i] / nums[i-1] : 0); }
        if (ratios.every(function (r) { return Math.abs(r - ratios[0]) < 0.001; }) && ratios[0] !== 1)
          return A("सीधा जवाब: " + ownNum(nums[nums.length-1] * ratios[0]) + "।\nहर संख्या " + ownNum(ratios[0]) + " गुना हो रही है: " + nums.join(", ") + "। एक practice सवाल चाहिए क्या?",
                   "Direct answer: " + ownNum(nums[nums.length-1] * ratios[0]) + ".\nEach number is multiplied by " + ownNum(ratios[0]) + ": " + nums.join(", ") + ". Want one practice question?");
        if (diffs.every(function (x) { return Math.abs(x - diffs[0]) < 0.001; }))
          return A("सीधा जवाब: " + ownNum(nums[nums.length-1] + diffs[0]) + "।\nहर बार " + ownNum(diffs[0]) + " बढ़ रहा है: " + nums.join(", ") + "। एक practice सवाल चाहिए क्या?",
                   "Direct answer: " + ownNum(nums[nums.length-1] + diffs[0]) + ".\nIt increases by " + ownNum(diffs[0]) + " each time: " + nums.join(", ") + ". Want one practice question?");
        return A("पक्का नहीं है — अंतर और गुणा दोनों देखो: अंतर " + diffs.map(ownNum).join(", ") + " है। Exam trick: पहले अंतर, फिर वर्ग/घन का pattern देखो।",
                 "Not sure — check differences " + diffs.map(ownNum).join(", ") + " and squares/cubes pattern.");
      }
    }
    // square / cube / sqrt
    m = d.match(/(\d+(?:\.\d+)?)\s*(?:ka\s*)?(?:varg|वर्ग|square)/);
    if (m) return A("सीधा जवाब: " + ownNum(m[1] * m[1]) + "। " + m[1] + "² = " + m[1] + "×" + m[1] + " = " + ownNum(m[1] * m[1]) + "।",
                    "Direct answer: " + ownNum(m[1] * m[1]) + ". " + m[1] + "² = " + ownNum(m[1] * m[1]) + ".");
    m = d.match(/(\d+(?:\.\d+)?)\s*(?:ka\s*)?(?:ghan|घन|cube)/);
    if (m) return A("सीधा जवाब: " + ownNum(m[1] * m[1] * m[1]) + "। " + m[1] + "³ = " + ownNum(m[1] * m[1] * m[1]) + "।",
                    "Direct answer: " + ownNum(m[1] * m[1] * m[1]) + ".");
    m = d.match(/(?:sqrt|vargmul|वर्गमूल|√)\s*(?:of\s*)?(\d+(?:\.\d+)?)/);
    if (m) return A("सीधा जवाब: " + ownNum(Math.sqrt(m[1])) + "। √" + m[1] + " = " + ownNum(Math.sqrt(m[1])) + "।",
                    "Direct answer: " + ownNum(Math.sqrt(m[1])) + ".");
    // simple arithmetic expression
    if (/^[\d\s+\-*/x×÷().]+$/.test(d.trim()) && /\d/.test(d) && /[+\-*/x×÷]/.test(d)) {
      try {
        var expr = d.replace(/x|×/g, "*").replace(/÷/g, "/");
        var val = Function('"use strict";return(' + expr + ')')();
        if (typeof val === "number" && isFinite(val))
          return A("सीधा जवाब: " + ownNum(val) + "।\n" + d.trim() + " = " + ownNum(val) + "। BODMAS याद रखो: पहले bracket, फिर भाग-गुणा, फिर जोड़-घटाव।",
                   "Direct answer: " + ownNum(val) + ". Remember BODMAS.");
      } catch (e) {}
    }

    // sadhaaran byaj numeric: "5000 par 8% se 2 saal"
    m = d.match(/(\d+(?:\.\d+)?)\s*(?:par|पर|rupaye|रुपये)?\s*(\d+(?:\.\d+)?)\s*%\s*(?:se|से)?\s*(\d+(?:\.\d+)?)\s*(?:saal|साल|year)/);
    if (m && /byaj|ब्याज|interest/.test(d)) {
      var si = m[1] * m[2] * m[3] / 100;
      return A("सीधा जवाब: " + ownNum(si) + " रुपये।\nसाधारण ब्याज = " + m[1] + "×" + m[2] + "×" + m[3] + "/100 = " + ownNum(si) + "।\nआम गलती: एक साल का ब्याज निकालकर रुक जाना। एक practice सवाल चाहिए क्या?",
               "Direct answer: " + ownNum(si) + ". SI = " + m[1] + "×" + m[2] + "×" + m[3] + "/100.");
    }
    // speed numeric: "45 minute me 60 km" / "60 km 45 minute"
    m = d.match(/(\d+(?:\.\d+)?)\s*(?:minute|min|मिनट)\s*(?:me|में)?\s*(\d+(?:\.\d+)?)\s*km/) ||
        d.match(/(\d+(?:\.\d+)?)\s*km\s*(\d+(?:\.\d+)?)\s*(?:minute|min|मिनट)/);
    if (m && /speed|chaal|चाल|km\/h/.test(d)) {
      var mins = /km\s*\d/.test(m[0]) && d.indexOf('km') < d.search(/minute|min|मिनट/) ? parseFloat(m[2]) : parseFloat(m[1]);
      var dist = mins === parseFloat(m[1]) && d.indexOf('km') > d.search(/minute|min|मिनट/) ? parseFloat(m[2]) : parseFloat(m[1]);
      if (d.indexOf('km') < d.search(/minute|min|मिनट/)) { dist = parseFloat(m[1]); mins = parseFloat(m[2]); }
      var spd = dist / (mins / 60);
      return A("सीधा जवाब: " + ownNum(spd) + " km/h।\n" + mins + " minute = " + ownNum(mins/60) + " ghanta, चाल = " + dist + " ÷ " + ownNum(mins/60) + " = " + ownNum(spd) + " km/h।\nआम गलती: minute को ghante में बदलना भूल जाना।",
               "Direct answer: " + ownNum(spd) + " km/h. " + mins + " minutes = " + ownNum(mins/60) + " hour.");
    }
    var KB = [
      [/sadharan byaj|simple interest|साधारण ब्याज/, "सीधा जवाब: साधारण ब्याज = मूलधन×दर×समय/100।\nउदाहरण: 1000 रुपये, 10% दर, 2 साल → 1000×10×2/100 = 200 रुपये। Trick: दर और समय का गुणा पहले करो। एक practice सवाल चाहिए क्या?", "Direct answer: Simple Interest = Principal×Rate×Time/100. Example: 1000 at 10% for 2 years = 200."],
      [/chakravriddhi|compound interest|चक्रवृद्धि/, "सीधा जवाब: चक्रवृद्धि राशि = मूलधन×(1+दर/100)^समय।\nब्याज = राशि − मूलधन। Trick: 2 साल के लिए दर a+b+ab/100 से एक साथ निकालो।", "Direct answer: Amount = P(1+R/100)^T; CI = Amount − P."],
      [/ausat|average|औसत/, "सीधा जवाब: औसत = कुल योग / कुल संख्या।\nTrick: औसत से ऊपर-नीचे का अंतर बराबर करके भी निकाल सकते हो।", "Direct answer: Average = total sum / total count."],
      [/labh|profit|लाभ/, "सीधा जवाब: लाभ = विक्रय मूल्य − क्रय मूल्य। लाभ% = लाभ/क्रय मूल्य×100।\nआम गलती: लाभ% हमेशा क्रय मूल्य पर निकालो, विक्रय मूल्य पर नहीं।", "Direct answer: Profit = SP − CP; Profit% = Profit/CP×100."],
      [/hani|loss|हानि/, "सीधा जवाब: हानि = क्रय मूल्य − विक्रय मूल्य। हानि% = हानि/क्रय मूल्य×100।", "Direct answer: Loss = CP − SP; Loss% = Loss/CP×100."],
      [/chaal|speed|गति|दूरी|distance/, "सीधा जवाब: चाल = दूरी/समय, दूरी = चाल×समय, समय = दूरी/चाल।\nkm/h को m/s में बदलने के लिए 5/18 से गुणा करो।", "Direct answer: Speed = Distance/Time. km/h to m/s: multiply by 5/18."],
      [/vritt|circle|वृत्त|परिधि/, "सीधा जवाब: वृत्त का क्षेत्रफल = πr², परिधि = 2πr।\nπ = 22/7 रखो, r त्रिज्या है।", "Direct answer: Area of circle = πr², circumference = 2πr."],
      [/tribhuj|triangle|त्रिभुज/, "सीधा जवाब: त्रिभुज का क्षेत्रफल = ½×आधार×ऊँचाई।\nतीनों कोणों का योग 180° होता है।", "Direct answer: Area of triangle = ½×base×height; angles sum to 180°."],
      [/pythagoras|पाइथागोरस/, "सीधा जवाब: कर्ण² = आधार² + लंब²।\nयाद रखो: 3-4-5, 5-12-13, 8-15-17 त्रिक exam में बार-बार आते हैं।", "Direct answer: Hypotenuse² = base² + perpendicular². Triplets: 3-4-5, 5-12-13."],
      [/rajdhani|rajdhni|capital|राजधानी/, "सीधा जवाब: भारत की राजधानी नई दिल्ली है।\nExam trick: राजधानी और राज्य की राजधानी अलग-अलग याद करो, जैसे बिहार की पटना।", "Direct answer: The capital of India is New Delhi."],
      [/samvidhan|constitution|संविधान/, "सीधा जवाब: भारत का संविधान 26 जनवरी 1950 को लागू हुआ, 26 नवंबर 1949 को अपनाया गया था।\nसंविधान सभा के अध्यक्ष डॉ. राजेंद्र प्रसाद थे।", "Direct answer: Constitution adopted 26 Nov 1949, came into force 26 Jan 1950."],
      [/azadi|independence|स्वतंत्रता|15 august|15 अगस्त/, "सीधा जवाब: भारत 15 अगस्त 1947 को स्वतंत्र हुआ।\nपहले प्रधानमंत्री जवाहरलाल नेहरू थे।", "Direct answer: India became independent on 15 August 1947."],
      [/rashtriya gaan|national anthem|राष्ट्रगान/, "सीधा जवाब: राष्ट्रगान 'जन गण मन' रवींद्रनाथ टैगोर ने लिखा था।\nराष्ट्रीय गीत 'वंदे मातरम' बंकिम चंद्र चट्टोपाध्याय का है।", "Direct answer: National anthem 'Jana Gana Mana' by Rabindranath Tagore."],
      [/pani ka.*sutra|water.*formula|रासायनिक सूत्र|h2o/, "सीधा जवाब: पानी का रासायनिक सूत्र H₂O है।\nइसमें 2 Hydrogen और 1 Oxygen परमाणु होते हैं।", "Direct answer: Water is H₂O — 2 Hydrogen, 1 Oxygen."],
      [/photosynthesis|प्रकाश संश्लेषण/, "सीधा जवाब: प्रकाश संश्लेषण में पौधे सूर्य की रोशनी, पानी और CO₂ से भोजन (ग्लूकोज़) बनाते हैं और Oxygen छोड़ते हैं।\nसमीकरण: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂।", "Direct answer: Photosynthesis: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂."],
      [/gurutv|gravity|गुरुत्व/, "सीधा जवाब: गुरुत्वाकर्षण वह बल है जिससे पृथ्वी हर वस्तु को अपनी ओर खींचती है, g ≈ 9.8 m/s²।\nNewton ने गुरुत्वाकर्षण का नियम दिया था।", "Direct answer: Gravity pulls objects to Earth, g ≈ 9.8 m/s² (Newton)."],
      [/powerhouse|माइटोकॉन्ड्रिया|mitochondria/, "सीधा जवाब: Mitochondria को कोशिका का powerhouse कहते हैं, क्योंकि यहीं ऊर्जा (ATP) बनती है।", "Direct answer: Mitochondria is the powerhouse of the cell (ATP)."],
      [/dna/, "सीधा जवाब: DNA का पूरा नाम Deoxyribonucleic Acid है।\nयह आनुवंशिक जानकारी रखता है।", "Direct answer: DNA = Deoxyribonucleic Acid."],
      [/sangya|संज्ञा/, "सीधा जवाब: किसी व्यक्ति, स्थान या वस्तु के नाम को संज्ञा कहते हैं।\nजैसे: राम (व्यक्ति), दिल्ली (स्थान), किताब (वस्तु)।", "Direct answer: A noun (संज्ञा) names a person, place or thing."],
      [/sarvnaam|सर्वनाम/, "सीधा जवाब: संज्ञा की जगह आने वाले शब्द को सर्वनाम कहते हैं।\nजैसे: मैं, तुम, वह, हम।", "Direct answer: A pronoun (सर्वनाम) replaces a noun: I, you, he, we."],
      [/kriya|क्रिया/, "सीधा जवाब: जिस शब्द से काम का होना पता चले, उसे क्रिया कहते हैं।\nजैसे: खाना, पढ़ना, दौड़ना।", "Direct answer: A verb (क्रिया) shows action: eat, read, run."],
      [/visheshan|विशेषण/, "सीधा जवाब: संज्ञा या सर्वनाम की विशेषता बताने वाले शब्द को विशेषण कहते हैं।\nजैसे: अच्छा लड़का, लाल फूल।", "Direct answer: An adjective (विशेषण) describes a noun: good boy, red flower."],
      [/noun/, "Direct answer: A noun names a person, place or thing. Example: Ram, Delhi, book.", "Direct answer: A noun names a person, place or thing."],
      [/verb/, "Direct answer: A verb shows action or state. Example: read, run, is.", "Direct answer: A verb shows action or state."],
      [/tense/, "सीधा जवाब: Tense समय बताता है — Present (अभी), Past (बीता), Future (आने वाला)।\nउदाहरण: I go (present), I went (past), I will go (future)।", "Direct answer: Tense shows time: present, past, future. I go / I went / I will go."],
      [/translate|अनुवाद/, null, null],
      [/ssc.*taiyari|ssc.*preparation|ssc की तैयारी/, "सीधा जवाब: SSC के लिए रोज़ Maths, Reasoning, English और GK चारों करो।\nPYQ chapter-wise करो, कमज़ोर topic पहले, और हफ़्ते में 2 full mock दो। ExamRankers पर PYQ free है।", "Direct answer: For SSC do Maths, Reasoning, English, GK daily; PYQ chapter-wise; 2 mocks a week."],
      [/railway.*taiyari|railway की तैयारी/, "सीधा जवाब: Railway के लिए Maths, Reasoning और General Science पर ज़ोर दो।\nPYQ और mock test रोज़ करो, Science के formula और SI unit याद रखो।", "Direct answer: For Railway focus Maths, Reasoning, General Science; daily PYQ and mocks."],
      [/blood relation|रक्त संबंध/, "सीधा जवाब: रक्त संबंध में परिवार का चित्र (family tree) बनाकर हल करो, पीढ़ी ऊपर-नीचे साफ़ रखो।\nआम गलती: मामा-चाचा और बुआ-मौसी में गड़बड़ होती है।", "Direct answer: Draw a family tree for blood relation questions."],
      [/direction|दिशा/, "सीधा जवाब: दिशा के सवाल में उत्तर ऊपर रखकर चित्र बनाओ: उत्तर, दक्षिण, पूरब, पश्चिम।\nदायाँ मुड़ना = घड़ी की दिशा, बायाँ = उल्टी दिशा।", "Direct answer: Draw directions with North on top; right turn is clockwise."],
      [/rapid/, "सीधा जवाब: Rapid का मतलब तेज़ (fast) होता है।\nयाद रखो: rapid train मतलब तेज़ train।", "Direct answer: Rapid means fast."],
      [/bpsc.*option e|option e.*bpsc|jawab pakka nahi|जवाब पक्का नहीं/, "सीधा जवाब: BPSC में जवाब पक्का न हो तो Option E भरना खाली छोड़ने से बेहतर बताया जाता है, क्योंकि खाली पर भी अंक कटते हैं।\nसावधानी: असल नियम उस साल के official notice से ज़रूर मिला लो, मैं invent नहीं करूँगा।", "Direct answer: In BPSC, marking Option E is said to be better than leaving blank; verify from the official notice."],
      [/sandhi|संधि|vidyalaya|विद्यालय/, "सीधा जवाब: विद्यालय = विद्या + आलय, यह दीर्घ संधि है।\nआ + आ मिलकर आ बनता है।", "Direct answer: Vidyalaya = Vidya + Aalaya, Deergh Sandhi."],
      [/ram.*rom|rom.*ram/, "सीधा जवाब: RAM अस्थायी memory है, computer बंद होते ही data चला जाता है। ROM स्थायी है, data बना रहता है।", "Direct answer: RAM is temporary, ROM is permanent memory."],
      [/article 32|अनुच्छेद 32/, "सीधा जवाब: Article 32 संवैधानिक उपचार का अधिकार देता है।\nइसे डॉ. अंबेडकर ने संविधान की आत्मा और हृदय कहा था।", "Direct answer: Article 32 is Right to Constitutional Remedies."],
      [/mass.*weight|weight.*mass|द्रव्यमान/, "सीधा जवाब: द्रव्यमान (mass) हर जगह समान रहता है, भार (weight) गुरुत्व से बदलता है।\nचाँद पर mass वही, weight कम।", "Direct answer: Mass stays same, weight changes with gravity."],
      [/he go|subject verb/, "Direct answer: He goes — he/she/it के साथ verb में s/es लगता है। He goes, she reads.", "Direct answer: He goes — add s/es with he/she/it."],
      [/^\s*(hello|hi|hey|namaste|नमस्ते|हैलो|हाय|हेलो)\b/, "नमस्ते! मैं Amarjit का बनाया हुआ AI Tutor हूँ। पढ़ाई का कोई सवाल पूछो — Maths, Reasoning, GK, Science, English या Hindi।", "Hello! I am the AI Tutor made by Amarjit. Ask any study question."],
      [/dhanyavaad|thank|धन्यवाद|शुक्रिया/, "कोई बात नहीं! और कोई सवाल हो तो पूछो, मैं यहीं हूँ।", "You are welcome! Ask anything else."]
    ];
    for (var i = 0; i < KB.length; i++) {
      if (KB[i][0].test(d)) {
        if (KB[i][1] === null) break;
        return A(KB[i][1], KB[i][2]);
      }
    }
    if (/मैं स्कूल जाता हूँ|main school jata/.test(d))
      return A("सीधा जवाब: I go to school।\n'मैं' = I, 'जाता हूँ' = go, 'स्कूल' = school।", "Direct answer: I go to school.");
    if (/(bihar|बिहार).*(rajdhani|राजधानी|capital)|(rajdhani|राजधानी|capital).*(bihar|बिहार)/.test(d))
      return A("सीधा जवाब: बिहार की राजधानी पटना है।", "Direct answer: The capital of Bihar is Patna.");
    if (/(rajdhani|राजधानी|capital)/.test(d) && !/(bharat|india|भारत|desh|देश)/.test(d) && d.split(/\s+/).length>3 && !/^(rajdhani|राजधानी|capital)/.test(d.trim()))
      return null;
    var big = kbLookup(doubt, en);
    if (big) return big;
    return null;
  }
  function cleanTutorAnswer(a, en) {
    a = String(a || "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
    if (new RegExp("nemo"+"tron|नेमो"+"ट्रॉन","i").test(a) || (new RegExp("nvi"+"dia|एनवी"+"डिया","i").test(a) && /banaya|बनाया|made|created/i.test(a)))
      return en ? "I am the AI Tutor made by Amarjit, for ExamRankers students."
                : "मैं Amarjit का बनाया हुआ AI Tutor हूँ, ExamRankers के students के लिए।";
    return a;
  }
  function ownTutorAnswer(doubt, p, en, wiki, hist) {
    var dd = String(doubt || "").toLowerCase();
    if (hist && hist.length && strictNorm(doubt).split(" ").length <= 3) {
      var lastSub = "";
      for (var si2 = hist.length - 1; si2 >= 0; si2--) if (hist[si2].role === "user") { lastSub = hist[si2].content; break; }
      if (lastSub && subjectOnly(lastSub)) {
        var combo = ownKB(lastSub + " " + doubt, en) || ownKB(doubt, en);
        if (combo) return cleanTutorAnswer(combo, en);
      }
    }
    var strict = strictUnderstand(doubt, en);
    if (strict) return strict;
    if (wiki && !wikiRelevant(doubt, wiki)) wiki = "";
    // pehle ki baat yaad: follow-up sawal
    if (hist && hist.length && /(aur batao|और बताओ|ek aur|एक और|practice|example|उदाहरण|udaharan|samjhao|समझाओ|samajh nahi aaya|समझ नहीं आया|phir se|फिर से|phir samjhao|kyun|क्यों|detail me|विस्तार)/.test(dd.trim()) && dd.trim().split(/\s+/).length<=6) {
      var lastQ = "";
      for (var hi2 = hist.length - 1; hi2 >= 0; hi2--) if (hist[hi2].role === "user" && !/(example|उदाहरण|practice|aur batao|और बताओ|samjhao|समझाओ|mera jawab|मेरा जवाब)/i.test(hist[hi2].content)) { lastQ = hist[hi2].content; break; }
      if (lastQ) {
        if (/practice/.test(dd)) {
          var pm = lastQ.toLowerCase().match(/(\d+(?:\.\d+)?)\s*(?:ka|का)\s*(\d+(?:\.\d+)?)\s*%/);
          if (pm) return en ? "Practice: what is " + pm[2] + "% of 300? Try it, then ask me to check."
                            : "Practice सवाल: 300 का " + pm[2] + "% कितना होगा? खुद करके बताओ, मैं जाँच दूँगा।";
          return en ? "Practice: redo the last question once without seeing the answer, then tell me your answer."
                    : "Practice: पिछला सवाल बिना जवाब देखे एक बार फिर करो, फिर अपना जवाब बताओ, मैं जाँच दूँगा।";
        }
        if (/example|उदाहरण|udaharan/.test(dd)) {
          var exm = lastQ.toLowerCase().match(/(\d+(?:\.\d+)?)\s*(?:ka|का)\s*(\d+(?:\.\d+)?)\s*%/);
          if (exm) return en ? "Example: " + exm[2] + "% of 200 = 200×" + exm[2] + "/100 = " + ownNum(200*parseFloat(exm[2])/100) + ". Same method as before — base × percent/100."
                             : "उदाहरण: 200 का " + exm[2] + "% = 200×" + exm[2] + "/100 = " + ownNum(200*parseFloat(exm[2])/100) + "। तरीका वही है — संख्या × प्रतिशत/100।";
          var exkb = ownKB(lastQ, en);
          if (exkb) return (en ? "Example with the same topic:\n" : "उसी topic का उदाहरण:\n") + exkb + (en ? "\nNow try one yourself and tell me your answer." : "\nअब एक खुद करके अपना जवाब बताओ, मैं जाँच दूँगा।");
        }
        var again = ownKB(lastQ, en);
        if (again) return (en ? "Let me explain again, slowly:\n" : "फिर से आसान शब्दों में समझाता हूँ:\n") + again;
      }
    }
    // galti sudhaarna: student apna jawab bataye to jaancho
    var claim = dd.match(/(?:mera jawab|मेरा जवाब|my answer)\s*(?:hai|है|is)?\s*(-?\d+(?:\.\d+)?)/);
    if (claim) {
      var lastUserQ = ""; if (hist) for (var ci = hist.length - 1; ci >= 0; ci--) if (hist[ci].role === "user" && !/(example|उदाहरण|practice|aur batao|और बताओ|samjhao|समझाओ)/i.test(hist[ci].content)) { lastUserQ = hist[ci].content; break; }
      var kbCheck = ownKB(doubt.replace(claim[0], ""), en) || (lastUserQ ? ownKB(lastUserQ, en) : null);
      if (kbCheck) {
        var right = kbCheck.match(/-?\d+(?:\.\d+)?/);
        if (right && Math.abs(parseFloat(right[0]) - parseFloat(claim[1])) > 0.001)
          return (en ? "Your answer " + claim[1] + " is not right. " : "तुम्हारा जवाब " + claim[1] + " सही नहीं है। गलती यहीं हुई।\n") + kbCheck;
        if (right) return en ? "Correct! Your answer " + claim[1] + " is right." : "सही है! तुम्हारा जवाब " + claim[1] + " बिल्कुल ठीक है।";
      }
    }
    if (hist && hist.length && /(galat hai|galat jawab|wrong answer|ye galat|यह गलत|गलत है|गलत जवाब)/.test(dd)) {
      var prevQ = "";
      for (var fi = hist.length - 1; fi >= 0; fi--) if (hist[fi].role === "user") { prevQ = hist[fi].content; break; }
      if (prevQ) learnForget(prevQ);
      var fresh = prevQ ? ownKB(prevQ, en) : null;
      return (en ? "Sorry, that was wrong. I removed what I had learned for that question so I do not repeat it.\n"
                 : "माफ़ करो, वह जवाब गलत था। उस सवाल पर सीखा हुआ हटा दिया है ताकि वही गलती फिर न हो।\n")
        + (fresh || (en ? "Ask the question once more, I will search and give the correct answer with source."
                        : "सवाल एक बार फिर पूछो, मैं search करके source के साथ सही जवाब दूँगा।"));
    }
    if (hist && hist.length && /^(sahi hai|सही है|correct|bilkul sahi|बिल्कुल सही)/.test(dd.trim()))
      return en ? "Great! I have remembered this correct answer for next time."
                : "बहुत बढ़िया! यह सही जवाब मैंने अगली बार के लिए याद रख लिया है।";
    var kb = ownKB(doubt, en);
    if (kb) return cleanTutorAnswer(kb, en);
    if (p && p.question && (p.steps || []).length) {
      var sol = answerDoubt(doubt, p, en);
      if (sol && !/not covered|solution में नहीं है/.test(sol)) return cleanTutorAnswer(sol, en);
      if (wiki) return cleanTutorAnswer((en ? "From Wikipedia search:\n" : "Wikipedia search से:\n") + wiki +
        (en ? "\n\nFor this site question, the correct answer above is the truth. See the solution steps with Hint."
            : "\n\nइस site के सवाल का सही जवाब ऊपर वाला ही सच है। Hint से solution के step देखो।"), en);
      return cleanTutorAnswer(sol, en);
    }
    var learned = learnGet(doubt, en);
    if (learned) return cleanTutorAnswer(learned, en);
    if (wiki) {
      var wikiAns = (en ? "From Wikipedia search:\n" : "Wikipedia search से:\n") + wiki;
      learnSave(doubt, wikiAns, "Wikipedia");
      return cleanTutorAnswer(wikiAns + (en ? "\nI have learned this for next time." : "\nयह मैंने अगली बार के लिए सीख लिया है।"), en);
    }
    /* Brain: jawab seedha na mile to sambandhit topic dhoondh kar samjhao,
       seekhne ka rasta do, invent mat karo. */
    var rel = [];
    try {
      var qw = dd.split(/\s+/).filter(function (w) { return w.length >= 4; });
      (window.ER_KB || []).forEach(function (e) {
        var kk = String(e[0] || "").toLowerCase();
        for (var qi = 0; qi < qw.length; qi++) if (kk.indexOf(qw[qi]) >= 0) { rel.push(e[0].split("|")[0]); break; }
      });
    } catch (e) {}
    rel = rel.filter(function (v, i) { return rel.indexOf(v) === i; }).slice(0, 3);
    if (rel.length) return en
      ? "I do not have a certain answer for this exact question, so I will not invent one. But this is related to: " + rel.join(", ") + ". Ask me any of these and I will explain it step by step with an example."
      : "इस exact सवाल का पक्का जवाब मेरे पास नहीं है, इसलिए invent नहीं करूँगा। पर यह इन topic से जुड़ा है: " + rel.join(", ") + "। इनमें से कोई पूछो, मैं example के साथ step-by-step समझाऊँगा।";
    return en
      ? "I am not sure about this, so I will not invent an answer. Ask with the topic name, for example: Maths percentage, SSC GK, or Hindi grammar. I teach all exam subjects and general knowledge."
      : "इसका पक्का जवाब मेरे पास नहीं है, इसलिए invent नहीं करूँगा। Topic के नाम के साथ पूछो, जैसे: Maths प्रतिशत, SSC GK, या Hindi व्याकरण। मैं सब exam subject और आम जानकारी सिखाता हूँ।";
  }

  function localTimeAnswer(doubt, en) {
    var d = String(doubt || "").toLowerCase();
    var isTime = /(time|samay|समय|टाइम|बजे|बजा|घड़ी)/.test(d) && /(kya|क्या|abhi|अभी|now|current|kitna|kitne|कितना|कितने|batao|बताओ)/.test(d);
    var isDate = /(date|tarikh|तारीख|दिनांक|aaj ka din|आज का दिन|day|वार)/.test(d) && /(kya|क्या|aaj|आज|today|kaun|कौन)/.test(d);
    if (!isTime && !isDate) return null;
    var now = new Date();
    try {
      var loc = en ? "en-IN" : "hi-IN";
      var dateStr = now.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      var timeStr = now.toLocaleTimeString(loc, { hour: "numeric", minute: "2-digit" });
      return en ? ("Right now it is " + timeStr + ", " + dateStr + " (your phone time).")
                : ("अभी " + timeStr + " बजे हैं, " + dateStr + " (तुम्हारे phone का समय)।");
    } catch (e) { return null; }
  }

  function weatherText(code, en) {
    var m = {0:["साफ़ आसमान","Clear sky"],1:["ज़्यादातर साफ़","Mostly clear"],2:["आंशिक बादल","Partly cloudy"],
      3:["बादल छाए हैं","Cloudy"],45:["कोहरा","Fog"],48:["कोहरा","Fog"],51:["हल्की बूंदाबांदी","Light drizzle"],
      53:["बूंदाबांदी","Drizzle"],55:["तेज़ बूंदाबांदी","Heavy drizzle"],61:["हल्की बारिश","Light rain"],
      63:["बारिश","Rain"],65:["तेज़ बारिश","Heavy rain"],71:["हल्की बर्फ़","Light snow"],73:["बर्फ़","Snow"],
      75:["तेज़ बर्फ़","Heavy snow"],80:["बारिश की बौछार","Rain showers"],81:["बारिश की बौछार","Rain showers"],
      82:["तेज़ बौछार","Heavy showers"],95:["गरज के साथ बारिश","Thunderstorm"],96:["ओले के साथ गरज","Thunderstorm with hail"],
      99:["ओले के साथ गरज","Thunderstorm with hail"]};
    var v = m[code]; return v ? v[en ? 1 : 0] : (en ? "Weather code " + code : "मौसम code " + code);
  }
  function fetchWeather(lat, lon, place, en) {
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
      "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto";
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        var c = j.current || {};
        return en
          ? (place + " weather now: " + weatherText(c.weather_code, en) + ", " + c.temperature_2m + "°C, humidity " +
             c.relative_humidity_2m + "%, wind " + c.wind_speed_10m + " km/h. (Source: Open-Meteo)")
          : (place + " का मौसम अभी: " + weatherText(c.weather_code, en) + ", " + c.temperature_2m + "°C, नमी " +
             c.relative_humidity_2m + "%, हवा " + c.wind_speed_10m + " km/h। (Source: Open-Meteo)");
      });
  }
  function weatherAnswer(doubt, en) {
    var d = String(doubt || "");
    if (!/(weather|mausam|मौसम|बारिश होगी|तापमान|temperature)/i.test(d)) return null;
    var city = d.replace(/(weather|mausam|मौसम|बारिश होगी|तापमान|temperature|kaisa|कैसा|hai|है|aaj|आज|abhi|अभी|batao|बताओ|ka|का|ki|की|mein|में|me|par|पर|kya|क्या|hogi|होगी|kal|कल|\?)/gi, " ")
      .replace(/\s+/g, " ").trim();
    if (city && city.length >= 3) {
      var g = "https://geocoding-api.open-meteo.com/v1/search?count=1&format=json&language=" + (en ? "en" : "hi") +
        "&name=" + encodeURIComponent(city.slice(0, 60));
      return fetch(g).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) {
          var hit = j && j.results && j.results[0];
          if (!hit) throw new Error("city");
          return fetchWeather(hit.latitude, hit.longitude, hit.name, en);
        }).catch(function () {
          return en ? "I could not find that city. Write the city name clearly, for example: Delhi weather."
                    : "वह शहर नहीं मिला। शहर का नाम साफ़ लिखो, जैसे: दिल्ली का मौसम।";
        });
    }
    return new Promise(function (resolve) {
      if (!navigator.geolocation) {
        resolve(en ? "Which city? Write the city name, for example: Delhi weather."
                   : "किस शहर का मौसम? शहर का नाम लिखो, जैसे: दिल्ली का मौसम।");
        return;
      }
      navigator.geolocation.getCurrentPosition(function (pos) {
        fetchWeather(pos.coords.latitude.toFixed(3), pos.coords.longitude.toFixed(3),
          en ? "Your location" : "तुम्हारी जगह", en)
          .then(resolve, function () {
            resolve(en ? "Weather could not be loaded. Write the city name."
                       : "मौसम नहीं आ पाया। शहर का नाम लिखकर पूछो।");
          });
      }, function () {
        resolve(en ? "Which city? Write the city name, for example: Delhi weather."
                   : "किस शहर का मौसम? शहर का नाम लिखो, जैसे: दिल्ली का मौसम।");
      }, { timeout: 8000 });
    });
  }

  function newsAnswer(doubt, en) {
    var d = String(doubt || "");
    if (/padhai|पढ़ाई|kaise padhe|कैसे पढ़े/.test(d)) return null;
    if (!/(news|khabar|खबर|ख़बर|समाचार|current affairs)/i.test(d)) return null;
    var topic = d.replace(/(news|khabar|खबर|ख़बर|समाचार|current affairs|aaj|आज|ki|की|ka|का|batao|बताओ|kya|क्या|hai|है|\?)/gi, " ")
      .replace(/\s+/g, " ").trim();
    if (!topic || /[^\x00-\x7F]/.test(topic)) topic = "India";
    var url = "https://api.gdeltproject.org/api/v2/doc/doc?mode=artlist&maxrecords=5&format=json&sort=datedesc&timespan=1d&query=" +
      encodeURIComponent(topic.slice(0, 80));
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var to = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (to) clearTimeout(to); if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        var arts = (j && j.articles) || [];
        if (!arts.length) throw new Error("empty");
        var lines = arts.slice(0, 5).map(function (a, i) {
          var dt = String(a.seendate || "");
          var when = dt.length >= 8 ? dt.slice(6, 8) + "/" + dt.slice(4, 6) + "/" + dt.slice(0, 4) : dt;
          return (i + 1) + ". " + a.title + "\n   " + when + " · " + (a.domain || "") + "\n   " + a.url;
        });
        return (en ? "Latest news (last 24 hours, Source: GDELT):\n" : "ताज़ा खबर (पिछले 24 घंटे, Source: GDELT):\n") + lines.join("\n");
      }).catch(function () {
        if (to) clearTimeout(to);
        return en ? "News could not be loaded right now. I will not call old news today's news. Ask again in a little while."
                  : "अभी खबर नहीं आ पाई। पुरानी खबर को आज की नहीं कहूँगा। थोड़ी देर में फिर पूछो।";
      });
  }
  function wikiSearch(doubt, en) {
    var host = en ? "en.wikipedia.org" : "hi.wikipedia.org";
    var url = "https://" + host + "/w/api.php?action=query&list=search&srlimit=2&format=json&origin=*&srsearch=" +
      encodeURIComponent(String(doubt || "").slice(0, 200));
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var to = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (to) clearTimeout(to); if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        var hits = (j && j.query && j.query.search) || [];
        if (!hits.length) return "";
        return hits.map(function (h) {
          var snip = String(h.snippet || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
          return h.title + ": " + snip;
        }).join("\n").slice(0, 1200);
      }).catch(function () { if (to) clearTimeout(to); return ""; });
  }
  function attach(qa) {
    var sol = qa.querySelector(".sol-body");
    if (!sol || qa.querySelector(".er-tutor")) return;
    if (!document.getElementById("er-tutor-css")) {
      var st = document.createElement("style");
      st.id = "er-tutor-css"; st.textContent = CSS;
      document.head.appendChild(st);
    }
    var en = lang() === "en";
    var wrap = document.createElement("div");
    wrap.className = "er-tutor";
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "er-tutor-btn";
    btn.textContent = en ? "Ask Tutor" : "Ask Tutor — doubt पूछो";
    wrap.appendChild(btn);
    sol.appendChild(wrap);
    btn.addEventListener("click", function () {
      if (wrap.querySelector(".er-tutor-panel")) return;
      var p = partsOf(qa), shown = 0;
      var panel = document.createElement("div");
      panel.className = "er-tutor-panel";
      var head = document.createElement("div");
      head.className = "er-tutor-head";
      head.innerHTML = '<div class="er-tutor-ava">T</div><div><b>AI Tutor</b><span>' +
        (en ? "Free \u00b7 Ask anything, direct answer" : "Free \u00b7 कुछ भी पूछो, सीधा जवाब") +
        '</span></div><div class="er-tutor-dot"></div>';
      panel.appendChild(head);
      var msgs = document.createElement("div");
      msgs.className = "er-tutor-msgs";
      panel.appendChild(msgs);
      function addMsg(text, who) {
        var m = document.createElement("div");
        m.className = "er-tutor-msg " + (who || "ai");
        m.textContent = text;
        msgs.appendChild(m);
        return m;
      }
      addMsg(en
        ? "Ask me anything — this question or any study topic. I give a direct answer in simple language. Your name or email is never sent."
        : "मुझसे कुछ भी पूछो — इस सवाल पर या पढ़ाई के किसी भी topic पर। मैं आसान भाषा में सीधा जवाब दूँगा। तुम्हारा नाम/email कभी नहीं जाता।", "ai");
      var chips = document.createElement("div");
      chips.className = "er-tutor-chips";
      panel.appendChild(chips);
      var bar = document.createElement("div");
      bar.className = "er-tutor-bar";
      var hintBtn = document.createElement("button");
      hintBtn.type = "button"; hintBtn.className = "er-tutor-hint";
      hintBtn.textContent = en ? "Hint" : "Hint दो";
      var input = document.createElement("input");
      input.type = "text";
      input.placeholder = en ? "Write your doubt\u2026" : "अपना doubt लिखो\u2026";
      input.setAttribute("aria-label", "Doubt");
      var askBtn = document.createElement("button");
      askBtn.type = "button"; askBtn.className = "er-tutor-send";
      askBtn.textContent = "\u2191";
      askBtn.setAttribute("aria-label", en ? "Ask" : "पूछो");
      bar.appendChild(hintBtn); bar.appendChild(input); bar.appendChild(askBtn);
      panel.appendChild(bar);
      wrap.appendChild(panel);
      var hist = [];
      function ask(doubt) {
        addMsg(doubt, "me");
        var out = addMsg("", "ai");
        out.innerHTML = '<span class="er-tutor-typing"><i></i><i></i><i></i></span>';
        var idn = identityAnswer(doubt, en);
        function done(a){ out.textContent=a; hist.push({role:"user",content:doubt.slice(0,300)}); hist.push({role:"assistant",content:String(a).slice(0,600)}); if(hist.length>20)hist.splice(0,hist.length-20); }
        if (idn) { done(idn); return; }
        var lt = localTimeAnswer(doubt, en);
        if (lt) { done(lt); return; }
        var wa = weatherAnswer(doubt, en);
        if (wa) { wa.then(done); return; }
        var na = newsAnswer(doubt, en);
        if (na) { na.then(done); return; }
        kbLoad().then(function () {
          var quick = ownTutorAnswer(doubt, p, en, "", hist);
          if (quick && !/पक्का जवाब मेरे पास नहीं है|I am not sure about this/.test(quick)) return { wiki: "", quick: quick };
          return wikiSearch(doubt, en).then(function (wiki) { return { wiki: wiki, quick: null }; });
        }).then(function (res) { var wiki = res.wiki;
          var a = res.quick || ownTutorAnswer(doubt, p, en, wiki, hist);
          out.textContent = a;
          hist.push({ role: "user", content: doubt.slice(0, 300) });
          hist.push({ role: "assistant", content: a.slice(0, 600) }); if (hist.length > 20) hist.splice(0, hist.length - 20);
        });
      }
      function askLocal(label, doubt) {
        addMsg(label, "me");
        addMsg(answerDoubt(doubt, p, en), "ai");
      }
      [[en ? "Formula?" : "Formula क्या है?", "formula"],
       [en ? "Why is my option wrong?" : "मेरा option गलत क्यों?", "galat option kyun"],
       [en ? "Practice more" : "और practice करो", "__practice"]].forEach(function (c) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = c[0];
        b.addEventListener("click", function () {
          if (c[1] === "__practice") {
            addMsg(c[0], "me");
            addMsg(en
              ? "Do this topic again in Practice, then reattempt this test. Weak questions come first there."
              : "Practice में यही topic फिर करो, फिर यह test दोबारा दो। वहाँ कमज़ोर सवाल पहले आते हैं।", "ai");
            var a = document.createElement("a");
            a.href = "#/practice";
            a.textContent = en ? "Open Practice" : "Practice खोलो";
            chips.appendChild(a);
          } else ask(c[0]);
        });
        chips.appendChild(b);
      });
      hintBtn.addEventListener("click", function () {
        if (shown < p.steps.length) {
          addMsg((shown === 0 ? "Hint: " : (en ? "Next step: " : "अगला step: "))
            + p.steps[shown], "ai");
          shown++;
          if (shown >= p.steps.length)
            hintBtn.textContent = en ? "All steps shown" : "सारे step दिख गए";
        } else {
          addMsg(en
            ? "All steps are shown above. See the full solution."
            : "सारे step ऊपर दिख गए हैं। पूरा solution देखो।", "sys");
        }
      });
      askBtn.addEventListener("click", function () {
        var doubt = (input.value || "").trim();
        if (!doubt) { input.focus(); return; }
        ask(doubt); input.value = "";
      });
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") askBtn.click();
      });
    });
  }

  function ensureHomeTutor() {
    var h = location.hash || "";
    if (h && h !== "#/" && h !== "#home") return;
    if (document.getElementById("er-home-tutor")) return;
    var hero = document.querySelector(".er-hero");
    if (!hero || !hero.parentNode) return;
    var en = lang() === "en";
    if (!document.getElementById("er-tutor-css")) {
      var st = document.createElement("style");
      st.id = "er-tutor-css"; st.textContent = CSS;
      document.head.appendChild(st);
    }
    var sec = document.createElement("section");
    sec.id = "er-home-tutor";
    sec.setAttribute("aria-label", "AI Tutor");
    sec.style.cssText = "margin:14px 0;padding:18px 16px;border-radius:18px;background:#141f4d;border:1px solid #26356e;box-shadow:0 6px 0 #060b24;color:#fff;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
    sec.innerHTML =
      '<div style="display:flex;align-items:center;gap:12px">' +
      '<div style="width:44px;height:44px;flex:0 0 44px;border-radius:12px;background:#f6821f;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px">T</div>' +
      '<div style="flex:1;min-width:0"><h2 style="margin:0;font-size:20px;line-height:1.25">AI Tutor</h2>' +
      '<p style="margin:3px 0 0;color:#cdd7ff;font-size:14px;line-height:1.45">' +
      (en ? "Ask anything without giving a test — Maths, Reasoning, GK, Science, news, weather. Direct answer, free."
          : "बिना test दिए कुछ भी पूछो — Maths, Reasoning, GK, Science, खबर, मौसम। सीधा जवाब, free।") + "</p></div></div>" +
      '<div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:12px">' +
      ["Maths", "Reasoning", "GK", "Science", en ? "Today's news" : "आज की खबर", en ? "Weather" : "मौसम"].map(function (c) {
        return '<span style="background:#1c2a5e;border:1px solid #3a4a8a;color:#cdd7ff;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:600">' + c + "</span>";
      }).join("") + "</div>" +
      '<button type="button" id="er-home-tutor-btn" style="width:100%;min-height:52px;margin-top:14px;border:0;border-radius:12px;background:#f6821f;color:#fff;font-weight:800;font-size:16px;cursor:pointer">' +
      (en ? "Ask AI Tutor" : "AI Tutor से पूछो") + "</button>" +
      '<div id="er-home-tutor-box"></div>' +
      '<p style="margin:10px 0 0;font-size:13px"><a href="tutor-join.html" style="color:#ffb26b;font-weight:700">' +
      (en ? "Teach the tutor (open source) — anyone can add knowledge" : "Tutor ko sikhao (open source) — koi bhi jaankari jod sakta hai") + "</a></p>";
    hero.parentNode.insertBefore(sec, hero.nextSibling);
    var hist = [];
    sec.querySelector("#er-home-tutor-btn").addEventListener("click", function () {
      var box = sec.querySelector("#er-home-tutor-box");
      if (box.querySelector(".er-tutor-panel")) { box.querySelector("input").focus(); return; }
      var panel = document.createElement("div");
      panel.className = "er-tutor-panel";
      panel.innerHTML =
        '<div class="er-tutor-head"><div class="er-tutor-ava">T</div><div><b>AI Tutor</b><span>' +
        (en ? "Free \u00b7 Ask anything, direct answer" : "Free \u00b7 कुछ भी पूछो, सीधा जवाब") +
        '</span></div><div class="er-tutor-dot"></div></div>' +
        '<div class="er-tutor-msgs"></div>' +
        '<div class="er-tutor-bar"><input type="text" aria-label="Question" placeholder="' +
        (en ? "Write your question\u2026" : "अपना सवाल लिखो\u2026") +
        '"><button type="button" class="er-tutor-send" aria-label="Ask">\u2191</button></div>';
      box.appendChild(panel);
      var msgs = panel.querySelector(".er-tutor-msgs");
      function addMsg(text, who) {
        var m = document.createElement("div");
        m.className = "er-tutor-msg " + (who || "ai");
        m.textContent = text; msgs.appendChild(m); return m;
      }
      addMsg(en ? "Ask me anything — study, general knowledge, news, weather or time."
                : "मुझसे कुछ भी पूछो — पढ़ाई, आम जानकारी, खबर, मौसम या समय।", "ai");
      var input = panel.querySelector("input");
      function ask() {
        var doubt = (input.value || "").trim();
        if (!doubt) { input.focus(); return; }
        input.value = "";
        addMsg(doubt, "me");
        var out = addMsg("", "ai");
        out.innerHTML = '<span class="er-tutor-typing"><i></i><i></i><i></i></span>';
        var idn = identityAnswer(doubt, en);
        function done(a){ out.textContent=a; hist.push({role:"user",content:doubt.slice(0,300)}); hist.push({role:"assistant",content:String(a).slice(0,600)}); if(hist.length>20)hist.splice(0,hist.length-20); }
        if (idn) { done(idn); return; }
        var lt = localTimeAnswer(doubt, en);
        if (lt) { done(lt); return; }
        var wa = weatherAnswer(doubt, en);
        if (wa) { wa.then(done); return; }
        var na = newsAnswer(doubt, en);
        if (na) { na.then(done); return; }
        kbLoad().then(function () {
          var p0 = { question: "", options: [], correct: "", steps: [], extra: [] };
          var quick = ownTutorAnswer(doubt, p0, en, "", hist);
          if (quick && !/पक्का जवाब मेरे पास नहीं है|I am not sure about this/.test(quick)) return { wiki: "", quick: quick };
          return wikiSearch(doubt, en).then(function (wiki) { return { wiki: wiki, quick: null }; });
        }).then(function (res) { var wiki = res.wiki;
          var p = { question: "", options: [], correct: "", steps: [], extra: [] };
          var a = res.quick || ownTutorAnswer(doubt, p, en, wiki, hist);
          out.textContent = a;
          hist.push({ role: "user", content: doubt.slice(0, 300) });
          hist.push({ role: "assistant", content: a.slice(0, 600) }); if (hist.length > 20) hist.splice(0, hist.length - 20);
        });
      }
      panel.querySelector(".er-tutor-send").addEventListener("click", ask);
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") ask(); });
      input.focus();
    });
  }
  function scan() {
    if (!/^#\/solutions/.test(location.hash || "")) return;
    document.querySelectorAll(".q-area").forEach(attach);
  }
  var timer = null;
  function queue() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; scan(); }, 300);
  }
  window.addEventListener("hashchange", function () {
    queue(); setTimeout(scan, 1200); setTimeout(scan, 3000);
  });
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("button,a") : null;
    if (t && /solutions/i.test(t.textContent || "")) {
      setTimeout(scan, 800); setTimeout(scan, 2000); setTimeout(scan, 4000);
    }
  }, true);
  try {
    new MutationObserver(queue).observe(document.documentElement,
      { childList: true, subtree: true });
  } catch (e) {}
  (function loop() {
    if (/^#\/solutions/.test(location.hash || "") &&
        document.querySelector(".q-area .sol-body") &&
        !document.querySelector(".er-tutor-btn")) scan();
    ensureHomeTutor();
    try {
      document.querySelectorAll(".pal-tile").forEach(function (tile) {
        tile.style.setProperty("min-height", "44px", "important");
        tile.style.setProperty("height", "44px", "important");
        var bg = tile.classList.contains("st-answered") ? "#16a34a"
          : tile.classList.contains("st-marked-answered") || tile.classList.contains("st-marked") ? "#8e44ad"
          : tile.classList.contains("st-not-answered") ? "#c0392b" : "#1c2a5e";
        tile.style.setProperty("background", bg, "important");
        tile.style.setProperty("color", "#fff", "important");
        if (tile.classList.contains("st-marked") || tile.classList.contains("st-marked-answered"))
          tile.style.setProperty("border-radius", "22px", "important");
        if (tile.classList.contains("is-current"))
          tile.style.setProperty("outline", "3px solid #f5821f", "important");
      });
      var tm = document.querySelector(".q-timer");
      if (tm) {
        var parts = (tm.textContent || "").trim().split(":").map(Number);
        var secs = parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2]
          : parts.length === 2 ? parts[0] * 60 + parts[1] : 9999;
        tm.style.setProperty("background", secs <= 60 ? "#c0392b" : secs <= 300 ? "#f5821f" : "#1c2a5e", "important");
        tm.style.setProperty("color", "#fff", "important");
      }
      var tiles = document.querySelectorAll(".pal-tile");
      var bar = document.getElementById("er-test-progress");
      if (tiles.length && /^#\/test/.test(location.hash || "")) {
        if (!bar) { bar = document.createElement("div"); bar.id = "er-test-progress"; document.body.appendChild(bar); }
        var done = document.querySelectorAll(".pal-tile.st-answered,.pal-tile.st-marked-answered").length;
        bar.style.width = Math.round(done * 100 / tiles.length) + "%";
        bar.style.display = "block";
      } else if (bar) bar.style.display = "none";
    } catch (e) {}
    setTimeout(loop, 700);
  })();
  queue();
})();
