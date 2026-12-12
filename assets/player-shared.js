/* ExamRankers test/tools shared helpers (13 Dec 2026 speed split).
   Ye helper pehle app.js mein the aur har page par parse hote the,
   jabki inka bulawa sirf test (test-ui.js) aur tools (tools-ui.js)
   se aata hai. Ab ye file un dono se pehle lazy load hoti hai
   (erLoadPlayerShared), pehla page halka rehta hai.
   Naya test/tools helper yahan jodo; home/shell ka code app.js mein. */
      function saveLastResult(r) {
        try { sessionStorage.setItem(LAST_RESULT_KEY, JSON.stringify({ testId: r.testId, attemptedAt: r.attemptedAt })); } catch (e) {}
      }
      function bankYearCounts(items) {
        var counts = {}, years = [], total = 0;
        (items || []).forEach(function (it) {
          var y = paperYear(it.c);
          if (!y) return;
          if (!counts[y]) { counts[y] = 0; years.push(y); }
          counts[y]++; total++;
        });
        years.sort(function (a, b) { return b - a; });
        return { years: years, counts: counts, total: total };
      }
      function bankYearQuestions(items, year) {
        var q = 0;
        (items || []).forEach(function (it) {
          if (year && paperYear(it.c) !== year) return;
          q += (it.c.questions ? it.c.questions.length : 0);
        });
        return q;
      }
      function bankYearLine(items) {
        var yc = bankYearCounts(items);
        if (!yc.years.length) return "";
        return yc.years.map(function (y) { return y + ' (<span class="num">' + yc.counts[y] + '</span>)'; }).join(' · ');
      }
      function bankAllYears() {
        var counts = {}, years = [], total = 0;
        CATEGORIES.forEach(function (c) {
          if (c.id.indexOf("-an-") !== -1) return;
          var y = paperYear(c);
          if (!y) return;
          if (!counts[y]) { counts[y] = 0; years.push(y); }
          counts[y]++; total++;
        });
        years.sort(function (a, b) { return b - a; });
        return { years: years, counts: counts, total: total };
      }
      function bankYearChipsHtml(years, counts, activeYear) {
        if (!years || !years.length) return "";
        var h = '<div class="bank-year-chips" role="group" aria-label="साल चुनें">';
        h += '<button class="bank-year-chip' + (!activeYear ? ' is-active' : '') + '" type="button" data-pyq-year-chip="">सभी साल</button>';
        years.forEach(function (y) {
          h += '<button class="bank-year-chip' + (activeYear === y ? ' is-active' : '') + '" type="button" data-pyq-year-chip="' + y + '">' + y + ' · <span class="num">' + counts[y] + '</span> पेपर</button>';
        });
        return h + '</div>';
      }
      function qEnExp(q) { return q.e_en || q.ee || ""; }
      function stemFigHtml(q, lang) {
        var hi = figSrcs(q.img), en = figSrcs(q.imgE || q.img), list;
        if (lang === "en") list = en;
        else if (lang === "both" && q.imgE && q.imgE !== q.img) list = hi.concat(en.filter(function (x) { return hi.indexOf(x) < 0; }));
        else list = hi.length ? hi : en;
        return list.map(function (src) { return figImgHtml(src, "q-fig", "प्रश्न की आकृति"); }).join("");
      }
      function optFigSrcs(q, oi, lang) {
        var hi = figSrcs(q.oi && q.oi[oi]), en = figSrcs((q.oiE && q.oiE[oi]) || (q.oi && q.oi[oi]));
        if (lang === "en") return en;
        if (lang === "both" && q.oiE && q.oiE[oi] && (!q.oi || q.oiE[oi] !== q.oi[oi])) return hi.concat(en.filter(function (x) { return hi.indexOf(x) < 0; }));
        return hi.length ? hi : en;
      }
      function optFigHtml(q, oi, lang, letter) {
        return optFigSrcs(q, oi, lang).map(function (src) { return figImgHtml(src, "opt-img", "विकल्प " + (letter || "") + " की आकृति"); }).join("");
      }
      function qBothStemHtml(hi, en) {
        if (sameLangText(hi, en)) {
          return '<p class="q-text">' + esc(normLangText(hi) ? hi : en) + '</p>';
        }
        if (String(hi || "").length + String(en || "").length > 700) {
          return '<p class="q-text">' + esc(hi) + '</p>' +
            '<p class="q-text q-passage-en"><span class="lang-slash" aria-hidden="true">/</span> ' +
            '<span class="q-en-inline" lang="en">' + esc(en) + '</span></p>';
        }
        return '<p class="q-text">' + bilingualHtml(hi, en, "q-en-inline") + '</p>';
      }
      function confPillsHtml(s, i, locked) {
        if (locked) return "";
        var cur = (s.conf && s.conf[i]) || 0;
        return '<div class="conf-row" role="group" aria-label="जवाब कितना पक्का है">' +
          '<span class="conf-q">कितना पक्का है?</span>' +
          [1, 2, 3].map(function (v) {
            return '<button class="conf-pill' + (cur === v ? " is-on" : "") +
              '" data-conf="' + v + '" type="button" aria-pressed="' + (cur === v) + '">' +
              CONF_LBL[v] + "</button>";
          }).join("") + "</div>";
      }
      function starsHtml(rating) {
        var h = '<span class="rate-stars" role="group" aria-label="Rate the Test">';
        for (var k = 1; k <= 5; k++) {
          h += '<button class="star-btn' + (rating >= k ? ' filled' : '') + '" type="button" data-star="' + k + '" aria-label="' + k + ' star">' + TB_ICONS.star + '</button>';
        }
        return h + '</span>';
      }
      function bindStars(getSet) {
        app.querySelectorAll("[data-star]").forEach(function (b) {
          b.addEventListener("click", function () {
            var v = parseInt(b.getAttribute("data-star"), 10);
            getSet(v);
            app.querySelectorAll("[data-star]").forEach(function (x) {
              x.classList.toggle("filled", parseInt(x.getAttribute("data-star"), 10) <= v);
            });
          });
        });
      }
      function playerTopbarHtml(t, rating, subText) {
        return '<div class="tb-topbar">' +
          '<button class="tb-back" id="player-back" type="button" aria-label="वापस जाएँ">' + TB_ICONS.back + '</button>' +
          '<div class="tb-title-wrap"><b>Tests</b><span>' + esc(t.name) + (subText ? ' · ' + esc(subText) : '') + '</span></div>' +
          '<div class="tb-top-right">' +
            '<span class="rate-wrap"><span class="rate-label">Rate the Test</span>' + starsHtml(rating || 0) + '</span>' +
            '<button class="fullscreen-btn" id="btn-fullscreen" data-fullscreen-btn type="button" aria-pressed="' + (fsOn ? 'true' : 'false') + '" aria-label="' + (fsOn ? 'Full Screen बंद करें' : 'Full Screen करें') + '" title="' + (fsOn ? 'Exit Full Screen' : 'Full Screen') + '">' + TB_ICONS.expand + '<span class="fs-label">' + (fsOn ? 'Exit Full Screen' : 'Switch Full Screen') + '</span></button>' +
            '<button class="analytics-tab" id="player-analytics" type="button">ANALYTICS</button>' +
          '</div>' +
        '</div>';
      }
      function examSectionsOrdered(ex) {
        if (!ex) return [];
        var list = SECTION_DATA[ex.key];
        if (list) return list.map(function (s) { return [s[0], s[1]]; });
        return ex.sections || [];
      }
      function singleSectionLabel(t) { var k = t ? examKeyOf(t.id) : ""; return (MIXED_EXAM_KEYS.indexOf(k) !== -1) ? "मिश्रित" : "Test"; }
      function origSectionTableHtml(t, r) {
        var rows = origIdxSectionRows(t, r);
        if (!rows) return "";
        var worst = null;
        rows.forEach(function (x) { if (x.st.wrong > 0 && (!worst || x.st.wrong > worst.st.wrong || (x.st.wrong === worst.st.wrong && x.st.acc < worst.st.acc))) worst = x; });
        var trs = rows.map(function (x) {
          return '<tr' + (worst && x.sec.name === worst.sec.name ? ' class="worst-row"' : '') + '><td data-label="Section">' + esc(x.sec.name) + '</td>' +
            '<td data-label="Questions" class="num">' + x.st.q + '</td>' +
            '<td data-label="Attempted" class="num">' + x.st.attempted + '</td>' +
            '<td data-label="Correct" class="num">' + x.st.correct + '</td>' +
            '<td data-label="Incorrect" class="num">' + x.st.wrong + '</td>' +
            '<td data-label="Score" class="num">' + x.st.score + '</td>' +
            '<td data-label="Accuracy" class="num">' + x.st.acc + '%</td>' +
            '<td data-label="Time" class="num">' + fmtClock(x.st.time) + '</td></tr>';
        }).join("");
        return '<section class="tb-card"><h2>सेक्शन-वार स्कोर — मूल पेपर के अनुसार</h2>' +
          '<table class="tb-table resp-table"><thead><tr><th>Section</th><th>Questions</th><th>Attempted</th><th>Correct</th><th>Incorrect</th><th>Score</th><th>Accuracy</th><th>Time</th></tr></thead><tbody>' + trs + '</tbody></table>' +
          (worst ? '<p class="worst-line">सबसे ज़्यादा गलती: <b>' + esc(worst.sec.name) + '</b> — <span class="num">' + worst.st.wrong + '</span> गलत · एक्यूरेसी <span class="num">' + worst.st.acc + '%</span></p>' + bmWorstSectionBtnHtml(t, worst) : '') +
          '</section>';
      }
      function sectionIndexOf(t, qi) { var secs = getSections(t); for (var k = 0; k < secs.length; k++) { if (qi >= secs[k].from && qi <= secs[k].to) return k; } return 0; }
      function worstSectionOf(t, r) {
        var secs = getSections(t);
        if (!secs || secs.length <= 1) return null;
        var worst = null;
        secs.forEach(function (sec) {
          var st = sectionStats(t, r, sec);
          if (st.wrong > 0 && (!worst || st.wrong > worst.st.wrong || (st.wrong === worst.st.wrong && st.acc < worst.st.acc))) worst = { sec: sec, st: st };
        });
        return worst;
      }
      function maxTimeLineHtml(t, r) {
        var m = maxSectionTime(t, r);
        if (!m) return "";
        return '<p class="worst-line">सबसे ज़्यादा समय: <b>' + esc(m.sec.name) + '</b> — <span class="num">' + fmtClock(m.time) + '</span> · कुल समय का <span class="num">' + Math.round(m.time / m.total * 100) + '%</span></p>';
      }
      function slowestHtml(t, r) {
        if (!Array.isArray(r.qTimes)) return "";
        var rows = [];
        t.questions.forEach(function (q, i) {
          var tm = r.qTimes[i] || 0;
          if (tm > 0 && !q.del) rows.push({ i: i, tm: tm, q: q });
        });
        if (rows.length < 3) return "";
        rows.sort(function (a, b) { return b.tm - a.tm; });
        var top = rows.slice(0, 5);
        var trs = top.map(function (x) {
          var ans = r.answers ? r.answers[x.i] : -1;
          var st = ans == null || ans < 0 ? "छूटा" : (ans === x.q.a ? "सही" : "गलत");
          return '<tr><td data-label="सवाल" class="num">Q.' + (x.i + 1) + '</td>' +
            '<td data-label="समय" class="num">' + fmtTime(x.tm) + '</td>' +
            '<td data-label="नतीजा"><span class="slow-st">' + st + '</span></td></tr>';
        }).join("");
        return '<section class="tb-card"><h2>सबसे धीमे 5 सवाल</h2>' +
          '<p class="card-sub">सबसे ज़्यादा समय वाले सवाल।</p>' +
          '<table class="tb-table resp-table slowest-table"><thead><tr><th>सवाल</th><th>समय</th><th>नतीजा</th></tr></thead><tbody>' + trs + '</tbody></table></section>';
      }
      function sectionTimeHtml(t, r) {
        var secs = getSections(t);
        if (!secs || secs.length < 2) return "";
        var total = 0, rows = [];
        secs.forEach(function (sec) { var st = sectionStats(t, r, sec); total += st.time; rows.push({ sec: sec, st: st }); });
        if (total <= 0) return "";
        var m = maxSectionTime(t, r);
        var trs = rows.map(function (x) {
          var pct = Math.round(x.st.time / total * 100);
          var avgTxt = x.st.attempted > 0 ? fmtTime(Math.round(x.st.time / x.st.attempted)) : "—";
          return '<tr' + (m && x.sec.name === m.sec.name ? ' class="worst-row"' : '') + '><td data-label="Section">' + esc(x.sec.name) + '</td>' +
            '<td data-label="समय" class="num">' + fmtClock(x.st.time) + '</td>' +
            '<td data-label="कुल समय का %" class="num">' + pct + '%</td>' +
            '<td data-label="प्रति सवाल" class="num">' + avgTxt + '</td></tr>';
        }).join("");
        return '<section class="tb-card"><h2>सेक्शन-वार समय</h2>' +
          '<table class="tb-table resp-table"><thead><tr><th>Section</th><th>समय</th><th>कुल समय का %</th><th>प्रति सवाल</th></tr></thead><tbody>' + trs + '</tbody></table>' +
          maxTimeLineHtml(t, r) +
          '<p class="yct-note">सवाल पर लगा समय।</p></section>';
      }
      function yctWeakChapters() {
        var latest = {};
        attempts.forEach(function (r) {
          if (!r.testId || (r.testId.indexOf("yct-") !== 0 && !erChapterKindOf(r.testId))) return;
          if (!latest[r.testId] || (r.attemptedAt || 0) > (latest[r.testId].attemptedAt || 0)) latest[r.testId] = r;
        });
        var byCh = {};
        Object.keys(latest).forEach(function (tid) {
          var r = latest[tid];
          var ch = yctChapterOfId(tid);
          if (!ch) return;
          var t = getTest(tid);
          if (!t) return;
          if (!byCh[ch.chapter]) byCh[ch.chapter] = { label: yctChapterLabel({ c: { name: t.name } }), attempted: 0, correct: 0 };
          byCh[ch.chapter].attempted += (r.correct + r.wrong);
          byCh[ch.chapter].correct += r.correct;
        });
        var rows = Object.keys(byCh).map(function (k) {
          var b = byCh[k];
          return { key: k, label: b.label, attempted: b.attempted, acc: b.attempted ? Math.round(b.correct / b.attempted * 100) : 0 };
        }).filter(function (x) { return x.attempted >= 10; });
        rows.sort(function (a, b) { return a.acc - b.acc || b.attempted - a.attempted; });
        return rows.slice(0, 3);
      }
      function sectionsStripHtml(lang, langLock, filter, filterOpts, t, currentIdx) {
        var langOpts = [["both", "View in Bilingual (हिंदी + English)"], ["hi", "View in केवल हिंदी"], ["en", "View in केवल English"]].map(function (o) {
          return '<option value="' + o[0] + '"' + (lang === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join("");
        var fOpts = filterOpts.map(function (o) {
          return '<option value="' + o[0] + '"' + (filter === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join("");
        var secs = getSections(t);
        var curSec = sectionIndexOf(t, currentIdx || 0);
        var pills = secs.map(function (sec, k) {
          return '<span class="section-pill' + (k === curSec ? ' is-current' : '') + '" data-sec="' + k + '" role="button" tabindex="0">' + esc(sec.name) + '</span>';
        }).join("");
        return '<div class="tb-sections">' +
          '<div><span class="sections-label">SECTIONS</span>' + pills +
          (t && t.sections ? '<button class="yct-submit-sec" id="btn-submit-section" type="button">Submit Section</button>' : '') + '</div>' +
          '<div class="tb-sections-right">' +
            '<select class="view-select" id="player-lang" aria-label="भाषा चुनें / View in language"' + (langLock ? ' disabled' : '') + '>' + langOpts + '</select>' +
            '<select class="view-select" id="player-filter" aria-label="Filter questions">' + fOpts + '</select>' +
          '</div>' +
        '</div>';
      }
      function qpaperPlainHtml(t, lang) {
        var _qpSecs = getSections(t);
        var items = t.questions.map(function (q, qi) {
          var head = "";
          if (_qpSecs.length > 1) {
            for (var _k = 0; _k < _qpSecs.length; _k++) {
              if (_qpSecs[_k].from === qi) head = '<div class="qpaper-sec-head">' + esc(_qpSecs[_k].name) + ' <span class="num">(Q.' + (_qpSecs[_k].from + 1) + '–' + (_qpSecs[_k].to + 1) + ')</span></div>';
            }
          }
          return head + '<div class="qpaper-plain-item"><span class="num">Q.' + (qi + 1) + '</span> ' + qStemHtml(q, lang, t) + stemFigHtml(q, lang) + '</div>';
        }).join("");
        return '<div class="qpaper-plain"><h2>Question Paper</h2>' + items +
          '<div class="qpaper-back-row"><button class="cyan-btn" id="qpaper-back" type="button">Back</button></div></div>';
      }
      function attemptDateStr(ts) {
        if (!ts) return "";
        try {
          return new Date(ts).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
        } catch (e) { return ""; }
      }
      function donutHtml(parts, centreTop, centreSub) {
        var total = 0;
        parts.forEach(function (x) { total += Math.max(0, x.value); });
        var r = 52, circ = 2 * Math.PI * r, off = 0, circles = "";
        circles += '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="#edf1f6" stroke-width="17"/>';
        if (total > 0) {
          parts.forEach(function (x) {
            var v = Math.max(0, x.value);
            if (!v) return;
            var seg = circ * v / total;
            circles += '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="' + x.color + '" stroke-width="17" stroke-dasharray="' + seg + ' ' + (circ - seg) + '" stroke-dashoffset="' + (-off) + '"/>';
            off += seg;
          });
        }
        return '<div class="donut-box"><svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true">' + circles + '</svg>' +
          '<div class="donut-centre"><b class="num">' + centreTop + '</b><span>' + centreSub + '</span></div></div>';
      }
      function resultMeta(r, t) {
        var effQ = r.effQ != null ? r.effQ : (r.correct + r.wrong + r.skipped);
        var attempted = r.correct + r.wrong;
        var pct = r.max > 0 ? Math.max(0, Math.min(100, Math.round(r.score / r.max * 100))) : 0;
        return { effQ: effQ, attempted: attempted, pct: pct };
      }
      function negLostOf(r, t) {
        if (!r || !t || r.mode !== "exam" || !r.wrong || !t.questions) return 0;
        var lost = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
          if (a !== -1 && a !== q.a) lost += (q.neg != null ? q.neg : (t.negEach || 0));
        });
        return Math.round(lost * 100) / 100;
      }
      function startWrongRetry(r, t) {
        var rt = wrongRetryTest(r, t);
        if (!rt) return;
        startTest(rt, "practice", null, r.lang || "both");
      }
      function startSkippedRetry(r, t) {
        var rt = skippedRetryTest(r, t);
        if (!rt) return;
        startTest(rt, "practice", null, r.lang || "both");
      }
      function skippedRetryBtnHtml(r, t) {
        var rt = skippedRetryTest(r, t);
        if (!rt) return "";
        return '<button class="outline-cyan-btn" id="btn-skipped-retry" type="button">छूटे सवाल फिर से <span class="num">(' + rt.questions.length + ')</span></button>';
      }
      function bmResultBtnHtml(t) {
        var pid = (t && t.__srcId) || (t && t.id) || "";
        var n = pid ? ((bmLoad()[pid] || []).length) : 0;
        if (!n) return "";
        return '<button class="outline-cyan-btn" id="btn-bm-retry" type="button">' + TB_ICONS.bookmark + ' बुकमार्क वाले सवाल फिर से <span class="num">(' + n + ')</span></button>';
      }
      function nightToggle() { nightApply(nightSet(!nightGet())); }
      function erSpeakRateSet(r) {
        try { localStorage.setItem("erSpeakRate", String(r)); } catch (e) {}
      }
      function erSpeakToggle() {
        var b = document.getElementById("btn-speak");
        if (erSpeakBusy()) { erSpeakStop(); return; }
        var parts = [];
        var qt = document.querySelector(".player-page .q-text");
        if (qt && qt.textContent.trim()) parts.push(erSpeakNodeText(qt));
        document.querySelectorAll(".player-page .opt-row .opt-text, .player-page .opt .opt-text").forEach(function (el, idx) {
          var tx = erSpeakNodeText(el);
          if (tx) parts.push("विकल्प " + String.fromCharCode(65 + idx) + ". " + tx);
        });
        var sol = document.querySelector(".player-page .feedback .sol");
        if (sol) parts.push("हल। " + erSpeakNodeText(sol));
        if (!parts.length) return;
        erSpeakText(parts.join(". "), b);
      }
      function erSpeakPauseToggle() {
        if (!erSpeakBusy()) return;
        try {
          if (window.speechSynthesis.paused) window.speechSynthesis.resume();
          else window.speechSynthesis.pause();
        } catch (e) {}
        erSpeakPaint();
      }
      function bmHas(pid, qi) {
        if (!pid) return false;
        var m = bmLoad();
        return !!(m[pid] && m[pid].indexOf(qi) !== -1);
      }
      function bmToggle(pid, qi) {
        if (!pid) return false;
        var m = bmLoad();
        var a = m[pid] || [];
        var j = a.indexOf(qi);
        if (j === -1) { a.push(qi); a.sort(function (x, y) { return x - y; }); m[pid] = a; }
        else { a.splice(j, 1); if (a.length) m[pid] = a; else delete m[pid]; }
        bmSave(m);
        return j === -1;
      }
      function mistResultNoteHtml(r) {
        if (!r || !(r.wrong > 0)) return "";
        var c = mistCounts();
        return '<p class="card-sub" style="flex-basis:100%;margin-top:4px;">📓 इस टेस्ट के गलत सवाल तुम्हारी <b>गलती नोटबुक</b> में सहेज लिए गए (कुल <span class="num">' + c.total + '</span>)।</p>';
      }
      function bmWorstSectionBtnHtml(t, worst) {
        if (!worst) return "";
        var pid = (t && t.__srcId) || (t && t.id) || "";
        var n = pid ? bmCountInPaperSection(pid, worst.sec) : 0;
        if (!n) return "";
        return '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">' +
          '<button class="outline-cyan-btn" type="button" data-bm-sec-drill="' + esc(pid) + '" data-bm-sec="' + encodeURIComponent(worst.sec.name) + '">' + TB_ICONS.bookmark + ' ' + esc(worst.sec.name) + ' के बुकमार्क फिर से <span class="num">(' + n + ')</span></button></div>';
      }
      function bmWorstChapterBtnHtml(worst) {
        if (!worst || !worst.key) return "";
        var n = bmCountInYctChapter(worst.key);
        if (!n) return "";
        return '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">' +
          '<button class="outline-cyan-btn" type="button" data-bm-ch-drill="' + esc(worst.key) + '">' + TB_ICONS.bookmark + ' ' + esc(worst.label) + ' के बुकमार्क फिर से <span class="num">(' + n + ')</span></button></div>';
      }
      function startSectionTest(examKey, secName) {
        erLoadTools(function (ok) {
          if (ok) startSectionTest(examKey, secName);
        });
      }
      function prevAttemptHtml(r) {
        var p = prevAttemptOf(r);
        if (!p) return "";
        var curPct = r.max > 0 ? Math.max(0, Math.min(100, Math.round(r.score / r.max * 100))) : 0;
        var prevPct = p.max > 0 ? Math.max(0, Math.min(100, Math.round(p.score / p.max * 100))) : 0;
        var dScore = Math.round((r.score - p.score) * 100) / 100;
        var dAcc = r.accuracy - p.accuracy;
        function deltaHtml(d, unit) {
          if (d > 0) return '<b class="num" style="color:#12a150;">\u25b2 +' + d + unit + '</b>';
          if (d < 0) return '<b class="num" style="color:#e23b3b;">\u25bc \u2212' + Math.abs(d) + unit + '</b>';
          return '<b class="num" style="color:#64748b;">= 0' + unit + '</b>';
        }
        var pDate = attemptDateStr(p.attemptedAt);
        return '<section class="tb-card prev-cmp" aria-label="पिछले attempt से तुलना">' +
          '<h2>\u092a\u093f\u091b\u0932\u0947 attempt \u0938\u0947 \u0924\u0941\u0932\u0928\u093e</h2>' +
          '<div class="prev-cmp-rows">' +
            '<div class="prev-cmp-row"><span>\u092a\u093f\u091b\u0932\u093e attempt' + (p.attemptNo ? ' <span class="num">#' + p.attemptNo + '</span>' : '') + (pDate ? ' \u00b7 ' + pDate : '') + '</span><span><span class="num">' + p.score + ' / ' + p.max + '</span> \u00b7 <span class="num">' + prevPct + '%</span> \u00b7 \u090f\u0915\u094d\u092f\u0942\u0930\u0947\u0938\u0940 <span class="num">' + p.accuracy + '%</span></span></div>' +
            '<div class="prev-cmp-row"><span>\u092f\u0939 attempt' + (r.attemptNo ? ' <span class="num">#' + r.attemptNo + '</span>' : '') + '</span><span><span class="num">' + r.score + ' / ' + r.max + '</span> \u00b7 <span class="num">' + curPct + '%</span> \u00b7 \u090f\u0915\u094d\u092f\u0942\u0930\u0947\u0938\u0940 <span class="num">' + r.accuracy + '%</span></span></div>' +
            '<div class="prev-cmp-row"><span>\u092c\u0926\u0932\u093e\u0935 (\u0938\u094d\u0915\u094b\u0930)</span><span>' + deltaHtml(dScore, '') + ' \u0905\u0902\u0915</span></div>' +
            '<div class="prev-cmp-row"><span>\u092c\u0926\u0932\u093e\u0935 (\u090f\u0915\u094d\u092f\u0942\u0930\u0947\u0938\u0940)</span><span>' + deltaHtml(dAcc, '%') + '</span></div>' +
          '</div>' +
          '<p class="card-sub" style="margin-top:8px;">\u0938\u093f\u0930\u094d\u092b\u093c \u0906\u092a\u0915\u0947 \u0905\u092a\u0928\u0947 attempts \u0938\u0947 \u2014 \u0907\u0938 \u091f\u0947\u0938\u094d\u091f \u0915\u093e \u092a\u093f\u091b\u0932\u093e attempt\u0964</p>' +
        '</section>';
      }
      function secTimerBannerHtml(s, t) {
        if (!s.secTimer) return "";
        var secs = secTimerSecs(t);
        if (!secs) return "";
        var sec = secs[s.secIdx] || secs[0];
        return '<div class="er-sec-banner" id="er-sec-banner" role="status">⏱️ <b>' +
          esc(sec.name) + '</b><span>सेक्शन <span class="num">' + (s.secIdx + 1) +
          '/' + secs.length + '</span></span><span>बचा समय <b class="num" id="er-sec-left">' +
          fmtTime(Math.max(0, s.secLeft || 0)) + '</b></span>' +
          '<span>समय खत्म होते ही अगला सेक्शन खुलेगा — वापस नहीं जा सकेंगे।</span>' +
          (s.secMsg ? '<span>' + esc(s.secMsg) + '</span>' : '') + '</div>';
      }
      function secQpaperHtml(s, t, lang) {
        var sec = secTimerRange(s, t);
        if (!sec) return qpaperPlainHtml(t, lang);
        var items = "";
        for (var qi = sec.from; qi <= sec.to && qi < t.questions.length; qi++) {
          items += '<div class="qpaper-plain-item"><span class="num">Q.' + (qi + 1) +
            '</span> ' + qStemHtml(t.questions[qi], lang, t) +
            stemFigHtml(t.questions[qi], lang) + '</div>';
        }
        return '<div class="qpaper-plain"><h2>Question Paper — ' + esc(sec.name) +
          '</h2><p class="lang-note">सेक्शन टाइमर मोड में सिर्फ़ चालू सेक्शन के सवाल दिखते हैं।</p>' +
          items + '<div class="qpaper-back-row"><button class="cyan-btn" id="qpaper-back" type="button">Back</button></div></div>';
      }
      function renderSolutions(r, t, keepScroll) {
        erLoadTools(function (ok) {
          if (ok) renderSolutions(r, t, keepScroll);
        });
      }
      function yctSubjectChapterCounts(examKey) {
        var bySub = {};
        CATEGORIES.forEach(function (c) {
          var ch = yctChapterOfId(c.id);
          if (!ch) return;
          if (!bySub[ch.kind]) bySub[ch.kind] = { subject: ch.subject, chapters: {}, tests: 0, questions: 0 };
          bySub[ch.kind].chapters[ch.chapter] = true;
          bySub[ch.kind].tests++;
          bySub[ch.kind].questions += c.questions.length;
        });
        var kinds = examKey && BOOK_SUBJECT_KINDS[examKey] ? BOOK_SUBJECT_KINDS[examKey]
          : ["phy", "che", "bio", "com", "env", "gk", "comp", "sscsel", "sscchsl", "sscmts", "upgk", "engphy", "engche", "engbio", "engcom", "engenv", "enggk", "engmaths", "rpf"];
        return kinds.filter(function (k) { return !!bySub[k]; }).map(function (k) {
          var b = bySub[k];
          return { kind: k, subject: b.subject, chapters: Object.keys(b.chapters).length, tests: b.tests, questions: b.questions };
        });
      }
      function yctSubjectChapterStats(kind) {
        var order = [], byCh = {};
        CATEGORIES.forEach(function (c) {
          var ch = yctChapterOfId(c.id);
          if (!ch || ch.kind !== kind) return;
          if (!byCh[ch.chapter]) { byCh[ch.chapter] = { key: ch.chapter, label: yctChapterLabel({ c: c }), tests: 0, questions: 0, attempted: 0, correct: 0 }; order.push(byCh[ch.chapter]); }
          byCh[ch.chapter].tests++;
          byCh[ch.chapter].questions += c.questions.length;
        });
        var latest = {};
        attempts.forEach(function (r) {
          if (!r.testId) return;
          var ch = yctChapterOfId(r.testId);
          if (!ch || ch.kind !== kind) return;
          if (!latest[r.testId] || (r.attemptedAt || 0) > (latest[r.testId].attemptedAt || 0)) latest[r.testId] = r;
        });
        Object.keys(latest).forEach(function (tid) {
          var r = latest[tid];
          var ch = yctChapterOfId(tid);
          if (!ch || !byCh[ch.chapter]) return;
          var b = byCh[ch.chapter];
          b.attempted += (r.correct + r.wrong);
          b.correct += r.correct;
        });
        var worst = null;
        order.forEach(function (b) {
          b.wrong = b.attempted - b.correct;
          b.acc = b.attempted ? Math.round(b.correct / b.attempted * 100) : null;
          if (b.wrong > 0 && (!worst || b.wrong > worst.wrong || (b.wrong === worst.wrong && (b.acc || 0) < (worst.acc || 0)))) worst = b;
        });
        return { chapters: order, worst: worst };
      }
      function bankPaperRow(it) {
        var c = it.c;
        var enParts = (c.en || "").split("·");
        var dateLine = enParts.length > 1 ? enParts.slice(1).join("·").trim() : "";
        /* paper row: real section breakup. Single-subject paper (CDS/NDA)
           mein sirf wahi subject; verified exams mein verified counts;
           mixed exams mein exam pattern counts (composition — सवाल
           मिले-जुले क्रम में हैं, order nahi); AFCAT mein koi breakup
           nahi (order/counts paper ke hisaab se badalte hain); galat
           size wale paper (PO Mains, ALP 69Q) mein bhi nahi. */
        var brHtml = "";
        var subj = paperSubjectName(c.id);
        if (subj) {
          brHtml = '<span class="sec-breakup">सेक्शन: <b>' + esc(subj) + '</b> · <span class="num">' + c.questions.length + '</span> सवाल</span>';
        } else if (examKeyOf(c.id) !== "afcat" && !isBookExam(examKeyOf(c.id))) {
          var bl = bankSectionsForKey(examKeyOf(c.id));
          var btot = 0;
          bl.forEach(function (s) { btot += s[1]; });
          if (bl.length && btot === c.questions.length) {
            brHtml = '<span class="sec-breakup">सेक्शन: ' + sectionBreakupText(bl) + (MIXED_EXAM_KEYS.indexOf(examKeyOf(c.id)) !== -1 ? ' · सवाल मिले-जुले क्रम में' : '') + '</span>';
          }
        }
        return '<div class="bank-row"><div class="bank-row-main"><b>' + esc(c.name) + '</b>' +
          '<span>' + (dateLine ? esc(dateLine) + ' · ' : '') + '<span class="num">' + c.questions.length + '</span> सवाल · <span class="num">' + (c.minutes || 10) + '</span> मिनट' + (c.negLabel ? ' · −' + esc(c.negLabel) + ' नेगेटिव' : ' · कोई नेगेटिव नहीं') + '</span>' + brHtml + '</div>' +
          '<div class="bank-row-actions"><button class="btn btn-primary btn-sm" type="button" data-pyq-bank-start="' + c.id + '">शुरू करो</button>' + '</div></div>';
      }
