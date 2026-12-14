/* ExamRankers home-study cards (13 Dec 2026 speed split).
   'Meri padhai' ke card builder pehle app.js mein the aur har page
   par parse hote the, jabki ye sirf homepage par bante hain. Ab
   ye file homepage render ke baad lazy load hoti hai
   (erLoadHomeStudy) aur card slot mein bhar jate hain; category
   aur test page par ye code aata hi nahi.
   Naya home card yahan jodo; uske click handler app.js mein hain. */
      function notesCardHtml() {
        var p = erNotesProgress();
        var line = p.done
          ? '<p><b><span class="num">' + p.pct + '%</span> याद हो गया</b> · ' +
            '<span class="num">' + p.done + ' / ' + p.total + '</span> नोट</p>'
          : '<p>गणित, तर्कशक्ति, English, विज्ञान, कंप्यूटर और संविधान के छोटे नोट — टेस्ट से पहले दोहराओ।</p>';
        return '<section class="tb-card" id="er-notes-card" aria-label="सूत्र और शॉर्ट नोट्स">' +
          '<h2>सूत्र और शॉर्ट नोट्स</h2>' + line +
          '<p><button class="btn btn-primary" type="button" data-notes-open>नोट्स खोलो</button></p>' +
          '</section>';
      }
      function erHubHist(key) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "[]");
          return Array.isArray(s) ? s : [];
        } catch (e) { return []; }
      }
      var ER_HUB = 1;
      function erHubStatus(kind, key, sub) {
        if (kind === "vocab") {
          var p = erVocabProgress();
          return p.done
            ? '<span class="num">' + p.pct + '%</span> याद · <span class="num">' +
              p.done + " / " + p.total + "</span> शब्द"
            : sub;
        }
        var hist = erHubHist(key);
        if (!hist.length) return sub;
        var last = hist[0] || {};
        var tail = "";
        if (kind === "type" && last.wpm != null)
          tail = ' · पिछली गति <span class="num">' + last.wpm + "</span> WPM";
        else if (kind === "drill" && last.score != null)
          tail = ' · पिछला स्कोर <span class="num">' + last.score +
            " / " + last.total + "</span>";
        else if (last.score != null)
          tail = ' · पिछला स्कोर <span class="num">' + last.score + "</span> सही";
        return '<span class="num">' + hist.length + "</span> अभ्यास पूरे" + tail;
      }
      function practiceHubHtml() {
        var tiles = [
          ["गणित प्रश्न अभ्यास (Maths)", "निर्देशांक ज्यामिति, प्रायिकता, घातांक, ज्यामिति", "data-math-open", "er-math-card", "score", "erMathHist"],
          ["तर्कशक्ति अभ्यास (Reasoning)", "कैलेंडर-घड़ी, पासा, वेन आरेख, बैठक", "data-reason-open", "er-reason-card", "score", "erReasonHist"],
          ["सामान्य ज्ञान अभ्यास (GK)", "राज्य-राजधानी, योजनाएँ, विश्व GK", "data-gk-open", "er-gk-card", "score", "erGkHist"],
          ["विज्ञान अभ्यास (Science)", "भौतिकी, मात्रक, धातु, ऊर्जा", "data-sci-open", "er-sci-card", "score", "erSciHist"],
          ["हिंदी व्याकरण अभ्यास (Hindi)", "क्रिया-काल, वाक्य भेद, विराम चिह्न", "data-hin-open", "er-hin-card", "score", "erHinHist"],
          ["English व्याकरण अभ्यास (Grammar)", "पर्यायवाची, विलोम, वर्तनी, अनुच्छेद", "data-gram-open", "er-gram-card", "score", "erGramHist"],
          ["Vocabulary", "English शब्द, हिंदी अर्थ", "data-vocab-open", "er-vocab-card", "vocab", ""],
          ["कंप्यूटर अभ्यास (Computer)", "मेमोरी, Windows, क्लाउड-AI, प्रोग्रामिंग", "data-comp-open", "er-comp-card", "score", "erCompHist"],
          ["टाइपिंग अभ्यास (Typing)", "गति और शुद्धता", "data-type-open", "er-type-card", "type", "erTypeHist"],
          ["गणित गति अभ्यास", "तेज़ गणना, समय के साथ", "data-drill-open", "er-drill-card", "drill", "erDrillHist"],
          ["आँकड़ा-विश्लेषण अभ्यास (Data Interpretation)", "तालिका, स्तंभ, वृत्त, रेखा आलेख", "data-di-open", "er-di-card", "score", "erDiHist"]
        ];
        var totalDone = 0;
        tiles.forEach(function (t) {
          if (t[5]) totalDone += erHubHist(t[5]).length;
        });
        var sub = totalDone
          ? 'कुल <span class="num">' + totalDone + "</span> अभ्यास पूरे — आगे बढ़ो"
          : "एक अभ्यास चुनो";
        return '<section class="tb-card" id="er-hub-card" aria-label="Practice Centre">' +
          "<h2>Practice Centre</h2>" +
          '<p class="card-sub">' + sub + "</p>" +
          '<div class="er-hub-grid">' +
          tiles.map(function (t) {
            return '<button class="er-hub-tile" type="button" id="' + t[3] +
              '" ' + t[2] + "><b>" + t[0] + "</b><span>" +
              erHubStatus(t[4], t[5], t[1]) + "</span></button>";
          }).join("") +
          "</div></section>";
      }
      function favTestsHtml() {
        var ids = erFavLoad().filter(function (id) { return findCat(id); });
        if (!ids.length) return "";
        var rows = ids.map(function (id) {
          var c = findCat(id);
          return '<div class="er-fav-row" data-er-fav-row="' + esc(id) + '">' +
            '<div class="er-fav-row-main"><b>' + esc(c.name) + '</b><br>' +
            '<span class="er-fav-row-meta"><span class="num">' + c.questions.length + '</span> सवाल · ' +
            '<span class="num">' + (c.minutes || 10) + '</span> मिनट</span></div>' +
            '<div class="er-fav-row-actions">' + erFavBtnHtml(id) +
            '<button class="btn btn-primary" type="button" data-start="' + esc(id) + '">शुरू करें</button>' +
            "</div></div>";
        }).join("");
        return '<section class="tb-card" id="er-fav-card" data-home-extra aria-label="मेरे पसंदीदा टेस्ट">' +
          '<h2>मेरे पसंदीदा टेस्ट — <span class="num">' + ids.length + '</span></h2>' +
          rows + "</section>";
      }
      function reportsHtml() {
        var list = reportsList();
        if (!list.length) return "";
        var rows = list.map(function (e) {
          var when = e.at ? new Date(e.at).toLocaleDateString("hi-IN") : "";
          return '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:10px 0;border-top:1px solid var(--line);">' +
            '<div style="min-width:200px;flex:1;"><b>' + esc(e.name) + '</b><br>' +
            '<span style="color:var(--muted);">प्रश्न <span class="num">' + (e.qi + 1) + '</span> · ' +
            esc(e.reason) + (when ? ' · <span class="num">' + esc(when) + '</span>' : '') + '</span></div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            (e.hasAttempt
              ? '<button class="btn btn-primary" type="button" data-report-open="' + esc(e.testId) + '|' + e.qi + '">सवाल खोलो</button>'
              : '<button class="btn btn-primary" type="button" data-resume="' + esc(e.testId) + '">टेस्ट जारी रखो</button>') +
            '<button class="outline-cyan-btn" type="button" data-report-remove="' + esc(e.testId) + '|' + e.qi + '">हटाएँ</button>' +
            '</div></div>';
        }).join("");
        return '<section class="tb-card" id="er-reports-card" aria-label="My Doubt List">' +
          '<h2>⚠️ My Doubt List — <span class="num">' + list.length + '</span> सवाल</h2>' +
          '<p>Report किए सवाल यहाँ रहते हैं। सूची copy करके भेज सकते हो; ठीक हो जाए तो हटाओ।</p>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0;">' +
          '<button class="btn btn-primary" type="button" data-report-copy="1">सूची copy करो</button>' +
          '<button class="outline-cyan-btn" type="button" data-report-clear="1">सब हटाएँ</button></div>' +
          '<p id="er-reports-status" aria-live="polite" style="margin:0 0 4px;color:var(--muted);"></p>' +
          rows + '</section>';
      }
      /* Catalog se bahar ke (Custom/drill) test ka saaf naam —
         kachchi ID student ko kabhi na dikhe. */
      function erSavedPaperLabel(pid) {
        var cat = findCat(pid);
        if (cat) return cat.name;
        var p = String(pid || "");
        if (/^custom/.test(p)) return "Custom Test";
        if (/mistake|galti/.test(p)) return "Mistake Notebook Test";
        if (/weak/.test(p)) return "Weak Chapter Test";
        if (/daily|qotd/.test(p)) return "Daily Quiz";
        if (/flash|bookmark|^bm-/.test(p)) return "Bookmark Test";
        if (/diag|level/.test(p)) return "Level Check Test";
        return "Practice Test";
      }
      /* Agle 7 din ka revision calendar (13 Dec 2026): galti
         notebook ke due samay se har din kitne sawal wapas
         aayenge — spaced revision ki poori tasveer ek jagah.
         Sirf isi browser ka data, koi nakli ginati nahi. */
      function mistCalHtml(m) {
        var DAY = 86400000, now = new Date();
        var start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        var buckets = [0, 0, 0, 0, 0, 0, 0], later = 0;
        Object.keys(m).forEach(function (pid) {
          Object.keys(m[pid]).forEach(function (qi) {
            var due = (m[pid][qi] || {}).due || 0;
            var d = Math.floor((due - start) / DAY);
            if (d < 0) d = 0;
            if (d < 7) buckets[d]++; else later++;
          });
        });
        var weekTotal = buckets.reduce(function (a, b) { return a + b; }, 0);
        if (!weekTotal && !later) return "";
        var max = Math.max.apply(null, buckets.concat([1]));
        var wd = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
        var cells = buckets.map(function (n, i) {
          var dt = new Date(start + i * DAY);
          var label = i === 0 ? "आज" : i === 1 ? "कल" : wd[dt.getDay()];
          var h = n ? Math.max(14, Math.round(n * 44 / max)) : 4;
          return '<div role="listitem" aria-label="' + label + ' ' + dt.getDate() + ' — ' + n + ' सवाल" style="flex:1;min-width:38px;text-align:center;padding:8px 2px;border:1px solid var(--line);border-radius:10px;' + (i === 0 ? 'border-color:var(--tb-cyan,#0891b2);' : '') + '">' +
            '<div style="font-size:11px;line-height:1.25;color:var(--muted);">' + label + ' <span class="num">' + dt.getDate() + '</span></div>' +
            '<div aria-hidden="true" style="height:48px;display:flex;align-items:flex-end;justify-content:center;margin:4px 0;"><span style="display:block;width:60%;height:' + h + 'px;border-radius:4px 4px 0 0;background:' + (n ? 'var(--tb-cyan,#0891b2)' : 'var(--line)') + ';"></span></div>' +
            '<b class="num">' + n + '</b></div>';
        }).join("");
        return '<div data-mist-cal="1" style="margin:12px 0;padding:12px;border:1px solid var(--line);border-radius:12px;">' +
          '<b>🗓️ अगले 7 दिन का रिवीजन</b>' +
          '<div role="list" style="display:flex;gap:6px;margin-top:10px;">' + cells + '</div>' +
          '<p style="color:var(--muted);margin:8px 0 0;">अगले 7 दिन में <b class="num">' + weekTotal + '</b> सवाल' +
          (later ? ' · उसके बाद <b class="num">' + later + '</b> सवाल' : '') + '।</p></div>';
      }
      /* Saved-soochi khoj/kram + sab-ek-saath Practice
         (13 Dec 2026): Bookmark aur Galti Notebook mein bahut
         paper ho jaane par purana paper dhoondhna mushkil tha,
         aur saare bookmark ek saath practice karne ka raasta
         hi nahi tha (sirf flashcard tha). Ab dono cardon mein
         naam khoj, sawal-ginati/naam kram, dikh rahe/kul ginati,
         Clear, khaali-state — aur 50 tak sawalon ki ek-saath
         Practice. Data sirf apna saved data hai. */
      function erST(h, e) {
        return window.erUiLangPref === "en" ? e : h;
      }
      function erSavedToolsHtml(kind, papers) {
        if (papers < 2) return "";
        var sel = 'style="min-height:44px;padding:8px 10px;' +
          'border:1.5px solid var(--line);border-radius:10px;' +
          'background:var(--card,#fff);color:inherit;max-width:100%"';
        return '<div data-er-saved-tools="' + kind + '" style="display:flex;' +
          'flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 2px">' +
          '<input type="search" data-er-saved-search="' + kind + '" ' +
          'placeholder="' + erST("Paper का नाम खोजो", "Search paper name") +
          '" aria-label="' + erST("Paper का नाम खोजो", "Search paper name") +
          '" style="flex:1 1 200px;min-height:44px;padding:8px 12px;' +
          'border:1.5px solid var(--line);border-radius:10px;' +
          'background:var(--card,#fff);color:inherit">' +
          '<select data-er-saved-sort="' + kind + '" aria-label="' +
          erST("क्रम चुनो", "Choose order") + '" ' + sel + '>' +
          '<option value="count">' +
          erST("सवाल ज़्यादा पहले", "Most questions first") + '</option>' +
          '<option value="countLow">' +
          erST("सवाल कम पहले", "Fewest questions first") + '</option>' +
          '<option value="name">' +
          erST("नाम A-Z", "Name A-Z") + '</option>' +
          (kind === "mist"
            ? '<option value="due">' +
              erST("आज का रिवीजन पहले", "Due today first") + '</option>'
            : '') +
          '</select>' +
          '<span data-er-saved-count="' + kind + '" aria-live="polite" ' +
          'style="color:var(--muted)"><span class="num">' + papers +
          '</span> / <span class="num">' + papers + '</span> paper</span>' +
          '<button class="outline-cyan-btn" type="button" ' +
          'data-er-saved-clear="' + kind + '">' +
          erST("साफ़ करो", "Clear") + '</button></div>' +
          '<p data-er-saved-empty="' + kind + '" hidden ' +
          'style="color:var(--muted);margin:8px 0">' +
          erST("इस नाम का कोई paper नहीं मिला।",
               "No paper matches this name.") + '</p>';
      }
      function erSavedApply(kind) {
        var card = document.getElementById(
          kind === "mist" ? "er-mistakes-card" : "er-bookmarks-card");
        if (!card) return;
        var inp = card.querySelector('[data-er-saved-search]');
        var sel = card.querySelector('[data-er-saved-sort]');
        var q = inp ? inp.value.trim().toLowerCase() : "";
        var rows = Array.prototype.slice.call(
          card.querySelectorAll('[data-er-saved-row]'));
        var sort = sel ? sel.value : "count";
        rows.sort(function (a, b) {
          if (sort === "name")
            return String(a.getAttribute("data-name") || "")
              .localeCompare(String(b.getAttribute("data-name") || ""));
          if (sort === "due")
            return (+b.getAttribute("data-due") || 0) -
              (+a.getAttribute("data-due") || 0) ||
              (+b.getAttribute("data-count") || 0) -
              (+a.getAttribute("data-count") || 0);
          if (sort === "countLow")
            return (+a.getAttribute("data-count") || 0) -
              (+b.getAttribute("data-count") || 0);
          return (+b.getAttribute("data-count") || 0) -
            (+a.getAttribute("data-count") || 0);
        });
        var shown = 0;
        rows.forEach(function (r) {
          var hit = !q ||
            String(r.getAttribute("data-name") || "").indexOf(q) >= 0;
          r.style.display = hit ? "flex" : "none";
          if (hit) shown++;
          card.appendChild(r);
        });
        var cnt = card.querySelector('[data-er-saved-count]');
        if (cnt) cnt.innerHTML = '<span class="num">' + shown +
          '</span> / <span class="num">' + rows.length + '</span> paper';
        var emp = card.querySelector('[data-er-saved-empty]');
        if (emp) emp.hidden = shown !== 0;
      }
      function startBookmarkAllDrill() {
        if (!erRequireLogin(function () { startBookmarkAllDrill(); })) return;
        var m = bmLoad(), entries = [];
        Object.keys(m).forEach(function (pid) {
          (m[pid] || []).slice().sort(function (a, b) { return a - b; })
            .forEach(function (qi) { entries.push({ pid: pid, qi: qi }); });
        });
        entries = entries.slice(0, 50);
        if (!entries.length) { renderHome(); return; }
        var pids = [];
        entries.forEach(function (e) {
          if (pids.indexOf(e.pid) < 0) pids.push(e.pid);
        });
        var step = 0;
        (function loadNext() {
          if (step >= pids.length) {
            var qs = [], srcIds = [], origIdx = [], src0 = null;
            entries.forEach(function (e) {
              var src = getTest(e.pid);
              if (!src || !src.questions) return;
              if (!src0) src0 = src;
              if (e.qi >= 0 && e.qi < src.questions.length) {
                qs.push(src.questions[e.qi]);
                srcIds.push(e.pid); origIdx.push(e.qi);
              }
            });
            if (!qs.length || !src0) { renderHome(); return; }
            var bt = Object.assign({}, src0, {
              id: "all-bookmarks",
              questions: qs,
              minutes: Math.max(5, qs.length),
              sections: [{ name: erST("बुकमार्क", "Bookmarks"),
                from: 0, to: qs.length - 1 }],
              name: erST("मेरे बुकमार्क — सभी Practice",
                         "My Bookmarks — All Practice"),
              retryOnly: true,
              __srcIds: srcIds,
              __origIdx: origIdx
            });
            startTest(bt, "practice", null, "both");
            return;
          }
          ensureTestData(pids[step], function (ok) {
            if (!ok) { renderHome(); return; } step++; loadNext();
          });
        })();
      }
      if (!window.__erSavedToolsBound) {
        window.__erSavedToolsBound = 1;
        document.addEventListener("input", function (e) {
          var i = e.target && e.target.closest
            ? e.target.closest("[data-er-saved-search]") : null;
          if (i) erSavedApply(i.getAttribute("data-er-saved-search"));
        });
        document.addEventListener("change", function (e) {
          var sel = e.target && e.target.closest
            ? e.target.closest("[data-er-saved-sort]") : null;
          if (sel) erSavedApply(sel.getAttribute("data-er-saved-sort"));
        });
        document.addEventListener("click", function (e) {
          if (!e.target || !e.target.closest) return;
          var clr = e.target.closest("[data-er-saved-clear]");
          if (clr) {
            var kind = clr.getAttribute("data-er-saved-clear");
            var card = document.getElementById(
              kind === "mist" ? "er-mistakes-card" : "er-bookmarks-card");
            if (card) {
              var inp = card.querySelector('[data-er-saved-search]');
              var sel2 = card.querySelector('[data-er-saved-sort]');
              if (inp) inp.value = "";
              if (sel2) sel2.value = "count";
            }
            erSavedApply(kind);
            return;
          }
          var all = e.target.closest("[data-bm-all-drill]");
          if (all && !all.disabled) {
            if (typeof erLoggedIn !== "undefined" && erLoggedIn &&
                typeof enterFullScreenAuto === "function")
              enterFullScreenAuto();
            startBookmarkAllDrill();
            return;
          }
          var mall = e.target.closest("[data-mist-all-drill]");
          if (mall && !mall.disabled) {
            if (typeof erLoggedIn !== "undefined" && erLoggedIn &&
                typeof enterFullScreenAuto === "function")
              enterFullScreenAuto();
            startMistakeDrill(null, false);
          }
        });
      }
      function mistakesHtml() {
        var c = mistCounts(), m = c.map;
        if (!c.total) return "";
        var now = Date.now();
        var ids = Object.keys(m).filter(function (pid) { return Object.keys(m[pid]).length; });
        ids.sort(function (a, b) { return Object.keys(m[b]).length - Object.keys(m[a]).length; });
        var rows = ids.map(function (pid) {
          var cat = findCat(pid);
          var qidx = Object.keys(m[pid]).map(function (x) { return +x; }).sort(function (a, b) { return a - b; });
          var dueN = qidx.filter(function (qi) { return ((m[pid][qi] || {}).due || 0) <= now; }).length;
          var nums = qidx.slice(0, 30).map(function (qi) { return qi + 1; }).join(", ") + (qidx.length > 30 ? " …" : "");
          var tagSel = mistWhyTagHtml(pid, qidx, m);
          return '<div data-er-saved-row="mist" data-name="' + esc(erSavedPaperLabel(pid).toLowerCase()).replace(/"/g, "&quot;") + '" data-count="' + qidx.length + '" data-due="' + dueN + '" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:10px 0;border-top:1px solid var(--line);">' +
            '<div style="min-width:200px;flex:1;"><b>' + esc(erSavedPaperLabel(pid)) + '</b><br><span style="color:var(--muted);"><span class="num">' + qidx.length + '</span> गलत सवाल · प्रश्न <span class="num">' + esc(nums) + '</span>' + (dueN ? ' · <b>आज रिवीजन: <span class="num">' + dueN + '</span></b>' : '') + '</span></div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="btn btn-primary" type="button" data-mist-drill="' + esc(pid) + '">फिर से करें</button>' +
            '<button class="outline-cyan-btn" type="button" data-mist-clear="' + esc(pid) + '">हटाएँ</button></div>' + tagSel + '</div>';
        }).join("");
        return '<section class="tb-card" id="er-mistakes-card" style="display:none" aria-label="मेरी गलती नोटबुक">' +
          '<h2>📓 मेरी गलती नोटबुक — <span class="num">' + c.total + '</span> सवाल</h2>' +
          '<p>गलत सवाल यहाँ सहेज जाते हैं।</p>' +
          '<div style="margin:10px 0;display:flex;gap:8px;flex-wrap:wrap;">' +
          (c.due ? '<button class="btn btn-primary" type="button" data-mist-due="1">आज का रिवीजन शुरू करें (<span class="num">' + Math.min(c.due, 50) + '</span> सवाल)</button>' : '') +
          (ids.length > 1 ? '<button class="outline-cyan-btn" type="button" data-mist-all-drill="1">' + erST("सभी गलत सवाल Practice", "Practice All Mistakes") + ' (<span class="num">' + Math.min(c.total, 50) + '</span>)</button>' : '') +
          '</div>' +
          (c.due ? '' : '<p style="color:var(--muted);">आज रिवीजन नहीं है।</p>') +
          mistCalHtml(m) + mistWhyHtml(m) + erSavedToolsHtml("mist", ids.length) + rows + '</section>';
      }
      function mistWhyCounts(m) {
        var counts = {}, untagged = 0, tagged = 0;
        Object.keys(m).forEach(function (pid) {
          Object.keys(m[pid]).forEach(function (qi) {
            var w = (m[pid][qi] || {}).why || "";
            if (mistWhyLabel(w)) { counts[w] = (counts[w] || 0) + 1; tagged++; }
            else untagged++;
          });
        });
        return { counts: counts, tagged: tagged, untagged: untagged };
      }
      function mistWhyHtml(m) {
        var s = mistWhyCounts(m);
        var head = '<div data-mist-why-summary="1" style="margin:12px 0;padding:12px;border:1px solid var(--line);border-radius:12px;">' +
          '<b>🧭 गलती का कारण</b>';
        if (!s.tagged) {
          return head + '<p style="color:var(--muted);margin:6px 0 0;">नीचे हर सवाल के सामने कारण चुनो — जानकारी नहीं थी, गणना की गलती, सवाल गलत पढ़ा, समय की कमी या अंदाज़ा। कारण पता चलेगा तो सुधार भी सही जगह होगा।</p></div>';
        }
        var top = null;
        ER_MIST_WHY.forEach(function (w) {
          if (s.counts[w[0]] && (!top || s.counts[w[0]] > s.counts[top[0]])) top = w;
        });
        var bars = ER_MIST_WHY.map(function (w) {
          var n = s.counts[w[0]] || 0;
          if (!n) return "";
          var pct = Math.round(n * 100 / s.tagged);
          return '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px;">' +
            '<span style="min-width:190px;flex:1;">' + esc(w[1]) + ' — <b class="num">' + n + '</b> (<span class="num">' + pct + '%</span>)</span>' +
            '<span aria-hidden="true" style="flex:2;min-width:120px;height:10px;border-radius:6px;background:var(--line);overflow:hidden;"><span style="display:block;height:100%;width:' + pct + '%;background:var(--tb-cyan,#0891b2);"></span></span>' +
            '<button class="outline-cyan-btn" type="button" data-mist-why-drill="' + w[0] + '">ये सवाल फिर से करें</button></div>';
        }).join("");
        return head + bars +
          (top ? '<p style="margin:10px 0 0;">सबसे ज़्यादा गलती: <b>' + esc(top[1]) + '</b>। ' + esc(top[2]) + '</p>' : '') +
          (s.untagged ? '<p style="color:var(--muted);margin:6px 0 0;"><span class="num">' + s.untagged + '</span> सवालों का कारण अभी नहीं चुना — नीचे से चुनो।</p>' : '') +
          '</div>';
      }
      function mistWhyTagHtml(pid, qidx, m) {
        var sorted = qidx.slice().sort(function (a, b) {
          var wa = mistWhyLabel((m[pid][a] || {}).why || "") ? 1 : 0;
          var wb = mistWhyLabel((m[pid][b] || {}).why || "") ? 1 : 0;
          return wa - wb || a - b;
        });
        var show = sorted.slice(0, 8);
        var opts = function (cur) {
          return '<option value="">कारण चुनें…</option>' + ER_MIST_WHY.map(function (w) {
            return '<option value="' + w[0] + '"' + (cur === w[0] ? ' selected' : '') + '>' + esc(w[1]) + '</option>';
          }).join("");
        };
        return '<div style="flex-basis:100%;display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">' +
          show.map(function (qi) {
            var cur = (m[pid][qi] || {}).why || "";
            return '<label style="display:inline-flex;gap:6px;align-items:center;">प्रश्न <span class="num">' + (qi + 1) + '</span>' +
              '<select data-mist-why="' + esc(pid) + '|' + qi + '" aria-label="प्रश्न ' + (qi + 1) + ' की गलती का कारण" style="max-width:220px;padding:6px;border:1px solid var(--line);border-radius:8px;background:inherit;color:inherit;">' +
              opts(cur) + '</select></label>';
          }).join("") +
          (sorted.length > show.length ? '<span style="color:var(--muted);align-self:center;">और <span class="num">' + (sorted.length - show.length) + '</span> सवाल — ये चुनने के बाद अगले दिखेंगे।</span>' : '') +
          '</div>';
      }
      function focusHtml() {
        var st = erFocusState();
        if (st.running) st.remain = Math.max(0, (st.endAt - Date.now()) / 1000);
        var today = erFocusToday();
        return '<section class="tb-card" id="er-focus-card" aria-label="ध्यान टाइमर">' +
          '<h2>⏱️ ध्यान टाइमर</h2>' +
          
          '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">' +
          '<span id="er-focus-time" class="num" role="timer" aria-label="बचा हुआ समय" style="font-size:32px;font-weight:700;">' + erFocusFmt(st.remain) + '</span>' +
          '<button class="outline-cyan-btn" type="button" data-focus-min="25">25 मिनट</button>' +
          '<button class="outline-cyan-btn" type="button" data-focus-min="50">50 मिनट</button>' +
          '<button class="btn btn-primary" type="button" id="er-focus-toggle" data-focus-toggle="1">' + (st.running ? "⏸️ Stop" : "▶️ शुरू करें") + '</button>' +
          '<button class="outline-cyan-btn" type="button" data-focus-reset="1">रीसेट</button></div>' +
          '<p id="er-focus-msg" aria-live="polite" style="margin:8px 0 0;">' + (st.done ? "🎉 समय पूरा! 5 मिनट आराम करो।" : "") + '</p>' +
          '<p id="er-focus-today" style="margin:4px 0 0;color:var(--muted);">' + (today.sessions ? ("आज ध्यान: " + Math.floor(today.sec / 60) + " मिनट · " + today.sessions + " round पूरे") : "") + '</p></section>';
      }
      function goalHtml() {
        var g = goalLoad();
        if (!g) {
          var pre = window.__erGoalEdit || {};
          return '<section class="tb-card" id="er-goal-card" aria-label="मेरा लक्ष्य">' +
            '<h2>🎯 मेरा लक्ष्य</h2>' +
            
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;">' +
            '<label style="flex:2;min-width:160px;">परीक्षा का नाम<br><input id="er-goal-name" type="text" maxlength="60" placeholder="जैसे SSC CGL" value="' + esc(pre.name || "") + '" style="width:100%;padding:9px;border:1px solid var(--line);border-radius:8px;background:var(--card,#fff);color:inherit;"></label>' +
            '<label style="flex:1;min-width:150px;">परीक्षा की तारीख़<br><input id="er-goal-date" type="date" value="' + esc(pre.date || "") + '" style="width:100%;padding:9px;border:1px solid var(--line);border-radius:8px;background:var(--card,#fff);color:inherit;"></label>' +
            '<label style="flex:1;min-width:130px;">रोज़ के सवाल<br><input id="er-goal-daily" type="number" min="10" max="500" step="10" value="' + (pre.daily || 50) + '" style="width:100%;padding:9px;border:1px solid var(--line);border-radius:8px;background:var(--card,#fff);color:inherit;"></label>' +
            '<button class="btn btn-primary" type="button" data-goal-save="1">लक्ष्य तय करें</button></div>' +
            '<p id="er-goal-err" style="color:#c0392b;margin:6px 0 0;" hidden></p></section>';
        }
        var today = new Date(); today.setHours(0, 0, 0, 0);
        var exam = new Date(g.date + "T00:00:00");
        var days = Math.round((exam.getTime() - today.getTime()) / 86400000);
        var daily = Math.max(10, Math.min(500, parseInt(g.daily, 10) || 50));
        var done = goalTodayQ();
        var pct = Math.min(100, Math.round(done.q * 100 / daily));
        var when = days > 1 ? ('<b><span class="num">' + days + '</span> दिन बचे हैं</b>') :
          days === 1 ? '<b>कल परीक्षा है!</b>' :
          days === 0 ? '<b>आज ही परीक्षा है — शुभकामनाएँ!</b>' :
          '<b>परीक्षा की तारीख़ निकल गई</b> — नई तारीख़ तय करो।';
        return '<section class="tb-card" id="er-goal-card" aria-label="मेरा लक्ष्य">' +
          '<h2>🎯 मेरा लक्ष्य — ' + esc(g.name || "मेरी परीक्षा") + '</h2>' +
          '<p>' + when + ' <span style="color:var(--muted);">(तारीख़: <span class="num">' + esc(g.date) + '</span>)</span></p>' +
          '<p>आज का लक्ष्य: <b><span class="num">' + done.q + '</span> / <span class="num">' + daily + '</span> सवाल</b>' +
          (done.tests ? ' · आज <span class="num">' + done.tests + '</span> टेस्ट दिए' : '') +
          (pct >= 100 ? ' · <b>आज का लक्ष्य पूरा! 🎉</b>' : ' · <span class="num">' + Math.max(0, daily - done.q) + '</span> सवाल और') + '</p>' +
          '<div role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="आज के लक्ष्य की Progress" style="height:10px;border-radius:6px;background:var(--line);overflow:hidden;margin:8px 0;"><div style="height:100%;width:' + pct + '%;background:var(--accent,#0e7490);border-radius:6px;"></div></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="outline-cyan-btn" type="button" data-goal-edit="1">लक्ष्य बदलें</button>' +
          '<button class="outline-cyan-btn" type="button" data-goal-clear="1">हटाएँ</button></div></section>';
      }
      function erWeeklyStats(fromMs, toMs) {
        var st = { tests: 0, q: 0, correct: 0, time: 0 };
        (attempts || []).forEach(function (r) {
          if (!r || !(r.attemptedAt >= fromMs && r.attemptedAt < toMs)) return;
          st.tests++;
          var c = (typeof r.correct === "number") ? r.correct : 0;
          var w = (typeof r.wrong === "number") ? r.wrong : 0;
          if (c + w > 0) { st.q += c + w; st.correct += c; }
          else if (r.answers) { r.answers.forEach(function (a) { if (typeof a === "number" && a >= 0) st.q++; }); }
          if (typeof r.timeUsed === "number" && r.timeUsed > 0) st.time += r.timeUsed;
        });
        return st;
      }
      function erHeatmapHtml(todayMs) {
        var dayMs = 86400000;
        var start28 = todayMs - 27 * dayMs;
        var cells = [], active = 0, best = 0, maxQ = 1, per = [];
        for (var i = 0; i < 28; i++) {
          var s = erWeeklyStats(start28 + i * dayMs, start28 + (i + 1) * dayMs);
          per.push(s.q);
          if (s.q > 0) active++;
          if (s.q > best) best = s.q;
          if (s.q > maxQ) maxQ = s.q;
        }
        if (!active) return "";
        var months = ["जन", "फ़र", "मार्च", "अप्रै", "मई", "जून", "जुला", "अग", "सित", "अक्टू", "नव", "दिस"];
        for (var j = 0; j < 28; j++) {
          var d = new Date(start28 + j * dayMs);
          var label = d.getDate() + " " + months[d.getMonth()] + ": " + per[j] + " सवाल";
          var alpha = per[j] ? (0.25 + 0.75 * per[j] / maxQ).toFixed(2) : "0";
          var bg = per[j] ? "background:var(--accent,#0e7490);opacity:" + alpha + ";"
                          : "background:var(--line);opacity:.55;";
          cells.push('<div data-heat-cell="1" title="' + label + '" aria-label="' + label +
            '" style="width:16px;height:16px;border-radius:4px;' + bg + '"></div>');
        }
        var weeks = [];
        for (var w = 3; w >= 0; w--) {
          var ws = erWeeklyStats(todayMs - (w * 7 + 6) * dayMs, todayMs + dayMs - w * 7 * dayMs);
          weeks.push(ws.q ? Math.round(ws.correct * 100 / ws.q) + "%" : "—");
        }
        return '<div id="er-heatmap" style="margin-top:14px;border-top:1px solid var(--line);padding-top:12px;">' +
          '<p style="margin:0 0 8px;"><b>पिछले 28 दिन</b> · <span class="num">' + active +
          '</span> दिन पढ़ाई · सबसे अच्छा दिन: <span class="num">' + best + '</span> सवाल</p>' +
          '<div style="display:flex;flex-wrap:wrap;gap:4px;max-width:300px;" aria-label="पिछले 28 दिन की पढ़ाई">' +
          cells.join("") + '</div>' +
          '<p style="margin:10px 0 0;color:var(--muted);">Accuracy trend (4 हफ़्ते): <b class="num">' +
          weeks.join(" → ") + '</b></p></div>';
      }
      function weeklyHtml() {
        var today = new Date(); today.setHours(0, 0, 0, 0);
        var dayMs = 86400000;
        var start = today.getTime() - 6 * dayMs;
        var cur = erWeeklyStats(start, today.getTime() + dayMs);
        if (!cur.tests && !erWeeklyStats(today.getTime() - 27 * dayMs, today.getTime() + dayMs).tests) return "";
        var prev = erWeeklyStats(start - 7 * dayMs, start);
        var acc = cur.q ? Math.round(cur.correct * 100 / cur.q) : 0;
        var days = ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"];
        var perDay = [], maxQ = 1;
        for (var i = 0; i < 7; i++) {
          var d0 = start + i * dayMs;
          var s = erWeeklyStats(d0, d0 + dayMs);
          perDay.push({ label: i === 6 ? "आज" : days[new Date(d0).getDay()], q: s.q });
          if (s.q > maxQ) maxQ = s.q;
        }
        var bars = perDay.map(function (d) {
          var h = d.q ? Math.max(8, Math.round(d.q * 56 / maxQ)) : 3;
          return '<div style="flex:1;text-align:center;min-width:0;">' +
            '<div class="num" style="font-size:12px;font-weight:700;">' + d.q + '</div>' +
            '<div role="img" aria-label="' + d.label + ': ' + d.q + ' सवाल" style="height:' + h + 'px;margin:4px auto 4px;width:70%;max-width:34px;border-radius:5px 5px 0 0;background:' + (d.q ? "var(--accent,#0e7490)" : "var(--line)") + ';"></div>' +
            '<div style="font-size:12px;color:var(--muted);">' + d.label + '</div></div>';
        }).join("");
        var cmp = "";
        if (prev.tests) {
          var diff = cur.q - prev.q;
          cmp = diff > 0 ? ' · पिछले हफ़्ते से <b><span class="num">' + diff + '</span> सवाल ज़्यादा</b> 🎉'
            : diff < 0 ? ' · पिछले हफ़्ते से <span class="num">' + (-diff) + '</span> सवाल कम — आज थोड़ा और अभ्यास करो'
            : ' · पिछले हफ़्ते के बराबर सवाल';
        }
        var timeTxt = cur.time >= 3600 ? (Math.floor(cur.time / 3600) + " घंटे " + Math.round((cur.time % 3600) / 60) + " मिनट")
          : Math.max(1, Math.round(cur.time / 60)) + " मिनट";
        return '<section class="tb-card" id="er-weekly-card" aria-label="पिछले 7 दिन की Progress">' +
          '<h2>📈 पिछले 7 दिन की Progress</h2>' +
          '<p><b><span class="num">' + cur.tests + '</span> टेस्ट</b> · <b><span class="num">' + cur.q + '</span> सवाल</b> · Accuracy <b><span class="num">' + acc + '%</span></b>' +
          (cur.time ? ' · कुल समय <b>' + timeTxt + '</b>' : '') + cmp + '</p>' +
          '<div style="display:flex;align-items:end;gap:6px;margin-top:10px;">' + bars + '</div>' +
          erHeatmapHtml(today.getTime()) +
          '<p style="margin-top:12px"><button class="btn btn-primary" '
          + 'type="button" data-dash-open>My Progress</button></p></section>';
      }
      function bookmarksHtml() {
        var m = bmLoad();
        var ids = Object.keys(m).filter(function (pid) { return m[pid] && m[pid].length; });
        if (!ids.length) return "";
        var total = 0;
        ids.forEach(function (pid) { total += m[pid].length; });
        ids.sort(function (a, b) { return m[b].length - m[a].length; });
        var rows = ids.map(function (pid) {
          var cat = findCat(pid);
          var nums = m[pid].map(function (qi) { return qi + 1; }).join(", ");
          return '<div data-er-saved-row="bm" data-name="' + esc(erSavedPaperLabel(pid).toLowerCase()).replace(/"/g, "&quot;") + '" data-count="' + m[pid].length + '" data-due="0" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:10px 0;border-top:1px solid var(--line);">' +
            '<div style="min-width:200px;flex:1;"><b>' + esc(erSavedPaperLabel(pid)) + '</b><br><span style="color:var(--muted);"><span class="num">' + m[pid].length + '</span> सवाल · प्रश्न <span class="num">' + esc(nums) + '</span></span>' + bmPaperSecCountsHtml(cat, m[pid]) + '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="btn btn-primary" type="button" data-bm-drill="' + esc(pid) + '">फिर से करें</button>' +
            '<button class="outline-cyan-btn" type="button" data-bm-flash="' + esc(pid) + '">🃏 फ्लैशकार्ड</button>' +
            '<button class="outline-cyan-btn" type="button" data-bm-clear="' + esc(pid) + '">हटाएँ</button></div></div>';
        }).join("");
        return '<section class="tb-card" id="er-bookmarks-card" data-home-extra aria-label="मेरे बुकमार्क">' +
          '<h2>मेरे बुकमार्क — <span class="num">' + total + '</span> सवाल</h2>' +
          
          (ids.length > 1 ? '<div style="margin:0 0 6px;display:flex;gap:8px;flex-wrap:wrap;"><button class="btn btn-primary" type="button" data-bm-all-drill="1">' + erST("सभी Bookmark Practice", "Practice All Bookmarks") + ' (<span class="num">' + Math.min(total, 50) + '</span>)</button><button class="outline-cyan-btn" type="button" data-bm-flash="">🃏 सभी फ्लैशकार्ड (<span class="num">' + total + '</span>)</button></div>' : '') +
          erSavedToolsHtml("bm", ids.length) + rows + '</section>';
      }

      /* ===== Meri Upalabdhiyan (Achievements) — 13 Dec 2026 =====
         Badge asal attempt data se bante hain, nakli ginti nahi.
         Card keval tab dikhta hai jab kam se kam ek test diya ho,
         taaki homepage par bheed na badhe. */

      /* Rozana Reminder + aaj ki sthiti (13 Dec 2026): bade
         study apps mein daily reminder aam hai, yahaan bilkul
         nahi tha (sirf calendar file thi). Samay student khud
         chunta hai; site/app khula ho tab us samay browser
         notification + page par sandesh aata hai. Band site par
         bina server ke notification sambhav nahi — card par ye
         saaf likha hai, jhootha vaada nahi. Aaj ke test/sawal aur
         streak ki sthiti keval asal attempt data se. */
      function erReminderLoad() {
        try {
          var r = JSON.parse(localStorage.getItem("erReminder") || "null");
          if (r && typeof r.time === "string" && /^\d{2}:\d{2}$/.test(r.time))
            return { on: !!r.on, time: r.time, last: r.last || "" };
        } catch (e) {}
        return { on: false, time: "07:00", last: "" };
      }
      function erReminderSave(r) {
        try { localStorage.setItem("erReminder", JSON.stringify(r)); } catch (e) {}
      }
      function erTodayStats() {
        var now = new Date();
        var start = new Date(now.getFullYear(), now.getMonth(),
          now.getDate()).getTime();
        var tests = 0, q = 0, daySet = {};
        (attempts || []).forEach(function (r) {
          if (!r || !r.attemptedAt) return;
          var d = new Date(r.attemptedAt); d.setHours(0, 0, 0, 0);
          daySet[d.getTime()] = 1;
          if (r.attemptedAt >= start) {
            tests++;
            var c = (typeof r.correct === "number") ? r.correct : 0;
            var w = (typeof r.wrong === "number") ? r.wrong : 0;
            if (c + w > 0) q += c + w;
            else if (r.answers) r.answers.forEach(function (a) {
              if (typeof a === "number" && a >= 0) q++;
            });
          }
        });
        var streak = 0, t = start;
        if (!daySet[t]) t -= 86400000;
        while (daySet[t]) { streak++; t -= 86400000; }
        return { tests: tests, q: q, streak: streak,
                 doneToday: !!daySet[start] };
      }
      function erReminderFire(testOnly) {
        var en = window.erUiLangPref === "en";
        var title = "ExamRankers";
        var body = en
          ? "Time for today's practice. Open ExamRankers and give one test."
          : "आज के अभ्यास का समय हो गया। ExamRankers खोलकर एक टेस्ट दो।";
        try {
          if (window.Notification && Notification.permission === "granted") {
            if (navigator.serviceWorker && navigator.serviceWorker.ready) {
              navigator.serviceWorker.ready.then(function (reg) {
                if (reg && reg.showNotification)
                  reg.showNotification(title, { body: body,
                    icon: "assets/icon-192.png", tag: "er-reminder" });
                else new Notification(title, { body: body });
              }).catch(function () {
                try { new Notification(title, { body: body }); } catch (e) {}
              });
            } else new Notification(title, { body: body });
          }
        } catch (e) {}
        var paint = function () {
          var box = document.getElementById("er-reminder-msg");
          if (box) { box.hidden = false; box.textContent = "🔔 " + body; }
        };
        paint();
        /* card abhi render ho raha ho to thodi der baad phir */
        setTimeout(paint, 900);
        return true;
      }
      function erReminderCheck() {
        var r = erReminderLoad();
        if (!r.on) return;
        var now = new Date();
        var hh = String(now.getHours()).padStart(2, "0");
        var mm = String(now.getMinutes()).padStart(2, "0");
        var today = now.getFullYear() + "-" + (now.getMonth() + 1) +
          "-" + now.getDate();
        if (hh + ":" + mm >= r.time && r.last !== today) {
          r.last = today; erReminderSave(r);
          erReminderFire(false);
        }
      }
      function erReminderArm() {
        if (!window.__erReminderTimer)
          window.__erReminderTimer = setInterval(erReminderCheck, 30000);
        erReminderCheck();
      }
      function erReminderToggle() {
        var r = erReminderLoad();
        var inp = document.getElementById("er-reminder-time");
        if (inp && /^\d{2}:\d{2}$/.test(inp.value)) r.time = inp.value;
        r.on = !r.on;
        if (r.on) {
          r.last = "";
          if (window.Notification && Notification.permission === "default") {
            try { Notification.requestPermission(); } catch (e) {}
          }
        }
        erReminderSave(r);
        erReminderArm();
        if (typeof renderHome === "function") renderHome();
      }

      /* परीक्षा-दिवस तैयारी (13 Dec 2026): bade mock sites par
         exam-day checklist aur attempt/accuracy yojna aam hai, yahan
         bilkul nahi thi. Checklist tick browser mein sahajta hai;
         lakshya-ank calculator negative marking ke saath sahi hisaab
         deta hai — kitne sahi chahiye, kitni galti chalegi, kitni
         accuracy chahiye. Koi nakli data nahi; antim niyam admit
         card ke nirdesh hi hain, ye saaf likha hai. */
      var ER_EXAMKIT_ITEMS = [
        ["admit", "Admit card का print (2 copy) — नाम, photo, shift, centre जाँच लिया",
                  "Admit card printout (2 copies) — name, photo, shift, centre checked"],
        ["id", "असली photo ID (Aadhaar / PAN / Voter ID / Passport)",
               "Original photo ID (Aadhaar / PAN / Voter ID / Passport)"],
        ["photo", "Passport size photo (2) — admit card पर माँगा हो तो",
                  "Passport-size photos (2) — if the admit card asks for them"],
        ["pen", "Pen (नीला/काला) — निर्देश के हिसाब से",
                "Pen (blue/black) — as per instructions"],
        ["route", "Centre का पता और रास्ता पहले से देखा",
                  "Centre address and route checked in advance"],
        ["report", "Reporting time note किया — 60 minute पहले पहुँचना है",
                   "Reporting time noted — reach 60 minutes early"],
        ["water", "पानी की bottle (पारदर्शी) — अनुमति हो तो",
                  "Water bottle (transparent) — if allowed"],
        ["sleep", "पिछली रात पूरी नींद और सुबह का alarm",
                  "Full sleep the night before and a morning alarm"]
      ];
      function erExamKitLoad() {
        try {
          var s = JSON.parse(localStorage.getItem("erExamKit") || "null");
          if (s && typeof s === "object")
            return { done: Array.isArray(s.done) ? s.done : [],
                     calc: (s.calc && typeof s.calc === "object") ? s.calc : null };
        } catch (e) {}
        return { done: [], calc: null };
      }
      function erExamKitSave(st) {
        try { localStorage.setItem("erExamKit", JSON.stringify(st)); } catch (e) {}
      }
      function erExamKitProgress(done) {
        var n = ER_EXAMKIT_ITEMS.filter(function (it) {
          return done.indexOf(it[0]) >= 0;
        }).length;
        var pct = Math.round(n * 100 / ER_EXAMKIT_ITEMS.length);
        return { n: n, pct: pct };
      }
      function erExamKitProgressHtml(done) {
        var p = erExamKitProgress(done);
        return '<b><span class="num">' + p.n + " / " + ER_EXAMKIT_ITEMS.length +
          "</span> " + erST("तैयार", "ready") + " · " +
          '<span class="num">' + p.pct + "%</span></b>" +
          (p.pct >= 100
            ? " " + erST("— सब तैयार, शुभकामनाएँ! 🎉",
                         "— all set, best of luck! 🎉")
            : "");
      }
      function erExamKitToggle(id, checked) {
        var st = erExamKitLoad();
        var i = st.done.indexOf(id);
        if (checked && i < 0) st.done.push(id);
        if (!checked && i >= 0) st.done.splice(i, 1);
        erExamKitSave(st);
        var el = document.getElementById("er-examkit-progress");
        if (el) el.innerHTML = erExamKitProgressHtml(st.done);
        var bar = document.getElementById("er-examkit-bar");
        if (bar) {
          var p = erExamKitProgress(st.done);
          bar.style.width = p.pct + "%";
          bar.parentNode.setAttribute("aria-valuenow", p.pct);
        }
      }
      function erExamKitReset() {
        var st = erExamKitLoad();
        st.done = [];
        erExamKitSave(st);
        document.querySelectorAll("[data-examkit-item]").forEach(function (c) {
          c.checked = false;
        });
        var el = document.getElementById("er-examkit-progress");
        if (el) el.innerHTML = erExamKitProgressHtml(st.done);
        var bar = document.getElementById("er-examkit-bar");
        if (bar) { bar.style.width = "0%"; bar.parentNode.setAttribute("aria-valuenow", 0); }
      }
      function erExamKitNum(v, lo, hi, dflt) {
        var n = parseFloat(v);
        if (!isFinite(n)) return dflt;
        return Math.max(lo, Math.min(hi, n));
      }
      function erExamKitResultHtml(c) {
        if (!c) return "";
        var total = Math.round(erExamKitNum(c.total, 1, 500, 100));
        var marks = erExamKitNum(c.marks, 0.25, 10, 2);
        var neg = erExamKitNum(c.neg, 0, 5, 0.5);
        var target = erExamKitNum(c.target, 1, 5000, 140);
        var attempt = Math.round(erExamKitNum(c.attempt, 1, total, total));
        var maxScore = total * marks;
        var fmt = function (x) {
          return (Math.round(x * 100) / 100).toString();
        };
        if (target > maxScore)
          return '<p style="margin:8px 0 0;color:#c0392b;">' +
            erST("लक्ष्य कुल अंकों से ज़्यादा है — इस paper में अधिकतम ",
                 "Target is above the total marks — maximum in this paper is ") +
            '<b class="num">' + fmt(maxScore) + "</b> " +
            erST("अंक ही मिल सकते हैं। लक्ष्य कम रखो।",
                 "marks. Lower the target.") + "</p>";
        var need = Math.ceil((target + attempt * neg) / (marks + neg) - 1e-9);
        var minAttempt = Math.ceil(target / marks - 1e-9);
        if (need > attempt)
          return '<p style="margin:8px 0 0;color:#c0392b;">' +
            erST("इतने attempt में लक्ष्य नहीं बनता — सारे सही हों तब भी ",
                 "This many attempts cannot reach the target — even all correct gives ") +
            '<b class="num">' + fmt(attempt * marks) + "</b> " +
            erST("अंक। कम से कम ", "marks. Attempt at least ") +
            '<b class="num">' + minAttempt + "</b> " +
            erST("सवाल सही करने होंगे।", "questions correctly.") + "</p>";
        var wrong = attempt - need;
        var acc = Math.round(need * 1000 / attempt) / 10;
        var score = need * marks - wrong * neg;
        var rows = [0.7, 0.85, 1].map(function (f) {
          var a = Math.max(1, Math.round(total * f));
          var nd = Math.ceil((target + a * neg) / (marks + neg) - 1e-9);
          if (nd > a) return "";
          return "<tr><td class=\"num\">" + a + "</td><td class=\"num\">" + nd +
            "</td><td class=\"num\">" + (a - nd) + "</td><td class=\"num\">" +
            (Math.round(nd * 1000 / a) / 10) + "%</td></tr>";
        }).join("");
        return '<p style="margin:10px 0 0;">' +
          erST("लक्ष्य के लिए: ", "For the target: ") +
          '<b class="num">' + need + "</b> " +
          erST("सही, ज़्यादा से ज़्यादा ", "correct, at most ") +
          '<b class="num">' + wrong + "</b> " +
          erST("गलत — accuracy ", "wrong — accuracy ") +
          '<b class="num">' + acc + "%</b> " +
          erST("चाहिए (score ", "needed (score ") +
          '<span class="num">' + fmt(score) + "</span>).</p>" +
          (rows
            ? '<div style="overflow-x:auto;margin-top:8px;"><table style="border-collapse:collapse;min-width:320px;">' +
              "<thead><tr>" +
              ["Attempt", erST("सही चाहिए", "Correct needed"),
               erST("गलत चलेगी", "Wrong allowed"), "Accuracy"]
                .map(function (h) {
                  return '<th style="text-align:left;padding:6px 10px;border-bottom:2px solid var(--line);">' + h + "</th>";
                }).join("") +
              "</tr></thead><tbody>" +
              rows.replace(/<td /g, '<td style="padding:6px 10px;border-bottom:1px solid var(--line);" ') +
              "</tbody></table></div>"
            : "") +
          '<p style="margin:8px 0 0;color:var(--muted);">' +
          erST("Negative marking में अंदाज़ा तभी लगाओ जब 2 option पक्के तौर पर कट जाएँ।",
               "With negative marking, guess only when you can surely eliminate 2 options.") +
          "</p>";
      }
      function erExamKitCalc() {
        var get = function (id) {
          var el = document.getElementById(id);
          return el ? el.value : "";
        };
        var st = erExamKitLoad();
        st.calc = { total: get("er-ek-total"), marks: get("er-ek-marks"),
                    neg: get("er-ek-neg"), target: get("er-ek-target"),
                    attempt: get("er-ek-attempt") };
        erExamKitSave(st);
        var out = document.getElementById("er-examkit-result");
        if (out) out.innerHTML = erExamKitResultHtml(st.calc);
      }
      function erExamKitHtml() {
        var st = erExamKitLoad();
        var c = st.calc || { total: 100, marks: 2, neg: 0.5, target: 140, attempt: 90 };
        var p = erExamKitProgress(st.done);
        var when = "";
        try {
          var g = (typeof goalLoad === "function") ? goalLoad() : null;
          if (g && g.date) {
            var today = new Date(); today.setHours(0, 0, 0, 0);
            var days = Math.round((new Date(g.date + "T00:00:00") - today) / 86400000);
            if (days > 1)
              when = '<p style="margin:0 0 8px;">' + esc(g.name || "") + " — " +
                '<b><span class="num">' + days + "</span> " +
                erST("दिन बचे हैं।", "days to go.") + "</b></p>";
            else if (days === 1)
              when = '<p style="margin:0 0 8px;"><b>' +
                erST("कल परीक्षा है — आज checklist पूरी करो!",
                     "Exam is tomorrow — finish the checklist today!") + "</b></p>";
            else if (days === 0)
              when = '<p style="margin:0 0 8px;"><b>' +
                erST("आज ही परीक्षा है — शुभकामनाएँ!",
                     "Exam is today — best of luck!") + "</b></p>";
          }
        } catch (e) {}
        var inp = 'style="width:100%;min-height:44px;padding:8px 10px;' +
          'border:1.5px solid var(--line);border-radius:10px;' +
          'background:var(--card,#fff);color:inherit"';
        var field = function (id, label, val, step) {
          return '<label style="flex:1 1 110px;">' + label +
            '<br><input type="number" id="' + id + '" value="' + esc(String(val)) +
            '" step="' + step + '" min="0" ' + inp + "></label>";
        };
        return '<section class="tb-card" id="er-examkit-card" data-home-extra aria-label="' +
          erST("परीक्षा-दिवस तैयारी", "Exam Day Preparation") + '">' +
          "<h2>🧳 " + erST("परीक्षा-दिवस तैयारी", "Exam Day Preparation") + "</h2>" +
          when +
          '<p id="er-examkit-progress" style="margin:0 0 6px;" aria-live="polite">' +
          erExamKitProgressHtml(st.done) + "</p>" +
          '<div role="progressbar" aria-valuenow="' + p.pct +
          '" aria-valuemin="0" aria-valuemax="100" aria-label="' +
          erST("Checklist progress", "Checklist progress") +
          '" style="height:10px;border-radius:6px;background:var(--line);overflow:hidden;margin:0 0 10px;">' +
          '<div id="er-examkit-bar" style="height:100%;width:' + p.pct +
          '%;background:var(--accent,#0e7490);border-radius:6px;"></div></div>' +
          '<div style="display:grid;gap:6px;">' +
          ER_EXAMKIT_ITEMS.map(function (it) {
            var on = st.done.indexOf(it[0]) >= 0;
            return '<label style="display:flex;gap:10px;align-items:flex-start;' +
              'padding:8px 10px;border:1px solid var(--line);border-radius:10px;cursor:pointer;">' +
              '<input type="checkbox" data-examkit-item="' + it[0] + '"' +
              (on ? " checked" : "") +
              ' style="width:20px;height:20px;margin-top:1px;flex:none;">' +
              "<span>" + erST(it[1], it[2]) + "</span></label>";
          }).join("") +
          "</div>" +
          '<p style="margin:8px 0 0;color:var(--muted);">' +
          erST("अंतिम नियम admit card के निर्देश ही हैं — वही सबसे ऊपर रखो।",
               "The admit card instructions are the final rules — follow those first.") +
          "</p>" +
          '<div style="margin-top:14px;border-top:1px solid var(--line);padding-top:12px;">' +
          "<h3 style=\"margin:0 0 8px;\">🎯 " +
          erST("लक्ष्य-अंक calculator", "Target Marks Calculator") + "</h3>" +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;">' +
          field("er-ek-total", erST("कुल सवाल", "Total questions"), c.total, "1") +
          field("er-ek-marks", erST("सही पर अंक", "Marks per correct"), c.marks, "0.25") +
          field("er-ek-neg", erST("गलत पर negative", "Negative per wrong"), c.neg, "0.25") +
          field("er-ek-target", erST("लक्ष्य अंक", "Target marks"), c.target, "1") +
          field("er-ek-attempt", erST("Attempt योजना", "Planned attempts"), c.attempt, "1") +
          '<button class="btn btn-primary" type="button" data-examkit-calc="1">' +
          erST("हिसाब करो", "Calculate") + "</button></div>" +
          '<div id="er-examkit-result" aria-live="polite">' +
          erExamKitResultHtml(st.calc) + "</div></div>" +
          '<p style="margin:12px 0 0;"><button class="outline-cyan-btn" type="button" data-examkit-reset="1">' +
          erST("Checklist reset करो", "Reset checklist") + "</button></p></section>";
      }

      /* Saaptaahik samay-saarani (13 Dec 2026): har din 3 slot,
         vishay chuno, aaj ka din alag dikhta hai, hafte ka
         hisaab (kaun sa vishay kitni baar, kaun chhoota) saath
         mein. Santulit preset research par hai: roz mukhya
         vishay + dohraav, Ravivaar Mock + dohraav + aaraam.
         Data sirf isi browser mein (erTimetable). */
      var ER_TT_SUBJECTS = [
        ["", "— खाली —", "— Empty —"],
        ["maths", "गणित", "Maths"],
        ["reasoning", "तर्कशक्ति", "Reasoning"],
        ["english", "English", "English"],
        ["gk", "सामान्य ज्ञान", "General Awareness"],
        ["hindi", "हिंदी", "Hindi"],
        ["science", "विज्ञान", "Science"],
        ["computer", "कंप्यूटर", "Computer"],
        ["mock", "Mock Test", "Mock Test"],
        ["revision", "दोहराव", "Revision"],
        ["rest", "आराम", "Rest"]
      ];
      var ER_TT_DAYS = [
        ["सोमवार", "Monday"], ["मंगलवार", "Tuesday"],
        ["बुधवार", "Wednesday"], ["गुरुवार", "Thursday"],
        ["शुक्रवार", "Friday"], ["शनिवार", "Saturday"],
        ["रविवार", "Sunday"]
      ];
      var ER_TT_PRESET = [
        ["maths", "english", "revision"],
        ["reasoning", "gk", "maths"],
        ["english", "maths", "revision"],
        ["gk", "reasoning", "english"],
        ["maths", "computer", "revision"],
        ["reasoning", "english", "gk"],
        ["mock", "revision", "rest"]
      ];
      function erTimetableLoad() {
        try {
          var s = JSON.parse(localStorage.getItem("erTimetable") || "null");
          if (Array.isArray(s) && s.length === 7)
            return s.map(function (d) {
              return Array.isArray(d) ? d.slice(0, 3) : ["", "", ""];
            });
        } catch (e) {}
        return ER_TT_DAYS.map(function () { return ["", "", ""]; });
      }
      function erTimetableSave(days) {
        try { localStorage.setItem("erTimetable", JSON.stringify(days)); }
        catch (e) {}
      }
      function erTimetableLabel(id) {
        for (var i = 0; i < ER_TT_SUBJECTS.length; i++)
          if (ER_TT_SUBJECTS[i][0] === id)
            return erST(ER_TT_SUBJECTS[i][1], ER_TT_SUBJECTS[i][2]);
        return id;
      }
      function erTimetableSummaryHtml(days) {
        var counts = {}, filled = 0;
        days.forEach(function (d) {
          d.forEach(function (id) {
            if (id) { counts[id] = (counts[id] || 0) + 1; filled++; }
          });
        });
        if (!filled)
          return '<p style="margin:0;color:var(--muted);">' +
            erST("अभी समय-सारणी खाली है — विषय चुनकर Save करो, या संतुलित सप्ताह एक click में लगाओ।",
                 "The timetable is empty — pick subjects and save, or apply the balanced week in one click.") +
            "</p>";
        var chips = ER_TT_SUBJECTS.filter(function (s) {
          return s[0] && counts[s[0]];
        }).map(function (s) {
          return '<span style="border:1px solid var(--line);border-radius:999px;' +
            'padding:3px 10px;">' + erST(s[1], s[2]) +
            ' <b class="num">×' + counts[s[0]] + "</b></span>";
        }).join(" ");
        var core = ["maths", "reasoning", "english", "gk"].filter(
          function (id) { return !counts[id]; });
        var warn = core.length
          ? '<p style="margin:8px 0 0;color:#b45309;">⚠️ ' +
            erST("इस सप्ताह छूटा है: ", "Missing this week: ") +
            core.map(erTimetableLabel).join(", ") + "</p>"
          : '<p style="margin:8px 0 0;">✅ ' +
            erST("चारों मुख्य विषय सप्ताह में हैं।",
                 "All four main subjects are in the week.") + "</p>";
        var todayIdx = (new Date().getDay() + 6) % 7;
        var todaySlots = days[todayIdx].filter(Boolean)
          .map(erTimetableLabel);
        var todayLine = todaySlots.length
          ? '<p style="margin:8px 0 0;"><b>' +
            erST("आज", "Today") + " (" +
            erST(ER_TT_DAYS[todayIdx][0], ER_TT_DAYS[todayIdx][1]) +
            "):</b> " + todaySlots.join(" → ") + "</p>"
          : "";
        return '<p style="margin:0 0 8px;"><b><span class="num">' +
          filled + " / 21</span></b> " +
          erST("slot भरे हैं।", "slots filled.") + "</p>" +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          chips + "</div>" + warn + todayLine;
      }
      function erTimetableRerender() {
        var card = document.getElementById("er-timetable-card");
        if (card) card.outerHTML = erTimetableHtml();
      }
      function erTimetableSaveFromForm() {
        var days = ER_TT_DAYS.map(function (_, di) {
          return [0, 1, 2].map(function (si) {
            var el = document.querySelector(
              '[data-tt-slot="' + di + "-" + si + '"]');
            return el ? el.value : "";
          });
        });
        erTimetableSave(days);
        erTimetableRerender();
      }
      function erTimetablePreset() {
        erTimetableSave(ER_TT_PRESET.map(function (d) {
          return d.slice();
        }));
        erTimetableRerender();
      }
      function erTimetableClear() {
        erTimetableSave(ER_TT_DAYS.map(function () {
          return ["", "", ""];
        }));
        erTimetableRerender();
      }
      function erTimetableHtml() {
        var days = erTimetableLoad();
        var todayIdx = (new Date().getDay() + 6) % 7;
        var selStyle = 'flex:1 1 100px;min-height:44px;padding:8px;' +
          'border:1.5px solid var(--line);border-radius:10px;' +
          'background:var(--card,#fff);color:inherit;max-width:100%';
        var rows = ER_TT_DAYS.map(function (day, di) {
          var isToday = di === todayIdx;
          var sels = [0, 1, 2].map(function (si) {
            var cur = days[di][si] || "";
            return '<select data-tt-slot="' + di + "-" + si +
              '" aria-label="' + erST(day[0], day[1]) + " slot " +
              (si + 1) + '" style="' + selStyle + '">' +
              ER_TT_SUBJECTS.map(function (s) {
                return '<option value="' + s[0] + '"' +
                  (s[0] === cur ? " selected" : "") + ">" +
                  erST(s[1], s[2]) + "</option>";
              }).join("") + "</select>";
          }).join("");
          return '<div style="display:flex;gap:8px;flex-wrap:wrap;' +
            'align-items:center;padding:8px;border-radius:10px;' +
            (isToday
              ? 'border:2px solid var(--accent,#e8930c);' +
                'background:var(--accent-soft,rgba(232,147,12,.08));'
              : 'border:1px solid var(--line);') + '">' +
            '<b style="flex:0 0 92px;">' + erST(day[0], day[1]) +
            (isToday
              ? ' <span style="color:var(--accent-dark,#c77f08);">' +
                erST("(आज)", "(Today)") + "</span>"
              : "") + "</b>" + sels + "</div>";
        }).join("");
        return '<section class="tb-card" id="er-timetable-card" data-home-extra aria-label="' +
          erST("साप्ताहिक समय-सारणी", "Weekly Timetable") + '">' +
          "<h2>🗓️ " + erST("साप्ताहिक समय-सारणी", "Weekly Timetable") +
          "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted);">' +
          erST("हर दिन 3 slot — विषय चुनो, Save करो। रोज़ दोहराव रखो, रविवार Mock Test के लिए।",
               "Three slots a day — pick subjects and save. Revise daily, keep Sunday for a mock test.") +
          "</p>" +
          '<div style="display:grid;gap:6px;">' + rows + "</div>" +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0;">' +
          '<button class="btn btn-primary" type="button" data-tt-save="1">' +
          erST("समय-सारणी Save करो", "Save timetable") + "</button>" +
          '<button class="outline-cyan-btn" type="button" data-tt-preset="1">' +
          erST("संतुलित सप्ताह लगाओ", "Apply balanced week") + "</button>" +
          '<button class="outline-cyan-btn" type="button" data-tt-clear="1">' +
          erST("साफ़ करो", "Clear") + "</button></div>" +
          '<div id="er-timetable-summary" aria-live="polite">' +
          erTimetableSummaryHtml(days) + "</div></section>";
      }

      /* Yaad karne wali taalikaayein (13 Dec 2026): varg 1-30,
         ghan 1-20, bhinn-pratishat, akshar-sthaan (EJOTY),
         abhaajya + vibhaajyata, maatrak badlaav — aur
         chhipaakar abhyaas (random sawal, 4 option, streak,
         best streak erTablesBest mein). Research: SSC/RRB
         speed ke liye yahi taalikaayein sabse zyada kaam ki
         hain; saare maan ganana se bane hain, copy nahi. */
      var ER_TBL_TABS = [
        ["sq", "वर्ग · घन", "Squares · Cubes"],
        ["frac", "भिन्न · %", "Fraction · %"],
        ["alpha", "अक्षर-स्थान", "Letter Positions"],
        ["prime", "अभाज्य · विभाज्यता", "Primes · Divisibility"],
        ["unit", "मात्रक बदलना", "Unit Conversion"]
      ];
      function erTblState() {
        if (!window.__erTables)
          window.__erTables = { tab: "sq", quiz: null };
        return window.__erTables;
      }
      function erTblBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erTablesBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erTblCell(a, b, hot) {
        return '<div style="border:1px solid var(--line);border-radius:10px;' +
          'padding:7px 4px;text-align:center;' +
          (hot ? "border-color:#f97316;background:rgba(249,115,22,.10);" : "") +
          '"><b class="num">' + a + '</b><br><span class="num" ' +
          'style="color:var(--muted)">' + b + "</span></div>";
      }
      function erTblGrid(cells) {
        return '<div style="display:grid;grid-template-columns:' +
          'repeat(auto-fill,minmax(74px,1fr));gap:6px">' +
          cells.join("") + "</div>";
      }
      function erTblFracPct(n, d) {
        var v = Math.round(n * 10000 / d) / 100;
        return (v % 1 === 0 ? String(v) : String(v)) + "%";
      }
      function erTablesBodyHtml(tab) {
        var i, cells = [];
        if (tab === "sq") {
          for (i = 1; i <= 30; i++)
            cells.push(erTblCell(i, i * i + (i <= 20 ? " · " + i * i * i : ""),
              i % 5 === 0));
          return '<p style="margin:0 0 8px;color:var(--muted)">' +
            erST("ऊपर संख्या, नीचे वर्ग" , "Number on top, square below") +
            erST(" · घन (1–20 तक)", " · cube (up to 20)") + "</p>" +
            erTblGrid(cells);
        }
        if (tab === "frac") {
          var fr = [[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],
            [1,6],[5,6],[1,7],[2,7],[3,7],[1,8],[3,8],[5,8],[7,8],[1,9],
            [1,10],[1,11],[1,12],[1,14],[1,15],[1,16],[1,20],[1,25]];
          fr.forEach(function (f) {
            cells.push(erTblCell(f[0] + "/" + f[1], erTblFracPct(f[0], f[1]),
              f[0] === 1 && f[1] <= 8));
          });
          return '<p style="margin:0 0 8px;color:var(--muted)">' +
            erST("लाभ-हानि और ब्याज में यही सबसे तेज़ काम आता है।",
                 "This is the fastest shortcut in profit-loss and interest.") +
            "</p>" + erTblGrid(cells);
        }
        if (tab === "alpha") {
          for (i = 0; i < 26; i++) {
            var ch = String.fromCharCode(65 + i);
            cells.push(erTblCell(ch, (i + 1) + " ↔ " +
              String.fromCharCode(90 - i), "EJOTY".indexOf(ch) >= 0));
          }
          return '<p style="margin:0 0 8px;color:var(--muted)">' +
            erST("EJOTY याद रखो — E=5, J=10, O=15, T=20, Y=25। साथ में उल्टा अक्षर (A↔Z)।",
                 "Remember EJOTY — E=5, J=10, O=15, T=20, Y=25. Opposite letter shown too (A↔Z).") +
            "</p>" + erTblGrid(cells);
        }
        if (tab === "prime") {
          var primes = [];
          for (i = 2; i <= 100; i++) {
            var ok = true;
            for (var j = 2; j * j <= i; j++) if (i % j === 0) { ok = false; break; }
            if (ok) primes.push(i);
          }
          var rules = [
            ["2", "अंतिम अंक सम", "Last digit even"],
            ["3", "अंकों का योग 3 से कटे", "Digit sum divisible by 3"],
            ["4", "अंतिम 2 अंक 4 से कटें", "Last 2 digits divisible by 4"],
            ["5", "अंत में 0 या 5", "Ends with 0 or 5"],
            ["6", "2 और 3 दोनों से कटे", "Divisible by both 2 and 3"],
            ["8", "अंतिम 3 अंक 8 से कटें", "Last 3 digits divisible by 8"],
            ["9", "अंकों का योग 9 से कटे", "Digit sum divisible by 9"],
            ["11", "एकांतर अंकों के योग का अंतर 0 या 11 का गुणज",
                   "Difference of alternate digit sums is 0 or a multiple of 11"]
          ];
          return '<p style="margin:0 0 8px;color:var(--muted)">' +
            erST("1–100 तक ", "Primes up to 100: ") +
            '<b class="num">' + primes.length + "</b> " +
            erST("अभाज्य संख्याएँ", "prime numbers") + "</p>" +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">' +
            primes.map(function (p) {
              return '<span class="num" style="border:1px solid var(--line);' +
                'border-radius:999px;padding:4px 10px">' + p + "</span>";
            }).join("") + "</div>" +
            rules.map(function (r) {
              return '<p style="margin:0 0 6px"><b class="num">' + r[0] +
                "</b> — " + erST(r[1], r[2]) + "</p>";
            }).join("");
        }
        var units = [
          ["1 km/h = 5/18 m/s", "गति बदलने का नियम", "Speed conversion rule"],
          ["1 m/s = 18/5 km/h", "उल्टा नियम", "Reverse rule"],
          ["1 hectare = 10,000 m²", "क्षेत्रफल", "Area"],
          ["1 acre ≈ 4,047 m²", "क्षेत्रफल", "Area"],
          ["1 litre = 1,000 cm³", "आयतन", "Volume"],
          ["1 tonne = 1,000 kg", "भार", "Weight"],
          ["1 quintal = 100 kg", "भार", "Weight"],
          ["√2 ≈ 1.414 · √3 ≈ 1.732", "वर्गमूल", "Square roots"],
          ["√5 ≈ 2.236 · π ≈ 22/7", "स्थिरांक", "Constants"]
        ];
        return units.map(function (u) {
          return '<p style="margin:0 0 6px"><b class="num">' + u[0] +
            '</b> <span style="color:var(--muted)">— ' +
            erST(u[1], u[2]) + "</span></p>";
        }).join("");
      }
      function erTblQuizMake(tab) {
        function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
        function opts(ans, gen) {
          var set = [ans], guard = 0;
          while (set.length < 4 && guard++ < 60) {
            var v = gen();
            if (set.indexOf(v) < 0) set.push(v);
          }
          for (var i = set.length - 1; i > 0; i--) {
            var k = Math.floor(Math.random() * (i + 1));
            var tmp = set[i]; set[i] = set[k]; set[k] = tmp;
          }
          return set;
        }
        var n, ans;
        if (tab === "frac") {
          var d = [2,3,4,5,6,7,8,9,10,11,12,14,15,16,20,25][ri(0, 15)];
          ans = erTblFracPct(1, d);
          return { q: "1/" + d + " = ?", ans: ans,
            opts: opts(ans, function () {
              return erTblFracPct(1, [2,3,4,5,6,7,8,9,10,11,12,14,15,16,20,25][ri(0, 15)]);
            }) };
        }
        if (tab === "alpha") {
          n = ri(0, 25);
          var ch = String.fromCharCode(65 + n);
          if (Math.random() < 0.5) {
            ans = String(n + 1);
            return { q: ch + " = ?", ans: ans,
              opts: opts(ans, function () { return String(ri(1, 26)); }) };
          }
          ans = String.fromCharCode(90 - n);
          return { q: ch + " ↔ ?", ans: ans,
            opts: opts(ans, function () {
              return String.fromCharCode(65 + ri(0, 25));
            }) };
        }
        if (tab === "prime") {
          n = ri(11, 99);
          var isP = true;
          for (var j = 2; j * j <= n; j++) if (n % j === 0) isP = false;
          ans = isP ? erST("अभाज्य है", "Prime") : erST("अभाज्य नहीं", "Not prime");
          var other = isP ? erST("अभाज्य नहीं", "Not prime") : erST("अभाज्य है", "Prime");
          return { q: n + " — ?", ans: ans,
            opts: Math.random() < 0.5 ? [ans, other] : [other, ans] };
        }
        if (tab === "unit") {
          n = [18, 36, 54, 72, 90, 108][ri(0, 5)];
          ans = String(n * 5 / 18) + " m/s";
          return { q: n + " km/h = ?", ans: ans,
            opts: opts(ans, function () {
              return String([5,10,15,20,25,30][ri(0, 5)]) + " m/s";
            }) };
        }
        if (Math.random() < 0.5) {
          n = ri(6, 30); ans = String(n * n);
          return { q: n + "² = ?", ans: ans,
            opts: opts(ans, function () {
              var m = ri(6, 30); return String(m * m);
            }) };
        }
        n = ri(4, 20); ans = String(n * n * n);
        return { q: n + "³ = ?", ans: ans,
          opts: opts(ans, function () {
            var m = ri(4, 20); return String(m * m * m);
          }) };
      }
      function erTablesQuizHtml() {
        var st = erTblState(), qz = st.quiz;
        if (!qz)
          return '<button class="btn btn-primary" type="button" ' +
            'data-tbl-quiz-start="1">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" +
            (erTblBest()
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak", "Best streak") +
                ': <b class="num">' + erTblBest() + "</b></span>"
              : "");
        return '<div style="border:1.5px solid #f97316;border-radius:12px;' +
          'padding:12px">' +
          '<p style="margin:0 0 4px;color:var(--muted)">' +
          erST("सही", "Correct") + ' <b class="num">' + qz.score +
          "</b> / <b class=\"num\">" + qz.total + "</b> · Streak " +
          '<b class="num">' + qz.streak + "</b> · " +
          erST("सबसे लंबी", "Best") + ' <b class="num">' +
          Math.max(erTblBest(), qz.streak) + "</b></p>" +
          (qz.msg
            ? '<p style="margin:0 0 8px" role="status">' + qz.msg + "</p>"
            : "") +
          '<p class="num" style="margin:0 0 10px;font-size:26px;' +
          'font-weight:800">' + qz.cur.q + "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
          qz.cur.opts.map(function (o) {
            return '<button class="outline-cyan-btn num" type="button" ' +
              'data-tbl-opt="' + o + '">' + o + "</button>";
          }).join("") +
          '<button class="outline-cyan-btn" type="button" ' +
          'data-tbl-quiz-stop="1">' +
          erST("बंद करो", "Stop") + "</button></div></div>";
      }
      function erTablesHtml() {
        var st = erTblState();
        var tabs = ER_TBL_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-tbl-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        return '<section class="tb-card" id="er-tables-card" data-home-extra aria-label="' +
          erST("याद करने वाली तालिकाएँ", "Tables to Memorise") + '">' +
          "<h2>🧮 " + erST("याद करने वाली तालिकाएँ", "Tables to Memorise") +
          "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("रोज़ 2 मिनट देखो, फिर छिपाकर अभ्यास करो — गणना तेज़ होगी।",
               "Glance for 2 minutes daily, then practise from memory — calculation gets faster.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">' +
          tabs + "</div>" +
          '<div id="er-tables-body">' + erTablesBodyHtml(st.tab) + "</div>" +
          '<div id="er-tables-quiz" style="margin-top:14px">' +
          erTablesQuizHtml() + "</div></section>";
      }
      function erTablesRefresh() {
        var card = document.getElementById("er-tables-card");
        if (card) card.outerHTML = erTablesHtml();
      }
      function erTablesQuizStart() {
        var st = erTblState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erTblQuizMake(st.tab) };
        erTablesRefresh();
      }
      function erTablesQuizAnswer(val) {
        var st = erTblState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        if (val === qz.cur.ans) {
          qz.score++; qz.streak++;
          qz.msg = erST("✅ सही!", "✅ Correct!");
          if (qz.streak > erTblBest()) {
            try {
              localStorage.setItem("erTablesBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.msg = erST("❌ सही उत्तर था ", "❌ Correct answer was ") +
            '<b class="num">' + qz.cur.ans + "</b>";
          qz.streak = 0;
        }
        qz.cur = erTblQuizMake(st.tab);
        erTablesRefresh();
      }
      function erTablesQuizStop() {
        erTblState().quiz = null;
        erTablesRefresh();
      }


      /* Sutra kendra (13 Dec 2026): ankganit, beejganit,
         kshetrafal-aayatan, trikonmiti, bhautiki ke sabse
         kaam ke sutra ek jagah + chhipaakar yaad-abhyaas
         (naam dekhkar sahi sutra chuno, streak, best streak
         erFormulaBest mein). Research: SATHEE IITK / RRB
         revision sheet — sutra-notebook roz dohraana sabse
         tez revision hai; saare sutra maanak hain, copy nahi. */
      var ER_FML_TABS = [
        ["arith", "अंकगणित", "Arithmetic"],
        ["algebra", "बीजगणित", "Algebra"],
        ["mens", "क्षेत्रफल · आयतन", "Area · Volume"],
        ["trig", "त्रिकोणमिति", "Trigonometry"],
        ["phys", "भौतिकी", "Physics"]
      ];
      var ER_FML = {
        arith: [
          ["प्रतिशत", "Percentage", "(Value ÷ Total) × 100"],
          ["क्रमिक प्रतिशत बदलाव", "Successive % change", "x + y + (xy ÷ 100)"],
          ["लाभ %", "Profit %", "(SP − CP) ÷ CP × 100"],
          ["क्रमिक छूट", "Successive discount", "d1 + d2 − (d1 × d2 ÷ 100)"],
          ["साधारण ब्याज", "Simple Interest", "P × R × T ÷ 100"],
          ["चक्रवृद्धि राशि", "Compound Amount", "P × (1 + R ÷ 100)^T"],
          ["CI − SI (2 वर्ष)", "CI − SI (2 years)", "P × (R ÷ 100)²"],
          ["औसत चाल (बराबर दूरी)", "Average speed (equal distance)", "2xy ÷ (x + y)"],
          ["दोनों साथ काम", "Two workers together", "(A × B) ÷ (A + B)"],
          ["दो संख्याओं का गुणनफल", "Product of two numbers", "LCM × HCF"],
          ["पहली n प्राकृतिक संख्याओं का योग", "Sum of first n natural numbers", "n × (n + 1) ÷ 2"],
          ["धारा के अनुकूल चाल", "Downstream speed", "Boat + Stream (b + s)"],
          ["धारा के प्रतिकूल चाल", "Upstream speed", "Boat − Stream (b − s)"],
          ["रेलगाड़ी खंभा पार करे", "Train crosses a pole", "Time = Train length ÷ Speed"]
        ],
        algebra: [
          ["(a + b)²", "(a + b)²", "a² + 2ab + b²"],
          ["(a − b)²", "(a − b)²", "a² − 2ab + b²"],
          ["a² − b²", "a² − b²", "(a + b)(a − b)"],
          ["(a + b)³", "(a + b)³", "a³ + b³ + 3ab(a + b)"],
          ["a³ + b³", "a³ + b³", "(a + b)(a² − ab + b²)"],
          ["a³ − b³", "a³ − b³", "(a − b)(a² + ab + b²)"],
          ["x + 1/x = k हो तो x² + 1/x²", "If x + 1/x = k, x² + 1/x²", "k² − 2"],
          ["x + 1/x = k हो तो x³ + 1/x³", "If x + 1/x = k, x³ + 1/x³", "k³ − 3k"],
          ["a + b + c = 0 हो तो a³ + b³ + c³", "If a + b + c = 0, a³ + b³ + c³", "3abc"],
          ["AP का nवाँ पद", "AP nth term", "a + (n − 1)d"],
          ["AP का योग", "AP sum", "n ÷ 2 × [2a + (n − 1)d]"],
          ["द्विघात समीकरण के मूल", "Quadratic roots", "[−b ± √(b² − 4ac)] ÷ 2a"]
        ],
        mens: [
          ["वर्ग का क्षेत्रफल", "Square area", "Side² (a²)"],
          ["आयत का क्षेत्रफल", "Rectangle area", "Length × Breadth (l × b)"],
          ["त्रिभुज का क्षेत्रफल", "Triangle area", "½ × Base × Height"],
          ["समबाहु त्रिभुज का क्षेत्रफल", "Equilateral triangle area", "(√3 ÷ 4) × Side²"],
          ["वृत्त का क्षेत्रफल", "Circle area", "πr²"],
          ["वृत्त की परिधि", "Circle circumference", "2πr"],
          ["समलंब का क्षेत्रफल", "Trapezium area", "½ × (a + b) × h"],
          ["घन का आयतन", "Cube volume", "Side³ (a³)"],
          ["घनाभ का आयतन", "Cuboid volume", "l × b × h"],
          ["बेलन का आयतन", "Cylinder volume", "πr²h"],
          ["शंकु का आयतन", "Cone volume", "⅓πr²h"],
          ["गोले का आयतन", "Sphere volume", "(4 ÷ 3)πr³"],
          ["गोले का पृष्ठ क्षेत्रफल", "Sphere surface area", "4πr²"],
          ["n भुजा वाले बहुभुज के अंतःकोणों का योग", "Polygon interior angle sum", "(n − 2) × 180°"]
        ],
        trig: [
          ["sin²θ + cos²θ", "sin²θ + cos²θ", "1"],
          ["1 + tan²θ", "1 + tan²θ", "sec²θ"],
          ["1 + cot²θ", "1 + cot²θ", "cosec²θ"],
          ["tanθ", "tanθ", "sinθ ÷ cosθ"],
          ["sin(90° − θ)", "sin(90° − θ)", "cosθ"],
          ["tan(90° − θ)", "tan(90° − θ)", "cotθ"],
          ["sin 30°", "sin 30°", "½"],
          ["cos 60°", "cos 60°", "½"],
          ["tan 45°", "tan 45°", "1"],
          ["sin 60°", "sin 60°", "√3 ÷ 2"],
          ["ऊँचाई ÷ छाया (उन्नयन कोण θ)", "Height ÷ shadow (elevation θ)", "tanθ"],
          ["पाइथागोरस प्रमेय", "Pythagoras theorem", "Hypotenuse² = Base² + Perpendicular²"]
        ],
        phys: [
          ["चाल", "Speed", "Distance ÷ Time"],
          ["त्वरण", "Acceleration", "(Final − Initial velocity) ÷ Time"],
          ["बल", "Force", "Mass × Acceleration (m × a)"],
          ["संवेग", "Momentum", "Mass × Velocity (m × v)"],
          ["कार्य", "Work", "Force × Displacement"],
          ["शक्ति", "Power", "Work ÷ Time"],
          ["गतिज ऊर्जा", "Kinetic energy", "½ × m × v²"],
          ["स्थितिज ऊर्जा", "Potential energy", "m × g × h"],
          ["घनत्व", "Density", "Mass ÷ Volume"],
          ["दाब", "Pressure", "Force ÷ Area"],
          ["ओम का नियम", "Ohm's law", "V = I × R"],
          ["विद्युत शक्ति", "Electric power", "V × I"],
          ["आवृत्ति और आवर्तकाल", "Frequency and period", "Frequency = 1 ÷ Period"],
          ["तरंग की चाल", "Wave speed", "Frequency × Wavelength"]
        ]
      };
      function erFmlState() {
        if (!window.__erFormula)
          window.__erFormula = { tab: "arith", quiz: null };
        return window.__erFormula;
      }
      function erFmlBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erFormulaBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erFmlShuffle(a) {
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }
      function erFmlQuizMake(tab) {
        var list = ER_FML[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1], ans: item[2],
          opts: opts.map(function (o) { return o[2]; }) };
      }
      function erFmlQuizHtml() {
        var st = erFmlState(), qz = st.quiz;
        if (!qz) {
          var best = erFmlBest();
          return '<button type="button" data-fml-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var opts = qz.cur.opts.map(function (o) {
          return '<button type="button" data-fml-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left">' + esc(o) + "</button>";
        }).join("");
        return '<p style="margin:0 0 4px;color:var(--muted)">' +
          erST("इसका सही सूत्र चुनो:", "Choose the correct formula for:") +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-fml-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erFormulaHtml() {
        var st = erFmlState();
        var tabs = ER_FML_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-fml-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_FML[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(r[2]) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-formula-card" data-home-extra aria-label="' +
          erST("सूत्र केंद्र", "Formula Centre") + '">' +
          "<h2>📐 " + erST("सूत्र केंद्र", "Formula Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("रोज़ एक विषय के सूत्र देखो, फिर छिपाकर अभ्यास करो — परीक्षा से पहले यही सबसे तेज़ revision है।",
               "Glance at one topic daily, then practise from memory — the fastest revision before the exam.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-formula-quiz" style="margin-top:14px">' +
          erFmlQuizHtml() + "</div></section>";
      }
      function erFormulaRefresh() {
        var card = document.getElementById("er-formula-card");
        if (card) card.outerHTML = erFormulaHtml();
      }
      function erFormulaQuizStart() {
        var st = erFmlState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erFmlQuizMake(st.tab) };
        erFormulaRefresh();
      }
      function erFormulaQuizAnswer(val) {
        var st = erFmlState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        if (val === qz.cur.ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erFmlBest()) {
            try {
              localStorage.setItem("erFormulaBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही सूत्र: ", "Wrong — correct formula: ") +
            "<b>" + esc(qz.cur.ans) + "</b>";
        }
        qz.cur = erFmlQuizMake(st.tab);
        erFormulaRefresh();
      }
      function erFormulaQuizStop() {
        erFmlState().quiz = null;
        erFormulaRefresh();
      }

      /* Muhavara kendra (13 Dec 2026): SSC GD/MTS/CGL Hindi
         mein muhavare-lokoktiyon se har shift 2-4 sawal aate
         hain (research: SSC GD Hindi vishleshana) — sabse
         zyada poochhe jaane wale 60 muhavare 4 samoohon mein
         + arth chhipaakar yaad-abhyaas (streak, best streak
         erIdiomBest mein). Saare muhavare maanak hain,
         kisi site se copy nahi. English mode mein angrezi
         samkaksh + arth dikhta hai, Hindi leak nahi. */
      var ER_IDM_TABS = [
        ["body", "शरीर", "Body"],
        ["num", "संख्या · पशु", "Numbers · Animals"],
        ["feel", "भाव · व्यवहार", "Feelings · Behaviour"],
        ["lok", "लोकोक्तियाँ", "Proverbs"]
      ];
      var ER_IDM = {
        body: [
          ["आँखों का तारा होना", "Apple of one's eye", "बहुत प्रिय होना", "Very dear to someone"],
          ["अंगूठा दिखाना", "Give the thumbs down", "मना कर देना", "To refuse flatly"],
          ["कान भरना", "Poison someone's ears", "चुगली करना", "To backbite and mislead"],
          ["नाक कटना", "Lose face", "बदनामी होना", "To be disgraced"],
          ["दाँत खट्टे करना", "Give a bloody nose", "पराजित करना", "To defeat someone badly"],
          ["हाथ मलना", "Wring one's hands", "पछताना", "To regret bitterly"],
          ["पीठ थपथपाना", "Pat on the back", "शाबाशी देना", "To praise and encourage"],
          ["कलेजे पर साँप लोटना", "Green with envy", "ईर्ष्या होना", "To burn with jealousy"],
          ["मुँह में पानी आना", "Mouth-watering", "लालच होना", "To feel tempted to eat"],
          ["सिर पर कफ़न बाँधना", "Ready to die for it", "मरने को तैयार होना", "Prepared to sacrifice life"],
          ["पेट में चूहे दौड़ना", "Stomach rumbling", "बहुत भूख लगना", "To feel very hungry"],
          ["आँखें बिछाना", "Wait with open arms", "आतुरता से प्रतीक्षा करना", "To wait eagerly"],
          ["कमर कसना", "Gird up one's loins", "तैयार होना", "To get ready for action"],
          ["एड़ी-चोटी का ज़ोर लगाना", "Leave no stone unturned", "पूरी कोशिश करना", "To try with full effort"],
          ["नाक में दम करना", "Drive someone up the wall", "बहुत परेशान करना", "To trouble someone greatly"]
        ],
        num: [
          ["नौ दो ग्यारह होना", "Take to one's heels", "भाग जाना", "To run away"],
          ["उन्नीस-बीस का अंतर", "A hair's breadth apart", "बहुत कम अंतर", "A very slight difference"],
          ["तीन तेरह होना", "Scatter in all directions", "तितर-बितर होना", "To get dispersed"],
          ["ऊँट के मुँह में जीरा", "A drop in the ocean", "आवश्यकता से बहुत कम", "Far less than needed"],
          ["आस्तीन का साँप", "Snake in the grass", "कपटी मित्र", "A treacherous friend"],
          ["गूलर का फूल होना", "Once in a blue moon", "दुर्लभ होना", "Very rare to see"],
          ["घोड़े बेचकर सोना", "Sleep like a log", "निश्चिंत होकर सोना", "To sleep without worry"],
          ["बिल्ली के गले में घंटी बाँधना", "Bell the cat", "ख़तरनाक काम अपने सिर लेना", "To take up a risky task"],
          ["मगरमच्छ के आँसू", "Crocodile tears", "दिखावटी सहानुभूति", "False show of sorrow"],
          ["अंधे के हाथ बटेर लगना", "A windfall", "अचानक लाभ मिलना", "Unexpected gain by luck"],
          ["कुत्ते की मौत मरना", "Die a dog's death", "बुरी तरह मरना", "To die miserably"],
          ["साँप-छछूँदर की गति", "Between the devil and the deep sea", "दुविधा में पड़ना", "Caught in a dilemma"],
          ["एक पंथ दो काज", "Kill two birds with one stone", "एक काम से दो लाभ", "Two gains from one effort"],
          ["चार चाँद लगाना", "Add lustre", "शोभा बढ़ाना", "To enhance the beauty"],
          ["भेड़ की खाल में भेड़िया", "Wolf in sheep's clothing", "धोखेबाज़ व्यक्ति", "A deceitful person in disguise"]
        ],
        feel: [
          ["ईद का चाँद होना", "Seen once in a blue moon", "बहुत दिनों बाद दिखाई देना", "To appear after a long time"],
          ["हवा से बातें करना", "Run like the wind", "बहुत तेज़ दौड़ना", "To run very fast"],
          ["आग में घी डालना", "Add fuel to the fire", "क्रोध और बढ़ाना", "To make anger worse"],
          ["पानी-पानी होना", "Hang one's head in shame", "बहुत लज्जित होना", "To feel deeply ashamed"],
          ["लोहे के चने चबाना", "A hard nut to crack", "बहुत कठिन काम करना", "To do a very tough task"],
          ["दिन में तारे दिखाई देना", "See stars", "होश उड़ जाना", "To be stunned senseless"],
          ["बाग़-बाग़ होना", "On cloud nine", "बहुत प्रसन्न होना", "To be extremely happy"],
          ["टेढ़ी खीर", "A tough nut", "कठिन कार्य", "A difficult job"],
          ["श्रीगणेश करना", "Make a start", "आरंभ करना", "To begin something"],
          ["इतिश्री होना", "Come to an end", "समाप्त होना", "To be finished"],
          ["हाथ-पाँव फूलना", "Get cold feet", "घबरा जाना", "To panic with fear"],
          ["मुँह पर ताला लगाना", "Keep mum", "चुप रहना", "To stay silent"],
          ["अपने पाँव पर कुल्हाड़ी मारना", "Shoot oneself in the foot", "अपना नुकसान स्वयं करना", "To harm oneself"],
          ["आसमान सिर पर उठाना", "Raise the roof", "बहुत शोर मचाना", "To make a huge noise"],
          ["कच्चा चिट्ठा खोलना", "Spill the beans", "रहस्य प्रकट करना", "To reveal secrets"]
        ],
        lok: [
          ["अधजल गगरी छलकत जाए", "Empty vessels make the most noise", "कम ज्ञान वाला अधिक दिखावा करता है", "Little knowledge shows off most"],
          ["नाच न जाने आँगन टेढ़ा", "A bad workman blames his tools", "अपनी कमी छिपाकर दूसरों में दोष निकालना", "Blaming others for own faults"],
          ["जैसी करनी वैसी भरनी", "As you sow, so shall you reap", "कर्म के अनुसार फल मिलता है", "Result matches one's deeds"],
          ["ऊँची दुकान फीका पकवान", "All show, no substance", "दिखावा अधिक, गुण कम", "More show than quality"],
          ["खोदा पहाड़ निकली चुहिया", "Much ado about nothing", "मेहनत अधिक, फल कम", "Great effort, tiny result"],
          ["अंधा बाँटे रेवड़ी फिर-फिर अपने को दे", "Favouring one's own", "पक्षपात करना", "To favour one's own people"],
          ["घर की मुर्गी दाल बराबर", "Familiarity breeds contempt", "घर की चीज़ का मूल्य नहीं समझना", "Home things are undervalued"],
          ["दूर के ढोल सुहावने", "Distance lends enchantment", "दूर की चीज़ अच्छी लगती है", "Faraway things look better"],
          ["एक अनार सौ बीमार", "Too many claimants", "चीज़ कम, चाहने वाले अधिक", "One thing, many seekers"],
          ["चोर की दाढ़ी में तिनका", "A guilty conscience", "दोषी स्वयं संदेह करता है", "The guilty betray themselves"],
          ["बूँद-बूँद से घड़ा भरता है", "Many a little makes a mickle", "थोड़ा-थोड़ा करके बहुत होता है", "Small savings add up"],
          ["आप भला तो जग भला", "Good sees good everywhere", "अच्छे को सब अच्छे लगते हैं", "The good find all good"],
          ["जैसी बहे बयार पीठ तब तैसी दीजे", "Trim one's sails to the wind", "समय के अनुसार बदल जाना चाहिए", "Adapt to the times"],
          ["कंगाली में आटा गीला", "Misfortunes never come alone", "मुसीबत में और मुसीबत", "Trouble upon trouble"],
          ["हीरे की परख जौहरी जाने", "Only a jeweller knows a diamond", "गुण की पहचान गुणी ही करता है", "Only experts judge true worth"]
        ]
      };
      function erIdmState() {
        if (!window.__erIdiom)
          window.__erIdiom = { tab: "body", quiz: null };
        return window.__erIdiom;
      }
      function erIdmBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erIdiomBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erIdmQuizMake(tab) {
        var list = ER_IDM[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erIdmQuizHtml() {
        var st = erIdmState(), qz = st.quiz;
        if (!qz) {
          var best = erIdmBest();
          return '<button type="button" data-idm-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("अर्थ छिपाकर अभ्यास शुरू करो", "Start meaning practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var opts = (erST("hi", "en") === "en" ? qz.cur.optsEn
          : qz.cur.optsHi).map(function (o) {
          return '<button type="button" data-idm-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left">' + esc(o) + "</button>";
        }).join("");
        return '<p style="margin:0 0 4px;color:var(--muted)">' +
          erST("इसका सही अर्थ चुनो:", "Choose the correct meaning:") +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-idm-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erIdiomHtml() {
        var st = erIdmState();
        var tabs = ER_IDM_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-idm-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_IDM[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' +
            esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-idiom-card" data-home-extra aria-label="' +
          erST("मुहावरा केंद्र", "Idioms Centre") + '">' +
          "<h2>💬 " + erST("मुहावरा केंद्र", "Idioms Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC GD, MTS और CGL की Hindi में मुहावरे-लोकोक्तियों से हर shift सवाल आते हैं — रोज़ एक समूह देखो, फिर अर्थ छिपाकर अभ्यास करो।",
               "Idioms and proverbs appear in every SSC Hindi shift — glance at one group daily, then practise the meanings from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-idiom-quiz" style="margin-top:14px">' +
          erIdmQuizHtml() + "</div></section>";
      }
      function erIdiomRefresh() {
        var card = document.getElementById("er-idiom-card");
        if (card) card.outerHTML = erIdiomHtml();
      }
      function erIdiomQuizStart() {
        var st = erIdmState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erIdmQuizMake(st.tab) };
        erIdiomRefresh();
      }
      function erIdiomQuizAnswer(val) {
        var st = erIdmState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erIdmBest()) {
            try {
              localStorage.setItem("erIdiomBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही अर्थ: ", "Wrong — correct meaning: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erIdmQuizMake(st.tab);
        erIdiomRefresh();
      }
      function erIdiomQuizStop() {
        erIdmState().quiz = null;
        erIdiomRefresh();
      }

      /* Paryaayvaachi-Vilom kendra (13 Dec 2026): SSC GD Hindi
         mein paryaayvaachi 2-4 aur vilom 1-2 sawal har shift
         (research: SSC GD Hindi weightage, kai sources) —
         60 maanak shabd 4 samoohon mein + chhipaakar abhyaas
         (streak, best erSynBest mein). Kisi site se copy nahi.
         English mode mein angrezi shabd + arth/vilom, Hindi
         leak nahi. */
      var ER_SYN_TABS = [
        ["syn1", "पर्यायवाची · प्रकृति", "Synonyms · Nature", "syn"],
        ["syn2", "पर्यायवाची · सामान्य", "Synonyms · General", "syn"],
        ["ant1", "विलोम · 1", "Antonyms · 1", "ant"],
        ["ant2", "विलोम · 2", "Antonyms · 2", "ant"]
      ];
      var ER_SYN = {
        syn1: [
          ["सूर्य", "Sun", "रवि", "Star at the centre of our system"],
          ["चंद्रमा", "Moon", "शशि", "Earth's natural satellite"],
          ["कमल", "Lotus", "सरोज", "Pink flower that grows in ponds"],
          ["समुद्र", "Ocean", "सागर", "Vast body of salt water"],
          ["नदी", "River", "सरिता", "Natural stream flowing to the sea"],
          ["पर्वत", "Mountain", "गिरि", "Very high landform"],
          ["वन", "Forest", "कानन", "Large area full of trees"],
          ["वायु", "Wind", "समीर", "Moving air"],
          ["अग्नि", "Fire", "अनल", "Flames that give heat and light"],
          ["जल", "Water", "नीर", "Liquid we drink"],
          ["पृथ्वी", "Earth", "धरा", "Planet we live on"],
          ["आकाश", "Sky", "गगन", "Space above the earth"],
          ["बादल", "Cloud", "मेघ", "Mass of water vapour in the sky"],
          ["बिजली", "Lightning", "विद्युत", "Flash of light in a storm"],
          ["वृक्ष", "Tree", "तरु", "Tall plant with a trunk"]
        ],
        syn2: [
          ["राजा", "King", "नरेश", "Male ruler of a kingdom"],
          ["मित्र", "Friend", "सखा", "Person one likes and trusts"],
          ["शत्रु", "Enemy", "रिपु", "Person who opposes or harms"],
          ["घर", "Home", "गृह", "Place where one lives"],
          ["विद्यालय", "School", "पाठशाला", "Place where children study"],
          ["शिक्षक", "Teacher", "गुरु", "Person who teaches"],
          ["विद्यार्थी", "Student", "छात्र", "Person who studies"],
          ["धन", "Wealth", "संपत्ति", "Money and valuable property"],
          ["सोना", "Gold", "स्वर्ण", "Precious yellow metal"],
          ["चाँदी", "Silver", "रजत", "Precious white metal"],
          ["आँख", "Eye", "नेत्र", "Organ used for seeing"],
          ["हाथ", "Hand", "कर", "Part at the end of the arm"],
          ["सिर", "Head", "मस्तक", "Top part of the body"],
          ["शरीर", "Body", "काया", "Whole physical form of a person"],
          ["मन", "Mind", "चित्त", "Part that thinks and feels"]
        ],
        ant1: [
          ["दिन", "Day", "रात", "Night"],
          ["सुख", "Happiness", "दुःख", "Sorrow"],
          ["लाभ", "Profit", "हानि", "Loss"],
          ["जय", "Victory", "पराजय", "Defeat"],
          ["आदि", "Beginning", "अंत", "End"],
          ["उदय", "Rise", "अस्त", "Set"],
          ["उत्थान", "Uplift", "पतन", "Fall"],
          ["आस्तिक", "Believer", "नास्तिक", "Non-believer"],
          ["साकार", "With form", "निराकार", "Formless"],
          ["सगुण", "With qualities", "निर्गुण", "Without qualities"],
          ["उपकार", "Favour", "अपकार", "Harm"],
          ["स्वतंत्र", "Independent", "परतंत्र", "Dependent"],
          ["स्वाधीन", "Self-reliant", "पराधीन", "Subordinate"],
          ["अनुकूल", "Favourable", "प्रतिकूल", "Adverse"],
          ["संयोग", "Union", "वियोग", "Separation"]
        ],
        ant2: [
          ["नवीन", "New", "प्राचीन", "Ancient"],
          ["सरल", "Simple", "कठिन", "Difficult"],
          ["कठोर", "Hard", "कोमल", "Soft"],
          ["मधुर", "Sweet", "कटु", "Bitter"],
          ["प्रकाश", "Light", "अंधकार", "Darkness"],
          ["जन्म", "Birth", "मरण", "Death"],
          ["जीवन", "Life", "मृत्यु", "Demise"],
          ["प्रश्न", "Question", "उत्तर", "Answer"],
          ["आरोह", "Ascent", "अवरोह", "Descent"],
          ["आय", "Income", "व्यय", "Expenditure"],
          ["क्रय", "Purchase", "विक्रय", "Sale"],
          ["स्थूल", "Gross", "सूक्ष्म", "Subtle"],
          ["जड़", "Inert", "चेतन", "Conscious"],
          ["गुप्त", "Hidden", "प्रकट", "Revealed"],
          ["हर्ष", "Joy", "शोक", "Grief"]
        ]
      };
      function erSynState() {
        if (!window.__erSyn)
          window.__erSyn = { tab: "syn1", quiz: null };
        return window.__erSyn;
      }
      function erSynKind(tab) {
        for (var i = 0; i < ER_SYN_TABS.length; i++)
          if (ER_SYN_TABS[i][0] === tab) return ER_SYN_TABS[i][3];
        return "syn";
      }
      function erSynBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erSynBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erSynQuizMake(tab) {
        var list = ER_SYN[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { kind: erSynKind(tab), nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erSynQuizHtml() {
        var st = erSynState(), qz = st.quiz;
        if (!qz) {
          var best = erSynBest();
          return '<button type="button" data-wd-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var opts = (erST("hi", "en") === "en" ? qz.cur.optsEn
          : qz.cur.optsHi).map(function (o) {
          return '<button type="button" data-wd-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left">' + esc(o) + "</button>";
        }).join("");
        var ask = qz.cur.kind === "ant"
          ? erST("इसका सही विलोम चुनो:", "Choose the correct antonym:")
          : erST("इसका सही पर्यायवाची चुनो:", "Choose the correct meaning:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-wd-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erSynHtml() {
        var st = erSynState();
        var tabs = ER_SYN_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-wd-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_SYN[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' +
            esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-syn-card" data-home-extra aria-label="' +
          erST("पर्यायवाची-विलोम केंद्र", "Synonyms-Antonyms Centre") + '">' +
          "<h2>🔤 " + erST("पर्यायवाची-विलोम केंद्र", "Synonyms-Antonyms Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC GD, MTS और CGL की Hindi में पर्यायवाची-विलोम से हर shift 3-6 सवाल आते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Synonyms and antonyms bring 3-6 questions in every SSC Hindi shift — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-syn-quiz" style="margin-top:14px">' +
          erSynQuizHtml() + "</div></section>";
      }
      function erSynRefresh() {
        var card = document.getElementById("er-syn-card");
        if (card) card.outerHTML = erSynHtml();
      }
      function erSynQuizStart() {
        var st = erSynState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erSynQuizMake(st.tab) };
        erSynRefresh();
      }
      function erSynQuizAnswer(val) {
        var st = erSynState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erSynBest()) {
            try {
              localStorage.setItem("erSynBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erSynQuizMake(st.tab);
        erSynRefresh();
      }
      function erSynQuizStop() {
        erSynState().quiz = null;
        erSynRefresh();
      }

      /* Sandhi-Samaas kendra (13 Dec 2026): SSC GD Hindi
         syllabus mein sandhi-vichhed aur samaas-vigrah dono
         seedhe diye hain, IBPS RRB mein milakar 3-6 sawal
         (research: kai sources) — 60 maanak shabd 4 samoohon
         mein + chhipaakar abhyaas (streak, best erSandhiBest
         mein). Kisi site se copy nahi. English mode mein
         angrezi roop + arth, Hindi leak nahi. */
      var ER_SS_TABS = [
        ["swar", "स्वर संधि", "Vowel Sandhi", "sandhi"],
        ["vyanjan", "व्यंजन-विसर्ग संधि", "Consonant-Visarga", "sandhi"],
        ["samas1", "समास · तत्पुरुष आदि", "Samas · Tatpurush etc.", "samas"],
        ["samas2", "समास · अव्ययीभाव आदि", "Samas · Avyayibhav etc.", "samas"]
      ];
      var ER_SS = {
        swar: [
          ["विद्यालय", "Vidyalaya", "विद्या + आलय · दीर्घ", "Vidya + Aalaya · Dirgha"],
          ["हिमालय", "Himalaya", "हिम + आलय · दीर्घ", "Him + Aalaya · Dirgha"],
          ["रवींद्र", "Ravindra", "रवि + इंद्र · दीर्घ", "Ravi + Indra · Dirgha"],
          ["परीक्षा", "Pariksha", "परि + ईक्षा · दीर्घ", "Pari + Iksha · Dirgha"],
          ["देवेंद्र", "Devendra", "देव + इंद्र · गुण", "Dev + Indra · Guna"],
          ["गणेश", "Ganesh", "गण + ईश · गुण", "Gan + Ish · Guna"],
          ["महोत्सव", "Mahotsav", "महा + उत्सव · गुण", "Maha + Utsav · Guna"],
          ["सूर्योदय", "Suryodaya", "सूर्य + उदय · गुण", "Surya + Udaya · Guna"],
          ["सदैव", "Sadaiv", "सदा + एव · वृद्धि", "Sada + Ev · Vriddhi"],
          ["एकैक", "Ekaik", "एक + एक · वृद्धि", "Ek + Ek · Vriddhi"],
          ["इत्यादि", "Ityadi", "इति + आदि · यण", "Iti + Aadi · Yan"],
          ["अत्यधिक", "Atyadhik", "अति + अधिक · यण", "Ati + Adhik · Yan"],
          ["प्रत्येक", "Pratyek", "प्रति + एक · यण", "Prati + Ek · Yan"],
          ["स्वागत", "Swagat", "सु + आगत · यण", "Su + Aagat · Yan"],
          ["नायक", "Nayak", "नै + अक · अयादि", "Nai + Ak · Ayadi"]
        ],
        vyanjan: [
          ["दिग्गज", "Diggaj", "दिक् + गज · व्यंजन", "Dik + Gaj · Consonant"],
          ["सज्जन", "Sajjan", "सत् + जन · व्यंजन", "Sat + Jan · Consonant"],
          ["उज्ज्वल", "Ujjwal", "उत् + ज्वल · व्यंजन", "Ut + Jwal · Consonant"],
          ["उच्चारण", "Uchcharan", "उत् + चारण · व्यंजन", "Ut + Charan · Consonant"],
          ["संतोष", "Santosh", "सम् + तोष · व्यंजन", "Sam + Tosh · Consonant"],
          ["संयोग", "Sanyog", "सम् + योग · व्यंजन", "Sam + Yog · Consonant"],
          ["अहंकार", "Ahankar", "अहम् + कार · व्यंजन", "Aham + Kar · Consonant"],
          ["जगन्नाथ", "Jagannath", "जगत् + नाथ · व्यंजन", "Jagat + Nath · Consonant"],
          ["वागीश", "Vagish", "वाक् + ईश · व्यंजन", "Vak + Ish · Consonant"],
          ["निश्चल", "Nishchal", "निः + चल · विसर्ग", "Nih + Chal · Visarga"],
          ["निर्धन", "Nirdhan", "निः + धन · विसर्ग", "Nih + Dhan · Visarga"],
          ["दुर्बल", "Durbal", "दुः + बल · विसर्ग", "Duh + Bal · Visarga"],
          ["मनोहर", "Manohar", "मनः + हर · विसर्ग", "Manah + Har · Visarga"],
          ["नमस्कार", "Namaskar", "नमः + कार · विसर्ग", "Namah + Kar · Visarga"],
          ["निराशा", "Nirasha", "निः + आशा · विसर्ग", "Nih + Aasha · Visarga"]
        ],
        samas1: [
          ["राजमहल", "Rajmahal", "राजा का महल · तत्पुरुष", "King's palace · Tatpurush"],
          ["हस्तलिखित", "Hastlikhit", "हाथ से लिखित · तत्पुरुष", "Written by hand · Tatpurush"],
          ["रसोईघर", "Rasoighar", "रसोई के लिए घर · तत्पुरुष", "Room for cooking · Tatpurush"],
          ["देशभक्ति", "Deshbhakti", "देश की भक्ति · तत्पुरुष", "Devotion to country · Tatpurush"],
          ["ग्रामगत", "Gramgat", "ग्राम को गया · तत्पुरुष", "Gone to the village · Tatpurush"],
          ["नीलकमल", "Neelkamal", "नीला कमल · कर्मधारय", "Blue lotus · Karmadharay"],
          ["महात्मा", "Mahatma", "महान आत्मा · कर्मधारय", "Great soul · Karmadharay"],
          ["महापुरुष", "Mahapurush", "महान पुरुष · कर्मधारय", "Great man · Karmadharay"],
          ["चंद्रमुख", "Chandramukh", "चंद्र जैसा मुख · कर्मधारय", "Moon-like face · Karmadharay"],
          ["त्रिलोक", "Trilok", "तीन लोकों का समूह · द्विगु", "Group of three worlds · Dvigu"],
          ["नवरात्र", "Navratra", "नौ रात्रियों का समूह · द्विगु", "Group of nine nights · Dvigu"],
          ["चौराहा", "Chauraha", "चार राहों का समूह · द्विगु", "Group of four roads · Dvigu"],
          ["सप्ताह", "Saptah", "सात दिनों का समूह · द्विगु", "Group of seven days · Dvigu"],
          ["त्रिभुज", "Tribhuj", "तीन भुजाओं का समूह · द्विगु", "Group of three sides · Dvigu"],
          ["दोपहर", "Dopahar", "दो पहरों का समूह · द्विगु", "Group of two pahars · Dvigu"]
        ],
        samas2: [
          ["यथाशक्ति", "Yathashakti", "शक्ति के अनुसार · अव्ययीभाव", "As per capacity · Avyayibhav"],
          ["प्रतिदिन", "Pratidin", "हर दिन · अव्ययीभाव", "Every day · Avyayibhav"],
          ["आजीवन", "Aajivan", "जीवन भर · अव्ययीभाव", "Lifelong · Avyayibhav"],
          ["यथासंभव", "Yathasambhav", "जैसा संभव हो · अव्ययीभाव", "As far as possible · Avyayibhav"],
          ["भरपेट", "Bharpet", "पेट भरकर · अव्ययीभाव", "To one's fill · Avyayibhav"],
          ["माता-पिता", "Mata-Pita", "माता और पिता · द्वंद्व", "Mother and father · Dvandva"],
          ["दाल-रोटी", "Dal-Roti", "दाल और रोटी · द्वंद्व", "Dal and roti · Dvandva"],
          ["सुख-दुःख", "Sukh-Dukh", "सुख और दुःख · द्वंद्व", "Joy and sorrow · Dvandva"],
          ["रात-दिन", "Raat-Din", "रात और दिन · द्वंद्व", "Night and day · Dvandva"],
          ["दशानन", "Dashanan", "दस आनन हैं जिसके · बहुव्रीहि", "One with ten faces · Bahuvrihi"],
          ["चतुर्भुज", "Chaturbhuj", "चार भुजाएँ हैं जिसकी · बहुव्रीहि", "One with four arms · Bahuvrihi"],
          ["त्रिनेत्र", "Trinetra", "तीन नेत्र हैं जिसके · बहुव्रीहि", "One with three eyes · Bahuvrihi"],
          ["पीतांबर", "Pitambar", "पीला अंबर है जिसका · बहुव्रीहि", "One with yellow garment · Bahuvrihi"],
          ["लंबोदर", "Lambodar", "लंबा उदर है जिसका · बहुव्रीहि", "One with a large belly · Bahuvrihi"],
          ["चक्रपाणि", "Chakrapani", "चक्र है पाणि में जिसके · बहुव्रीहि", "One with a discus in hand · Bahuvrihi"]
        ]
      };
      function erSsState() {
        if (!window.__erSs)
          window.__erSs = { tab: "swar", quiz: null };
        return window.__erSs;
      }
      function erSsKind(tab) {
        for (var i = 0; i < ER_SS_TABS.length; i++)
          if (ER_SS_TABS[i][0] === tab) return ER_SS_TABS[i][3];
        return "sandhi";
      }
      function erSsBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erSandhiBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erSsQuizMake(tab) {
        var list = ER_SS[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { kind: erSsKind(tab), nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erSsQuizHtml() {
        var st = erSsState(), qz = st.quiz;
        if (!qz) {
          var best = erSsBest();
          return '<button type="button" data-ss-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var opts = (erST("hi", "en") === "en" ? qz.cur.optsEn
          : qz.cur.optsHi).map(function (o) {
          return '<button type="button" data-ss-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left">' + esc(o) + "</button>";
        }).join("");
        var ask = qz.cur.kind === "samas"
          ? erST("इसका सही समास-विग्रह चुनो:", "Choose the correct expansion:")
          : erST("इसका सही संधि-विच्छेद चुनो:", "Choose the correct split:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-ss-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erSsHtml() {
        var st = erSsState();
        var tabs = ER_SS_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-ss-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_SS[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' +
            esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-ss-card" data-home-extra aria-label="' +
          erST("संधि-समास केंद्र", "Sandhi-Samas Centre") + '">' +
          "<h2>🧩 " + erST("संधि-समास केंद्र", "Sandhi-Samas Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC GD की Hindi में संधि-विच्छेद और समास-विग्रह सीधे syllabus में हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Sandhi splits and samas expansions are named in the SSC GD Hindi syllabus — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-ss-quiz" style="margin-top:14px">' +
          erSsQuizHtml() + "</div></section>";
      }
      function erSsRefresh() {
        var card = document.getElementById("er-ss-card");
        if (card) card.outerHTML = erSsHtml();
      }
      function erSsQuizStart() {
        var st = erSsState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erSsQuizMake(st.tab) };
        erSsRefresh();
      }
      function erSsQuizAnswer(val) {
        var st = erSsState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erSsBest()) {
            try {
              localStorage.setItem("erSandhiBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erSsQuizMake(st.tab);
        erSsRefresh();
      }
      function erSsQuizStop() {
        erSsState().quiz = null;
        erSsRefresh();
      }


      /* Upsarg-Pratyay kendra (13 Dec 2026): SSC GD Hindi
         syllabus mein upsarg aur pratyay seedhe diye hain
         (research: kai sources) — 60 maanak shabd 4 samoohon
         mein + chhipaakar abhyaas (streak, best erUpsargBest
         mein). Kisi site se copy nahi. English mode mein
         angrezi roop + arth, Hindi leak nahi. */
      var ER_UP_TABS = [["sans", "तत्सम उपसर्ग", "Sanskrit Prefixes", "upsarg"], ["hindi", "हिंदी-उर्दू उपसर्ग", "Hindi-Urdu Prefixes", "upsarg"], ["krit", "कृत् प्रत्यय", "Krit Suffixes", "pratyay"], ["taddhit", "तद्धित प्रत्यय", "Taddhit Suffixes", "pratyay"]];
      var ER_UP = {"sans": [["प्रहार", "Prahar", "प्र + हार", "pra + har (strike)"], ["पराजय", "Parajay", "परा + जय", "para + jay (defeat)"], ["अपमान", "Apman", "अप + मान", "ap + man (insult)"], ["संगम", "Sangam", "सम् + गम", "sam + gam (confluence)"], ["अनुचर", "Anuchar", "अनु + चर", "anu + char (follower)"], ["अवगुण", "Avgun", "अव + गुण", "av + gun (demerit)"], ["निर्दोष", "Nirdosh", "निर् + दोष", "nir + dosh (faultless)"], ["दुर्गम", "Durgam", "दुर् + गम", "dur + gam (hard to reach)"], ["विजय", "Vijay", "वि + जय", "vi + jay (victory)"], ["आजीवन", "Aajivan", "आ + जीवन", "aa + jivan (lifelong)"], ["निवास", "Nivas", "नि + वास", "ni + vas (residence)"], ["अधिकार", "Adhikar", "अधि + कार", "adhi + kar (right)"], ["अतिरिक्त", "Atirikt", "अति + रिक्त", "ati + rikt (extra)"], ["सुयोग", "Suyog", "सु + योग", "su + yog (good chance)"], ["उत्थान", "Utthan", "उत् + थान", "ut + than (rise)"]], "hindi": [["अज्ञान", "Agyan", "अ + ज्ञान", "a + gyan (ignorance)"], ["अनपढ़", "Anpadh", "अन + पढ़", "an + padh (unlettered)"], ["अधपका", "Adhpaka", "अध + पका", "adh + paka (half-cooked)"], ["उनतीस", "Untis", "उन + तीस", "un + tis (twenty-nine)"], ["औगुण", "Augun", "औ + गुण", "au + gun (fault)"], ["कुचाल", "Kuchal", "कु + चाल", "ku + chal (bad conduct)"], ["सपूत", "Saput", "स + पूत", "sa + put (worthy son)"], ["परदेश", "Pardesh", "पर + देश", "par + desh (foreign land)"], ["बदनाम", "Badnam", "बद + नाम", "bad + nam (infamous)"], ["बेईमान", "Beiman", "बे + ईमान", "be + iman (dishonest)"], ["नालायक", "Nalayak", "ना + लायक", "na + layak (unworthy)"], ["हरदिन", "Hardin", "हर + दिन", "har + din (every day)"], ["गैरहाज़िर", "Gairhazir", "गैर + हाज़िर", "gair + hazir (absent)"], ["लापता", "Lapata", "ला + पता", "la + pata (missing)"], ["भरपूर", "Bharpur", "भर + पूर", "bhar + pur (plentiful)"]], "krit": [["पढ़ाई", "Padhai", "पढ़ + आई", "padh + ai (study)"], ["लिखावट", "Likhawat", "लिख + आवट", "likh + awat (handwriting)"], ["पाठक", "Pathak", "पठ् + अक", "path + ak (reader)"], ["लेखक", "Lekhak", "लिख् + अक", "likh + ak (writer)"], ["दर्शक", "Darshak", "दृश् + अक", "drish + ak (viewer)"], ["चालक", "Chalak", "चल् + अक", "chal + ak (driver)"], ["सेवक", "Sevak", "सेव् + अक", "sev + ak (servant)"], ["हँसी", "Hansi", "हँस + ई", "hans + i (laughter)"], ["मिलाप", "Milap", "मिल + आप", "mil + ap (meeting)"], ["बचाव", "Bachav", "बच + आव", "bach + av (defence)"], ["थकावट", "Thakawat", "थक + आवट", "thak + awat (tiredness)"], ["सजावट", "Sajawat", "सज + आवट", "saj + awat (decoration)"], ["लड़ाई", "Ladai", "लड़ + आई", "lad + ai (fight)"], ["चढ़ाई", "Chadhai", "चढ़ + आई", "chadh + ai (climb)"], ["रुकावट", "Rukawat", "रुक + आवट", "ruk + awat (obstacle)"]], "taddhit": [["मिठास", "Mithas", "मीठा + आस", "mitha + as (sweetness)"], ["बचपन", "Bachpan", "बच्चा + पन", "bachcha + pan (childhood)"], ["बुढ़ापा", "Budhapa", "बूढ़ा + आपा", "budha + apa (old age)"], ["भारतीय", "Bharatiya", "भारत + ईय", "Bharat + iya (Indian)"], ["सामाजिक", "Samajik", "समाज + इक", "samaj + ik (social)"], ["धार्मिक", "Dharmik", "धर्म + इक", "dharm + ik (religious)"], ["अपनापन", "Apnapan", "अपना + पन", "apna + pan (closeness)"], ["मानवता", "Manavta", "मानव + ता", "manav + ta (humanity)"], ["सुंदरता", "Sundarta", "सुंदर + ता", "sundar + ta (beauty)"], ["मित्रता", "Mitrata", "मित्र + ता", "mitra + ta (friendship)"], ["गहराई", "Gahrai", "गहरा + आई", "gahra + ai (depth)"], ["ऊँचाई", "Unchai", "ऊँचा + आई", "uncha + ai (height)"], ["चतुराई", "Chaturai", "चतुर + आई", "chatur + ai (cleverness)"], ["भलाई", "Bhalai", "भला + आई", "bhala + ai (goodness)"], ["लड़कपन", "Ladakpan", "लड़का + पन", "ladka + pan (boyhood)"]]};
      function erUpState() {
        if (!window.__erUp) window.__erUp = { tab: "sans", quiz: null };
        return window.__erUp;
      }
      function erUpKind(tab) {
        for (var i = 0; i < ER_UP_TABS.length; i++)
          if (ER_UP_TABS[i][0] === tab) return ER_UP_TABS[i][3];
        return "upsarg";
      }
      function erUpBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erUpsargBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erUpQuizMake(tab) {
        var list = ER_UP[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { kind: erUpKind(tab), nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erUpQuizHtml() {
        var st = erUpState(), qz = st.quiz;
        if (!qz) {
          var best = erUpBest();
          return '<button type="button" data-up-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var opts = (erST("hi", "en") === "en" ? qz.cur.optsEn
          : qz.cur.optsHi).map(function (o) {
          return '<button type="button" data-up-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left">' + esc(o) + "</button>";
        }).join("");
        var ask = qz.cur.kind === "pratyay"
          ? erST("इसमें मूल शब्द + प्रत्यय चुनो:", "Choose the root + suffix:")
          : erST("इसमें उपसर्ग + मूल शब्द चुनो:", "Choose the prefix + root:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-up-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erUpHtml() {
        var st = erUpState();
        var tabs = ER_UP_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-up-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_UP[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' +
            esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-up-card" data-home-extra aria-label="' +
          erST("उपसर्ग-प्रत्यय केंद्र", "Prefix-Suffix Centre") + '">' +
          "<h2>🧱 " + erST("उपसर्ग-प्रत्यय केंद्र", "Prefix-Suffix Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC GD की Hindi में उपसर्ग और प्रत्यय सीधे syllabus में हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Prefixes and suffixes are named in the SSC GD Hindi syllabus — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-up-quiz" style="margin-top:14px">' +
          erUpQuizHtml() + "</div></section>";
      }
      function erUpRefresh() {
        var card = document.getElementById("er-up-card");
        if (card) card.outerHTML = erUpHtml();
      }
      function erUpQuizStart() {
        var st = erUpState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erUpQuizMake(st.tab) };
        erUpRefresh();
      }
      function erUpQuizAnswer(val) {
        var st = erUpState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erUpBest()) {
            try {
              localStorage.setItem("erUpsargBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erUpQuizMake(st.tab);
        erUpRefresh();
      }
      function erUpQuizStop() {
        erUpState().quiz = null;
        erUpRefresh();
      }

      /* Rasayan sutra kendra (13 Dec 2026): SSC GD / RRB NTPC
         general science mein aam naam <-> sutra, aml-kshar-
         lavan aur tatva sanket seedhe poochhe jate hain
         (research: kai sources) — 60 maanak sutra 4 samoohon
         mein + chhipaakar abhyaas (streak, best erChemBest
         mein). Kisi site se copy nahi. English mode mein
         angrezi naam, Hindi leak nahi. */
      var ER_CHEM_TABS = [["daily", "रोज़मर्रा यौगिक", "Everyday Compounds"], ["acids", "अम्ल", "Acids"], ["salts", "क्षार व लवण", "Bases & Salts"], ["elem", "तत्व संकेत", "Element Symbols"]];
      var ER_CHEM = {"daily": [["पानी", "Water", "H₂O"], ["साधारण नमक", "Common salt", "NaCl"], ["बेकिंग सोडा", "Baking soda", "NaHCO₃"], ["धोने का सोडा", "Washing soda", "Na₂CO₃·10H₂O"], ["ब्लीचिंग पाउडर", "Bleaching powder", "CaOCl₂"], ["प्लास्टर ऑफ़ पेरिस", "Plaster of Paris", "CaSO₄·½H₂O"], ["जिप्सम", "Gypsum", "CaSO₄·2H₂O"], ["बिना बुझा चूना", "Quicklime", "CaO"], ["बुझा चूना", "Slaked lime", "Ca(OH)₂"], ["चूना पत्थर", "Limestone", "CaCO₃"], ["सूखी बर्फ़", "Dry ice", "CO₂"], ["हँसाने वाली गैस", "Laughing gas", "N₂O"], ["ग्लूकोज़", "Glucose", "C₆H₁₂O₆"], ["चीनी (सुक्रोज़)", "Sucrose (sugar)", "C₁₂H₂₂O₁₁"], ["यूरिया", "Urea", "CO(NH₂)₂"]], "acids": [["हाइड्रोक्लोरिक अम्ल", "Hydrochloric acid", "HCl"], ["सल्फ्यूरिक अम्ल", "Sulphuric acid", "H₂SO₄"], ["नाइट्रिक अम्ल", "Nitric acid", "HNO₃"], ["एसिटिक अम्ल (सिरका)", "Acetic acid (vinegar)", "CH₃COOH"], ["सिट्रिक अम्ल (नींबू)", "Citric acid (lemon)", "C₆H₈O₇"], ["ऑक्सैलिक अम्ल (टमाटर)", "Oxalic acid (tomato)", "H₂C₂O₄"], ["लैक्टिक अम्ल (दही)", "Lactic acid (curd)", "C₃H₆O₃"], ["फ़ॉर्मिक अम्ल (चींटी)", "Formic acid (ant)", "HCOOH"], ["टार्टरिक अम्ल (इमली)", "Tartaric acid (tamarind)", "C₄H₆O₆"], ["कार्बोनिक अम्ल", "Carbonic acid", "H₂CO₃"], ["फ़ॉस्फ़ोरिक अम्ल", "Phosphoric acid", "H₃PO₄"], ["एस्कॉर्बिक अम्ल (विटामिन C)", "Ascorbic acid (vitamin C)", "C₆H₈O₆"], ["मैलिक अम्ल (सेब)", "Malic acid (apple)", "C₄H₆O₅"], ["बेंजोइक अम्ल", "Benzoic acid", "C₇H₆O₂"], ["बोरिक अम्ल", "Boric acid", "H₃BO₃"]], "salts": [["कास्टिक सोडा", "Caustic soda", "NaOH"], ["कास्टिक पोटाश", "Caustic potash", "KOH"], ["मिल्क ऑफ़ मैग्नीशिया", "Milk of magnesia", "Mg(OH)₂"], ["अमोनियम हाइड्रॉक्साइड", "Ammonium hydroxide", "NH₄OH"], ["नीला थोथा", "Blue vitriol", "CuSO₄·5H₂O"], ["हरा कसीस", "Green vitriol", "FeSO₄·7H₂O"], ["एप्सम नमक", "Epsom salt", "MgSO₄·7H₂O"], ["पोटैशियम परमैंगनेट", "Potassium permanganate", "KMnO₄"], ["शोरा (पोटैशियम नाइट्रेट)", "Saltpetre (potassium nitrate)", "KNO₃"], ["नौसादर (अमोनियम क्लोराइड)", "Ammonium chloride", "NH₄Cl"], ["कैल्शियम क्लोराइड", "Calcium chloride", "CaCl₂"], ["ज़िंक सल्फ़ेट", "Zinc sulphate", "ZnSO₄"], ["सिल्वर नाइट्रेट", "Silver nitrate", "AgNO₃"], ["सोडियम सल्फ़ेट", "Sodium sulphate", "Na₂SO₄"], ["पोटैशियम क्लोराइड", "Potassium chloride", "KCl"]], "elem": [["हाइड्रोजन", "Hydrogen", "H"], ["ऑक्सीजन", "Oxygen", "O"], ["कार्बन", "Carbon", "C"], ["नाइट्रोजन", "Nitrogen", "N"], ["सोडियम", "Sodium", "Na"], ["पोटैशियम", "Potassium", "K"], ["कैल्शियम", "Calcium", "Ca"], ["लोहा", "Iron", "Fe"], ["ताँबा", "Copper", "Cu"], ["चाँदी", "Silver", "Ag"], ["सोना", "Gold", "Au"], ["पारा", "Mercury", "Hg"], ["सीसा", "Lead", "Pb"], ["टिन", "Tin", "Sn"], ["क्लोरीन", "Chlorine", "Cl"]]};
      function erChemState() {
        if (!window.__erChem) window.__erChem = { tab: "daily", quiz: null };
        return window.__erChem;
      }
      function erChemBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erChemBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erChemQuizMake(tab) {
        var list = ER_CHEM[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1], ans: item[2],
          opts: opts.map(function (o) { return o[2]; }) };
      }
      function erChemQuizHtml() {
        var st = erChemState(), qz = st.quiz;
        if (!qz) {
          var best = erChemBest();
          return '<button type="button" data-chem-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var opts = qz.cur.opts.map(function (o) {
          return '<button type="button" data-chem-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "elem"
          ? erST("इस तत्व का संकेत चुनो:", "Choose the symbol of this element:")
          : erST("इसका रासायनिक सूत्र चुनो:", "Choose its chemical formula:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-chem-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erChemHtml() {
        var st = erChemState();
        var tabs = ER_CHEM_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-chem-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_CHEM[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(r[2]) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-chem-card" data-home-extra aria-label="' +
          erST("रसायन सूत्र केंद्र", "Chemistry Formula Centre") + '">' +
          "<h2>🧪 " + erST("रसायन सूत्र केंद्र", "Chemistry Formula Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC GD और RRB NTPC की General Science में आम नाम और सूत्र सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Everyday names and formulas are asked directly in SSC GD and RRB NTPC General Science — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-chem-quiz" style="margin-top:14px">' +
          erChemQuizHtml() + "</div></section>";
      }
      function erChemRefresh() {
        var card = document.getElementById("er-chem-card");
        if (card) card.outerHTML = erChemHtml();
      }
      function erChemQuizStart() {
        var st = erChemState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erChemQuizMake(st.tab) };
        erChemRefresh();
      }
      function erChemQuizAnswer(val) {
        var st = erChemState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        if (val === qz.cur.ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erChemBest()) {
            try {
              localStorage.setItem("erChemBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(qz.cur.ans) + "</b>";
        }
        qz.cur = erChemQuizMake(st.tab);
        erChemRefresh();
      }
      function erChemQuizStop() {
        erChemState().quiz = null;
        erChemRefresh();
      }

      /* Bhautiki ikayi-yantra kendra (14 Dec 2026): RRB NTPC /
         SSC GD general science mein SI ikayi, maap yantra aur
         sthirank seedhe poochhe jate hain (research: kai
         sources) — 60 maanak tathya 4 samoohon mein +
         chhipaakar abhyaas (streak, best erPhysBest mein).
         Kisi site se copy nahi. English mode mein angrezi
         naam, Hindi leak nahi. */
      var ER_PHYS_TABS = [["mech", "यांत्रिकी इकाइयाँ", "Mechanics Units"], ["elec", "विद्युत व प्रकाश", "Electricity & Light"], ["inst", "माप यंत्र", "Measuring Instruments"], ["conv", "स्थिरांक व रूपांतरण", "Constants & Conversions"]];
      var ER_PHYS = {"mech": [["द्रव्यमान", "Mass", "kilogram (kg)", "kilogram (kg)"], ["तापमान", "Temperature", "kelvin (K)", "kelvin (K)"], ["वेग", "Velocity", "m/s", "m/s"], ["त्वरण", "Acceleration", "m/s²", "m/s²"], ["संवेग", "Momentum", "kg·m/s", "kg·m/s"], ["बल", "Force", "newton (N)", "newton (N)"], ["कार्य / ऊर्जा", "Work / Energy", "joule (J)", "joule (J)"], ["शक्ति", "Power", "watt (W)", "watt (W)"], ["दाब", "Pressure", "pascal (Pa)", "pascal (Pa)"], ["घनत्व", "Density", "kg/m³", "kg/m³"], ["क्षेत्रफल", "Area", "m²", "m²"], ["आयतन", "Volume", "m³", "m³"], ["आवृत्ति", "Frequency", "hertz (Hz)", "hertz (Hz)"], ["समतल कोण", "Plane angle", "radian (rad)", "radian (rad)"], ["घन कोण", "Solid angle", "steradian (sr)", "steradian (sr)"]], "elec": [["विद्युत धारा", "Electric current", "ampere (A)", "ampere (A)"], ["विभवांतर", "Potential difference", "volt (V)", "volt (V)"], ["प्रतिरोध", "Resistance", "ohm (Ω)", "ohm (Ω)"], ["विद्युत आवेश", "Electric charge", "coulomb (C)", "coulomb (C)"], ["धारिता", "Capacitance", "farad (F)", "farad (F)"], ["प्रेरकत्व", "Inductance", "henry (H)", "henry (H)"], ["चुंबकीय फ्लक्स", "Magnetic flux", "weber (Wb)", "weber (Wb)"], ["चुंबकीय क्षेत्र", "Magnetic field", "tesla (T)", "tesla (T)"], ["ज्योति तीव्रता", "Luminous intensity", "candela (cd)", "candela (cd)"], ["ज्योति फ्लक्स", "Luminous flux", "lumen (lm)", "lumen (lm)"], ["प्रदीपन", "Illuminance", "lux (lx)", "lux (lx)"], ["रेडियोसक्रियता", "Radioactivity", "becquerel (Bq)", "becquerel (Bq)"], ["अवशोषित खुराक", "Absorbed dose", "gray (Gy)", "gray (Gy)"], ["तुल्य खुराक", "Equivalent dose", "sievert (Sv)", "sievert (Sv)"], ["उत्प्रेरक सक्रियता", "Catalytic activity", "katal (kat)", "katal (kat)"]], "inst": [["तापमापी (Thermometer)", "Thermometer", "तापमान", "Temperature"], ["बैरोमीटर (Barometer)", "Barometer", "वायुदाब", "Air pressure"], ["अमीटर (Ammeter)", "Ammeter", "विद्युत धारा", "Electric current"], ["वोल्टमीटर (Voltmeter)", "Voltmeter", "विभवांतर", "Potential difference"], ["ओममीटर (Ohmmeter)", "Ohmmeter", "प्रतिरोध", "Resistance"], ["गैल्वेनोमीटर (Galvanometer)", "Galvanometer", "अल्प धारा", "Small current"], ["हाइग्रोमीटर (Hygrometer)", "Hygrometer", "आर्द्रता", "Humidity"], ["सिस्मोग्राफ (Seismograph)", "Seismograph", "भूकंप", "Earthquake"], ["लैक्टोमीटर (Lactometer)", "Lactometer", "दूध की शुद्धता", "Purity of milk"], ["अल्टीमीटर (Altimeter)", "Altimeter", "ऊँचाई", "Altitude"], ["फैदोमीटर (Fathometer)", "Fathometer", "समुद्र की गहराई", "Depth of sea"], ["एनिमोमीटर (Anemometer)", "Anemometer", "हवा की गति", "Wind speed"], ["स्पीडोमीटर (Speedometer)", "Speedometer", "वाहन की गति", "Vehicle speed"], ["ओडोमीटर (Odometer)", "Odometer", "तय दूरी", "Distance covered"], ["स्फिग्मोमैनोमीटर (Sphygmomanometer)", "Sphygmomanometer", "रक्तचाप", "Blood pressure"]], "conv": [["1 इंच (inch)", "1 inch", "2.54 cm", "2.54 cm"], ["1 फुट (foot)", "1 foot", "12 inch", "12 inch"], ["1 मील (mile)", "1 mile", "1.609 km", "1.609 km"], ["1 अश्वशक्ति (hp)", "1 horsepower (hp)", "746 W", "746 W"], ["1 कैलोरी (calorie)", "1 calorie", "4.186 J", "4.186 J"], ["1 किलोवाट-घंटा (kWh)", "1 kilowatt-hour (kWh)", "3.6×10⁶ J", "3.6×10⁶ J"], ["प्रकाश की गति", "Speed of light", "3×10⁸ m/s", "3×10⁸ m/s"], ["ध्वनि की गति (20°C पर)", "Speed of sound (at 20°C)", "343 m/s", "343 m/s"], ["गुरुत्वीय त्वरण (g)", "Acceleration due to gravity (g)", "9.8 m/s²", "9.8 m/s²"], ["1 वायुमंडल (atm)", "1 atmosphere (atm)", "1.013×10⁵ Pa", "1.013×10⁵ Pa"], ["1 प्रकाश-वर्ष", "1 light-year", "9.46×10¹⁵ m", "9.46×10¹⁵ m"], ["1 पारसेक (parsec)", "1 parsec", "3.26 light-years", "3.26 light-years"], ["1 एंगस्ट्रॉम (angstrom)", "1 angstrom", "10⁻¹⁰ m", "10⁻¹⁰ m"], ["1 माइक्रॉन (micron)", "1 micron", "10⁻⁶ m", "10⁻⁶ m"], ["1 टन (tonne)", "1 tonne", "1000 kg", "1000 kg"]]};
      function erPhysState() {
        if (!window.__erPhys) window.__erPhys = { tab: "mech", quiz: null };
        return window.__erPhys;
      }
      function erPhysBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erPhysBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erPhysQuizMake(tab) {
        var list = ER_PHYS[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erPhysQuizHtml() {
        var st = erPhysState(), qz = st.quiz;
        if (!qz) {
          var best = erPhysBest();
          return '<button type="button" data-phys-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-phys-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "inst"
          ? erST("यह यंत्र क्या मापता है?", "What does this instrument measure?")
          : st.tab === "conv"
          ? erST("सही मान चुनो:", "Choose the correct value:")
          : erST("इसकी SI इकाई चुनो:", "Choose its SI unit:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-phys-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erPhysHtml() {
        var st = erPhysState();
        var tabs = ER_PHYS_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-phys-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_PHYS[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-phys-card" data-home-extra aria-label="' +
          erST("भौतिकी इकाई व यंत्र केंद्र", "Physics Units & Instruments Centre") + '">' +
          "<h2>⚛️ " + erST("भौतिकी इकाई व यंत्र केंद्र", "Physics Units & Instruments Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("RRB NTPC और SSC GD की General Science में SI इकाइयाँ, माप यंत्र और स्थिरांक सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "SI units, measuring instruments and constants are asked directly in RRB NTPC and SSC GD General Science — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-phys-quiz" style="margin-top:14px">' +
          erPhysQuizHtml() + "</div></section>";
      }
      function erPhysRefresh() {
        var card = document.getElementById("er-phys-card");
        if (card) card.outerHTML = erPhysHtml();
      }
      function erPhysQuizStart() {
        var st = erPhysState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erPhysQuizMake(st.tab) };
        erPhysRefresh();
      }
      function erPhysQuizAnswer(val) {
        var st = erPhysState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erPhysBest()) {
            try {
              localStorage.setItem("erPhysBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erPhysQuizMake(st.tab);
        erPhysRefresh();
      }
      function erPhysQuizStop() {
        erPhysState().quiz = null;
        erPhysRefresh();
      }
      /* Jeev-vigyaan kendra (14 Dec 2026): RRB NTPC / SSC GD
         general science mein vitamin-kami, rog ke karak,
         hormone aur koshika seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erBioBest mein). Kisi site se copy nahi. English
         mode mein angrezi naam, Hindi leak nahi. */
      var ER_BIO_TABS = [["vit", "विटामिन व कमी रोग", "Vitamins & Deficiency"], ["dis", "रोग व कारक", "Diseases & Causes"], ["horm", "ग्रंथि व हार्मोन", "Glands & Hormones"], ["cell", "कोशिका व कार्य", "Cell & Functions"]];
      var ER_BIO = {"vit": [["विटामिन A", "Vitamin A", "रतौंधी", "Night blindness"], ["विटामिन B1", "Vitamin B1", "बेरीबेरी", "Beriberi"], ["विटामिन B2", "Vitamin B2", "कोणीय मुखशोथ", "Angular cheilitis"], ["विटामिन B3", "Vitamin B3", "पेलाग्रा", "Pellagra"], ["विटामिन B6", "Vitamin B6", "तंत्रिका संबंधी लक्षण", "Nerve symptoms"], ["विटामिन B7", "Vitamin B7", "त्वचा व बालों की समस्या", "Skin and hair problems"], ["विटामिन B9", "Vitamin B9", "भ्रूण में तंत्रिका नली दोष", "Neural tube defects in the foetus"], ["विटामिन B12", "Vitamin B12", "घातक रक्ताल्पता", "Pernicious anaemia"], ["विटामिन C", "Vitamin C", "स्कर्वी", "Scurvy"], ["विटामिन D", "Vitamin D", "बच्चों में रिकेट्स", "Rickets in children"], ["विटामिन E", "Vitamin E", "मांसपेशी कमज़ोरी", "Muscle weakness"], ["विटामिन K", "Vitamin K", "रक्त का थक्का देर से बनना", "Delayed blood clotting"], ["आयोडीन", "Iodine", "गलगंड", "Goitre"], ["लोहा (Iron)", "Iron", "रक्ताल्पता", "Anaemia"], ["प्रोटीन", "Protein", "क्वाशियोरकॉर", "Kwashiorkor"]], "dis": [["क्षय रोग (TB)", "Tuberculosis (TB)", "माइकोबैक्टीरियम ट्यूबरकुलोसिस", "Mycobacterium tuberculosis"], ["हैजा", "Cholera", "विब्रियो कॉलेरी", "Vibrio cholerae"], ["टाइफ़ाइड", "Typhoid", "साल्मोनेला टाइफ़ी", "Salmonella Typhi"], ["टेटनस", "Tetanus", "क्लॉस्ट्रिडियम टेटनी", "Clostridium tetani"], ["डिप्थीरिया", "Diphtheria", "कोरिनेबैक्टीरियम डिप्थीरिया", "Corynebacterium diphtheriae"], ["कुष्ठ रोग", "Leprosy", "माइकोबैक्टीरियम लेप्री", "Mycobacterium leprae"], ["मलेरिया", "Malaria", "प्लाज़्मोडियम", "Plasmodium"], ["कालाज़ार", "Kala-azar", "लीशमैनिया", "Leishmania"], ["अमीबिक पेचिश", "Amoebic dysentery", "एंटअमीबा हिस्टोलिटिका", "Entamoeba histolytica"], ["पोलियो", "Polio", "पोलियोवायरस", "Poliovirus"], ["रेबीज़", "Rabies", "रेबीज़ वायरस", "Rabies virus"], ["डेंगू", "Dengue", "डेंगू वायरस", "Dengue virus"], ["खसरा", "Measles", "खसरा वायरस", "Measles virus"], ["एड्स", "AIDS", "HIV", "HIV"], ["दाद", "Ringworm", "कवक (डर्मेटोफाइट)", "Fungus (dermatophyte)"]], "horm": [["पीयूष ग्रंथि", "Pituitary gland", "वृद्धि हार्मोन", "Growth hormone"], ["थायरॉइड ग्रंथि", "Thyroid gland", "थायरॉक्सिन", "Thyroxine"], ["पैराथायरॉइड ग्रंथि", "Parathyroid gland", "पैराथार्मोन", "Parathormone"], ["अधिवृक्क ग्रंथि", "Adrenal gland", "एड्रेनालिन", "Adrenaline"], ["अग्न्याशय (लैंगरहैंस द्वीप)", "Pancreas (islets of Langerhans)", "इंसुलिन", "Insulin"], ["अंडाशय", "Ovary", "एस्ट्रोजन", "Estrogen"], ["वृषण", "Testis", "टेस्टोस्टेरोन", "Testosterone"], ["पीनियल ग्रंथि", "Pineal gland", "मेलाटोनिन", "Melatonin"], ["थाइमस ग्रंथि", "Thymus gland", "थाइमोसिन", "Thymosin"], ["हाइपोथैलेमस", "Hypothalamus", "विमोचक हार्मोन", "Releasing hormones"], ["पेट (जठर)", "Stomach", "गैस्ट्रिन", "Gastrin"], ["आंत", "Intestine", "सीक्रेटिन", "Secretin"], ["गुर्दा", "Kidney", "एरिथ्रोपोइटिन", "Erythropoietin"], ["हृदय", "Heart", "एट्रियल नैट्रियुरेटिक पेप्टाइड", "Atrial natriuretic peptide"], ["प्लेसेंटा", "Placenta", "मानव कोरियोनिक गोनाडोट्रॉपिन", "Human chorionic gonadotropin"]], "cell": [["माइटोकॉन्ड्रिया", "Mitochondria", "ऊर्जा (ATP) बनाना", "Makes energy (ATP)"], ["राइबोसोम", "Ribosome", "प्रोटीन बनाना", "Protein synthesis"], ["केंद्रक", "Nucleus", "DNA रखना व कोशिका नियंत्रण", "Holds DNA and controls the cell"], ["गॉल्जी उपकरण", "Golgi apparatus", "पैकिंग व भेजना", "Packaging and dispatch"], ["अंतर्द्रव्यी जालिका", "Endoplasmic reticulum", "प्रोटीन व लिपिड परिवहन", "Protein and lipid transport"], ["लाइसोसोम", "Lysosome", "पाचन व सफ़ाई", "Digestion and cleanup"], ["हरितलवक", "Chloroplast", "प्रकाश संश्लेषण", "Photosynthesis"], ["रिक्तिका", "Vacuole", "भंडारण", "Storage"], ["कोशिका झिल्ली", "Cell membrane", "आना-जाना नियंत्रित करना", "Controls entry and exit"], ["कोशिका भित्ति", "Cell wall", "आकार व सुरक्षा", "Shape and protection"], ["साइटोप्लाज़्म", "Cytoplasm", "रासायनिक क्रियाओं का स्थान", "Site of chemical reactions"], ["सेंट्रोसोम", "Centrosome", "कोशिका विभाजन में मदद", "Helps cell division"], ["क्रोमोसोम", "Chromosome", "आनुवंशिक जानकारी रखना", "Carries genetic information"], ["ज़ाइलम", "Xylem", "जल व खनिज ऊपर ले जाना", "Carries water and minerals up"], ["फ्लोएम", "Phloem", "भोजन ले जाना", "Carries food"]]};
      function erBioState() {
        if (!window.__erBio) window.__erBio = { tab: "vit", quiz: null };
        return window.__erBio;
      }
      function erBioBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erBioBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erBioQuizMake(tab) {
        var list = ER_BIO[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erBioQuizHtml() {
        var st = erBioState(), qz = st.quiz;
        if (!qz) {
          var best = erBioBest();
          return '<button type="button" data-bio-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-bio-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "dis"
          ? erST("इसका कारक चुनो:", "Choose its cause:")
          : st.tab === "horm"
          ? erST("इसका हार्मोन चुनो:", "Choose its hormone:")
          : st.tab === "cell"
          ? erST("इसका कार्य चुनो:", "Choose its function:")
          : erST("कमी से होने वाला रोग चुनो:", "Choose the deficiency disease:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-bio-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erBioHtml() {
        var st = erBioState();
        var tabs = ER_BIO_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-bio-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_BIO[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-bio-card" data-home-extra aria-label="' +
          erST("🧬 जीव-विज्ञान केंद्र", "Biology Centre") + '">' +
          "<h2>" + erST("🧬 जीव-विज्ञान केंद्र", "Biology Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("RRB NTPC और SSC GD की General Science में विटामिन, रोग, हार्मोन और कोशिका सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Vitamins, diseases, hormones and the cell are asked directly in RRB NTPC and SSC GD General Science — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-bio-quiz" style="margin-top:14px">' +
          erBioQuizHtml() + "</div></section>";
      }
      function erBioRefresh() {
        var card = document.getElementById("er-bio-card");
        if (card) card.outerHTML = erBioHtml();
      }
      function erBioQuizStart() {
        var st = erBioState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erBioQuizMake(st.tab) };
        erBioRefresh();
      }
      function erBioQuizAnswer(val) {
        var st = erBioState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erBioBest()) {
            try {
              localStorage.setItem("erBioBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erBioQuizMake(st.tab);
        erBioRefresh();
      }
      function erBioQuizStop() {
        erBioState().quiz = null;
        erBioRefresh();
      }
      /* Bhugol kendra (14 Dec 2026): SSC / RRB general
         awareness mein nadi-udgam, bandh-nadi, jheel aur
         darre seedhe poochhe jate hain (research: kai
         sources) — 60 maanak tathya 4 samoohon mein +
         chhipaakar abhyaas (streak, best erGeoBest mein).
         Kisi site se copy nahi. English mode mein angrezi
         naam, Hindi leak nahi. */
      var ER_GEO_TABS = [["riv", "नदी व उद्गम", "Rivers & Origins"], ["dam", "बाँध व नदी", "Dams & Rivers"], ["lake", "झील व स्थान", "Lakes & Places"], ["pass", "दर्रे व क्षेत्र", "Passes & Regions"]];
      var ER_GEO = {"riv": [["गंगा", "Ganga", "गंगोत्री हिमनद (भागीरथी)", "Gangotri glacier (Bhagirathi)"], ["यमुना", "Yamuna", "यमुनोत्री हिमनद", "Yamunotri glacier"], ["ब्रह्मपुत्र", "Brahmaputra", "तिब्बत, मानसरोवर के पूर्व", "Tibet, east of Lake Mansarovar"], ["सिंधु", "Indus", "तिब्बत, मानसरोवर के पास", "Tibet, near Lake Mansarovar"], ["सतलुज", "Sutlej", "राकस झील, तिब्बत", "Rakas Lake, Tibet"], ["ब्यास", "Beas", "ब्यास कुंड, रोहतांग दर्रा", "Beas Kund, Rohtang Pass"], ["चेनाब", "Chenab", "बारालाचा ला (चंद्रा-भागा)", "Baralacha La (Chandra-Bhaga)"], ["झेलम", "Jhelum", "वेरीनाग झरना", "Verinag spring"], ["रावी", "Ravi", "कुल्लू पहाड़ियाँ, हिमाचल", "Kullu hills, Himachal Pradesh"], ["नर्मदा", "Narmada", "अमरकंटक पठार", "Amarkantak plateau"], ["ताप्ती", "Tapi", "मुलताई, सतपुड़ा", "Multai, Satpura range"], ["गोदावरी", "Godavari", "त्र्यंबकेश्वर, नाशिक", "Trimbakeshwar, Nashik"], ["कृष्णा", "Krishna", "महाबलेश्वर", "Mahabaleshwar"], ["कावेरी", "Kaveri", "तलकावेरी, कोडगु", "Talacauvery, Kodagu"], ["महानदी", "Mahanadi", "सिहावा, दंडकारण्य", "Sihawa, Dandakaranya"]], "dam": [["भाखड़ा बाँध", "Bhakra Dam", "सतलुज", "Sutlej"], ["टिहरी बाँध", "Tehri Dam", "भागीरथी", "Bhagirathi"], ["हीराकुड बाँध", "Hirakud Dam", "महानदी", "Mahanadi"], ["सरदार सरोवर", "Sardar Sarovar", "नर्मदा", "Narmada"], ["नागार्जुन सागर", "Nagarjuna Sagar", "कृष्णा", "Krishna"], ["मेट्टूर बाँध", "Mettur Dam", "कावेरी", "Kaveri"], ["तुंगभद्रा बाँध", "Tungabhadra Dam", "तुंगभद्रा", "Tungabhadra"], ["इडुक्की बाँध", "Idukki Dam", "पेरियार", "Periyar"], ["रिहंद बाँध", "Rihand Dam", "रिहंद", "Rihand"], ["कोयना बाँध", "Koyna Dam", "कोयना", "Koyna"], ["गांधी सागर", "Gandhi Sagar", "चंबल", "Chambal"], ["उकाई बाँध", "Ukai Dam", "ताप्ती", "Tapi"], ["पोंग बाँध", "Pong Dam", "ब्यास", "Beas"], ["रणजीत सागर", "Ranjit Sagar", "रावी", "Ravi"], ["सलाल बाँध", "Salal Dam", "चेनाब", "Chenab"]], "lake": [["चिलिका झील", "Chilika Lake", "ओडिशा तट", "Odisha coast"], ["वुलर झील", "Wular Lake", "जम्मू-कश्मीर", "Jammu & Kashmir"], ["डल झील", "Dal Lake", "श्रीनगर", "Srinagar"], ["लोकटक झील", "Loktak Lake", "मणिपुर", "Manipur"], ["सांभर झील", "Sambhar Lake", "राजस्थान", "Rajasthan"], ["पुलिकट झील", "Pulicat Lake", "आंध्र प्रदेश–तमिलनाडु सीमा", "Andhra Pradesh–Tamil Nadu border"], ["वेम्बनाड झील", "Vembanad Lake", "केरल", "Kerala"], ["कोल्लेरु झील", "Kolleru Lake", "आंध्र प्रदेश", "Andhra Pradesh"], ["पैंगोंग झील", "Pangong Lake", "लद्दाख", "Ladakh"], ["त्सोंगमो झील", "Tsongmo Lake", "सिक्किम", "Sikkim"], ["नैनीताल झील", "Nainital Lake", "उत्तराखंड", "Uttarakhand"], ["हुसैन सागर", "Hussain Sagar", "तेलंगाना (हैदराबाद)", "Telangana (Hyderabad)"], ["भोजताल", "Bhojtal", "मध्य प्रदेश (भोपाल)", "Madhya Pradesh (Bhopal)"], ["लोनार झील", "Lonar Lake", "महाराष्ट्र", "Maharashtra"], ["रेणुका झील", "Renuka Lake", "हिमाचल प्रदेश", "Himachal Pradesh"]], "pass": [["नाथू ला", "Nathu La", "सिक्किम–तिब्बत", "Sikkim–Tibet"], ["ज़ोजिला", "Zoji La", "कश्मीर–लद्दाख", "Kashmir–Ladakh"], ["खारदुंग ला", "Khardung La", "लेह–नुब्रा घाटी", "Leh–Nubra valley"], ["बनिहाल दर्रा", "Banihal Pass", "जम्मू–कश्मीर घाटी", "Jammu–Kashmir valley"], ["रोहतांग दर्रा", "Rohtang Pass", "कुल्लू–लाहौल-स्पीति", "Kullu–Lahaul-Spiti"], ["शिपकी ला", "Shipki La", "हिमाचल–तिब्बत", "Himachal Pradesh–Tibet"], ["लिपुलेख दर्रा", "Lipulekh Pass", "उत्तराखंड–तिब्बत", "Uttarakhand–Tibet"], ["बोमडी ला", "Bomdi La", "अरुणाचल, तवांग मार्ग", "Arunachal Pradesh, Tawang route"], ["दिफू दर्रा", "Diphu Pass", "अरुणाचल–म्यांमार", "Arunachal Pradesh–Myanmar"], ["पालक्काड अंतराल", "Palakkad Gap", "केरल–तमिलनाडु", "Kerala–Tamil Nadu"], ["थाल घाट", "Thal Ghat", "मुंबई–नाशिक", "Mumbai–Nashik"], ["भोर घाट", "Bhor Ghat", "मुंबई–पुणे", "Mumbai–Pune"], ["काराकोरम दर्रा", "Karakoram Pass", "लद्दाख–शिनजियांग", "Ladakh–Xinjiang"], ["चांग ला", "Chang La", "लेह–पैंगोंग", "Leh–Pangong"], ["जलेप ला", "Jelep La", "सिक्किम, चुंबी घाटी", "Sikkim, Chumbi valley"]]};
      function erGeoState() {
        if (!window.__erGeo) window.__erGeo = { tab: "riv", quiz: null };
        return window.__erGeo;
      }
      function erGeoBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erGeoBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erGeoQuizMake(tab) {
        var list = ER_GEO[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erGeoQuizHtml() {
        var st = erGeoState(), qz = st.quiz;
        if (!qz) {
          var best = erGeoBest();
          return '<button type="button" data-geo-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-geo-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "dam"
          ? erST("यह बाँध किस नदी पर है?", "On which river is this dam?")
          : st.tab === "lake"
          ? erST("यह झील कहाँ है?", "Where is this lake?")
          : st.tab === "pass"
          ? erST("यह दर्रा किन क्षेत्रों को जोड़ता है?", "Which regions does this pass connect?")
          : erST("इस नदी का उद्गम चुनो:", "Choose the origin of this river:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-geo-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erGeoHtml() {
        var st = erGeoState();
        var tabs = ER_GEO_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-geo-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_GEO[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-geo-card" data-home-extra aria-label="' +
          erST("🗺️ भूगोल केंद्र", "Geography Centre") + '">' +
          "<h2>" + erST("🗺️ भूगोल केंद्र", "Geography Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में नदी, बाँध, झील और दर्रे सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Rivers, dams, lakes and passes are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-geo-quiz" style="margin-top:14px">' +
          erGeoQuizHtml() + "</div></section>";
      }
      function erGeoRefresh() {
        var card = document.getElementById("er-geo-card");
        if (card) card.outerHTML = erGeoHtml();
      }
      function erGeoQuizStart() {
        var st = erGeoState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erGeoQuizMake(st.tab) };
        erGeoRefresh();
      }
      function erGeoQuizAnswer(val) {
        var st = erGeoState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erGeoBest()) {
            try {
              localStorage.setItem("erGeoBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erGeoQuizMake(st.tab);
        erGeoRefresh();
      }
      function erGeoQuizStop() {
        erGeoState().quiz = null;
        erGeoRefresh();
      }
      /* Itihaas kendra (14 Dec 2026): SSC / RRB general
         awareness mein andolan-varsh, yuddh-varsh, vansh-
         sansthapak aur smarak-nirmata seedhe poochhe jate
         hain (research: kai sources) — 60 maanak tathya
         4 samoohon mein + chhipaakar abhyaas (streak, best
         erHistBest mein). Kisi site se copy nahi. English
         mode mein angrezi naam, Hindi leak nahi. */
      var ER_HIST_TABS = [["mov", "आंदोलन व वर्ष", "Movements & Years"], ["bat", "युद्ध व वर्ष", "Battles & Years"], ["dyn", "वंश व संस्थापक", "Dynasties & Founders"], ["mon", "स्मारक व निर्माता", "Monuments & Builders"]];
      var ER_HIST = {"mov": [["ब्रह्म समाज", "Brahmo Samaj", "1828", "1828"], ["1857 का विद्रोह", "Revolt of 1857", "1857", "1857"], ["सत्यशोधक समाज", "Satyashodhak Samaj", "1873", "1873"], ["आर्य समाज", "Arya Samaj", "1875", "1875"], ["भारतीय राष्ट्रीय कांग्रेस", "Indian National Congress", "1885", "1885"], ["स्वदेशी आंदोलन", "Swadeshi Movement", "1905", "1905"], ["मुस्लिम लीग", "Muslim League", "1906", "1906"], ["होम रूल आंदोलन", "Home Rule Movement", "1916", "1916"], ["चंपारण सत्याग्रह", "Champaran Satyagraha", "1917", "1917"], ["ख़िलाफ़त आंदोलन", "Khilafat Movement", "1919", "1919"], ["असहयोग आंदोलन", "Non-Cooperation Movement", "1920", "1920"], ["बारडोली सत्याग्रह", "Bardoli Satyagraha", "1928", "1928"], ["दांडी यात्रा", "Dandi March", "1930", "1930"], ["व्यक्तिगत सत्याग्रह", "Individual Satyagraha", "1940", "1940"], ["भारत छोड़ो आंदोलन", "Quit India Movement", "1942", "1942"]], "bat": [["झेलम (हाइडस्पेस) युद्ध", "Battle of Hydaspes", "326 ईसा-पूर्व", "326 BCE"], ["कलिंग युद्ध", "Kalinga War", "261 ईसा-पूर्व", "261 BCE"], ["तराइन का दूसरा युद्ध", "Second Battle of Tarain", "1192", "1192"], ["पानीपत का पहला युद्ध", "First Battle of Panipat", "1526", "1526"], ["खानवा का युद्ध", "Battle of Khanwa", "1527", "1527"], ["चौसा का युद्ध", "Battle of Chausa", "1539", "1539"], ["कन्नौज का युद्ध", "Battle of Kannauj", "1540", "1540"], ["पानीपत का दूसरा युद्ध", "Second Battle of Panipat", "1556", "1556"], ["हल्दीघाटी का युद्ध", "Battle of Haldighati", "1576", "1576"], ["वांडीवाश का युद्ध", "Battle of Wandiwash", "1760", "1760"], ["पानीपत का तीसरा युद्ध", "Third Battle of Panipat", "1761", "1761"], ["प्लासी का युद्ध", "Battle of Plassey", "1757", "1757"], ["बक्सर का युद्ध", "Battle of Buxar", "1764", "1764"], ["श्रीरंगपट्टनम का युद्ध", "Battle of Seringapatam", "1799", "1799"], ["अस्साये का युद्ध", "Battle of Assaye", "1803", "1803"]], "dyn": [["मौर्य साम्राज्य", "Maurya Empire", "चंद्रगुप्त मौर्य", "Chandragupta Maurya"], ["सातवाहन वंश", "Satavahana Dynasty", "सिमुक", "Simuka"], ["कुषाण वंश", "Kushan Dynasty", "कुजुल कडफिसेस", "Kujula Kadphises"], ["गुप्त साम्राज्य", "Gupta Empire", "चंद्रगुप्त प्रथम", "Chandragupta I"], ["मराठा साम्राज्य", "Maratha Empire", "छत्रपति शिवाजी", "Chhatrapati Shivaji"], ["राष्ट्रकूट वंश", "Rashtrakuta Dynasty", "दंतिदुर्ग", "Dantidurga"], ["पाल वंश", "Pala Dynasty", "गोपाल", "Gopala"], ["चोल साम्राज्य", "Chola Empire", "विजयालय", "Vijayalaya"], ["ख़लजी वंश", "Khilji Dynasty", "जलालुद्दीन ख़लजी", "Jalaluddin Khilji"], ["तुग़लक़ वंश", "Tughlaq Dynasty", "ग़ियासुद्दीन तुग़लक़", "Ghiyasuddin Tughlaq"], ["सैयद वंश", "Sayyid Dynasty", "ख़िज़्र ख़ाँ", "Khizr Khan"], ["लोदी वंश", "Lodi Dynasty", "बहलोल लोदी", "Bahlol Lodi"], ["विजयनगर साम्राज्य", "Vijayanagara Empire", "हरिहर और बुक्का", "Harihara and Bukka"], ["बहमनी सल्तनत", "Bahmani Sultanate", "अलाउद्दीन बहमन शाह", "Alauddin Bahman Shah"], ["मुग़ल साम्राज्य", "Mughal Empire", "बाबर", "Babur"]], "mon": [["साँची स्तूप", "Sanchi Stupa", "सम्राट अशोक", "Emperor Ashoka"], ["मामल्लपुरम तट मंदिर", "Mahabalipuram Shore Temple", "नरसिंहवर्मन द्वितीय", "Narasimhavarman II"], ["एलोरा कैलास मंदिर", "Ellora Kailasa Temple", "कृष्ण प्रथम", "Krishna I"], ["बृहदीश्वर मंदिर", "Brihadisvara Temple", "राजराज प्रथम", "Rajaraja I"], ["कोणार्क सूर्य मंदिर", "Konark Sun Temple", "नरसिंहदेव प्रथम", "Narasimhadeva I"], ["क़ुतुब मीनार (शुरुआत)", "Qutb Minar (begun by)", "क़ुतुबुद्दीन ऐबक", "Qutb-ud-din Aibak"], ["अलाई दरवाज़ा", "Alai Darwaza", "अलाउद्दीन ख़लजी", "Alauddin Khilji"], ["हुमायूँ का मक़बरा", "Humayun's Tomb", "हाजी बेगम", "Haji Begum"], ["फ़तेहपुर सीकरी", "Fatehpur Sikri", "अकबर", "Akbar"], ["ताज महल", "Taj Mahal", "शाहजहाँ", "Shah Jahan"], ["गोल गुम्बज़", "Gol Gumbaz", "मुहम्मद आदिल शाह", "Muhammad Adil Shah"], ["चारमीनार", "Charminar", "मुहम्मद कुली क़ुतुब शाह", "Muhammad Quli Qutb Shah"], ["हवा महल", "Hawa Mahal", "सवाई प्रताप सिंह", "Sawai Pratap Singh"], ["मैसूर महल (वर्तमान)", "Mysore Palace (present)", "कृष्णराज वाडियार चतुर्थ", "Krishnaraja Wadiyar IV"], ["विक्टोरिया मेमोरियल", "Victoria Memorial", "लॉर्ड कर्ज़न की पहल", "Initiated by Lord Curzon"]]};
      function erHistState() {
        if (!window.__erHist) window.__erHist = { tab: "mov", quiz: null };
        return window.__erHist;
      }
      function erHistBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erHistBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erHistQuizMake(tab) {
        var list = ER_HIST[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erHistQuizHtml() {
        var st = erHistState(), qz = st.quiz;
        if (!qz) {
          var best = erHistBest();
          return '<button type="button" data-hist-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-hist-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "bat"
          ? erST("यह युद्ध किस वर्ष हुआ?", "In which year was this battle fought?")
          : st.tab === "dyn"
          ? erST("इस वंश का संस्थापक चुनो:", "Choose the founder of this dynasty:")
          : st.tab === "mon"
          ? erST("इस स्मारक का निर्माता चुनो:", "Choose the builder of this monument:")
          : erST("यह किस वर्ष शुरू हुआ?", "In which year did this begin?");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-hist-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erHistHtml() {
        var st = erHistState();
        var tabs = ER_HIST_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-hist-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_HIST[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-hist-card" data-home-extra aria-label="' +
          erST("🏛️ इतिहास केंद्र", "History Centre") + '">' +
          "<h2>" + erST("🏛️ इतिहास केंद्र", "History Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में आंदोलन, युद्ध, वंश और स्मारक सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Movements, battles, dynasties and monuments are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-hist-quiz" style="margin-top:14px">' +
          erHistQuizHtml() + "</div></section>";
      }
      function erHistRefresh() {
        var card = document.getElementById("er-hist-card");
        if (card) card.outerHTML = erHistHtml();
      }
      function erHistQuizStart() {
        var st = erHistState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erHistQuizMake(st.tab) };
        erHistRefresh();
      }
      function erHistQuizAnswer(val) {
        var st = erHistState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erHistBest()) {
            try {
              localStorage.setItem("erHistBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erHistQuizMake(st.tab);
        erHistRefresh();
      }
      function erHistQuizStop() {
        erHistState().quiz = null;
        erHistRefresh();
      }
      /* Samvidhan kendra (14 Dec 2026): SSC / RRB general
         awareness mein anuchhed, sanshodhan, bhaag aur
         samvaidhanik nikay seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya
         4 samoohon mein + chhipaakar abhyaas (streak, best
         erPolBest mein). Kisi site se copy nahi. English
         mode mein angrezi naam, Hindi leak nahi. */
      var ER_POL_TABS = [["art", "अनुच्छेद व विषय", "Articles & Subjects"], ["amd", "संशोधन", "Amendments"], ["part", "भाग व विषय", "Parts & Subjects"], ["body", "निकाय व अनुच्छेद", "Bodies & Articles"]];
      var ER_POL = {"art": [["अनुच्छेद 14", "Article 14", "विधि के समक्ष समानता", "Equality before law"], ["अनुच्छेद 15", "Article 15", "भेदभाव का निषेध", "Prohibition of discrimination"], ["अनुच्छेद 16", "Article 16", "लोक नियोजन में अवसर की समानता", "Equality of opportunity in public employment"], ["अनुच्छेद 17", "Article 17", "अस्पृश्यता का अंत", "Abolition of untouchability"], ["अनुच्छेद 18", "Article 18", "उपाधियों का अंत", "Abolition of titles"], ["अनुच्छेद 19", "Article 19", "छह स्वतंत्रताएँ", "Six freedoms"], ["अनुच्छेद 21", "Article 21", "प्राण और दैहिक स्वतंत्रता", "Life and personal liberty"], ["अनुच्छेद 21A", "Article 21A", "निःशुल्क अनिवार्य शिक्षा", "Free and compulsory education"], ["अनुच्छेद 32", "Article 32", "संवैधानिक उपचार", "Constitutional remedies"], ["अनुच्छेद 44", "Article 44", "समान नागरिक संहिता", "Uniform Civil Code"], ["अनुच्छेद 51A", "Article 51A", "मौलिक कर्तव्य", "Fundamental Duties"], ["अनुच्छेद 72", "Article 72", "राष्ट्रपति की क्षमा शक्ति", "Pardoning power of the President"], ["अनुच्छेद 110", "Article 110", "धन विधेयक की परिभाषा", "Definition of Money Bill"], ["अनुच्छेद 123", "Article 123", "राष्ट्रपति का अध्यादेश", "Presidential ordinance"], ["अनुच्छेद 368", "Article 368", "संविधान संशोधन प्रक्रिया", "Constitution amendment procedure"]], "amd": [["पहला संशोधन (1951)", "1st Amendment (1951)", "नौवीं अनुसूची जोड़ी गई", "Ninth Schedule added"], ["7वाँ संशोधन (1956)", "7th Amendment (1956)", "भाषायी आधार पर राज्य पुनर्गठन", "Reorganisation of states on linguistic lines"], ["42वाँ संशोधन (1976)", "42nd Amendment (1976)", "समाजवादी, धर्मनिरपेक्ष शब्द व मौलिक कर्तव्य", "Socialist, Secular words and Fundamental Duties"], ["44वाँ संशोधन (1978)", "44th Amendment (1978)", "संपत्ति अधिकार कानूनी अधिकार बना", "Right to property became a legal right"], ["52वाँ संशोधन (1985)", "52nd Amendment (1985)", "दल-बदल विरोधी कानून", "Anti-defection law"], ["61वाँ संशोधन (1989)", "61st Amendment (1989)", "मतदान आयु 21 से 18 वर्ष", "Voting age lowered from 21 to 18"], ["73वाँ संशोधन (1992)", "73rd Amendment (1992)", "पंचायतों को संवैधानिक दर्जा", "Constitutional status to Panchayats"], ["74वाँ संशोधन (1992)", "74th Amendment (1992)", "नगरपालिकाओं को संवैधानिक दर्जा", "Constitutional status to Municipalities"], ["86वाँ संशोधन (2002)", "86th Amendment (2002)", "अनुच्छेद 21A शिक्षा अधिकार", "Article 21A right to education"], ["91वाँ संशोधन (2003)", "91st Amendment (2003)", "मंत्रियों की संख्या पर सीमा", "Cap on number of ministers"], ["97वाँ संशोधन (2011)", "97th Amendment (2011)", "सहकारी समितियाँ", "Cooperative societies"], ["101वाँ संशोधन (2016)", "101st Amendment (2016)", "वस्तु एवं सेवा कर (GST)", "Goods and Services Tax (GST)"], ["102वाँ संशोधन (2018)", "102nd Amendment (2018)", "राष्ट्रीय पिछड़ा वर्ग आयोग", "National Commission for Backward Classes"], ["103वाँ संशोधन (2019)", "103rd Amendment (2019)", "आर्थिक रूप से कमजोर वर्ग आरक्षण", "EWS reservation"], ["106वाँ संशोधन (2023)", "106th Amendment (2023)", "महिलाओं के लिए एक-तिहाई आरक्षण", "One-third reservation for women"]], "part": [["भाग I", "Part I", "संघ और उसका राज्यक्षेत्र", "The Union and its Territory"], ["भाग II", "Part II", "नागरिकता", "Citizenship"], ["भाग III", "Part III", "मौलिक अधिकार", "Fundamental Rights"], ["भाग IV", "Part IV", "राज्य के नीति निर्देशक तत्व", "Directive Principles of State Policy"], ["भाग V", "Part V", "संघ सरकार", "The Union Government"], ["भाग VI", "Part VI", "राज्य सरकारें", "The State Governments"], ["भाग VIII", "Part VIII", "संघ राज्यक्षेत्र", "Union Territories"], ["भाग IX", "Part IX", "पंचायतें", "Panchayats"], ["भाग IXA", "Part IXA", "नगरपालिकाएँ", "Municipalities"], ["भाग XI", "Part XI", "केंद्र-राज्य संबंध", "Centre-State Relations"], ["भाग XII", "Part XII", "वित्त, संपत्ति और अनुबंध", "Finance, Property and Contracts"], ["भाग XIV", "Part XIV", "संघ और राज्यों के अधीन सेवाएँ", "Services under the Union and States"], ["भाग XV", "Part XV", "निर्वाचन", "Elections"], ["भाग XVII", "Part XVII", "राजभाषा", "Official Language"], ["भाग XVIII", "Part XVIII", "आपात उपबंध", "Emergency Provisions"]], "body": [["निर्वाचन आयोग", "Election Commission", "अनुच्छेद 324", "Article 324"], ["संघ लोक सेवा आयोग", "Union Public Service Commission", "अनुच्छेद 315", "Article 315"], ["वित्त आयोग", "Finance Commission", "अनुच्छेद 280", "Article 280"], ["नियंत्रक एवं महालेखा परीक्षक", "Comptroller and Auditor General", "अनुच्छेद 148", "Article 148"], ["महान्यायवादी", "Attorney General", "अनुच्छेद 76", "Article 76"], ["राष्ट्रीय अनुसूचित जाति आयोग", "National Commission for Scheduled Castes", "अनुच्छेद 338", "Article 338"], ["राष्ट्रीय अनुसूचित जनजाति आयोग", "National Commission for Scheduled Tribes", "अनुच्छेद 338A", "Article 338A"], ["राष्ट्रीय पिछड़ा वर्ग आयोग", "National Commission for Backward Classes", "अनुच्छेद 338B", "Article 338B"], ["अंतर-राज्य परिषद", "Inter-State Council", "अनुच्छेद 263", "Article 263"], ["वस्तु एवं सेवा कर परिषद", "GST Council", "अनुच्छेद 279A", "Article 279A"], ["प्रशासनिक अधिकरण", "Administrative Tribunals", "अनुच्छेद 323A", "Article 323A"], ["राजभाषा आयोग", "Official Language Commission", "अनुच्छेद 344", "Article 344"], ["भाषायी अल्पसंख्यक विशेष अधिकारी", "Special Officer for Linguistic Minorities", "अनुच्छेद 350B", "Article 350B"], ["महाधिवक्ता (राज्य)", "Advocate General (State)", "अनुच्छेद 165", "Article 165"], ["सर्वोच्च न्यायालय", "Supreme Court", "अनुच्छेद 124", "Article 124"]]};
      function erPolState() {
        if (!window.__erPol) window.__erPol = { tab: "art", quiz: null };
        return window.__erPol;
      }
      function erPolBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erPolBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erPolQuizMake(tab) {
        var list = ER_POL[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erPolQuizHtml() {
        var st = erPolState(), qz = st.quiz;
        if (!qz) {
          var best = erPolBest();
          return '<button type="button" data-pol-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-pol-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "amd"
          ? erST("इस संशोधन से क्या हुआ?", "What did this amendment do?")
          : st.tab === "part"
          ? erST("इस भाग का विषय चुनो:", "Choose the subject of this Part:")
          : st.tab === "body"
          ? erST("यह निकाय किस अनुच्छेद में है?", "Which Article covers this body?")
          : erST("इस अनुच्छेद का विषय चुनो:", "Choose the subject of this Article:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-pol-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erPolHtml() {
        var st = erPolState();
        var tabs = ER_POL_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-pol-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_POL[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-pol-card" data-home-extra aria-label="' +
          erST("⚖️ संविधान केंद्र", "Constitution Centre") + '">' +
          "<h2>" + erST("⚖️ संविधान केंद्र", "Constitution Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में अनुच्छेद, संशोधन, भाग और निकाय सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Articles, amendments, Parts and constitutional bodies are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-pol-quiz" style="margin-top:14px">' +
          erPolQuizHtml() + "</div></section>";
      }
      function erPolRefresh() {
        var card = document.getElementById("er-pol-card");
        if (card) card.outerHTML = erPolHtml();
      }
      function erPolQuizStart() {
        var st = erPolState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erPolQuizMake(st.tab) };
        erPolRefresh();
      }
      function erPolQuizAnswer(val) {
        var st = erPolState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erPolBest()) {
            try {
              localStorage.setItem("erPolBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erPolQuizMake(st.tab);
        erPolRefresh();
      }
      function erPolQuizStop() {
        erPolState().quiz = null;
        erPolRefresh();
      }
      /* Arthavyavastha kendra (14 Dec 2026): SSC / RRB
         general awareness mein RBI ki darein, sanstha-
         sthapna varsh, yojanaein aur arthik shabd seedhe
         poochhe jate hain (research: kai sources) — 60
         maanak tathya 4 samoohon mein + chhipaakar abhyaas
         (streak, best erEcoBest mein). Badalti darein nahi
         di gayi, sirf paribhasha. Kisi site se copy nahi.
         English mode mein angrezi naam, Hindi leak nahi. */
      var ER_ECO_TABS = [["rate", "RBI दरें व उपकरण", "RBI Rates & Tools"], ["org", "संस्था व स्थापना", "Institutions & Years"], ["scheme", "योजना व उद्देश्य", "Schemes & Aims"], ["term", "शब्द व अर्थ", "Terms & Meanings"]];
      var ER_ECO = {"rate": [["रेपो दर", "Repo Rate", "RBI बैंकों को अल्पकालिक ऋण देता है", "RBI lends short-term to banks"], ["रिवर्स रेपो दर", "Reverse Repo Rate", "RBI बैंकों से उधार लेता है", "RBI borrows from banks"], ["CRR", "CRR", "जमा का हिस्सा नकद रूप में RBI के पास", "Share of deposits kept as cash with RBI"], ["SLR", "SLR", "जमा का हिस्सा तरल परिसंपत्ति में बैंक के पास", "Share of deposits held in liquid assets by the bank"], ["बैंक दर", "Bank Rate", "बिना पुनर्खरीद समझौते के RBI का ऋण दर", "RBI lending rate without a repurchase agreement"], ["MSF", "MSF", "आपातकालीन रातभर उधार की सुविधा", "Emergency overnight borrowing facility"], ["SDF", "SDF", "बिना प्रतिभूति अतिरिक्त धन RBI में रखना", "Parking surplus funds with RBI without collateral"], ["MCLR", "MCLR", "बैंक ऋण की न्यूनतम लागत-आधारित दर", "Minimum cost-based lending rate of banks"], ["आधार दर", "Base Rate", "MCLR से पहले की न्यूनतम ऋण दर", "Minimum lending rate before MCLR"], ["कॉल मनी दर", "Call Money Rate", "बैंकों के बीच रातभर उधार की दर", "Overnight borrowing rate between banks"], ["ट्रेज़री बिल", "Treasury Bill", "एक वर्ष से कम अवधि की सरकारी प्रतिभूति", "Government security of under one year"], ["G-Sec", "G-Sec", "सरकार द्वारा जारी ऋण प्रतिभूति", "Debt security issued by the government"], ["OMO", "OMO", "RBI द्वारा प्रतिभूतियों की खरीद-बिक्री", "RBI buying and selling of securities"], ["LAF", "LAF", "तरलता समायोजन की दैनिक सुविधा", "Daily liquidity adjustment facility"], ["प्राथमिकता क्षेत्र ऋण", "Priority Sector Lending", "कृषि व छोटे उद्यमों को अनिवार्य ऋण हिस्सा", "Mandatory lending share for agriculture and small business"]], "org": [["RBI", "RBI", "1935 में स्थापित", "Established in 1935"], ["SBI", "SBI", "1955 में स्थापित", "Established in 1955"], ["LIC", "LIC", "1956 में स्थापित", "Established in 1956"], ["ECGC", "ECGC", "1957 में स्थापित", "Established in 1957"], ["UTI", "UTI", "1964 में स्थापित", "Established in 1964"], ["DICGC", "DICGC", "1978 में स्थापित", "Established in 1978"], ["NABARD", "NABARD", "1982 में स्थापित", "Established in 1982"], ["SEBI", "SEBI", "1988 में स्थापित", "Established in 1988"], ["SIDBI", "SIDBI", "1990 में स्थापित", "Established in 1990"], ["IRDAI", "IRDAI", "1999 में स्थापित", "Established in 1999"], ["PFRDA", "PFRDA", "2003 में स्थापित", "Established in 2003"], ["NPCI", "NPCI", "2008 में स्थापित", "Established in 2008"], ["UIDAI", "UIDAI", "2009 में स्थापित", "Established in 2009"], ["नीति आयोग", "NITI Aayog", "2015 में स्थापित", "Established in 2015"], ["IFSCA", "IFSCA", "2020 में स्थापित", "Established in 2020"]], "scheme": [["जन धन योजना", "Jan Dhan Yojana", "हर परिवार का बैंक खाता", "A bank account for every household"], ["मुद्रा योजना", "Mudra Yojana", "छोटे उद्यमों को ऋण", "Loans for small enterprises"], ["अटल पेंशन योजना", "Atal Pension Yojana", "असंगठित क्षेत्र के लिए पेंशन", "Pension for the unorganised sector"], ["PMJJBY", "PMJJBY", "जीवन बीमा सुरक्षा", "Life insurance cover"], ["PMSBY", "PMSBY", "दुर्घटना बीमा सुरक्षा", "Accident insurance cover"], ["सुकन्या समृद्धि", "Sukanya Samriddhi", "बेटी के भविष्य की बचत", "Savings for a daughter's future"], ["किसान क्रेडिट कार्ड", "Kisan Credit Card", "किसानों को अल्पकालिक ऋण", "Short-term credit for farmers"], ["PM-KISAN", "PM-KISAN", "किसानों को वार्षिक आय सहायता", "Annual income support for farmers"], ["उज्ज्वला योजना", "Ujjwala Yojana", "मुफ्त LPG कनेक्शन", "Free LPG connection"], ["आयुष्मान भारत", "Ayushman Bharat", "परिवारों को स्वास्थ्य बीमा", "Health insurance for families"], ["स्वच्छ भारत", "Swachh Bharat", "स्वच्छता और शौचालय", "Cleanliness and toilets"], ["मेक इन इंडिया", "Make in India", "विनिर्माण को बढ़ावा", "Boost to manufacturing"], ["स्टार्टअप इंडिया", "Startup India", "नए उद्यमों को प्रोत्साहन", "Encouragement for new ventures"], ["डिजिटल इंडिया", "Digital India", "डिजिटल सेवाओं का विस्तार", "Expansion of digital services"], ["GST", "GST", "एक देश, एक अप्रत्यक्ष कर", "One nation, one indirect tax"]], "term": [["मुद्रास्फीति", "Inflation", "कीमतों के स्तर में लगातार वृद्धि", "Continuous rise in the price level"], ["अपस्फीति", "Deflation", "कीमतों के स्तर में लगातार गिरावट", "Continuous fall in the price level"], ["GDP", "GDP", "देश की सीमा के भीतर कुल उत्पादन मूल्य", "Total output value within the country"], ["GNP", "GNP", "GDP और विदेश से शुद्ध आय का योग", "GDP plus net income from abroad"], ["राजकोषीय घाटा", "Fiscal Deficit", "कुल व्यय और उधार-रहित प्राप्तियों का अंतर", "Gap between total spending and non-borrowed receipts"], ["राजस्व घाटा", "Revenue Deficit", "राजस्व व्यय और राजस्व प्राप्तियों का अंतर", "Gap between revenue spending and revenue receipts"], ["प्राथमिक घाटा", "Primary Deficit", "राजकोषीय घाटा घटा ब्याज भुगतान", "Fiscal deficit minus interest payments"], ["चालू खाता", "Current Account", "वस्तु, सेवा और आय का बाहरी प्रवाह", "External flow of goods, services and income"], ["व्यापार संतुलन", "Balance of Trade", "निर्यात और आयात का अंतर", "Difference between exports and imports"], ["NPA", "NPA", "90 दिन से अधिक बकाया ऋण", "Loan overdue for over 90 days"], ["बुल मार्केट", "Bull Market", "शेयर कीमतों में तेज़ी का दौर", "Period of rising share prices"], ["बेयर मार्केट", "Bear Market", "शेयर कीमतों में गिरावट का दौर", "Period of falling share prices"], ["डिमैट खाता", "Demat Account", "प्रतिभूतियाँ इलेक्ट्रॉनिक रूप में रखने का खाता", "Account holding securities electronically"], ["म्यूचुअल फंड", "Mutual Fund", "कई निवेशकों का सामूहिक निवेश", "Pooled investment of many investors"], ["विनिवेश", "Disinvestment", "सरकारी हिस्सेदारी की बिक्री", "Sale of government stake"]]};
      function erEcoState() {
        if (!window.__erEco) window.__erEco = { tab: "rate", quiz: null };
        return window.__erEco;
      }
      function erEcoBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erEcoBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erEcoQuizMake(tab) {
        var list = ER_ECO[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erEcoQuizHtml() {
        var st = erEcoState(), qz = st.quiz;
        if (!qz) {
          var best = erEcoBest();
          return '<button type="button" data-eco-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-eco-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "org"
          ? erST("यह संस्था कब स्थापित हुई?", "When was this institution established?")
          : st.tab === "scheme"
          ? erST("इस योजना का उद्देश्य चुनो:", "Choose the aim of this scheme:")
          : st.tab === "term"
          ? erST("इस शब्द का अर्थ चुनो:", "Choose the meaning of this term:")
          : erST("इसका सही अर्थ चुनो:", "Choose the correct meaning:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-eco-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erEcoHtml() {
        var st = erEcoState();
        var tabs = ER_ECO_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-eco-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_ECO[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-eco-card" data-home-extra aria-label="' +
          erST("💰 अर्थव्यवस्था केंद्र", "Economy Centre") + '">' +
          "<h2>" + erST("💰 अर्थव्यवस्था केंद्र", "Economy Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में RBI की दरें, संस्थाएँ, योजनाएँ और आर्थिक शब्द सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "RBI rates, institutions, schemes and economic terms are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-eco-quiz" style="margin-top:14px">' +
          erEcoQuizHtml() + "</div></section>";
      }
      function erEcoRefresh() {
        var card = document.getElementById("er-eco-card");
        if (card) card.outerHTML = erEcoHtml();
      }
      function erEcoQuizStart() {
        var st = erEcoState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erEcoQuizMake(st.tab) };
        erEcoRefresh();
      }
      function erEcoQuizAnswer(val) {
        var st = erEcoState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erEcoBest()) {
            try {
              localStorage.setItem("erEcoBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erEcoQuizMake(st.tab);
        erEcoRefresh();
      }
      function erEcoQuizStop() {
        erEcoState().quiz = null;
        erEcoRefresh();
      }
      /* Khel kendra (14 Dec 2026): SSC / RRB general
         awareness mein trophy-cup, stadium-shahar, bade
         aayojan ke pehle varsh aur khel shabd seedhe
         poochhe jate hain (research: kai sources) — 60
         maanak tathya 4 samoohon mein + chhipaakar abhyaas
         (streak, best erSportBest mein). Badalte vijeta /
         record nahi diye gaye. Kisi site se copy nahi.
         English mode mein angrezi naam, Hindi leak nahi. */
      var ER_SPORT_TABS = [["trophy", "ट्रॉफी व कप", "Trophies & Cups"], ["stadium", "स्टेडियम व शहर", "Stadiums & Cities"], ["event", "आयोजन व पहला वर्ष", "Events & First Year"], ["term", "शब्द व अर्थ", "Terms & Meanings"]];
      var ER_SPORT = {"trophy": [["रणजी ट्रॉफी", "Ranji Trophy", "भारत की घरेलू प्रथम श्रेणी क्रिकेट", "India's domestic first-class cricket"], ["दुरंड कप", "Durand Cup", "एशिया का सबसे पुराना फुटबॉल टूर्नामेंट", "Asia's oldest football tournament"], ["संतोष ट्रॉफी", "Santosh Trophy", "भारत की राष्ट्रीय फुटबॉल चैंपियनशिप", "India's national football championship"], ["थॉमस कप", "Thomas Cup", "पुरुष बैडमिंटन विश्व टीम चैंपियनशिप", "Men's badminton world team championship"], ["उबर कप", "Uber Cup", "महिला बैडमिंटन विश्व टीम चैंपियनशिप", "Women's badminton world team championship"], ["सुदिरमन कप", "Sudirman Cup", "मिश्रित बैडमिंटन विश्व टीम चैंपियनशिप", "Mixed badminton world team championship"], ["डेविस कप", "Davis Cup", "पुरुष टेनिस विश्व टीम प्रतियोगिता", "Men's tennis world team competition"], ["बिली जीन किंग कप", "Billie Jean King Cup", "महिला टेनिस विश्व टीम प्रतियोगिता", "Women's tennis world team competition"], ["बीटन कप", "Beighton Cup", "भारत का सबसे पुराना हॉकी टूर्नामेंट", "India's oldest hockey tournament"], ["एज़रा कप", "Ezra Cup", "दुनिया का सबसे पुराना पोलो टूर्नामेंट", "World's oldest polo tournament"], ["दुलीप ट्रॉफी", "Duleep Trophy", "क्षेत्रीय टीमों की प्रथम श्रेणी क्रिकेट", "First-class cricket of zonal teams"], ["ईरानी कप", "Irani Cup", "रणजी विजेता बनाम शेष भारत", "Ranji winners versus Rest of India"], ["विजय हज़ारे ट्रॉफी", "Vijay Hazare Trophy", "घरेलू 50 ओवर क्रिकेट", "Domestic 50-over cricket"], ["सैयद मुश्ताक़ अली ट्रॉफी", "Syed Mushtaq Ali Trophy", "घरेलू T20 क्रिकेट", "Domestic T20 cricket"], ["सुब्रतो कप", "Subroto Cup", "अंतर-विद्यालय फुटबॉल टूर्नामेंट", "Inter-school football tournament"]], "stadium": [["ईडन गार्डन्स", "Eden Gardens", "कोलकाता", "Kolkata"], ["वानखेड़े स्टेडियम", "Wankhede Stadium", "मुंबई", "Mumbai"], ["एम. चिन्नास्वामी स्टेडियम", "M. Chinnaswamy Stadium", "बेंगलुरु", "Bengaluru"], ["एम. ए. चिदंबरम स्टेडियम", "M. A. Chidambaram Stadium", "चेन्नई", "Chennai"], ["अरुण जेटली स्टेडियम", "Arun Jaitley Stadium", "नई दिल्ली", "New Delhi"], ["नरेंद्र मोदी स्टेडियम", "Narendra Modi Stadium", "अहमदाबाद", "Ahmedabad"], ["राजीव गांधी स्टेडियम", "Rajiv Gandhi Stadium", "हैदराबाद", "Hyderabad"], ["एकाना स्टेडियम", "Ekana Stadium", "लखनऊ", "Lucknow"], ["होलकर स्टेडियम", "Holkar Stadium", "इंदौर", "Indore"], ["सवाई मानसिंह स्टेडियम", "Sawai Mansingh Stadium", "जयपुर", "Jaipur"], ["ग्रीन पार्क", "Green Park", "कानपुर", "Kanpur"], ["बाराबती स्टेडियम", "Barabati Stadium", "कटक", "Cuttack"], ["बरसापारा स्टेडियम", "Barsapara Stadium", "गुवाहाटी", "Guwahati"], ["HPCA स्टेडियम", "HPCA Stadium", "धर्मशाला", "Dharamshala"], ["JSCA स्टेडियम", "JSCA Stadium", "रांची", "Ranchi"]], "event": [["विंबलडन", "Wimbledon", "1877 में शुरू", "Began in 1877"], ["US ओपन (टेनिस)", "US Open (Tennis)", "1881 में शुरू", "Began in 1881"], ["फ्रेंच ओपन", "French Open", "1891 में शुरू", "Began in 1891"], ["आधुनिक ओलंपिक", "Modern Olympics", "1896 में शुरू", "Began in 1896"], ["टूर डी फ्रांस", "Tour de France", "1903 में शुरू", "Began in 1903"], ["ऑस्ट्रेलियन ओपन", "Australian Open", "1905 में शुरू", "Began in 1905"], ["शतरंज ओलंपियाड", "Chess Olympiad", "1927 में शुरू", "Began in 1927"], ["FIFA विश्व कप", "FIFA World Cup", "1930 में शुरू", "Began in 1930"], ["मास्टर्स (गोल्फ़)", "Masters (Golf)", "1934 में शुरू", "Began in 1934"], ["एशियाई खेल", "Asian Games", "1951 में शुरू", "Began in 1951"], ["पैरालंपिक खेल", "Paralympic Games", "1960 में शुरू", "Began in 1960"], ["सुपर बाउल", "Super Bowl", "1967 में शुरू", "Began in 1967"], ["हॉकी विश्व कप", "Hockey World Cup", "1971 में शुरू", "Began in 1971"], ["क्रिकेट विश्व कप", "Cricket World Cup", "1975 में शुरू", "Began in 1975"], ["युवा ओलंपिक", "Youth Olympic Games", "2010 में शुरू", "Began in 2010"]], "term": [["यॉर्कर", "Yorker", "बल्लेबाज़ के पैर के पास टप्पा खाने वाली गेंद", "Ball pitching near the batter's feet"], ["गुगली", "Googly", "लेग-स्पिनर की धोखा देने वाली गेंद", "Deceptive ball by a leg-spinner"], ["हैट्रिक", "Hat-trick", "लगातार तीन बार सफलता", "Success three times in a row"], ["चेकमेट", "Checkmate", "राजा का बचाव असंभव, शतरंज समाप्त", "King cannot escape; chess game ends"], ["नॉकआउट", "Knockout", "मुक्केबाज़ का गिरकर समय पर उठ न पाना", "Boxer falls and cannot rise in time"], ["पेनल्टी कॉर्नर", "Penalty Corner", "हॉकी में गोल के सामने विशेष अवसर", "Special scoring chance in hockey"], ["ड्रिबल", "Dribble", "गेंद को नियंत्रण में आगे बढ़ाना", "Moving the ball forward under control"], ["स्मैश", "Smash", "ज़ोरदार नीचे की ओर प्रहार", "Powerful downward shot"], ["ड्यूस", "Deuce", "टेनिस में 40-40 का स्कोर", "A 40-40 score in tennis"], ["बर्डी", "Birdie", "गोल्फ़ में पार से एक स्ट्रोक कम", "One stroke under par in golf"], ["ऑफसाइड", "Offside", "फुटबॉल में नियम-विरुद्ध आगे की स्थिति", "Illegally advanced position in football"], ["स्लैम डंक", "Slam Dunk", "बास्केटबॉल में ज़ोर से गेंद डालना", "Forcefully putting the ball through the hoop"], ["लोना", "Lona", "कबड्डी में पूरी टीम आउट करने का बोनस", "Bonus for getting the whole kabaddi team out"], ["बुली", "Bully", "हॉकी में खेल फिर शुरू करने का तरीका", "Way to restart play in hockey"], ["टाई-ब्रेकर", "Tie-breaker", "बराबरी तोड़ने का निर्णायक खेल", "Deciding play to break a tie"]]};
      function erSportState() {
        if (!window.__erSport) window.__erSport = { tab: "trophy", quiz: null };
        return window.__erSport;
      }
      function erSportBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erSportBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erSportQuizMake(tab) {
        var list = ER_SPORT[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erSportQuizHtml() {
        var st = erSportState(), qz = st.quiz;
        if (!qz) {
          var best = erSportBest();
          return '<button type="button" data-sport-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-sport-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "stadium"
          ? erST("यह स्टेडियम किस शहर में है?", "Which city is this stadium in?")
          : st.tab === "event"
          ? erST("यह आयोजन कब शुरू हुआ?", "When did this event begin?")
          : st.tab === "term"
          ? erST("इस शब्द का अर्थ चुनो:", "Choose the meaning of this term:")
          : erST("इस ट्रॉफी से जुड़ा खेल चुनो:", "Choose what this trophy is for:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-sport-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erSportHtml() {
        var st = erSportState();
        var tabs = ER_SPORT_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-sport-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_SPORT[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-sport-card" data-home-extra aria-label="' +
          erST("🏆 खेल केंद्र", "Sports Centre") + '">' +
          "<h2>" + erST("🏆 खेल केंद्र", "Sports Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में ट्रॉफी, स्टेडियम, बड़े आयोजन और खेल शब्द सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Trophies, stadiums, major events and sports terms are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-sport-quiz" style="margin-top:14px">' +
          erSportQuizHtml() + "</div></section>";
      }
      function erSportRefresh() {
        var card = document.getElementById("er-sport-card");
        if (card) card.outerHTML = erSportHtml();
      }
      function erSportQuizStart() {
        var st = erSportState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erSportQuizMake(st.tab) };
        erSportRefresh();
      }
      function erSportQuizAnswer(val) {
        var st = erSportState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erSportBest()) {
            try {
              localStorage.setItem("erSportBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erSportQuizMake(st.tab);
        erSportRefresh();
      }
      function erSportQuizStop() {
        erSportState().quiz = null;
        erSportRefresh();
      }
      /* Dhaatu-ayask kendra (14 Dec 2026): SSC / RRB
         general science mein mishradhaatu ki banawat,
         ayask-dhaatu, dhaatu tathya aur prakriya seedhe
         poochhe jate hain (research: kai sources) — 60
         maanak tathya 4 samoohon mein + chhipaakar abhyaas
         (streak, best erMetalBest mein). Kisi site se
         copy nahi. English mode mein angrezi, Hindi
         leak nahi. */
      var ER_METAL_TABS = [["alloy", "मिश्रधातु व बनावट", "Alloys & Composition"], ["ore", "अयस्क व धातु", "Ores & Metals"], ["metal", "धातु व तथ्य", "Metals & Facts"], ["process", "प्रक्रिया व अर्थ", "Processes & Meanings"]];
      var ER_METAL = {"alloy": [["पीतल (Brass)", "Brass", "ताँबा + जस्ता", "Copper + Zinc"], ["काँसा (Bronze)", "Bronze", "ताँबा + टिन", "Copper + Tin"], ["इस्पात (Steel)", "Steel", "लोहा + कार्बन", "Iron + Carbon"], ["स्टेनलेस स्टील", "Stainless Steel", "लोहा + क्रोमियम + निकेल + कार्बन", "Iron + Chromium + Nickel + Carbon"], ["जर्मन सिल्वर", "German Silver", "ताँबा + जस्ता + निकेल (चाँदी नहीं)", "Copper + Zinc + Nickel (no silver)"], ["सोल्डर (Solder)", "Solder", "सीसा + टिन", "Lead + Tin"], ["ड्यूरालुमिन", "Duralumin", "एल्युमिनियम + ताँबा + मैग्नीशियम + मैंगनीज़", "Aluminium + Copper + Magnesium + Manganese"], ["गन मेटल", "Gun Metal", "ताँबा + टिन + जस्ता", "Copper + Tin + Zinc"], ["घंटा धातु (Bell Metal)", "Bell Metal", "ताँबा + अधिक टिन", "Copper + higher Tin"], ["नाइक्रोम", "Nichrome", "निकेल + क्रोमियम", "Nickel + Chromium"], ["मैग्नालियम", "Magnalium", "एल्युमिनियम + मैग्नीशियम", "Aluminium + Magnesium"], ["इनवार (Invar)", "Invar", "लोहा + निकेल", "Iron + Nickel"], ["एल्निको (Alnico)", "Alnico", "एल्युमिनियम + निकेल + कोबाल्ट + लोहा", "Aluminium + Nickel + Cobalt + Iron"], ["टाइप मेटल", "Type Metal", "सीसा + एंटिमनी + टिन", "Lead + Antimony + Tin"], ["कॉन्स्टेंटन", "Constantan", "ताँबा + निकेल", "Copper + Nickel"]], "ore": [["हेमेटाइट", "Hematite", "लोहा (Fe)", "Iron (Fe)"], ["बॉक्साइट", "Bauxite", "एल्युमिनियम (Al)", "Aluminium (Al)"], ["कॉपर पाइराइट्स", "Copper Pyrites", "ताँबा (Cu)", "Copper (Cu)"], ["जिंक ब्लेंड", "Zinc Blende", "जस्ता (Zn)", "Zinc (Zn)"], ["गैलेना", "Galena", "सीसा (Pb)", "Lead (Pb)"], ["सिनेबार", "Cinnabar", "पारा (Hg)", "Mercury (Hg)"], ["कैसिटेराइट", "Cassiterite", "टिन (Sn)", "Tin (Sn)"], ["क्रोमाइट", "Chromite", "क्रोमियम (Cr)", "Chromium (Cr)"], ["पाइरोलुसाइट", "Pyrolusite", "मैंगनीज़ (Mn)", "Manganese (Mn)"], ["मोनाज़ाइट", "Monazite", "थोरियम (Th)", "Thorium (Th)"], ["पिचब्लेंड", "Pitchblende", "यूरेनियम (U)", "Uranium (U)"], ["अर्जेंटाइट", "Argentite", "चाँदी (Ag)", "Silver (Ag)"], ["रूटाइल", "Rutile", "टाइटेनियम (Ti)", "Titanium (Ti)"], ["वोल्फ्रामाइट", "Wolframite", "टंगस्टन (W)", "Tungsten (W)"], ["पेंटलैंडाइट", "Pentlandite", "निकेल (Ni)", "Nickel (Ni)"]], "metal": [["लिथियम (Li)", "Lithium (Li)", "सबसे हल्की धातु", "Lightest metal"], ["पारा (Hg)", "Mercury (Hg)", "कमरे के तापमान पर तरल धातु", "Liquid metal at room temperature"], ["चाँदी (Ag)", "Silver (Ag)", "बिजली की सबसे अच्छी चालक धातु", "Best conductor of electricity"], ["सोना (Au)", "Gold (Au)", "सबसे अधिक तन्य धातु", "Most ductile metal"], ["टंगस्टन (W)", "Tungsten (W)", "सबसे ऊँचा गलनांक, बल्ब का तंतु", "Highest melting point; bulb filament"], ["एल्युमिनियम (Al)", "Aluminium (Al)", "भूपर्पटी में सबसे अधिक धातु", "Most abundant metal in Earth's crust"], ["सोडियम (Na)", "Sodium (Na)", "मिट्टी के तेल में रखा जाता है", "Stored in kerosene"], ["मैग्नीशियम (Mg)", "Magnesium (Mg)", "चमकीली सफ़ेद लौ से जलता है", "Burns with a bright white flame"], ["जस्ता (Zn)", "Zinc (Zn)", "गैल्वनीकरण में लोहे पर परत", "Coating on iron in galvanisation"], ["टिन (Sn)", "Tin (Sn)", "डिब्बों पर परत चढ़ाने में", "Coating food cans"], ["क्रोमियम (Cr)", "Chromium (Cr)", "स्टेनलेस स्टील को जंग-रोधी बनाता है", "Makes stainless steel rust-proof"], ["टाइटेनियम (Ti)", "Titanium (Ti)", "हलकी व मज़बूत, विमान में", "Light and strong; used in aircraft"], ["लोहा (Fe)", "Iron (Fe)", "चुंबक से आकर्षित, सबसे ज़्यादा उपयोग", "Attracted by magnet; most widely used"], ["ताँबा (Cu)", "Copper (Cu)", "बिजली के तारों में सबसे आम", "Most common in electric wires"], ["सीसा (Pb)", "Lead (Pb)", "बैटरी की प्लेटों में", "Plates in lead-acid batteries"]], "process": [["भर्जन (Roasting)", "Roasting", "सल्फ़ाइड अयस्क को हवा में गर्म करना", "Heating sulphide ore in air"], ["निस्तापन (Calcination)", "Calcination", "कार्बोनेट अयस्क को बिना हवा गर्म करना", "Heating carbonate ore without air"], ["प्रगलन (Smelting)", "Smelting", "अयस्क को गलाकर धातु निकालना", "Extracting metal by melting the ore"], ["फेन प्लवन", "Froth Flotation", "सल्फ़ाइड अयस्क का सांद्रण", "Concentration of sulphide ores"], ["गैल्वनीकरण", "Galvanisation", "लोहे पर जस्ते की परत", "Zinc coating on iron"], ["एनोडीकरण", "Anodising", "एल्युमिनियम पर ऑक्साइड परत", "Oxide layer on aluminium"], ["अमलगम", "Amalgam", "पारे के साथ बनी मिश्रधातु", "Alloy made with mercury"], ["गैंग (Gangue)", "Gangue", "अयस्क में मिली अशुद्धि", "Impurity mixed in the ore"], ["फ्लक्स (Flux)", "Flux", "अशुद्धि हटाने में सहायक पदार्थ", "Substance that helps remove impurity"], ["धातुमल (Slag)", "Slag", "फ्लक्स व गैंग से बना अपशिष्ट", "Waste formed from flux and gangue"], ["विद्युत अपघटनी शोधन", "Electrolytic Refining", "बिजली से धातु शुद्ध करना", "Purifying metal using electricity"], ["थर्माइट प्रक्रिया", "Thermite Process", "एल्युमिनियम से रेल पटरी जोड़ना", "Joining rail tracks using aluminium"], ["संक्षारण (Corrosion)", "Corrosion", "हवा-नमी से धातु का खराब होना", "Metal spoiling due to air and moisture"], ["धातुकर्म (Metallurgy)", "Metallurgy", "अयस्क से धातु निकालने की विधि", "Method of extracting metal from ore"], ["सांद्रण", "Concentration", "अयस्क से गैंग अलग करना", "Separating gangue from the ore"]]};
      function erMetalState() {
        if (!window.__erMetal) window.__erMetal = { tab: "alloy", quiz: null };
        return window.__erMetal;
      }
      function erMetalBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erMetalBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erMetalQuizMake(tab) {
        var list = ER_METAL[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erMetalQuizHtml() {
        var st = erMetalState(), qz = st.quiz;
        if (!qz) {
          var best = erMetalBest();
          return '<button type="button" data-metal-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-metal-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "ore"
          ? erST("इस अयस्क से कौन-सी धातु मिलती है?", "Which metal is obtained from this ore?")
          : st.tab === "metal"
          ? erST("इस धातु का सही तथ्य चुनो:", "Choose the correct fact about this metal:")
          : st.tab === "process"
          ? erST("इस प्रक्रिया का अर्थ चुनो:", "Choose the meaning of this process:")
          : erST("इस मिश्रधातु की बनावट चुनो:", "Choose the composition of this alloy:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-metal-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erMetalHtml() {
        var st = erMetalState();
        var tabs = ER_METAL_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-metal-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_METAL[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-metal-card" data-home-extra aria-label="' +
          erST("⚗️ धातु-अयस्क केंद्र", "Metals & Ores Centre") + '">' +
          "<h2>" + erST("⚗️ धातु-अयस्क केंद्र", "Metals & Ores Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Science में मिश्रधातु, अयस्क, धातु तथ्य और प्रक्रियाएँ सीधे पूछी जाती हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Alloys, ores, metal facts and processes are asked directly in SSC and RRB General Science — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-metal-quiz" style="margin-top:14px">' +
          erMetalQuizHtml() + "</div></section>";
      }
      function erMetalRefresh() {
        var card = document.getElementById("er-metal-card");
        if (card) card.outerHTML = erMetalHtml();
      }
      function erMetalQuizStart() {
        var st = erMetalState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erMetalQuizMake(st.tab) };
        erMetalRefresh();
      }
      function erMetalQuizAnswer(val) {
        var st = erMetalState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erMetalBest()) {
            try {
              localStorage.setItem("erMetalBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erMetalQuizMake(st.tab);
        erMetalRefresh();
      }
      function erMetalQuizStop() {
        erMetalState().quiz = null;
        erMetalRefresh();
      }
      /* Nadi-baandh kendra (14 Dec 2026): SSC / RRB
         general awareness mein baandh-nadi jodi, nadi
         udgama, nadi tathya aur jheel-jalprapaat seedhe
         poochhe jate hain (research: kai sources) — 60
         maanak tathya 4 samoohon mein + chhipaakar abhyaas
         (streak, best erRiverBest mein). Kisi site se
         copy nahi. English mode mein angrezi, Hindi
         leak nahi. */
      var ER_RIVER_TABS = [["dam", "बाँध व नदी", "Dams & Rivers"], ["origin", "नदी व उद्गम", "Rivers & Origins"], ["fact", "नदी व तथ्य", "Rivers & Facts"], ["lake", "झील-जलप्रपात व स्थान", "Lakes, Falls & Places"]];
      var ER_RIVER = {"dam": [["भाखड़ा बाँध", "Bhakra Dam", "सतलुज", "Sutlej"], ["हीराकुड बाँध", "Hirakud Dam", "महानदी", "Mahanadi"], ["टिहरी बाँध", "Tehri Dam", "भागीरथी", "Bhagirathi"], ["सरदार सरोवर बाँध", "Sardar Sarovar Dam", "नर्मदा", "Narmada"], ["नागार्जुन सागर बाँध", "Nagarjuna Sagar Dam", "कृष्णा", "Krishna"], ["तुंगभद्रा बाँध", "Tungabhadra Dam", "तुंगभद्रा", "Tungabhadra"], ["मेट्टूर बाँध", "Mettur Dam", "कावेरी", "Kaveri"], ["कोयना बाँध", "Koyna Dam", "कोयना", "Koyna"], ["इडुक्की बाँध", "Idukki Dam", "पेरियार", "Periyar"], ["राणा प्रताप सागर बाँध", "Rana Pratap Sagar Dam", "चंबल", "Chambal"], ["सलाल बाँध", "Salal Dam", "चिनाब", "Chenab"], ["उड़ी बाँध", "Uri Dam", "झेलम", "Jhelum"], ["रिहंद बाँध", "Rihand Dam", "रिहंद", "Rihand"], ["पंचेत बाँध", "Panchet Dam", "दामोदर", "Damodar"], ["मैथन बाँध", "Maithon Dam", "बराकर", "Barakar"]], "origin": [["गंगा", "Ganga", "गंगोत्री हिमनद", "Gangotri Glacier"], ["यमुना", "Yamuna", "यमुनोत्री हिमनद", "Yamunotri Glacier"], ["ब्रह्मपुत्र", "Brahmaputra", "आंग्सी हिमनद, तिब्बत", "Angsi Glacier, Tibet"], ["सिंधु", "Indus", "मानसरोवर के पास, तिब्बत", "Near Mansarovar, Tibet"], ["गोदावरी", "Godavari", "त्र्यंबकेश्वर, नाशिक", "Trimbakeshwar, Nashik"], ["कृष्णा", "Krishna", "महाबलेश्वर, महाराष्ट्र", "Mahabaleshwar, Maharashtra"], ["कावेरी", "Kaveri", "तलकावेरी, कर्नाटक", "Talakaveri, Karnataka"], ["नर्मदा", "Narmada", "अमरकंटक, मध्य प्रदेश", "Amarkantak, Madhya Pradesh"], ["महानदी", "Mahanadi", "सिहावा, छत्तीसगढ़", "Sihawa, Chhattisgarh"], ["तापी", "Tapi", "मुलताई, मध्य प्रदेश", "Multai, Madhya Pradesh"], ["साबरमती", "Sabarmati", "अरावली, राजस्थान (देबर झील)", "Aravalli, Rajasthan (Dhebar Lake)"], ["लूनी", "Luni", "नाग पहाड़, अजमेर के पास", "Nag Pahar, near Ajmer"], ["चंबल", "Chambal", "जानापाव पहाड़ी, मध्य प्रदेश", "Janapav Hill, Madhya Pradesh"], ["बेतवा", "Betwa", "रायसेन, मध्य प्रदेश", "Raisen, Madhya Pradesh"], ["दामोदर", "Damodar", "छोटा नागपुर पठार", "Chota Nagpur Plateau"]], "fact": [["गंगा", "Ganga", "भारत की सबसे लंबी नदी", "Longest river in India"], ["गोदावरी", "Godavari", "दक्षिण गंगा, प्रायद्वीपीय सबसे लंबी", "Dakshin Ganga; longest peninsular river"], ["ब्रह्मपुत्र", "Brahmaputra", "तिब्बत में सांगपो कहलाती है", "Called Tsangpo in Tibet"], ["सिंधु", "Indus", "भारत का नाम इसी से जुड़ा है", "India's name is linked to this river"], ["नर्मदा", "Narmada", "पश्चिम बहने वाली सबसे बड़ी प्रायद्वीपीय नदी", "Largest west-flowing peninsular river"], ["कोसी", "Kosi", "बिहार का शोक", "Sorrow of Bihar"], ["दामोदर", "Damodar", "बंगाल का शोक (पुराना नाम)", "Sorrow of Bengal (old name)"], ["लूनी", "Luni", "कच्छ के रण में लुप्त होती है", "Disappears in the Rann of Kutch"], ["चंबल", "Chambal", "बीहड़ (खड्ड) के लिए प्रसिद्ध", "Famous for its ravines"], ["झेलम", "Jhelum", "वुलर झील से होकर बहती है", "Flows through Wular Lake"], ["महानदी", "Mahanadi", "हीराकुड बाँध इसी पर है", "Hirakud Dam is on this river"], ["कावेरी", "Kaveri", "शिवसमुद्रम जलप्रपात इसी पर है", "Shivanasamudra Falls is on this river"], ["कृष्णा", "Krishna", "तुंगभद्रा इसकी प्रमुख सहायक नदी है", "Tungabhadra is its major tributary"], ["साबरमती", "Sabarmati", "अहमदाबाद इसी के किनारे है", "Ahmedabad stands on its bank"], ["तापी", "Tapi", "नर्मदा के समानांतर पश्चिम बहती है", "Flows west, parallel to the Narmada"]], "lake": [["वुलर झील", "Wular Lake", "बांडीपोरा, जम्मू-कश्मीर", "Bandipora, Jammu & Kashmir"], ["डल झील", "Dal Lake", "श्रीनगर", "Srinagar"], ["चिलिका झील", "Chilika Lake", "ओडिशा तट, खारे पानी की झील", "Odisha coast; brackish lagoon"], ["लोकटक झील", "Loktak Lake", "मणिपुर, तैरते द्वीप", "Manipur; floating islands"], ["सांभर झील", "Sambhar Lake", "राजस्थान, नमक की झील", "Rajasthan; salt lake"], ["लोनार झील", "Lonar Lake", "महाराष्ट्र, उल्का गड्ढा झील", "Maharashtra; meteor crater lake"], ["वेम्बनाड झील", "Vembanad Lake", "केरल, सबसे लंबी झील", "Kerala; longest lake"], ["पुलिकट झील", "Pulicat Lake", "आंध्र प्रदेश–तमिलनाडु सीमा", "Andhra Pradesh-Tamil Nadu border"], ["कोल्लेरू झील", "Kolleru Lake", "आंध्र प्रदेश, कृष्णा–गोदावरी के बीच", "Andhra Pradesh, between Krishna and Godavari"], ["जोग जलप्रपात", "Jog Falls", "शरावती नदी, कर्नाटक", "Sharavati River, Karnataka"], ["दूधसागर जलप्रपात", "Dudhsagar Falls", "मांडवी नदी, गोवा", "Mandovi River, Goa"], ["चित्रकोट जलप्रपात", "Chitrakoot Falls", "इंद्रावती नदी, छत्तीसगढ़", "Indravati River, Chhattisgarh"], ["अथिरापल्ली जलप्रपात", "Athirappilly Falls", "चालकुडी नदी, केरल", "Chalakudy River, Kerala"], ["धुआँधार जलप्रपात", "Dhuandhar Falls", "नर्मदा नदी, भेड़ाघाट", "Narmada River, Bhedaghat"], ["नोहकालिकाई जलप्रपात", "Nohkalikai Falls", "मेघालय, चेरापूँजी के पास", "Meghalaya, near Cherrapunji"]]};
      function erRiverState() {
        if (!window.__erRiver) window.__erRiver = { tab: "dam", quiz: null };
        return window.__erRiver;
      }
      function erRiverBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erRiverBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erRiverQuizMake(tab) {
        var list = ER_RIVER[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erRiverQuizHtml() {
        var st = erRiverState(), qz = st.quiz;
        if (!qz) {
          var best = erRiverBest();
          return '<button type="button" data-river-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-river-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "origin"
          ? erST("इस नदी का उद्गम चुनो:", "Choose the origin of this river:")
          : st.tab === "fact"
          ? erST("इस नदी का सही तथ्य चुनो:", "Choose the correct fact about this river:")
          : st.tab === "lake"
          ? erST("इसका स्थान चुनो:", "Choose its location:")
          : erST("यह बाँध किस नदी पर है?", "On which river is this dam?");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-river-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erRiverHtml() {
        var st = erRiverState();
        var tabs = ER_RIVER_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-river-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_RIVER[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-river-card" data-home-extra aria-label="' +
          erST("🌊 नदी-बाँध केंद्र", "Rivers & Dams Centre") + '">' +
          "<h2>" + erST("🌊 नदी-बाँध केंद्र", "Rivers & Dams Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में बाँध-नदी जोड़ी, नदी उद्गम, नदी तथ्य और झील-जलप्रपात सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Dam-river pairs, river origins, river facts and lakes and falls are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-river-quiz" style="margin-top:14px">' +
          erRiverQuizHtml() + "</div></section>";
      }
      function erRiverRefresh() {
        var card = document.getElementById("er-river-card");
        if (card) card.outerHTML = erRiverHtml();
      }
      function erRiverQuizStart() {
        var st = erRiverState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erRiverQuizMake(st.tab) };
        erRiverRefresh();
      }
      function erRiverQuizAnswer(val) {
        var st = erRiverState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erRiverBest()) {
            try {
              localStorage.setItem("erRiverBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erRiverQuizMake(st.tab);
        erRiverRefresh();
      }
      function erRiverQuizStop() {
        erRiverState().quiz = null;
        erRiverRefresh();
      }
      /* Puraskar kendra (14 Dec 2026): SSC / RRB general
         awareness mein puraskar-kshetra, Nobel vijeta,
         khel trophy aur kala-sinema samman seedhe
         poochhe jate hain (research: kai sources) — 60
         maanak tathya 4 samoohon mein + chhipaakar abhyaas
         (streak, best erAwardBest mein). Kisi site se
         copy nahi. English mode mein angrezi, Hindi
         leak nahi. */
      var ER_AWARD_TABS = [["field", "पुरस्कार व क्षेत्र", "Awards & Fields"], ["nobel", "नोबेल व तथ्य", "Nobel & Facts"], ["sport", "ट्रॉफी व खेल", "Trophies & Sports"], ["art", "कला व तथ्य", "Arts & Facts"]];
      var ER_AWARD = {"field": [["नोबेल पुरस्कार", "Nobel Prize", "भौतिकी, रसायन, चिकित्सा, साहित्य, शांति व अर्थशास्त्र", "Physics, Chemistry, Medicine, Literature, Peace and Economics"], ["ऑस्कर पुरस्कार", "Oscar Awards", "फिल्म (Academy Awards)", "Film (Academy Awards)"], ["ग्रैमी पुरस्कार", "Grammy Awards", "संगीत", "Music"], ["पुलित्जर पुरस्कार", "Pulitzer Prize", "पत्रकारिता व साहित्य (अमेरिका)", "Journalism and literature (USA)"], ["बुकर पुरस्कार", "Booker Prize", "अंग्रेज़ी उपन्यास", "English-language novel"], ["ज्ञानपीठ पुरस्कार", "Jnanpith Award", "भारतीय साहित्य का सर्वोच्च सम्मान", "Highest honour in Indian literature"], ["साहित्य अकादमी पुरस्कार", "Sahitya Akademi Award", "भारतीय भाषाओं का साहित्य", "Literature in Indian languages"], ["दादासाहेब फाल्के पुरस्कार", "Dadasaheb Phalke Award", "भारतीय सिनेमा का सर्वोच्च सम्मान", "Highest honour in Indian cinema"], ["भारत रत्न", "Bharat Ratna", "भारत का सर्वोच्च नागरिक सम्मान", "India's highest civilian honour"], ["पद्म विभूषण", "Padma Vibhushan", "दूसरा सर्वोच्च नागरिक सम्मान", "Second-highest civilian honour"], ["शांति स्वरूप भटनागर पुरस्कार", "Shanti Swarup Bhatnagar Prize", "विज्ञान व प्रौद्योगिकी", "Science and technology"], ["मेजर ध्यानचंद खेल रत्न", "Major Dhyan Chand Khel Ratna", "खेल का सर्वोच्च सम्मान", "Highest sporting honour in India"], ["अर्जुन पुरस्कार", "Arjuna Award", "खेल में उत्कृष्ट प्रदर्शन", "Outstanding performance in sports"], ["द्रोणाचार्य पुरस्कार", "Dronacharya Award", "खेल प्रशिक्षक (कोच)", "Sports coaches"], ["रेमन मैग्सेसे पुरस्कार", "Ramon Magsaysay Award", "एशिया में जनसेवा व नेतृत्व", "Public service and leadership in Asia"]], "nobel": [["रवींद्रनाथ ठाकुर", "Rabindranath Tagore", "साहित्य, 1913, गीतांजलि", "Literature, 1913, Gitanjali"], ["सी. वी. रमन", "C. V. Raman", "भौतिकी, 1930, रमन प्रभाव", "Physics, 1930, Raman effect"], ["हरगोविंद खुराना", "Har Gobind Khorana", "चिकित्सा, 1968, आनुवंशिक कूट", "Medicine, 1968, genetic code"], ["मदर टेरेसा", "Mother Teresa", "शांति, 1979", "Peace, 1979"], ["सुब्रह्मण्यन चंद्रशेखर", "Subrahmanyan Chandrasekhar", "भौतिकी, 1983, तारों की संरचना", "Physics, 1983, structure of stars"], ["अमर्त्य सेन", "Amartya Sen", "अर्थशास्त्र, 1998, कल्याण अर्थशास्त्र", "Economics, 1998, welfare economics"], ["वेंकटरामन रामकृष्णन", "Venkatraman Ramakrishnan", "रसायन, 2009, राइबोसोम", "Chemistry, 2009, ribosome"], ["कैलाश सत्यार्थी", "Kailash Satyarthi", "शांति, 2014, बाल अधिकार", "Peace, 2014, child rights"], ["अभिजीत बनर्जी", "Abhijit Banerjee", "अर्थशास्त्र, 2019, गरीबी शोध", "Economics, 2019, poverty research"], ["मैरी क्यूरी", "Marie Curie", "भौतिकी व रसायन, दो नोबेल", "Physics and Chemistry, two Nobels"], ["अल्फ्रेड नोबेल", "Alfred Nobel", "नोबेल पुरस्कारों के संस्थापक, डायनामाइट", "Founder of the Nobel Prizes; dynamite"], ["मलाला यूसुफ़ज़ई", "Malala Yousafzai", "शांति, 2014, सबसे युवा नोबेल विजेता", "Peace, 2014, youngest Nobel laureate"], ["बराक ओबामा", "Barack Obama", "शांति, 2009", "Peace, 2009"], ["अल्बर्ट आइंस्टीन", "Albert Einstein", "भौतिकी, 1921, प्रकाश-विद्युत प्रभाव", "Physics, 1921, photoelectric effect"], ["विल्हेम रॉन्टगन", "Wilhelm Roentgen", "भौतिकी, 1901, एक्स-किरण खोज", "Physics, 1901, discovery of X-rays"]], "sport": [["रणजी ट्रॉफी", "Ranji Trophy", "क्रिकेट, घरेलू प्रथम श्रेणी", "Cricket, domestic first-class"], ["ईरानी कप", "Irani Cup", "क्रिकेट, रणजी विजेता बनाम शेष भारत", "Cricket, Ranji winner vs Rest of India"], ["दलीप ट्रॉफी", "Duleep Trophy", "क्रिकेट, क्षेत्रीय टीमें", "Cricket, zonal teams"], ["संतोष ट्रॉफी", "Santosh Trophy", "फुटबॉल, राज्य टीमें", "Football, state teams"], ["डूरंड कप", "Durand Cup", "फुटबॉल, एशिया का सबसे पुराना टूर्नामेंट", "Football, Asia's oldest tournament"], ["रोवर्स कप", "Rovers Cup", "फुटबॉल, मुंबई", "Football, Mumbai"], ["आगा खान कप", "Aga Khan Cup", "हॉकी", "Hockey"], ["ध्यानचंद ट्रॉफी", "Dhyan Chand Trophy", "हॉकी, ध्यानचंद के नाम पर", "Hockey, named after Dhyan Chand"], ["रंगास्वामी कप", "Rangaswamy Cup", "हॉकी, राष्ट्रीय चैंपियनशिप", "Hockey, national championship"], ["थॉमस कप", "Thomas Cup", "बैडमिंटन, पुरुष टीम", "Badminton, men's team"], ["उबेर कप", "Uber Cup", "बैडमिंटन, महिला टीम", "Badminton, women's team"], ["डेविस कप", "Davis Cup", "टेनिस, पुरुष टीम", "Tennis, men's team"], ["बिली जीन किंग कप", "Billie Jean King Cup", "टेनिस, महिला टीम", "Tennis, women's team"], ["राइडर कप", "Ryder Cup", "गोल्फ़, अमेरिका बनाम यूरोप", "Golf, USA vs Europe"], ["सुब्रतो कप", "Subroto Cup", "फुटबॉल, स्कूली टीमें", "Football, school teams"]], "art": [["दादासाहेब फाल्के", "Dadasaheb Phalke", "भारतीय सिनेमा के जनक", "Father of Indian cinema"], ["सत्यजीत रे", "Satyajit Ray", "पथेर पांचाली, मानद ऑस्कर", "Pather Panchali; honorary Oscar"], ["ए. आर. रहमान", "A. R. Rahman", "स्लमडॉग मिलियनेयर, ऑस्कर व ग्रैमी", "Slumdog Millionaire; Oscar and Grammy"], ["गुलज़ार", "Gulzar", "जय हो, ऑस्कर गीत", "Jai Ho; Oscar-winning song"], ["भानु अथैया", "Bhanu Athaiya", "गांधी फिल्म, पहला भारतीय ऑस्कर", "Film Gandhi; first Indian Oscar"], ["रेसुल पुकुट्टी", "Resul Pookutty", "स्लमडॉग, ऑस्कर ध्वनि", "Slumdog Millionaire; Oscar for sound"], ["नर्गिस दत्त", "Nargis Dutt", "मदर इंडिया, पद्म श्री पाने वाली पहली अभिनेत्री", "Mother India; first actress to get Padma Shri"], ["लता मंगेशकर", "Lata Mangeshkar", "स्वर कोकिला, भारत रत्न 2001", "Nightingale of India; Bharat Ratna 2001"], ["एम. एस. सुब्बुलक्ष्मी", "M. S. Subbulakshmi", "पहली संगीतकार भारत रत्न", "First musician to receive Bharat Ratna"], ["पंडित रवि शंकर", "Pandit Ravi Shankar", "सितार, तीन ग्रैमी", "Sitar; three Grammys"], ["उस्ताद बिस्मिल्लाह खाँ", "Ustad Bismillah Khan", "शहनाई, भारत रत्न 2001", "Shehnai; Bharat Ratna 2001"], ["एम. एफ. हुसैन", "M. F. Husain", "चित्रकला, भारत के पिकासो", "Painting; Picasso of India"], ["रुक्मिणी देवी अरुंडेल", "Rukmini Devi Arundale", "भरतनाट्यम, कलाक्षेत्र संस्थापक", "Bharatanatyam; founder of Kalakshetra"], ["बिरजू महाराज", "Birju Maharaj", "कथक नृत्य", "Kathak dance"], ["सोनल मानसिंह", "Sonal Mansingh", "भरतनाट्यम व ओडिसी, पद्म विभूषण", "Bharatanatyam and Odissi; Padma Vibhushan"]]};
      function erAwardState() {
        if (!window.__erAward) window.__erAward = { tab: "field", quiz: null };
        return window.__erAward;
      }
      function erAwardBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erAwardBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erAwardQuizMake(tab) {
        var list = ER_AWARD[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erAwardQuizHtml() {
        var st = erAwardState(), qz = st.quiz;
        if (!qz) {
          var best = erAwardBest();
          return '<button type="button" data-award-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-award-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "nobel"
          ? erST("इनके नोबेल का सही तथ्य चुनो:", "Choose the correct Nobel fact:")
          : st.tab === "sport"
          ? erST("यह ट्रॉफी किस खेल से जुड़ी है?", "Which sport is this trophy linked to?")
          : st.tab === "art"
          ? erST("इनका सही तथ्य चुनो:", "Choose the correct fact:")
          : erST("यह पुरस्कार किस क्षेत्र के लिए है?", "This award is for which field?");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-award-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erAwardHtml() {
        var st = erAwardState();
        var tabs = ER_AWARD_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-award-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_AWARD[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-award-card" data-home-extra aria-label="' +
          erST("🏆 पुरस्कार केंद्र", "Awards & Honours Centre") + '">' +
          "<h2>" + erST("🏆 पुरस्कार केंद्र", "Awards & Honours Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में पुरस्कार-क्षेत्र, नोबेल विजेता, खेल ट्रॉफी और कला-सिनेमा सम्मान सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Award-field pairs, Nobel laureates, sports trophies and arts honours are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-award-quiz" style="margin-top:14px">' +
          erAwardQuizHtml() + "</div></section>";
      }
      function erAwardRefresh() {
        var card = document.getElementById("er-award-card");
        if (card) card.outerHTML = erAwardHtml();
      }
      function erAwardQuizStart() {
        var st = erAwardState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erAwardQuizMake(st.tab) };
        erAwardRefresh();
      }
      function erAwardQuizAnswer(val) {
        var st = erAwardState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erAwardBest()) {
            try {
              localStorage.setItem("erAwardBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erAwardQuizMake(st.tab);
        erAwardRefresh();
      }
      function erAwardQuizStop() {
        erAwardState().quiz = null;
        erAwardRefresh();
      }
      /* Lekhak-rachna kendra (14 Dec 2026): SSC / RRB
         general awareness mein rachna-lekhak, aatmakatha
         aur prasiddh paatra seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erAuthorBest mein). Kisi site se copy nahi.
         English mode mein angrezi, Hindi leak nahi. */
      var ER_AUTHOR_TABS = [["hindi", "हिंदी रचना व लेखक", "Hindi Works & Authors"], ["world", "विश्व रचना व लेखक", "World Works & Authors"], ["auto", "आत्मकथा व लेखक", "Autobiographies"], ["hero", "प्रसिद्ध पात्र", "Famous Characters"]];
      var ER_AUTHOR = {"hindi": [["गोदान", "Godan", "मुंशी प्रेमचंद", "Munshi Premchand"], ["रामचरितमानस", "Ramcharitmanas", "गोस्वामी तुलसीदास", "Goswami Tulsidas"], ["कामायनी", "Kamayani", "जयशंकर प्रसाद", "Jaishankar Prasad"], ["मैला आँचल", "Maila Anchal", "फणीश्वरनाथ रेणु", "Phanishwar Nath Renu"], ["राग दरबारी", "Raag Darbari", "श्रीलाल शुक्ल", "Shrilal Shukla"], ["तमस", "Tamas", "भीष्म साहनी", "Bhishm Sahni"], ["झाँसी की रानी", "Jhansi Ki Rani", "सुभद्रा कुमारी चौहान", "Subhadra Kumari Chauhan"], ["मधुशाला", "Madhushala", "हरिवंश राय बच्चन", "Harivansh Rai Bachchan"], ["साकेत", "Saket", "मैथिलीशरण गुप्त", "Maithilisharan Gupt"], ["कुरुक्षेत्र", "Kurukshetra", "रामधारी सिंह दिनकर", "Ramdhari Singh Dinkar"], ["गीतांजलि", "Gitanjali", "रवींद्रनाथ ठाकुर", "Rabindranath Tagore"], ["देवदास", "Devdas", "शरतचंद्र चट्टोपाध्याय", "Sarat Chandra Chattopadhyay"], ["चंद्रकांता", "Chandrakanta", "देवकीनंदन खत्री", "Devaki Nandan Khatri"], ["अंधेर नगरी", "Andher Nagari", "भारतेंदु हरिश्चंद्र", "Bharatendu Harishchandra"], ["सूरसागर", "Sursagar", "सूरदास", "Surdas"]], "world": [["हैमलेट", "Hamlet", "विलियम शेक्सपियर", "William Shakespeare"], ["वॉर एंड पीस", "War and Peace", "लियो टॉलस्टॉय", "Leo Tolstoy"], ["प्राइड एंड प्रेजुडिस", "Pride and Prejudice", "जेन ऑस्टेन", "Jane Austen"], ["ग्रेट एक्सपेक्टेशंस", "Great Expectations", "चार्ल्स डिकेंस", "Charles Dickens"], ["टॉम सॉयर के साहसिक कार्य", "The Adventures of Tom Sawyer", "मार्क ट्वेन", "Mark Twain"], ["एलिस इन वंडरलैंड", "Alice's Adventures in Wonderland", "लुईस कैरोल", "Lewis Carroll"], ["द ओडिसी", "The Odyssey", "होमर", "Homer"], ["डॉन क्विक्सोट", "Don Quixote", "मिगुएल दे सर्वांतेस", "Miguel de Cervantes"], ["क्राइम एंड पनिशमेंट", "Crime and Punishment", "फ़्योदोर दोस्तोएव्स्की", "Fyodor Dostoevsky"], ["वन हंड्रेड इयर्स ऑफ सॉलिट्यूड", "One Hundred Years of Solitude", "गैब्रियल गार्सिया मार्खेज़", "Gabriel Garcia Marquez"], ["द ओल्ड मैन एंड द सी", "The Old Man and the Sea", "अर्नेस्ट हेमिंग्वे", "Ernest Hemingway"], ["जेन आयर", "Jane Eyre", "शार्लेट ब्रोंटे", "Charlotte Bronte"], ["वुदरिंग हाइट्स", "Wuthering Heights", "एमिली ब्रोंटे", "Emily Bronte"], ["द ग्रेट गैत्सबी", "The Great Gatsby", "एफ. स्कॉट फ़िट्ज़गेराल्ड", "F. Scott Fitzgerald"], ["मोबी-डिक", "Moby-Dick", "हरमन मेलविल", "Herman Melville"]], "auto": [["सत्य के प्रयोग", "My Experiments with Truth", "महात्मा गांधी", "Mahatma Gandhi"], ["भारत एक खोज", "The Discovery of India", "जवाहरलाल नेहरू", "Jawaharlal Nehru"], ["विंग्स ऑफ फायर", "Wings of Fire", "ए. पी. जे. अब्दुल कलाम", "A. P. J. Abdul Kalam"], ["द स्टोरी ऑफ माय लाइफ", "The Story of My Life", "हेलेन केलर", "Helen Keller"], ["लॉन्ग वॉक टू फ्रीडम", "Long Walk to Freedom", "नेल्सन मंडेला", "Nelson Mandela"], ["आई एम मलाला", "I Am Malala", "मलाला यूसुफ़ज़ई", "Malala Yousafzai"], ["प्लेइंग इट माय वे", "Playing It My Way", "सचिन तेंदुलकर", "Sachin Tendulkar"], ["द टेस्ट ऑफ माय लाइफ", "The Test of My Life", "युवराज सिंह", "Yuvraj Singh"], ["अनब्रेकेबल", "Unbreakable", "मैरी कॉम", "Mary Kom"], ["ऐस अगेंस्ट ऑड्स", "Ace Against Odds", "सानिया मिर्ज़ा", "Sania Mirza"], ["माय कंट्री माय लाइफ", "My Country My Life", "लालकृष्ण आडवाणी", "L. K. Advani"], ["रोमांसिंग विद लाइफ", "Romancing with Life", "देव आनंद", "Dev Anand"], ["खुल्लम खुल्ला", "Khullam Khulla", "ऋषि कपूर", "Rishi Kapoor"], ["द डायरी ऑफ अ यंग गर्ल", "The Diary of a Young Girl", "ऐनी फ्रैंक", "Anne Frank"], ["वेटिंग फॉर अ वीज़ा", "Waiting for a Visa", "बी. आर. आंबेडकर", "B. R. Ambedkar"]], "hero": [["होरी", "Hori", "गोदान — मुंशी प्रेमचंद", "Godan — Munshi Premchand"], ["शर्लक होम्स", "Sherlock Holmes", "आर्थर कॉनन डॉयल", "Arthur Conan Doyle"], ["हैरी पॉटर", "Harry Potter", "जे. के. रोलिंग", "J. K. Rowling"], ["जेम्स बॉन्ड", "James Bond", "इयान फ्लेमिंग", "Ian Fleming"], ["एलिस", "Alice", "एलिस इन वंडरलैंड — लुईस कैरोल", "Alice in Wonderland — Lewis Carroll"], ["हकलबेरी फिन", "Huckleberry Finn", "मार्क ट्वेन", "Mark Twain"], ["रॉबिन्सन क्रूसो", "Robinson Crusoe", "डैनियल डेफो", "Daniel Defoe"], ["गुलिवर", "Gulliver", "जोनाथन स्विफ्ट", "Jonathan Swift"], ["ओलिवर ट्विस्ट", "Oliver Twist", "चार्ल्स डिकेंस", "Charles Dickens"], ["स्वामी", "Swami", "मालगुडी — आर. के. नारायण", "Malgudi — R. K. Narayan"], ["फेलुदा", "Feluda", "सत्यजीत रे", "Satyajit Ray"], ["ब्योमकेश बक्शी", "Byomkesh Bakshi", "शरदिंदु बंद्योपाध्याय", "Sharadindu Bandyopadhyay"], ["चाचा चौधरी", "Chacha Chaudhary", "प्राण कुमार शर्मा", "Pran Kumar Sharma"], ["मोगली", "Mowgli", "द जंगल बुक — रुडयार्ड किपलिंग", "The Jungle Book — Rudyard Kipling"], ["देवदास (पात्र)", "Devdas (character)", "शरतचंद्र चट्टोपाध्याय", "Sarat Chandra Chattopadhyay"]]};
      function erAuthorState() {
        if (!window.__erAuthor) window.__erAuthor = { tab: "hindi", quiz: null };
        return window.__erAuthor;
      }
      function erAuthorBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erAuthorBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erAuthorQuizMake(tab) {
        var list = ER_AUTHOR[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erAuthorQuizHtml() {
        var st = erAuthorState(), qz = st.quiz;
        if (!qz) {
          var best = erAuthorBest();
          return '<button type="button" data-author-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-author-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "world"
          ? erST("इस रचना के लेखक चुनो:", "Choose the author of this work:")
          : st.tab === "auto"
          ? erST("यह आत्मकथा किसकी है?", "Whose autobiography is this?")
          : st.tab === "hero"
          ? erST("यह पात्र किससे जुड़ा है?", "This character is linked to:")
          : erST("इस रचना के लेखक चुनो:", "Choose the author of this work:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-author-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erAuthorHtml() {
        var st = erAuthorState();
        var tabs = ER_AUTHOR_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-author-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_AUTHOR[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-author-card" data-home-extra aria-label="' +
          erST("✍️ लेखक–रचना केंद्र", "Authors & Works Centre") + '">' +
          "<h2>" + erST("✍️ लेखक–रचना केंद्र", "Authors & Works Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में रचना-लेखक, आत्मकथा और प्रसिद्ध पात्र सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Work-author pairs, autobiographies and famous characters are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-author-quiz" style="margin-top:14px">' +
          erAuthorQuizHtml() + "</div></section>";
      }
      function erAuthorRefresh() {
        var card = document.getElementById("er-author-card");
        if (card) card.outerHTML = erAuthorHtml();
      }
      function erAuthorQuizStart() {
        var st = erAuthorState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erAuthorQuizMake(st.tab) };
        erAuthorRefresh();
      }
      function erAuthorQuizAnswer(val) {
        var st = erAuthorState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erAuthorBest()) {
            try {
              localStorage.setItem("erAuthorBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erAuthorQuizMake(st.tab);
        erAuthorRefresh();
      }
      function erAuthorQuizStop() {
        erAuthorState().quiz = null;
        erAuthorRefresh();
      }
      /* Parivahan kendra (14 Dec 2026): SSC / RRB general
         awareness mein rail zone-mukhyalaya, rajmaarg-pul,
         bandargah aur hawai adda seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erTransportBest mein). Kisi site se copy nahi.
         Badalte record jaan-boojhkar seemit rakhe.
         English mode mein angrezi, Hindi leak nahi. */
      var ER_TRANSPORT_TABS = [["rail", "रेल ज़ोन व मुख्यालय", "Railway Zones & Headquarters"], ["road", "सड़क, पुल व सुरंग", "Roads, Bridges & Tunnels"], ["port", "बंदरगाह", "Ports"], ["air", "हवाई अड्डे", "Airports"]];
      var ER_TRANSPORT = {"rail": [["उत्तर रेलवे", "Northern Railway", "नई दिल्ली", "New Delhi"], ["पश्चिम रेलवे", "Western Railway", "मुंबई (चर्चगेट)", "Mumbai (Churchgate)"], ["पूर्व रेलवे", "Eastern Railway", "कोलकाता", "Kolkata"], ["दक्षिण रेलवे", "Southern Railway", "चेन्नई", "Chennai"], ["मध्य रेलवे", "Central Railway", "मुंबई (सीएसएमटी)", "Mumbai (CSMT)"], ["पूर्व मध्य रेलवे", "East Central Railway", "हाजीपुर", "Hajipur"], ["पूर्व तट रेलवे", "East Coast Railway", "भुवनेश्वर", "Bhubaneswar"], ["उत्तर मध्य रेलवे", "North Central Railway", "प्रयागराज", "Prayagraj"], ["पूर्वोत्तर रेलवे", "North Eastern Railway", "गोरखपुर", "Gorakhpur"], ["पूर्वोत्तर सीमा रेलवे", "Northeast Frontier Railway", "मालीगाँव (गुवाहाटी)", "Maligaon (Guwahati)"], ["उत्तर पश्चिम रेलवे", "North Western Railway", "जयपुर", "Jaipur"], ["दक्षिण मध्य रेलवे", "South Central Railway", "सिकंदराबाद", "Secunderabad"], ["दक्षिण पश्चिम रेलवे", "South Western Railway", "हुब्बल्ली", "Hubballi"], ["पश्चिम मध्य रेलवे", "West Central Railway", "जबलपुर", "Jabalpur"], ["दक्षिण तट रेलवे", "South Coast Railway", "विशाखापत्तनम", "Visakhapatnam"]], "road": [["NH-44", "NH-44", "श्रीनगर से कन्याकुमारी — सबसे लंबा राष्ट्रीय राजमार्ग", "Srinagar to Kanyakumari — longest National Highway"], ["NH-27", "NH-27", "पोरबंदर से सिलचर", "Porbandar to Silchar"], ["NH-48", "NH-48", "दिल्ली से चेन्नई", "Delhi to Chennai"], ["स्वर्णिम चतुर्भुज", "Golden Quadrilateral", "दिल्ली–मुंबई–चेन्नई–कोलकाता", "Delhi–Mumbai–Chennai–Kolkata"], ["अटल सुरंग", "Atal Tunnel", "रोहतांग दर्रा, हिमाचल प्रदेश", "Rohtang Pass, Himachal Pradesh"], ["भूपेन हजारिका सेतु", "Bhupen Hazarika Setu", "लोहित नदी, असम — सबसे लंबा नदी पुल", "Lohit river, Assam — longest river bridge"], ["अटल सेतु", "Atal Setu", "मुंबई ट्रांस हार्बर — सबसे लंबा समुद्री पुल", "Mumbai Trans Harbour — longest sea bridge"], ["उमलिंग ला", "Umling La", "लद्दाख — सबसे ऊँची मोटर योग्य सड़क", "Ladakh — highest motorable road"], ["बोगीबील पुल", "Bogibeel Bridge", "ब्रह्मपुत्र नदी, असम — रेल-सड़क पुल", "Brahmaputra river, Assam — rail-cum-road bridge"], ["चिनाब पुल", "Chenab Bridge", "जम्मू-कश्मीर — सबसे ऊँचा रेल पुल", "Jammu & Kashmir — highest railway bridge"], ["बांद्रा-वर्ली सी लिंक", "Bandra-Worli Sea Link", "मुंबई, महाराष्ट्र", "Mumbai, Maharashtra"], ["यमुना एक्सप्रेसवे", "Yamuna Expressway", "ग्रेटर नोएडा से आगरा", "Greater Noida to Agra"], ["मुंबई-पुणे एक्सप्रेसवे", "Mumbai-Pune Expressway", "महाराष्ट्र का पहला एक्सप्रेसवे", "First expressway of Maharashtra"], ["पूर्वांचल एक्सप्रेसवे", "Purvanchal Expressway", "लखनऊ से गाज़ीपुर", "Lucknow to Ghazipur"], ["विवेक एक्सप्रेस", "Vivek Express", "डिब्रूगढ़ से कन्याकुमारी — सबसे लंबा रेल मार्ग", "Dibrugarh to Kanyakumari — longest train route"]], "port": [["दीनदयाल बंदरगाह (कांडला)", "Deendayal Port (Kandla)", "गुजरात — ज्वारीय बंदरगाह", "Gujarat — tidal port"], ["जवाहरलाल नेहरू बंदरगाह", "Jawaharlal Nehru Port", "महाराष्ट्र — सबसे बड़ा कंटेनर बंदरगाह", "Maharashtra — largest container port"], ["मुंबई बंदरगाह", "Mumbai Port", "महाराष्ट्र — प्राकृतिक बंदरगाह", "Maharashtra — natural harbour"], ["मोरमुगाओ बंदरगाह", "Mormugao Port", "गोवा — लौह अयस्क निर्यात", "Goa — iron ore export"], ["न्यू मैंगलोर बंदरगाह", "New Mangalore Port", "कर्नाटक", "Karnataka"], ["कोचीन बंदरगाह", "Cochin Port", "केरल — प्राकृतिक बंदरगाह", "Kerala — natural harbour"], ["चेन्नई बंदरगाह", "Chennai Port", "तमिलनाडु — सबसे पुराना कृत्रिम बंदरगाह", "Tamil Nadu — oldest artificial port"], ["कामराजार बंदरगाह (एन्नोर)", "Kamarajar Port (Ennore)", "तमिलनाडु — पहला कॉर्पोरेट बंदरगाह", "Tamil Nadu — first corporate port"], ["वी. ओ. चिदंबरनार बंदरगाह", "V. O. Chidambaranar Port", "तूतीकोरिन, तमिलनाडु", "Tuticorin, Tamil Nadu"], ["विशाखापत्तनम बंदरगाह", "Visakhapatnam Port", "आंध्र प्रदेश — सबसे गहरा स्थलरुद्ध बंदरगाह", "Andhra Pradesh — deepest landlocked port"], ["पारादीप बंदरगाह", "Paradip Port", "ओडिशा", "Odisha"], ["कोलकाता बंदरगाह", "Kolkata Port", "पश्चिम बंगाल — नदी बंदरगाह", "West Bengal — riverine port"], ["हल्दिया बंदरगाह", "Haldia Port", "पश्चिम बंगाल — हुगली नदी", "West Bengal — Hooghly river"], ["मुंद्रा बंदरगाह", "Mundra Port", "गुजरात — सबसे बड़ा निजी बंदरगाह", "Gujarat — largest private port"], ["पोर्ट ब्लेयर बंदरगाह", "Port Blair Port", "अंडमान और निकोबार द्वीप समूह", "Andaman and Nicobar Islands"]], "air": [["इंदिरा गांधी अंतरराष्ट्रीय हवाई अड्डा", "Indira Gandhi International Airport", "दिल्ली — सबसे व्यस्त हवाई अड्डा", "Delhi — busiest airport"], ["छत्रपति शिवाजी महाराज हवाई अड्डा", "Chhatrapati Shivaji Maharaj Airport", "मुंबई", "Mumbai"], ["केम्पेगौड़ा अंतरराष्ट्रीय हवाई अड्डा", "Kempegowda International Airport", "बेंगलुरु", "Bengaluru"], ["राजीव गांधी अंतरराष्ट्रीय हवाई अड्डा", "Rajiv Gandhi International Airport", "हैदराबाद", "Hyderabad"], ["चेन्नई अंतरराष्ट्रीय हवाई अड्डा", "Chennai International Airport", "चेन्नई", "Chennai"], ["नेताजी सुभाष चंद्र बोस हवाई अड्डा", "Netaji Subhas Chandra Bose Airport", "कोलकाता", "Kolkata"], ["सरदार वल्लभभाई पटेल हवाई अड्डा", "Sardar Vallabhbhai Patel Airport", "अहमदाबाद", "Ahmedabad"], ["कोचीन अंतरराष्ट्रीय हवाई अड्डा", "Cochin International Airport", "कोच्चि — पूर्ण सौर ऊर्जा वाला पहला हवाई अड्डा", "Kochi — first fully solar-powered airport"], ["मनोहर अंतरराष्ट्रीय हवाई अड्डा", "Manohar International Airport", "गोवा (मोपा)", "Goa (Mopa)"], ["पुणे हवाई अड्डा", "Pune Airport", "पुणे", "Pune"], ["जयपुर अंतरराष्ट्रीय हवाई अड्डा", "Jaipur International Airport", "जयपुर", "Jaipur"], ["चौधरी चरण सिंह हवाई अड्डा", "Chaudhary Charan Singh Airport", "लखनऊ", "Lucknow"], ["लोकप्रिय गोपीनाथ बोरदोलोई हवाई अड्डा", "Lokpriya Gopinath Bordoloi Airport", "गुवाहाटी", "Guwahati"], ["कुशोक बकुला रिम्पोचे हवाई अड्डा", "Kushok Bakula Rimpochee Airport", "लेह — सबसे ऊँचा हवाई अड्डा", "Leh — highest airport"], ["तिरुवनंतपुरम अंतरराष्ट्रीय हवाई अड्डा", "Thiruvananthapuram International Airport", "तिरुवनंतपुरम", "Thiruvananthapuram"]]};
      function erTransportState() {
        if (!window.__erTransport) window.__erTransport = { tab: "rail", quiz: null };
        return window.__erTransport;
      }
      function erTransportBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erTransportBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erTransportQuizMake(tab) {
        var list = ER_TRANSPORT[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erTransportQuizHtml() {
        var st = erTransportState(), qz = st.quiz;
        if (!qz) {
          var best = erTransportBest();
          return '<button type="button" data-transport-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-transport-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "road"
          ? erST("इसका सही मार्ग या तथ्य चुनो:", "Choose the correct route or fact:")
          : st.tab === "port"
          ? erST("यह बंदरगाह कहाँ है या इसका तथ्य चुनो:", "Where is this port, or choose its fact:")
          : st.tab === "air"
          ? erST("यह हवाई अड्डा किस शहर में है?", "This airport is in which city?")
          : erST("इस रेल ज़ोन का मुख्यालय चुनो:", "Choose the headquarters of this railway zone:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-transport-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erTransportHtml() {
        var st = erTransportState();
        var tabs = ER_TRANSPORT_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-transport-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_TRANSPORT[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-transport-card" data-home-extra aria-label="' +
          erST("🚆 परिवहन केंद्र", "Transport Centre") + '">' +
          "<h2>" + erST("🚆 परिवहन केंद्र", "Transport Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में रेल ज़ोन-मुख्यालय, राजमार्ग-पुल, बंदरगाह और हवाई अड्डे सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Railway zone headquarters, highways and bridges, ports and airports are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-transport-quiz" style="margin-top:14px">' +
          erTransportQuizHtml() + "</div></section>";
      }
      function erTransportRefresh() {
        var card = document.getElementById("er-transport-card");
        if (card) card.outerHTML = erTransportHtml();
      }
      function erTransportQuizStart() {
        var st = erTransportState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erTransportQuizMake(st.tab) };
        erTransportRefresh();
      }
      function erTransportQuizAnswer(val) {
        var st = erTransportState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erTransportBest()) {
            try {
              localStorage.setItem("erTransportBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erTransportQuizMake(st.tab);
        erTransportRefresh();
      }
      function erTransportQuizStop() {
        erTransportState().quiz = null;
        erTransportRefresh();
      }
      /* Urja kendra (14 Dec 2026): SSC / RRB general awareness
         mein parmanu sanyantra, tap vidyut kendra, saur park
         aur urja sansthan-yojana seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erEnergyBest mein). Kisi site se copy nahi.
         Badalte record jaan-boojhkar seemit rakhe.
         English mode mein angrezi, Hindi leak nahi. */
      var ER_ENERGY_TABS = [["atomic", "परमाणु ऊर्जा", "Atomic Energy"], ["thermal", "ताप विद्युत", "Thermal Power"], ["solar", "सौर ऊर्जा", "Solar Energy"], ["org", "संस्थान व योजना", "Institutions & Schemes"]];
      var ER_ENERGY = {"atomic": [["तारापुर परमाणु संयंत्र", "Tarapur Atomic Power Station", "महाराष्ट्र — भारत का पहला परमाणु विद्युत संयंत्र (1969)", "Maharashtra — India's first nuclear power plant (1969)"], ["रावतभाटा परमाणु संयंत्र", "Rawatbhata Atomic Power Station", "राजस्थान — राणा प्रताप सागर के पास", "Rajasthan — near Rana Pratap Sagar"], ["कलपक्कम परमाणु संयंत्र", "Kalpakkam Atomic Power Station", "तमिलनाडु — मद्रास परमाणु विद्युत केंद्र", "Tamil Nadu — Madras Atomic Power Station"], ["नरोरा परमाणु संयंत्र", "Narora Atomic Power Station", "उत्तर प्रदेश — गंगा तट पर", "Uttar Pradesh — on the banks of the Ganga"], ["काकरापार परमाणु संयंत्र", "Kakrapara Atomic Power Station", "गुजरात — तापी नदी के पास", "Gujarat — near the Tapi river"], ["कैगा परमाणु संयंत्र", "Kaiga Atomic Power Station", "कर्नाटक — काली नदी के पास", "Karnataka — near the Kali river"], ["कुडनकुलम परमाणु संयंत्र", "Kudankulam Nuclear Power Plant", "तमिलनाडु — भारत का सबसे बड़ा परमाणु संयंत्र", "Tamil Nadu — India's largest nuclear power plant"], ["पोखरण", "Pokhran", "राजस्थान — पहला परमाणु परीक्षण (1974)", "Rajasthan — first nuclear test (1974)"], ["अप्सरा रिएक्टर", "Apsara Reactor", "ट्रॉम्बे, मुंबई — भारत का पहला शोध रिएक्टर", "Trombay, Mumbai — India's first research reactor"], ["भाभा परमाणु अनुसंधान केंद्र (BARC)", "Bhabha Atomic Research Centre (BARC)", "मुंबई — परमाणु अनुसंधान का मुख्य केंद्र", "Mumbai — main centre for atomic research"], ["भारतीय नाभिकीय विद्युत निगम (NPCIL)", "Nuclear Power Corporation of India (NPCIL)", "मुंबई — परमाणु संयंत्र चलाने वाली कंपनी", "Mumbai — company that operates nuclear plants"], ["इंदिरा गांधी परमाणु अनुसंधान केंद्र (IGCAR)", "Indira Gandhi Centre for Atomic Research (IGCAR)", "कलपक्कम — फास्ट ब्रीडर रिएक्टर शोध", "Kalpakkam — fast breeder reactor research"], ["राजा रमन्ना प्रगत प्रौद्योगिकी केंद्र (RRCAT)", "Raja Ramanna Centre for Advanced Technology (RRCAT)", "इंदौर, मध्य प्रदेश", "Indore, Madhya Pradesh"], ["परिवर्ती ऊर्जा साइक्लोट्रॉन केंद्र (VECC)", "Variable Energy Cyclotron Centre (VECC)", "कोलकाता, पश्चिम बंगाल", "Kolkata, West Bengal"], ["परमाणु ऊर्जा नियामक बोर्ड (AERB)", "Atomic Energy Regulatory Board (AERB)", "मुंबई — परमाणु सुरक्षा नियामक", "Mumbai — nuclear safety regulator"]], "thermal": [["विंध्याचल ताप विद्युत केंद्र", "Vindhyachal Thermal Power Station", "मध्य प्रदेश — भारत का सबसे बड़ा ताप विद्युत केंद्र", "Madhya Pradesh — India's largest thermal power station"], ["मुंद्रा ताप विद्युत केंद्र", "Mundra Thermal Power Station", "गुजरात — कच्छ तट पर", "Gujarat — on the Kutch coast"], ["तालचेर ताप विद्युत केंद्र", "Talcher Thermal Power Station", "ओडिशा — अंगुल ज़िले में", "Odisha — in Angul district"], ["कोरबा ताप विद्युत केंद्र", "Korba Thermal Power Station", "छत्तीसगढ़ — हसदेव नदी के पास", "Chhattisgarh — near the Hasdeo river"], ["सीपत ताप विद्युत केंद्र", "Sipat Thermal Power Station", "छत्तीसगढ़ — बिलासपुर के पास", "Chhattisgarh — near Bilaspur"], ["बाढ़ ताप विद्युत केंद्र", "Barh Thermal Power Station", "बिहार — पटना ज़िले में", "Bihar — in Patna district"], ["कहलगाँव ताप विद्युत केंद्र", "Kahalgaon Thermal Power Station", "बिहार — भागलपुर के पास", "Bihar — near Bhagalpur"], ["फरक्का ताप विद्युत केंद्र", "Farakka Thermal Power Station", "पश्चिम बंगाल — गंगा के पास", "West Bengal — near the Ganga"], ["रामागुंडम ताप विद्युत केंद्र", "Ramagundam Thermal Power Station", "तेलंगाना — गोदावरी के पास", "Telangana — near the Godavari"], ["सिंगरौली ताप विद्युत केंद्र", "Singrauli Thermal Power Station", "उत्तर प्रदेश — सोनभद्र क्षेत्र", "Uttar Pradesh — Sonbhadra region"], ["रिहंद ताप विद्युत केंद्र", "Rihand Thermal Power Station", "उत्तर प्रदेश — रिहंद जलाशय के पास", "Uttar Pradesh — near Rihand reservoir"], ["नेवेली ताप विद्युत केंद्र", "Neyveli Thermal Power Station", "तमिलनाडु — लिग्नाइट आधारित", "Tamil Nadu — lignite based"], ["एन्नोर ताप विद्युत केंद्र", "Ennore Thermal Power Station", "तमिलनाडु — चेन्नई के पास", "Tamil Nadu — near Chennai"], ["बोकारो ताप विद्युत केंद्र", "Bokaro Thermal Power Station", "झारखंड — दामोदर घाटी क्षेत्र", "Jharkhand — Damodar valley region"], ["दुर्गापुर ताप विद्युत केंद्र", "Durgapur Thermal Power Station", "पश्चिम बंगाल — दामोदर नदी के पास", "West Bengal — near the Damodar river"]], "solar": [["भड़ला सौर पार्क", "Bhadla Solar Park", "राजस्थान — भारत का सबसे बड़ा सौर पार्क", "Rajasthan — India's largest solar park"], ["पावागड़ा सौर पार्क", "Pavagada Solar Park", "कर्नाटक — तुमकुर ज़िले में", "Karnataka — in Tumakuru district"], ["कुरनूल सौर पार्क", "Kurnool Solar Park", "आंध्र प्रदेश — अल्ट्रा मेगा सौर पार्क", "Andhra Pradesh — ultra mega solar park"], ["रीवा सौर परियोजना", "Rewa Solar Project", "मध्य प्रदेश — प्रसिद्ध सौर परियोजना", "Madhya Pradesh — well-known solar project"], ["चारणका सौर पार्क", "Charanka Solar Park", "गुजरात — पाटन ज़िले में", "Gujarat — in Patan district"], ["कामुथी सौर परियोजना", "Kamuthi Solar Project", "तमिलनाडु — रामनाथपुरम ज़िले में", "Tamil Nadu — in Ramanathapuram district"], ["मोढेरा", "Modhera", "गुजरात — भारत का पहला सौर ग्राम", "Gujarat — India's first solar village"], ["कोचीन हवाई अड्डा", "Cochin Airport", "केरल — पूर्ण सौर ऊर्जा वाला पहला हवाई अड्डा", "Kerala — first fully solar-powered airport"], ["भारतीय सौर ऊर्जा निगम (SECI)", "Solar Energy Corporation of India (SECI)", "नई दिल्ली — सौर परियोजनाओं की कंपनी", "New Delhi — company for solar projects"], ["पीएम सूर्य घर योजना", "PM Surya Ghar Scheme", "घरों की छत पर सौर पैनल की योजना", "Scheme for rooftop solar panels on homes"], ["पीएम-कुसुम योजना", "PM-KUSUM Scheme", "किसानों के लिए सौर पंप की योजना", "Scheme for solar pumps for farmers"], ["अंतरराष्ट्रीय सौर गठबंधन (ISA)", "International Solar Alliance (ISA)", "गुरुग्राम, हरियाणा — मुख्यालय", "Gurugram, Haryana — headquarters"], ["राष्ट्रीय सौर मिशन", "National Solar Mission", "जवाहरलाल नेहरू राष्ट्रीय सौर मिशन (2010)", "Jawaharlal Nehru National Solar Mission (2010)"], ["कडप्पा सौर पार्क", "Kadapa Solar Park", "आंध्र प्रदेश — गालीवीडु क्षेत्र", "Andhra Pradesh — Galiveedu region"], ["मंदसौर सौर पार्क", "Mandsaur Solar Park", "मध्य प्रदेश — मंदसौर ज़िले में", "Madhya Pradesh — in Mandsaur district"]], "org": [["एनटीपीसी (NTPC)", "NTPC", "नई दिल्ली — ताप विद्युत की सबसे बड़ी कंपनी", "New Delhi — largest thermal power company"], ["एनएचपीसी (NHPC)", "NHPC", "फरीदाबाद, हरियाणा — जल विद्युत कंपनी", "Faridabad, Haryana — hydropower company"], ["एसजेवीएन (SJVN)", "SJVN", "शिमला, हिमाचल प्रदेश — जल विद्युत कंपनी", "Shimla, Himachal Pradesh — hydropower company"], ["पावर ग्रिड कॉर्पोरेशन (PGCIL)", "Power Grid Corporation (PGCIL)", "गुरुग्राम, हरियाणा — विद्युत पारेषण कंपनी", "Gurugram, Haryana — power transmission company"], ["इरेडा (IREDA)", "IREDA", "नई दिल्ली — नवीकरणीय ऊर्जा वित्त कंपनी", "New Delhi — renewable energy finance company"], ["नवीन व नवीकरणीय ऊर्जा मंत्रालय (MNRE)", "Ministry of New and Renewable Energy (MNRE)", "नई दिल्ली — सौर-पवन ऊर्जा का मंत्रालय", "New Delhi — ministry for solar and wind energy"], ["केंद्रीय विद्युत प्राधिकरण (CEA)", "Central Electricity Authority (CEA)", "नई दिल्ली — विद्युत क्षेत्र का प्राधिकरण", "New Delhi — authority for the power sector"], ["ग्रिड-इंडिया", "Grid-India", "नई दिल्ली — राष्ट्रीय भार प्रेषण केंद्र", "New Delhi — national load dispatch centre"], ["ओएनजीसी (ONGC)", "ONGC", "नई दिल्ली — तेल व गैस खोज कंपनी", "New Delhi — oil and gas exploration company"], ["कोल इंडिया", "Coal India", "कोलकाता — कोयला उत्पादन की सबसे बड़ी कंपनी", "Kolkata — largest coal producing company"], ["गेल (GAIL)", "GAIL", "नई दिल्ली — प्राकृतिक गैस कंपनी", "New Delhi — natural gas company"], ["इंडियन ऑयल (IOCL)", "Indian Oil (IOCL)", "नई दिल्ली — पेट्रोलियम कंपनी", "New Delhi — petroleum company"], ["हिंदुस्तान पेट्रोलियम (HPCL)", "Hindustan Petroleum (HPCL)", "मुंबई — पेट्रोलियम कंपनी", "Mumbai — petroleum company"], ["भारत पेट्रोलियम (BPCL)", "Bharat Petroleum (BPCL)", "मुंबई — पेट्रोलियम व गैस कंपनी", "Mumbai — petroleum and gas company"], ["प्रधानमंत्री उज्ज्वला योजना", "Pradhan Mantri Ujjwala Yojana", "गरीब परिवारों को LPG कनेक्शन की योजना", "Scheme for LPG connections to poor families"]]};
      function erEnergyState() {
        if (!window.__erEnergy) window.__erEnergy = { tab: "atomic", quiz: null };
        return window.__erEnergy;
      }
      function erEnergyBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erEnergyBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erEnergyQuizMake(tab) {
        var list = ER_ENERGY[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erEnergyQuizHtml() {
        var st = erEnergyState(), qz = st.quiz;
        if (!qz) {
          var best = erEnergyBest();
          return '<button type="button" data-energy-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-energy-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "thermal"
          ? erST("यह ताप विद्युत केंद्र कहाँ है या इसका तथ्य चुनो:", "Where is this thermal power station, or choose its fact:")
          : st.tab === "solar"
          ? erST("इसका सही स्थान या तथ्य चुनो:", "Choose the correct place or fact:")
          : st.tab === "org"
          ? erST("इस संस्थान या योजना का सही तथ्य चुनो:", "Choose the correct fact about this institution or scheme:")
          : erST("इसका सही स्थान या तथ्य चुनो:", "Choose the correct place or fact:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-energy-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erEnergyHtml() {
        var st = erEnergyState();
        var tabs = ER_ENERGY_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-energy-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_ENERGY[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-energy-card" data-home-extra aria-label="' +
          erST("⚡ ऊर्जा केंद्र", "Energy Centre") + '">' +
          "<h2>" + erST("⚡ ऊर्जा केंद्र", "Energy Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में परमाणु संयंत्र, ताप विद्युत केंद्र, सौर पार्क और ऊर्जा संस्थान सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Atomic plants, thermal power stations, solar parks and energy institutions are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-energy-quiz" style="margin-top:14px">' +
          erEnergyQuizHtml() + "</div></section>";
      }
      function erEnergyRefresh() {
        var card = document.getElementById("er-energy-card");
        if (card) card.outerHTML = erEnergyHtml();
      }
      function erEnergyQuizStart() {
        var st = erEnergyState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erEnergyQuizMake(st.tab) };
        erEnergyRefresh();
      }
      function erEnergyQuizAnswer(val) {
        var st = erEnergyState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erEnergyBest()) {
            try {
              localStorage.setItem("erEnergyBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erEnergyQuizMake(st.tab);
        erEnergyRefresh();
      }
      function erEnergyQuizStop() {
        erEnergyState().quiz = null;
        erEnergyRefresh();
      }
      /* Krishi kendra (14 Dec 2026): SSC / RRB general awareness
         mein krishi kranti, fasal-rajya, ICAR sansthan aur
         kisan yojana seedhe poochhe jate hain (research:
         kai sources) — 60 maanak tathya 4 samoohon mein +
         chhipaakar abhyaas (streak, best erAgriBest mein).
         Kisi site se copy nahi. Badalte record seemit.
         English mode mein angrezi, Hindi leak nahi. */
      var ER_AGRI_TABS = [["kranti", "कृषि क्रांतियाँ", "Agriculture Revolutions"], ["fasal", "फसल व राज्य", "Crops & States"], ["sansthan", "अनुसंधान संस्थान", "Research Institutes"], ["yojana", "किसान योजनाएँ", "Farmer Schemes"]];
      var ER_AGRI = {"kranti": [["हरित क्रांति", "Green Revolution", "खाद्यान्न (धान-गेहूँ) — एम. एस. स्वामीनाथन", "Food grains (rice-wheat) — M. S. Swaminathan"], ["श्वेत क्रांति", "White Revolution", "दुग्ध उत्पादन — वर्गीस कुरियन, Operation Flood", "Milk production — Verghese Kurien, Operation Flood"], ["पीली क्रांति", "Yellow Revolution", "तिलहन उत्पादन — सरसों, मूंगफली, सोयाबीन", "Oilseed production — mustard, groundnut, soybean"], ["नीली क्रांति", "Blue Revolution", "मत्स्य उत्पादन — मछली पालन", "Fish production — fisheries and aquaculture"], ["लाल क्रांति", "Red Revolution", "टमाटर व मांस उत्पादन", "Tomato and meat production"], ["गुलाबी क्रांति", "Pink Revolution", "झींगा व प्याज उत्पादन", "Prawn and onion production"], ["सुनहरी क्रांति", "Golden Revolution", "बागवानी व शहद उत्पादन", "Horticulture and honey production"], ["रजत क्रांति", "Silver Revolution", "अंडा व मुर्गी पालन", "Egg and poultry production"], ["गोल क्रांति", "Round Revolution", "आलू उत्पादन", "Potato production"], ["भूरी क्रांति", "Brown Revolution", "चमड़ा व कोको उत्पादन", "Leather and cocoa production"], ["धूसर क्रांति", "Grey Revolution", "उर्वरक उत्पादन", "Fertiliser production"], ["काली क्रांति", "Black Revolution", "पेट्रोलियम उत्पादन", "Petroleum production"], ["सदाबहार क्रांति", "Evergreen Revolution", "कृषि का समग्र विकास", "Overall development of agriculture"], ["सुनहरा रेशा क्रांति", "Golden Fibre Revolution", "जूट उत्पादन", "Jute production"], ["रजत रेशा क्रांति", "Silver Fibre Revolution", "कपास उत्पादन", "Cotton production"]], "fasal": [["चावल", "Rice", "पश्चिम बंगाल — सबसे बड़ा चावल उत्पादक राज्य", "West Bengal — largest rice producing state"], ["गेहूँ", "Wheat", "उत्तर प्रदेश — सबसे बड़ा गेहूँ उत्पादक राज्य", "Uttar Pradesh — largest wheat producing state"], ["गन्ना", "Sugarcane", "उत्तर प्रदेश — सबसे बड़ा गन्ना उत्पादक राज्य", "Uttar Pradesh — largest sugarcane producing state"], ["कपास", "Cotton", "महाराष्ट्र — कपास का प्रमुख उत्पादक राज्य", "Maharashtra — major cotton producing state"], ["जूट", "Jute", "पश्चिम बंगाल — जूट का प्रमुख उत्पादक राज्य", "West Bengal — major jute producing state"], ["चाय", "Tea", "असम — सबसे बड़ा चाय उत्पादक राज्य", "Assam — largest tea producing state"], ["कॉफ़ी", "Coffee", "कर्नाटक — सबसे बड़ा कॉफ़ी उत्पादक राज्य", "Karnataka — largest coffee producing state"], ["मूंगफली", "Groundnut", "गुजरात — सबसे बड़ा मूंगफली उत्पादक राज्य", "Gujarat — largest groundnut producing state"], ["सोयाबीन", "Soybean", "मध्य प्रदेश — सोयाबीन राज्य कहलाता है", "Madhya Pradesh — called the soybean state"], ["सरसों", "Mustard", "राजस्थान — सबसे बड़ा सरसों उत्पादक राज्य", "Rajasthan — largest mustard producing state"], ["केला", "Banana", "आंध्र प्रदेश — सबसे बड़ा केला उत्पादक राज्य", "Andhra Pradesh — largest banana producing state"], ["आम", "Mango", "उत्तर प्रदेश — आम का प्रमुख उत्पादक राज्य", "Uttar Pradesh — major mango producing state"], ["नारियल", "Coconut", "केरल — नारियल का प्रमुख उत्पादक राज्य", "Kerala — major coconut producing state"], ["काली मिर्च", "Black Pepper", "केरल — काली मिर्च का प्रमुख उत्पादक राज्य", "Kerala — major black pepper producing state"], ["बाजरा", "Bajra (Pearl Millet)", "राजस्थान — सबसे बड़ा बाजरा उत्पादक राज्य", "Rajasthan — largest bajra producing state"]], "sansthan": [["भारतीय कृषि अनुसंधान संस्थान (IARI)", "Indian Agricultural Research Institute (IARI)", "नई दिल्ली (पूसा) — कृषि अनुसंधान का मुख्य संस्थान", "New Delhi (Pusa) — main institute for agricultural research"], ["राष्ट्रीय डेयरी अनुसंधान संस्थान (NDRI)", "National Dairy Research Institute (NDRI)", "करनाल, हरियाणा — डेयरी अनुसंधान", "Karnal, Haryana — dairy research"], ["भारतीय पशु चिकित्सा अनुसंधान संस्थान (IVRI)", "Indian Veterinary Research Institute (IVRI)", "इज़्ज़तनगर, बरेली — पशु चिकित्सा अनुसंधान", "Izatnagar, Bareilly — veterinary research"], ["केंद्रीय आलू अनुसंधान संस्थान (CPRI)", "Central Potato Research Institute (CPRI)", "शिमला, हिमाचल प्रदेश — आलू अनुसंधान", "Shimla, Himachal Pradesh — potato research"], ["राष्ट्रीय चावल अनुसंधान संस्थान (NRRI)", "National Rice Research Institute (NRRI)", "कटक, ओडिशा — चावल अनुसंधान", "Cuttack, Odisha — rice research"], ["भारतीय गन्ना अनुसंधान संस्थान (IISR)", "Indian Institute of Sugarcane Research (IISR)", "लखनऊ, उत्तर प्रदेश — गन्ना अनुसंधान", "Lucknow, Uttar Pradesh — sugarcane research"], ["केंद्रीय कपास अनुसंधान संस्थान (CICR)", "Central Institute for Cotton Research (CICR)", "नागपुर, महाराष्ट्र — कपास अनुसंधान", "Nagpur, Maharashtra — cotton research"], ["केंद्रीय जूट अनुसंधान संस्थान (CRIJAF)", "Central Research Institute for Jute and Allied Fibres (CRIJAF)", "बैरकपुर, पश्चिम बंगाल — जूट अनुसंधान", "Barrackpore, West Bengal — jute research"], ["केंद्रीय बागान फसल अनुसंधान संस्थान (CPCRI)", "Central Plantation Crops Research Institute (CPCRI)", "कासरगोड, केरल — नारियल व बागान फसल", "Kasaragod, Kerala — coconut and plantation crops"], ["भारतीय बागवानी अनुसंधान संस्थान (IIHR)", "Indian Institute of Horticultural Research (IIHR)", "बेंगलुरु, कर्नाटक — बागवानी अनुसंधान", "Bengaluru, Karnataka — horticulture research"], ["भारतीय सब्जी अनुसंधान संस्थान (IIVR)", "Indian Institute of Vegetable Research (IIVR)", "वाराणसी, उत्तर प्रदेश — सब्जी अनुसंधान", "Varanasi, Uttar Pradesh — vegetable research"], ["केंद्रीय शुष्क क्षेत्र अनुसंधान संस्थान (CAZRI)", "Central Arid Zone Research Institute (CAZRI)", "जोधपुर, राजस्थान — शुष्क क्षेत्र अनुसंधान", "Jodhpur, Rajasthan — arid zone research"], ["केंद्रीय मत्स्य शिक्षा संस्थान (CIFE)", "Central Institute of Fisheries Education (CIFE)", "मुंबई, महाराष्ट्र — मत्स्य शिक्षा", "Mumbai, Maharashtra — fisheries education"], ["भारतीय मोटा अनाज अनुसंधान संस्थान (IIMR)", "Indian Institute of Millets Research (IIMR)", "हैदराबाद, तेलंगाना — मिलेट अनुसंधान", "Hyderabad, Telangana — millets research"], ["भारतीय सोयाबीन अनुसंधान संस्थान", "Indian Institute of Soybean Research", "इंदौर, मध्य प्रदेश — सोयाबीन अनुसंधान", "Indore, Madhya Pradesh — soybean research"]], "yojana": [["पीएम-किसान योजना", "PM-KISAN Scheme", "किसानों को सालाना 6,000 रुपये आय सहायता", "Annual income support of Rs 6,000 to farmers"], ["प्रधानमंत्री फसल बीमा योजना", "Pradhan Mantri Fasal Bima Yojana", "फसल नुकसान पर बीमा सुरक्षा", "Insurance cover against crop loss"], ["किसान क्रेडिट कार्ड (KCC)", "Kisan Credit Card (KCC)", "किसानों को आसान कृषि ऋण", "Easy farm loans for farmers"], ["मृदा स्वास्थ्य कार्ड योजना", "Soil Health Card Scheme", "खेत की मिट्टी की जाँच का कार्ड", "Card reporting the health of farm soil"], ["ई-नाम (e-NAM)", "e-NAM", "ऑनलाइन कृषि बाज़ार (मंडी) पोर्टल", "Online agriculture market (mandi) portal"], ["प्रधानमंत्री कृषि सिंचाई योजना", "Pradhan Mantri Krishi Sinchayee Yojana", "हर खेत को पानी — सूक्ष्म सिंचाई", "Water to every farm — micro irrigation"], ["राष्ट्रीय कृषि विकास योजना", "Rashtriya Krishi Vikas Yojana", "राज्यों को कृषि विकास के लिए सहायता", "Support to states for agriculture development"], ["परंपरागत कृषि विकास योजना", "Paramparagat Krishi Vikas Yojana", "जैविक खेती को बढ़ावा", "Promotion of organic farming"], ["राष्ट्रीय खाद्य सुरक्षा मिशन", "National Food Security Mission", "चावल, गेहूँ व दलहन उत्पादन बढ़ाना", "Raising rice, wheat and pulses production"], ["पीएम-आशा योजना", "PM-AASHA Scheme", "किसानों को न्यूनतम समर्थन मूल्य का लाभ", "Benefit of minimum support price to farmers"], ["कृषि अवसंरचना कोष", "Agriculture Infrastructure Fund", "गोदाम व कोल्ड स्टोरेज के लिए ऋण सहायता", "Loan support for warehouses and cold storage"], ["पीएम किसान मानधन योजना", "PM Kisan Maandhan Yojana", "किसानों के लिए पेंशन योजना", "Pension scheme for farmers"], ["किसान रेल", "Kisan Rail", "फल-सब्जी की तेज़ ढुलाई के लिए ट्रेन", "Train for fast transport of fruits and vegetables"], ["कृषि यंत्रीकरण उप-मिशन (SMAM)", "Sub-Mission on Agricultural Mechanisation (SMAM)", "कृषि यंत्रों पर अनुदान की योजना", "Subsidy scheme for farm machinery"], ["बागवानी विकास मिशन (MIDH)", "Mission for Integrated Development of Horticulture (MIDH)", "फल-सब्जी बागवानी का विकास", "Development of fruit and vegetable horticulture"]]};
      function erAgriState() {
        if (!window.__erAgri) window.__erAgri = { tab: "kranti", quiz: null };
        return window.__erAgri;
      }
      function erAgriBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erAgriBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erAgriQuizMake(tab) {
        var list = ER_AGRI[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erAgriQuizHtml() {
        var st = erAgriState(), qz = st.quiz;
        if (!qz) {
          var best = erAgriBest();
          return '<button type="button" data-agri-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-agri-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "fasal"
          ? erST("इस फसल का सही राज्य या तथ्य चुनो:", "Choose the correct state or fact for this crop:")
          : st.tab === "sansthan"
          ? erST("यह अनुसंधान संस्थान कहाँ है या इसका तथ्य चुनो:", "Where is this research institute, or choose its fact:")
          : st.tab === "yojana"
          ? erST("इस किसान योजना का सही तथ्य चुनो:", "Choose the correct fact about this farmer scheme:")
          : erST("यह कृषि क्रांति किससे जुड़ी है:", "What is this agriculture revolution linked to:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-agri-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erAgriHtml() {
        var st = erAgriState();
        var tabs = ER_AGRI_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-agri-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_AGRI[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-agri-card" data-home-extra aria-label="' +
          erST("🌾 कृषि केंद्र", "Agriculture Centre") + '">' +
          "<h2>" + erST("🌾 कृषि केंद्र", "Agriculture Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में कृषि क्रांतियाँ, फसल-राज्य, ICAR संस्थान और किसान योजनाएँ सीधे पूछी जाती हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Agriculture revolutions, crop states, ICAR institutes and farmer schemes are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-agri-quiz" style="margin-top:14px">' +
          erAgriQuizHtml() + "</div></section>";
      }
      function erAgriRefresh() {
        var card = document.getElementById("er-agri-card");
        if (card) card.outerHTML = erAgriHtml();
      }
      function erAgriQuizStart() {
        var st = erAgriState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erAgriQuizMake(st.tab) };
        erAgriRefresh();
      }
      function erAgriQuizAnswer(val) {
        var st = erAgriState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erAgriBest()) {
            try {
              localStorage.setItem("erAgriBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erAgriQuizMake(st.tab);
        erAgriRefresh();
      }
      function erAgriQuizStop() {
        erAgriState().quiz = null;
        erAgriRefresh();
      }
      /* Sanchar kendra (14 Dec 2026): SSC / RRB general awareness
         aur computer section mein aavishkarak, sanchar
         sansthan, upgrah aur sankshipt roop seedhe poochhe
         jate hain (research: kai sources, ISRO/TRAI samet)
         — 60 maanak tathya 4 samoohon mein + chhipaakar
         abhyaas (streak, best erCommBest mein). Kisi site
         se copy nahi. English mode mein angrezi, Hindi
         leak nahi. */
      var ER_COMM_TABS = [["avishkar", "आविष्कार व आविष्कारक", "Inventions & Inventors"], ["sansthan", "संचार संस्थान", "Communication Bodies"], ["upgrah", "संचार उपग्रह", "Communication Satellites"], ["sankshipt", "संक्षिप्त रूप", "Abbreviations"]];
      var ER_COMM = {"avishkar": [["टेलीफ़ोन", "Telephone", "अलेक्ज़ेंडर ग्राहम बेल — 1876 में पेटेंट", "Alexander Graham Bell — patented in 1876"], ["रेडियो", "Radio", "गुग्लिएल्मो मार्कोनी — बेतार संचार के अग्रदूत", "Guglielmo Marconi — pioneer of wireless communication"], ["टेलीविज़न", "Television", "जॉन लॉगी बेयर्ड — पहला व्यावहारिक प्रदर्शन", "John Logie Baird — first practical demonstration"], ["छपाई मशीन (प्रिंटिंग प्रेस)", "Printing Press", "योहान गुटेनबर्ग — चल टाइप की छपाई", "Johannes Gutenberg — movable-type printing"], ["टेलीग्राफ़ व मोर्स कोड", "Telegraph & Morse Code", "सैमुअल मोर्स — बिंदु-डैश संकेत प्रणाली", "Samuel Morse — dot-and-dash signal system"], ["फ़ोनोग्राफ़", "Phonograph", "थॉमस एडिसन — आवाज़ रिकॉर्ड करने की पहली मशीन", "Thomas Edison — first machine to record sound"], ["चलचित्र (सिनेमा)", "Motion Picture (Cinema)", "ल्यूमिएर बंधु — 1895 में पहला सार्वजनिक प्रदर्शन", "Lumiere brothers — first public show in 1895"], ["फ़ोटोग्राफ़ी", "Photography", "जोसेफ़ नीप्स — 1826 की सबसे पुरानी बची तस्वीर", "Joseph Niepce — oldest surviving photograph, 1826"], ["वर्ल्ड वाइड वेब (WWW)", "World Wide Web (WWW)", "टिम बर्नर्स-ली — 1989, CERN में प्रस्ताव", "Tim Berners-Lee — proposed at CERN in 1989"], ["ई-मेल", "E-mail", "रे टॉमलिंसन — 1971, @ चिह्न का चुनाव", "Ray Tomlinson — 1971, chose the @ sign"], ["पहली मोबाइल फ़ोन कॉल", "First Mobile Phone Call", "मार्टिन कूपर — 3 अप्रैल 1973, Motorola", "Martin Cooper — 3 April 1973, Motorola"], ["ARPANET", "ARPANET", "1969 — इंटरनेट का पूर्ववर्ती नेटवर्क", "1969 — the network that preceded the Internet"], ["GPS प्रणाली", "GPS System", "अमेरिकी रक्षा विभाग द्वारा विकसित उपग्रह नौवहन", "Satellite navigation developed by the US Department of Defense"], ["ब्लूटूथ", "Bluetooth", "Ericsson ने विकसित किया, नाम राजा Harald Bluetooth पर", "Developed by Ericsson, named after King Harald Bluetooth"], ["ऑप्टिकल फ़ाइबर संचार", "Optical Fibre Communication", "चार्ल्स के. काओ — नोबेल पुरस्कार विजेता अग्रदूत", "Charles K. Kao — Nobel-winning pioneer"]], "sansthan": [["TRAI", "TRAI", "नई दिल्ली — 20 फ़रवरी 1997, दूरसंचार नियामक", "New Delhi — 20 February 1997, telecom regulator"], ["BSNL", "BSNL", "नई दिल्ली — 1 अक्टूबर 2000 को निगम बना", "New Delhi — corporatised on 1 October 2000"], ["दूरसंचार विभाग (DoT)", "Department of Telecommunications (DoT)", "संचार भवन, नई दिल्ली — 1985 में अलग विभाग", "Sanchar Bhawan, New Delhi — separate department in 1985"], ["भारतीय डाक (India Post)", "India Post", "डाक भवन, नई दिल्ली — 1854 से डाक सेवा", "Dak Bhawan, New Delhi — postal service since 1854"], ["प्रसार भारती", "Prasar Bharati", "नई दिल्ली — 1997, स्वायत्त प्रसारण निगम", "New Delhi — 1997, autonomous broadcasting corporation"], ["दूरदर्शन", "Doordarshan", "15 सितंबर 1959 को प्रसारण शुरू", "Broadcasting began on 15 September 1959"], ["आकाशवाणी (AIR)", "All India Radio (AIR)", "1936 में AIR नाम, 1957 से आकाशवाणी", "Named AIR in 1936, Akashvani since 1957"], ["C-DOT", "C-DOT", "नई दिल्ली — 1984, दूरसंचार तकनीक विकास केंद्र", "New Delhi — 1984, telecom technology development centre"], ["NIC", "NIC", "नई दिल्ली — 1976, सरकार की सूचना-तकनीक संस्था", "New Delhi — 1976, government information-technology body"], ["ITU", "ITU", "जिनेवा — 1865, संयुक्त राष्ट्र की सबसे पुरानी एजेंसी", "Geneva — 1865, oldest agency of the United Nations"], ["UPU", "UPU", "बर्न, स्विट्ज़रलैंड — 1874, विश्व डाक संघ", "Bern, Switzerland — 1874, Universal Postal Union"], ["ISRO", "ISRO", "बेंगलुरु — 15 अगस्त 1969 को स्थापना", "Bengaluru — founded on 15 August 1969"], ["भारत ब्रॉडबैंड नेटवर्क (BBNL)", "Bharat Broadband Network (BBNL)", "2012 — भारतनेट परियोजना के लिए गठित", "2012 — formed for the BharatNet project"], ["MTNL", "MTNL", "नई दिल्ली — 1986, दिल्ली व मुंबई में सेवा", "New Delhi — 1986, serves Delhi and Mumbai"], ["दूरसंचार अभियांत्रिकी केंद्र (TEC)", "Telecom Engineering Centre (TEC)", "नई दिल्ली — दूरसंचार मानक तय करने वाली संस्था", "New Delhi — body that sets telecom standards"]], "upgrah": [["APPLE", "APPLE", "1981 — भारत का पहला प्रयोगात्मक संचार उपग्रह", "1981 — India's first experimental communication satellite"], ["INSAT-1B", "INSAT-1B", "1983 — INSAT प्रणाली की कार्यात्मक शुरुआत", "1983 — operational start of the INSAT system"], ["EDUSAT (GSAT-3)", "EDUSAT (GSAT-3)", "2004 — शिक्षा के लिए समर्पित पहला उपग्रह", "2004 — first satellite dedicated to education"], ["GSAT-11", "GSAT-11", "2018 — ISRO का सबसे भारी उपग्रह, 5,854 किग्रा", "2018 — ISRO's heaviest satellite, 5,854 kg"], ["GSAT-19", "GSAT-19", "2017 — GSLV Mk III से पहला प्रक्षेपण", "2017 — first launch by GSLV Mk III"], ["GSAT-29", "GSAT-29", "2018 — जम्मू-कश्मीर व पूर्वोत्तर के लिए उच्च-क्षमता", "2018 — high capacity for Jammu-Kashmir and the North-East"], ["GSAT-30", "GSAT-30", "2020 — INSAT-4A का स्थान लेने वाला उपग्रह", "2020 — replaced INSAT-4A"], ["GSAT-31", "GSAT-31", "2019 — INSAT-4CR का स्थान लेने वाला उपग्रह", "2019 — replaced INSAT-4CR"], ["CMS-01", "CMS-01", "2020 — विस्तारित C-बैंड संचार उपग्रह", "2020 — extended C-band communication satellite"], ["GSAT-24 (CMS-02)", "GSAT-24 (CMS-02)", "2022 — मांग-आधारित पहला उपग्रह, DTH सेवा", "2022 — first demand-driven satellite, for DTH service"], ["GSAT-7 (रुक्मिणी)", "GSAT-7 (Rukmini)", "2013 — भारतीय नौसेना का संचार उपग्रह", "2013 — Indian Navy communication satellite"], ["GSAT-7A", "GSAT-7A", "2018 — भारतीय वायु सेना का संचार उपग्रह", "2018 — Indian Air Force communication satellite"], ["GSAT-6", "GSAT-6", "2015 — S-बैंड मल्टीमीडिया मोबाइल संचार", "2015 — S-band multimedia mobile communication"], ["INSAT-3D", "INSAT-3D", "2013 — मौसम निगरानी व खोज-बचाव उपग्रह", "2013 — weather monitoring and search-and-rescue satellite"], ["कल्पना-1", "Kalpana-1", "2002 — मौसम उपग्रह, पहले नाम METSAT था", "2002 — weather satellite, earlier named METSAT"]], "sankshipt": [["SIM", "SIM", "Subscriber Identity Module — मोबाइल पहचान मॉड्यूल", "Subscriber Identity Module"], ["GSM", "GSM", "Global System for Mobile Communications — मोबाइल संचार प्रणाली", "Global System for Mobile Communications"], ["CDMA", "CDMA", "Code Division Multiple Access — कोड-आधारित पहुँच तकनीक", "Code Division Multiple Access"], ["LTE", "LTE", "Long Term Evolution — 4G तकनीक का मानक", "Long Term Evolution"], ["SMS", "SMS", "Short Message Service — छोटा संदेश सेवा", "Short Message Service"], ["MMS", "MMS", "Multimedia Messaging Service — मल्टीमीडिया संदेश सेवा", "Multimedia Messaging Service"], ["GPS", "GPS", "Global Positioning System — वैश्विक स्थिति प्रणाली", "Global Positioning System"], ["VoIP", "VoIP", "Voice over Internet Protocol — इंटरनेट पर आवाज़ कॉल", "Voice over Internet Protocol"], ["ISP", "ISP", "Internet Service Provider — इंटरनेट सेवा देने वाली कंपनी", "Internet Service Provider"], ["URL", "URL", "Uniform Resource Locator — वेब पते का प्रारूप", "Uniform Resource Locator"], ["HTTP", "HTTP", "HyperText Transfer Protocol — वेब डेटा भेजने का नियम", "HyperText Transfer Protocol"], ["HTML", "HTML", "HyperText Markup Language — वेब पेज बनाने की भाषा", "HyperText Markup Language"], ["LAN", "LAN", "Local Area Network — स्थानीय क्षेत्र नेटवर्क", "Local Area Network"], ["WAN", "WAN", "Wide Area Network — विस्तृत क्षेत्र नेटवर्क", "Wide Area Network"], ["DNS", "DNS", "Domain Name System — डोमेन नाम को पते में बदलने की प्रणाली", "Domain Name System"]]};
      function erCommState() {
        if (!window.__erComm) window.__erComm = { tab: "avishkar", quiz: null };
        return window.__erComm;
      }
      function erCommBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erCommBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erCommQuizMake(tab) {
        var list = ER_COMM[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erCommQuizHtml() {
        var st = erCommState(), qz = st.quiz;
        if (!qz) {
          var best = erCommBest();
          return '<button type="button" data-comm-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-comm-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "sansthan"
          ? erST("इस संचार संस्थान का सही तथ्य चुनो:", "Choose the correct fact about this communication body:")
          : st.tab === "upgrah"
          ? erST("इस उपग्रह का सही तथ्य चुनो:", "Choose the correct fact about this satellite:")
          : st.tab === "sankshipt"
          ? erST("इसका पूरा रूप चुनो:", "Choose its full form:")
          : erST("यह आविष्कार किससे जुड़ा है:", "Who or what is this invention linked to:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-comm-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erCommHtml() {
        var st = erCommState();
        var tabs = ER_COMM_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-comm-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_COMM[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-comm-card" data-home-extra aria-label="' +
          erST("📡 संचार केंद्र", "Communication Centre") + '">' +
          "<h2>" + erST("📡 संचार केंद्र", "Communication Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness व Computer में आविष्कारक, संचार संस्थान, उपग्रह और संक्षिप्त रूप सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Inventors, communication bodies, satellites and abbreviations are asked directly in SSC and RRB General Awareness and Computer — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-comm-quiz" style="margin-top:14px">' +
          erCommQuizHtml() + "</div></section>";
      }
      function erCommRefresh() {
        var card = document.getElementById("er-comm-card");
        if (card) card.outerHTML = erCommHtml();
      }
      function erCommQuizStart() {
        var st = erCommState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erCommQuizMake(st.tab) };
        erCommRefresh();
      }
      function erCommQuizAnswer(val) {
        var st = erCommState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erCommBest()) {
            try {
              localStorage.setItem("erCommBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erCommQuizMake(st.tab);
        erCommRefresh();
      }
      function erCommQuizStop() {
        erCommState().quiz = null;
        erCommRefresh();
      }
      /* Antariksh kendra (14 Dec 2026): SSC / RRB general
         awareness mein ISRO mission, prakshepan yaan,
         kendra aur vyakti seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erSpaceBest mein). Kisi site se copy nahi. English
         mode mein angrezi, Hindi leak nahi. */
      var ER_SPACE_TABS = [["mission", "प्रमुख मिशन", "Major Missions"], ["yaan", "प्रक्षेपण यान", "Launch Vehicles"], ["kendra", "ISRO केंद्र", "ISRO Centres"], ["vyakti", "व्यक्ति व पहले", "People & Firsts"]];
      var ER_SPACE = {"mission": [["आर्यभट्ट", "Aryabhata", "1975 — भारत का पहला उपग्रह, सोवियत रॉकेट से छोड़ा गया", "1975 — India's first satellite, launched by a Soviet rocket"], ["भास्कर-I", "Bhaskara-I", "1979 — भारत का पहला प्रयोगात्मक सुदूर-संवेदन उपग्रह", "1979 — India's first experimental remote-sensing satellite"], ["रोहिणी RS-1", "Rohini RS-1", "1980 — भारतीय यान SLV-3 से छोड़ा गया पहला उपग्रह", "1980 — first satellite launched by an Indian vehicle, SLV-3"], ["चंद्रयान-1", "Chandrayaan-1", "22 अक्टूबर 2008, PSLV-C11 — चंद्रमा पर पानी के संकेत मिले", "22 October 2008, PSLV-C11 — signs of water found on the Moon"], ["मंगलयान (MOM)", "Mangalyaan (MOM)", "5 नवंबर 2013 — पहले ही प्रयास में मंगल कक्षा में पहुँचा", "5 November 2013 — reached Mars orbit on the first attempt"], ["एस्ट्रोसैट", "AstroSat", "2015 — भारत की पहली समर्पित खगोल-विज्ञान वेधशाला", "2015 — India's first dedicated astronomy observatory"], ["चंद्रयान-2", "Chandrayaan-2", "22 जुलाई 2019 — ऑर्बिटर काम करता रहा, लैंडर उतर नहीं सका", "22 July 2019 — orbiter kept working, lander could not land"], ["चंद्रयान-3", "Chandrayaan-3", "23 अगस्त 2023 — चंद्रमा के दक्षिणी ध्रुव के पास सफल लैंडिंग", "23 August 2023 — successful landing near the Moon's south pole"], ["आदित्य-L1", "Aditya-L1", "2 सितंबर 2023 — सूर्य अध्ययन का पहला भारतीय मिशन", "2 September 2023 — India's first mission to study the Sun"], ["XPoSat", "XPoSat", "1 जनवरी 2024 — एक्स-रे ध्रुवीकरण मापने वाला उपग्रह", "1 January 2024 — satellite measuring X-ray polarisation"], ["SpaDeX", "SpaDeX", "जनवरी 2025 — अंतरिक्ष डॉकिंग में भारत चौथा देश बना", "January 2025 — India became the fourth country with space docking"], ["NISAR", "NISAR", "30 जुलाई 2025 — NASA व ISRO का संयुक्त रडार उपग्रह", "30 July 2025 — joint NASA and ISRO radar satellite"], ["गगनयान", "Gaganyaan", "भारत का मानव अंतरिक्ष उड़ान कार्यक्रम, रोबोट व्योममित्र", "India's human spaceflight programme, robot Vyommitra"], ["NavIC (IRNSS)", "NavIC (IRNSS)", "भारत की अपनी उपग्रह नौवहन प्रणाली, सात उपग्रह", "India's own satellite navigation system, seven satellites"], ["चंद्रयान-4", "Chandrayaan-4", "2024 में स्वीकृत — चंद्रमा से नमूना लाने का मिशन", "Approved in 2024 — mission to bring samples from the Moon"]], "yaan": [["SLV-3", "SLV-3", "1980 — रोहिणी उपग्रह छोड़ने वाला पहला भारतीय यान", "1980 — first Indian vehicle to launch the Rohini satellite"], ["ASLV", "ASLV", "संवर्धित उपग्रह प्रक्षेपण यान, SLV के बाद विकसित", "Augmented Satellite Launch Vehicle, developed after SLV"], ["PSLV", "PSLV", "ISRO का कार्यवाहक यान, चंद्रयान-1 व मंगलयान इसी से गए", "ISRO's workhorse vehicle, carried Chandrayaan-1 and Mangalyaan"], ["PSLV-C37", "PSLV-C37", "2017 — एक साथ 104 उपग्रह छोड़ने का रिकॉर्ड", "2017 — record of launching 104 satellites at once"], ["GSLV", "GSLV", "भू-तुल्यकालिक उपग्रहों के लिए क्रायोजेनिक चरण वाला यान", "Vehicle with cryogenic stage for geosynchronous satellites"], ["LVM3", "LVM3", "ISRO का सबसे भारी यान, चंद्रयान-2 व 3 इसी से गए", "ISRO's heaviest vehicle, carried Chandrayaan-2 and 3"], ["SSLV", "SSLV", "छोटे उपग्रहों के लिए लघु प्रक्षेपण यान", "Small Satellite Launch Vehicle for small satellites"], ["रोहिणी साउंडिंग रॉकेट", "Rohini Sounding Rocket", "वायुमंडल अध्ययन के लिए छोटे अनुसंधान रॉकेट", "Small research rockets for studying the atmosphere"], ["विकास इंजन", "Vikas Engine", "PSLV व GSLV में प्रयुक्त तरल ईंधन इंजन", "Liquid-fuel engine used in PSLV and GSLV"], ["CE-20", "CE-20", "LVM3 का स्वदेशी क्रायोजेनिक इंजन", "Indigenous cryogenic engine of LVM3"], ["S200 बूस्टर", "S200 Booster", "LVM3 के ठोस ईंधन वाले बड़े बूस्टर", "Large solid-fuel boosters of LVM3"], ["RLV-TD", "RLV-TD", "2016 — पुनः उपयोगी प्रक्षेपण यान का प्रौद्योगिकी प्रदर्शन", "2016 — technology demonstrator of a reusable launch vehicle"], ["पुष्पक", "Pushpak", "पुनः उपयोगी यान की स्वचालित लैंडिंग का परीक्षण वाहन", "Test vehicle for autonomous landing of a reusable vehicle"], ["HLVM3", "HLVM3", "गगनयान के लिए मानव-योग्य बनाया गया LVM3 रूप", "Human-rated version of LVM3 for Gaganyaan"], ["SCE-200", "SCE-200", "विकासाधीन अर्ध-क्रायोजेनिक इंजन", "Semi-cryogenic engine under development"]], "kendra": [["ISRO मुख्यालय", "ISRO Headquarters", "बेंगलुरु — 15 अगस्त 1969 को स्थापना", "Bengaluru — founded on 15 August 1969"], ["VSSC", "VSSC", "तिरुवनंतपुरम — प्रक्षेपण यानों का विकास केंद्र", "Thiruvananthapuram — launch vehicle development centre"], ["SDSC-SHAR", "SDSC-SHAR", "श्रीहरिकोटा — भारत का मुख्य प्रक्षेपण केंद्र", "Sriharikota — India's main launch centre"], ["URSC", "URSC", "बेंगलुरु — उपग्रह बनाने का केंद्र", "Bengaluru — centre that builds satellites"], ["SAC", "SAC", "अहमदाबाद — अंतरिक्ष उपयोग केंद्र", "Ahmedabad — Space Applications Centre"], ["NRSC", "NRSC", "हैदराबाद — राष्ट्रीय सुदूर संवेदन केंद्र", "Hyderabad — National Remote Sensing Centre"], ["LPSC", "LPSC", "तरल प्रणोदन प्रणाली केंद्र, वलियमाला व बेंगलुरु", "Liquid Propulsion Systems Centre, Valiamala and Bengaluru"], ["HSFC", "HSFC", "बेंगलुरु — मानव अंतरिक्ष उड़ान केंद्र", "Bengaluru — Human Space Flight Centre"], ["IPRC", "IPRC", "महेंद्रगिरि — प्रणोदन परीक्षण परिसर", "Mahendragiri — propulsion test complex"], ["IISU", "IISU", "तिरुवनंतपुरम — जड़त्व प्रणाली इकाई", "Thiruvananthapuram — Inertial Systems Unit"], ["MCF", "MCF", "हासन — मुख्य नियंत्रण सुविधा, उपग्रह नियंत्रण", "Hassan — Master Control Facility for satellite control"], ["ISTRAC", "ISTRAC", "बेंगलुरु — उपग्रह ट्रैकिंग व नियंत्रण नेटवर्क केंद्र", "Bengaluru — satellite tracking and command network centre"], ["IIST", "IIST", "तिरुवनंतपुरम — भारतीय अंतरिक्ष विज्ञान व प्रौद्योगिकी संस्थान", "Thiruvananthapuram — Indian Institute of Space Science and Technology"], ["PRL", "PRL", "अहमदाबाद — भौतिक अनुसंधान प्रयोगशाला", "Ahmedabad — Physical Research Laboratory"], ["NARL", "NARL", "गदांकी — राष्ट्रीय वायुमंडलीय अनुसंधान प्रयोगशाला", "Gadanki — National Atmospheric Research Laboratory"]], "vyakti": [["विक्रम साराभाई", "Vikram Sarabhai", "भारतीय अंतरिक्ष कार्यक्रम के जनक", "Father of the Indian space programme"], ["सतीश धवन", "Satish Dhawan", "ISRO के पूर्व अध्यक्ष, श्रीहरिकोटा केंद्र उनके नाम पर", "Former ISRO chairman, Sriharikota centre named after him"], ["राकेश शर्मा", "Rakesh Sharma", "1984 — अंतरिक्ष जाने वाले पहले भारतीय, सोयुज़ T-11", "1984 — first Indian in space, Soyuz T-11"], ["कल्पना चावला", "Kalpana Chawla", "भारतीय मूल की पहली महिला अंतरिक्ष यात्री", "First woman astronaut of Indian origin"], ["सुनीता विलियम्स", "Sunita Williams", "भारतीय मूल की अंतरिक्ष यात्री, लंबे मिशनों के लिए प्रसिद्ध", "Astronaut of Indian origin, known for long missions"], ["शुभांशु शुक्ला", "Shubhanshu Shukla", "2025 — अंतरराष्ट्रीय अंतरिक्ष स्टेशन जाने वाले पहले भारतीय", "2025 — first Indian to visit the International Space Station"], ["ए. पी. जे. अब्दुल कलाम", "A. P. J. Abdul Kalam", "SLV-3 परियोजना के निदेशक रहे", "Was project director of SLV-3"], ["यू. आर. राव", "U. R. Rao", "भारतीय उपग्रह प्रौद्योगिकी के अग्रदूत", "Pioneer of Indian satellite technology"], ["के. सिवन", "K. Sivan", "चंद्रयान-2 के समय ISRO अध्यक्ष", "ISRO chairman at the time of Chandrayaan-2"], ["एस. सोमनाथ", "S. Somanath", "चंद्रयान-3 की सफलता के समय ISRO अध्यक्ष", "ISRO chairman during Chandrayaan-3 success"], ["मायलस्वामी अन्नादुरै", "Mylswamy Annadurai", "चंद्रयान-1 के परियोजना निदेशक", "Project director of Chandrayaan-1"], ["रितु करिधल", "Ritu Karidhal", "मंगलयान मिशन की उप संचालन निदेशक रहीं", "Was deputy operations director of the Mangalyaan mission"], ["यूरी गागरिन", "Yuri Gagarin", "1961 — अंतरिक्ष जाने वाले पहले मनुष्य", "1961 — first human in space"], ["नील आर्मस्ट्रांग", "Neil Armstrong", "1969 — चंद्रमा पर कदम रखने वाले पहले मनुष्य", "1969 — first human to step on the Moon"], ["स्पुतनिक-1", "Sputnik-1", "1957 — विश्व का पहला कृत्रिम उपग्रह, सोवियत संघ", "1957 — world's first artificial satellite, Soviet Union"]]};
      function erSpaceState() {
        if (!window.__erSpace) window.__erSpace = { tab: "mission", quiz: null };
        return window.__erSpace;
      }
      function erSpaceBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erSpaceBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erSpaceQuizMake(tab) {
        var list = ER_SPACE[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erSpaceQuizHtml() {
        var st = erSpaceState(), qz = st.quiz;
        if (!qz) {
          var best = erSpaceBest();
          return '<button type="button" data-space-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-space-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "yaan"
          ? erST("इस प्रक्षेपण यान का सही तथ्य चुनो:", "Choose the correct fact about this launch vehicle:")
          : st.tab === "kendra"
          ? erST("इस केंद्र का सही तथ्य चुनो:", "Choose the correct fact about this centre:")
          : st.tab === "vyakti"
          ? erST("इस व्यक्ति या पहले का सही तथ्य चुनो:", "Choose the correct fact about this person or first:")
          : erST("इस मिशन का सही तथ्य चुनो:", "Choose the correct fact about this mission:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-space-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erSpaceHtml() {
        var st = erSpaceState();
        var tabs = ER_SPACE_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-space-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_SPACE[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-space-card" data-home-extra aria-label="' +
          erST("🚀 अंतरिक्ष केंद्र", "Space Centre") + '">' +
          "<h2>" + erST("🚀 अंतरिक्ष केंद्र", "Space Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में ISRO मिशन, प्रक्षेपण यान, केंद्र और अंतरिक्ष व्यक्ति सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "ISRO missions, launch vehicles, centres and space personalities are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-space-quiz" style="margin-top:14px">' +
          erSpaceQuizHtml() + "</div></section>";
      }
      function erSpaceRefresh() {
        var card = document.getElementById("er-space-card");
        if (card) card.outerHTML = erSpaceHtml();
      }
      function erSpaceQuizStart() {
        var st = erSpaceState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erSpaceQuizMake(st.tab) };
        erSpaceRefresh();
      }
      function erSpaceQuizAnswer(val) {
        var st = erSpaceState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erSpaceBest()) {
            try {
              localStorage.setItem("erSpaceBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erSpaceQuizMake(st.tab);
        erSpaceRefresh();
      }
      function erSpaceQuizStop() {
        erSpaceState().quiz = null;
        erSpaceRefresh();
      }
      /* Antariksh kendra (14 Dec 2026): SSC / RRB general
         awareness mein ISRO mission, prakshepan yaan,
         kendra aur vyakti seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erDefBest mein). Kisi site se copy nahi. English
         mode mein angrezi, Hindi leak nahi. */
      var ER_DEF_TABS = [["bal", "सशस्त्र बल", "Armed Forces"], ["command", "कमान व मुख्यालय", "Commands & Headquarters"], ["hathiyar", "मिसाइल व हथियार", "Missiles & Weapons"], ["abhyaas", "अभ्यास व सम्मान", "Exercises & Honours"]];
      var ER_DEF = {"bal": [["थल सेना दिवस", "Army Day", "15 जनवरी — 1949 में के. एम. करिअप्पा पहले भारतीय सेनापति बने", "15 January — K. M. Cariappa became the first Indian Commander-in-Chief in 1949"], ["नौसेना दिवस", "Navy Day", "4 दिसंबर — 1971 में ऑपरेशन ट्राइडेंट, कराची बंदरगाह पर हमला", "4 December — Operation Trident attack on Karachi harbour in 1971"], ["वायु सेना दिवस", "Air Force Day", "8 अक्टूबर — 1932 में वायु सेना की स्थापना", "8 October — the Air Force was founded in 1932"], ["थल सेना आदर्श वाक्य", "Army Motto", "सेवा परमो धर्मः — सेवा ही सर्वोच्च धर्म", "Seva Paramo Dharma — service before self"], ["नौसेना आदर्श वाक्य", "Navy Motto", "शं नो वरुणः — वरुण हमारे लिए कल्याणकारी हों", "Sham No Varunah — may Varuna be auspicious for us"], ["वायु सेना आदर्श वाक्य", "Air Force Motto", "नभः स्पृशं दीप्तम् — गौरव से आकाश को छूओ", "Nabhah Sprisham Deeptam — touch the sky with glory"], ["सर्वोच्च सेनापति", "Supreme Commander", "भारत के राष्ट्रपति तीनों सेनाओं के सर्वोच्च सेनापति हैं", "The President of India is Supreme Commander of the armed forces"], ["CDS", "CDS", "चीफ ऑफ डिफेंस स्टाफ — तीनों सेनाओं के बीच तालमेल का प्रमुख", "Chief of Defence Staff — heads coordination among the three services"], ["पहले CDS", "First CDS", "जनरल बिपिन रावत — 2020 में पहले CDS बने", "General Bipin Rawat — became the first CDS in 2020"], ["DRDO", "DRDO", "1958 में स्थापना, मुख्यालय नई दिल्ली — रक्षा अनुसंधान संगठन", "Founded in 1958, headquarters New Delhi — defence research organisation"], ["अग्निपथ योजना", "Agnipath Scheme", "2022 से शुरू — चार वर्ष की सेवा, सैनिक अग्निवीर कहलाते हैं", "Started in 2022 — four-year service, soldiers called Agniveer"], ["NDA", "NDA", "खड़कवासला, पुणे — तीनों सेनाओं का संयुक्त प्रशिक्षण", "Khadakwasla, Pune — joint training academy of the three services"], ["IMA", "IMA", "देहरादून — थल सेना अधिकारियों का प्रशिक्षण", "Dehradun — training academy for Army officers"], ["OTA", "OTA", "चेन्नई — अल्पकालिक सेवा आयोग अधिकारियों का प्रशिक्षण", "Chennai — trains Short Service Commission officers"], ["रक्षा मंत्रालय", "Ministry of Defence", "साउथ ब्लॉक, नई दिल्ली में स्थित", "Located in South Block, New Delhi"]], "command": [["उत्तरी कमान (थल सेना)", "Northern Command (Army)", "मुख्यालय उधमपुर, जम्मू-कश्मीर", "Headquarters Udhampur, Jammu and Kashmir"], ["पश्चिमी कमान (थल सेना)", "Western Command (Army)", "मुख्यालय चंडीमंदिर, हरियाणा", "Headquarters Chandimandir, Haryana"], ["दक्षिण-पश्चिमी कमान (थल सेना)", "South Western Command (Army)", "मुख्यालय जयपुर, राजस्थान", "Headquarters Jaipur, Rajasthan"], ["दक्षिणी कमान (थल सेना)", "Southern Command (Army)", "मुख्यालय पुणे, महाराष्ट्र", "Headquarters Pune, Maharashtra"], ["मध्य कमान (थल सेना)", "Central Command (Army)", "मुख्यालय लखनऊ, उत्तर प्रदेश", "Headquarters Lucknow, Uttar Pradesh"], ["पूर्वी कमान (थल सेना)", "Eastern Command (Army)", "मुख्यालय कोलकाता, पश्चिम बंगाल", "Headquarters Kolkata, West Bengal"], ["ARTRAC", "ARTRAC", "सेना प्रशिक्षण कमान, मुख्यालय शिमला", "Army Training Command, headquarters Shimla"], ["पश्चिमी नौसेना कमान", "Western Naval Command", "मुख्यालय मुंबई, महाराष्ट्र", "Headquarters Mumbai, Maharashtra"], ["पूर्वी नौसेना कमान", "Eastern Naval Command", "मुख्यालय विशाखापत्तनम, आंध्र प्रदेश", "Headquarters Visakhapatnam, Andhra Pradesh"], ["दक्षिणी नौसेना कमान", "Southern Naval Command", "मुख्यालय कोच्चि — नौसेना की प्रशिक्षण कमान", "Headquarters Kochi — the Navy's training command"], ["पश्चिमी वायु कमान", "Western Air Command", "मुख्यालय नई दिल्ली", "Headquarters New Delhi"], ["पूर्वी वायु कमान", "Eastern Air Command", "मुख्यालय शिलांग, मेघालय", "Headquarters Shillong, Meghalaya"], ["मध्य वायु कमान", "Central Air Command", "मुख्यालय प्रयागराज, उत्तर प्रदेश", "Headquarters Prayagraj, Uttar Pradesh"], ["दक्षिणी वायु कमान", "Southern Air Command", "मुख्यालय तिरुवनंतपुरम, केरल", "Headquarters Thiruvananthapuram, Kerala"], ["अंडमान-निकोबार कमान", "Andaman and Nicobar Command", "2001 में बनी त्रि-सेवा कमान, मुख्यालय श्री विजय पुरम", "Tri-service command formed in 2001, headquarters Sri Vijaya Puram"]], "hathiyar": [["पृथ्वी", "Prithvi", "सतह से सतह मारक मिसाइल, मारक क्षमता लगभग 150–350 किमी", "Surface-to-surface missile, range about 150–350 km"], ["अग्नि-V", "Agni-V", "5,000 किमी से अधिक मारक क्षमता वाली बैलिस्टिक मिसाइल", "Ballistic missile with range over 5,000 km"], ["ब्रह्मोस", "BrahMos", "भारत-रूस की सुपरसोनिक क्रूज़ मिसाइल, नाम ब्रह्मपुत्र व मॉस्कवा से", "India–Russia supersonic cruise missile, named after Brahmaputra and Moskva"], ["आकाश", "Akash", "सतह से हवा में मार करने वाली मिसाइल, लगभग 25 किमी", "Surface-to-air missile, range about 25 km"], ["नाग", "Nag", "टैंक-रोधी मिसाइल — दागो और भूल जाओ प्रणाली", "Anti-tank missile with fire-and-forget system"], ["त्रिशूल", "Trishul", "कम दूरी की सतह से हवा मारक मिसाइल", "Short-range surface-to-air missile"], ["पिनाक", "Pinaka", "बहु-नाल रॉकेट प्रणाली, नाम शिव के धनुष पर", "Multi-barrel rocket system named after Shiva's bow"], ["अस्त्र", "Astra", "हवा से हवा में मार करने वाली दृश्य-सीमा से परे मिसाइल", "Air-to-air beyond-visual-range missile"], ["निर्भय", "Nirbhay", "लंबी दूरी की सबसोनिक क्रूज़ मिसाइल", "Long-range subsonic cruise missile"], ["तेजस", "Tejas", "स्वदेशी हल्का लड़ाकू विमान, HAL द्वारा निर्मित", "Indigenous light combat aircraft built by HAL"], ["अर्जुन", "Arjun", "स्वदेशी मुख्य युद्धक टैंक", "Indigenous main battle tank"], ["INS विक्रांत", "INS Vikrant", "2022 में शामिल स्वदेशी विमानवाहक पोत", "Indigenous aircraft carrier commissioned in 2022"], ["INS अरिहंत", "INS Arihant", "भारत की परमाणु पनडुब्बी", "India's nuclear-powered submarine"], ["राफेल", "Rafale", "फ्रांस से लिया गया लड़ाकू विमान", "Fighter aircraft acquired from France"], ["S-400", "S-400", "रूस से ली गई लंबी दूरी की वायु रक्षा प्रणाली", "Long-range air defence system acquired from Russia"]], "abhyaas": [["युद्ध अभ्यास", "Yudh Abhyas", "भारत-अमेरिका थल सेना संयुक्त अभ्यास", "India–USA joint Army exercise"], ["मालाबार", "Malabar", "भारत, अमेरिका, जापान व ऑस्ट्रेलिया का नौसेना अभ्यास", "Naval exercise of India, USA, Japan and Australia"], ["वरुण", "Varuna", "भारत-फ्रांस नौसेना संयुक्त अभ्यास", "India–France joint naval exercise"], ["इंद्र", "Indra", "भारत-रूस त्रि-सेवा संयुक्त अभ्यास", "India–Russia tri-service joint exercise"], ["शक्ति", "Shakti", "भारत-फ्रांस थल सेना संयुक्त अभ्यास", "India–France joint Army exercise"], ["गरुड़", "Garuda", "भारत-फ्रांस वायु सेना संयुक्त अभ्यास", "India–France joint Air Force exercise"], ["वज्र प्रहार", "Vajra Prahar", "भारत-अमेरिका विशेष बल संयुक्त अभ्यास", "India–USA special forces joint exercise"], ["मित्र शक्ति", "Mitra Shakti", "भारत-श्रीलंका थल सेना संयुक्त अभ्यास", "India–Sri Lanka joint Army exercise"], ["सूर्य किरण", "Surya Kiran", "भारत-नेपाल थल सेना संयुक्त अभ्यास", "India–Nepal joint Army exercise"], ["नोमैडिक एलीफेंट", "Nomadic Elephant", "भारत-मंगोलिया थल सेना संयुक्त अभ्यास", "India–Mongolia joint Army exercise"], ["धर्म गार्जियन", "Dharma Guardian", "भारत-जापान थल सेना संयुक्त अभ्यास", "India–Japan joint Army exercise"], ["टाइगर ट्रायम्फ", "Tiger Triumph", "भारत-अमेरिका त्रि-सेवा संयुक्त अभ्यास", "India–USA tri-service joint exercise"], ["परम वीर चक्र", "Param Vir Chakra", "युद्धकाल का सर्वोच्च वीरता सम्मान", "Highest wartime gallantry award"], ["अशोक चक्र", "Ashok Chakra", "शांतिकाल का सर्वोच्च वीरता सम्मान", "Highest peacetime gallantry award"], ["मेजर सोमनाथ शर्मा", "Major Somnath Sharma", "1947 में पहला परम वीर चक्र पाने वाले", "First recipient of the Param Vir Chakra, in 1947"]]};
      function erDefState() {
        if (!window.__erDef) window.__erDef = { tab: "bal", quiz: null };
        return window.__erDef;
      }
      function erDefBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erDefBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erDefQuizMake(tab) {
        var list = ER_DEF[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erDefQuizHtml() {
        var st = erDefState(), qz = st.quiz;
        if (!qz) {
          var best = erDefBest();
          return '<button type="button" data-def-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-def-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "command"
          ? erST("इस कमान का सही तथ्य चुनो:", "Choose the correct fact about this command:")
          : st.tab === "hathiyar"
          ? erST("इस मिसाइल या हथियार का सही तथ्य चुनो:", "Choose the correct fact about this missile or weapon:")
          : st.tab === "abhyaas"
          ? erST("इस अभ्यास या सम्मान का सही तथ्य चुनो:", "Choose the correct fact about this exercise or honour:")
          : erST("इस सशस्त्र बल तथ्य का सही विवरण चुनो:", "Choose the correct detail for this armed forces fact:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-def-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erDefHtml() {
        var st = erDefState();
        var tabs = ER_DEF_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-def-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_DEF[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-def-card" data-home-extra aria-label="' +
          erST("🛡️ रक्षा केंद्र", "Defence Centre") + '">' +
          "<h2>" + erST("🛡️ रक्षा केंद्र", "Defence Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में सेना दिवस, कमान मुख्यालय, मिसाइल और सैन्य अभ्यास सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Service days, command headquarters, missiles and military exercises are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-def-quiz" style="margin-top:14px">' +
          erDefQuizHtml() + "</div></section>";
      }
      function erDefRefresh() {
        var card = document.getElementById("er-def-card");
        if (card) card.outerHTML = erDefHtml();
      }
      function erDefQuizStart() {
        var st = erDefState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erDefQuizMake(st.tab) };
        erDefRefresh();
      }
      function erDefQuizAnswer(val) {
        var st = erDefState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erDefBest()) {
            try {
              localStorage.setItem("erDefBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erDefQuizMake(st.tab);
        erDefRefresh();
      }
      function erDefQuizStop() {
        erDefState().quiz = null;
        erDefRefresh();
      }
      /* Antariksh kendra (14 Dec 2026): SSC / RRB general
         awareness mein ISRO mission, prakshepan yaan,
         kendra aur vyakti seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erCenBest mein). Kisi site se copy nahi. English
         mode mein angrezi, Hindi leak nahi. */
      var ER_CEN_TABS = [["mool", "मूल आँकड़े 2011", "Key Figures 2011"], ["rajya", "राज्य क्रम", "State Rankings"], ["jila", "जिला व नगर", "Districts & Cities"], ["itihas", "इतिहास व व्यवस्था", "History & System"]];
      var ER_CEN = {"mool": [["कुल जनसंख्या", "Total Population", "121.02 करोड़ — 2011 की जनगणना में गिनी गई", "121.02 crore — counted in Census 2011"], ["दशकीय वृद्धि", "Decadal Growth", "17.64% — 2001 से 2011 के बीच की वृद्धि", "17.64% — growth between 2001 and 2011"], ["जनसंख्या घनत्व", "Population Density", "382 व्यक्ति प्रति वर्ग किमी (2011)", "382 persons per sq km (2011)"], ["लिंगानुपात", "Sex Ratio", "943 — प्रति 1,000 पुरुषों पर महिलाएँ (2011)", "943 — females per 1,000 males (2011)"], ["बाल लिंगानुपात", "Child Sex Ratio", "919 — 0 से 6 वर्ष आयु वर्ग में (2011)", "919 — in the 0 to 6 age group (2011)"], ["साक्षरता दर", "Literacy Rate", "74.04% — 7 वर्ष व उससे अधिक आयु में (2011)", "74.04% — age 7 and above (2011)"], ["पुरुष साक्षरता", "Male Literacy", "82.14% (2011)", "82.14% (2011)"], ["महिला साक्षरता", "Female Literacy", "65.46% (2011)", "65.46% (2011)"], ["ग्रामीण जनसंख्या", "Rural Population", "68.84% — गाँवों में रहने वाली जनसंख्या (2011)", "68.84% — population living in villages (2011)"], ["शहरी जनसंख्या", "Urban Population", "31.16% — नगरों में रहने वाली जनसंख्या (2011)", "31.16% — population living in towns and cities (2011)"], ["जनगणना क्रम", "Census Number", "2011 की जनगणना भारत की 15वीं जनगणना थी", "Census 2011 was India's 15th census"], ["आदर्श वाक्य 2011", "Motto 2011", "हमारी जनगणना, हमारा भविष्य", "Our Census, Our Future"], ["जिले 2011", "Districts 2011", "640 जिलों में जनगणना हुई थी", "The census covered 640 districts"], ["गाँव 2011", "Villages 2011", "6 लाख से अधिक गाँव गिने गए", "More than 6 lakh villages were counted"], ["विश्व में हिस्सा", "Share of World", "विश्व जनसंख्या का लगभग 17.5% भारत में (2011)", "About 17.5% of world population lived in India (2011)"]], "rajya": [["सबसे अधिक जनसंख्या", "Most Populous State", "उत्तर प्रदेश — लगभग 19.98 करोड़ (2011)", "Uttar Pradesh — about 19.98 crore (2011)"], ["सबसे कम जनसंख्या", "Least Populous State", "सिक्किम — लगभग 6.11 लाख (2011)", "Sikkim — about 6.11 lakh (2011)"], ["दूसरा स्थान जनसंख्या", "Second in Population", "महाराष्ट्र — लगभग 11.24 करोड़ (2011)", "Maharashtra — about 11.24 crore (2011)"], ["तीसरा स्थान जनसंख्या", "Third in Population", "बिहार — लगभग 10.41 करोड़ (2011)", "Bihar — about 10.41 crore (2011)"], ["सर्वाधिक घनत्व राज्य", "Densest State", "बिहार — 1,106 व्यक्ति प्रति वर्ग किमी (2011)", "Bihar — 1,106 persons per sq km (2011)"], ["न्यूनतम घनत्व राज्य", "Least Dense State", "अरुणाचल प्रदेश — 17 व्यक्ति प्रति वर्ग किमी (2011)", "Arunachal Pradesh — 17 persons per sq km (2011)"], ["सर्वाधिक लिंगानुपात", "Highest Sex Ratio", "केरल — 1,084 (2011)", "Kerala — 1,084 (2011)"], ["न्यूनतम लिंगानुपात राज्य", "Lowest Sex Ratio (State)", "हरियाणा — 879 (2011)", "Haryana — 879 (2011)"], ["सर्वाधिक साक्षरता", "Highest Literacy", "केरल — 94% (2011)", "Kerala — 94% (2011)"], ["न्यूनतम साक्षरता", "Lowest Literacy", "बिहार — 61.8% (2011)", "Bihar — 61.8% (2011)"], ["दिल्ली घनत्व", "Delhi Density", "11,320 व्यक्ति प्रति वर्ग किमी — सभी राज्यों व केंद्रशासित प्रदेशों में सर्वाधिक (2011)", "11,320 persons per sq km — highest among all States and UTs (2011)"], ["सर्वाधिक शहरी राज्य", "Most Urbanised State", "गोवा — 62.17% शहरी जनसंख्या (2011)", "Goa — 62.17% urban population (2011)"], ["न्यूनतम शहरी राज्य", "Least Urbanised State", "हिमाचल प्रदेश — लगभग 10% शहरी जनसंख्या (2011)", "Himachal Pradesh — about 10% urban population (2011)"], ["ऋणात्मक वृद्धि राज्य", "Negative Growth State", "नागालैंड — 2001 से 2011 में जनसंख्या घटी", "Nagaland — population declined between 2001 and 2011"], ["सर्वाधिक वृद्धि राज्य", "Highest Growth State", "मेघालय — 27.95% दशकीय वृद्धि (2011)", "Meghalaya — 27.95% decadal growth (2011)"]], "jila": [["सर्वाधिक जनसंख्या जिला", "Most Populous District", "ठाणे, महाराष्ट्र — लगभग 1.10 करोड़ (2011)", "Thane, Maharashtra — about 1.10 crore (2011)"], ["न्यूनतम जनसंख्या जिला", "Least Populous District", "दिबांग घाटी, अरुणाचल प्रदेश (2011)", "Dibang Valley, Arunachal Pradesh (2011)"], ["सबसे बड़ा जिला क्षेत्रफल", "Largest District by Area", "कच्छ, गुजरात", "Kachchh, Gujarat"], ["सर्वाधिक लिंगानुपात जिला", "Highest Sex Ratio District", "माहे, पुडुचेरी — 1,176 (2011)", "Mahe, Puducherry — 1,176 (2011)"], ["सर्वाधिक घनत्व जिला", "Densest District", "उत्तर-पूर्वी दिल्ली (2011)", "North East Delhi (2011)"], ["सर्वाधिक जनसंख्या नगर", "Most Populous City", "मुंबई — नगर सीमा में सबसे अधिक जनसंख्या (2011)", "Mumbai — highest population within city limits (2011)"], ["दूसरा नगर", "Second City", "दिल्ली — नगर जनसंख्या में दूसरा स्थान (2011)", "Delhi — second in city population (2011)"], ["तीसरा नगर", "Third City", "बेंगलुरु — नगर जनसंख्या में तीसरा स्थान (2011)", "Bengaluru — third in city population (2011)"], ["मेगा सिटी", "Mega Cities", "2011 में 10 लाख से अधिक जनसंख्या वाले 53 नगर थे", "In 2011 there were 53 cities with over 10 lakh population"], ["सर्वाधिक साक्षर जिला", "Most Literate District", "सेरछिप, मिज़ोरम (2011)", "Serchhip, Mizoram (2011)"], ["न्यूनतम साक्षर जिला", "Least Literate District", "अलीराजपुर, मध्य प्रदेश (2011)", "Alirajpur, Madhya Pradesh (2011)"], ["उत्तर 24 परगना", "North 24 Parganas", "पश्चिम बंगाल — जनसंख्या में दूसरा बड़ा जिला (2011)", "West Bengal — second most populous district (2011)"], ["सर्वाधिक अनुसूचित जनजाति", "Highest ST Share", "मिज़ोरम — जनसंख्या में अनुसूचित जनजाति का हिस्सा सबसे अधिक", "Mizoram — highest share of Scheduled Tribes in population"], ["सर्वाधिक अनुसूचित जाति", "Highest SC Share", "पंजाब — जनसंख्या में अनुसूचित जाति का हिस्सा सबसे अधिक", "Punjab — highest share of Scheduled Castes in population"], ["सर्वाधिक ईसाई हिस्सा", "Highest Christian Share", "नागालैंड — जनसंख्या में ईसाइयों का प्रतिशत सबसे अधिक", "Nagaland — highest percentage of Christians in population"]], "itihas": [["पहली जनगणना", "First Census", "1872 — लॉर्ड मेयो के समय पहली जनगणना हुई", "1872 — first census held under Lord Mayo"], ["नियमित जनगणना", "Regular Census", "1881 — लॉर्ड रिपन के समय से हर 10 वर्ष में नियमित", "1881 — regular every 10 years from Lord Ripon's time"], ["जनगणना अधिनियम", "Census Act", "1948 — जनगणना का कानूनी आधार", "1948 — legal basis of the census"], ["महालेखा पंजीयक", "Registrar General", "भारत के महालेखा पंजीयक व जनगणना आयुक्त जनगणना कराते हैं", "Registrar General and Census Commissioner conducts the census"], ["गृह मंत्रालय", "Home Ministry", "जनगणना गृह मंत्रालय के अधीन होती है", "The census is conducted under the Ministry of Home Affairs"], ["संविधान सूची", "Constitution List", "जनगणना संघ सूची का विषय है", "Census is a subject of the Union List"], ["दो चरण 2011", "Two Phases 2011", "मकान सूचीकरण और जनसंख्या गणना — दो चरणों में हुई", "House listing and population enumeration — done in two phases"], ["संदर्भ तिथि", "Reference Date", "1 मार्च 2011 की मध्यरात्रि संदर्भ समय था", "Midnight of 1 March 2011 was the reference time"], ["1931 की विशेषता", "1931 Special", "जाति आधारित गणना अंतिम बार 1931 में हुई थी", "Caste-based enumeration was last done in 1931"], ["2021 जनगणना", "Census 2021", "कोरोना महामारी के कारण स्थगित हुई", "Postponed due to the Corona pandemic"], ["साक्षर की परिभाषा", "Definition of Literate", "7 वर्ष व अधिक आयु का व्यक्ति जो पढ़-लिख सके", "A person aged 7 or above who can read and write"], ["लिंगानुपात परिभाषा", "Sex Ratio Definition", "प्रति 1,000 पुरुषों पर महिलाओं की संख्या", "Number of females per 1,000 males"], ["घनत्व परिभाषा", "Density Definition", "प्रति वर्ग किमी क्षेत्र में रहने वाले व्यक्तियों की संख्या", "Number of persons living per sq km of area"], ["हिंदी भाषी", "Hindi Speakers", "43.63% — सबसे अधिक बोली जाने वाली भाषा हिंदी (2011)", "43.63% — Hindi is the most spoken language (2011)"], ["हिंदू जनसंख्या", "Hindu Population", "79.8% — सबसे बड़ा धार्मिक समूह (2011)", "79.8% — largest religious group (2011)"]]};
      function erCenState() {
        if (!window.__erCen) window.__erCen = { tab: "mool", quiz: null };
        return window.__erCen;
      }
      function erCenBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erCenBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erCenQuizMake(tab) {
        var list = ER_CEN[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erCenQuizHtml() {
        var st = erCenState(), qz = st.quiz;
        if (!qz) {
          var best = erCenBest();
          return '<button type="button" data-cen-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-cen-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "rajya"
          ? erST("इस राज्य क्रम का सही तथ्य चुनो:", "Choose the correct fact about this state ranking:")
          : st.tab === "jila"
          ? erST("इस जिला या नगर तथ्य का सही विवरण चुनो:", "Choose the correct detail for this district or city fact:")
          : st.tab === "itihas"
          ? erST("इस जनगणना इतिहास तथ्य का सही विवरण चुनो:", "Choose the correct detail for this census history fact:")
          : erST("इस मूल आँकड़े का सही विवरण चुनो:", "Choose the correct detail for this key figure:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-cen-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erCenHtml() {
        var st = erCenState();
        var tabs = ER_CEN_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-cen-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_CEN[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-cen-card" data-home-extra aria-label="' +
          erST("👥 जनगणना केंद्र", "Census Centre") + '">' +
          "<h2>" + erST("👥 जनगणना केंद्र", "Census Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में जनगणना 2011 के आँकड़े — जनसंख्या, घनत्व, लिंगानुपात, साक्षरता — सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Census 2011 figures — population, density, sex ratio, literacy — are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-cen-quiz" style="margin-top:14px">' +
          erCenQuizHtml() + "</div></section>";
      }
      function erCenRefresh() {
        var card = document.getElementById("er-cen-card");
        if (card) card.outerHTML = erCenHtml();
      }
      function erCenQuizStart() {
        var st = erCenState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erCenQuizMake(st.tab) };
        erCenRefresh();
      }
      function erCenQuizAnswer(val) {
        var st = erCenState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erCenBest()) {
            try {
              localStorage.setItem("erCenBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erCenQuizMake(st.tab);
        erCenRefresh();
      }
      function erCenQuizStop() {
        erCenState().quiz = null;
        erCenRefresh();
      }
      /* Antariksh kendra (14 Dec 2026): SSC / RRB general
         awareness mein ISRO mission, prakshepan yaan,
         kendra aur vyakti seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erEnvBest mein). Kisi site se copy nahi. English
         mode mein angrezi, Hindi leak nahi. */
      var ER_ENV_TABS = [["divas", "पर्यावरण दिवस", "Environment Days"], ["samjhauta", "समझौते व सम्मेलन", "Agreements & Summits"], ["pradushan", "प्रदूषण व जलवायु", "Pollution & Climate"], ["sanrakshan", "संरक्षण व कानून", "Conservation & Law"]];
      var ER_ENV = {"divas": [["विश्व पर्यावरण दिवस", "World Environment Day", "5 जून — 1972 के स्टॉकहोम सम्मेलन की याद में", "5 June — marking the 1972 Stockholm Conference"], ["विश्व आर्द्रभूमि दिवस", "World Wetlands Day", "2 फरवरी — 1971 के रामसर समझौते की तिथि", "2 February — date of the 1971 Ramsar Convention"], ["विश्व जल दिवस", "World Water Day", "22 मार्च", "22 March"], ["पृथ्वी दिवस", "Earth Day", "22 अप्रैल", "22 April"], ["अंतरराष्ट्रीय जैव विविधता दिवस", "International Day for Biological Diversity", "22 मई", "22 May"], ["विश्व महासागर दिवस", "World Oceans Day", "8 जून", "8 June"], ["विश्व मरुस्थलीकरण रोकथाम दिवस", "Desertification Day", "17 जून — मरुस्थलीकरण व सूखा रोकथाम दिवस", "17 June — Day to Combat Desertification and Drought"], ["ओज़ोन परत संरक्षण दिवस", "Ozone Layer Day", "16 सितंबर — मॉन्ट्रियल प्रोटोकॉल की याद में", "16 September — marking the Montreal Protocol"], ["विश्व वन्यजीव दिवस", "World Wildlife Day", "3 मार्च", "3 March"], ["अंतरराष्ट्रीय वन दिवस", "International Day of Forests", "21 मार्च", "21 March"], ["विश्व मौसम विज्ञान दिवस", "World Meteorological Day", "23 मार्च", "23 March"], ["अंतरराष्ट्रीय बाघ दिवस", "International Tiger Day", "29 जुलाई", "29 July"], ["विश्व हाथी दिवस", "World Elephant Day", "12 अगस्त", "12 August"], ["विश्व मृदा दिवस", "World Soil Day", "5 दिसंबर", "5 December"], ["राष्ट्रीय प्रदूषण नियंत्रण दिवस", "National Pollution Control Day", "2 दिसंबर — भोपाल गैस त्रासदी की याद में", "2 December — in memory of the Bhopal gas tragedy"]], "samjhauta": [["रामसर समझौता", "Ramsar Convention", "1971, रामसर (ईरान) — आर्द्रभूमियों के संरक्षण के लिए", "1971, Ramsar (Iran) — for wetland conservation"], ["स्टॉकहोम सम्मेलन", "Stockholm Conference", "1972 — पर्यावरण पर पहला विश्व सम्मेलन, UNEP बना", "1972 — first world conference on environment, UNEP created"], ["CITES समझौता", "CITES", "1973, वाशिंगटन — संकटग्रस्त प्रजातियों के व्यापार पर नियंत्रण", "1973, Washington — controls trade in endangered species"], ["मॉन्ट्रियल प्रोटोकॉल", "Montreal Protocol", "1987 — ओज़ोन परत को नुकसान पहुँचाने वाले पदार्थों पर रोक", "1987 — phases out ozone-depleting substances"], ["बेसल समझौता", "Basel Convention", "1989 — खतरनाक अपशिष्ट के सीमा-पार आवागमन पर नियंत्रण", "1989 — controls transboundary movement of hazardous waste"], ["पृथ्वी शिखर सम्मेलन", "Earth Summit", "1992, रियो डी जेनेरो — एजेंडा 21 अपनाया गया", "1992, Rio de Janeiro — Agenda 21 adopted"], ["UNFCCC", "UNFCCC", "1992 — जलवायु परिवर्तन पर संयुक्त राष्ट्र ढाँचा समझौता", "1992 — UN Framework Convention on Climate Change"], ["जैव विविधता समझौता", "Convention on Biological Diversity", "1992, रियो — जैव विविधता संरक्षण के लिए", "1992, Rio — for conservation of biological diversity"], ["क्योटो प्रोटोकॉल", "Kyoto Protocol", "1997 — विकसित देशों पर बाध्यकारी उत्सर्जन कटौती लक्ष्य", "1997 — binding emission cuts for developed countries"], ["पेरिस समझौता", "Paris Agreement", "2015 — ताप वृद्धि 2°C से काफी नीचे रखने का लक्ष्य", "2015 — keep warming well below 2°C"], ["मिनामाता समझौता", "Minamata Convention", "2013 — पारे (मरकरी) के उपयोग पर नियंत्रण", "2013 — controls the use of mercury"], ["किगाली संशोधन", "Kigali Amendment", "2016 — मॉन्ट्रियल प्रोटोकॉल में HFC घटाने का संशोधन", "2016 — amendment to phase down HFCs"], ["UNEP मुख्यालय", "UNEP Headquarters", "नैरोबी, केन्या", "Nairobi, Kenya"], ["IPCC स्थापना", "IPCC Founded", "1988 — WMO और UNEP ने मिलकर बनाई", "1988 — created by WMO and UNEP"], ["सतत विकास लक्ष्य", "Sustainable Development Goals", "2015 में 17 लक्ष्य अपनाए गए, अवधि 2030 तक", "17 goals adopted in 2015, to be met by 2030"]], "pradushan": [["ग्रीनहाउस गैसें", "Greenhouse Gases", "कार्बन डाइऑक्साइड, मीथेन, नाइट्रस ऑक्साइड प्रमुख हैं", "Carbon dioxide, methane and nitrous oxide are the main ones"], ["सबसे अधिक ग्रीनहाउस गैस", "Most Abundant Greenhouse Gas", "जलवाष्प — वायुमंडल में सबसे अधिक मात्रा में", "Water vapour — most abundant in the atmosphere"], ["ओज़ोन परत का स्थान", "Ozone Layer Location", "समताप मंडल (स्ट्रैटोस्फीयर) में पाई जाती है", "Found in the stratosphere"], ["ओज़ोन छिद्र", "Ozone Hole", "अंटार्कटिका के ऊपर सबसे अधिक देखा गया", "Seen most prominently over Antarctica"], ["अम्ल वर्षा का कारण", "Cause of Acid Rain", "सल्फर डाइऑक्साइड और नाइट्रोजन ऑक्साइड गैसें", "Sulphur dioxide and nitrogen oxide gases"], ["AQI का पूरा नाम", "AQI Full Form", "वायु गुणवत्ता सूचकांक (Air Quality Index)", "Air Quality Index"], ["PM2.5", "PM2.5", "2.5 माइक्रोमीटर या उससे छोटे सूक्ष्म कण", "Fine particles of 2.5 micrometres or smaller"], ["यूट्रोफिकेशन", "Eutrophication", "जल में पोषक तत्व बढ़ने से शैवाल की अत्यधिक वृद्धि", "Excess algae growth from nutrient enrichment in water"], ["BOD", "BOD", "जैव रासायनिक ऑक्सीजन माँग — जल प्रदूषण का माप", "Biochemical Oxygen Demand — a measure of water pollution"], ["मिनामाता रोग", "Minamata Disease", "पारे (मरकरी) के प्रदूषण से होने वाला रोग", "Disease caused by mercury pollution"], ["इटाई-इटाई रोग", "Itai-Itai Disease", "कैडमियम प्रदूषण से होने वाला रोग", "Disease caused by cadmium pollution"], ["भोपाल गैस त्रासदी", "Bhopal Gas Tragedy", "1984 — मिथाइल आइसोसाइनेट गैस का रिसाव", "1984 — leak of methyl isocyanate gas"], ["ध्वनि प्रदूषण की इकाई", "Unit of Sound", "डेसीबल (dB) में मापा जाता है", "Measured in decibels (dB)"], ["कार्बन पदचिह्न", "Carbon Footprint", "किसी गतिविधि से कुल ग्रीनहाउस गैस उत्सर्जन का माप", "Measure of total greenhouse gas emissions from an activity"], ["एल नीनो", "El Nino", "प्रशांत महासागर के जल का असामान्य गर्म होना", "Unusual warming of Pacific Ocean waters"]], "sanrakshan": [["पर्यावरण संरक्षण अधिनियम", "Environment Protection Act", "1986 — भोपाल त्रासदी के बाद बना", "1986 — enacted after the Bhopal tragedy"], ["वन्यजीव संरक्षण अधिनियम", "Wildlife Protection Act", "1972 — वन्यजीवों के संरक्षण का कानून", "1972 — law for protection of wildlife"], ["वन संरक्षण अधिनियम", "Forest Conservation Act", "1980 — वनों की कटाई पर नियंत्रण", "1980 — controls diversion of forest land"], ["जल प्रदूषण अधिनियम", "Water Pollution Act", "1974 — जल प्रदूषण रोकथाम व नियंत्रण", "1974 — prevention and control of water pollution"], ["वायु प्रदूषण अधिनियम", "Air Pollution Act", "1981 — वायु प्रदूषण रोकथाम व नियंत्रण", "1981 — prevention and control of air pollution"], ["राष्ट्रीय हरित अधिकरण", "National Green Tribunal", "2010 में स्थापित, मुख्यालय नई दिल्ली", "Established in 2010, headquarters New Delhi"], ["चिपको आंदोलन", "Chipko Movement", "1973, उत्तराखंड — पेड़ों से लिपटकर कटाई रोकी गई", "1973, Uttarakhand — hugging trees to stop felling"], ["प्रोजेक्ट टाइगर", "Project Tiger", "1973 में शुरू — बाघ संरक्षण कार्यक्रम", "Launched in 1973 — tiger conservation programme"], ["प्रोजेक्ट एलिफेंट", "Project Elephant", "1992 में शुरू — हाथी संरक्षण कार्यक्रम", "Launched in 1992 — elephant conservation programme"], ["भारत का पहला राष्ट्रीय उद्यान", "India's First National Park", "जिम कॉर्बेट राष्ट्रीय उद्यान, 1936 में स्थापित", "Jim Corbett National Park, established in 1936"], ["सबसे बड़ा राष्ट्रीय उद्यान", "Largest National Park", "हेमिस राष्ट्रीय उद्यान, लद्दाख", "Hemis National Park, Ladakh"], ["चिल्का झील", "Chilika Lake", "ओडिशा — भारत की सबसे बड़ी तटीय लैगून झील", "Odisha — India's largest coastal lagoon"], ["पश्चिमी घाट", "Western Ghats", "विश्व जैव विविधता हॉटस्पॉटों में से एक", "One of the world's biodiversity hotspots"], ["राष्ट्रीय वन नीति लक्ष्य", "National Forest Policy Target", "देश के 33% भूभाग पर वन व वृक्ष आवरण का लक्ष्य", "Target of 33% forest and tree cover of land area"], ["अनुच्छेद 48A", "Article 48A", "पर्यावरण संरक्षण राज्य के नीति निदेशक तत्वों में है", "Environment protection is in the Directive Principles"]]};
      function erEnvState() {
        if (!window.__erEnv) window.__erEnv = { tab: "divas", quiz: null };
        return window.__erEnv;
      }
      function erEnvBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erEnvBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erEnvQuizMake(tab) {
        var list = ER_ENV[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erEnvQuizHtml() {
        var st = erEnvState(), qz = st.quiz;
        if (!qz) {
          var best = erEnvBest();
          return '<button type="button" data-env-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-env-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "samjhauta"
          ? erST("इस समझौते या सम्मेलन का सही विवरण चुनो:", "Choose the correct detail for this agreement or summit:")
          : st.tab === "pradushan"
          ? erST("इस प्रदूषण या जलवायु तथ्य का सही विवरण चुनो:", "Choose the correct detail for this pollution or climate fact:")
          : st.tab === "sanrakshan"
          ? erST("इस संरक्षण तथ्य का सही विवरण चुनो:", "Choose the correct detail for this conservation fact:")
          : erST("इस पर्यावरण दिवस की सही तिथि या विवरण चुनो:", "Choose the correct date or detail for this environment day:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-env-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erEnvHtml() {
        var st = erEnvState();
        var tabs = ER_ENV_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-env-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_ENV[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-env-card" data-home-extra aria-label="' +
          erST("🌿 पर्यावरण केंद्र", "Environment Centre") + '">' +
          "<h2>" + erST("🌿 पर्यावरण केंद्र", "Environment Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में पर्यावरण दिवस, रामसर-क्योटो-पेरिस समझौते और संरक्षण कानून सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Environment days, the Ramsar, Kyoto and Paris agreements and conservation laws are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-env-quiz" style="margin-top:14px">' +
          erEnvQuizHtml() + "</div></section>";
      }
      function erEnvRefresh() {
        var card = document.getElementById("er-env-card");
        if (card) card.outerHTML = erEnvHtml();
      }
      function erEnvQuizStart() {
        var st = erEnvState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erEnvQuizMake(st.tab) };
        erEnvRefresh();
      }
      function erEnvQuizAnswer(val) {
        var st = erEnvState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erEnvBest()) {
            try {
              localStorage.setItem("erEnvBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erEnvQuizMake(st.tab);
        erEnvRefresh();
      }
      function erEnvQuizStop() {
        erEnvState().quiz = null;
        erEnvRefresh();
      }
      /* Antariksh kendra (14 Dec 2026): SSC / RRB general
         awareness mein ISRO mission, prakshepan yaan,
         kendra aur vyakti seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erAgrBest mein). Kisi site se copy nahi. English
         mode mein angrezi, Hindi leak nahi. */
      var ER_AGR_TABS = [["fasal", "फसल ऋतुएँ", "Crop Seasons"], ["kranti", "कृषि क्रांतियाँ", "Farm Revolutions"], ["yojana", "किसान योजनाएँ", "Farmer Schemes"], ["sanstha", "संस्थाएँ व तथ्य", "Institutes & Facts"]];
      var ER_AGR = {"fasal": [["खरीफ़ फसलें", "Kharif Crops", "मानसून में बोई जाती हैं (जून-जुलाई), कटाई सितंबर-अक्टूबर", "Sown with the monsoon (June-July), harvested September-October"], ["रबी फसलें", "Rabi Crops", "सर्दी में बोई जाती हैं (अक्टूबर-दिसंबर), कटाई मार्च-अप्रैल", "Sown in winter (October-December), harvested March-April"], ["ज़ायद फसलें", "Zaid Crops", "रबी और खरीफ़ के बीच की गर्मी की फसलें (मार्च-जून)", "Summer crops between rabi and kharif (March-June)"], ["धान", "Paddy", "खरीफ़ की मुख्य फसल, अधिक पानी चाहिए", "Main kharif crop, needs plenty of water"], ["गेहूँ", "Wheat", "रबी की मुख्य फसल, पंजाब-हरियाणा प्रमुख उत्पादक", "Main rabi crop, Punjab and Haryana are leading producers"], ["कपास", "Cotton", "खरीफ़ की नकदी फसल, काली मिट्टी उपयुक्त", "Kharif cash crop, black soil suits it best"], ["गन्ना", "Sugarcane", "उत्तर प्रदेश सबसे बड़ा उत्पादक राज्य", "Uttar Pradesh is the largest producing state"], ["चाय", "Tea", "असम सबसे बड़ा उत्पादक, ढलान वाली भूमि चाहिए", "Assam is the largest producer, needs sloping land"], ["कॉफ़ी", "Coffee", "कर्नाटक सबसे बड़ा उत्पादक राज्य", "Karnataka is the largest producing state"], ["जूट", "Jute", "पश्चिम बंगाल प्रमुख उत्पादक, 'सुनहरा रेशा' कहलाता है", "West Bengal leads, called the golden fibre"], ["मूँगफली", "Groundnut", "खरीफ़ तिलहन, गुजरात प्रमुख उत्पादक", "Kharif oilseed, Gujarat is a leading producer"], ["सोयाबीन", "Soybean", "मध्य प्रदेश प्रमुख उत्पादक, खरीफ़ तिलहन", "Madhya Pradesh leads, a kharif oilseed"], ["सरसों", "Mustard", "रबी तिलहन, राजस्थान प्रमुख उत्पादक", "Rabi oilseed, Rajasthan is the leading producer"], ["आम", "Mango", "भारत का राष्ट्रीय फल, उत्तर प्रदेश प्रमुख उत्पादक", "National fruit of India, Uttar Pradesh leads production"], ["केला", "Banana", "तमिलनाडु और आंध्र प्रदेश प्रमुख उत्पादक राज्य", "Tamil Nadu and Andhra Pradesh are leading producers"]], "kranti": [["हरित क्रांति", "Green Revolution", "1960 के दशक में उच्च उपज वाले बीजों से गेहूँ-धान उत्पादन बढ़ा", "1960s rise in wheat and rice output from high-yielding seeds"], ["एम. एस. स्वामीनाथन", "M. S. Swaminathan", "भारत में हरित क्रांति के जनक कहलाते हैं", "Called the father of India's Green Revolution"], ["नॉर्मन बोरलॉग", "Norman Borlaug", "हरित क्रांति के विश्व जनक, नोबेल शांति पुरस्कार मिला", "Father of the Green Revolution worldwide, Nobel Peace Prize winner"], ["श्वेत क्रांति", "White Revolution", "दुग्ध उत्पादन बढ़ाने का अभियान, ऑपरेशन फ्लड 1970 से शुरू", "Campaign to raise milk output, Operation Flood began in 1970"], ["वर्गीज़ कुरियन", "Verghese Kurien", "भारत के 'मिल्कमैन', अमूल सहकारी मॉडल के निर्माता", "India's Milkman, builder of the Amul cooperative model"], ["नीली क्रांति", "Blue Revolution", "मत्स्य पालन और मछली उत्पादन से जुड़ी है", "Linked to fisheries and fish production"], ["पीली क्रांति", "Yellow Revolution", "तिलहन उत्पादन बढ़ाने से जुड़ी है", "Linked to raising oilseed production"], ["गुलाबी क्रांति", "Pink Revolution", "प्याज़ और झींगा उत्पादन से जुड़ी है", "Linked to onion and prawn production"], ["लाल क्रांति", "Red Revolution", "टमाटर और मांस उत्पादन से जुड़ी है", "Linked to tomato and meat production"], ["रजत क्रांति", "Silver Revolution", "अंडा उत्पादन बढ़ाने से जुड़ी है", "Linked to raising egg production"], ["सुनहरी क्रांति", "Golden Revolution", "फल और शहद उत्पादन से जुड़ी है", "Linked to fruit and honey production"], ["भूरी क्रांति", "Brown Revolution", "चमड़ा और कोको उत्पादन से जुड़ी है", "Linked to leather and cocoa production"], ["काली क्रांति", "Black Revolution", "पेट्रोलियम उत्पादन से जुड़ी है", "Linked to petroleum production"], ["सदाबहार क्रांति", "Evergreen Revolution", "टिकाऊ कृषि उत्पादन का लक्ष्य, स्वामीनाथन ने शब्द दिया", "Goal of sustainable farm output, term given by Swaminathan"], ["ऑपरेशन फ्लड", "Operation Flood", "1970 में NDDB द्वारा शुरू दुग्ध विकास कार्यक्रम", "Milk development programme launched by NDDB in 1970"]], "yojana": [["PM-KISAN", "PM-KISAN", "2019 से किसान परिवारों को सालाना ₹6,000 तीन किस्तों में", "Since 2019, ₹6,000 a year to farm families in three instalments"], ["प्रधानमंत्री फसल बीमा योजना", "PM Fasal Bima Yojana", "2016 से फसल बीमा, खरीफ़ प्रीमियम 2 प्रतिशत", "Crop insurance since 2016, kharif premium 2 percent"], ["किसान क्रेडिट कार्ड", "Kisan Credit Card", "1998 से किसानों को अल्पकालिक ऋण सुविधा", "Short-term crop credit facility for farmers since 1998"], ["मृदा स्वास्थ्य कार्ड", "Soil Health Card", "2015 से मिट्टी की जाँच कर उर्वरक सलाह दी जाती है", "Since 2015, soil testing with fertiliser advice"], ["e-NAM", "e-NAM", "2016 से मंडियों को जोड़ने वाला ऑनलाइन व्यापार पोर्टल", "Online trading portal linking mandis since 2016"], ["PM कृषि सिंचाई योजना", "PM Krishi Sinchayee Yojana", "'हर खेत को पानी' और 'प्रति बूंद अधिक फसल' इसका लक्ष्य है", "Aims at water to every field and more crop per drop"], ["न्यूनतम समर्थन मूल्य", "Minimum Support Price", "सरकार द्वारा घोषित मूल्य जिस पर फसल खरीदी जाती है", "Government-announced price at which crops are procured"], ["CACP", "CACP", "कृषि लागत एवं मूल्य आयोग MSP की सिफ़ारिश करता है", "Commission for Agricultural Costs and Prices recommends MSP"], ["राष्ट्रीय खाद्य सुरक्षा अधिनियम", "National Food Security Act", "2013 का कानून, पात्र व्यक्ति को प्रति माह 5 किलो अनाज", "2013 law, 5 kg grain per eligible person per month"], ["किसान सम्मान निधि किस्त", "PM-KISAN Instalment", "हर किस्त ₹2,000 की, साल में तीन बार सीधे खाते में", "Each instalment is ₹2,000, thrice a year directly to the account"], ["परंपरागत कृषि विकास योजना", "Paramparagat Krishi Vikas Yojana", "जैविक खेती को बढ़ावा देने की योजना", "Scheme promoting organic farming"], ["राष्ट्रीय कृषि विकास योजना", "Rashtriya Krishi Vikas Yojana", "2007 से राज्यों को कृषि विकास हेतु सहायता", "Since 2007, support to states for farm development"], ["प्रधानमंत्री किसान मानधन योजना", "PM Kisan Maandhan Yojana", "छोटे किसानों के लिए 60 वर्ष बाद पेंशन योजना", "Pension scheme for small farmers after age 60"], ["कृषि उड़ान योजना", "Krishi Udan Scheme", "हवाई मार्ग से कृषि उपज ढुलाई में सहायता", "Support for moving farm produce by air"], ["SMAM योजना", "SMAM Scheme", "कृषि यंत्रीकरण पर उप-मिशन, मशीनों पर अनुदान", "Sub-mission on agricultural mechanisation, subsidy on machines"]], "sanstha": [["ICAR", "ICAR", "भारतीय कृषि अनुसंधान परिषद, मुख्यालय नई दिल्ली", "Indian Council of Agricultural Research, headquarters New Delhi"], ["NABARD", "NABARD", "1982 में स्थापित, कृषि व ग्रामीण ऋण का शीर्ष बैंक", "Set up in 1982, apex bank for farm and rural credit"], ["FCI", "FCI", "भारतीय खाद्य निगम, 1965 में स्थापित", "Food Corporation of India, established in 1965"], ["NDDB", "NDDB", "राष्ट्रीय डेयरी विकास बोर्ड, मुख्यालय आनंद (गुजरात)", "National Dairy Development Board, headquarters Anand, Gujarat"], ["IARI", "IARI", "भारतीय कृषि अनुसंधान संस्थान, पूसा (नई दिल्ली)", "Indian Agricultural Research Institute, Pusa, New Delhi"], ["कृषि गणना", "Agriculture Census", "हर 5 वर्ष में होती है, पहली 1970-71 में हुई", "Held every 5 years, the first was in 1970-71"], ["भूदान आंदोलन", "Bhoodan Movement", "1951 में विनोबा भावे ने पोचमपल्ली से शुरू किया", "Started by Vinoba Bhave in 1951 from Pochampally"], ["सहकारी आंदोलन शुरुआत", "Cooperative Movement Start", "भारत में 1904 के सहकारी ऋण समिति अधिनियम से शुरू", "Began in India with the Cooperative Credit Societies Act of 1904"], ["कृषि दिवस", "National Farmers Day", "23 दिसंबर, चौधरी चरण सिंह के जन्मदिन पर", "23 December, on Chaudhary Charan Singh's birthday"], ["विश्व खाद्य दिवस", "World Food Day", "16 अक्टूबर को मनाया जाता है", "Observed on 16 October"], ["FAO मुख्यालय", "FAO Headquarters", "रोम, इटली में स्थित है", "Located in Rome, Italy"], ["भारत का सबसे बड़ा दुग्ध उत्पादक", "Largest Milk Producer", "भारत विश्व का सबसे बड़ा दुग्ध उत्पादक देश है", "India is the world's largest milk producing country"], ["सबसे अधिक सिंचित राज्य", "Most Irrigated State", "पंजाब में सिंचित क्षेत्र का प्रतिशत सबसे अधिक है", "Punjab has the highest share of irrigated area"], ["काली मिट्टी", "Black Soil", "कपास के लिए सर्वोत्तम, दक्कन पठार में मिलती है", "Best for cotton, found in the Deccan plateau"], ["जलोढ़ मिट्टी", "Alluvial Soil", "नदियों द्वारा लाई गई सबसे उपजाऊ मिट्टी", "Most fertile soil brought by rivers"]]};
      function erAgrState() {
        if (!window.__erAgr) window.__erAgr = { tab: "fasal", quiz: null };
        return window.__erAgr;
      }
      function erAgrBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erAgrBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erAgrQuizMake(tab) {
        var list = ER_AGR[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erAgrQuizHtml() {
        var st = erAgrState(), qz = st.quiz;
        if (!qz) {
          var best = erAgrBest();
          return '<button type="button" data-agr-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-agr-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "kranti"
          ? erST("इस कृषि क्रांति या व्यक्ति का सही विवरण चुनो:", "Choose the correct detail for this farm revolution or person:")
          : st.tab === "yojana"
          ? erST("इस किसान योजना का सही विवरण चुनो:", "Choose the correct detail for this farmer scheme:")
          : st.tab === "sanstha"
          ? erST("इस संस्था या तथ्य का सही विवरण चुनो:", "Choose the correct detail for this institute or fact:")
          : erST("इस फसल का सही विवरण चुनो:", "Choose the correct detail for this crop:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-agr-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erAgrHtml() {
        var st = erAgrState();
        var tabs = ER_AGR_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-agr-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_AGR[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-agr-card" data-home-extra aria-label="' +
          erST("🌾 फसल-ऋतु केंद्र", "Crop Seasons Centre") + '">' +
          "<h2>" + erST("🌾 फसल-ऋतु केंद्र", "Crop Seasons Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में फसल ऋतुएँ, हरित-श्वेत क्रांति और PM-KISAN जैसी योजनाएँ सीधे पूछी जाती हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Crop seasons, the Green and White Revolutions and schemes like PM-KISAN are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-agr-quiz" style="margin-top:14px">' +
          erAgrQuizHtml() + "</div></section>";
      }
      function erAgrRefresh() {
        var card = document.getElementById("er-agr-card");
        if (card) card.outerHTML = erAgrHtml();
      }
      function erAgrQuizStart() {
        var st = erAgrState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erAgrQuizMake(st.tab) };
        erAgrRefresh();
      }
      function erAgrQuizAnswer(val) {
        var st = erAgrState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erAgrBest()) {
            try {
              localStorage.setItem("erAgrBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erAgrQuizMake(st.tab);
        erAgrRefresh();
      }
      function erAgrQuizStop() {
        erAgrState().quiz = null;
        erAgrRefresh();
      }
      /* Antariksh kendra (14 Dec 2026): SSC / RRB general
         awareness mein ISRO mission, prakshepan yaan,
         kendra aur vyakti seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erArtBest mein). Kisi site se copy nahi. English
         mode mein angrezi, Hindi leak nahi. */
      var ER_ART_TABS = [["nritya", "शास्त्रीय व लोक नृत्य", "Classical & Folk Dance"], ["vadya", "वाद्य व संगीतकार", "Instruments & Musicians"], ["tyohar", "त्योहार व मेले", "Festivals & Fairs"], ["kala", "चित्रकला व शिल्प", "Painting & Craft"]];
      var ER_ART = {"nritya": [["भरतनाट्यम", "Bharatanatyam", "तमिलनाडु का शास्त्रीय नृत्य, मंदिर परंपरा से जुड़ा", "Classical dance of Tamil Nadu, linked to temple tradition"], ["कथक", "Kathak", "उत्तर भारत का शास्त्रीय नृत्य, 'कथा कहने' से नाम पड़ा", "Classical dance of north India, named from storytelling"], ["कथकली", "Kathakali", "केरल का नृत्य-नाटक, भारी मेकअप और वेशभूषा", "Dance-drama of Kerala with heavy makeup and costume"], ["कुचिपुड़ी", "Kuchipudi", "आंध्र प्रदेश का शास्त्रीय नृत्य-नाटक", "Classical dance-drama of Andhra Pradesh"], ["ओडिसी", "Odissi", "ओडिशा का शास्त्रीय नृत्य, त्रिभंग मुद्रा प्रसिद्ध", "Classical dance of Odisha, known for the tribhanga pose"], ["मणिपुरी", "Manipuri", "मणिपुर का शास्त्रीय नृत्य, रास लीला पर आधारित", "Classical dance of Manipur based on Raas Leela"], ["मोहिनीअट्टम", "Mohiniyattam", "केरल का शास्त्रीय नृत्य, लास्य भाव प्रधान", "Classical dance of Kerala with graceful lasya movements"], ["सत्त्रिया", "Sattriya", "असम का शास्त्रीय नृत्य, शंकरदेव ने शुरू किया", "Classical dance of Assam started by Sankardev"], ["भांगड़ा", "Bhangra", "पंजाब का लोक नृत्य, फ़सल कटाई से जुड़ा", "Folk dance of Punjab linked to harvest"], ["गरबा", "Garba", "गुजरात का लोक नृत्य, नवरात्रि में किया जाता है", "Folk dance of Gujarat performed during Navratri"], ["घूमर", "Ghoomar", "राजस्थान का लोक नृत्य, घेरदार घाघरा पहनकर", "Folk dance of Rajasthan performed in flared skirts"], ["लावणी", "Lavani", "महाराष्ट्र का लोक नृत्य-गीत रूप", "Folk dance-song form of Maharashtra"], ["बिहू नृत्य", "Bihu Dance", "असम का लोक नृत्य, वसंत ऋतु में होता है", "Folk dance of Assam performed in spring"], ["यक्षगान", "Yakshagana", "कर्नाटक का पारंपरिक नृत्य-नाटक रूप", "Traditional dance-drama form of Karnataka"], ["छऊ", "Chhau", "झारखंड, ओडिशा व बंगाल का मुखौटा नृत्य", "Masked dance of Jharkhand, Odisha and Bengal"]], "vadya": [["सितार", "Sitar", "पंडित रविशंकर इसके विश्व प्रसिद्ध वादक थे", "Pandit Ravi Shankar was its world-famous player"], ["सरोद", "Sarod", "उस्ताद अमजद अली ख़ान प्रसिद्ध वादक हैं", "Ustad Amjad Ali Khan is a famous player"], ["तबला", "Tabla", "उस्ताद ज़ाकिर हुसैन प्रसिद्ध वादक थे", "Ustad Zakir Hussain was a famous player"], ["शहनाई", "Shehnai", "उस्ताद बिस्मिल्लाह ख़ान प्रसिद्ध वादक थे", "Ustad Bismillah Khan was a famous player"], ["बाँसुरी", "Bansuri", "पंडित हरिप्रसाद चौरसिया प्रसिद्ध वादक हैं", "Pandit Hariprasad Chaurasia is a famous player"], ["संतूर", "Santoor", "पंडित शिवकुमार शर्मा प्रसिद्ध वादक थे", "Pandit Shivkumar Sharma was a famous player"], ["वीणा", "Veena", "कर्नाटक संगीत का प्रमुख तंतु वाद्य", "Main string instrument of Carnatic music"], ["मृदंगम", "Mridangam", "कर्नाटक संगीत का प्रमुख ताल वाद्य", "Main percussion instrument of Carnatic music"], ["पखावज", "Pakhawaj", "ध्रुपद गायन के साथ बजने वाला ताल वाद्य", "Percussion instrument played with dhrupad singing"], ["सारंगी", "Sarangi", "गायन की संगत में बजने वाला तंतु वाद्य", "String instrument used to accompany singing"], ["हिंदुस्तानी संगीत", "Hindustani Music", "उत्तर भारत की शास्त्रीय संगीत परंपरा, घराना पद्धति", "North Indian classical tradition with the gharana system"], ["कर्नाटक संगीत", "Carnatic Music", "दक्षिण भारत की शास्त्रीय संगीत परंपरा, कृति प्रधान", "South Indian classical tradition centred on kritis"], ["नाट्यशास्त्र", "Natyashastra", "भरत मुनि द्वारा रचित नाट्य व नृत्य का ग्रंथ", "Treatise on drama and dance by Bharata Muni"], ["संगीत नाटक अकादमी", "Sangeet Natak Akademi", "1952 में स्थापित, मुख्यालय नई दिल्ली", "Established in 1952, headquarters in New Delhi"], ["लता मंगेशकर", "Lata Mangeshkar", "'स्वर कोकिला' कहलाती हैं, भारत रत्न मिला", "Called the Nightingale of India, received the Bharat Ratna"]], "tyohar": [["पोंगल", "Pongal", "तमिलनाडु का फ़सल त्योहार, जनवरी में मनाया जाता है", "Harvest festival of Tamil Nadu celebrated in January"], ["ओणम", "Onam", "केरल का त्योहार, वल्लमकली नौका दौड़ होती है", "Festival of Kerala with the Vallamkali boat race"], ["बिहू", "Bihu", "असम का फ़सल त्योहार, साल में तीन बार", "Harvest festival of Assam held three times a year"], ["लोहड़ी", "Lohri", "पंजाब का त्योहार, जनवरी में अलाव जलाकर", "Festival of Punjab celebrated with bonfires in January"], ["बैसाखी", "Baisakhi", "पंजाब में फ़सल कटाई और खालसा स्थापना दिवस", "Harvest festival in Punjab and Khalsa foundation day"], ["दुर्गा पूजा", "Durga Puja", "पश्चिम बंगाल का प्रमुख त्योहार, शारदीय नवरात्रि में", "Major festival of West Bengal during Sharad Navratri"], ["छठ पूजा", "Chhath Puja", "बिहार व पूर्वी उत्तर प्रदेश में सूर्य उपासना का पर्व", "Sun worship festival in Bihar and eastern Uttar Pradesh"], ["हॉर्नबिल महोत्सव", "Hornbill Festival", "नागालैंड का सांस्कृतिक महोत्सव, दिसंबर में", "Cultural festival of Nagaland held in December"], ["कुंभ मेला", "Kumbh Mela", "हरिद्वार, प्रयागराज, उज्जैन व नाशिक में बारी-बारी से", "Held in rotation at Haridwar, Prayagraj, Ujjain and Nashik"], ["पुष्कर मेला", "Pushkar Fair", "राजस्थान के अजमेर ज़िले में ऊँट मेला", "Camel fair in Ajmer district of Rajasthan"], ["गणेश चतुर्थी", "Ganesh Chaturthi", "महाराष्ट्र में विशेष धूम से मनाया जाता है", "Celebrated with special fervour in Maharashtra"], ["रथ यात्रा", "Rath Yatra", "पुरी, ओडिशा में भगवान जगन्नाथ की यात्रा", "Journey of Lord Jagannath at Puri, Odisha"], ["मकर संक्रांति", "Makar Sankranti", "सूर्य के उत्तरायण होने पर मनाया जाने वाला पर्व", "Festival marking the sun moving northward"], ["तीज", "Teej", "राजस्थान व उत्तर भारत में वर्षा ऋतु का त्योहार", "Monsoon festival in Rajasthan and north India"], ["बुद्ध पूर्णिमा", "Buddha Purnima", "भगवान बुद्ध के जन्म का पर्व, वैशाख पूर्णिमा को", "Festival of Lord Buddha's birth on Vaishakh Purnima"]], "kala": [["मधुबनी चित्रकला", "Madhubani Painting", "बिहार के मिथिला क्षेत्र की लोक चित्रकला", "Folk painting of the Mithila region of Bihar"], ["वारली चित्रकला", "Warli Painting", "महाराष्ट्र की जनजातीय चित्रकला, सफ़ेद आकृतियाँ", "Tribal painting of Maharashtra with white figures"], ["पट्टचित्र", "Pattachitra", "ओडिशा की पारंपरिक कपड़ा चित्रकला", "Traditional cloth painting of Odisha"], ["कलमकारी", "Kalamkari", "आंध्र प्रदेश व तेलंगाना की हस्त चित्रित कला", "Hand-painted art of Andhra Pradesh and Telangana"], ["गोंड चित्रकला", "Gond Painting", "मध्य प्रदेश की जनजातीय चित्रकला", "Tribal painting of Madhya Pradesh"], ["फड़ चित्रकला", "Phad Painting", "राजस्थान की लंबी कपड़ा चित्र परंपरा", "Long cloth scroll painting tradition of Rajasthan"], ["तंजौर चित्रकला", "Tanjore Painting", "तमिलनाडु की सोने की परत वाली चित्रकला", "Gold-foil painting tradition of Tamil Nadu"], ["कांगड़ा चित्रकला", "Kangra Painting", "हिमाचल प्रदेश की पहाड़ी लघु चित्रकला", "Pahari miniature painting of Himachal Pradesh"], ["अजंता गुफाएँ", "Ajanta Caves", "महाराष्ट्र में बौद्ध भित्ति चित्रों के लिए प्रसिद्ध", "Famous in Maharashtra for Buddhist wall paintings"], ["एलोरा गुफाएँ", "Ellora Caves", "महाराष्ट्र में कैलाश मंदिर एक ही चट्टान से कटा है", "Kailasa temple in Maharashtra cut from a single rock"], ["खजुराहो मंदिर", "Khajuraho Temples", "मध्य प्रदेश में चंदेल काल के मंदिर समूह", "Temple group of the Chandela period in Madhya Pradesh"], ["कोणार्क सूर्य मंदिर", "Konark Sun Temple", "ओडिशा में रथ के आकार का सूर्य मंदिर", "Chariot-shaped Sun temple in Odisha"], ["चिकनकारी", "Chikankari", "लखनऊ, उत्तर प्रदेश की प्रसिद्ध कढ़ाई कला", "Famous embroidery art of Lucknow, Uttar Pradesh"], ["बंधेज", "Bandhej", "राजस्थान व गुजरात की बाँधकर रंगने की कला", "Tie-and-dye art of Rajasthan and Gujarat"], ["पश्मीना", "Pashmina", "कश्मीर की प्रसिद्ध महीन ऊनी शाल कला", "Famous fine woollen shawl craft of Kashmir"]]};
      function erArtState() {
        if (!window.__erArt) window.__erArt = { tab: "nritya", quiz: null };
        return window.__erArt;
      }
      function erArtBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erArtBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erArtQuizMake(tab) {
        var list = ER_ART[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erArtQuizHtml() {
        var st = erArtState(), qz = st.quiz;
        if (!qz) {
          var best = erArtBest();
          return '<button type="button" data-art-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-art-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "vadya"
          ? erST("इस वाद्य या संगीत तथ्य का सही विवरण चुनो:", "Choose the correct detail for this instrument or music fact:")
          : st.tab === "tyohar"
          ? erST("इस त्योहार या मेले का सही विवरण चुनो:", "Choose the correct detail for this festival or fair:")
          : st.tab === "kala"
          ? erST("इस चित्रकला या शिल्प का सही विवरण चुनो:", "Choose the correct detail for this painting or craft:")
          : erST("इस नृत्य का सही विवरण चुनो:", "Choose the correct detail for this dance:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-art-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erArtHtml() {
        var st = erArtState();
        var tabs = ER_ART_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-art-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_ART[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-art-card" data-home-extra aria-label="' +
          erST("🎨 कला-संस्कृति केंद्र", "Art & Culture Centre") + '">' +
          "<h2>" + erST("🎨 कला-संस्कृति केंद्र", "Art & Culture Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में नृत्य-राज्य, वाद्य-संगीतकार, त्योहार और चित्रकला सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Dance-state pairs, instrument-musicians, festivals and paintings are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-art-quiz" style="margin-top:14px">' +
          erArtQuizHtml() + "</div></section>";
      }
      function erArtRefresh() {
        var card = document.getElementById("er-art-card");
        if (card) card.outerHTML = erArtHtml();
      }
      function erArtQuizStart() {
        var st = erArtState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erArtQuizMake(st.tab) };
        erArtRefresh();
      }
      function erArtQuizAnswer(val) {
        var st = erArtState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erArtBest()) {
            try {
              localStorage.setItem("erArtBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erArtQuizMake(st.tab);
        erArtRefresh();
      }
      function erArtQuizStop() {
        erArtState().quiz = null;
        erArtRefresh();
      }
      /* Antariksh kendra (14 Dec 2026): SSC / RRB general
         awareness mein ISRO mission, prakshepan yaan,
         kendra aur vyakti seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erWldBest mein). Kisi site se copy nahi. English
         mode mein angrezi, Hindi leak nahi. */
      var ER_WLD_TABS = [["rajdhani", "देश व राजधानी", "Countries & Capitals"], ["mudra", "देश व मुद्रा", "Countries & Currencies"], ["sansad", "देश व संसद", "Countries & Parliaments"], ["rekha", "सीमा रेखा व जलसंधि", "Boundary Lines & Straits"]];
      var ER_WLD = {"rajdhani": [["ऑस्ट्रेलिया", "Australia", "राजधानी कैनबरा है, सिडनी नहीं", "Capital is Canberra, not Sydney"], ["कनाडा", "Canada", "राजधानी ओटावा है, टोरंटो नहीं", "Capital is Ottawa, not Toronto"], ["ब्राज़ील", "Brazil", "राजधानी ब्रासीलिया है, रियो नहीं", "Capital is Brasilia, not Rio de Janeiro"], ["तुर्की", "Turkey", "राजधानी अंकारा है, इस्तांबुल नहीं", "Capital is Ankara, not Istanbul"], ["नाइजीरिया", "Nigeria", "राजधानी अबुजा है, लागोस नहीं", "Capital is Abuja, not Lagos"], ["म्यांमार", "Myanmar", "राजधानी नेपीडॉ है, यांगून नहीं", "Capital is Naypyidaw, not Yangon"], ["कज़ाख़स्तान", "Kazakhstan", "राजधानी अस्ताना है, अल्माटी नहीं", "Capital is Astana, not Almaty"], ["स्विट्ज़रलैंड", "Switzerland", "वास्तविक राजधानी बर्न है, ज़्यूरिख़ नहीं", "De facto capital is Bern, not Zurich"], ["न्यूज़ीलैंड", "New Zealand", "राजधानी वेलिंगटन है, ऑकलैंड नहीं", "Capital is Wellington, not Auckland"], ["दक्षिण अफ़्रीका", "South Africa", "प्रशासनिक राजधानी प्रिटोरिया, कुल तीन राजधानियाँ", "Administrative capital Pretoria; three capitals in all"], ["श्रीलंका", "Sri Lanka", "विधायी राजधानी श्री जयवर्धनेपुरा कोट्टे है", "Legislative capital is Sri Jayawardenepura Kotte"], ["मलेशिया", "Malaysia", "प्रशासनिक राजधानी पुत्रजाया है, कुआलालंपुर नहीं", "Administrative capital is Putrajaya, not Kuala Lumpur"], ["बोलीविया", "Bolivia", "संवैधानिक राजधानी सुक्रे, सरकार ला पाज़ में", "Constitutional capital Sucre; government sits in La Paz"], ["नीदरलैंड", "Netherlands", "संवैधानिक राजधानी एम्स्टर्डम, सरकार हेग में", "Constitutional capital Amsterdam; government sits in The Hague"], ["मोरक्को", "Morocco", "राजधानी रबात है, कासाब्लांका नहीं", "Capital is Rabat, not Casablanca"]], "mudra": [["जापान", "Japan", "मुद्रा येन है", "Currency is the Yen"], ["चीन", "China", "मुद्रा युआन या रेनमिनबी है", "Currency is the Yuan or Renminbi"], ["रूस", "Russia", "मुद्रा रूबल है", "Currency is the Ruble"], ["ब्रिटेन", "United Kingdom", "मुद्रा पाउंड स्टर्लिंग है", "Currency is the Pound Sterling"], ["बांग्लादेश", "Bangladesh", "मुद्रा टका है", "Currency is the Taka"], ["भूटान", "Bhutan", "मुद्रा न्गुल्ट्रम है", "Currency is the Ngultrum"], ["म्यांमार", "Myanmar", "मुद्रा क्यात है", "Currency is the Kyat"], ["थाईलैंड", "Thailand", "मुद्रा बाह्ट है", "Currency is the Baht"], ["इंडोनेशिया", "Indonesia", "मुद्रा रुपिया है", "Currency is the Rupiah"], ["मलेशिया", "Malaysia", "मुद्रा रिंग्गित है", "Currency is the Ringgit"], ["मालदीव", "Maldives", "मुद्रा रुफ़िया है", "Currency is the Rufiyaa"], ["ईरान", "Iran", "मुद्रा रियाल है", "Currency is the Rial"], ["इराक़", "Iraq", "मुद्रा दीनार है", "Currency is the Dinar"], ["इज़राइल", "Israel", "मुद्रा शेकेल है", "Currency is the Shekel"], ["दक्षिण कोरिया", "South Korea", "मुद्रा वॉन है", "Currency is the Won"]], "sansad": [["जापान", "Japan", "संसद को डाइट कहते हैं", "Parliament is called the Diet"], ["इज़राइल", "Israel", "संसद को नेसेट कहते हैं", "Parliament is called the Knesset"], ["रूस", "Russia", "निचला सदन स्टेट ड्यूमा है", "Lower house is the State Duma"], ["जर्मनी", "Germany", "संसद को बुंडेस्टाग कहते हैं", "Parliament is called the Bundestag"], ["ईरान", "Iran", "संसद को मजलिस कहते हैं", "Parliament is called the Majlis"], ["बांग्लादेश", "Bangladesh", "संसद को जातीय संसद कहते हैं", "Parliament is called the Jatiya Sangsad"], ["अमेरिका", "United States", "विधायिका को कांग्रेस कहते हैं", "Legislature is called the Congress"], ["ब्रिटेन", "United Kingdom", "संसद वेस्टमिंस्टर में बैठती है", "Parliament sits at Westminster"], ["चीन", "China", "विधायिका नेशनल पीपल्स कांग्रेस है", "Legislature is the National People's Congress"], ["म्यांमार", "Myanmar", "संसद को पियीडांगसु ह्लुट्टॉ कहते हैं", "Parliament is called the Pyidaungsu Hluttaw"], ["मंगोलिया", "Mongolia", "संसद स्टेट ग्रेट ख़ुराल है", "Parliament is the State Great Khural"], ["आइसलैंड", "Iceland", "अल्थिंग सबसे पुरानी संसदों में है, 930 ईस्वी से", "Althing is among the oldest parliaments, from 930 CE"], ["स्पेन", "Spain", "संसद को कोर्टेस जनरालेस कहते हैं", "Parliament is called the Cortes Generales"], ["स्वीडन", "Sweden", "संसद को रिक्सदाग कहते हैं", "Parliament is called the Riksdag"], ["नॉर्वे", "Norway", "संसद को स्टॉर्टिंग कहते हैं", "Parliament is called the Storting"]], "rekha": [["रैडक्लिफ़ रेखा", "Radcliffe Line", "भारत और पाकिस्तान के बीच की सीमा रेखा", "Boundary line between India and Pakistan"], ["मैकमोहन रेखा", "McMahon Line", "भारत और चीन के बीच की सीमा रेखा", "Boundary line between India and China"], ["डूरंड रेखा", "Durand Line", "पाकिस्तान और अफ़ग़ानिस्तान के बीच की सीमा", "Boundary between Pakistan and Afghanistan"], ["38वीं समानांतर रेखा", "38th Parallel", "उत्तर और दक्षिण कोरिया के बीच की रेखा", "Line between North and South Korea"], ["49वीं समानांतर रेखा", "49th Parallel", "अमेरिका और कनाडा के बीच की सीमा का हिस्सा", "Part of the border between the USA and Canada"], ["ओडर-नीसे रेखा", "Oder-Neisse Line", "जर्मनी और पोलैंड के बीच की सीमा रेखा", "Boundary line between Germany and Poland"], ["मैजिनो रेखा", "Maginot Line", "फ़्रांस की जर्मनी की ओर किलेबंदी रेखा", "French fortification line facing Germany"], ["हिंडनबर्ग रेखा", "Hindenburg Line", "जर्मनी और पोलैंड की पुरानी सीमा रेखा", "Old boundary line between Germany and Poland"], ["मैनरहाइम रेखा", "Mannerheim Line", "फ़िनलैंड की सोवियत संघ की ओर रक्षा रेखा", "Finnish defence line facing the Soviet Union"], ["कर्ज़न रेखा", "Curzon Line", "पोलैंड और सोवियत संघ के बीच प्रस्तावित रेखा", "Proposed line between Poland and the Soviet Union"], ["17वीं समानांतर रेखा", "17th Parallel", "उत्तर और दक्षिण वियतनाम की पुरानी रेखा", "Old line between North and South Vietnam"], ["पाक जलसंधि", "Palk Strait", "भारत और श्रीलंका के बीच की जलसंधि", "Strait between India and Sri Lanka"], ["मलक्का जलसंधि", "Malacca Strait", "मलेशिया और इंडोनेशिया के बीच की जलसंधि", "Strait between Malaysia and Indonesia"], ["होर्मुज़ जलसंधि", "Strait of Hormuz", "ईरान और ओमान के बीच की जलसंधि", "Strait between Iran and Oman"], ["बेरिंग जलसंधि", "Bering Strait", "रूस और अलास्का के बीच की जलसंधि", "Strait between Russia and Alaska"]]};
      function erWldState() {
        if (!window.__erWld) window.__erWld = { tab: "rajdhani", quiz: null };
        return window.__erWld;
      }
      function erWldBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erWldBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erWldQuizMake(tab) {
        var list = ER_WLD[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erWldQuizHtml() {
        var st = erWldState(), qz = st.quiz;
        if (!qz) {
          var best = erWldBest();
          return '<button type="button" data-wld-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-wld-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "mudra"
          ? erST("इस देश की मुद्रा का सही विवरण चुनो:", "Choose the correct currency detail for this country:")
          : st.tab === "sansad"
          ? erST("इस देश की संसद का सही विवरण चुनो:", "Choose the correct parliament detail for this country:")
          : st.tab === "rekha"
          ? erST("इस रेखा या जलसंधि का सही विवरण चुनो:", "Choose the correct detail for this line or strait:")
          : erST("इस देश की राजधानी का सही विवरण चुनो:", "Choose the correct capital detail for this country:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-wld-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erWldHtml() {
        var st = erWldState();
        var tabs = ER_WLD_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-wld-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_WLD[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-wld-card" data-home-extra aria-label="' +
          erST("🌍 विश्व केंद्र", "World Centre") + '">' +
          "<h2>" + erST("🌍 विश्व केंद्र", "World Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में देश-राजधानी, देश-मुद्रा, संसद के नाम और सीमा रेखाएँ सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Country-capitals, country-currencies, parliament names and boundary lines are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-wld-quiz" style="margin-top:14px">' +
          erWldQuizHtml() + "</div></section>";
      }
      function erWldRefresh() {
        var card = document.getElementById("er-wld-card");
        if (card) card.outerHTML = erWldHtml();
      }
      function erWldQuizStart() {
        var st = erWldState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erWldQuizMake(st.tab) };
        erWldRefresh();
      }
      function erWldQuizAnswer(val) {
        var st = erWldState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erWldBest()) {
            try {
              localStorage.setItem("erWldBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erWldQuizMake(st.tab);
        erWldRefresh();
      }
      function erWldQuizStop() {
        erWldState().quiz = null;
        erWldRefresh();
      }
      /* Antariksh kendra (14 Dec 2026): SSC / RRB general
         awareness mein ISRO mission, prakshepan yaan,
         kendra aur vyakti seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erOrgBest mein). Kisi site se copy nahi. English
         mode mein angrezi, Hindi leak nahi. */
      var ER_ORG_TABS = [["mukhyalaya", "संगठन व मुख्यालय", "Organisations & Headquarters"], ["sthapna", "स्थापना वर्ष", "Year Founded"], ["bharat", "भारत से जुड़े समूह", "Groupings with India"], ["rashtriya", "राष्ट्रीय संस्थान", "National Institutions"]];
      var ER_ORG = {"mukhyalaya": [["संयुक्त राष्ट्र", "United Nations", "मुख्यालय न्यूयॉर्क, अमेरिका में है", "Headquarters is in New York, USA"], ["यूनेस्को", "UNESCO", "मुख्यालय पेरिस, फ़्रांस में है", "Headquarters is in Paris, France"], ["खाद्य एवं कृषि संगठन", "FAO", "मुख्यालय रोम, इटली में है", "Headquarters is in Rome, Italy"], ["अंतरराष्ट्रीय न्यायालय", "International Court of Justice", "मुख्यालय हेग, नीदरलैंड में है", "Headquarters is in The Hague, Netherlands"], ["संयुक्त राष्ट्र पर्यावरण कार्यक्रम", "UNEP", "मुख्यालय नैरोबी, केन्या में है", "Headquarters is in Nairobi, Kenya"], ["एशियाई विकास बैंक", "Asian Development Bank", "मुख्यालय मनीला, फ़िलीपींस में है", "Headquarters is in Manila, Philippines"], ["सार्क", "SAARC", "मुख्यालय काठमांडू, नेपाल में है", "Headquarters is in Kathmandu, Nepal"], ["आसियान", "ASEAN", "मुख्यालय जकार्ता, इंडोनेशिया में है", "Headquarters is in Jakarta, Indonesia"], ["इंटरपोल", "Interpol", "मुख्यालय ल्योन, फ़्रांस में है", "Headquarters is in Lyon, France"], ["अंतरराष्ट्रीय परमाणु ऊर्जा एजेंसी", "IAEA", "मुख्यालय वियना, ऑस्ट्रिया में है", "Headquarters is in Vienna, Austria"], ["विश्व पर्यटन संगठन", "UN Tourism", "मुख्यालय मैड्रिड, स्पेन में है", "Headquarters is in Madrid, Spain"], ["अंतरराष्ट्रीय नागरिक उड्डयन संगठन", "ICAO", "मुख्यालय मॉन्ट्रियल, कनाडा में है", "Headquarters is in Montreal, Canada"], ["अंतरराष्ट्रीय समुद्री संगठन", "IMO", "मुख्यालय लंदन, ब्रिटेन में है", "Headquarters is in London, United Kingdom"], ["विश्व मौसम विज्ञान संगठन", "WMO", "मुख्यालय जेनेवा, स्विट्ज़रलैंड में है", "Headquarters is in Geneva, Switzerland"], ["अंतरराष्ट्रीय मुद्रा कोष", "IMF", "मुख्यालय वॉशिंगटन डीसी, अमेरिका में है", "Headquarters is in Washington DC, USA"]], "sthapna": [["रेड क्रॉस समिति", "Red Cross Committee", "स्थापना 1863 में हुई, सबसे पुराने संगठनों में", "Founded in 1863, among the oldest organisations"], ["अंतरराष्ट्रीय श्रम संगठन", "ILO", "स्थापना 1919 में हुई, संयुक्त राष्ट्र से भी पुराना", "Founded in 1919, older than the United Nations"], ["विश्व बैंक", "World Bank", "स्थापना 1944 में ब्रेटन वुड्स सम्मेलन से हुई", "Founded in 1944 through the Bretton Woods conference"], ["संयुक्त राष्ट्र", "United Nations", "स्थापना 24 अक्टूबर 1945 को हुई, यही संयुक्त राष्ट्र दिवस है", "Founded on 24 October 1945, observed as United Nations Day"], ["यूनिसेफ", "UNICEF", "स्थापना 1946 में बच्चों के लिए हुई", "Founded in 1946 for children"], ["विश्व स्वास्थ्य संगठन", "WHO", "स्थापना 7 अप्रैल 1948 को हुई, यही विश्व स्वास्थ्य दिवस है", "Founded on 7 April 1948, observed as World Health Day"], ["नाटो", "NATO", "स्थापना 1949 में सैन्य गठबंधन के रूप में हुई", "Founded in 1949 as a military alliance"], ["ओपेक", "OPEC", "स्थापना 1960 में तेल निर्यातक देशों ने की", "Founded in 1960 by oil-exporting countries"], ["गुटनिरपेक्ष आंदोलन", "Non-Aligned Movement", "पहला सम्मेलन 1961 में बेलग्रेड में हुआ", "First summit was held in Belgrade in 1961"], ["आसियान", "ASEAN", "स्थापना 1967 में बैंकॉक घोषणा से हुई", "Founded in 1967 through the Bangkok Declaration"], ["सार्क", "SAARC", "स्थापना 1985 में ढाका में हुई", "Founded in 1985 in Dhaka"], ["यूरोपीय संघ", "European Union", "मास्ट्रिख़्ट संधि 1993 से अस्तित्व में आया", "Came into existence through the Maastricht Treaty in 1993"], ["विश्व व्यापार संगठन", "WTO", "स्थापना 1 जनवरी 1995 को गैट के स्थान पर हुई", "Founded on 1 January 1995, replacing GATT"], ["जी-20", "G20", "स्थापना 1999 में वित्त मंत्रियों के समूह के रूप में हुई", "Founded in 1999 as a group of finance ministers"], ["शंघाई सहयोग संगठन", "SCO", "स्थापना 2001 में शंघाई में हुई", "Founded in 2001 in Shanghai"]], "bharat": [["सार्क", "SAARC", "भारत सदस्य है, कुल आठ दक्षिण एशियाई देश हैं", "India is a member; eight South Asian countries in all"], ["ब्रिक्स", "BRICS", "भारत संस्थापक सदस्य है, पहला शिखर सम्मेलन 2009 में हुआ", "India is a founding member; first summit was in 2009"], ["शंघाई सहयोग संगठन", "SCO", "भारत 2017 में पूर्ण सदस्य बना", "India became a full member in 2017"], ["जी-20", "G20", "भारत सदस्य है, 2023 का शिखर सम्मेलन नई दिल्ली में हुआ", "India is a member; the 2023 summit was in New Delhi"], ["क्वाड", "Quad", "भारत, अमेरिका, जापान और ऑस्ट्रेलिया का समूह है", "Grouping of India, USA, Japan and Australia"], ["बिम्सटेक", "BIMSTEC", "भारत सदस्य है, मुख्यालय ढाका में है", "India is a member; headquarters is in Dhaka"], ["राष्ट्रमंडल", "Commonwealth", "भारत सदस्य है, प्रमुख ब्रिटेन के सम्राट हैं", "India is a member; its head is the British monarch"], ["गुटनिरपेक्ष आंदोलन", "Non-Aligned Movement", "भारत संस्थापक सदस्य है, नेहरू इसके प्रमुख नेता थे", "India is a founding member; Nehru was a leading figure"], ["हिंद महासागर रिम संघ", "IORA", "भारत सदस्य है, मुख्यालय मॉरीशस में है", "India is a member; headquarters is in Mauritius"], ["आसियान", "ASEAN", "भारत सदस्य नहीं, संवाद साझेदार है", "India is not a member but a dialogue partner"], ["एपेक", "APEC", "भारत सदस्य नहीं है, पर्यवेक्षक का दर्जा माँगता रहा है", "India is not a member and has sought observer status"], ["ओपेक", "OPEC", "भारत सदस्य नहीं है, तेल आयातक देश है", "India is not a member; it is an oil-importing country"], ["जी-7", "G7", "भारत सदस्य नहीं है, अतिथि के रूप में बुलाया जाता है", "India is not a member; it is invited as a guest"], ["पूर्वी एशिया शिखर सम्मेलन", "East Asia Summit", "भारत सदस्य है, आसियान के नेतृत्व में होता है", "India is a member; it is led by ASEAN"], ["आई2यू2", "I2U2", "भारत, इज़राइल, अमेरिका और यूएई का समूह है", "Grouping of India, Israel, USA and UAE"]], "rashtriya": [["भारतीय रिज़र्व बैंक", "Reserve Bank of India", "मुख्यालय मुंबई में है, स्थापना 1935 में हुई", "Headquarters in Mumbai; founded in 1935"], ["सेबी", "SEBI", "मुख्यालय मुंबई में है, 1992 में वैधानिक दर्जा मिला", "Headquarters in Mumbai; statutory status in 1992"], ["इसरो", "ISRO", "मुख्यालय बेंगलुरु में है, स्थापना 1969 में हुई", "Headquarters in Bengaluru; founded in 1969"], ["डीआरडीओ", "DRDO", "मुख्यालय नई दिल्ली में है, स्थापना 1958 में हुई", "Headquarters in New Delhi; founded in 1958"], ["सीएसआईआर", "CSIR", "मुख्यालय नई दिल्ली में है, स्थापना 1942 में हुई", "Headquarters in New Delhi; founded in 1942"], ["आईसीएआर", "ICAR", "मुख्यालय नई दिल्ली में है, स्थापना 1929 में हुई", "Headquarters in New Delhi; founded in 1929"], ["विश्वविद्यालय अनुदान आयोग", "UGC", "मुख्यालय नई दिल्ली में है, स्थापना 1956 में हुई", "Headquarters in New Delhi; founded in 1956"], ["एनसीईआरटी", "NCERT", "मुख्यालय नई दिल्ली में है, स्थापना 1961 में हुई", "Headquarters in New Delhi; founded in 1961"], ["नीति आयोग", "NITI Aayog", "मुख्यालय नई दिल्ली में है, 2015 में योजना आयोग के स्थान पर बना", "Headquarters in New Delhi; replaced the Planning Commission in 2015"], ["चुनाव आयोग", "Election Commission", "मुख्यालय नई दिल्ली में है, स्थापना 25 जनवरी 1950 को हुई", "Headquarters in New Delhi; founded on 25 January 1950"], ["नाबार्ड", "NABARD", "मुख्यालय मुंबई में है, स्थापना 1982 में हुई", "Headquarters in Mumbai; founded in 1982"], ["सिडबी", "SIDBI", "मुख्यालय लखनऊ में है, स्थापना 1990 में हुई", "Headquarters in Lucknow; founded in 1990"], ["आईआरडीएआई", "IRDAI", "मुख्यालय हैदराबाद में है, बीमा नियामक है", "Headquarters in Hyderabad; it is the insurance regulator"], ["ट्राई", "TRAI", "मुख्यालय नई दिल्ली में है, दूरसंचार नियामक है", "Headquarters in New Delhi; it is the telecom regulator"], ["भारतीय राष्ट्रीय राजमार्ग प्राधिकरण", "NHAI", "मुख्यालय नई दिल्ली में है, स्थापना 1988 में हुई", "Headquarters in New Delhi; founded in 1988"]]};
      function erOrgState() {
        if (!window.__erOrg) window.__erOrg = { tab: "mukhyalaya", quiz: null };
        return window.__erOrg;
      }
      function erOrgBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erOrgBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erOrgQuizMake(tab) {
        var list = ER_ORG[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erOrgQuizHtml() {
        var st = erOrgState(), qz = st.quiz;
        if (!qz) {
          var best = erOrgBest();
          return '<button type="button" data-org-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-org-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "sthapna"
          ? erST("इस संगठन की स्थापना का सही विवरण चुनो:", "Choose the correct founding detail for this organisation:")
          : st.tab === "bharat"
          ? erST("भारत से इस समूह के संबंध का सही विवरण चुनो:", "Choose the correct detail about this grouping and India:")
          : st.tab === "rashtriya"
          ? erST("इस राष्ट्रीय संस्थान का सही विवरण चुनो:", "Choose the correct detail for this national institution:")
          : erST("इस संगठन के मुख्यालय का सही विवरण चुनो:", "Choose the correct headquarters detail for this organisation:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-org-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erOrgHtml() {
        var st = erOrgState();
        var tabs = ER_ORG_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-org-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_ORG[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-org-card" data-home-extra aria-label="' +
          erST("🏛️ संगठन केंद्र", "Organisation Centre") + '">' +
          "<h2>" + erST("🏛️ संगठन केंद्र", "Organisation Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB की General Awareness में संगठन-मुख्यालय, स्थापना वर्ष और भारत से जुड़े समूह सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Organisation headquarters, founding years and groupings with India are asked directly in SSC and RRB General Awareness — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-org-quiz" style="margin-top:14px">' +
          erOrgQuizHtml() + "</div></section>";
      }
      function erOrgRefresh() {
        var card = document.getElementById("er-org-card");
        if (card) card.outerHTML = erOrgHtml();
      }
      function erOrgQuizStart() {
        var st = erOrgState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erOrgQuizMake(st.tab) };
        erOrgRefresh();
      }
      function erOrgQuizAnswer(val) {
        var st = erOrgState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erOrgBest()) {
            try {
              localStorage.setItem("erOrgBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erOrgQuizMake(st.tab);
        erOrgRefresh();
      }
      function erOrgQuizStop() {
        erOrgState().quiz = null;
        erOrgRefresh();
      }
      /* Antariksh kendra (14 Dec 2026): SSC / RRB general
         awareness mein ISRO mission, prakshepan yaan,
         kendra aur vyakti seedhe poochhe jate hain
         (research: kai sources) — 60 maanak tathya 4
         samoohon mein + chhipaakar abhyaas (streak, best
         erMahaBest mein). Kisi site se copy nahi. English
         mode mein angrezi, Hindi leak nahi. */
      var ER_MAHA_TABS = [["maha", "महाजनपद व राजधानी", "Mahajanapadas & Capitals"], ["janajati", "जनजाति व राज्य", "Tribes & States"], ["sanskriti", "जनजाति संस्कृति", "Tribal Culture"], ["tathya", "प्राचीन तथ्य", "Ancient Facts"]];
      var ER_MAHA = {"maha": [["मगध", "Magadha", "राजधानी राजगृह, बाद में पाटलिपुत्र हुई", "Capital was Rajagriha, later Pataliputra"], ["कोसल", "Kosala", "राजधानी श्रावस्ती थी, अयोध्या भी जुड़ी है", "Capital was Shravasti; Ayodhya is also linked"], ["वत्स", "Vatsa", "राजधानी कौशाम्बी, प्रयागराज के पास थी", "Capital was Kaushambi, near Prayagraj"], ["अवंति", "Avanti", "राजधानी उज्जयिनी, दक्षिण में माहिष्मती थी", "Capital was Ujjayini, with Mahishmati in the south"], ["अंग", "Anga", "राजधानी चंपा, भागलपुर क्षेत्र में थी", "Capital was Champa, in the Bhagalpur region"], ["काशी", "Kashi", "राजधानी वाराणसी थी", "Capital was Varanasi"], ["वज्जि", "Vajji", "राजधानी वैशाली, गणसंघ था", "Capital was Vaishali; it was a gana-sangha"], ["मल्ल", "Malla", "राजधानियाँ कुशीनगर और पावा थीं", "Capitals were Kushinagara and Pava"], ["चेदि", "Chedi", "राजधानी शुक्तिमती, बुंदेलखंड में थी", "Capital was Shuktimati, in Bundelkhand"], ["कुरु", "Kuru", "राजधानी इंद्रप्रस्थ मानी जाती है", "Capital is taken as Indraprastha"], ["पंचाल", "Panchala", "राजधानियाँ अहिच्छत्र और कांपिल्य थीं", "Capitals were Ahichhatra and Kampilya"], ["मत्स्य", "Matsya", "राजधानी विराटनगर, राजस्थान में थी", "Capital was Viratanagara, in Rajasthan"], ["शूरसेन", "Shurasena", "राजधानी मथुरा थी", "Capital was Mathura"], ["गांधार", "Gandhara", "राजधानी तक्षशिला थी", "Capital was Taxila"], ["अश्मक", "Ashmaka", "राजधानी पोतन, गोदावरी तट पर थी", "Capital was Potana, on the Godavari"]], "janajati": [["भील", "Bhil", "भारत की सबसे बड़ी जनजाति, मध्य प्रदेश-गुजरात-राजस्थान में", "Largest tribe of India, in Madhya Pradesh, Gujarat and Rajasthan"], ["गोंड", "Gond", "दूसरी सबसे बड़ी जनजाति, मध्य भारत में", "Second largest tribe, in central India"], ["संथाल", "Santhal", "झारखंड की प्रमुख जनजाति, पश्चिम बंगाल-ओडिशा में भी", "Major tribe of Jharkhand, also in West Bengal and Odisha"], ["मुंडा", "Munda", "छोटा नागपुर क्षेत्र, झारखंड में प्रमुख", "Prominent in the Chhota Nagpur region of Jharkhand"], ["उराँव", "Oraon", "झारखंड और छत्तीसगढ़ में प्रमुख", "Prominent in Jharkhand and Chhattisgarh"], ["मीणा", "Meena", "राजस्थान की प्रमुख जनजाति है", "Major tribe of Rajasthan"], ["थारू", "Tharu", "उत्तर प्रदेश और उत्तराखंड के तराई क्षेत्र में", "In the Terai region of Uttar Pradesh and Uttarakhand"], ["खासी", "Khasi", "मेघालय की प्रमुख जनजाति, मातृसत्तात्मक समाज", "Major tribe of Meghalaya with a matrilineal society"], ["गारो", "Garo", "मेघालय के गारो पहाड़ क्षेत्र में", "In the Garo Hills region of Meghalaya"], ["नागा", "Naga", "नागालैंड की प्रमुख जनजातियों का समूह", "Group of major tribes of Nagaland"], ["अपातानी", "Apatani", "अरुणाचल प्रदेश की जीरो घाटी में", "In the Ziro valley of Arunachal Pradesh"], ["बोडो", "Bodo", "असम की प्रमुख जनजाति है", "Major tribe of Assam"], ["वारली", "Warli", "महाराष्ट्र की जनजाति, वारली चित्रकला प्रसिद्ध", "Tribe of Maharashtra, famous for Warli painting"], ["टोडा", "Toda", "तमिलनाडु की नीलगिरि पहाड़ियों में", "In the Nilgiri hills of Tamil Nadu"], ["जरवा", "Jarawa", "अंडमान द्वीप समूह की जनजाति है", "Tribe of the Andaman Islands"]], "sanskriti": [["संथाल", "Santhal", "हूल विद्रोह 1855-56, सिद्धू-कान्हू नेता थे", "Hul rebellion of 1855-56, led by Sidhu and Kanhu"], ["मुंडा", "Munda", "बिरसा मुंडा और उलगुलान आंदोलन जुड़ा है", "Linked with Birsa Munda and the Ulgulan movement"], ["गोंड", "Gond", "गोंडी भाषा और गोंडवाना क्षेत्र जुड़ा है", "Linked with the Gondi language and Gondwana region"], ["भील", "Bhil", "पिथौरा चित्रकला से जुड़ी जनजाति है", "Tribe linked with Pithora painting"], ["वारली", "Warli", "सफ़ेद आकृतियों वाली चित्रकला प्रसिद्ध है", "Famous for painting with white figures"], ["खासी", "Khasi", "सबसे छोटी बेटी को संपत्ति मिलती है", "The youngest daughter inherits property"], ["टोडा", "Toda", "भैंस पालन और कढ़ाई वाले शॉल प्रसिद्ध हैं", "Known for buffalo rearing and embroidered shawls"], ["बोडो", "Bodo", "बागुरुम्बा नृत्य इस जनजाति का है", "Bagurumba dance belongs to this tribe"], ["गारो", "Garo", "वांगला त्योहार मनाया जाता है", "Wangala festival is celebrated"], ["अपातानी", "Apatani", "धान-मछली की संयुक्त खेती प्रसिद्ध है", "Known for combined rice and fish cultivation"], ["नागा", "Naga", "हॉर्नबिल त्योहार नागालैंड में मनाया जाता है", "Hornbill festival is celebrated in Nagaland"], ["थारू", "Tharu", "दीपावली को शोक दिवस मानने की परंपरा है", "Tradition of observing Diwali as a day of mourning"], ["मीणा", "Meena", "मत्स्य अवतार से उत्पत्ति मानी जाती है", "Origin is traced to the Matsya avatar"], ["हो", "Ho", "झारखंड की जनजाति, मागे पर्व मनाती है", "Tribe of Jharkhand that celebrates the Mage festival"], ["बैगा", "Baiga", "मध्य प्रदेश-छत्तीसगढ़ की विशेष संवेदनशील जनजाति", "Particularly vulnerable tribe of Madhya Pradesh and Chhattisgarh"]], "tathya": [["अंगुत्तर निकाय", "Anguttara Nikaya", "सोलह महाजनपदों की सूची देने वाला बौद्ध ग्रंथ", "Buddhist text listing the sixteen Mahajanapadas"], ["भगवती सूत्र", "Bhagavati Sutra", "सोलह महाजनपदों की सूची देने वाला जैन ग्रंथ", "Jain text listing the sixteen Mahajanapadas"], ["बिंबिसार", "Bimbisara", "मगध के हर्यक वंश का संस्थापक माना जाता है", "Taken as founder of the Haryanka dynasty of Magadha"], ["अजातशत्रु", "Ajatashatru", "वज्जि गणसंघ को हराने वाला मगध राजा", "Magadha king who defeated the Vajji gana-sangha"], ["उदयन", "Udayana", "वत्स का राजा, कौशाम्बी राजधानी थी", "King of Vatsa with Kaushambi as capital"], ["प्रद्योत", "Pradyota", "अवंति का राजा, उज्जयिनी राजधानी थी", "King of Avanti with Ujjayini as capital"], ["पसेनदि", "Pasenadi", "कोसल का राजा, श्रावस्ती राजधानी थी", "King of Kosala with Shravasti as capital"], ["लिच्छवि", "Licchavi", "वज्जि गणसंघ का प्रमुख कुल था", "Leading clan of the Vajji gana-sangha"], ["शाक्य", "Shakya", "कपिलवस्तु से जुड़ा गण, बुद्ध इसी कुल के थे", "Gana linked with Kapilavastu; Buddha belonged to this clan"], ["महापद्म नंद", "Mahapadma Nanda", "नंद वंश का संस्थापक, एकराट कहलाया", "Founder of the Nanda dynasty, called Ekarat"], ["धनानंद", "Dhanananda", "नंद वंश का अंतिम राजा था", "Last king of the Nanda dynasty"], ["शिशुनाग", "Shishunaga", "शिशुनाग वंश का संस्थापक था", "Founder of the Shishunaga dynasty"], ["कालाशोक", "Kalashoka", "द्वितीय बौद्ध संगीति वैशाली में इसके काल में हुई", "Second Buddhist council at Vaishali was held in his reign"], ["गणसंघ", "Gana-sangha", "राजा के बजाय कुलों की सभा से शासन होता था", "Ruled by an assembly of clans instead of a king"], ["पाटलिपुत्र", "Pataliputra", "उदायिन ने मगध की राजधानी यहाँ बनाई", "Udayin made it the capital of Magadha"]]};
      function erMahaState() {
        if (!window.__erMaha) window.__erMaha = { tab: "maha", quiz: null };
        return window.__erMaha;
      }
      function erMahaBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erMahaBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erMahaQuizMake(tab) {
        var list = ER_MAHA[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erMahaQuizHtml() {
        var st = erMahaState(), qz = st.quiz;
        if (!qz) {
          var best = erMahaBest();
          return '<button type="button" data-maha-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-maha-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "janajati"
          ? erST("इस जनजाति का सही विवरण चुनो:", "Choose the correct detail for this tribe:")
          : st.tab === "sanskriti"
          ? erST("इस जनजाति की संस्कृति का सही विवरण चुनो:", "Choose the correct cultural detail for this tribe:")
          : st.tab === "tathya"
          ? erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:")
          : erST("इस महाजनपद की राजधानी का सही विवरण चुनो:", "Choose the correct capital detail for this Mahajanapada:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-maha-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erMahaHtml() {
        var st = erMahaState();
        var tabs = ER_MAHA_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-maha-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_MAHA[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-maha-card" data-home-extra aria-label="' +
          erST("🛖 महाजनपद-जनजाति केंद्र", "Mahajanapada & Tribes Centre") + '">' +
          "<h2>" + erST("🛖 महाजनपद-जनजाति केंद्र", "Mahajanapada & Tribes Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB में महाजनपद-राजधानी और जनजाति-राज्य सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Mahajanapada capitals and tribe-state pairs are asked directly in SSC and RRB — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-maha-quiz" style="margin-top:14px">' +
          erMahaQuizHtml() + "</div></section>";
      }
      function erMahaRefresh() {
        var card = document.getElementById("er-maha-card");
        if (card) card.outerHTML = erMahaHtml();
      }
      function erMahaQuizStart() {
        var st = erMahaState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erMahaQuizMake(st.tab) };
        erMahaRefresh();
      }
      function erMahaQuizAnswer(val) {
        var st = erMahaState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erMahaBest()) {
            try {
              localStorage.setItem("erMahaBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erMahaQuizMake(st.tab);
        erMahaRefresh();
      }
      function erMahaQuizStop() {
        erMahaState().quiz = null;
        erMahaRefresh();
      }
      /* Yojana kendra (14 Dec 2026): SSC / RRB general
         awareness mein sarkari yojana, shuruaat varsh
         aur labh seedhe poochhe jate hain (research:
         kai sources) — 60 maanak tathya 4 samoohon
         mein + chhipaakar abhyaas (streak, best
         erYojBest mein). Kisi site se copy nahi.
         English mode mein angrezi, Hindi leak nahi. */
      var ER_YOJ_TABS = [["vitta", "वित्त व रोज़गार", "Finance & Jobs"], ["kisan", "किसान व गाँव", "Farmers & Villages"], ["swasthya", "स्वास्थ्य व महिला", "Health & Women"], ["varsh", "शुरुआत वर्ष", "Launch Years"]];
      var ER_YOJ = {"vitta": [["PM जन धन योजना", "PM Jan Dhan Yojana", "2014, बिना न्यूनतम शेष बैंक खाता और RuPay कार्ड", "2014, zero-balance bank account with RuPay card"], ["PM मुद्रा योजना", "PM Mudra Yojana", "2015, छोटे व्यवसाय को बिना गारंटी ऋण", "2015, collateral-free loans for small businesses"], ["स्टैंड-अप इंडिया", "Stand-Up India", "2016, SC/ST और महिला उद्यमियों को ऋण", "2016, loans for SC/ST and women entrepreneurs"], ["PM जीवन ज्योति बीमा", "PM Jeevan Jyoti Bima", "2015, 18-50 वर्ष के लिए 2 लाख जीवन बीमा", "2015, life cover of 2 lakh for ages 18-50"], ["PM सुरक्षा बीमा", "PM Suraksha Bima", "2015, दुर्घटना मृत्यु/विकलांगता पर 2 लाख तक", "2015, accident death or disability cover up to 2 lakh"], ["अटल पेंशन योजना", "Atal Pension Yojana", "2015, असंगठित क्षेत्र के लिए निश्चित पेंशन", "2015, guaranteed pension for unorganised workers"], ["सुकन्या समृद्धि योजना", "Sukanya Samriddhi Yojana", "2015, बेटी के नाम बचत खाता योजना", "2015, savings account scheme in a girl child's name"], ["PM स्वनिधि", "PM SVANidhi", "2020, रेहड़ी-पटरी विक्रेताओं को कार्यशील पूंजी ऋण", "2020, working-capital loans for street vendors"], ["PM विश्वकर्मा", "PM Vishwakarma", "2023, पारंपरिक कारीगरों और शिल्पकारों के लिए", "2023, for traditional artisans and craftspeople"], ["स्टार्टअप इंडिया", "Startup India", "2016, नए उद्यमों को बढ़ावा देने की पहल", "2016, initiative to promote new enterprises"], ["PM कौशल विकास योजना", "PM Kaushal Vikas Yojana", "2015, युवाओं को कौशल प्रशिक्षण और प्रमाणन", "2015, skill training and certification for youth"], ["डिजिटल इंडिया", "Digital India", "2015, सरकारी सेवाएँ ऑनलाइन पहुँचाने का कार्यक्रम", "2015, programme to take government services online"], ["मेक इन इंडिया", "Make in India", "2014, भारत में विनिर्माण बढ़ाने की पहल", "2014, initiative to boost manufacturing in India"], ["PM श्रम योगी मानधन", "PM Shram Yogi Maandhan", "2019, असंगठित श्रमिकों को 60 वर्ष बाद पेंशन", "2019, pension after age 60 for unorganised workers"], ["ई-श्रम पोर्टल", "e-Shram Portal", "2021, असंगठित श्रमिकों का राष्ट्रीय डेटाबेस", "2021, national database of unorganised workers"]], "kisan": [["PM-किसान सम्मान निधि", "PM-KISAN Samman Nidhi", "2019, किसान परिवार को वर्ष में 6,000 रुपये", "2019, 6,000 rupees a year to farmer families"], ["PM फसल बीमा योजना", "PM Fasal Bima Yojana", "2016, फसल नुकसान पर बीमा सुरक्षा", "2016, insurance cover against crop loss"], ["मृदा स्वास्थ्य कार्ड", "Soil Health Card", "2015, खेत की मिट्टी की जाँच और सलाह", "2015, soil testing and advice for farms"], ["ई-नाम (e-NAM)", "e-NAM", "2016, कृषि उपज की ऑनलाइन मंडी", "2016, online marketplace for farm produce"], ["किसान क्रेडिट कार्ड", "Kisan Credit Card", "1998, किसानों को सस्ता अल्पकालिक ऋण", "1998, cheap short-term credit for farmers"], ["PM कृषि सिंचाई योजना", "PM Krishi Sinchai Yojana", "2015, हर खेत को पानी पहुँचाने का लक्ष्य", "2015, aim of water for every farm"], ["राष्ट्रीय गोकुल मिशन", "Rashtriya Gokul Mission", "2014, देसी गोवंश संरक्षण और संवर्धन", "2014, conservation of indigenous cattle breeds"], ["PM मत्स्य संपदा योजना", "PM Matsya Sampada Yojana", "2020, मत्स्य पालन क्षेत्र के विकास के लिए", "2020, for development of the fisheries sector"], ["मनरेगा (MGNREGA)", "MGNREGA", "2005 का अधिनियम, ग्रामीण परिवार को 100 दिन काम", "2005 Act, 100 days of work per rural household"], ["PM आवास योजना-ग्रामीण", "PM Awas Yojana-Gramin", "2016, ग्रामीण गरीबों को पक्का घर", "2016, pucca houses for the rural poor"], ["जल जीवन मिशन", "Jal Jeevan Mission", "2019, हर ग्रामीण घर में नल से जल", "2019, tap water in every rural home"], ["स्वच्छ भारत मिशन-ग्रामीण", "Swachh Bharat Mission-Gramin", "2014, ग्रामीण शौचालय और स्वच्छता", "2014, rural toilets and sanitation"], ["PM ग्राम सड़क योजना", "PM Gram Sadak Yojana", "2000, गाँवों को पक्की सड़क से जोड़ना", "2000, all-weather roads connecting villages"], ["DDU-GKY", "DDU-GKY", "2014, ग्रामीण युवाओं को कौशल और रोज़गार", "2014, skills and jobs for rural youth"], ["अंत्योदय अन्न योजना", "Antyodaya Anna Yojana", "2000, सबसे गरीब परिवारों को सस्ता अनाज", "2000, subsidised grain for the poorest families"]], "swasthya": [["आयुष्मान भारत PM-JAY", "Ayushman Bharat PM-JAY", "2018, परिवार को वर्ष में 5 लाख स्वास्थ्य कवर", "2018, health cover of 5 lakh per family per year"], ["PM उज्ज्वला योजना", "PM Ujjwala Yojana", "2016, गरीब महिलाओं को LPG कनेक्शन", "2016, LPG connections for women of poor households"], ["बेटी बचाओ बेटी पढ़ाओ", "Beti Bachao Beti Padhao", "2015, बालिका संरक्षण और शिक्षा की पहल", "2015, initiative for girl-child protection and education"], ["PM मातृ वंदना योजना", "PM Matru Vandana Yojana", "2017, गर्भवती महिलाओं को आर्थिक सहायता", "2017, cash support for pregnant women"], ["पोषण अभियान", "POSHAN Abhiyaan", "2018, बच्चों और महिलाओं में कुपोषण घटाना", "2018, reducing malnutrition in children and women"], ["मिशन इंद्रधनुष", "Mission Indradhanush", "2014, बच्चों और गर्भवती महिलाओं का टीकाकरण", "2014, immunisation of children and pregnant women"], ["जननी सुरक्षा योजना", "Janani Suraksha Yojana", "2005, संस्थागत प्रसव को बढ़ावा देना", "2005, promoting institutional delivery"], ["PM सुरक्षित मातृत्व अभियान", "PM Surakshit Matritva Abhiyan", "2016, हर माह 9 तारीख को मुफ़्त गर्भ जाँच", "2016, free pregnancy check-up on the 9th every month"], ["उजाला (UJALA)", "UJALA", "2015, सस्ते LED बल्ब उपलब्ध कराना", "2015, affordable LED bulbs for households"], ["सौभाग्य योजना", "Saubhagya Yojana", "2017, हर घर तक बिजली कनेक्शन", "2017, electricity connection to every household"], ["PM सूर्य घर योजना", "PM Surya Ghar Yojana", "2024, घर की छत पर सौर संयंत्र के लिए सहायता", "2024, support for rooftop solar plants on homes"], ["अमृत (AMRUT)", "AMRUT", "2015, शहरों में जलापूर्ति और सीवरेज सुधार", "2015, urban water supply and sewerage improvement"], ["स्मार्ट सिटी मिशन", "Smart Cities Mission", "2015, चुनिंदा शहरों का समग्र विकास", "2015, holistic development of selected cities"], ["PM आवास योजना-शहरी", "PM Awas Yojana-Urban", "2015, शहरी गरीबों को आवास सहायता", "2015, housing support for the urban poor"], ["नमामि गंगे", "Namami Gange", "2014, गंगा नदी की सफ़ाई और संरक्षण", "2014, cleaning and conservation of the Ganga"]], "varsh": [["PM जन धन योजना", "PM Jan Dhan Yojana", "28 अगस्त 2014 को शुरू हुई", "Launched on 28 August 2014"], ["PM मुद्रा योजना", "PM Mudra Yojana", "8 अप्रैल 2015 को शुरू हुई", "Launched on 8 April 2015"], ["PM उज्ज्वला योजना", "PM Ujjwala Yojana", "1 मई 2016 को बलिया से शुरू हुई", "Launched on 1 May 2016 from Ballia"], ["आयुष्मान भारत PM-JAY", "Ayushman Bharat PM-JAY", "23 सितंबर 2018 को राँची से शुरू हुआ", "Launched on 23 September 2018 from Ranchi"], ["PM-किसान सम्मान निधि", "PM-KISAN Samman Nidhi", "24 फरवरी 2019 को शुरू हुई", "Launched on 24 February 2019"], ["स्टैंड-अप इंडिया", "Stand-Up India", "5 अप्रैल 2016 को शुरू हुआ", "Launched on 5 April 2016"], ["बेटी बचाओ बेटी पढ़ाओ", "Beti Bachao Beti Padhao", "22 जनवरी 2015 को पानीपत से शुरू हुई", "Launched on 22 January 2015 from Panipat"], ["स्वच्छ भारत मिशन", "Swachh Bharat Mission", "2 अक्टूबर 2014 को शुरू हुआ", "Launched on 2 October 2014"], ["मेक इन इंडिया", "Make in India", "25 सितंबर 2014 को शुरू हुई", "Launched on 25 September 2014"], ["डिजिटल इंडिया", "Digital India", "1 जुलाई 2015 को शुरू हुआ", "Launched on 1 July 2015"], ["स्किल इंडिया मिशन", "Skill India Mission", "15 जुलाई 2015 को शुरू हुआ", "Launched on 15 July 2015"], ["PM फसल बीमा योजना", "PM Fasal Bima Yojana", "खरीफ 2016 से लागू हुई", "Implemented from Kharif 2016"], ["जल जीवन मिशन", "Jal Jeevan Mission", "15 अगस्त 2019 को घोषणा हुई", "Announced on 15 August 2019"], ["PM विश्वकर्मा", "PM Vishwakarma", "17 सितंबर 2023 को शुरू हुआ", "Launched on 17 September 2023"], ["PM सूर्य घर योजना", "PM Surya Ghar Yojana", "फरवरी 2024 में शुरू हुई", "Launched in February 2024"]]};
      function erYojState() {
        if (!window.__erYoj) window.__erYoj = { tab: "vitta", quiz: null };
        return window.__erYoj;
      }
      function erYojBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erYojBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erYojQuizMake(tab) {
        var list = ER_YOJ[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erYojQuizHtml() {
        var st = erYojState(), qz = st.quiz;
        if (!qz) {
          var best = erYojBest();
          return '<button type="button" data-yoj-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-yoj-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "varsh"
          ? erST("इस योजना की शुरुआत का सही विवरण चुनो:", "Choose the correct launch detail for this scheme:")
          : erST("इस योजना का सही विवरण चुनो:", "Choose the correct detail for this scheme:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-yoj-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erYojHtml() {
        var st = erYojState();
        var tabs = ER_YOJ_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-yoj-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_YOJ[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-yoj-card" data-home-extra aria-label="' +
          erST("📋 योजना केंद्र", "Government Schemes Centre") + '">' +
          "<h2>" + erST("📋 योजना केंद्र", "Government Schemes Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC और RRB में सरकारी योजना, शुरुआत वर्ष और लाभ सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Government schemes, launch years and benefits are asked directly in SSC and RRB — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-yoj-quiz" style="margin-top:14px">' +
          erYojQuizHtml() + "</div></section>";
      }
      function erYojRefresh() {
        var card = document.getElementById("er-yoj-card");
        if (card) card.outerHTML = erYojHtml();
      }
      function erYojQuizStart() {
        var st = erYojState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erYojQuizMake(st.tab) };
        erYojRefresh();
      }
      function erYojQuizAnswer(val) {
        var st = erYojState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erYojBest()) {
            try {
              localStorage.setItem("erYojBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erYojQuizMake(st.tab);
        erYojRefresh();
      }
      function erYojQuizStop() {
        erYojState().quiz = null;
        erYojRefresh();
      }
      /* Din-vishesh kendra (14 Dec 2026): SSC / RRB /
         Banking general awareness mein rashtriya
         aur vishwa divas ki tareekhein seedhe
         poochhi jati hain (research: kai sources)
         — 60 maanak tathya 4 samoohon mein +
         chhipaakar abhyaas (streak, best erDinBest
         mein). Kisi site se copy nahi. English
         mode mein angrezi, Hindi leak nahi. */
      var ER_DIN_TABS = [["rashtriya", "राष्ट्रीय दिवस", "National Days"], ["vishwa1", "विश्व दिवस: जन–जून", "World Days: Jan-Jun"], ["vishwa2", "विश्व दिवस: जुल–दिस", "World Days: Jul-Dec"], ["vyakti", "व्यक्ति से जुड़े दिवस", "Person-Linked Days"]];
      var ER_DIN = {"rashtriya": [["प्रवासी भारतीय दिवस", "Pravasi Bharatiya Divas", "9 जनवरी, गांधी जी के दक्षिण अफ्रीका से लौटने की याद", "9 January, marking Gandhi's return from South Africa"], ["राष्ट्रीय युवा दिवस", "National Youth Day", "12 जनवरी, स्वामी विवेकानंद का जन्मदिन", "12 January, birth anniversary of Swami Vivekananda"], ["सेना दिवस", "Army Day", "15 जनवरी, भारतीय सेना का दिवस", "15 January, day of the Indian Army"], ["राष्ट्रीय बालिका दिवस", "National Girl Child Day", "24 जनवरी, बालिका सशक्तीकरण के लिए", "24 January, for empowerment of the girl child"], ["राष्ट्रीय मतदाता दिवस", "National Voters' Day", "25 जनवरी, चुनाव आयोग की स्थापना की याद", "25 January, marking the founding of the Election Commission"], ["गणतंत्र दिवस", "Republic Day", "26 जनवरी, संविधान 1950 में लागू हुआ", "26 January, the Constitution came into force in 1950"], ["शहीद दिवस", "Martyrs' Day", "30 जनवरी, महात्मा गांधी की पुण्यतिथि", "30 January, death anniversary of Mahatma Gandhi"], ["राष्ट्रीय विज्ञान दिवस", "National Science Day", "28 फरवरी, रमन प्रभाव की खोज की याद", "28 February, marking the discovery of the Raman effect"], ["राष्ट्रीय पंचायती राज दिवस", "National Panchayati Raj Day", "24 अप्रैल, पंचायती राज व्यवस्था का दिवस", "24 April, day of the Panchayati Raj system"], ["राष्ट्रीय चिकित्सक दिवस", "National Doctors' Day", "1 जुलाई, डॉ. बिधान चंद्र रॉय का जन्मदिन", "1 July, birth anniversary of Dr Bidhan Chandra Roy"], ["स्वतंत्रता दिवस", "Independence Day", "15 अगस्त, भारत 1947 में स्वतंत्र हुआ", "15 August, India became independent in 1947"], ["राष्ट्रीय खेल दिवस", "National Sports Day", "29 अगस्त, मेजर ध्यानचंद का जन्मदिन", "29 August, birth anniversary of Major Dhyan Chand"], ["शिक्षक दिवस", "Teachers' Day", "5 सितंबर, डॉ. सर्वपल्ली राधाकृष्णन का जन्मदिन", "5 September, birth anniversary of Dr S. Radhakrishnan"], ["हिंदी दिवस", "Hindi Diwas", "14 सितंबर, हिंदी को राजभाषा का दर्जा मिला", "14 September, Hindi was adopted as an official language"], ["संविधान दिवस", "Constitution Day", "26 नवंबर, संविधान 1949 में अंगीकृत हुआ", "26 November, the Constitution was adopted in 1949"]], "vishwa1": [["विश्व हिंदी दिवस", "World Hindi Day", "10 जनवरी, हिंदी भाषा का विश्व दिवस", "10 January, world day of the Hindi language"], ["विश्व आर्द्रभूमि दिवस", "World Wetlands Day", "2 फरवरी, आर्द्रभूमियों के संरक्षण के लिए", "2 February, for the conservation of wetlands"], ["विश्व कैंसर दिवस", "World Cancer Day", "4 फरवरी, कैंसर जागरूकता के लिए", "4 February, for cancer awareness"], ["अंतरराष्ट्रीय मातृभाषा दिवस", "International Mother Language Day", "21 फरवरी, भाषाई विविधता के लिए", "21 February, for linguistic diversity"], ["विश्व वन्यजीव दिवस", "World Wildlife Day", "3 मार्च, वन्यजीव संरक्षण के लिए", "3 March, for wildlife conservation"], ["अंतरराष्ट्रीय महिला दिवस", "International Women's Day", "8 मार्च, महिला अधिकारों का दिवस", "8 March, day of women's rights"], ["विश्व जल दिवस", "World Water Day", "22 मार्च, जल संरक्षण के लिए", "22 March, for water conservation"], ["विश्व स्वास्थ्य दिवस", "World Health Day", "7 अप्रैल, WHO की स्थापना की याद", "7 April, marking the founding of the WHO"], ["पृथ्वी दिवस", "Earth Day", "22 अप्रैल, पर्यावरण संरक्षण के लिए", "22 April, for environmental protection"], ["अंतरराष्ट्रीय श्रमिक दिवस", "International Labour Day", "1 मई, श्रमिकों के सम्मान का दिवस", "1 May, day honouring workers"], ["विश्व प्रेस स्वतंत्रता दिवस", "World Press Freedom Day", "3 मई, प्रेस की स्वतंत्रता के लिए", "3 May, for freedom of the press"], ["विश्व पर्यावरण दिवस", "World Environment Day", "5 जून, पर्यावरण जागरूकता के लिए", "5 June, for environmental awareness"], ["विश्व महासागर दिवस", "World Oceans Day", "8 जून, महासागरों के संरक्षण के लिए", "8 June, for the conservation of oceans"], ["अंतरराष्ट्रीय योग दिवस", "International Day of Yoga", "21 जून, भारत के प्रस्ताव पर UN ने घोषित किया", "21 June, declared by the UN on India's proposal"], ["अंतरराष्ट्रीय ओलंपिक दिवस", "International Olympic Day", "23 जून, ओलंपिक आंदोलन का दिवस", "23 June, day of the Olympic movement"]], "vishwa2": [["विश्व जनसंख्या दिवस", "World Population Day", "11 जुलाई, जनसंख्या जागरूकता के लिए", "11 July, for population awareness"], ["विश्व युवा कौशल दिवस", "World Youth Skills Day", "15 जुलाई, युवाओं के कौशल के लिए", "15 July, for the skills of young people"], ["अंतरराष्ट्रीय बाघ दिवस", "International Tiger Day", "29 जुलाई, बाघ संरक्षण के लिए", "29 July, for tiger conservation"], ["विश्व आदिवासी दिवस", "World Tribal Day", "9 अगस्त, आदिवासी समुदायों का दिवस", "9 August, day of indigenous communities"], ["अंतरराष्ट्रीय साक्षरता दिवस", "International Literacy Day", "8 सितंबर, साक्षरता बढ़ाने के लिए", "8 September, for promoting literacy"], ["विश्व ओज़ोन दिवस", "World Ozone Day", "16 सितंबर, ओज़ोन परत की रक्षा के लिए", "16 September, for protecting the ozone layer"], ["विश्व पर्यटन दिवस", "World Tourism Day", "27 सितंबर, पर्यटन जागरूकता के लिए", "27 September, for tourism awareness"], ["अंतरराष्ट्रीय अहिंसा दिवस", "International Day of Non-Violence", "2 अक्टूबर, गांधी जी का जन्मदिन", "2 October, birth anniversary of Mahatma Gandhi"], ["अंतरराष्ट्रीय बालिका दिवस", "International Day of the Girl Child", "11 अक्टूबर, बालिकाओं के अधिकारों के लिए", "11 October, for the rights of girl children"], ["विश्व खाद्य दिवस", "World Food Day", "16 अक्टूबर, खाद्य सुरक्षा के लिए", "16 October, for food security"], ["संयुक्त राष्ट्र दिवस", "United Nations Day", "24 अक्टूबर, UN चार्टर 1945 में लागू हुआ", "24 October, the UN Charter came into force in 1945"], ["विश्व मधुमेह दिवस", "World Diabetes Day", "14 नवंबर, मधुमेह जागरूकता के लिए", "14 November, for diabetes awareness"], ["विश्व बाल दिवस", "World Children's Day", "20 नवंबर, बच्चों के अधिकारों का दिवस", "20 November, day of children's rights"], ["विश्व एड्स दिवस", "World AIDS Day", "1 दिसंबर, HIV/एड्स जागरूकता के लिए", "1 December, for HIV/AIDS awareness"], ["मानव अधिकार दिवस", "Human Rights Day", "10 दिसंबर, मानव अधिकार घोषणा की याद", "10 December, marking the Universal Declaration of Human Rights"]], "vyakti": [["स्वामी विवेकानंद", "Swami Vivekananda", "12 जनवरी को राष्ट्रीय युवा दिवस मनता है", "National Youth Day is observed on 12 January"], ["सुभाष चंद्र बोस", "Subhas Chandra Bose", "23 जनवरी को पराक्रम दिवस मनता है", "Parakram Diwas is observed on 23 January"], ["सी. वी. रमन", "C. V. Raman", "28 फरवरी को राष्ट्रीय विज्ञान दिवस मनता है", "National Science Day is observed on 28 February"], ["बी. आर. अंबेडकर", "B. R. Ambedkar", "14 अप्रैल को अंबेडकर जयंती मनती है", "Ambedkar Jayanti is observed on 14 April"], ["राजीव गांधी", "Rajiv Gandhi", "20 अगस्त को सद्भावना दिवस मनता है", "Sadbhavana Diwas is observed on 20 August"], ["मेजर ध्यानचंद", "Major Dhyan Chand", "29 अगस्त को राष्ट्रीय खेल दिवस मनता है", "National Sports Day is observed on 29 August"], ["सर्वपल्ली राधाकृष्णन", "S. Radhakrishnan", "5 सितंबर को शिक्षक दिवस मनता है", "Teachers' Day is observed on 5 September"], ["महात्मा गांधी", "Mahatma Gandhi", "2 अक्टूबर को गांधी जयंती मनती है", "Gandhi Jayanti is observed on 2 October"], ["लाल बहादुर शास्त्री", "Lal Bahadur Shastri", "2 अक्टूबर को शास्त्री जयंती भी मनती है", "Shastri Jayanti is also observed on 2 October"], ["ए. पी. जे. अब्दुल कलाम", "A. P. J. Abdul Kalam", "15 अक्टूबर को विश्व विद्यार्थी दिवस मनता है", "World Students' Day is observed on 15 October"], ["सरदार वल्लभभाई पटेल", "Sardar Vallabhbhai Patel", "31 अक्टूबर को राष्ट्रीय एकता दिवस मनता है", "National Unity Day is observed on 31 October"], ["मौलाना अबुल कलाम आज़ाद", "Maulana Abul Kalam Azad", "11 नवंबर को राष्ट्रीय शिक्षा दिवस मनता है", "National Education Day is observed on 11 November"], ["जवाहरलाल नेहरू", "Jawaharlal Nehru", "14 नवंबर को बाल दिवस मनता है", "Children's Day is observed on 14 November"], ["चौधरी चरण सिंह", "Chaudhary Charan Singh", "23 दिसंबर को किसान दिवस मनता है", "Kisan Diwas is observed on 23 December"], ["अटल बिहारी वाजपेयी", "Atal Bihari Vajpayee", "25 दिसंबर को सुशासन दिवस मनता है", "Good Governance Day is observed on 25 December"]]};
      function erDinState() {
        if (!window.__erDin) window.__erDin = { tab: "rashtriya", quiz: null };
        return window.__erDin;
      }
      function erDinBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erDinBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erDinQuizMake(tab) {
        var list = ER_DIN[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erDinQuizHtml() {
        var st = erDinState(), qz = st.quiz;
        if (!qz) {
          var best = erDinBest();
          return '<button type="button" data-din-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-din-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = st.tab === "vyakti"
          ? erST("इस व्यक्ति से जुड़े दिवस का सही विवरण चुनो:", "Choose the correct day linked to this person:")
          : erST("इस दिवस की सही तारीख़ व विवरण चुनो:", "Choose the correct date and detail for this day:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-din-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erDinHtml() {
        var st = erDinState();
        var tabs = ER_DIN_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-din-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_DIN[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-din-card" data-home-extra aria-label="' +
          erST("📅 दिन-विशेष केंद्र", "Important Days Centre") + '">' +
          "<h2>" + erST("📅 दिन-विशेष केंद्र", "Important Days Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, RRB और Banking में राष्ट्रीय व विश्व दिवस की तारीख़ें सीधे पूछी जाती हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "National and world day dates are asked directly in SSC, RRB and Banking — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-din-quiz" style="margin-top:14px">' +
          erDinQuizHtml() + "</div></section>";
      }
      function erDinRefresh() {
        var card = document.getElementById("er-din-card");
        if (card) card.outerHTML = erDinHtml();
      }
      function erDinQuizStart() {
        var st = erDinState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erDinQuizMake(st.tab) };
        erDinRefresh();
      }
      function erDinQuizAnswer(val) {
        var st = erDinState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erDinBest()) {
            try {
              localStorage.setItem("erDinBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erDinQuizMake(st.tab);
        erDinRefresh();
      }
      function erDinQuizStop() {
        erDinState().quiz = null;
        erDinRefresh();
      }
      /* Computer kendra (14 Dec 2026): SSC / RRB /
         Banking mein computer se full form,
         shortcut, memory ikayi-peedhi aur
         internet-suraksha ke sawal seedhe aate
         hain (research: kai sources) — 60
         maanak tathya 4 samoohon mein +
         chhipaakar abhyaas (streak, best
         erCmpBest mein). Kisi site se copy
         nahi. English mode mein angrezi,
         Hindi leak nahi. */
      var ER_CMP_TABS = [["full", "Full Form", "Full Forms"], ["short", "Shortcut कुंजी", "Shortcut Keys"], ["mem", "Memory व पीढ़ी", "Memory & Generations"], ["net", "Internet व सुरक्षा", "Internet & Security"]];
      var ER_CMP = {"full": [["CPU", "CPU", "Central Processing Unit, computer का दिमाग़", "Central Processing Unit, the brain of the computer"], ["ALU", "ALU", "Arithmetic Logic Unit, गणना और तर्क का काम", "Arithmetic Logic Unit, does arithmetic and logic"], ["RAM", "RAM", "Random Access Memory, अस्थायी memory", "Random Access Memory, temporary memory"], ["ROM", "ROM", "Read Only Memory, स्थायी memory", "Read Only Memory, permanent memory"], ["BIOS", "BIOS", "Basic Input Output System, start पर जाँच", "Basic Input Output System, checks at startup"], ["USB", "USB", "Universal Serial Bus, device जोड़ने का port", "Universal Serial Bus, port to connect devices"], ["PDF", "PDF", "Portable Document Format, दस्तावेज़ file", "Portable Document Format, document file"], ["HTML", "HTML", "HyperText Markup Language, web page की भाषा", "HyperText Markup Language, language of web pages"], ["URL", "URL", "Uniform Resource Locator, web का पता", "Uniform Resource Locator, address on the web"], ["HTTP", "HTTP", "HyperText Transfer Protocol, web data का नियम", "HyperText Transfer Protocol, rule for web data"], ["GUI", "GUI", "Graphical User Interface, तस्वीर वाला screen", "Graphical User Interface, picture-based screen"], ["OCR", "OCR", "Optical Character Reader, छपा अक्षर पढ़े", "Optical Character Reader, reads printed text"], ["OMR", "OMR", "Optical Mark Reader, answer sheet के गोले पढ़े", "Optical Mark Reader, reads answer-sheet bubbles"], ["MICR", "MICR", "Magnetic Ink Character Reader, cheque पर काम", "Magnetic Ink Character Reader, used on cheques"], ["UPS", "UPS", "Uninterruptible Power Supply, बिजली जाने पर सहारा", "Uninterruptible Power Supply, backup when power fails"]], "short": [["Ctrl + C", "Ctrl + C", "Copy करना", "Copy the selection"], ["Ctrl + X", "Ctrl + X", "Cut करना", "Cut the selection"], ["Ctrl + V", "Ctrl + V", "Paste करना", "Paste the selection"], ["Ctrl + Z", "Ctrl + Z", "Undo, पिछला काम वापस", "Undo the last action"], ["Ctrl + Y", "Ctrl + Y", "Redo, undo को आगे करना", "Redo the undone action"], ["Ctrl + A", "Ctrl + A", "सब select करना", "Select everything"], ["Ctrl + S", "Ctrl + S", "File save करना", "Save the file"], ["Ctrl + P", "Ctrl + P", "Print करना", "Print the document"], ["Ctrl + F", "Ctrl + F", "खोजना, Find खोलना", "Open Find to search"], ["Ctrl + H", "Ctrl + H", "MS Word में Replace खोलना", "Open Replace in MS Word"], ["Ctrl + K", "Ctrl + K", "Hyperlink जोड़ना", "Insert a hyperlink"], ["Ctrl + B", "Ctrl + B", "Bold करना", "Make text bold"], ["Ctrl + I", "Ctrl + I", "Italic करना", "Make text italic"], ["Ctrl + U", "Ctrl + U", "Underline करना", "Underline the text"], ["Alt + F4", "Alt + F4", "खुली window बंद करना", "Close the active window"]], "mem": [["1 Byte", "1 Byte", "8 bit के बराबर", "Equal to 8 bits"], ["1 KB", "1 KB", "1024 byte के बराबर", "Equal to 1024 bytes"], ["1 MB", "1 MB", "1024 KB के बराबर", "Equal to 1024 KB"], ["1 GB", "1 GB", "1024 MB के बराबर", "Equal to 1024 MB"], ["1 TB", "1 TB", "1024 GB के बराबर", "Equal to 1024 GB"], ["Nibble", "Nibble", "4 bit का समूह", "A group of 4 bits"], ["RAM की प्रकृति", "Nature of RAM", "Volatile, बिजली बंद तो data गया", "Volatile, data is lost when power is off"], ["ROM की प्रकृति", "Nature of ROM", "Non-volatile, data बना रहता है", "Non-volatile, data stays stored"], ["Cache Memory", "Cache Memory", "CPU और RAM के बीच की तेज़ memory", "Fast memory between the CPU and RAM"], ["Register", "Register", "CPU के अंदर सबसे तेज़ memory", "Fastest memory inside the CPU"], ["पहली पीढ़ी", "First generation", "Vacuum tube का उपयोग", "Used vacuum tubes"], ["दूसरी पीढ़ी", "Second generation", "Transistor का उपयोग", "Used transistors"], ["तीसरी पीढ़ी", "Third generation", "Integrated Circuit, IC का उपयोग", "Used Integrated Circuits, ICs"], ["चौथी पीढ़ी", "Fourth generation", "Microprocessor का उपयोग", "Used microprocessors"], ["पाँचवीं पीढ़ी", "Fifth generation", "Artificial Intelligence पर आधारित", "Based on Artificial Intelligence"]], "net": [["WWW", "WWW", "World Wide Web, Tim Berners-Lee ने बनाया", "World Wide Web, created by Tim Berners-Lee"], ["IPv4", "IPv4", "32-bit का internet पता", "A 32-bit internet address"], ["IPv6", "IPv6", "128-bit का internet पता", "A 128-bit internet address"], ["DNS", "DNS", "नाम को IP पते में बदलता है", "Converts names into IP addresses"], ["SMTP", "SMTP", "Email भेजने का protocol", "Protocol for sending email"], ["IMAP", "IMAP", "Email server पर रखकर पढ़ना", "Read email while it stays on the server"], ["FTP", "FTP", "File Transfer Protocol, file भेजना-लेना", "File Transfer Protocol, sends and receives files"], ["Firewall", "Firewall", "Network को अनचाही पहुँच से रोकता है", "Blocks unwanted access to a network"], ["Phishing", "Phishing", "नकली संदेश से जानकारी चुराना", "Stealing information through fake messages"], ["Ransomware", "Ransomware", "Data बंद करके फिरौती माँगना", "Locking data and demanding ransom"], ["Antivirus", "Antivirus", "हानिकारक software से रक्षा करता है", "Protects against harmful software"], ["HTTPS", "HTTPS", "सुरक्षित web संबंध, ताले का निशान", "Secure web connection, shown by a lock"], ["Cookie", "Cookie", "Website द्वारा रखी छोटी जानकारी file", "Small information file stored by a website"], ["LAN", "LAN", "Local Area Network, छोटे क्षेत्र का network", "Local Area Network, network of a small area"], ["WAN", "WAN", "Wide Area Network, बड़े क्षेत्र का network", "Wide Area Network, network of a large area"]]};
      function erCmpState() {
        if (!window.__erCmp) window.__erCmp = { tab: "full", quiz: null };
        return window.__erCmp;
      }
      function erCmpBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erCmpBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erCmpQuizMake(tab) {
        var list = ER_CMP[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erCmpQuizHtml() {
        var st = erCmpState(), qz = st.quiz;
        if (!qz) {
          var best = erCmpBest();
          return '<button type="button" data-cmp-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-cmp-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-cmp-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erCmpHtml() {
        var st = erCmpState();
        var tabs = ER_CMP_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-cmp-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_CMP[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-cmp-card" data-home-extra aria-label="' +
          erST("💻 कंप्यूटर केंद्र", "Computer Centre") + '">' +
          "<h2>" + erST("💻 कंप्यूटर केंद्र", "Computer Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, RRB और Banking में computer के full form, shortcut और memory के सवाल सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Computer full forms, shortcuts and memory facts are asked directly in SSC, RRB and Banking — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-cmp-quiz" style="margin-top:14px">' +
          erCmpQuizHtml() + "</div></section>";
      }
      function erCmpRefresh() {
        var card = document.getElementById("er-cmp-card");
        if (card) card.outerHTML = erCmpHtml();
      }
      function erCmpQuizStart() {
        var st = erCmpState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erCmpQuizMake(st.tab) };
        erCmpRefresh();
      }
      function erCmpQuizAnswer(val) {
        var st = erCmpState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erCmpBest()) {
            try {
              localStorage.setItem("erCmpBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erCmpQuizMake(st.tab);
        erCmpRefresh();
      }
      function erCmpQuizStop() {
        erCmpState().quiz = null;
        erCmpRefresh();
      }
      /* Railway kendra (14 Dec 2026): RRB NTPC / ALP /
         Group D mein zone-mukhyalaya, rail
         itihaas, pramukh train aur takneek-
         record ke sawal seedhe aate hain
         (research: kai sources) — 63 tathya
         4 samoohon mein + chhipaakar abhyaas
         (streak, best erRailBest mein). Kisi
         site se copy nahi. English mode mein
         angrezi, Hindi leak nahi. */
      var ER_RAIL_TABS = [["zone", "Zone व मुख्यालय", "Zones & Headquarters"], ["hist", "इतिहास व पहले", "History & Firsts"], ["train", "प्रमुख ट्रेन", "Major Trains"], ["tech", "तकनीक व रिकॉर्ड", "Technology & Records"]];
      var ER_RAIL = {"zone": [["Northern Railway (NR)", "Northern Railway (NR)", "मुख्यालय दिल्ली", "Headquarters at Delhi"], ["Central Railway (CR)", "Central Railway (CR)", "मुख्यालय मुंबई CSMT", "Headquarters at Mumbai CSMT"], ["Western Railway (WR)", "Western Railway (WR)", "मुख्यालय मुंबई Churchgate", "Headquarters at Mumbai Churchgate"], ["Eastern Railway (ER)", "Eastern Railway (ER)", "मुख्यालय कोलकाता", "Headquarters at Kolkata"], ["South Eastern Railway (SER)", "South Eastern Railway (SER)", "मुख्यालय कोलकाता Garden Reach", "Headquarters at Kolkata Garden Reach"], ["Southern Railway (SR)", "Southern Railway (SR)", "मुख्यालय चेन्नई", "Headquarters at Chennai"], ["South Central Railway (SCR)", "South Central Railway (SCR)", "मुख्यालय सिकंदराबाद", "Headquarters at Secunderabad"], ["North Eastern Railway (NER)", "North Eastern Railway (NER)", "मुख्यालय गोरखपुर", "Headquarters at Gorakhpur"], ["Northeast Frontier Railway (NFR)", "Northeast Frontier Railway (NFR)", "मुख्यालय मालीगाँव, गुवाहाटी", "Headquarters at Maligaon, Guwahati"], ["East Central Railway (ECR)", "East Central Railway (ECR)", "मुख्यालय हाजीपुर", "Headquarters at Hajipur"], ["East Coast Railway (ECoR)", "East Coast Railway (ECoR)", "मुख्यालय भुवनेश्वर", "Headquarters at Bhubaneswar"], ["North Central Railway (NCR)", "North Central Railway (NCR)", "मुख्यालय प्रयागराज", "Headquarters at Prayagraj"], ["North Western Railway (NWR)", "North Western Railway (NWR)", "मुख्यालय जयपुर", "Headquarters at Jaipur"], ["South East Central Railway (SECR)", "South East Central Railway (SECR)", "मुख्यालय बिलासपुर", "Headquarters at Bilaspur"], ["South Western Railway (SWR)", "South Western Railway (SWR)", "मुख्यालय हुब्बल्ली", "Headquarters at Hubballi"], ["West Central Railway (WCR)", "West Central Railway (WCR)", "मुख्यालय जबलपुर", "Headquarters at Jabalpur"], ["Metro Railway, कोलकाता", "Metro Railway, Kolkata", "कोलकाता Metro चलाने वाला zone", "Zone that runs the Kolkata Metro"], ["South Coast Railway (SCoR)", "South Coast Railway (SCoR)", "मुख्यालय विशाखापत्तनम, सबसे नया zone", "Headquarters at Visakhapatnam, the newest zone"]], "hist": [["पहली passenger train", "First passenger train", "16 अप्रैल 1853, मुंबई से ठाणे, 34 km", "16 April 1853, Mumbai to Thane, 34 km"], ["पूर्व की पहली train", "First train in the east", "1854, हावड़ा से हुगली", "1854, Howrah to Hooghly"], ["Darjeeling Himalayan Railway", "Darjeeling Himalayan Railway", "1881 में खुली, UNESCO विश्व धरोहर", "Opened in 1881, a UNESCO World Heritage line"], ["Railway Board", "Railway Board", "1905 में गठन हुआ", "Formed in 1905"], ["अलग Railway Budget", "Separate Railway Budget", "1924 से अलग, 2017 में आम budget में मिला", "Separate from 1924, merged into the general budget in 2017"], ["पहली electric train", "First electric train", "1925, मुंबई VT से कुर्ला", "1925, Mumbai VT to Kurla"], ["पहला zone", "First zone", "Southern Railway, 1951 में बना", "Southern Railway, formed in 1951"], ["रेल शताब्दी", "Railway centenary", "1953 में भारतीय रेल के 100 वर्ष पूरे", "100 years of Indian Railways completed in 1953"], ["पहली Rajdhani", "First Rajdhani", "1969, हावड़ा से नई दिल्ली", "1969, Howrah to New Delhi"], ["कोलकाता Metro", "Kolkata Metro", "1984, भारत की पहली Metro सेवा", "1984, India's first Metro service"], ["Computerised reservation", "Computerised reservation", "1986, नई दिल्ली से शुरुआत", "1986, started from New Delhi"], ["पहली Shatabdi", "First Shatabdi", "1988, नई दिल्ली से झाँसी", "1988, New Delhi to Jhansi"], ["Konkan Railway", "Konkan Railway", "1998 में पूरा मार्ग चालू, मुंबई से मंगलुरु", "Full route opened in 1998, Mumbai to Mangaluru"], ["Delhi Metro", "Delhi Metro", "2002 में पहली सेवा शुरू", "First service started in 2002"], ["पहली Vande Bharat", "First Vande Bharat", "2019, नई दिल्ली से वाराणसी", "2019, New Delhi to Varanasi"]], "train": [["Rajdhani Express", "Rajdhani Express", "राजधानी को जोड़ने वाली तेज़ AC सेवा", "Fast AC service connecting the national capital"], ["Shatabdi Express", "Shatabdi Express", "दिन में जाकर लौटने वाली तेज़ सेवा", "Fast daytime service that returns the same day"], ["Vande Bharat Express", "Vande Bharat Express", "स्वचालित semi-high-speed train", "Self-propelled semi-high-speed train"], ["Gatimaan Express", "Gatimaan Express", "2016, दिल्ली से आगरा, 160 km/h तक", "2016, Delhi to Agra, up to 160 km/h"], ["Tejas Express", "Tejas Express", "2017, मुंबई से गोवा पहली सेवा", "2017, first service from Mumbai to Goa"], ["Duronto Express", "Duronto Express", "लंबी दूरी की बिना रुके चलने वाली सेवा", "Long-distance non-stop service"], ["Garib Rath", "Garib Rath", "कम किराये वाली AC सेवा", "Low-fare AC service"], ["Humsafar Express", "Humsafar Express", "पूरी तरह 3AC वाली सेवा", "Fully 3AC service"], ["Antyodaya Express", "Antyodaya Express", "बिना reservation वाली superfast सेवा", "Unreserved superfast service"], ["Amrit Bharat Express", "Amrit Bharat Express", "2023 से push-pull non-AC सेवा", "Push-pull non-AC service since 2023"], ["Namo Bharat", "Namo Bharat", "Delhi-Meerut RRTS की regional rapid सेवा", "Regional rapid service on the Delhi-Meerut RRTS"], ["Vivek Express", "Vivek Express", "डिब्रूगढ़ से कन्याकुमारी, सबसे लंबा मार्ग", "Dibrugarh to Kanyakumari, the longest route"], ["Himsagar Express", "Himsagar Express", "जम्मू से कन्याकुमारी तक चलती है", "Runs from Jammu to Kanyakumari"], ["Palace on Wheels", "Palace on Wheels", "राजस्थान की शाही luxury train", "Royal luxury train of Rajasthan"], ["Maharajas' Express", "Maharajas' Express", "भारत की प्रमुख luxury train", "India's leading luxury train"]], "tech": [["Broad gauge", "Broad gauge", "पटरियों के बीच दूरी 1,676 mm", "Distance between rails is 1,676 mm"], ["Metre gauge", "Metre gauge", "पटरियों के बीच दूरी 1,000 mm", "Distance between rails is 1,000 mm"], ["Kavach", "Kavach", "स्वदेशी Automatic Train Protection प्रणाली", "Indigenous Automatic Train Protection system"], ["LHB coach", "LHB coach", "सुरक्षित, टकराव में एक-दूसरे पर न चढ़ने वाले coach", "Safer coaches that do not climb over each other in a crash"], ["ICF, चेन्नई", "ICF, Chennai", "Integral Coach Factory, coach बनाने का कारखाना", "Integral Coach Factory, makes coaches"], ["CLW, चित्तरंजन", "CLW, Chittaranjan", "Chittaranjan Locomotive Works, engine कारखाना", "Chittaranjan Locomotive Works, locomotive factory"], ["BLW, वाराणसी", "BLW, Varanasi", "Banaras Locomotive Works", "Banaras Locomotive Works at Varanasi"], ["RCF, कपूरथला", "RCF, Kapurthala", "Rail Coach Factory, पंजाब में", "Rail Coach Factory in Punjab"], ["RDSO, लखनऊ", "RDSO, Lucknow", "रेलवे का अनुसंधान व मानक संगठन", "Railway research and standards organisation"], ["IRCTC", "IRCTC", "online ticket, catering व पर्यटन की कंपनी", "Company for online tickets, catering and tourism"], ["CRIS", "CRIS", "रेलवे की IT प्रणाली बनाने वाली संस्था", "Body that builds railway IT systems"], ["Chenab पुल", "Chenab bridge", "नदी से 359 m ऊँचा, विश्व का सबसे ऊँचा रेल arch पुल", "359 m above the river, the world's highest railway arch bridge"], ["Bogibeel पुल", "Bogibeel bridge", "असम में 4.94 km लंबा रेल-सड़क पुल", "4.94 km rail-cum-road bridge in Assam"], ["हुब्बल्ली platform", "Hubballi platform", "1,507 m, विश्व का सबसे लंबा platform", "1,507 m, the longest platform in the world"], ["घूम station", "Ghum station", "2,258 m ऊँचाई, भारत का सबसे ऊँचा station", "At 2,258 m, India's highest station"]]};
      function erRailState() {
        if (!window.__erRail) window.__erRail = { tab: "zone", quiz: null };
        return window.__erRail;
      }
      function erRailBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erRailBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erRailQuizMake(tab) {
        var list = ER_RAIL[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erRailQuizHtml() {
        var st = erRailState(), qz = st.quiz;
        if (!qz) {
          var best = erRailBest();
          return '<button type="button" data-rail-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-rail-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-rail-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erRailHtml() {
        var st = erRailState();
        var tabs = ER_RAIL_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-rail-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_RAIL[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-rail-card" data-home-extra aria-label="' +
          erST("🚆 रेलवे केंद्र", "Railway Centre") + '">' +
          "<h2>" + erST("🚆 रेलवे केंद्र", "Railway Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("RRB NTPC, ALP और Group D में zone के मुख्यालय, रेल इतिहास और प्रमुख train के सवाल सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Zone headquarters, railway history and major trains are asked directly in RRB NTPC, ALP and Group D — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-rail-quiz" style="margin-top:14px">' +
          erRailQuizHtml() + "</div></section>";
      }
      function erRailRefresh() {
        var card = document.getElementById("er-rail-card");
        if (card) card.outerHTML = erRailHtml();
      }
      function erRailQuizStart() {
        var st = erRailState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erRailQuizMake(st.tab) };
        erRailRefresh();
      }
      function erRailQuizAnswer(val) {
        var st = erRailState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erRailBest()) {
            try {
              localStorage.setItem("erRailBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erRailQuizMake(st.tab);
        erRailRefresh();
      }
      function erRailQuizStop() {
        erRailState().quiz = null;
        erRailRefresh();
      }
      /* Banking kendra (14 Dec 2026): IBPS PO / Clerk
         aur SSC mein RBI, bank mukhyalaya,
         shabdawali aur banking itihaas ke
         sawal seedhe aate hain (research: kai
         sources) — 60 tathya 4 samoohon mein
         + chhipaakar abhyaas (streak, best
         erBankBest mein). Kisi site se copy
         nahi. English mode mein angrezi,
         Hindi leak nahi. */
      var ER_BANK_TABS = [["rbi", "RBI व नियामक", "RBI & Regulators"], ["hq", "बैंक मुख्यालय", "Bank Headquarters"], ["term", "शब्दावली", "Key Terms"], ["hist", "इतिहास व पहले", "History & Firsts"]];
      var ER_BANK = {"rbi": [["RBI स्थापना", "RBI founded", "1 अप्रैल 1935, RBI Act 1934 के तहत", "1 April 1935, under the RBI Act 1934"], ["RBI राष्ट्रीयकरण", "RBI nationalised", "1 जनवरी 1949 को राष्ट्रीयकृत", "Nationalised on 1 January 1949"], ["RBI मुख्यालय", "RBI headquarters", "मुंबई में है", "Located in Mumbai"], ["पहले RBI Governor", "First RBI Governor", "Sir Osborne Smith (1935)", "Sir Osborne Smith (1935)"], ["पहले भारतीय RBI Governor", "First Indian RBI Governor", "C. D. Deshmukh (1943)", "C. D. Deshmukh (1943)"], ["नोट जारी करना", "Issuing currency notes", "₹1 छोड़कर सभी नोट RBI जारी करता है", "RBI issues all notes except the ₹1 note"], ["₹1 नोट व सिक्के", "₹1 note and coins", "वित्त मंत्रालय जारी करता है", "Issued by the Finance Ministry"], ["Monetary Policy", "Monetary Policy", "MPC तय करती है, लक्ष्य CPI मुद्रास्फीति", "Decided by the MPC, targeting CPI inflation"], ["NABARD", "NABARD", "1982, मुख्यालय मुंबई, कृषि व ग्रामीण विकास", "1982, headquarters Mumbai, for agriculture and rural development"], ["SIDBI", "SIDBI", "1990, मुख्यालय लखनऊ, लघु उद्योग हेतु", "1990, headquarters Lucknow, for small industries"], ["EXIM Bank", "EXIM Bank", "1982, मुख्यालय मुंबई, निर्यात-आयात हेतु", "1982, headquarters Mumbai, for export-import finance"], ["NHB", "NHB", "1988, मुख्यालय नई दिल्ली, आवास वित्त हेतु", "1988, headquarters New Delhi, for housing finance"], ["SEBI", "SEBI", "मुख्यालय मुंबई, share bazaar का नियामक", "Headquarters Mumbai, regulator of the stock market"], ["IRDAI", "IRDAI", "मुख्यालय हैदराबाद, बीमा क्षेत्र का नियामक", "Headquarters Hyderabad, regulator of insurance"], ["DICGC", "DICGC", "जमा बीमा ₹5 लाख तक प्रति जमाकर्ता", "Deposit insurance up to ₹5 lakh per depositor"]], "hq": [["State Bank of India (SBI)", "State Bank of India (SBI)", "मुख्यालय मुंबई, सबसे बड़ा बैंक", "Headquarters Mumbai, the largest bank"], ["Punjab National Bank (PNB)", "Punjab National Bank (PNB)", "मुख्यालय नई दिल्ली, स्थापना 1894", "Headquarters New Delhi, founded 1894"], ["Bank of Baroda", "Bank of Baroda", "मुख्यालय वडोदरा, स्थापना 1908", "Headquarters Vadodara, founded 1908"], ["Canara Bank", "Canara Bank", "मुख्यालय बेंगलुरु, स्थापना 1906", "Headquarters Bengaluru, founded 1906"], ["Union Bank of India", "Union Bank of India", "मुख्यालय मुंबई, स्थापना 1919", "Headquarters Mumbai, founded 1919"], ["Bank of India", "Bank of India", "मुख्यालय मुंबई, स्थापना 1906 में हुई", "Headquarters Mumbai, founded in 1906"], ["Indian Bank", "Indian Bank", "मुख्यालय चेन्नई, स्थापना 1907", "Headquarters Chennai, founded 1907"], ["Central Bank of India", "Central Bank of India", "मुख्यालय मुंबई, स्थापना 1911", "Headquarters Mumbai, founded 1911"], ["Indian Overseas Bank", "Indian Overseas Bank", "मुख्यालय चेन्नई, स्थापना 1937", "Headquarters Chennai, founded 1937"], ["UCO Bank", "UCO Bank", "मुख्यालय कोलकाता, स्थापना 1943", "Headquarters Kolkata, founded 1943"], ["Bank of Maharashtra", "Bank of Maharashtra", "मुख्यालय पुणे, स्थापना 1935", "Headquarters Pune, founded 1935"], ["Punjab & Sind Bank", "Punjab & Sind Bank", "मुख्यालय नई दिल्ली, स्थापना 1908", "Headquarters New Delhi, founded 1908"], ["HDFC Bank", "HDFC Bank", "मुख्यालय मुंबई, सबसे बड़ा निजी बैंक", "Headquarters Mumbai, the largest private bank"], ["ICICI Bank", "ICICI Bank", "मुख्यालय मुंबई, स्थापना 1994", "Headquarters Mumbai, founded 1994"], ["Axis Bank", "Axis Bank", "मुख्यालय मुंबई, स्थापना 1993", "Headquarters Mumbai, founded 1993"]], "term": [["Repo Rate", "Repo Rate", "RBI बैंकों को जिस दर पर ऋण देता है", "Rate at which RBI lends to banks"], ["Reverse Repo Rate", "Reverse Repo Rate", "बैंक RBI के पास धन जिस दर पर रखते हैं", "Rate at which banks park funds with RBI"], ["CRR", "CRR", "Cash Reserve Ratio, RBI के पास नकद आरक्षित", "Cash Reserve Ratio, cash kept with RBI"], ["SLR", "SLR", "Statutory Liquidity Ratio, तरल संपत्ति का अनुपात", "Statutory Liquidity Ratio, liquid assets ratio"], ["NEFT", "NEFT", "National Electronic Funds Transfer", "National Electronic Funds Transfer system"], ["RTGS", "RTGS", "Real Time Gross Settlement, बड़ी रकम हेतु", "Real Time Gross Settlement, for large amounts"], ["IMPS", "IMPS", "Immediate Payment Service, तुरंत भुगतान", "Immediate Payment Service, instant transfer"], ["UPI", "UPI", "2016 में NPCI ने शुरू किया", "Launched by NPCI in 2016"], ["IFSC", "IFSC", "11 अंकों का bank-branch code", "11-character bank branch code"], ["MICR", "MICR", "cheque पर छपा 9 अंकों का code", "9-digit code printed on cheques"], ["NPA", "NPA", "90 दिन से अधिक overdue ऋण", "Loan overdue for more than 90 days"], ["KYC", "KYC", "Know Your Customer, पहचान सत्यापन", "Know Your Customer, identity verification"], ["ATM", "ATM", "Automated Teller Machine", "Automated Teller Machine for cash"], ["Cheque validity", "Cheque validity", "जारी होने से 3 महीने तक मान्य", "Valid for 3 months from issue"], ["Jan Dhan खाता", "Jan Dhan account", "शून्य शेष पर खुलने वाला खाता, 2014 से", "Zero-balance account, since 2014"]], "hist": [["भारत का पहला bank", "India's first bank", "Bank of Hindustan, 1770, कोलकाता", "Bank of Hindustan, 1770, Kolkata"], ["Bank of Calcutta", "Bank of Calcutta", "1806 में बना, SBI का पूर्वज", "Founded 1806, ancestor of SBI"], ["Imperial Bank", "Imperial Bank", "1921 में बना, 1955 में SBI बना", "Formed 1921, became SBI in 1955"], ["SBI गठन", "SBI formed", "1 जुलाई 1955 को गठन हुआ", "Formed on 1 July 1955"], ["पहला राष्ट्रीयकरण", "First nationalisation", "19 जुलाई 1969, 14 बैंक राष्ट्रीयकृत", "19 July 1969, 14 banks nationalised"], ["दूसरा राष्ट्रीयकरण", "Second nationalisation", "15 अप्रैल 1980, 6 बैंक राष्ट्रीयकृत", "15 April 1980, 6 banks nationalised"], ["क्षेत्रीय ग्रामीण Bank", "Regional Rural Banks", "1975 में शुरू हुए, ग्रामीण ऋण हेतु", "Started in 1975, for rural credit"], ["पहला ATM", "First ATM in India", "1987, HSBC, मुंबई में लगा", "1987, HSBC, installed in Mumbai"], ["Narasimham Committee", "Narasimham Committee", "1991, banking सुधारों की सिफारिश", "1991, recommended banking reforms"], ["Bharatiya Mahila Bank", "Bharatiya Mahila Bank", "2013 में बना, 2017 में SBI में मिला", "Founded 2013, merged into SBI in 2017"], ["SBI सहयोगी विलय", "SBI associate merger", "2017 में 5 सहयोगी bank SBI में मिले", "5 associate banks merged into SBI in 2017"], ["बड़ा विलय 2020", "Mega merger 2020", "1 अप्रैल 2020 से 12 सरकारी bank रह गए", "12 public sector banks remained from 1 April 2020"], ["Payment Banks", "Payment Banks", "2015 में license मिले, ऋण नहीं दे सकते", "Licensed in 2015, cannot give loans"], ["Small Finance Banks", "Small Finance Banks", "छोटे ग्राहकों हेतु, 2015 से license", "For small customers, licensed since 2015"], ["NPCI", "NPCI", "2008 में बना, UPI व RuPay चलाता है", "Formed 2008, runs UPI and RuPay"]]};
      function erBankState() {
        if (!window.__erBank) window.__erBank = { tab: "rbi", quiz: null };
        return window.__erBank;
      }
      function erBankBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erBankBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erBankQuizMake(tab) {
        var list = ER_BANK[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erBankQuizHtml() {
        var st = erBankState(), qz = st.quiz;
        if (!qz) {
          var best = erBankBest();
          return '<button type="button" data-bank-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-bank-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-bank-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erBankHtml() {
        var st = erBankState();
        var tabs = ER_BANK_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-bank-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_BANK[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-bank-card" data-home-extra aria-label="' +
          erST("🏦 बैंकिंग केंद्र", "Banking Centre") + '">' +
          "<h2>" + erST("🏦 बैंकिंग केंद्र", "Banking Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("IBPS PO, Clerk और SSC में RBI, बैंक मुख्यालय और banking शब्दावली के सवाल सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "RBI, bank headquarters and banking terms are asked directly in IBPS PO, Clerk and SSC — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-bank-quiz" style="margin-top:14px">' +
          erBankQuizHtml() + "</div></section>";
      }
      function erBankRefresh() {
        var card = document.getElementById("er-bank-card");
        if (card) card.outerHTML = erBankHtml();
      }
      function erBankQuizStart() {
        var st = erBankState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erBankQuizMake(st.tab) };
        erBankRefresh();
      }
      function erBankQuizAnswer(val) {
        var st = erBankState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erBankBest()) {
            try {
              localStorage.setItem("erBankBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erBankQuizMake(st.tab);
        erBankRefresh();
      }
      function erBankQuizStop() {
        erBankState().quiz = null;
        erBankRefresh();
      }
      /* Aavishkar kendra (14 Dec 2026): SSC, Railway
         aur anya parikshaon mein aavishkarak
         aur varsh ke sawal seedhe aate hain
         (research: kai sources) — 60 tathya
         4 samoohon mein + chhipaakar abhyaas
         (streak, best erInvBest mein). Kisi
         site se copy nahi. English mode mein
         angrezi, Hindi leak nahi. */
      var ER_INV_TABS = [["machine", "यंत्र व मशीन", "Machines & Instruments"], ["elec", "बिजली व संचार", "Electricity & Communication"], ["med", "चिकित्सा व विज्ञान", "Medicine & Science"], ["daily", "परिवहन व रोज़मर्रा", "Transport & Daily Life"]];
      var ER_INV = {"machine": [["छपाई मशीन (Printing Press)", "Printing press", "Johannes Gutenberg, लगभग 1440", "Johannes Gutenberg, around 1440"], ["दूरबीन (Telescope)", "Telescope", "Hans Lippershey, 1608", "Hans Lippershey, 1608"], ["सूक्ष्मदर्शी (Microscope)", "Microscope", "Zacharias Janssen, लगभग 1590", "Zacharias Janssen, around 1590"], ["वायुदाबमापी (Barometer)", "Barometer", "Evangelista Torricelli, 1643", "Evangelista Torricelli, 1643"], ["गणना यंत्र (Calculator)", "Calculating machine", "Blaise Pascal, 1642", "Blaise Pascal, 1642"], ["पेंडुलम घड़ी", "Pendulum clock", "Christiaan Huygens, 1656", "Christiaan Huygens, 1656"], ["पारा तापमापी", "Mercury thermometer", "Daniel Gabriel Fahrenheit, 1714", "Daniel Gabriel Fahrenheit, 1714"], ["सुधरा भाप इंजन", "Improved steam engine", "James Watt, 1776", "James Watt, 1776"], ["सिलाई मशीन", "Sewing machine", "Elias Howe, 1846", "Elias Howe, 1846"], ["डायनामाइट", "Dynamite", "Alfred Nobel, 1867", "Alfred Nobel, 1867"], ["टाइपराइटर", "Typewriter", "Christopher Sholes, 1868", "Christopher Sholes, 1868"], ["ज़िप (Zipper)", "Zipper", "Whitcomb Judson, 1893", "Whitcomb Judson, 1893"], ["सुरक्षा रेज़र", "Safety razor", "King Camp Gillette, 1901", "King Camp Gillette, 1901"], ["बॉलपेन", "Ballpoint pen", "László Bíró, 1938", "László Bíró, 1938"], ["विश्लेषणात्मक इंजन (Computer का आधार)", "Analytical Engine (computer basis)", "Charles Babbage ने रूपरेखा बनाई", "Designed by Charles Babbage"]], "elec": [["बैटरी (विद्युत सेल)", "Battery (electric cell)", "Alessandro Volta, 1800", "Alessandro Volta, 1800"], ["विद्युत मोटर", "Electric motor", "Michael Faraday, 1821", "Michael Faraday, 1821"], ["टेलीग्राफ", "Telegraph", "Samuel Morse, 1837", "Samuel Morse, 1837"], ["फोनोग्राफ", "Phonograph", "Thomas Edison, 1877", "Thomas Edison, 1877"], ["टेलीफोन", "Telephone", "Alexander Graham Bell, 1876", "Alexander Graham Bell, 1876"], ["व्यावहारिक बिजली बल्ब", "Practical electric bulb", "Thomas Edison, 1879", "Thomas Edison, 1879"], ["चलचित्र (Cinema)", "Cinematograph", "Lumière बंधु, 1895", "Lumière brothers, 1895"], ["रेडियो", "Radio", "Guglielmo Marconi, 1895", "Guglielmo Marconi, 1895"], ["टेलीविज़न", "Television", "John Logie Baird, 1926", "John Logie Baird, 1926"], ["ट्रांजिस्टर", "Transistor", "Bardeen, Brattain व Shockley, 1947", "Bardeen, Brattain and Shockley, 1947"], ["एकीकृत परिपथ (IC)", "Integrated circuit (IC)", "Jack Kilby, 1958", "Jack Kilby, 1958"], ["लेज़र", "Laser", "Theodore Maiman, 1960", "Theodore Maiman, 1960"], ["ई-मेल", "Email", "Ray Tomlinson, 1971", "Ray Tomlinson, 1971"], ["मोबाइल फोन", "Mobile phone", "Martin Cooper, 1973", "Martin Cooper, 1973"], ["वर्ल्ड वाइड वेब", "World Wide Web", "Tim Berners-Lee, 1989", "Tim Berners-Lee, 1989"]], "med": [["चेचक का टीका", "Smallpox vaccine", "Edward Jenner, 1796", "Edward Jenner, 1796"], ["स्टेथोस्कोप", "Stethoscope", "René Laennec, 1816", "René Laennec, 1816"], ["ईथर निश्चेतक", "Ether anaesthesia", "William Morton, 1846", "William Morton, 1846"], ["विकासवाद का सिद्धांत", "Theory of evolution", "Charles Darwin, 1859", "Charles Darwin, 1859"], ["एंटीसेप्टिक शल्य-चिकित्सा", "Antiseptic surgery", "Joseph Lister, 1867", "Joseph Lister, 1867"], ["आवर्त सारणी", "Periodic table", "Dmitri Mendeleev, 1869", "Dmitri Mendeleev, 1869"], ["रेबीज़ का टीका", "Rabies vaccine", "Louis Pasteur, 1885", "Louis Pasteur, 1885"], ["एक्स-रे", "X-rays", "Wilhelm Röntgen, 1895", "Wilhelm Röntgen, 1895"], ["रेडियम व पोलोनियम", "Radium and polonium", "Marie Curie, 1898", "Marie Curie, 1898"], ["रक्त समूह", "Blood groups", "Karl Landsteiner, 1901", "Karl Landsteiner, 1901"], ["सापेक्षता का सिद्धांत", "Theory of relativity", "Albert Einstein, 1905", "Albert Einstein, 1905"], ["इंसुलिन", "Insulin", "Banting व Best, 1921", "Banting and Best, 1921"], ["पेनिसिलिन", "Penicillin", "Alexander Fleming, 1928", "Alexander Fleming, 1928"], ["DNA की संरचना", "DNA structure", "Watson व Crick, 1953", "Watson and Crick, 1953"], ["पोलियो का टीका", "Polio vaccine", "Jonas Salk, 1955", "Jonas Salk, 1955"]], "daily": [["गर्म हवा का गुब्बारा", "Hot-air balloon", "Montgolfier बंधु, 1783", "Montgolfier brothers, 1783"], ["घर्षण माचिस", "Friction match", "John Walker, 1826", "John Walker, 1826"], ["फोटोग्राफी", "Photography", "Louis Daguerre, 1839", "Louis Daguerre, 1839"], ["सुरक्षित लिफ्ट", "Safety elevator", "Elisha Otis, 1852", "Elisha Otis, 1852"], ["पहली मोटर कार", "First automobile", "Karl Benz, 1885", "Karl Benz, 1885"], ["सुरक्षा साइकिल", "Safety bicycle", "John Kemp Starley, 1885", "John Kemp Starley, 1885"], ["हवा भरा टायर", "Pneumatic tyre", "John Boyd Dunlop, 1888", "John Boyd Dunlop, 1888"], ["Kodak कैमरा", "Kodak camera", "George Eastman, 1888", "George Eastman, 1888"], ["डीज़ल इंजन", "Diesel engine", "Rudolf Diesel, 1892", "Rudolf Diesel, 1892"], ["वायुयान", "Aeroplane", "Wright बंधु, 1903", "Wright brothers, 1903"], ["वातानुकूलक (AC)", "Air conditioner", "Willis Carrier, 1902", "Willis Carrier, 1902"], ["जेट इंजन का पेटेंट", "Jet engine patent", "Frank Whittle, 1930", "Frank Whittle, 1930"], ["हेलीकॉप्टर", "Helicopter", "Igor Sikorsky, 1939", "Igor Sikorsky, 1939"], ["माइक्रोवेव ओवन", "Microwave oven", "Percy Spencer, 1945", "Percy Spencer, 1945"], ["रेफ्रिजरेटर का पेटेंट", "Refrigerator patent", "Jacob Perkins, 1834", "Jacob Perkins, 1834"]]};
      function erInvState() {
        if (!window.__erInv) window.__erInv = { tab: "machine", quiz: null };
        return window.__erInv;
      }
      function erInvBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erInvBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erInvQuizMake(tab) {
        var list = ER_INV[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erInvQuizHtml() {
        var st = erInvState(), qz = st.quiz;
        if (!qz) {
          var best = erInvBest();
          return '<button type="button" data-inv-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-inv-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-inv-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erInvHtml() {
        var st = erInvState();
        var tabs = ER_INV_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-inv-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_INV[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-inv-card" data-home-extra aria-label="' +
          erST("💡 आविष्कार केंद्र", "Inventions Centre") + '">' +
          "<h2>" + erST("💡 आविष्कार केंद्र", "Inventions Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में आविष्कार और आविष्कारक के सवाल सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Inventions and inventors are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-inv-quiz" style="margin-top:14px">' +
          erInvQuizHtml() + "</div></section>";
      }
      function erInvRefresh() {
        var card = document.getElementById("er-inv-card");
        if (card) card.outerHTML = erInvHtml();
      }
      function erInvQuizStart() {
        var st = erInvState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erInvQuizMake(st.tab) };
        erInvRefresh();
      }
      function erInvQuizAnswer(val) {
        var st = erInvState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erInvBest()) {
            try {
              localStorage.setItem("erInvBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erInvQuizMake(st.tab);
        erInvRefresh();
      }
      function erInvQuizStop() {
        erInvState().quiz = null;
        erInvRefresh();
      }
      /* Rashtriya pratik kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         rashtriya pratik, Bharat ke pratham,
         rajya-rajdhani aur sthapna varsh ke
         sawal seedhe aate hain (research: kai
         sources) — 60 tathya 4 samoohon mein
         + chhipaakar abhyaas (streak, best
         erRasBest mein). Kisi site se copy
         nahi. English mode mein angrezi,
         Hindi leak nahi. */
      var ER_RAS_TABS = [["pratik", "राष्ट्रीय प्रतीक", "National Symbols"], ["pratham", "भारत के प्रथम", "First in India"], ["rajya", "राज्य व राजधानी", "States & Capitals"], ["sthapna", "राज्य स्थापना वर्ष", "State Formation Years"]];
      var ER_RAS = {"pratik": [["राष्ट्रीय ध्वज की लंबाई-चौड़ाई का अनुपात", "National flag length-to-width ratio", "3 : 2", "3 : 2"], ["राष्ट्रीय ध्वज के चक्र में तीलियाँ", "Spokes in the flag chakra", "24 तीलियाँ", "24 spokes"], ["राष्ट्रगान गाने का समय", "Time to sing the national anthem", "लगभग 52 सेकंड", "About 52 seconds"], ["राष्ट्रगीत 'वंदे मातरम्' के रचयिता", "Composer of Vande Mataram", "बंकिम चंद्र चट्टोपाध्याय", "Bankim Chandra Chattopadhyay"], ["राष्ट्रीय पशु", "National animal", "बंगाल बाघ", "Bengal tiger"], ["राष्ट्रीय पक्षी", "National bird", "मोर", "Indian peacock"], ["राष्ट्रीय फूल", "National flower", "कमल", "Lotus"], ["राष्ट्रीय वृक्ष", "National tree", "बरगद", "Banyan"], ["राष्ट्रीय फल", "National fruit", "आम", "Mango"], ["राष्ट्रीय नदी", "National river", "गंगा", "Ganga"], ["राष्ट्रीय जलीय जीव", "National aquatic animal", "गंगा डॉल्फिन", "Ganges river dolphin"], ["राष्ट्रीय विरासत पशु", "National heritage animal", "भारतीय हाथी", "Indian elephant"], ["राष्ट्रीय कैलेंडर", "National calendar", "शक संवत", "Saka calendar"], ["रुपया चिह्न (₹) के डिज़ाइनर", "Designer of the rupee symbol", "उदय कुमार, 2010", "Udaya Kumar, 2010"], ["'सत्यमेव जयते' किस उपनिषद से है", "Satyameva Jayate source", "मुंडक उपनिषद", "Mundaka Upanishad"]], "pratham": [["भारत के प्रथम राष्ट्रपति", "First President of India", "डॉ. राजेंद्र प्रसाद", "Dr Rajendra Prasad"], ["भारत के प्रथम प्रधानमंत्री", "First Prime Minister of India", "जवाहरलाल नेहरू", "Jawaharlal Nehru"], ["भारत की प्रथम महिला प्रधानमंत्री", "First woman Prime Minister", "इंदिरा गांधी", "Indira Gandhi"], ["भारत की प्रथम महिला राष्ट्रपति", "First woman President", "प्रतिभा पाटिल", "Pratibha Patil"], ["भारत के प्रथम अंतरिक्ष यात्री", "First Indian in space", "राकेश शर्मा, 1984", "Rakesh Sharma, 1984"], ["भारत की प्रथम महिला अंतरिक्ष यात्री", "First Indian woman in space", "कल्पना चावला", "Kalpana Chawla"], ["एवरेस्ट पर चढ़ने वाले प्रथम भारतीय", "First Indian on Everest", "तेनजिंग नोर्गे, 1953", "Tenzing Norgay, 1953"], ["एवरेस्ट पर चढ़ने वाली प्रथम भारतीय महिला", "First Indian woman on Everest", "बछेंद्री पाल, 1984", "Bachendri Pal, 1984"], ["नोबेल पुरस्कार पाने वाले प्रथम भारतीय", "First Indian Nobel laureate", "रवींद्रनाथ ठाकुर, 1913", "Rabindranath Tagore, 1913"], ["ओलंपिक व्यक्तिगत स्वर्ण जीतने वाले प्रथम भारतीय", "First Indian individual Olympic gold", "अभिनव बिंद्रा, 2008", "Abhinav Bindra, 2008"], ["प्रथम भारतीय मिस वर्ल्ड", "First Indian Miss World", "रीता फारिया, 1966", "Reita Faria, 1966"], ["प्रथम भारतीय मिस यूनिवर्स", "First Indian Miss Universe", "सुष्मिता सेन, 1994", "Sushmita Sen, 1994"], ["भारत के प्रथम मुख्य न्यायाधीश", "First Chief Justice of India", "हीरालाल जे. कानिया", "Hiralal J. Kania"], ["भारत के प्रथम मुख्य चुनाव आयुक्त", "First Chief Election Commissioner", "सुकुमार सेन", "Sukumar Sen"], ["भारत के प्रथम उपराष्ट्रपति", "First Vice-President of India", "डॉ. सर्वपल्ली राधाकृष्णन", "Dr Sarvepalli Radhakrishnan"]], "rajya": [["अरुणाचल प्रदेश की राजधानी", "Capital of Arunachal Pradesh", "ईटानगर", "Itanagar"], ["असम की राजधानी", "Capital of Assam", "दिसपुर", "Dispur"], ["छत्तीसगढ़ की राजधानी", "Capital of Chhattisgarh", "रायपुर", "Raipur"], ["झारखंड की राजधानी", "Capital of Jharkhand", "रांची", "Ranchi"], ["उत्तराखंड की राजधानी", "Capital of Uttarakhand", "देहरादून", "Dehradun"], ["हिमाचल प्रदेश की राजधानी", "Capital of Himachal Pradesh", "शिमला", "Shimla"], ["मेघालय की राजधानी", "Capital of Meghalaya", "शिलांग", "Shillong"], ["मिज़ोरम की राजधानी", "Capital of Mizoram", "आइज़ोल", "Aizawl"], ["नागालैंड की राजधानी", "Capital of Nagaland", "कोहिमा", "Kohima"], ["त्रिपुरा की राजधानी", "Capital of Tripura", "अगरतला", "Agartala"], ["मणिपुर की राजधानी", "Capital of Manipur", "इम्फाल", "Imphal"], ["सिक्किम की राजधानी", "Capital of Sikkim", "गंगटोक", "Gangtok"], ["गोवा की राजधानी", "Capital of Goa", "पणजी", "Panaji"], ["केरल की राजधानी", "Capital of Kerala", "तिरुवनंतपुरम", "Thiruvananthapuram"], ["ओडिशा की राजधानी", "Capital of Odisha", "भुवनेश्वर", "Bhubaneswar"]], "sthapna": [["गुजरात व महाराष्ट्र राज्य बने", "Gujarat and Maharashtra formed", "1 मई 1960", "1 May 1960"], ["नागालैंड राज्य बना", "Nagaland state formed", "1963", "1963"], ["हरियाणा राज्य बना", "Haryana state formed", "1 नवंबर 1966", "1 November 1966"], ["हिमाचल प्रदेश पूर्ण राज्य बना", "Himachal Pradesh full statehood", "1971", "1971"], ["मणिपुर, मेघालय व त्रिपुरा राज्य बने", "Manipur, Meghalaya, Tripura states", "1972", "1972"], ["सिक्किम भारत का राज्य बना", "Sikkim became an Indian state", "1975", "1975"], ["अरुणाचल प्रदेश व मिज़ोरम राज्य बने", "Arunachal and Mizoram states", "1987", "1987"], ["गोवा पूर्ण राज्य बना", "Goa full statehood", "30 मई 1987", "30 May 1987"], ["छत्तीसगढ़ राज्य बना", "Chhattisgarh state formed", "1 नवंबर 2000", "1 November 2000"], ["उत्तराखंड राज्य बना", "Uttarakhand state formed", "9 नवंबर 2000", "9 November 2000"], ["झारखंड राज्य बना", "Jharkhand state formed", "15 नवंबर 2000", "15 November 2000"], ["तेलंगाना राज्य बना", "Telangana state formed", "2 जून 2014", "2 June 2014"], ["भाषा आधार पर प्रथम राज्य आंध्र प्रदेश", "First linguistic state Andhra Pradesh", "1956 में पुनर्गठन", "Reorganised in 1956"], ["राज्य पुनर्गठन अधिनियम लागू हुआ", "States Reorganisation Act in force", "1 नवंबर 1956", "1 November 1956"], ["पंजाब पुनर्गठन से पंजाब व हरियाणा अलग हुए", "Punjab reorganisation year", "पंजाब पुनर्गठन अधिनियम, 1966", "Punjab Reorganisation Act, 1966"]]};
      function erRasState() {
        if (!window.__erRas) window.__erRas = { tab: "pratik", quiz: null };
        return window.__erRas;
      }
      function erRasBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erRasBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erRasQuizMake(tab) {
        var list = ER_RAS[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erRasQuizHtml() {
        var st = erRasState(), qz = st.quiz;
        if (!qz) {
          var best = erRasBest();
          return '<button type="button" data-ras-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-ras-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-ras-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erRasHtml() {
        var st = erRasState();
        var tabs = ER_RAS_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-ras-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_RAS[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-ras-card" data-home-extra aria-label="' +
          erST("🇮🇳 राष्ट्रीय प्रतीक केंद्र", "National Symbols Centre") + '">' +
          "<h2>" + erST("🇮🇳 राष्ट्रीय प्रतीक केंद्र", "National Symbols Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में राष्ट्रीय प्रतीक, भारत के प्रथम और राज्य-राजधानी के सवाल सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "National symbols, firsts in India and state capitals are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-ras-quiz" style="margin-top:14px">' +
          erRasQuizHtml() + "</div></section>";
      }
      function erRasRefresh() {
        var card = document.getElementById("er-ras-card");
        if (card) card.outerHTML = erRasHtml();
      }
      function erRasQuizStart() {
        var st = erRasState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erRasQuizMake(st.tab) };
        erRasRefresh();
      }
      function erRasQuizAnswer(val) {
        var st = erRasState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erRasBest()) {
            try {
              localStorage.setItem("erRasBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erRasQuizMake(st.tab);
        erRasRefresh();
      }
      function erRasQuizStop() {
        erRasState().quiz = null;
        erRasRefresh();
      }
      /* Parvat-shikhar kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         shikhar, shreni, himnad aur ghati-
         pathar ke sawal seedhe aate hain
         (research: kai sources) — 60 tathya
         4 samoohon mein + chhipaakar abhyaas
         (streak, best erParBest mein). Kisi
         site se copy nahi. English mode mein
         angrezi, Hindi leak nahi. */
      var ER_PAR_TABS = [["shikhar", "ऊँचे शिखर", "Highest Peaks"], ["shreni", "पर्वत श्रेणियाँ", "Mountain Ranges"], ["himnad", "हिमनद", "Glaciers"], ["ghati", "घाटियाँ व पठार", "Valleys & Plateaus"]];
      var ER_PAR = {"shikhar": [["विश्व का सबसे ऊँचा शिखर", "World's highest peak", "माउंट एवरेस्ट (8,848.86 मी)", "Mount Everest (8,848.86 m)"], ["विश्व का दूसरा सबसे ऊँचा शिखर", "World's second highest peak", "K2 (8,611 मी)", "K2 (8,611 m)"], ["भारत का सबसे ऊँचा शिखर", "India's highest peak", "कंचनजंघा (8,586 मी)", "Kanchenjunga (8,586 m)"], ["पूरी तरह भारत में स्थित सबसे ऊँचा शिखर", "Highest peak entirely in India", "नंदा देवी (7,816 मी)", "Nanda Devi (7,816 m)"], ["दक्षिण भारत का सबसे ऊँचा शिखर", "Highest peak of South India", "अनामुड़ी (2,695 मी)", "Anamudi (2,695 m)"], ["पूर्वी घाट का सबसे ऊँचा शिखर", "Highest peak of Eastern Ghats", "महेंद्रगिरि (1,501 मी)", "Mahendragiri (1,501 m)"], ["अरावली का सबसे ऊँचा शिखर", "Highest peak of Aravalli", "गुरु शिखर (1,722 मी)", "Guru Shikhar (1,722 m)"], ["सतपुड़ा का सबसे ऊँचा शिखर", "Highest peak of Satpura", "धूपगढ़ (1,350 मी)", "Dhupgarh (1,350 m)"], ["नीलगिरि का सबसे ऊँचा शिखर", "Highest peak of Nilgiri", "दोड्डाबेट्टा (2,637 मी)", "Doddabetta (2,637 m)"], ["छोटानागपुर पठार का सबसे ऊँचा शिखर", "Highest peak of Chotanagpur plateau", "पारसनाथ (1,365 मी)", "Parasnath (1,365 m)"], ["अफ्रीका का सबसे ऊँचा शिखर", "Highest peak of Africa", "किलिमंजारो", "Kilimanjaro"], ["यूरोप का सबसे ऊँचा शिखर", "Highest peak of Europe", "माउंट एल्ब्रस", "Mount Elbrus"], ["उत्तरी अमेरिका का सबसे ऊँचा शिखर", "Highest peak of North America", "देनाली (माउंट मैकिन्ले)", "Denali (Mount McKinley)"], ["दक्षिण अमेरिका का सबसे ऊँचा शिखर", "Highest peak of South America", "अकोंकागुआ", "Aconcagua"], ["ऑस्ट्रेलिया का सबसे ऊँचा शिखर", "Highest peak of Australia", "माउंट कोसियुस्को", "Mount Kosciuszko"]], "shreni": [["विश्व की सबसे ऊँची पर्वत श्रेणी", "World's highest mountain range", "हिमालय", "Himalayas"], ["विश्व की सबसे लंबी पर्वत श्रेणी", "World's longest mountain range", "एंडीज (दक्षिण अमेरिका)", "Andes (South America)"], ["भारत की सबसे पुरानी पर्वत श्रेणी", "India's oldest mountain range", "अरावली", "Aravalli"], ["हिमालय की सबसे उत्तरी श्रेणी", "Northernmost Himalayan range", "महान हिमालय (हिमाद्रि)", "Great Himalayas (Himadri)"], ["हिमालय की सबसे दक्षिणी श्रेणी", "Southernmost Himalayan range", "शिवालिक", "Shivalik"], ["मध्य हिमालय का दूसरा नाम", "Another name of Middle Himalayas", "हिमाचल श्रेणी", "Himachal range"], ["पश्चिमी घाट का दूसरा नाम", "Another name of Western Ghats", "सह्याद्रि", "Sahyadri"], ["नीलगिरि में मिलने वाली श्रेणियाँ", "Ranges meeting at Nilgiri", "पूर्वी घाट व पश्चिमी घाट", "Eastern and Western Ghats"], ["उत्तर अमेरिका की प्रमुख श्रेणी", "Major range of North America", "रॉकी पर्वत", "Rocky Mountains"], ["यूरोप की प्रमुख श्रेणी", "Major range of Europe", "आल्प्स", "Alps"], ["रूस की श्रेणी, यूरोप-एशिया सीमा", "Russian range, Europe-Asia border", "यूराल", "Ural"], ["ऑस्ट्रेलिया की प्रमुख श्रेणी", "Major range of Australia", "ग्रेट डिवाइडिंग रेंज", "Great Dividing Range"], ["काराकोरम का सबसे ऊँचा शिखर", "Highest Karakoram peak", "K2", "K2"], ["विंध्य व सतपुड़ा के बीच बहने वाली नदी", "River between Vindhya and Satpura", "नर्मदा", "Narmada"], ["मैकाल श्रेणी का प्रसिद्ध शिखर", "Famous Maikal range peak", "अमरकंटक", "Amarkantak"]], "himnad": [["भारत का सबसे लंबा हिमनद", "India's longest glacier", "सियाचिन हिमनद", "Siachen Glacier"], ["सियाचिन हिमनद की लंबाई", "Length of Siachen Glacier", "लगभग 76 किमी", "About 76 km"], ["गंगा का उद्गम हिमनद", "Glacier origin of Ganga", "गंगोत्री हिमनद", "Gangotri Glacier"], ["यमुना का उद्गम हिमनद", "Glacier origin of Yamuna", "यमुनोत्री हिमनद", "Yamunotri Glacier"], ["अलकनंदा का उद्गम हिमनद", "Glacier origin of Alaknanda", "सतोपंथ हिमनद", "Satopanth Glacier"], ["मंदाकिनी का उद्गम हिमनद", "Glacier origin of Mandakini", "चोराबाड़ी हिमनद", "Chorabari Glacier"], ["जास्कर श्रेणी का प्रसिद्ध हिमनद", "Famous Zanskar range glacier", "द्रांग-द्रुंग हिमनद", "Drang-Drung Glacier"], ["विश्व का सबसे बड़ा हिमनद क्षेत्र (ध्रुवों के बाहर)", "Largest glacier region outside poles", "काराकोरम", "Karakoram"], ["हिमनद द्वारा बनी घाटी का आकार", "Valley shape made by glacier", "U-आकार की घाटी", "U-shaped valley"], ["हिमनद के सिरे पर जमा मलबा", "Debris deposited at glacier end", "हिमोढ़ (मोरेन)", "Moraine"], ["हिमनद से बना गहरा गड्ढा-झील", "Lake formed in glacier hollow", "सर्क झील", "Cirque lake"], ["पिंडारी हिमनद किस राज्य में है", "Pindari Glacier is in which state", "उत्तराखंड", "Uttarakhand"], ["मिलाम हिमनद किस राज्य में है", "Milam Glacier is in which state", "उत्तराखंड", "Uttarakhand"], ["बालटोरो हिमनद किस श्रेणी में है", "Baltoro Glacier is in which range", "काराकोरम", "Karakoram"], ["हिमनद के पिघलने से बनी धारा का नाम", "Stream from melting glacier", "हिमनदीय धारा", "Glacial stream"]], "ghati": [["फूलों की घाटी किस राज्य में है", "Valley of Flowers is in which state", "उत्तराखंड", "Uttarakhand"], ["कश्मीर घाटी किस नदी से बनी है", "Kashmir Valley formed by which river", "झेलम नदी", "Jhelum river"], ["कुल्लू घाटी किस नदी के किनारे है", "Kullu Valley is on which river", "ब्यास नदी", "Beas river"], ["कांगड़ा घाटी किस राज्य में है", "Kangra Valley is in which state", "हिमाचल प्रदेश", "Himachal Pradesh"], ["दून घाटी का प्रसिद्ध नगर", "Famous town of Doon Valley", "देहरादून", "Dehradun"], ["भारत का सबसे बड़ा पठार", "India's largest plateau", "दक्कन का पठार", "Deccan Plateau"], ["खनिजों का भंडार कहलाने वाला पठार", "Plateau called storehouse of minerals", "छोटानागपुर पठार", "Chotanagpur Plateau"], ["मेघालय पठार की पहाड़ियाँ", "Hills of Meghalaya plateau", "गारो, खासी, जयंतिया", "Garo, Khasi, Jaintia"], ["विश्व का सबसे ऊँचा पठार", "World's highest plateau", "तिब्बत का पठार", "Tibetan Plateau"], ["मालवा पठार किस नदी के बीच है", "Malwa plateau lies between", "नर्मदा व चंबल के बीच", "Between Narmada and Chambal"], ["बुंदेलखंड पठार किन राज्यों में है", "Bundelkhand plateau states", "उत्तर प्रदेश व मध्य प्रदेश", "Uttar Pradesh and Madhya Pradesh"], ["बघेलखंड पठार किस राज्य में मुख्य है", "Baghelkhand plateau mainly in", "मध्य प्रदेश", "Madhya Pradesh"], ["लद्दाख को कहा जाता है", "Ladakh is called", "ठंडा रेगिस्तान", "Cold desert"], ["स्पीति घाटी किस राज्य में है", "Spiti Valley is in which state", "हिमाचल प्रदेश", "Himachal Pradesh"], ["चंबा घाटी किस नदी से जुड़ी है", "Chamba Valley linked to which river", "रावी नदी", "Ravi river"]]};
      function erParState() {
        if (!window.__erPar) window.__erPar = { tab: "shikhar", quiz: null };
        return window.__erPar;
      }
      function erParBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erParBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erParQuizMake(tab) {
        var list = ER_PAR[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erParQuizHtml() {
        var st = erParState(), qz = st.quiz;
        if (!qz) {
          var best = erParBest();
          return '<button type="button" data-par-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-par-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-par-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erParHtml() {
        var st = erParState();
        var tabs = ER_PAR_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-par-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_PAR[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-par-card" data-home-extra aria-label="' +
          erST("🏔️ पर्वत-शिखर केंद्र", "Mountains & Peaks Centre") + '">' +
          "<h2>" + erST("🏔️ पर्वत-शिखर केंद्र", "Mountains & Peaks Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में शिखर, पर्वत श्रेणी और हिमनद के सवाल सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Peaks, mountain ranges and glaciers are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-par-quiz" style="margin-top:14px">' +
          erParQuizHtml() + "</div></section>";
      }
      function erParRefresh() {
        var card = document.getElementById("er-par-card");
        if (card) card.outerHTML = erParHtml();
      }
      function erParQuizStart() {
        var st = erParState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erParQuizMake(st.tab) };
        erParRefresh();
      }
      function erParQuizAnswer(val) {
        var st = erParState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erParBest()) {
            try {
              localStorage.setItem("erParBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erParQuizMake(st.tab);
        erParRefresh();
      }
      function erParQuizStop() {
        erParState().quiz = null;
        erParRefresh();
      }
      /* Jheel-jalprapat kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         jheel, jalprapat aur dweep ke sawal
         seedhe aate hain (research: kai
         sources) — 60 tathya 4 samoohon mein
         + chhipaakar abhyaas (streak, best
         erJheelBest mein). Kisi site se copy
         nahi. English mode mein angrezi,
         Hindi leak nahi. */
      var ER_JHEEL_TABS = [["bjheel", "भारत की झीलें", "Lakes of India"], ["vjheel", "विश्व की झीलें", "World Lakes"], ["jharna", "जलप्रपात", "Waterfalls"], ["dweep", "द्वीप व तट", "Islands & Coast"]];
      var ER_JHEEL = {"bjheel": [["भारत की सबसे बड़ी मीठे पानी की झील", "India's largest freshwater lake", "वुलर झील", "Wular Lake"], ["भारत की सबसे बड़ी खारे पानी की झील (लैगून)", "India's largest brackish lagoon", "चिलिका झील", "Chilika Lake"], ["भारत की दूसरी सबसे बड़ी खारे पानी की झील", "India's second largest brackish lagoon", "पुलिकट झील", "Pulicat Lake"], ["तैरते द्वीप (फुमदी) वाली झील", "Lake with floating islands (phumdis)", "लोकटक झील", "Loktak Lake"], ["भारत की सबसे लंबी झील", "India's longest lake", "वेम्बनाड झील", "Vembanad Lake"], ["भारत की सबसे बड़ी अंतर्देशीय खारे पानी की झील", "India's largest inland salt lake", "सांभर झील", "Sambhar Lake"], ["उल्का पिंड के गड्ढे से बनी झील", "Lake formed in a meteorite crater", "लोनार झील", "Lonar Lake"], ["डल झील किस शहर में है", "Dal Lake is in which city", "श्रीनगर", "Srinagar"], ["पैंगोंग त्सो झील किस क्षेत्र में है", "Pangong Tso lake is in which region", "लद्दाख", "Ladakh"], ["कोल्लेरू झील किस राज्य में है", "Kolleru Lake is in which state", "आंध्र प्रदेश", "Andhra Pradesh"], ["नैनीताल झील किस राज्य में है", "Nainital Lake is in which state", "उत्तराखंड", "Uttarakhand"], ["मानव कंकालों के लिए प्रसिद्ध झील", "Lake famous for human skeletons", "रूपकुंड झील", "Roopkund Lake"], ["चिलिका झील का प्रसिद्ध जीव", "Famous animal of Chilika Lake", "इरावडी डॉल्फिन", "Irrawaddy dolphin"], ["लोकटक पर स्थित तैरता राष्ट्रीय उद्यान", "Floating national park on Loktak", "केइबुल लामजाओ", "Keibul Lamjao"], ["वुलर झील से जुड़ी नदी", "River linked with Wular Lake", "झेलम नदी", "Jhelum river"]], "vjheel": [["विश्व की सबसे बड़ी झील", "World's largest lake", "कैस्पियन सागर", "Caspian Sea"], ["विश्व की सबसे गहरी झील", "World's deepest lake", "बैकाल झील", "Lake Baikal"], ["क्षेत्रफल में सबसे बड़ी मीठे पानी की झील", "Largest freshwater lake by area", "सुपीरियर झील", "Lake Superior"], ["अफ्रीका की सबसे बड़ी झील", "Africa's largest lake", "विक्टोरिया झील", "Lake Victoria"], ["सबसे ऊँची नौकायन योग्य बड़ी झील", "Highest navigable large lake", "टिटिकाका झील", "Lake Titicaca"], ["सबसे खारी व सबसे नीची झील", "Saltiest and lowest lake", "मृत सागर", "Dead Sea"], ["उत्तरी अमेरिका की ग्रेट लेक्स की संख्या", "Number of Great Lakes in North America", "पाँच", "Five"], ["बैकाल झील किस देश में है", "Lake Baikal is in which country", "रूस", "Russia"], ["विक्टोरिया झील से निकलने वाली नदी", "River flowing out of Lake Victoria", "श्वेत नील", "White Nile"], ["तांगानिका झील किस महाद्वीप में है", "Lake Tanganyika is in which continent", "अफ्रीका", "Africa"], ["सिकुड़ने के लिए प्रसिद्ध अरल सागर का क्षेत्र", "Region of the shrinking Aral Sea", "मध्य एशिया", "Central Asia"], ["ग्रेट स्लेव झील किस देश में है", "Great Slave Lake is in which country", "कनाडा", "Canada"], ["यूरोप की सबसे बड़ी झील", "Europe's largest lake", "लाडोगा झील", "Lake Ladoga"], ["मृत सागर किनारे के देश", "Countries on the Dead Sea shore", "जॉर्डन व इज़राइल", "Jordan and Israel"], ["कैस्पियन सागर में गिरने वाली प्रमुख नदी", "Major river flowing into Caspian Sea", "वोल्गा नदी", "Volga river"]], "jharna": [["विश्व का सबसे ऊँचा जलप्रपात", "World's highest waterfall", "एंजेल जलप्रपात", "Angel Falls"], ["एंजेल जलप्रपात किस देश में है", "Angel Falls is in which country", "वेनेजुएला", "Venezuela"], ["भारत का सबसे ऊँचा जलप्रपात", "India's highest waterfall", "कुंचिकल जलप्रपात", "Kunchikal Falls"], ["कुंचिकल जलप्रपात किस नदी पर है", "Kunchikal Falls is on which river", "वाराही नदी", "Varahi river"], ["जोग जलप्रपात किस नदी पर है", "Jog Falls is on which river", "शरावती नदी", "Sharavathi river"], ["दूधसागर जलप्रपात किस नदी पर है", "Dudhsagar Falls is on which river", "मांडवी नदी", "Mandovi river"], ["चित्रकोट जलप्रपात किस नदी पर है", "Chitrakote Falls is on which river", "इंद्रावती नदी", "Indravati river"], ["चित्रकोट जलप्रपात का उपनाम", "Nickname of Chitrakote Falls", "भारत का नियाग्रा", "Niagara of India"], ["नियाग्रा जलप्रपात किन देशों की सीमा पर है", "Niagara Falls lies on border of", "अमेरिका व कनाडा", "USA and Canada"], ["विक्टोरिया जलप्रपात किस नदी पर है", "Victoria Falls is on which river", "ज़ाम्बेज़ी नदी", "Zambezi river"], ["नोहकलिकाई जलप्रपात किस राज्य में है", "Nohkalikai Falls is in which state", "मेघालय", "Meghalaya"], ["शिवसमुद्रम जलप्रपात किस नदी पर है", "Shivanasamudra Falls is on which river", "कावेरी नदी", "Kaveri river"], ["धुआँधार जलप्रपात किस नदी पर है", "Dhuandhar Falls is on which river", "नर्मदा नदी", "Narmada river"], ["हुंडरू जलप्रपात किस राज्य में है", "Hundru Falls is in which state", "झारखंड", "Jharkhand"], ["अथिरापल्ली जलप्रपात किस राज्य में है", "Athirappilly Falls is in which state", "केरल", "Kerala"]], "dweep": [["भारत का सबसे बड़ा द्वीप", "India's largest island", "मध्य अंडमान", "Middle Andaman"], ["लक्षद्वीप की राजधानी", "Capital of Lakshadweep", "कवरत्ती", "Kavaratti"], ["अंडमान-निकोबार की राजधानी", "Capital of Andaman and Nicobar", "श्री विजयपुरम", "Sri Vijaya Puram"], ["माजुली द्वीप किस नदी में है", "Majuli island is in which river", "ब्रह्मपुत्र नदी", "Brahmaputra river"], ["विश्व का सबसे बड़ा द्वीप", "World's largest island", "ग्रीनलैंड", "Greenland"], ["विश्व का सबसे बड़ा नदी द्वीप", "World's largest river island", "माजुली", "Majuli"], ["भारत की सबसे लंबी तटरेखा वाला राज्य", "State with India's longest coastline", "गुजरात", "Gujarat"], ["पंबन द्वीप का प्रसिद्ध मंदिर नगर", "Famous temple town of Pamban island", "रामेश्वरम", "Rameswaram"], ["श्रीहरिकोटा किसके लिए प्रसिद्ध है", "Sriharikota is famous for", "उपग्रह प्रक्षेपण केंद्र", "Satellite launch centre"], ["व्हीलर द्वीप का नया नाम", "New name of Wheeler Island", "अब्दुल कलाम द्वीप", "Abdul Kalam Island"], ["साल्सेट द्वीप पर स्थित शहर", "City on Salsette island", "मुंबई", "Mumbai"], ["एलीफेंटा गुफाएँ किस राज्य में हैं", "Elephanta Caves are in which state", "महाराष्ट्र", "Maharashtra"], ["दीव किस केंद्र शासित प्रदेश का भाग है", "Diu is part of which UT", "दादरा और नगर हवेली तथा दमन और दीव", "Dadra and Nagar Haveli and Daman and Diu"], ["मिनिकॉय किस द्वीप समूह का भाग है", "Minicoy is part of which island group", "लक्षद्वीप", "Lakshadweep"], ["दस डिग्री चैनल किन्हें अलग करता है", "Ten Degree Channel separates", "अंडमान व निकोबार", "Andaman and Nicobar"]]};
      function erJheelState() {
        if (!window.__erJheel) window.__erJheel = { tab: "bjheel", quiz: null };
        return window.__erJheel;
      }
      function erJheelBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erJheelBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erJheelQuizMake(tab) {
        var list = ER_JHEEL[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erJheelQuizHtml() {
        var st = erJheelState(), qz = st.quiz;
        if (!qz) {
          var best = erJheelBest();
          return '<button type="button" data-jheel-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-jheel-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-jheel-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erJheelHtml() {
        var st = erJheelState();
        var tabs = ER_JHEEL_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-jheel-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_JHEEL[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-jheel-card" data-home-extra aria-label="' +
          erST("💧 झील-जलप्रपात केंद्र", "Lakes & Waterfalls Centre") + '">' +
          "<h2>" + erST("💧 झील-जलप्रपात केंद्र", "Lakes & Waterfalls Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में झील, जलप्रपात और द्वीप के सवाल सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Lakes, waterfalls and islands are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-jheel-quiz" style="margin-top:14px">' +
          erJheelQuizHtml() + "</div></section>";
      }
      function erJheelRefresh() {
        var card = document.getElementById("er-jheel-card");
        if (card) card.outerHTML = erJheelHtml();
      }
      function erJheelQuizStart() {
        var st = erJheelState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erJheelQuizMake(st.tab) };
        erJheelRefresh();
      }
      function erJheelQuizAnswer(val) {
        var st = erJheelState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erJheelBest()) {
            try {
              localStorage.setItem("erJheelBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erJheelQuizMake(st.tab);
        erJheelRefresh();
      }
      function erJheelQuizStop() {
        erJheelState().quiz = null;
        erJheelRefresh();
      }
      /* Rashtriya udyan kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         rashtriya udyan, bagh abhayaranya aur
         Ramsar sthalon ke sawal seedhe aate
         hain (research: kai sources) — 60
         tathya 4 samoohon mein + chhipaakar
         abhyaas (streak, best erVanBest
         mein). Kisi site se copy nahi.
         English mode mein angrezi, Hindi
         leak nahi. */
      var ER_VAN_TABS = [["udyan", "राष्ट्रीय उद्यान", "National Parks"], ["bagh", "बाघ अभयारण्य", "Tiger Reserves"], ["pakshi", "पक्षी व आर्द्रभूमि", "Birds & Wetlands"], ["jeev", "वन्यजीव तथ्य", "Wildlife Facts"]];
      var ER_VAN = {"udyan": [["भारत का पहला राष्ट्रीय उद्यान (1936)", "India's first national park (1936)", "जिम कॉर्बेट", "Jim Corbett"], ["भारत का सबसे बड़ा राष्ट्रीय उद्यान", "India's largest national park", "हेमिस", "Hemis"], ["एक सींग वाले गैंडे के लिए प्रसिद्ध उद्यान", "Park famous for one-horned rhino", "काजीरंगा", "Kaziranga"], ["गिर राष्ट्रीय उद्यान किसके लिए प्रसिद्ध है", "Gir National Park is famous for", "एशियाई शेर", "Asiatic lion"], ["रणथंभौर राष्ट्रीय उद्यान किस राज्य में है", "Ranthambore National Park is in which state", "राजस्थान", "Rajasthan"], ["सुंदरवन किसके लिए प्रसिद्ध है", "Sundarbans is famous for", "बंगाल टाइगर", "Bengal tiger"], ["केवलादेव राष्ट्रीय उद्यान किसके लिए प्रसिद्ध है", "Keoladeo National Park is famous for", "पक्षी", "Birds"], ["कान्हा राष्ट्रीय उद्यान किस राज्य में है", "Kanha National Park is in which state", "मध्य प्रदेश", "Madhya Pradesh"], ["पेरियार राष्ट्रीय उद्यान किस राज्य में है", "Periyar National Park is in which state", "केरल", "Kerala"], ["नागरहोल राष्ट्रीय उद्यान किस राज्य में है", "Nagarhole National Park is in which state", "कर्नाटक", "Karnataka"], ["दाचीगाम राष्ट्रीय उद्यान का प्रसिद्ध हिरण", "Famous deer of Dachigam National Park", "हंगुल हिरण", "Hangul deer"], ["नंदा देवी राष्ट्रीय उद्यान किस राज्य में है", "Nanda Devi National Park is in which state", "उत्तराखंड", "Uttarakhand"], ["ग्रेट हिमालयन राष्ट्रीय उद्यान किस राज्य में है", "Great Himalayan National Park is in which state", "हिमाचल प्रदेश", "Himachal Pradesh"], ["नामदाफा राष्ट्रीय उद्यान किस राज्य में है", "Namdapha National Park is in which state", "अरुणाचल प्रदेश", "Arunachal Pradesh"], ["भारत का सबसे छोटा राष्ट्रीय उद्यान", "India's smallest national park", "साउथ बटन द्वीप", "South Button Island"]], "bagh": [["प्रोजेक्ट टाइगर किस वर्ष शुरू हुआ", "Project Tiger was launched in which year", "1973", "1973"], ["भारत का राष्ट्रीय पशु", "National animal of India", "बंगाल टाइगर", "Bengal tiger"], ["सबसे अधिक बाघों वाला राज्य (2022 गणना)", "State with most tigers (2022 census)", "मध्य प्रदेश", "Madhya Pradesh"], ["भारत का सबसे बड़ा बाघ अभयारण्य", "India's largest tiger reserve", "नागार्जुनसागर-श्रीशैलम", "Nagarjunasagar-Srisailam"], ["पन्ना बाघ अभयारण्य से बहने वाली नदी", "River flowing through Panna Tiger Reserve", "केन नदी", "Ken river"], ["दुधवा बाघ अभयारण्य किस राज्य में है", "Dudhwa Tiger Reserve is in which state", "उत्तर प्रदेश", "Uttar Pradesh"], ["वाल्मीकि बाघ अभयारण्य किस राज्य में है", "Valmiki Tiger Reserve is in which state", "बिहार", "Bihar"], ["सिमलीपाल बाघ अभयारण्य किस राज्य में है", "Simlipal Tiger Reserve is in which state", "ओडिशा", "Odisha"], ["मेलघाट बाघ अभयारण्य किस राज्य में है", "Melghat Tiger Reserve is in which state", "महाराष्ट्र", "Maharashtra"], ["अचानकमार बाघ अभयारण्य किस राज्य में है", "Achanakmar Tiger Reserve is in which state", "छत्तीसगढ़", "Chhattisgarh"], ["पलामू बाघ अभयारण्य किस राज्य में है", "Palamu Tiger Reserve is in which state", "झारखंड", "Jharkhand"], ["बुक्सा बाघ अभयारण्य किस राज्य में है", "Buxa Tiger Reserve is in which state", "पश्चिम बंगाल", "West Bengal"], ["डंपा बाघ अभयारण्य किस राज्य में है", "Dampa Tiger Reserve is in which state", "मिजोरम", "Mizoram"], ["नामेरी बाघ अभयारण्य किस राज्य में है", "Nameri Tiger Reserve is in which state", "असम", "Assam"], ["अंतरराष्ट्रीय बाघ दिवस कब मनाया जाता है", "International Tiger Day is observed on", "29 जुलाई", "29 July"]], "pakshi": [["रामसर सम्मेलन किस वर्ष हुआ", "Ramsar Convention was adopted in which year", "1971", "1971"], ["रामसर शहर किस देश में है", "Ramsar city is in which country", "ईरान", "Iran"], ["सबसे अधिक रामसर स्थलों वाला राज्य", "State with the most Ramsar sites", "तमिलनाडु", "Tamil Nadu"], ["लोकटक झील किस राज्य में है", "Loktak Lake is in which state", "मणिपुर", "Manipur"], ["वुलर झील किस केंद्र शासित प्रदेश में है", "Wular Lake is in which UT", "जम्मू और कश्मीर", "Jammu and Kashmir"], ["सांभर झील किस राज्य में है", "Sambhar Lake is in which state", "राजस्थान", "Rajasthan"], ["हरिके आर्द्रभूमि किस राज्य में है", "Harike Wetland is in which state", "पंजाब", "Punjab"], ["दीपोर बील किस राज्य में है", "Deepor Beel is in which state", "असम", "Assam"], ["अष्टमुड़ी झील किस राज्य में है", "Ashtamudi Lake is in which state", "केरल", "Kerala"], ["भारत का राष्ट्रीय पक्षी", "National bird of India", "मोर", "Peacock"], ["राजस्थान का राज्य पक्षी", "State bird of Rajasthan", "गोडावण", "Great Indian bustard"], ["केवलादेव का प्रसिद्ध प्रवासी सारस", "Famous migratory crane of Keoladeo", "साइबेरियन क्रेन", "Siberian crane"], ["सुल्तानपुर राष्ट्रीय उद्यान किस राज्य में है", "Sultanpur National Park is in which state", "हरियाणा", "Haryana"], ["नल सरोवर किस राज्य में है", "Nal Sarovar is in which state", "गुजरात", "Gujarat"], ["भितरकनिका किसके लिए प्रसिद्ध है", "Bhitarkanika is famous for", "खारे पानी के मगरमच्छ", "Saltwater crocodiles"]], "jeev": [["भारत का राष्ट्रीय जलीय जीव", "National aquatic animal of India", "गंगा डॉल्फिन", "Ganges dolphin"], ["भारत का राष्ट्रीय विरासत पशु", "National heritage animal of India", "हाथी", "Elephant"], ["हिम तेंदुआ मुख्यतः किस क्षेत्र में मिलता है", "Snow leopard is mainly found in which region", "हिमालय क्षेत्र", "Himalayan region"], ["रेड पांडा किस राज्य का राज्य पशु है", "Red panda is the state animal of which state", "सिक्किम", "Sikkim"], ["संगाई हिरण किस राज्य में मिलता है", "Sangai deer is found in which state", "मणिपुर", "Manipur"], ["नीलगिरि ताहर किस राज्य का राज्य पशु है", "Nilgiri tahr is the state animal of which state", "तमिलनाडु", "Tamil Nadu"], ["लायन-टेल्ड मकाक मुख्यतः कहाँ मिलता है", "Lion-tailed macaque is mainly found where", "पश्चिमी घाट", "Western Ghats"], ["घड़ियाल के लिए प्रसिद्ध नदी", "River famous for gharials", "चंबल नदी", "Chambal river"], ["ओलिव रिडले कछुए अंडे देने किस तट पर आते हैं", "Olive ridley turtles nest on which coast", "ओडिशा तट", "Odisha coast"], ["वन्यजीव संरक्षण अधिनियम किस वर्ष बना", "Wildlife Protection Act was enacted in which year", "1972", "1972"], ["भारतीय वन्यजीव संस्थान कहाँ है", "Wildlife Institute of India is located at", "देहरादून", "Dehradun"], ["प्रोजेक्ट एलिफेंट किस वर्ष शुरू हुआ", "Project Elephant was launched in which year", "1992", "1992"], ["प्रोजेक्ट चीता में पहले चीते किस देश से आए", "First cheetahs under Project Cheetah came from", "नामीबिया", "Namibia"], ["कूनो राष्ट्रीय उद्यान किस राज्य में है", "Kuno National Park is in which state", "मध्य प्रदेश", "Madhya Pradesh"], ["भारत में एशियाई चीता विलुप्त किस वर्ष घोषित हुआ", "Asiatic cheetah was declared extinct in India in", "1952", "1952"]]};
      function erVanState() {
        if (!window.__erVan) window.__erVan = { tab: "udyan", quiz: null };
        return window.__erVan;
      }
      function erVanBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erVanBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erVanQuizMake(tab) {
        var list = ER_VAN[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erVanQuizHtml() {
        var st = erVanState(), qz = st.quiz;
        if (!qz) {
          var best = erVanBest();
          return '<button type="button" data-van-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-van-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-van-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erVanHtml() {
        var st = erVanState();
        var tabs = ER_VAN_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-van-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_VAN[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-van-card" data-home-extra aria-label="' +
          erST("🦁 राष्ट्रीय उद्यान केंद्र", "National Parks & Wildlife Centre") + '">' +
          "<h2>" + erST("🦁 राष्ट्रीय उद्यान केंद्र", "National Parks & Wildlife Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में राष्ट्रीय उद्यान, बाघ अभयारण्य और रामसर स्थलों के सवाल सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "National parks, tiger reserves and Ramsar sites are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-van-quiz" style="margin-top:14px">' +
          erVanQuizHtml() + "</div></section>";
      }
      function erVanRefresh() {
        var card = document.getElementById("er-van-card");
        if (card) card.outerHTML = erVanHtml();
      }
      function erVanQuizStart() {
        var st = erVanState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erVanQuizMake(st.tab) };
        erVanRefresh();
      }
      function erVanQuizAnswer(val) {
        var st = erVanState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erVanBest()) {
            try {
              localStorage.setItem("erVanBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erVanQuizMake(st.tab);
        erVanRefresh();
      }
      function erVanQuizStop() {
        erVanState().quiz = null;
        erVanRefresh();
      }
      /* Tyohar-mela kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         rajya ke tyohar, fasal tyohar aur
         prasiddh mele seedhe poochhe jate
         hain (research: kai sources) — 60
         tathya 4 samoohon mein + chhipaakar
         abhyaas (streak, best erTyoharBest
         mein). Kisi site se copy nahi.
         English mode mein angrezi, Hindi
         leak nahi. */
      var ER_TYOHAR_TABS = [["fasal", "फसल त्योहार", "Harvest Festivals"], ["rajya", "राज्य त्योहार", "State Festivals"], ["mela", "प्रसिद्ध मेले", "Famous Fairs"], ["vishesh", "विशेष तथ्य", "Special Facts"]];
      var ER_TYOHAR = {"fasal": [["तमिलनाडु का चार दिवसीय फसल त्योहार", "Four-day harvest festival of Tamil Nadu", "पोंगल", "Pongal"], ["केरल का राजा महाबली से जुड़ा त्योहार", "Kerala festival linked with King Mahabali", "ओणम", "Onam"], ["असम का वर्ष में तीन बार मनाया जाने वाला त्योहार", "Assam festival celebrated three times a year", "बिहू", "Bihu"], ["पंजाब में 13 जनवरी को अलाव वाला त्योहार", "Punjab bonfire festival on 13 January", "लोहड़ी", "Lohri"], ["पंजाब में रबी फसल और खालसा स्थापना से जुड़ा त्योहार", "Punjab festival of rabi harvest and Khalsa founding", "बैसाखी", "Baisakhi"], ["गुजरात में मकर संक्रांति पर पतंग त्योहार", "Gujarat kite festival on Makar Sankranti", "उत्तरायण", "Uttarayan"], ["ओडिशा में नई धान की फसल का त्योहार", "Odisha festival of the new paddy crop", "नुआखाई", "Nuakhai"], ["मेघालय के गारो समुदाय का सौ ढोल त्योहार", "Hundred Drums festival of the Garo community of Meghalaya", "वांगाला", "Wangala"], ["मिज़ोरम का वसंत ऋतु त्योहार", "Spring festival of Mizoram", "चापचार कुट", "Chapchar Kut"], ["झारखंड में साल वृक्ष पूजा का त्योहार", "Jharkhand festival of sal tree worship", "सरहुल", "Sarhul"], ["बिहार में सूर्य को अर्घ्य देने का त्योहार", "Bihar festival of offering arghya to the Sun", "छठ", "Chhath"], ["केरल का मलयालम नववर्ष त्योहार", "Malayalam New Year festival of Kerala", "विषु", "Vishu"], ["महाराष्ट्र का हिंदू नववर्ष त्योहार", "Hindu New Year festival of Maharashtra", "गुड़ी पड़वा", "Gudi Padwa"], ["आंध्र प्रदेश और तेलंगाना का नववर्ष त्योहार", "New Year festival of Andhra Pradesh and Telangana", "उगादि", "Ugadi"], ["पश्चिम बंगाल का नववर्ष त्योहार", "New Year festival of West Bengal", "पोइला बोइशाख", "Poila Boishakh"]], "rajya": [["नागालैंड का 1 से 10 दिसंबर तक चलने वाला त्योहार", "Nagaland festival held from 1 to 10 December", "हॉर्नबिल", "Hornbill"], ["मणिपुर का राज्य त्योहार", "State festival of Manipur", "संगाई", "Sangai"], ["लद्दाख में तिब्बती नववर्ष का त्योहार", "Tibetan New Year festival in Ladakh", "लोसार", "Losar"], ["गोवा का वसंत ऋतु त्योहार", "Spring festival of Goa", "शिग्मो", "Shigmo"], ["राजस्थान में देवी गौरी पूजा का त्योहार", "Rajasthan festival of Goddess Gauri worship", "गणगौर", "Gangaur"], ["तेलंगाना में फूलों का त्योहार", "Flower festival of Telangana", "बथुकम्मा", "Bathukamma"], ["त्रिपुरा का प्रमुख त्योहार", "Major festival of Tripura", "खार्ची पूजा", "Kharchi Puja"], ["अरुणाचल प्रदेश के अपातानी समुदाय का त्योहार", "Festival of the Apatani community of Arunachal Pradesh", "द्री", "Dree"], ["अरुणाचल प्रदेश के आदि समुदाय का त्योहार", "Festival of the Adi community of Arunachal Pradesh", "सोलुंग", "Solung"], ["सिक्किम के भूटिया समुदाय का नववर्ष", "New Year of the Bhutia community of Sikkim", "लोसूंग", "Losoong"], ["महाराष्ट्र में सार्वजनिक रूप से मनाया जाने वाला गणेश त्योहार", "Public Ganesh festival celebrated in Maharashtra", "गणेश चतुर्थी", "Ganesh Chaturthi"], ["गुजरात में गरबा नृत्य वाला त्योहार", "Gujarat festival with Garba dance", "नवरात्रि", "Navratri"], ["कर्नाटक के मैसूर का प्रसिद्ध दशहरा किस नाम से जाना जाता है", "Mysuru Dussehra of Karnataka is known as", "मैसूर दशहरा", "Mysuru Dasara"], ["केरल के त्रिशूर का प्रसिद्ध मंदिर त्योहार", "Famous temple festival of Thrissur in Kerala", "त्रिशूर पूरम", "Thrissur Pooram"], ["असम के कामाख्या मंदिर का वार्षिक मेला-त्योहार", "Annual fair-festival of Kamakhya temple in Assam", "अंबुबाची", "Ambubachi"]], "mela": [["पुष्कर मेला किस राज्य में लगता है", "Pushkar Fair is held in which state", "राजस्थान", "Rajasthan"], ["सोनपुर मेला किस राज्य में लगता है", "Sonepur Fair is held in which state", "बिहार", "Bihar"], ["सूरजकुंड शिल्प मेला किस राज्य में लगता है", "Surajkund Crafts Fair is held in which state", "हरियाणा", "Haryana"], ["गंगा सागर मेला किस राज्य में लगता है", "Ganga Sagar Fair is held in which state", "पश्चिम बंगाल", "West Bengal"], ["कुंभ का प्रयागराज आयोजन किस संगम पर होता है", "Prayagraj Kumbh is held at which confluence", "त्रिवेणी संगम", "Triveni Sangam"], ["हरिद्वार कुंभ किस नदी के तट पर होता है", "Haridwar Kumbh is held on the bank of which river", "गंगा नदी", "Ganga river"], ["उज्जैन सिंहस्थ किस नदी के तट पर होता है", "Ujjain Simhastha is held on the bank of which river", "शिप्रा नदी", "Shipra river"], ["नासिक-त्र्यंबकेश्वर सिंहस्थ किस नदी पर होता है", "Nashik-Trimbakeshwar Simhastha is held on which river", "गोदावरी नदी", "Godavari river"], ["बनेेश्वर मेला किस राज्य में लगता है", "Baneshwar Fair is held in which state", "राजस्थान का डूंगरपुर", "Dungarpur, Rajasthan"], ["श्रावणी मेला किस स्थान से जुड़ा है", "Shravani Mela is associated with which place", "देवघर", "Deoghar"], ["कुल्लू दशहरा किस राज्य में मनाया जाता है", "Kullu Dussehra is celebrated in which state", "हिमाचल प्रदेश", "Himachal Pradesh"], ["रण उत्सव किस स्थान पर आयोजित होता है", "Rann Utsav is organised at which place", "कच्छ का रण", "Rann of Kutch"], ["गोवा कार्निवल किस राज्य का त्योहार है", "Goa Carnival is a festival of which state", "गोवा", "Goa"], ["हेमिस त्योहार किस केंद्र शासित प्रदेश में मनाया जाता है", "Hemis festival is celebrated in which UT", "लद्दाख", "Ladakh"], ["सोनपुर मेला किस नदी संगम के पास लगता है", "Sonepur Fair is held near which river confluence", "गंगा-गंडक संगम", "Ganga-Gandak confluence"]], "vishesh": [["कुंभ मेला यूनेस्को अमूर्त धरोहर सूची में किस वर्ष शामिल हुआ", "Kumbh Mela entered the UNESCO intangible heritage list in which year", "2017", "2017"], ["प्रत्येक कुंभ स्थल पर पूर्ण कुंभ लगभग कितने वर्ष बाद आता है", "Full Kumbh returns to each site after about how many years", "12 वर्ष", "12 years"], ["पुष्कर और सोनपुर मेला किस तिथि के आसपास लगते हैं", "Pushkar and Sonepur fairs are held around which tithi", "कार्तिक पूर्णिमा", "Kartik Purnima"], ["सूरजकुंड शिल्प मेला किस वर्ष शुरू हुआ", "Surajkund Crafts Fair began in which year", "1987", "1987"], ["हॉर्नबिल त्योहार किस वर्ष शुरू हुआ", "Hornbill Festival began in which year", "2000", "2000"], ["सार्वजनिक गणेशोत्सव को लोकप्रिय बनाने वाले नेता", "Leader who popularised public Ganeshotsav", "बाल गंगाधर तिलक", "Bal Gangadhar Tilak"], ["खालसा पंथ की स्थापना किस वर्ष हुई", "Khalsa Panth was founded in which year", "1699", "1699"], ["मकर संक्रांति पर सूर्य किस राशि में प्रवेश करता है", "On Makar Sankranti the Sun enters which sign", "मकर राशि", "Capricorn"], ["ओणम में फूलों की रंगोली को क्या कहते हैं", "Flower rangoli of Onam is called", "पूक्कलम", "Pookalam"], ["ओणम की नौका दौड़ को क्या कहते हैं", "Boat race of Onam is called", "वल्लम कली", "Vallam Kali"], ["पोंगल में पशुओं के सम्मान का दिन कौन सा है", "Day honouring cattle during Pongal is", "मट्टू पोंगल", "Mattu Pongal"], ["असम का नववर्ष किस बिहू से शुरू होता है", "Assamese New Year begins with which Bihu", "रोंगाली बिहू", "Rongali Bihu"], ["गंगा सागर मेला किस पर्व पर लगता है", "Ganga Sagar Fair is held on which festival", "मकर संक्रांति", "Makar Sankranti"], ["बस्तर दशहरा लगभग कितने दिन चलता है", "Bastar Dussehra lasts about how many days", "75 दिन", "75 days"], ["होला मोहल्ला किस स्थान पर मनाया जाता है", "Hola Mohalla is celebrated at which place", "आनंदपुर साहिब", "Anandpur Sahib"]]};
      function erTyoharState() {
        if (!window.__erTyohar) window.__erTyohar = { tab: "fasal", quiz: null };
        return window.__erTyohar;
      }
      function erTyoharBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erTyoharBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erTyoharQuizMake(tab) {
        var list = ER_TYOHAR[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erTyoharQuizHtml() {
        var st = erTyoharState(), qz = st.quiz;
        if (!qz) {
          var best = erTyoharBest();
          return '<button type="button" data-tyohar-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-tyohar-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-tyohar-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erTyoharHtml() {
        var st = erTyoharState();
        var tabs = ER_TYOHAR_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-tyohar-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_TYOHAR[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-tyohar-card" data-home-extra aria-label="' +
          erST("🪔 त्योहार-मेला केंद्र", "Festivals & Fairs Centre") + '">' +
          "<h2>" + erST("🪔 त्योहार-मेला केंद्र", "Festivals & Fairs Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में राज्य के त्योहार, फसल त्योहार और प्रसिद्ध मेले सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "State festivals, harvest festivals and famous fairs are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-tyohar-quiz" style="margin-top:14px">' +
          erTyoharQuizHtml() + "</div></section>";
      }
      function erTyoharRefresh() {
        var card = document.getElementById("er-tyohar-card");
        if (card) card.outerHTML = erTyoharHtml();
      }
      function erTyoharQuizStart() {
        var st = erTyoharState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erTyoharQuizMake(st.tab) };
        erTyoharRefresh();
      }
      function erTyoharQuizAnswer(val) {
        var st = erTyoharState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erTyoharBest()) {
            try {
              localStorage.setItem("erTyoharBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erTyoharQuizMake(st.tab);
        erTyoharRefresh();
      }
      function erTyoharQuizStop() {
        erTyoharState().quiz = null;
        erTyoharRefresh();
      }
      /* Bandh-pariyojana kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         prasiddh bandh, unki nadi aur rajya
         seedhe poochhe jate hain (research:
         kai sources) — 60 tathya 4 samoohon
         mein + chhipaakar abhyaas (streak,
         best erBandhBest mein). Kisi site se
         copy nahi. English mode mein angrezi,
         Hindi leak nahi. */
      var ER_BANDH_TABS = [["prasiddh", "प्रसिद्ध बांध", "Famous Dams"], ["nadi", "बांध–नदी", "Dam and River"], ["rajya", "बांध–राज्य", "Dam and State"], ["vishesh", "विशेष तथ्य", "Special Facts"]];
      var ER_BANDH = {"prasiddh": [["भारत का सबसे ऊँचा बांध, 260.5 मीटर", "Tallest dam of India, 260.5 metres", "टिहरी बांध", "Tehri Dam"], ["भारत का सबसे लंबा बांध, लगभग 25.8 किमी", "Longest dam of India, about 25.8 km", "हीराकुंड बांध", "Hirakud Dam"], ["सतलुज नदी पर 226 मीटर ऊँचा बांध", "226 metre high dam on the Sutlej", "भाखड़ा बांध", "Bhakra Dam"], ["गुजरात में नर्मदा नदी पर बना बांध", "Dam on the Narmada in Gujarat", "सरदार सरोवर बांध", "Sardar Sarovar Dam"], ["कृष्णा नदी पर विश्व का सबसे बड़ा चिनाई बांध", "World's largest masonry dam on the Krishna", "नागार्जुन सागर बांध", "Nagarjuna Sagar Dam"], ["कावेरी नदी पर 1934 में बना बांध", "Dam built on the Kaveri in 1934", "मेट्टूर बांध", "Mettur Dam"], ["कावेरी पर लगभग दूसरी सदी का प्राचीन बांध", "Ancient dam on the Kaveri from about the 2nd century", "कल्लनई बांध", "Kallanai Dam"], ["1953 में पूरा हुआ पंपा सागर जलाशय वाला बांध", "Dam completed in 1953 forming Pampa Sagar", "तुंगभद्रा बांध", "Tungabhadra Dam"], ["राजस्थान में चंबल नदी पर बना बांध", "Dam on the Chambal in Rajasthan", "राणा प्रताप सागर बांध", "Rana Pratap Sagar Dam"], ["महाराष्ट्र में कोयना नदी पर बना बांध", "Dam on the Koyna river in Maharashtra", "कोयना बांध", "Koyna Dam"], ["गुजरात में तापी नदी पर बना बांध", "Dam on the Tapti in Gujarat", "उकाई बांध", "Ukai Dam"], ["उत्तर प्रदेश में रिहंद नदी पर बना बांध", "Dam on the Rihand in Uttar Pradesh", "रिहंद बांध", "Rihand Dam"], ["हिमाचल प्रदेश में व्यास नदी पर बना बांध", "Dam on the Beas in Himachal Pradesh", "पोंग बांध", "Pong Dam"], ["पंजाब में रावी नदी पर बना बांध", "Dam on the Ravi in Punjab", "रणजीत सागर बांध", "Ranjit Sagar Dam"], ["जम्मू-कश्मीर में किशनगंगा नदी पर बना बांध", "Dam on the Kishanganga in Jammu and Kashmir", "किशनगंगा बांध", "Kishanganga Dam"]], "nadi": [["भाखड़ा बांध किस नदी पर है", "Bhakra Dam is on which river", "सतलुज नदी", "Sutlej river"], ["हीराकुंड बांध किस नदी पर है", "Hirakud Dam is on which river", "महानदी", "Mahanadi"], ["टिहरी बांध किस नदी पर है", "Tehri Dam is on which river", "भागीरथी नदी", "Bhagirathi river"], ["सरदार सरोवर बांध किस नदी पर है", "Sardar Sarovar Dam is on which river", "नर्मदा नदी", "Narmada river"], ["नागार्जुन सागर बांध किस नदी पर है", "Nagarjuna Sagar Dam is on which river", "कृष्णा नदी", "Krishna river"], ["मेट्टूर बांध किस नदी पर है", "Mettur Dam is on which river", "कावेरी नदी", "Kaveri river"], ["उकाई बांध किस नदी पर है", "Ukai Dam is on which river", "तापी नदी", "Tapti river"], ["कोयना बांध किस नदी पर है", "Koyna Dam is on which river", "कोयना नदी", "Koyna river"], ["रिहंद बांध किस नदी पर है", "Rihand Dam is on which river", "रिहंद नदी", "Rihand river"], ["पोंग बांध किस नदी पर है", "Pong Dam is on which river", "व्यास नदी", "Beas river"], ["रणजीत सागर बांध किस नदी पर है", "Ranjit Sagar Dam is on which river", "रावी नदी", "Ravi river"], ["मैथन बांध किस नदी पर है", "Maithon Dam is on which river", "बराकर नदी", "Barakar river"], ["पंचेत बांध किस नदी पर है", "Panchet Dam is on which river", "दामोदर नदी", "Damodar river"], ["तुंगभद्रा बांध किस नदी पर है", "Tungabhadra Dam is on which river", "तुंगभद्रा नदी", "Tungabhadra river"], ["इडुक्की बांध किस नदी पर है", "Idukki Dam is on which river", "पेरियार नदी", "Periyar river"]], "rajya": [["टिहरी बांध किस राज्य में है", "Tehri Dam is in which state", "उत्तराखंड", "Uttarakhand"], ["भाखड़ा बांध किस राज्य में है", "Bhakra Dam is in which state", "हिमाचल प्रदेश", "Himachal Pradesh"], ["हीराकुंड बांध किस राज्य में है", "Hirakud Dam is in which state", "ओडिशा", "Odisha"], ["सरदार सरोवर बांध किस राज्य में है", "Sardar Sarovar Dam is in which state", "गुजरात", "Gujarat"], ["मेट्टूर बांध किस राज्य में है", "Mettur Dam is in which state", "तमिलनाडु", "Tamil Nadu"], ["कोयना बांध किस राज्य में है", "Koyna Dam is in which state", "महाराष्ट्र", "Maharashtra"], ["रिहंद बांध किस राज्य में है", "Rihand Dam is in which state", "उत्तर प्रदेश", "Uttar Pradesh"], ["रणजीत सागर बांध किस राज्य में है", "Ranjit Sagar Dam is in which state", "पंजाब", "Punjab"], ["मैथन बांध किस राज्य में है", "Maithon Dam is in which state", "झारखंड", "Jharkhand"], ["फरक्का बांध किस राज्य में है", "Farakka Barrage is in which state", "पश्चिम बंगाल", "West Bengal"], ["इडुक्की बांध किस राज्य में है", "Idukki Dam is in which state", "केरल", "Kerala"], ["तुंगभद्रा बांध किस राज्य में है", "Tungabhadra Dam is in which state", "कर्नाटक", "Karnataka"], ["नागार्जुन सागर बांध किस राज्य की सीमा पर है", "Nagarjuna Sagar Dam is on the border of which state", "तेलंगाना", "Telangana"], ["इंदिरा सागर बांध किस राज्य में है", "Indira Sagar Dam is in which state", "मध्य प्रदेश", "Madhya Pradesh"], ["सलाल बांध किस केंद्र शासित प्रदेश में है", "Salal Dam is in which Union Territory", "जम्मू और कश्मीर", "Jammu and Kashmir"]], "vishesh": [["दामोदर घाटी निगम की स्थापना किस वर्ष हुई", "Damodar Valley Corporation was set up in which year", "1948", "1948"], ["स्वतंत्र भारत की पहली बहुउद्देशीय नदी घाटी परियोजना", "First multipurpose river valley project of independent India", "दामोदर घाटी परियोजना", "Damodar Valley Project"], ["दामोदर घाटी निगम किस अमेरिकी मॉडल पर बना", "Damodar Valley Corporation was modelled on which American authority", "टेनेसी घाटी प्राधिकरण", "Tennessee Valley Authority"], ["टिहरी बांध की ऊँचाई कितनी है", "Height of Tehri Dam is", "260.5 मीटर", "260.5 metres"], ["हीराकुंड बांध की कुल लंबाई कितनी है", "Total length of Hirakud Dam is", "25.8 किलोमीटर", "25.8 kilometres"], ["भाखड़ा जलाशय गोबिंद सागर किसके नाम पर है", "Bhakra reservoir Gobind Sagar is named after", "गुरु गोबिंद सिंह", "Guru Gobind Singh"], ["नेहरू ने बांधों को क्या कहा था", "Nehru called dams the", "आधुनिक भारत के मंदिर", "Temples of Modern India"], ["सरदार सरोवर बांध का लोकार्पण किस वर्ष हुआ", "Sardar Sarovar Dam was inaugurated in which year", "2017", "2017"], ["कल्लनई बांध किस चोल राजा ने बनवाया", "Kallanai Dam was built by which Chola king", "करिकाल चोल", "Karikala Chola"], ["कृष्ण राजा सागर बांध के प्रसिद्ध अभियंता", "Famous engineer of Krishna Raja Sagara Dam", "एम. विश्वेश्वरैया", "M. Visvesvaraya"], ["क्षमता के हिसाब से भारत का सबसे बड़ा जलाशय", "Largest reservoir of India by capacity", "इंदिरा सागर जलाशय", "Indira Sagar Reservoir"], ["मेट्टूर बांध किस वर्ष पूरा हुआ", "Mettur Dam was completed in which year", "1934", "1934"], ["नागार्जुन सागर की नहरों में पानी किस वर्ष छोड़ा गया", "Water was released into Nagarjuna Sagar canals in which year", "1967", "1967"], ["दामोदर घाटी निगम का पहला बांध कौन सा था", "First dam built under Damodar Valley Corporation was", "तिलैया बांध", "Tilaiya Dam"], ["हीराकुंड बांध का उद्घाटन किस वर्ष हुआ", "Hirakud Dam was inaugurated in which year", "1957", "1957"]]};
      function erBandhState() {
        if (!window.__erBandh) window.__erBandh = { tab: "prasiddh", quiz: null };
        return window.__erBandh;
      }
      function erBandhBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erBandhBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erBandhQuizMake(tab) {
        var list = ER_BANDH[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erBandhQuizHtml() {
        var st = erBandhState(), qz = st.quiz;
        if (!qz) {
          var best = erBandhBest();
          return '<button type="button" data-bandh-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-bandh-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-bandh-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erBandhHtml() {
        var st = erBandhState();
        var tabs = ER_BANDH_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-bandh-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_BANDH[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-bandh-card" data-home-extra aria-label="' +
          erST("🌊 बांध-परियोजना केंद्र", "Dams & Projects Centre") + '">' +
          "<h2>" + erST("🌊 बांध-परियोजना केंद्र", "Dams & Projects Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में प्रसिद्ध बांध, उनकी नदी और राज्य सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Famous dams, their rivers and states are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-bandh-quiz" style="margin-top:14px">' +
          erBandhQuizHtml() + "</div></section>";
      }
      function erBandhRefresh() {
        var card = document.getElementById("er-bandh-card");
        if (card) card.outerHTML = erBandhHtml();
      }
      function erBandhQuizStart() {
        var st = erBandhState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erBandhQuizMake(st.tab) };
        erBandhRefresh();
      }
      function erBandhQuizAnswer(val) {
        var st = erBandhState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erBandhBest()) {
            try {
              localStorage.setItem("erBandhBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erBandhQuizMake(st.tab);
        erBandhRefresh();
      }
      function erBandhQuizStop() {
        erBandhState().quiz = null;
        erBandhRefresh();
      }
      /* Udyog-pariyojana kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         prasiddh udyog, unki nadi aur rajya
         seedhe poochhe jate hain (research:
         kai sources) — 60 tathya 4 samoohon
         mein + chhipaakar abhyaas (streak,
         best erUdyogBest mein). Kisi site se
         copy nahi. English mode mein angrezi,
         Hindi leak nahi. */
      var ER_UDYOG_TABS = [["ispat", "इस्पात संयंत्र", "Steel Plants"], ["khanij", "खनिज–स्थान", "Mineral and Place"], ["shahar", "औद्योगिक शहर", "Industrial Cities"], ["vishesh", "विशेष तथ्य", "Special Facts"]];
      var ER_UDYOG = {"ispat": [["भिलाई इस्पात संयंत्र किस देश के सहयोग से बना", "Bhilai Steel Plant was built with help from which country", "सोवियत संघ", "Soviet Union"], ["राउरकेला इस्पात संयंत्र किस देश के सहयोग से बना", "Rourkela Steel Plant was built with help from which country", "जर्मनी", "Germany"], ["दुर्गापुर इस्पात संयंत्र किस देश के सहयोग से बना", "Durgapur Steel Plant was built with help from which country", "ब्रिटेन", "United Kingdom"], ["बोकारो इस्पात संयंत्र किस राज्य में है", "Bokaro Steel Plant is in which state", "झारखंड", "Jharkhand"], ["जमशेदपुर में टाटा इस्पात संयंत्र की स्थापना किस वर्ष हुई", "Tata steel plant at Jamshedpur was set up in which year", "1907", "1907"], ["भारत का पहला तट-आधारित एकीकृत इस्पात संयंत्र कहाँ है", "India's first shore-based integrated steel plant is at", "विशाखापत्तनम", "Visakhapatnam"], ["भद्रावती इस्पात संयंत्र किस राज्य में है", "Bhadravati steel plant is in which state", "कर्नाटक", "Karnataka"], ["सेलम विशेष इस्पात संयंत्र किस राज्य में है", "Salem special steel plant is in which state", "तमिलनाडु", "Tamil Nadu"], ["बर्नपुर का IISCO संयंत्र किस राज्य में है", "IISCO plant at Burnpur is in which state", "पश्चिम बंगाल", "West Bengal"], ["भिलाई इस्पात संयंत्र किस राज्य में है", "Bhilai Steel Plant is in which state", "छत्तीसगढ़", "Chhattisgarh"], ["राउरकेला इस्पात संयंत्र किस राज्य में है", "Rourkela Steel Plant is in which state", "ओडिशा", "Odisha"], ["SAIL की स्थापना किस वर्ष हुई", "SAIL was set up in which year", "1973", "1973"], ["टाटा इस्पात का पहला संयंत्र किस शहर में बना", "Tata Steel's first plant was set up in which city", "जमशेदपुर", "Jamshedpur"], ["इस्पात बनाने में मुख्य ईंधन कौन सा कोयला है", "Main fuel coal used in steel making is", "कोकिंग कोयला", "Coking coal"], ["लौह अयस्क की सबसे धनी किस्म कौन सी है", "Richest variety of iron ore is", "मैग्नेटाइट", "Magnetite"]], "khanij": [["बैलाडीला किस खनिज के लिए प्रसिद्ध है", "Bailadila is famous for which mineral", "लौह अयस्क", "Iron ore"], ["खेतड़ी किस खनिज के लिए प्रसिद्ध है", "Khetri is famous for which mineral", "ताँबा", "Copper"], ["जावर किस खनिज के लिए प्रसिद्ध है", "Zawar is famous for which mineral", "जस्ता-सीसा", "Zinc-lead"], ["कोडरमा किस खनिज के लिए प्रसिद्ध है", "Koderma is famous for which mineral", "अभ्रक", "Mica"], ["जादुगुड़ा किस खनिज के लिए प्रसिद्ध है", "Jaduguda is famous for which mineral", "यूरेनियम", "Uranium"], ["हट्टी किस खनिज के लिए प्रसिद्ध है", "Hutti is famous for which mineral", "सोना", "Gold"], ["कोरापुट का पंचपतमाली किस खनिज के लिए प्रसिद्ध है", "Panchpatmali in Koraput is famous for which mineral", "बॉक्साइट", "Bauxite"], ["झरिया किसके लिए प्रसिद्ध है", "Jharia is famous for", "कोकिंग कोयला", "Coking coal"], ["नेवेली किसके लिए प्रसिद्ध है", "Neyveli is famous for", "लिग्नाइट", "Lignite"], ["बालाघाट किस खनिज के लिए प्रसिद्ध है", "Balaghat is famous for which mineral", "मैंगनीज", "Manganese"], ["सुकिंदा किस खनिज के लिए प्रसिद्ध है", "Sukinda is famous for which mineral", "क्रोमाइट", "Chromite"], ["पन्ना किसके लिए प्रसिद्ध है", "Panna is famous for", "हीरा", "Diamond"], ["डिगबोई किसके लिए प्रसिद्ध है", "Digboi is famous for", "पेट्रोलियम", "Petroleum"], ["सिंगरेनी कोयला क्षेत्र किस घाटी में है", "Singareni coalfield lies in which valley", "गोदावरी घाटी", "Godavari valley"], ["रानीगंज भारत का सबसे पुराना क्या है", "Raniganj is India's oldest", "कोयला क्षेत्र", "Coalfield"]], "shahar": [["भारत का मैनचेस्टर किस शहर को कहते हैं", "Manchester of India is which city", "अहमदाबाद", "Ahmedabad"], ["दक्षिण भारत का मैनचेस्टर किस शहर को कहते हैं", "Manchester of South India is which city", "कोयंबटूर", "Coimbatore"], ["इस्पात नगरी किस शहर को कहते हैं", "Steel City of India is which city", "जमशेदपुर", "Jamshedpur"], ["भारत की सिलिकॉन वैली किस शहर को कहते हैं", "Silicon Valley of India is which city", "बेंगलुरु", "Bengaluru"], ["पटाखों का शहर किसे कहते हैं", "Fireworks city of India is", "शिवकाशी", "Sivakasi"], ["ताला नगरी किस शहर को कहते हैं", "Lock city of India is which city", "अलीगढ़", "Aligarh"], ["चमड़ा उद्योग के लिए प्रसिद्ध शहर कौन सा है", "City famous for leather industry is", "कानपुर", "Kanpur"], ["पीतल नगरी किस शहर को कहते हैं", "Brass city of India is which city", "मुरादाबाद", "Moradabad"], ["हीरा तराशने के लिए प्रसिद्ध शहर कौन सा है", "City famous for diamond cutting is", "सूरत", "Surat"], ["काँच नगरी किस शहर को कहते हैं", "Glass city of India is which city", "फिरोजाबाद", "Firozabad"], ["कालीन नगरी किस शहर को कहते हैं", "Carpet city of India is which city", "भदोही", "Bhadohi"], ["रेशम नगरी किस शहर को कहते हैं", "Silk city of India is which city", "भागलपुर", "Bhagalpur"], ["हौजरी उद्योग के लिए प्रसिद्ध शहर कौन सा है", "City famous for hosiery industry is", "तिरुपुर", "Tirupur"], ["भारत का डेट्रॉइट किस शहर को कहते हैं", "Detroit of India is which city", "चेन्नई", "Chennai"], ["साइकिल उद्योग के लिए प्रसिद्ध शहर कौन सा है", "City famous for bicycle industry is", "लुधियाना", "Ludhiana"]], "vishesh": [["पहली सफल सूती वस्त्र मिल 1854 में कहाँ लगी", "First successful cotton mill of 1854 was set up at", "मुंबई", "Mumbai"], ["पहली जूट मिल 1855 में कहाँ लगी", "First jute mill of 1855 was set up at", "रिशरा", "Rishra"], ["भारत का पहला सीमेंट कारखाना 1904 में कहाँ लगा", "India's first cement plant of 1904 was set up at", "चेन्नई", "Chennai"], ["भारत की सबसे पुरानी तेल रिफाइनरी कहाँ है", "India's oldest oil refinery is at", "डिगबोई", "Digboi"], ["सिंदरी उर्वरक संयंत्र किस वर्ष शुरू हुआ", "Sindri fertiliser plant started in which year", "1951", "1951"], ["जमशेदपुर इस्पात संयंत्र की स्थापना किस वर्ष हुई", "Jamshedpur steel plant was set up in which year", "1907", "1907"], ["रानीगंज में कोयला खनन किस वर्ष शुरू हुआ", "Coal mining at Raniganj began in which year", "1774", "1774"], ["लौह अयस्क का सबसे बड़ा उत्पादक राज्य कौन सा है", "Largest iron ore producing state is", "ओडिशा", "Odisha"], ["बॉक्साइट किस धातु का अयस्क है", "Bauxite is the ore of which metal", "एल्युमिनियम", "Aluminium"], ["कच्चे जूट का सबसे बड़ा उत्पादक देश कौन सा है", "Largest producer of raw jute is which country", "भारत", "India"], ["जूट मिलें मुख्य रूप से किस नदी के किनारे हैं", "Jute mills mainly line which river", "हुगली", "Hooghly"], ["विश्व का सबसे बड़ा एकल-स्थल रिफाइनरी परिसर कहाँ है", "World's largest single-site refinery complex is at", "जामनगर", "Jamnagar"], ["BALCO का कोरबा संयंत्र किस राज्य में है", "BALCO Korba plant is in which state", "छत्तीसगढ़", "Chhattisgarh"], ["पन्ना हीरा खदान किस राज्य में है", "Panna diamond mines are in which state", "मध्य प्रदेश", "Madhya Pradesh"], ["मुंबई हाई तेल क्षेत्र किस सागर में है", "Mumbai High oil field lies in which sea", "अरब सागर", "Arabian Sea"]]};
      function erUdyogState() {
        if (!window.__erUdyog) window.__erUdyog = { tab: "ispat", quiz: null };
        return window.__erUdyog;
      }
      function erUdyogBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erUdyogBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erUdyogQuizMake(tab) {
        var list = ER_UDYOG[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erUdyogQuizHtml() {
        var st = erUdyogState(), qz = st.quiz;
        if (!qz) {
          var best = erUdyogBest();
          return '<button type="button" data-udyog-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-udyog-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-udyog-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erUdyogHtml() {
        var st = erUdyogState();
        var tabs = ER_UDYOG_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-udyog-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_UDYOG[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-udyog-card" data-home-extra aria-label="' +
          erST("🏭 उद्योग-खनिज केंद्र", "Industries & Minerals Centre") + '">' +
          "<h2>" + erST("🏭 उद्योग-खनिज केंद्र", "Industries & Minerals Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में इस्पात संयंत्र, खनिज स्थान और औद्योगिक शहर सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Steel plants, mineral places and industrial cities are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-udyog-quiz" style="margin-top:14px">' +
          erUdyogQuizHtml() + "</div></section>";
      }
      function erUdyogRefresh() {
        var card = document.getElementById("er-udyog-card");
        if (card) card.outerHTML = erUdyogHtml();
      }
      function erUdyogQuizStart() {
        var st = erUdyogState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erUdyogQuizMake(st.tab) };
        erUdyogRefresh();
      }
      function erUdyogQuizAnswer(val) {
        var st = erUdyogState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erUdyogBest()) {
            try {
              localStorage.setItem("erUdyogBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erUdyogQuizMake(st.tab);
        erUdyogRefresh();
      }
      function erUdyogQuizStop() {
        erUdyogState().quiz = null;
        erUdyogRefresh();
      }
      /* Mitti-mansoon kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         mitti ke prakar, mansoon aur varsha
         seedhe poochhe jate hain (research:
         kai sources) — 60 tathya 4 samoohon
         mein + chhipaakar abhyaas (streak,
         best erMittiBest mein). Kisi site se
         copy nahi. English mode mein angrezi,
         Hindi leak nahi. */
      var ER_MITTI_TABS = [["mitti", "मिट्टी प्रकार", "Soil Types"], ["mansoon", "मानसून", "Monsoon"], ["varsha", "वर्षा–जलवायु", "Rain and Climate"], ["vishesh", "विशेष तथ्य", "Special Facts"]];
      var ER_MITTI = {"mitti": [["भारत में सबसे अधिक क्षेत्र में कौन सी मिट्टी है", "Which soil covers the largest area in India", "जलोढ़ मिट्टी", "Alluvial soil"], ["काली मिट्टी को और किस नाम से जाना जाता है", "Black soil is also known as", "रेगुर मिट्टी", "Regur soil"], ["काली मिट्टी मुख्यतः किस फसल के लिए उपयुक्त है", "Black soil is mainly suited for which crop", "कपास", "Cotton"], ["काली मिट्टी किस चट्टान के अपक्षय से बनी है", "Black soil formed from weathering of which rock", "बेसाल्ट", "Basalt"], ["लाल मिट्टी का लाल रंग किसके कारण होता है", "Red colour of red soil is due to", "लौह ऑक्साइड", "Iron oxide"], ["लैटेराइट मिट्टी किस प्रक्रिया से बनती है", "Laterite soil forms by which process", "निक्षालन (लीचिंग)", "Leaching"], ["लैटेराइट मिट्टी किस फसल के लिए अच्छी है", "Laterite soil is good for which crop", "काजू", "Cashew"], ["पुरानी जलोढ़ मिट्टी को क्या कहते हैं", "Old alluvial soil is called", "बांगर", "Bhangar"], ["नई जलोढ़ मिट्टी को क्या कहते हैं", "New alluvial soil is called", "खादर", "Khadar"], ["मरुस्थलीय मिट्टी मुख्यतः किस राज्य में है", "Desert soil is mainly in which state", "राजस्थान", "Rajasthan"], ["पीट मिट्टी मुख्यतः कहाँ पाई जाती है", "Peaty soil is mainly found in", "केरल के तटीय क्षेत्र", "Coastal Kerala"], ["लवणीय मिट्टी को उत्तर भारत में क्या कहते हैं", "Saline soil in north India is called", "ऊसर", "Usar"], ["काली मिट्टी में नमी धारण क्षमता कैसी होती है", "Moisture retention of black soil is", "बहुत अधिक", "Very high"], ["भारतीय मिट्टियों में सामान्यतः किसकी कमी होती है", "Indian soils are generally deficient in", "नाइट्रोजन", "Nitrogen"], ["पर्वतीय मिट्टी मुख्यतः कहाँ पाई जाती है", "Mountain soil is mainly found in", "हिमालय क्षेत्र", "Himalayan region"]], "mansoon": [["दक्षिण-पश्चिम मानसून भारत में सबसे पहले कहाँ पहुँचता है", "Southwest monsoon first reaches India at", "केरल", "Kerala"], ["केरल में मानसून आगमन की सामान्य तिथि क्या है", "Normal date of monsoon onset over Kerala", "1 जून", "1 June"], ["भारत की कुल वर्षा का अधिकांश भाग किस मानसून से होता है", "Most of India's rain comes from which monsoon", "दक्षिण-पश्चिम मानसून", "Southwest monsoon"], ["दक्षिण-पश्चिम मानसून का समय क्या है", "Southwest monsoon season is", "जून से सितंबर", "June to September"], ["लौटता मानसून किस दिशा से आता है", "Retreating monsoon comes from which direction", "उत्तर-पूर्व", "North-east"], ["तमिलनाडु में अधिक वर्षा किस मानसून से होती है", "Tamil Nadu gets most rain from which monsoon", "उत्तर-पूर्व मानसून", "North-east monsoon"], ["मानसून की अरब सागर शाखा सबसे पहले किससे टकराती है", "Arabian Sea branch first strikes", "पश्चिमी घाट", "Western Ghats"], ["'मानसून' शब्द किस भाषा के शब्द से आया है", "Word monsoon comes from which language", "अरबी", "Arabic"], ["मानसून विस्फोट किसे कहते हैं", "Monsoon burst means", "अचानक भारी वर्षा का आरंभ", "Sudden onset of heavy rain"], ["अक्टूबर-नवंबर की वर्षा को क्या कहते हैं", "October-November rain is called", "लौटता मानसून", "Retreating monsoon"], ["पश्चिमी विक्षोभ से किस ऋतु में वर्षा होती है", "Western disturbances bring rain in which season", "शीत ऋतु", "Winter"], ["पश्चिमी विक्षोभ कहाँ से आते हैं", "Western disturbances come from", "भूमध्य सागर", "Mediterranean Sea"], ["अल नीनो का भारतीय मानसून पर सामान्य प्रभाव क्या है", "El Nino generally affects Indian monsoon by", "वर्षा घटाना", "Reducing rainfall"], ["ला नीना का भारतीय मानसून पर सामान्य प्रभाव क्या है", "La Nina generally affects Indian monsoon by", "वर्षा बढ़ाना", "Increasing rainfall"], ["मानसून की बंगाल की खाड़ी शाखा सबसे पहले कहाँ वर्षा करती है", "Bay of Bengal branch first rains over", "मेघालय", "Meghalaya"]], "varsha": [["विश्व में सबसे अधिक वर्षा वाला स्थान कौन सा है", "Wettest place in the world is", "मासिनराम", "Mawsynram"], ["मासिनराम किस राज्य में है", "Mawsynram is in which state", "मेघालय", "Meghalaya"], ["भारत का सबसे शुष्क स्थान कौन सा है", "Driest place in India is", "जैसलमेर", "Jaisalmer"], ["केरल-कर्नाटक तट पर मानसून-पूर्व वर्षा को क्या कहते हैं", "Pre-monsoon showers on Kerala-Karnataka coast are called", "आम्र वर्षा", "Mango showers"], ["पश्चिम बंगाल में मानसून-पूर्व तूफानी वर्षा को क्या कहते हैं", "Pre-monsoon stormy rain in West Bengal is called", "काल बैसाखी", "Kal Baisakhi"], ["कॉफी क्षेत्रों की मानसून-पूर्व वर्षा को क्या कहते हैं", "Pre-monsoon rain in coffee areas is called", "फूलों वाली वर्षा", "Blossom showers"], ["भारत की जलवायु मुख्यतः किस प्रकार की है", "India's climate is mainly", "मानसूनी", "Monsoonal"], ["भारत में सबसे गर्म महीना सामान्यतः कौन सा है", "Generally hottest month in India is", "मई", "May"], ["लू किस ऋतु में चलती है", "Loo winds blow in which season", "ग्रीष्म ऋतु", "Summer"], ["भारत में शीत ऋतु का सबसे ठंडा महीना कौन सा है", "Coldest month of winter in India is", "जनवरी", "January"], ["चेरापूंजी किस पहाड़ी पर स्थित है", "Cherrapunji is on which hills", "खासी पहाड़ियाँ", "Khasi Hills"], ["भारत में वर्षा का मुख्य स्रोत क्या है", "Main source of rainfall in India is", "मानसून पवनें", "Monsoon winds"], ["थार मरुस्थल में वर्षा कम क्यों होती है", "Why is rainfall low in Thar desert", "अरावली मानसून के समानांतर है", "Aravalli is parallel to monsoon"], ["लेह में वर्षा बहुत कम क्यों होती है", "Why is rainfall very low in Leh", "वृष्टि-छाया क्षेत्र", "Rain-shadow region"], ["कोपेन के अनुसार अधिकांश भारत की जलवायु क्या है", "As per Koppen, most of India has which climate", "उष्णकटिबंधीय मानसूनी", "Tropical monsoon"]], "vishesh": [["ICAR के अनुसार भारत में मिट्टी के कितने प्रमुख समूह हैं", "How many major soil groups in India as per ICAR", "8", "8"], ["जलोढ़ मिट्टी भारत के लगभग कितने प्रतिशत क्षेत्र में है", "Alluvial soil covers about what percent of India", "43%", "43%"], ["लाल-पीली मिट्टी भारत के लगभग कितने प्रतिशत क्षेत्र में है", "Red-yellow soil covers about what percent of India", "18.5%", "18.5%"], ["काली मिट्टी भारत के लगभग कितने प्रतिशत क्षेत्र में है", "Black soil covers about what percent of India", "15%", "15%"], ["लैटेराइट मिट्टी भारत के लगभग कितने प्रतिशत क्षेत्र में है", "Laterite soil covers about what percent of India", "3.7%", "3.7%"], ["काली मिट्टी को 'स्वयं जुताई वाली' क्यों कहते हैं", "Why is black soil called self-ploughing", "गर्मी में गहरी दरारें पड़ती हैं", "Deep cracks form in summer"], ["मिट्टी अध्ययन के विज्ञान को क्या कहते हैं", "Science of soil study is called", "मृदा विज्ञान", "Pedology"], ["मिट्टी की ऊपरी परत को क्या कहते हैं", "Top layer of soil is called", "शीर्ष मृदा", "Topsoil"], ["जलोढ़ मिट्टी किसमें समृद्ध होती है", "Alluvial soil is rich in", "पोटाश", "Potash"], ["काली मिट्टी का क्षेत्र किस पठार में है", "Black soil region lies in which plateau", "दक्कन पठार", "Deccan Plateau"], ["भारत में मानसून पूर्वानुमान कौन जारी करता है", "Who issues monsoon forecast in India", "भारत मौसम विज्ञान विभाग", "India Meteorological Department"], ["IMD का मुख्यालय कहाँ है", "IMD headquarters is at", "नई दिल्ली", "New Delhi"], ["भारत में ऋतुओं की संख्या पारंपरिक रूप से कितनी मानी जाती है", "How many seasons traditionally in India", "6", "6"], ["वर्षा मापने का यंत्र कौन सा है", "Instrument to measure rainfall is", "वर्षामापी", "Rain gauge"], ["मिट्टी अपरदन रोकने का एक उपाय क्या है", "One way to stop soil erosion is", "वृक्षारोपण", "Afforestation"]]};
      function erMittiState() {
        if (!window.__erMitti) window.__erMitti = { tab: "mitti", quiz: null };
        return window.__erMitti;
      }
      function erMittiBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erMittiBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erMittiQuizMake(tab) {
        var list = ER_MITTI[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erMittiQuizHtml() {
        var st = erMittiState(), qz = st.quiz;
        if (!qz) {
          var best = erMittiBest();
          return '<button type="button" data-mitti-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-mitti-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-mitti-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erMittiHtml() {
        var st = erMittiState();
        var tabs = ER_MITTI_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-mitti-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_MITTI[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-mitti-card" data-home-extra aria-label="' +
          erST("🌧️ मिट्टी-मानसून केंद्र", "Soil & Monsoon Centre") + '">' +
          "<h2>" + erST("🌧️ मिट्टी-मानसून केंद्र", "Soil & Monsoon Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में मिट्टी के प्रकार, मानसून और वर्षा सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Soil types, monsoon and rainfall are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-mitti-quiz" style="margin-top:14px">' +
          erMittiQuizHtml() + "</div></section>";
      }
      function erMittiRefresh() {
        var card = document.getElementById("er-mitti-card");
        if (card) card.outerHTML = erMittiHtml();
      }
      function erMittiQuizStart() {
        var st = erMittiState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erMittiQuizMake(st.tab) };
        erMittiRefresh();
      }
      function erMittiQuizAnswer(val) {
        var st = erMittiState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erMittiBest()) {
            try {
              localStorage.setItem("erMittiBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erMittiQuizMake(st.tab);
        erMittiRefresh();
      }
      function erMittiQuizStop() {
        erMittiState().quiz = null;
        erMittiRefresh();
      }
      /* Parvat-darra kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         chotiyan, shreniyan aur darre seedhe
         poochhe jate hain (research: kai
         sources) — 60 tathya 4 samoohon mein
         + chhipaakar abhyaas (streak, best
         erParvatBest mein). Kisi site se copy
         nahi. English mode mein angrezi,
         Hindi leak nahi. */
      var ER_PARVAT_TABS = [["choti", "ऊँची चोटियाँ", "High Peaks"], ["shreni", "पर्वत श्रेणियाँ", "Mountain Ranges"], ["darra", "प्रमुख दर्रे", "Major Passes"], ["vishesh", "विशेष तथ्य", "Special Facts"]];
      var ER_PARVAT = {"choti": [["भारत में स्थित सबसे ऊँची चोटी कौन सी है", "Highest peak located in India is", "कंचनजंगा", "Kangchenjunga"], ["कंचनजंगा की ऊँचाई कितनी है", "Height of Kangchenjunga is", "8,586 मीटर", "8,586 metres"], ["पूरी तरह भारत में स्थित सबसे ऊँची चोटी कौन सी है", "Highest peak entirely in India is", "नंदा देवी", "Nanda Devi"], ["नंदा देवी किस राज्य में है", "Nanda Devi is in which state", "उत्तराखंड", "Uttarakhand"], ["अरावली की सबसे ऊँची चोटी कौन सी है", "Highest peak of the Aravalli is", "गुरु शिखर", "Guru Shikhar"], ["गुरु शिखर कहाँ स्थित है", "Guru Shikhar is located at", "माउंट आबू", "Mount Abu"], ["दक्षिण भारत की सबसे ऊँची चोटी कौन सी है", "Highest peak of South India is", "अनामुडी", "Anamudi"], ["अनामुडी किस राज्य में है", "Anamudi is in which state", "केरल", "Kerala"], ["नीलगिरि की सबसे ऊँची चोटी कौन सी है", "Highest peak of the Nilgiris is", "डोड्डाबेट्टा", "Doddabetta"], ["सतपुड़ा की सबसे ऊँची चोटी कौन सी है", "Highest peak of the Satpura is", "धूपगढ़", "Dhupgarh"], ["महाराष्ट्र की सबसे ऊँची चोटी कौन सी है", "Highest peak of Maharashtra is", "कलसुबाई", "Kalsubai"], ["झारखंड की सबसे ऊँची चोटी कौन सी है", "Highest peak of Jharkhand is", "पारसनाथ", "Parasnath"], ["पश्चिम बंगाल की सबसे ऊँची चोटी कौन सी है", "Highest peak of West Bengal is", "संदकफू", "Sandakphu"], ["ओडिशा की सबसे ऊँची चोटी कौन सी है", "Highest peak of Odisha is", "देवमाली", "Deomali"], ["नागालैंड की सबसे ऊँची चोटी कौन सी है", "Highest peak of Nagaland is", "सारामती", "Saramati"]], "shreni": [["भारत की सबसे पुरानी पर्वत श्रेणी कौन सी है", "Oldest mountain range of India is", "अरावली", "Aravalli"], ["हिमालय किस प्रकार के पर्वत हैं", "Himalayas are which type of mountains", "नवीन वलित पर्वत", "Young fold mountains"], ["हिमालय की सबसे बाहरी श्रेणी कौन सी है", "Outermost range of the Himalayas is", "शिवालिक", "Shiwalik"], ["हिमालय की सबसे ऊँची श्रेणी कौन सी है", "Highest range of the Himalayas is", "हिमाद्रि", "Himadri"], ["हिमालय की मध्य श्रेणी को क्या कहते हैं", "Middle Himalayan range is called", "हिमाचल श्रेणी", "Himachal range"], ["K2 किस श्रेणी में स्थित है", "K2 lies in which range", "काराकोरम", "Karakoram"], ["पश्चिमी घाट को महाराष्ट्र में क्या कहते हैं", "Western Ghats in Maharashtra are called", "सह्याद्रि", "Sahyadri"], ["पूर्वी और पश्चिमी घाट कहाँ मिलते हैं", "Eastern and Western Ghats meet at", "नीलगिरि पहाड़ियाँ", "Nilgiri Hills"], ["विंध्य और सतपुड़ा के बीच कौन सी नदी बहती है", "Which river flows between Vindhya and Satpura", "नर्मदा", "Narmada"], ["सतपुड़ा किस प्रकार का पर्वत है", "Satpura is which type of mountain", "ब्लॉक पर्वत", "Block mountain"], ["पूर्वोत्तर की पहाड़ियों को सामूहिक रूप से क्या कहते हैं", "North-eastern hills are collectively called", "पूर्वांचल", "Purvanchal"], ["पश्चिमी घाट किसके लिए प्रसिद्ध हैं", "Western Ghats are famous for", "जैव विविधता", "Biodiversity"], ["पूर्वी घाट की प्रकृति कैसी है", "Nature of the Eastern Ghats is", "खंडित और असतत", "Broken and discontinuous"], ["अरावली मुख्यतः किस दिशा में फैली है", "Aravalli mainly runs in which direction", "दक्षिण-पश्चिम से उत्तर-पूर्व", "South-west to north-east"], ["पीर पंजाल किसका भाग है", "Pir Panjal is part of", "लघु हिमालय", "Lesser Himalayas"]], "darra": [["नाथू ला दर्रा किस राज्य में है", "Nathu La pass is in which state", "सिक्किम", "Sikkim"], ["सतलुज नदी किस दर्रे से भारत में प्रवेश करती है", "Sutlej enters India through which pass", "शिपकी ला", "Shipki La"], ["रोहतांग दर्रा किस राज्य में है", "Rohtang pass is in which state", "हिमाचल प्रदेश", "Himachal Pradesh"], ["रोहतांग के नीचे बनी सुरंग कौन सी है", "Tunnel built under Rohtang is", "अटल सुरंग", "Atal Tunnel"], ["कश्मीर घाटी को लद्दाख से कौन सा दर्रा जोड़ता है", "Which pass connects Kashmir valley to Ladakh", "जोजी ला", "Zoji La"], ["लेह को नुब्रा घाटी से कौन सा दर्रा जोड़ता है", "Which pass connects Leh to Nubra valley", "खारदुंग ला", "Khardung La"], ["भारत का सबसे ऊँचा प्रमुख दर्रा कौन सा है", "Highest major pass of India is", "काराकोरम दर्रा", "Karakoram Pass"], ["कैलाश मानसरोवर यात्रा से जुड़ा दर्रा कौन सा है", "Pass linked to Kailash Mansarovar Yatra is", "लिपुलेख", "Lipulekh"], ["जेलेप ला दर्रा किस राज्य में है", "Jelep La pass is in which state", "सिक्किम राज्य", "Sikkim state"], ["पालघाट दर्रा किन राज्यों को जोड़ता है", "Palghat Gap connects which states", "केरल और तमिलनाडु", "Kerala and Tamil Nadu"], ["मुंबई को नासिक से कौन सा घाट जोड़ता है", "Which ghat connects Mumbai to Nashik", "थाल घाट", "Thal Ghat"], ["मुंबई को पुणे से कौन सा घाट जोड़ता है", "Which ghat connects Mumbai to Pune", "भोर घाट", "Bhor Ghat"], ["बोमडिला दर्रा किस राज्य में है", "Bomdila pass is in which state", "अरुणाचल प्रदेश", "Arunachal Pradesh"], ["बनिहाल दर्रे में बनी सुरंग कौन सी है", "Tunnel in Banihal pass is", "जवाहर सुरंग", "Jawahar Tunnel"], ["माना दर्रा किस राज्य में है", "Mana pass is in which state", "उत्तराखंड राज्य", "Uttarakhand state"]], "vishesh": [["विश्व की सबसे ऊँची चोटी कौन सी है", "Highest peak in the world is", "माउंट एवरेस्ट", "Mount Everest"], ["माउंट एवरेस्ट की ऊँचाई कितनी है", "Height of Mount Everest is", "8,848.86 मीटर", "8,848.86 metres"], ["विश्व की दूसरी सबसे ऊँची चोटी कौन सी है", "Second highest peak in the world is", "K2", "K2"], ["हिमालय की कुल लंबाई लगभग कितनी है", "Total length of the Himalayas is about", "2,400 किमी", "2,400 km"], ["अरावली की लंबाई लगभग कितनी है", "Length of the Aravalli is about", "692 किमी", "692 km"], ["पश्चिमी घाट की लंबाई लगभग कितनी है", "Length of the Western Ghats is about", "1,600 किमी", "1,600 km"], ["अटल सुरंग की लंबाई कितनी है", "Length of Atal Tunnel is", "9.02 किमी", "9.02 km"], ["नाथू ला व्यापार के लिए फिर कब खुला", "Nathu La reopened for trade in", "2006", "2006"], ["भारत का एकमात्र सक्रिय ज्वालामुखी कहाँ है", "India's only active volcano is at", "बैरन द्वीप", "Barren Island"], ["वलित पर्वत कैसे बनते हैं", "Fold mountains form by", "परतों के मुड़ने से", "Folding of rock layers"], ["डोड्डाबेट्टा किस शहर के पास है", "Doddabetta is near which town", "ऊटी", "Ooty"], ["संदकफू किस श्रेणी में है", "Sandakphu lies in which range", "सिंगालीला श्रेणी", "Singalila range"], ["गुरु शिखर की ऊँचाई कितनी है", "Height of Guru Shikhar is", "1,722 मीटर", "1,722 metres"], ["अनामुडी की ऊँचाई कितनी है", "Height of Anamudi is", "2,695 मीटर", "2,695 metres"], ["हिमालय की औसत ऊँचाई कितनी मानी जाती है", "Average height of the Himalayas is about", "6,000 मीटर", "6,000 metres"]]};
      function erParvatState() {
        if (!window.__erParvat) window.__erParvat = { tab: "choti", quiz: null };
        return window.__erParvat;
      }
      function erParvatBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erParvatBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erParvatQuizMake(tab) {
        var list = ER_PARVAT[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erParvatQuizHtml() {
        var st = erParvatState(), qz = st.quiz;
        if (!qz) {
          var best = erParvatBest();
          return '<button type="button" data-parvat-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-parvat-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-parvat-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erParvatHtml() {
        var st = erParvatState();
        var tabs = ER_PARVAT_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-parvat-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_PARVAT[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-parvat-card" data-home-extra aria-label="' +
          erST("🏔️ पर्वत-दर्रा केंद्र", "Mountains & Passes Centre") + '">' +
          "<h2>" + erST("🏔️ पर्वत-दर्रा केंद्र", "Mountains & Passes Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में ऊँची चोटियाँ, पर्वत श्रेणियाँ और दर्रे सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "High peaks, mountain ranges and passes are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-parvat-quiz" style="margin-top:14px">' +
          erParvatQuizHtml() + "</div></section>";
      }
      function erParvatRefresh() {
        var card = document.getElementById("er-parvat-card");
        if (card) card.outerHTML = erParvatHtml();
      }
      function erParvatQuizStart() {
        var st = erParvatState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erParvatQuizMake(st.tab) };
        erParvatRefresh();
      }
      function erParvatQuizAnswer(val) {
        var st = erParvatState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erParvatBest()) {
            try {
              localStorage.setItem("erParvatBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erParvatQuizMake(st.tab);
        erParvatRefresh();
      }
      function erParvatQuizStop() {
        erParvatState().quiz = null;
        erParvatRefresh();
      }
      /* Dweep-tat kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         dweep samooh, tat rekha aur bandargah
         seedhe poochhe jate hain (research: kai
         sources; 2025 ki nayi tat map bhi) —
         60 tathya 4 samoohon mein + chhipaakar
         abhyaas (streak, best erDweepBest mein).
         Kisi site se copy nahi. English mode
         mein angrezi, Hindi leak nahi. */
      var ER_DWEEP_TABS = [["dweep", "द्वीप समूह", "Island Groups"], ["tat", "तटीय मैदान", "Coastal Plains"], ["bandargah", "प्रमुख बंदरगाह", "Major Ports"], ["vishesh", "विशेष तथ्य", "Special Facts"]];
      var ER_DWEEP = {"dweep": [["अंडमान-निकोबार द्वीप समूह किस सागर में है", "Andaman-Nicobar islands lie in which sea", "बंगाल की खाड़ी", "Bay of Bengal"], ["अंडमान-निकोबार में कुल कितने द्वीप हैं", "Total islands in Andaman-Nicobar are", "572 द्वीप", "572 islands"], ["अंडमान और निकोबार को कौन सा चैनल अलग करता है", "Channel separating Andaman from Nicobar is", "10 डिग्री चैनल", "Ten Degree Channel"], ["भारत का सबसे दक्षिणी बिंदु कौन सा है", "Southernmost point of India is", "इंदिरा पॉइंट", "Indira Point"], ["इंदिरा पॉइंट किस द्वीप पर है", "Indira Point is on which island", "ग्रेट निकोबार", "Great Nicobar"], ["भारत का एकमात्र सक्रिय ज्वालामुखी किस द्वीप पर है", "India's only active volcano is on which island", "बैरन द्वीप", "Barren Island"], ["लक्षद्वीप किस सागर में स्थित है", "Lakshadweep lies in which sea", "अरब सागर", "Arabian Sea"], ["लक्षद्वीप द्वीप किससे बने हैं", "Lakshadweep islands are made of", "प्रवाल (कोरल)", "Coral"], ["लक्षद्वीप की राजधानी कौन सी है", "Capital of Lakshadweep is", "कवरत्ती", "Kavaratti"], ["लक्षद्वीप का सबसे बड़ा द्वीप कौन सा है", "Largest island of Lakshadweep is", "आंद्रोत", "Andrott"], ["मिनिकॉय को शेष लक्षद्वीप से कौन सा चैनल अलग करता है", "Channel separating Minicoy from rest of Lakshadweep is", "9 डिग्री चैनल", "Nine Degree Channel"], ["लक्षद्वीप को मालदीव से कौन सा चैनल अलग करता है", "Channel separating Lakshadweep from Maldives is", "8 डिग्री चैनल", "Eight Degree Channel"], ["अंडमान-निकोबार की राजधानी कौन सी है", "Capital of Andaman-Nicobar is", "श्री विजया पुरम", "Sri Vijaya Puram"], ["सेलुलर जेल किस द्वीप समूह में है", "Cellular Jail is in which island group", "अंडमान द्वीप समूह", "Andaman islands"], ["अंडमान की सबसे ऊँची चोटी कौन सी है", "Highest peak of Andaman is", "सैडल पीक", "Saddle Peak"]], "tat": [["भारत की तट रेखा की पारंपरिक लंबाई कितनी है", "Traditional length of India's coastline is", "7,516.6 किमी", "7,516.6 km"], ["2025 की नई माप से भारत की तट रेखा कितनी है", "India's coastline by 2025 remeasurement is", "11,098.81 किमी", "11,098.81 km"], ["सबसे लंबी तट रेखा वाला राज्य कौन सा है", "State with the longest coastline is", "गुजरात", "Gujarat"], ["सबसे छोटी तट रेखा वाला तटीय राज्य कौन सा है", "Coastal state with the shortest coastline is", "गोवा", "Goa"], ["भारत में कितने तटीय राज्य हैं", "How many coastal states does India have", "9 तटीय राज्य", "9 coastal states"], ["केरल तट को क्या कहते हैं", "Kerala coast is called", "मालाबार तट", "Malabar Coast"], ["तमिलनाडु तट को क्या कहते हैं", "Tamil Nadu coast is called", "कोरोमंडल तट", "Coromandel Coast"], ["महाराष्ट्र-गोवा तट को क्या कहते हैं", "Maharashtra-Goa coast is called", "कोंकण तट", "Konkan Coast"], ["कर्नाटक तट को क्या कहते हैं", "Karnataka coast is called", "कनारा तट", "Kanara Coast"], ["आंध्र-ओडिशा तट को क्या कहते हैं", "Andhra-Odisha coast is called", "उत्तरी सरकार तट", "Northern Circars Coast"], ["पश्चिमी तटीय मैदान पूर्वी से कैसा है", "Western coastal plain compared to eastern is", "संकरा", "Narrower"], ["पूर्वी तट पर सबसे बड़ी झील-खाड़ी कौन सी है", "Largest lagoon on the east coast is", "चिल्का झील", "Chilika Lake"], ["कच्छ की खाड़ी किस राज्य में है", "Gulf of Kutch is in which state", "गुजरात राज्य", "Gujarat state"], ["मन्नार की खाड़ी किनके बीच है", "Gulf of Mannar lies between", "भारत और श्रीलंका", "India and Sri Lanka"], ["पाक जलडमरूमध्य किनके बीच है", "Palk Strait lies between", "तमिलनाडु और श्रीलंका", "Tamil Nadu and Sri Lanka"]], "bandargah": [["भारत का सबसे बड़ा बंदरगाह (माल ढुलाई) कौन सा है", "India's largest port by cargo is", "दीनदयाल (कांडला)", "Deendayal (Kandla)"], ["कांडला बंदरगाह किस खाड़ी में है", "Kandla port lies in which gulf", "कच्छ की खाड़ी में", "In Gulf of Kutch"], ["मुंबई बंदरगाह किस प्रकार का है", "Mumbai port is which type", "प्राकृतिक बंदरगाह", "Natural harbour"], ["जवाहरलाल नेहरू बंदरगाह कहाँ है", "Jawaharlal Nehru Port is at", "न्हावा शेवा", "Nhava Sheva"], ["मोरमुगाओ बंदरगाह किस राज्य में है", "Mormugao port is in which state", "गोवा राज्य", "Goa state"], ["नया मंगलौर बंदरगाह किस राज्य में है", "New Mangalore port is in which state", "कर्नाटक", "Karnataka"], ["कोच्चि बंदरगाह किस राज्य में है", "Kochi port is in which state", "केरल राज्य", "Kerala state"], ["चेन्नई बंदरगाह किस प्रकार का है", "Chennai port is which type", "कृत्रिम बंदरगाह", "Artificial harbour"], ["कामराजार बंदरगाह का पुराना नाम क्या है", "Old name of Kamarajar port is", "एन्नोर", "Ennore"], ["विशाखापत्तनम बंदरगाह किस राज्य में है", "Visakhapatnam port is in which state", "आंध्र प्रदेश", "Andhra Pradesh"], ["पारादीप बंदरगाह किस राज्य में है", "Paradip port is in which state", "ओडिशा", "Odisha"], ["कोलकाता बंदरगाह किस नदी पर है", "Kolkata port lies on which river", "हुगली नदी", "Hooghly river"], ["भारत का सबसे पुराना प्रमुख बंदरगाह कौन सा है", "Oldest major port of India is", "कोलकाता बंदरगाह", "Kolkata port"], ["वी.ओ. चिदंबरनार बंदरगाह का पुराना नाम क्या है", "Old name of V.O. Chidambaranar port is", "तूतीकोरिन", "Tuticorin"], ["भारत में प्रमुख बंदरगाह कितने हैं", "How many major ports does India have", "12 प्रमुख बंदरगाह", "12 major ports"]], "vishesh": [["भारत का सबसे बड़ा द्वीप कौन सा है", "Largest island of India is", "मध्य अंडमान", "Middle Andaman"], ["श्रीहरिकोटा द्वीप किस राज्य में है", "Sriharikota island is in which state", "आंध्र प्रदेश राज्य", "Andhra Pradesh state"], ["माजुली द्वीप किस नदी में है", "Majuli island lies in which river", "ब्रह्मपुत्र", "Brahmaputra"], ["माजुली किसके लिए प्रसिद्ध है", "Majuli is famous as", "सबसे बड़ा नदी द्वीप", "Largest river island"], ["एलीफेंटा द्वीप कहाँ स्थित है", "Elephanta island is located near", "मुंबई के पास", "Near Mumbai"], ["रामेश्वरम द्वीप किस राज्य में है", "Rameswaram island is in which state", "तमिलनाडु", "Tamil Nadu"], ["दीव द्वीप किस केंद्र शासित प्रदेश में है", "Diu island is in which UT", "दादरा और नगर हवेली तथा दमन और दीव", "Dadra and Nagar Haveli and Daman and Diu"], ["साल्सेट द्वीप पर कौन सा शहर है", "Which city lies on Salsette island", "मुंबई शहर", "Mumbai city"], ["भारत की मुख्य भूमि का सबसे दक्षिणी बिंदु कौन सा है", "Southernmost point of mainland India is", "कन्याकुमारी", "Kanyakumari"], ["सागरमाला कार्यक्रम किससे जुड़ा है", "Sagarmala programme is related to", "बंदरगाह विकास", "Port development"], ["मुंड्रा बंदरगाह किस राज्य में है", "Mundra port is in which state", "गुजरात", "Gujarat"], ["भारत का सबसे गहरा बंदरगाह कौन सा माना जाता है", "Deepest port of India is considered", "विशाखापत्तनम", "Visakhapatnam"], ["पूर्वी तट पर प्राकृतिक बंदरगाह कौन सा है", "Natural harbour on the east coast is", "विशाखापत्तनम बंदरगाह", "Visakhapatnam port"], ["अंडमान द्वीप समूह किस पर्वत श्रृंखला का विस्तार है", "Andaman islands are extension of which range", "अराकान योमा", "Arakan Yoma"], ["लक्षद्वीप में कुल कितने द्वीप हैं", "Total islands in Lakshadweep are", "36 द्वीप", "36 islands"]]};
      function erDweepState() {
        if (!window.__erDweep) window.__erDweep = { tab: "dweep", quiz: null };
        return window.__erDweep;
      }
      function erDweepBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erDweepBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erDweepQuizMake(tab) {
        var list = ER_DWEEP[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erDweepQuizHtml() {
        var st = erDweepState(), qz = st.quiz;
        if (!qz) {
          var best = erDweepBest();
          return '<button type="button" data-dweep-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-dweep-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-dweep-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erDweepHtml() {
        var st = erDweepState();
        var tabs = ER_DWEEP_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-dweep-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_DWEEP[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-dweep-card" data-home-extra aria-label="' +
          erST("🏝️ द्वीप-तट केंद्र", "Islands & Coast Centre") + '">' +
          "<h2>" + erST("🏝️ द्वीप-तट केंद्र", "Islands & Coast Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में द्वीप समूह, तट रेखा और प्रमुख बंदरगाह सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Island groups, coastline and major ports are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-dweep-quiz" style="margin-top:14px">' +
          erDweepQuizHtml() + "</div></section>";
      }
      function erDweepRefresh() {
        var card = document.getElementById("er-dweep-card");
        if (card) card.outerHTML = erDweepHtml();
      }
      function erDweepQuizStart() {
        var st = erDweepState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erDweepQuizMake(st.tab) };
        erDweepRefresh();
      }
      function erDweepQuizAnswer(val) {
        var st = erDweepState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erDweepBest()) {
            try {
              localStorage.setItem("erDweepBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erDweepQuizMake(st.tab);
        erDweepRefresh();
      }
      function erDweepQuizStop() {
        erDweepState().quiz = null;
        erDweepRefresh();
      }
      /* Jalvayu-mausam kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         maansoon, rituen, varsha aur El Nino
         seedhe poochhe jate hain (research: kai
         sources; IMD LPA 87 cm) — 60 tathya
         4 samoohon mein + chhipaakar abhyaas
         (streak, best erMausamBest mein).
         Kisi site se copy nahi. English mode
         mein angrezi, Hindi leak nahi. */
      var ER_MAUSAM_TABS = [["maansoon", "मानसून", "Monsoon"], ["ritu", "ऋतुएँ", "Seasons"], ["varsha", "वर्षा", "Rainfall"], ["vishesh", "विशेष तथ्य", "Special Facts"]];
      var ER_MAUSAM = {"maansoon": [["दक्षिण-पश्चिम मानसून सबसे पहले किस राज्य में पहुँचता है", "South-west monsoon first reaches which state", "केरल", "Kerala"], ["केरल में मानसून आगमन की सामान्य तिथि क्या है", "Normal date of monsoon onset over Kerala is", "1 जून", "1 June"], ["मानसून पूरे देश में सामान्यतः कब तक फैल जाता है", "Monsoon normally covers whole country by", "8 जुलाई", "8 July"], ["दक्षिण-पश्चिम मानसून की दो शाखाएँ कौन सी हैं", "Two branches of south-west monsoon are", "अरब सागर और बंगाल की खाड़ी शाखा", "Arabian Sea and Bay of Bengal branches"], ["अरब सागर शाखा सबसे पहले किससे टकराती है", "Arabian Sea branch first strikes", "पश्चिमी घाट", "Western Ghats"], ["बंगाल की खाड़ी शाखा सबसे पहले कहाँ भारी वर्षा करती है", "Bay of Bengal branch first brings heavy rain to", "मेघालय (पूर्वोत्तर भारत)", "Meghalaya (north-east India)"], ["मानसून वापसी सामान्यतः कब शुरू होती है", "Monsoon withdrawal normally begins around", "17 सितंबर", "17 September"], ["मानसून वापसी सबसे पहले कहाँ से शुरू होती है", "Withdrawal first begins from", "पश्चिमी राजस्थान", "Western Rajasthan"], ["मानसून शब्द किस अरबी शब्द से बना है", "Word monsoon comes from Arabic word", "मौसिम", "Mausim"], ["मानसून का अर्थ क्या है", "Monsoon means", "हवाओं का ऋतु अनुसार उलटना", "Seasonal reversal of winds"], ["वर्षा ऋतु में अचानक भारी वर्षा शुरू होने को क्या कहते हैं", "Sudden onset of heavy rain is called", "मानसून का फटना (बर्स्ट)", "Burst of monsoon"], ["वर्षा ऋतु के बीच सूखे दौर को क्या कहते हैं", "Dry spell within rainy season is called", "मानसून विच्छेद (ब्रेक)", "Break in monsoon"], ["उत्तर-पूर्वी मानसून सबसे अधिक वर्षा कहाँ करता है", "North-east monsoon brings most rain to", "तमिलनाडु तट", "Tamil Nadu coast"], ["उत्तर-पूर्वी मानसून का समय क्या है", "North-east monsoon period is", "अक्टूबर–दिसंबर", "October–December"], ["गर्मी में ITCZ कहाँ तक खिसकता है", "In summer ITCZ shifts up to", "गंगा मैदान (20–25° उत्तर)", "Ganga plain (20–25° N)"]], "ritu": [["भारत में IMD के अनुसार मुख्य ऋतुएँ कितनी हैं", "Main seasons in India as per IMD are", "चार ऋतुएँ", "Four seasons"], ["शीत ऋतु का समय क्या है", "Cold weather season period is", "दिसंबर–फरवरी", "December–February"], ["ग्रीष्म ऋतु का समय क्या है", "Hot weather season period is", "मार्च–मई", "March–May"], ["दक्षिण-पश्चिम मानसून ऋतु का समय क्या है", "South-west monsoon season period is", "जून–सितंबर", "June–September"], ["लौटता मानसून ऋतु का समय क्या है", "Retreating monsoon season period is", "अक्टूबर–नवंबर", "October–November"], ["सबसे ठंडा महीना सामान्यतः कौन सा है", "Coldest month generally is", "जनवरी", "January"], ["उत्तरी मैदान में गर्म शुष्क हवा कौन सी है", "Hot dry wind of northern plains is", "लू", "Loo"], ["केरल-कर्नाटक की मानसून-पूर्व वर्षा क्या कहलाती है", "Pre-monsoon showers in Kerala-Karnataka are called", "आम्र वर्षा (मैंगो शावर)", "Mango showers"], ["पश्चिम बंगाल-असम के शाम के तूफान क्या कहलाते हैं", "Evening storms in Bengal-Assam are called", "काल बैसाखी", "Kal Baisakhi"], ["कर्नाटक में कॉफी फूलों वाली वर्षा क्या कहलाती है", "Rain helping coffee blossoms in Karnataka is called", "ब्लॉसम शावर", "Blossom showers"], ["अक्टूबर की उमस भरी गर्मी क्या कहलाती है", "Oppressive humid heat in October is called", "अक्टूबर ताप", "October heat"], ["शीत ऋतु में उत्तर-पश्चिम भारत में वर्षा किससे होती है", "Winter rain in north-west India comes from", "पश्चिमी विक्षोभ", "Western disturbances"], ["पश्चिमी विक्षोभ कहाँ से आते हैं", "Western disturbances originate from", "भूमध्य सागर", "Mediterranean Sea"], ["पश्चिमी विक्षोभ किस फसल के लिए लाभदायक हैं", "Western disturbances benefit which crop", "गेहूँ (रबी)", "Wheat (rabi)"], ["शीत ऋतु में तमिलनाडु में वर्षा किससे होती है", "Winter rain in Tamil Nadu comes from", "उत्तर-पूर्वी मानसून", "North-east monsoon"]], "varsha": [["विश्व में सबसे अधिक औसत वर्षा कहाँ होती है", "Highest average rainfall in world is at", "मॉसिनराम (मेघालय)", "Mawsynram (Meghalaya)"], ["मॉसिनराम किस पहाड़ी क्षेत्र में है", "Mawsynram lies in which hills", "खासी पहाड़ियाँ", "Khasi hills"], ["चेरापूँजी का नया नाम क्या है", "New name of Cherrapunji is", "सोह्रा", "Sohra"], ["भारत की वार्षिक वर्षा का लगभग कितना भाग मानसून से मिलता है", "Share of annual rain from south-west monsoon is about", "75 प्रतिशत", "75 percent"], ["200 सेमी से अधिक वर्षा कहाँ होती है", "Rainfall over 200 cm occurs in", "पश्चिमी तट और पूर्वोत्तर", "West coast and north-east"], ["पश्चिमी घाट के पूर्वी भाग में कम वर्षा क्यों होती है", "Why less rain east of Western Ghats", "वृष्टि छाया क्षेत्र", "Rain shadow area"], ["सबसे कम वर्षा वाला क्षेत्र कौन सा है", "Driest region of India is", "पश्चिमी राजस्थान (थार)", "Western Rajasthan (Thar)"], ["लद्दाख में वर्षा बहुत कम क्यों है", "Why very low rainfall in Ladakh", "हिमालय की वृष्टि छाया", "Rain shadow of Himalaya"], ["गंगा मैदान में वर्षा किस दिशा में घटती है", "Rainfall in Ganga plain decreases towards", "पूर्व से पश्चिम", "East to west"], ["मानसून वर्षा का दीर्घकालीन औसत (LPA) लगभग कितना है", "Long period average of monsoon rain is about", "87 सेमी", "87 cm"], ["सामान्य मानसून वर्षा LPA का कितना प्रतिशत मानी जाती है", "Normal monsoon is what percent of LPA", "96–104 प्रतिशत", "96–104 percent"], ["किस तट पर शीत ऋतु में सबसे अधिक वर्षा होती है", "Which coast gets most winter rain", "कोरोमंडल तट", "Coromandel coast"], ["मेघालय में भारी वर्षा का मुख्य कारण क्या है", "Main cause of heavy rain in Meghalaya is", "कीप आकार की पहाड़ियाँ", "Funnel-shaped hills"], ["मानसून अवदाब अधिकतर कहाँ बनते हैं", "Monsoon depressions mostly form over", "बंगाल की खाड़ी", "Bay of Bengal"], ["भारत की जलवायु किस प्रकार की है", "Climate of India is of which type", "उष्णकटिबंधीय मानसूनी", "Tropical monsoon"]], "vishesh": [["एल नीनो में किस महासागर का जल गर्म होता है", "El Nino warms waters of which ocean", "प्रशांत महासागर", "Pacific Ocean"], ["एल नीनो का भारतीय मानसून पर सामान्य प्रभाव क्या है", "Usual effect of El Nino on Indian monsoon is", "कमजोर मानसून", "Weaker monsoon"], ["ला नीना का भारतीय मानसून पर सामान्य प्रभाव क्या है", "Usual effect of La Nina on Indian monsoon is", "अच्छी वर्षा", "Good rainfall"], ["ला नीना में प्रशांत जल कैसा होता है", "In La Nina Pacific waters are", "सामान्य से ठंडे", "Colder than normal"], ["IOD किस महासागर से जुड़ा है", "IOD is related to which ocean", "हिंद महासागर", "Indian Ocean"], ["सकारात्मक IOD का मानसून पर प्रभाव क्या है", "Effect of positive IOD on monsoon is", "वर्षा में सहायक", "Helps rainfall"], ["शीत ऋतु में उपोष्ण पछुआ जेट कहाँ बहती है", "Winter subtropical westerly jet blows", "हिमालय के दक्षिण में", "South of Himalaya"], ["ग्रीष्म में पछुआ जेट कहाँ खिसक जाती है", "In summer westerly jet shifts", "हिमालय के उत्तर में", "North of Himalaya"], ["ग्रीष्म में प्रायद्वीप पर कौन सी जेट धारा होती है", "Jet stream over peninsula in summer is", "उष्णकटिबंधीय पूर्वी जेट", "Tropical easterly jet"], ["मेडागास्कर के पास उच्च दाब क्षेत्र क्या कहलाता है", "High pressure near Madagascar is called", "मैस्करीन उच्च", "Mascarene High"], ["IMD की स्थापना कब हुई", "IMD was established in", "1875", "1875"], ["IMD का मुख्यालय कहाँ है", "Headquarters of IMD is at", "नई दिल्ली", "New Delhi"], ["चक्रवातों का मौसम मुख्यतः कब होता है", "Cyclone season mainly is", "अक्टूबर–नवंबर और अप्रैल–मई", "October–November and April–May"], ["पूर्वी तट पर चक्रवात अधिक क्यों आते हैं", "Why more cyclones on east coast", "बंगाल की खाड़ी गर्म रहती है", "Bay of Bengal stays warmer"], ["कोपेन वर्गीकरण में अधिकांश भारत की जलवायु क्या है", "Most of India in Koppen classification is", "Aw (उष्णकटिबंधीय सवाना)", "Aw (tropical savanna)"]]};
      function erMausamState() {
        if (!window.__erMausam) window.__erMausam = { tab: "maansoon", quiz: null };
        return window.__erMausam;
      }
      function erMausamBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erMausamBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erMausamQuizMake(tab) {
        var list = ER_MAUSAM[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erMausamQuizHtml() {
        var st = erMausamState(), qz = st.quiz;
        if (!qz) {
          var best = erMausamBest();
          return '<button type="button" data-mausam-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-mausam-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-mausam-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erMausamHtml() {
        var st = erMausamState();
        var tabs = ER_MAUSAM_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-mausam-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_MAUSAM[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-mausam-card" data-home-extra aria-label="' +
          erST("🌦️ जलवायु-मौसम केंद्र", "Climate & Weather Centre") + '">' +
          "<h2>" + erST("🌦️ जलवायु-मौसम केंद्र", "Climate & Weather Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में मानसून, ऋतुएँ, वर्षा और एल नीनो सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Monsoon, seasons, rainfall and El Nino are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-mausam-quiz" style="margin-top:14px">' +
          erMausamQuizHtml() + "</div></section>";
      }
      function erMausamRefresh() {
        var card = document.getElementById("er-mausam-card");
        if (card) card.outerHTML = erMausamHtml();
      }
      function erMausamQuizStart() {
        var st = erMausamState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erMausamQuizMake(st.tab) };
        erMausamRefresh();
      }
      function erMausamQuizAnswer(val) {
        var st = erMausamState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erMausamBest()) {
            try {
              localStorage.setItem("erMausamBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erMausamQuizMake(st.tab);
        erMausamRefresh();
      }
      function erMausamQuizStop() {
        erMausamState().quiz = null;
        erMausamRefresh();
      }
      /* Maapan-yantra kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         SI ikaiyaan aur maapan yantra seedhe
         poochhe jate hain (research: kai
         sources; SI 7 mool ikaiyaan) — 60
         tathya 4 samoohon mein + chhipaakar
         abhyaas (streak, best erMaapanBest
         mein). Kisi site se copy nahi. English
         mode mein angrezi, Hindi leak nahi. */
      var ER_MAAPAN_TABS = [["ikai", "SI इकाइयाँ", "SI Units"], ["yantra", "यंत्र", "Instruments"], ["vyutpann", "व्युत्पन्न इकाइयाँ", "Derived Units"], ["vishesh", "विशेष तथ्य", "Special Facts"]];
      var ER_MAAPAN = {"ikai": [["लंबाई की SI इकाई क्या है", "SI unit of length is", "मीटर (m)", "metre (m)"], ["द्रव्यमान की SI इकाई क्या है", "SI unit of mass is", "किलोग्राम (kg)", "kilogram (kg)"], ["समय की SI इकाई क्या है", "SI unit of time is", "सेकंड (s)", "second (s)"], ["विद्युत धारा की SI इकाई क्या है", "SI unit of electric current is", "ऐम्पियर (A)", "ampere (A)"], ["ताप की SI इकाई क्या है", "SI unit of temperature is", "केल्विन (K)", "kelvin (K)"], ["पदार्थ की मात्रा की SI इकाई क्या है", "SI unit of amount of substance is", "मोल (mol)", "mole (mol)"], ["ज्योति तीव्रता की SI इकाई क्या है", "SI unit of luminous intensity is", "कैंडेला (cd)", "candela (cd)"], ["SI मूल इकाइयाँ कुल कितनी हैं", "Total SI base units are", "सात", "seven"], ["SI का पूरा नाम क्या है", "Full form of SI is", "अंतरराष्ट्रीय इकाई प्रणाली", "International System of Units"], ["CGS प्रणाली में लंबाई की इकाई क्या है", "Unit of length in CGS system is", "सेंटीमीटर", "centimetre"], ["FPS प्रणाली में द्रव्यमान की इकाई क्या है", "Unit of mass in FPS system is", "पाउंड", "pound"], ["1 किलोमीटर में कितने मीटर होते हैं", "1 kilometre equals how many metres", "1000 मीटर", "1000 metres"], ["1 टन में कितने किलोग्राम होते हैं", "1 tonne equals how many kilograms", "1000 किलोग्राम", "1000 kilograms"], ["1 हेक्टेयर में कितने वर्ग मीटर होते हैं", "1 hectare equals how many square metres", "10000 वर्ग मीटर", "10000 square metres"], ["1 लीटर में कितने घन सेंटीमीटर होते हैं", "1 litre equals how many cubic centimetres", "1000 घन सेंटीमीटर", "1000 cubic centimetres"]], "yantra": [["वायुदाब किस यंत्र से मापा जाता है", "Air pressure is measured by", "बैरोमीटर", "barometer"], ["ताप किस यंत्र से मापा जाता है", "Temperature is measured by", "थर्मामीटर", "thermometer"], ["वायु की आर्द्रता किससे मापी जाती है", "Humidity of air is measured by", "हाइग्रोमीटर", "hygrometer"], ["द्रव का घनत्व किससे मापा जाता है", "Density of liquids is measured by", "हाइड्रोमीटर", "hydrometer"], ["दूध की शुद्धता किससे जाँची जाती है", "Purity of milk is tested by", "लैक्टोमीटर", "lactometer"], ["वायु की गति किससे मापी जाती है", "Wind speed is measured by", "एनीमोमीटर", "anemometer"], ["रक्तचाप किस यंत्र से मापा जाता है", "Blood pressure is measured by", "स्फिग्मोमैनोमीटर", "sphygmomanometer"], ["हृदय की धड़कन किससे सुनी जाती है", "Heartbeat is heard with", "स्टेथोस्कोप", "stethoscope"], ["विद्युत धारा किस यंत्र से मापी जाती है", "Electric current is measured by", "ऐमीटर", "ammeter"], ["विभवांतर किस यंत्र से मापा जाता है", "Potential difference is measured by", "वोल्टमीटर", "voltmeter"], ["छोटी विद्युत धारा की उपस्थिति किससे पता चलती है", "Presence of small current is detected by", "गैल्वेनोमीटर", "galvanometer"], ["वाहन द्वारा तय दूरी किससे पता चलती है", "Distance travelled by vehicle is shown by", "ओडोमीटर", "odometer"], ["वाहन की चाल किस यंत्र से पता चलती है", "Speed of vehicle is shown by", "स्पीडोमीटर", "speedometer"], ["भूकंप की तीव्रता किससे मापी जाती है", "Earthquake intensity is measured by", "सिस्मोग्राफ", "seismograph"], ["दूर से बहुत अधिक ताप किससे मापा जाता है", "Very high temperature from distance is measured by", "पायरोमीटर", "pyrometer"]], "vyutpann": [["बल की SI इकाई क्या है", "SI unit of force is", "न्यूटन (N)", "newton (N)"], ["दाब की SI इकाई क्या है", "SI unit of pressure is", "पास्कल (Pa)", "pascal (Pa)"], ["ऊर्जा और कार्य की SI इकाई क्या है", "SI unit of energy and work is", "जूल (J)", "joule (J)"], ["शक्ति की SI इकाई क्या है", "SI unit of power is", "वाट (W)", "watt (W)"], ["आवृत्ति की SI इकाई क्या है", "SI unit of frequency is", "हर्ट्ज़ (Hz)", "hertz (Hz)"], ["विद्युत आवेश की SI इकाई क्या है", "SI unit of electric charge is", "कूलॉम (C)", "coulomb (C)"], ["विद्युत विभव की SI इकाई क्या है", "SI unit of electric potential is", "वोल्ट (V)", "volt (V)"], ["विद्युत प्रतिरोध की SI इकाई क्या है", "SI unit of electrical resistance is", "ओम (Ω)", "ohm (Ω)"], ["धारिता की SI इकाई क्या है", "SI unit of capacitance is", "फैराड (F)", "farad (F)"], ["चुंबकीय फ्लक्स की SI इकाई क्या है", "SI unit of magnetic flux is", "वेबर (Wb)", "weber (Wb)"], ["चुंबकीय क्षेत्र की SI इकाई क्या है", "SI unit of magnetic field is", "टेस्ला (T)", "tesla (T)"], ["प्रेरकत्व की SI इकाई क्या है", "SI unit of inductance is", "हेनरी (H)", "henry (H)"], ["ज्योति फ्लक्स की SI इकाई क्या है", "SI unit of luminous flux is", "ल्यूमेन (lm)", "lumen (lm)"], ["प्रदीप्ति की SI इकाई क्या है", "SI unit of illuminance is", "लक्स (lx)", "lux (lx)"], ["रेडियोधर्मिता की SI इकाई क्या है", "SI unit of radioactivity is", "बेकरल (Bq)", "becquerel (Bq)"]], "vishesh": [["1 अश्वशक्ति (हॉर्स पावर) कितने वाट होती है", "1 horse power equals how many watts", "746 वाट", "746 watts"], ["1 कैलोरी में कितने जूल होते हैं", "1 calorie equals how many joules", "4.186 जूल", "4.186 joules"], ["प्रकाश वर्ष किसकी इकाई है", "Light year is a unit of", "दूरी", "distance"], ["1 पारसेक कितने प्रकाश वर्ष होता है", "1 parsec equals how many light years", "3.26 प्रकाश वर्ष", "3.26 light years"], ["1 एंगस्ट्रॉम कितने मीटर होता है", "1 angstrom equals how many metres", "10^-10 मीटर", "10^-10 metre"], ["ध्वनि की तीव्रता किसमें मापी जाती है", "Intensity of sound is measured in", "डेसिबल (dB)", "decibel (dB)"], ["भूकंप की तीव्रता का पैमाना कौन सा है", "Scale of earthquake magnitude is", "रिक्टर पैमाना", "Richter scale"], ["0°C कितने केल्विन होता है", "0°C equals how many kelvin", "273.15 K", "273.15 K"], ["किस ताप पर सेल्सियस और फारेनहाइट बराबर होते हैं", "Celsius and Fahrenheit are equal at", "−40 डिग्री", "−40 degrees"], ["मानव शरीर का सामान्य ताप कितना है", "Normal human body temperature is", "37°C", "37°C"], ["1 नॉटिकल मील कितने किलोमीटर होता है", "1 nautical mile equals how many kilometres", "1.852 किलोमीटर", "1.852 kilometres"], ["तेल का 1 बैरल कितने लीटर होता है", "1 barrel of oil equals how many litres", "159 लीटर", "159 litres"], ["सोने की शुद्धता किसमें मापी जाती है", "Purity of gold is measured in", "कैरेट", "carat"], ["समुद्र की गहराई किस इकाई में मापी जाती है", "Depth of sea is measured in", "फैदम", "fathom"], ["1 वायुमंडलीय दाब कितने पास्कल होता है", "1 atmospheric pressure equals how many pascals", "101325 पास्कल", "101325 pascals"]]};
      function erMaapanState() {
        if (!window.__erMaapan) window.__erMaapan = { tab: "ikai", quiz: null };
        return window.__erMaapan;
      }
      function erMaapanBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erMaapanBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erMaapanQuizMake(tab) {
        var list = ER_MAAPAN[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erMaapanQuizHtml() {
        var st = erMaapanState(), qz = st.quiz;
        if (!qz) {
          var best = erMaapanBest();
          return '<button type="button" data-maapan-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-maapan-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-maapan-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erMaapanHtml() {
        var st = erMaapanState();
        var tabs = ER_MAAPAN_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-maapan-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_MAAPAN[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-maapan-card" data-home-extra aria-label="' +
          erST("📏 मापन-यंत्र केंद्र", "Units & Instruments Centre") + '">' +
          "<h2>" + erST("📏 मापन-यंत्र केंद्र", "Units & Instruments Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में SI इकाइयाँ और मापन यंत्र सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "SI units and measuring instruments are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-maapan-quiz" style="margin-top:14px">' +
          erMaapanQuizHtml() + "</div></section>";
      }
      function erMaapanRefresh() {
        var card = document.getElementById("er-maapan-card");
        if (card) card.outerHTML = erMaapanHtml();
      }
      function erMaapanQuizStart() {
        var st = erMaapanState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erMaapanQuizMake(st.tab) };
        erMaapanRefresh();
      }
      function erMaapanQuizAnswer(val) {
        var st = erMaapanState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erMaapanBest()) {
            try {
              localStorage.setItem("erMaapanBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erMaapanQuizMake(st.tab);
        erMaapanRefresh();
      }
      function erMaapanQuizStop() {
        erMaapanState().quiz = null;
        erMaapanRefresh();
      }
      /* Manav-sharir kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         haddi, rakt, hriday, paachan aur
         tantrika tathya seedhe poochhe jate
         hain (research: kai sources; 206
         haddi, RBC 120 din) — 60 tathya 4
         samoohon mein + chhipaakar abhyaas
         (streak, best erSharirBest mein).
         Kisi site se copy nahi. English mode
         mein angrezi, Hindi leak nahi. */
      var ER_SHARIR_TABS = [["haddi", "हड्डी-मांसपेशी", "Bones & Muscles"], ["rakt", "रक्त-हृदय", "Blood & Heart"], ["pachan", "पाचन-श्वसन", "Digestion & Breathing"], ["tantra", "तंत्रिका-ग्रंथि", "Nerves & Glands"]];
      var ER_SHARIR = {"haddi": [["वयस्क मनुष्य में कुल हड्डियाँ कितनी होती हैं", "Bones in an adult human are", "206", "206"], ["नवजात शिशु में हड्डियाँ लगभग कितनी होती हैं", "Bones in a newborn are about", "300", "300"], ["शरीर की सबसे लंबी और मजबूत हड्डी कौन सी है", "Longest and strongest bone is", "फीमर (जाँघ की हड्डी)", "femur (thigh bone)"], ["शरीर की सबसे छोटी हड्डी कौन सी है", "Smallest bone in the body is", "स्टेपीज़ (मध्य कान)", "stapes (middle ear)"], ["खोपड़ी में कुल हड्डियाँ कितनी होती हैं", "Bones in the skull are", "22", "22"], ["पसलियों के जोड़े कितने होते हैं", "Pairs of ribs are", "12 जोड़े", "12 pairs"], ["एक हाथ में हड्डियाँ कितनी होती हैं", "Bones in one hand are", "27", "27"], ["एक पैर में हड्डियाँ कितनी होती हैं", "Bones in one foot are", "26", "26"], ["रीढ़ की हड्डी में कशेरुकाएँ कितनी होती हैं", "Vertebrae in the backbone are", "33", "33"], ["शरीर की सबसे बड़ी मांसपेशी कौन सी है", "Largest muscle in the body is", "ग्लूटियस मैक्सिमस (नितंब)", "gluteus maximus (buttock)"], ["वयस्क मनुष्य में दाँत कितने होते हैं", "Teeth in an adult are", "32", "32"], ["शरीर का सबसे कठोर पदार्थ कौन सा है", "Hardest substance in the body is", "दाँतों का इनेमल", "tooth enamel"], ["किसी अन्य हड्डी से न जुड़ी इकलौती हड्डी कौन सी है", "Only bone not joined to another bone is", "हायॉइड हड्डी", "hyoid bone"], ["घुटने की टोपी वाली हड्डी का नाम क्या है", "Kneecap bone is called", "पटेला", "patella"], ["हड्डियों को आपस में कौन जोड़ता है", "Bones are joined to each other by", "लिगामेंट", "ligaments"]], "rakt": [["वयस्क शरीर में रक्त लगभग कितना होता है", "Blood in an adult body is about", "5–6 लीटर", "5-6 litres"], ["रक्त का pH मान लगभग कितना होता है", "pH value of blood is about", "7.4", "7.4"], ["लाल रक्त कोशिका का जीवनकाल कितना होता है", "Life span of a red blood cell is", "120 दिन", "120 days"], ["लाल रक्त कोशिकाओं का कब्रिस्तान किसे कहते हैं", "Graveyard of red blood cells is", "प्लीहा (तिल्ली)", "spleen"], ["रक्त का लाल रंग किसके कारण होता है", "Red colour of blood is due to", "हीमोग्लोबिन", "haemoglobin"], ["सार्वभौमिक रक्तदाता समूह कौन सा है", "Universal donor blood group is", "O नेगेटिव", "O negative"], ["सार्वभौमिक रक्तग्राही समूह कौन सा है", "Universal recipient blood group is", "AB पॉज़िटिव", "AB positive"], ["मनुष्य के हृदय में कक्ष कितने होते हैं", "Chambers in the human heart are", "चार", "four"], ["हृदय का प्राकृतिक पेसमेकर कौन सा है", "Natural pacemaker of the heart is", "SA नोड", "SA node"], ["सामान्य रक्तचाप कितना होता है", "Normal blood pressure is", "120/80 mm Hg", "120/80 mm Hg"], ["विश्राम में हृदय गति लगभग कितनी होती है", "Resting heart rate is about", "72 धड़कन प्रति मिनट", "72 beats per minute"], ["रक्त का थक्का जमाने में कौन मदद करता है", "Blood clotting is helped by", "प्लेटलेट्स", "platelets"], ["संक्रमण से लड़ने वाली रक्त कोशिकाएँ कौन सी हैं", "Blood cells fighting infection are", "श्वेत रक्त कोशिकाएँ", "white blood cells"], ["रक्त का तरल भाग क्या कहलाता है", "Liquid part of blood is called", "प्लाज़्मा", "plasma"], ["रक्त समूहों की खोज किसने की थी", "Blood groups were discovered by", "कार्ल लैंडस्टीनर", "Karl Landsteiner"]], "pachan": [["शरीर की सबसे बड़ी ग्रंथि कौन सी है", "Largest gland in the body is", "यकृत (लीवर)", "liver"], ["पित्त रस किस अंग में बनता है", "Bile juice is made in", "यकृत में", "the liver"], ["पित्त रस कहाँ संचित रहता है", "Bile juice is stored in", "पित्ताशय में", "gall bladder"], ["इंसुलिन किस ग्रंथि से निकलता है", "Insulin is secreted by", "अग्नाशय (पैंक्रियास)", "pancreas"], ["आमाशय में प्रोटीन पचाने वाला एंज़ाइम कौन सा है", "Enzyme digesting protein in stomach is", "पेप्सिन", "pepsin"], ["आमाशय में कौन सा अम्ल बनता है", "Acid made in the stomach is", "हाइड्रोक्लोरिक अम्ल", "hydrochloric acid"], ["पचे भोजन का अवशोषण मुख्यतः कहाँ होता है", "Digested food is absorbed mainly in", "छोटी आंत में", "small intestine"], ["पानी का अवशोषण मुख्यतः कहाँ होता है", "Water is absorbed mainly in", "बड़ी आंत में", "large intestine"], ["छोटी आंत की लंबाई लगभग कितनी होती है", "Length of small intestine is about", "6 मीटर", "6 metres"], ["लार में स्टार्च पचाने वाला एंज़ाइम कौन सा है", "Enzyme in saliva digesting starch is", "टायलिन (एमाइलेज़)", "ptyalin (amylase)"], ["सामान्य श्वसन दर प्रति मिनट लगभग कितनी होती है", "Normal breathing rate per minute is about", "12–16 बार", "12-16 times"], ["फेफड़ों में गैसों का आदान-प्रदान कहाँ होता है", "Gas exchange in lungs occurs in", "कूपिकाओं (एल्वियोली) में", "alveoli"], ["श्वसन की मुख्य मांसपेशी कौन सी है", "Main muscle of breathing is", "डायाफ्राम", "diaphragm"], ["दाएँ फेफड़े में पालियाँ (लोब) कितनी होती हैं", "Lobes in the right lung are", "तीन", "three"], ["बाएँ फेफड़े में पालियाँ (लोब) कितनी होती हैं", "Lobes in the left lung are", "दो", "two"]], "tantra": [["वयस्क मस्तिष्क का भार लगभग कितना होता है", "Weight of adult brain is about", "1.4 किलोग्राम", "1.4 kilograms"], ["मस्तिष्क का सबसे बड़ा भाग कौन सा है", "Largest part of the brain is", "प्रमस्तिष्क (सेरेब्रम)", "cerebrum"], ["शरीर का संतुलन मस्तिष्क का कौन सा भाग रखता है", "Body balance is maintained by", "अनुमस्तिष्क (सेरेबेलम)", "cerebellum"], ["हृदय गति और श्वसन का नियंत्रण कौन करता है", "Heartbeat and breathing are controlled by", "मेडुला ऑब्लांगेटा", "medulla oblongata"], ["कपाल तंत्रिकाओं के जोड़े कितने होते हैं", "Pairs of cranial nerves are", "12 जोड़े", "12 pairs"], ["मेरु तंत्रिकाओं के जोड़े कितने होते हैं", "Pairs of spinal nerves are", "31 जोड़े", "31 pairs"], ["मास्टर ग्रंथि किसे कहते हैं", "Master gland is called", "पीयूष ग्रंथि (पिट्यूटरी)", "pituitary gland"], ["थायरॉक्सिन हार्मोन किस ग्रंथि से निकलता है", "Thyroxine hormone is secreted by", "थायरॉइड ग्रंथि", "thyroid gland"], ["आपातकालीन हार्मोन एड्रेनालिन कहाँ से निकलता है", "Emergency hormone adrenaline comes from", "अधिवृक्क ग्रंथि", "adrenal gland"], ["आँख में प्रतिबिंब कहाँ बनता है", "Image in the eye is formed on", "रेटिना पर", "retina"], ["आँख का रंग किस भाग से तय होता है", "Eye colour is decided by", "आइरिस", "iris"], ["कान में सुनने से जुड़ा सर्पिल भाग कौन सा है", "Spiral hearing part of the ear is", "कॉक्लिया", "cochlea"], ["स्वाद कलिकाएँ कहाँ पाई जाती हैं", "Taste buds are found on", "जीभ पर", "tongue"], ["शरीर की सबसे लंबी कोशिका कौन सी है", "Longest cell in the body is", "तंत्रिका कोशिका (न्यूरॉन)", "nerve cell (neuron)"], ["शरीर के ताप का नियंत्रण मस्तिष्क का कौन सा भाग करता है", "Body temperature is controlled by", "हाइपोथैलेमस", "hypothalamus"]]};
      function erSharirState() {
        if (!window.__erSharir) window.__erSharir = { tab: "haddi", quiz: null };
        return window.__erSharir;
      }
      function erSharirBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erSharirBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erSharirQuizMake(tab) {
        var list = ER_SHARIR[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erSharirQuizHtml() {
        var st = erSharirState(), qz = st.quiz;
        if (!qz) {
          var best = erSharirBest();
          return '<button type="button" data-sharir-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-sharir-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-sharir-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erSharirHtml() {
        var st = erSharirState();
        var tabs = ER_SHARIR_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-sharir-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_SHARIR[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-sharir-card" data-home-extra aria-label="' +
          erST("🫀 मानव शरीर केंद्र", "Human Body Centre") + '">' +
          "<h2>" + erST("🫀 मानव शरीर केंद्र", "Human Body Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में हड्डी, रक्त, हृदय और ग्रंथियों के तथ्य सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Bones, blood, heart and gland facts are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-sharir-quiz" style="margin-top:14px">' +
          erSharirQuizHtml() + "</div></section>";
      }
      function erSharirRefresh() {
        var card = document.getElementById("er-sharir-card");
        if (card) card.outerHTML = erSharirHtml();
      }
      function erSharirQuizStart() {
        var st = erSharirState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erSharirQuizMake(st.tab) };
        erSharirRefresh();
      }
      function erSharirQuizAnswer(val) {
        var st = erSharirState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erSharirBest()) {
            try {
              localStorage.setItem("erSharirBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erSharirQuizMake(st.tab);
        erSharirRefresh();
      }
      function erSharirQuizStop() {
        erSharirState().quiz = null;
        erSharirRefresh();
      }
      /* Vitamin-rog kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         vitamin-kami rog, rasayanik naam,
         poshak tatva aur rog-rogjanak tathya
         seedhe poochhe jate hain (research:
         kai sources; A-ratoundhi, C-scurvy,
         D-rickets) — 60 tathya 4 samoohon
         mein + chhipaakar abhyaas (streak,
         best erVitBest mein). Kisi site se
         copy nahi. English mode mein angrezi,
         Hindi leak nahi. */
      var ER_VIT_TABS = [["kami", "विटामिन-कमी रोग", "Vitamin Deficiency"], ["srot", "विटामिन-नाम व स्रोत", "Names & Sources"], ["poshak", "पोषक तत्व-खनिज", "Nutrients & Minerals"], ["rogjanak", "रोग-रोगजनक", "Diseases & Pathogens"]];
      var ER_VIT = {"kami": [["विटामिन A की कमी से कौन सा रोग होता है", "Vitamin A deficiency causes", "रतौंधी (रात में कम दिखना)", "night blindness"], ["विटामिन B1 की कमी से कौन सा रोग होता है", "Vitamin B1 deficiency causes", "बेरी-बेरी", "beriberi"], ["विटामिन B2 की कमी से क्या होता है", "Vitamin B2 deficiency causes", "मुँह के कोनों में दरार (कीलोसिस)", "cracks at mouth corners (cheilosis)"], ["विटामिन B3 की कमी से कौन सा रोग होता है", "Vitamin B3 deficiency causes", "पेलाग्रा", "pellagra"], ["विटामिन B6 की कमी से क्या होता है", "Vitamin B6 deficiency causes", "अरक्तता व ऐंठन", "anaemia and convulsions"], ["विटामिन B12 की कमी से कौन सा रोग होता है", "Vitamin B12 deficiency causes", "घातक अरक्तता (परनीशियस एनीमिया)", "pernicious anaemia"], ["विटामिन C की कमी से कौन सा रोग होता है", "Vitamin C deficiency causes", "स्कर्वी (मसूड़ों से खून)", "scurvy (bleeding gums)"], ["बच्चों में विटामिन D की कमी से कौन सा रोग होता है", "Vitamin D deficiency in children causes", "रिकेट्स (हड्डियाँ टेढ़ी)", "rickets (bowed bones)"], ["बड़ों में विटामिन D की कमी से क्या होता है", "Vitamin D deficiency in adults causes", "ऑस्टियोमलेशिया (हड्डियाँ नरम)", "osteomalacia (soft bones)"], ["विटामिन E की कमी से क्या होता है", "Vitamin E deficiency causes", "लाल रक्त कणिकाएँ जल्दी टूटना", "fragility of red blood cells"], ["विटामिन K की कमी से क्या होता है", "Vitamin K deficiency causes", "रक्त का थक्का देर से बनना", "delayed blood clotting"], ["लौह (आयरन) की कमी से कौन सा रोग होता है", "Iron deficiency causes", "एनीमिया (खून की कमी)", "anaemia (low haemoglobin)"], ["आयोडीन की कमी से कौन सा रोग होता है", "Iodine deficiency causes", "घेंघा (गॉइटर)", "goitre"], ["प्रोटीन की भारी कमी से बच्चों में कौन सा रोग होता है", "Severe protein deficiency in children causes", "क्वाशियोरकोर", "kwashiorkor"], ["प्रोटीन व ऊर्जा दोनों की कमी से कौन सा रोग होता है", "Protein and energy deficiency together cause", "मरास्मस (सूखा रोग)", "marasmus"]], "srot": [["विटामिन A का रासायनिक नाम क्या है", "Chemical name of vitamin A is", "रेटिनॉल", "retinol"], ["विटामिन B1 का रासायनिक नाम क्या है", "Chemical name of vitamin B1 is", "थायमिन", "thiamine"], ["विटामिन B2 का रासायनिक नाम क्या है", "Chemical name of vitamin B2 is", "राइबोफ्लेविन", "riboflavin"], ["विटामिन B3 का रासायनिक नाम क्या है", "Chemical name of vitamin B3 is", "नियासिन", "niacin"], ["विटामिन B6 का रासायनिक नाम क्या है", "Chemical name of vitamin B6 is", "पाइरिडॉक्सिन", "pyridoxine"], ["विटामिन B12 का रासायनिक नाम क्या है", "Chemical name of vitamin B12 is", "कोबालामिन", "cobalamin"], ["विटामिन C का रासायनिक नाम क्या है", "Chemical name of vitamin C is", "एस्कॉर्बिक अम्ल", "ascorbic acid"], ["विटामिन D का रासायनिक नाम क्या है", "Chemical name of vitamin D is", "कैल्सिफेरॉल", "calciferol"], ["विटामिन E का रासायनिक नाम क्या है", "Chemical name of vitamin E is", "टोकोफेरॉल", "tocopherol"], ["विटामिन K का रासायनिक नाम क्या है", "Chemical name of vitamin K is", "फिलोक्विनोन", "phylloquinone"], ["वसा में घुलनशील विटामिन कौन से हैं", "Fat-soluble vitamins are", "A, D, E और K", "A, D, E and K"], ["जल में घुलनशील विटामिन कौन से हैं", "Water-soluble vitamins are", "B-समूह और C", "B-group and C"], ["कौन सा विटामिन सूर्य के प्रकाश से त्वचा में बनता है", "Vitamin made in skin by sunlight is", "विटामिन D", "vitamin D"], ["विटामिन C के मुख्य स्रोत कौन से हैं", "Main sources of vitamin C are", "आँवला, नींबू, संतरा, अमरूद", "amla, lemon, orange, guava"], ["विटामिन A के मुख्य स्रोत कौन से हैं", "Main sources of vitamin A are", "गाजर, पपीता, पालक, दूध", "carrot, papaya, spinach, milk"]], "poshak": [["शरीर को ऊर्जा देने वाला मुख्य पोषक तत्व कौन सा है", "Main energy-giving nutrient is", "कार्बोहाइड्रेट", "carbohydrate"], ["शरीर की वृद्धि व मरम्मत के लिए मुख्य पोषक तत्व कौन सा है", "Main nutrient for growth and repair is", "प्रोटीन", "protein"], ["प्रति ग्राम सबसे अधिक ऊर्जा किससे मिलती है", "Most energy per gram comes from", "वसा (9 किलोकैलोरी/ग्राम)", "fat (9 kcal/gram)"], ["कार्बोहाइड्रेट से प्रति ग्राम कितनी ऊर्जा मिलती है", "Energy from carbohydrate per gram is", "4 किलोकैलोरी", "4 kcal"], ["प्रोटीन किन इकाइयों से बनता है", "Proteins are made of which units", "अमीनो अम्ल", "amino acids"], ["मानव शरीर में जल का भाग लगभग कितना है", "Water share in the human body is about", "60–70%", "60-70%"], ["हीमोग्लोबिन बनाने के लिए कौन सा खनिज चाहिए", "Mineral needed to make haemoglobin is", "लौह (आयरन)", "iron"], ["हड्डियों व दाँतों के लिए मुख्य खनिज कौन सा है", "Main mineral for bones and teeth is", "कैल्शियम", "calcium"], ["थायरॉक्सिन हार्मोन के लिए कौन सा खनिज चाहिए", "Mineral needed for thyroxine hormone is", "आयोडीन", "iodine"], ["तंत्रिका आवेग व द्रव संतुलन में मुख्य खनिज कौन से हैं", "Main minerals for nerve impulses and fluid balance are", "सोडियम व पोटैशियम", "sodium and potassium"], ["पौधों के क्लोरोफिल में कौन सा खनिज होता है", "Mineral present in plant chlorophyll is", "मैग्नीशियम", "magnesium"], ["कुल विटामिन कितने माने जाते हैं", "Total recognised vitamins are", "13", "13"], ["पाचन में मदद करने वाला अपचनीय भाग क्या कहलाता है", "Indigestible part aiding digestion is called", "रेशा (फाइबर)", "fibre"], ["सभी पोषक तत्व उचित मात्रा में देने वाला भोजन क्या कहलाता है", "Food giving all nutrients in right amount is called", "संतुलित आहार", "balanced diet"], ["ऊर्जा की इकाई क्या है", "Unit of energy in food is", "किलोकैलोरी", "kilocalorie"]], "rogjanak": [["क्षय रोग (टीबी) किस जीवाणु से होता है", "Tuberculosis is caused by which bacterium", "माइकोबैक्टीरियम ट्यूबरकुलोसिस", "Mycobacterium tuberculosis"], ["हैजा किस जीवाणु से होता है", "Cholera is caused by which bacterium", "विब्रियो कॉलेरी", "Vibrio cholerae"], ["टाइफॉइड किस जीवाणु से होता है", "Typhoid is caused by which bacterium", "साल्मोनेला टाइफी", "Salmonella typhi"], ["टिटनेस किस जीवाणु से होता है", "Tetanus is caused by which bacterium", "क्लॉस्ट्रिडियम टेटनी", "Clostridium tetani"], ["प्लेग किस जीवाणु से होता है", "Plague is caused by which bacterium", "यर्सिनिया पेस्टिस", "Yersinia pestis"], ["कुष्ठ रोग किस जीवाणु से होता है", "Leprosy is caused by which bacterium", "माइकोबैक्टीरियम लेप्री", "Mycobacterium leprae"], ["मलेरिया किस परजीवी से होता है", "Malaria is caused by which parasite", "प्लास्मोडियम", "Plasmodium"], ["मलेरिया किस मच्छर से फैलता है", "Malaria spreads through which mosquito", "मादा एनाफिलीज़ मच्छर", "female Anopheles mosquito"], ["डेंगू किस मच्छर से फैलता है", "Dengue spreads through which mosquito", "एडीज़ मच्छर", "Aedes mosquito"], ["पोलियो किससे होता है", "Polio is caused by", "पोलियो विषाणु", "poliovirus"], ["रेबीज़ मुख्यतः किससे फैलता है", "Rabies mainly spreads through", "पागल कुत्ते के काटने से", "bite of a rabid dog"], ["एड्स किस विषाणु से होता है", "AIDS is caused by which virus", "HIV", "HIV"], ["दाद (रिंगवर्म) किससे होता है", "Ringworm is caused by", "कवक (फंगस)", "fungus"], ["कालाजार किस परजीवी से होता है", "Kala-azar is caused by which parasite", "लीशमैनिया", "Leishmania"], ["अमीबिक पेचिश किस परजीवी से होती है", "Amoebic dysentery is caused by which parasite", "एंटअमीबा हिस्टोलिटिका", "Entamoeba histolytica"]]};
      function erVitState() {
        if (!window.__erVit) window.__erVit = { tab: "kami", quiz: null };
        return window.__erVit;
      }
      function erVitBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erVitBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erVitQuizMake(tab) {
        var list = ER_VIT[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erVitQuizHtml() {
        var st = erVitState(), qz = st.quiz;
        if (!qz) {
          var best = erVitBest();
          return '<button type="button" data-vit-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-vit-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-vit-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erVitHtml() {
        var st = erVitState();
        var tabs = ER_VIT_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-vit-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_VIT[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-vit-card" data-home-extra aria-label="' +
          erST("🍋 विटामिन-रोग केंद्र", "Vitamin & Disease Centre") + '">' +
          "<h2>" + erST("🍋 विटामिन-रोग केंद्र", "Vitamin & Disease Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में विटामिन-कमी रोग, पोषक तत्व और रोगजनक सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Vitamin deficiency diseases, nutrients and pathogens are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-vit-quiz" style="margin-top:14px">' +
          erVitQuizHtml() + "</div></section>";
      }
      function erVitRefresh() {
        var card = document.getElementById("er-vit-card");
        if (card) card.outerHTML = erVitHtml();
      }
      function erVitQuizStart() {
        var st = erVitState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erVitQuizMake(st.tab) };
        erVitRefresh();
      }
      function erVitQuizAnswer(val) {
        var st = erVitState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erVitBest()) {
            try {
              localStorage.setItem("erVitBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erVitQuizMake(st.tab);
        erVitRefresh();
      }
      function erVitQuizStop() {
        erVitState().quiz = null;
        erVitRefresh();
      }
      /* Padap-jeevan kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         prakash sanshleshan, jaylam-phloem,
         paadap hormone aur prajanan tathya
         seedhe poochhe jate hain (research:
         kai sources; auxin-lambai, ethylene-
         fal pakna, ABA-prasupti) — 60 tathya
         4 samoohon mein + chhipaakar abhyaas
         (streak, best erPadapBest mein). Kisi
         site se copy nahi. English mode mein
         angrezi, Hindi leak nahi. */
      var ER_PADAP_TABS = [["sanshleshan", "प्रकाश संश्लेषण", "Photosynthesis"], ["ang", "अंग व ऊतक", "Parts & Tissues"], ["hormone", "पादप हार्मोन", "Plant Hormones"], ["prajanan", "प्रजनन व वृद्धि", "Reproduction & Growth"]];
      var ER_PADAP = {"sanshleshan": [["पौधे अपना भोजन किस प्रक्रिया से बनाते हैं", "Plants make their food by", "प्रकाश संश्लेषण", "photosynthesis"], ["प्रकाश संश्लेषण मुख्यतः पौधे के किस अंग में होता है", "Photosynthesis mainly occurs in", "पत्ती", "leaf"], ["पत्ती का हरा वर्णक कौन सा है", "Green pigment of the leaf is", "क्लोरोफिल", "chlorophyll"], ["क्लोरोफिल में कौन सा खनिज होता है", "Mineral present in chlorophyll is", "मैग्नीशियम", "magnesium"], ["प्रकाश संश्लेषण में पौधा कौन सी गैस लेता है", "Gas taken in during photosynthesis is", "कार्बन डाइऑक्साइड", "carbon dioxide"], ["प्रकाश संश्लेषण में कौन सी गैस निकलती है", "Gas released during photosynthesis is", "ऑक्सीजन", "oxygen"], ["प्रकाश संश्लेषण का मुख्य उत्पाद क्या है", "Main product of photosynthesis is", "ग्लूकोज़", "glucose"], ["प्रकाश संश्लेषण के लिए ऊर्जा का स्रोत क्या है", "Energy source for photosynthesis is", "सूर्य का प्रकाश", "sunlight"], ["पत्ती में गैसों के आदान-प्रदान के छिद्र क्या कहलाते हैं", "Pores for gas exchange in a leaf are", "रंध्र (स्टोमेटा)", "stomata"], ["रंध्र को खोलने-बंद करने वाली कोशिकाएँ कौन सी हैं", "Cells that open and close stomata are", "रक्षक कोशिकाएँ", "guard cells"], ["पत्ती से जलवाष्प निकलना क्या कहलाता है", "Loss of water vapour from leaves is", "वाष्पोत्सर्जन", "transpiration"], ["प्रकाश संश्लेषण कोशिका के किस अंगक में होता है", "Photosynthesis occurs in which organelle", "हरितलवक (क्लोरोप्लास्ट)", "chloroplast"], ["अधिकांश पौधों में प्रकाश संश्लेषण सबसे तेज़ किस प्रकाश में होता है", "Photosynthesis is fastest in which light for most plants", "लाल व नीला प्रकाश", "red and blue light"], ["रात में पौधे मुख्यतः कौन सी प्रक्रिया करते हैं", "At night plants mainly carry out", "श्वसन", "respiration"], ["कैक्टस जैसे मरुस्थलीय पौधों में प्रकाश संश्लेषण किस अंग से होता है", "In desert plants like cactus, photosynthesis occurs in", "हरे तने से", "green stem"]], "ang": [["जड़ से पत्तियों तक जल व खनिज कौन ले जाता है", "Water and minerals rise from roots through", "जाइलम", "xylem"], ["पत्तियों से बना भोजन पौधे में कौन पहुँचाता है", "Prepared food is carried through", "फ्लोएम", "phloem"], ["पौधे की लंबाई में वृद्धि किस ऊतक से होती है", "Growth in length of a plant is due to", "शीर्षस्थ विभज्योतक", "apical meristem"], ["तने की मोटाई बढ़ाने वाला ऊतक कौन सा है", "Tissue that increases stem thickness is", "कैम्बियम (पार्श्व विभज्योतक)", "cambium (lateral meristem)"], ["पौधे को सहारा व लचीलापन देने वाला ऊतक कौन सा है", "Tissue giving support and flexibility is", "कॉलेनकाइमा (स्थूलकोण ऊतक)", "collenchyma"], ["पौधे को कठोरता देने वाला मृत ऊतक कौन सा है", "Dead tissue giving hardness to plants is", "स्क्लेरेनकाइमा (दृढ़ ऊतक)", "sclerenchyma"], ["मूसला जड़ का उदाहरण कौन सा है", "Example of a tap root is", "गाजर", "carrot"], ["रेशेदार (झकड़ा) जड़ का उदाहरण कौन सा है", "Example of fibrous roots is", "गेहूँ", "wheat"], ["भोजन संग्रह करने वाला भूमिगत तना कौन सा है", "Underground stem storing food is", "आलू (कंद)", "potato (tuber)"], ["प्याज़ में भोजन किस भाग में संग्रहित होता है", "In onion, food is stored in", "मांसल पत्तियों में", "fleshy leaves"], ["मटर में प्रतान (टेंड्रिल) किसका रूपांतरण है", "Tendril in pea is a modification of", "पत्ती का", "leaf"], ["कैक्टस के काँटे किसका रूपांतरण हैं", "Spines of cactus are modified", "पत्तियाँ", "leaves"], ["घटपर्णी (पिचर प्लांट) कीट क्यों पकड़ता है", "Pitcher plant traps insects mainly for", "नाइट्रोजन की कमी पूरी करने हेतु", "nitrogen"], ["अमरबेल किस प्रकार का पौधा है", "Cuscuta (amarbel) is which type of plant", "परजीवी पौधा", "parasitic plant"], ["जड़ के सिरे की रक्षा करने वाली संरचना क्या है", "Structure protecting the root tip is", "मूल गोप (रूट कैप)", "root cap"]], "hormone": [["कोशिका लंबाई व प्रकाश की ओर झुकाव से जुड़ा हार्मोन कौन सा है", "Hormone for cell elongation and bending to light is", "ऑक्सिन", "auxin"], ["प्राकृतिक ऑक्सिन का प्रमुख उदाहरण कौन सा है", "Main natural auxin is", "इंडोल एसिटिक अम्ल (IAA)", "indole acetic acid (IAA)"], ["तने की लंबाई व बीज अंकुरण बढ़ाने वाला हार्मोन कौन सा है", "Hormone promoting stem elongation and seed germination is", "जिबरेलिन", "gibberellin"], ["कोशिका विभाजन को बढ़ावा देने वाला हार्मोन कौन सा है", "Hormone promoting cell division is", "साइटोकाइनिन", "cytokinin"], ["फल पकाने वाला गैसीय हार्मोन कौन सा है", "Gaseous hormone that ripens fruit is", "एथिलीन", "ethylene"], ["बीज प्रसुप्ति व रंध्र बंद करने वाला हार्मोन कौन सा है", "Hormone for seed dormancy and stomatal closure is", "एब्सिसिक अम्ल (ABA)", "abscisic acid (ABA)"], ["शीर्षस्थ प्रभाविता (ऊपरी कली का दबदबा) किस हार्मोन से होती है", "Apical dominance is caused by", "ऑक्सिन (शीर्ष कली से)", "auxin from the apical bud"], ["पत्तियों का पीला पड़ना (जीर्णता) देर से करने वाला हार्मोन कौन सा है", "Hormone delaying leaf yellowing (senescence) is", "साइटोकाइनिन (जीर्णता रोकने वाला)", "cytokinin (delays senescence)"], ["कलम में जड़ निकलवाने के लिए कौन सा हार्मोन उपयोगी है", "Hormone used to root stem cuttings is", "ऑक्सिन (जड़-प्रेरक)", "auxin (rooting hormone)"], ["खरपतवारनाशी के रूप में उपयोग होने वाला कृत्रिम ऑक्सिन कौन सा है", "Synthetic auxin used as a weedicide is", "2,4-D", "2,4-D"], ["बौने पौधों की लंबाई बढ़ाने में सहायक हार्मोन कौन सा है", "Hormone that can elongate dwarf plants is", "जिबरेलिन (GA3)", "gibberellin (GA3)"], ["तनाव हार्मोन किसे कहा जाता है", "Which is called the stress hormone in plants", "एब्सिसिक अम्ल", "abscisic acid"], ["नारियल के दूध में पाया जाने वाला प्राकृतिक साइटोकाइनिन कौन सा है", "Natural cytokinin in coconut milk is", "ज़ियाटिन", "zeatin"], ["बिना बीज वाले फल (अनिषेकफलन) किससे प्रेरित होते हैं", "Seedless fruits (parthenocarpy) can be induced by", "ऑक्सिन व जिबरेलिन से", "auxin and gibberellin"], ["पत्ती व फल का गिरना (विलगन) मुख्यतः किस हार्मोन से बढ़ता है", "Leaf and fruit fall (abscission) is mainly promoted by", "एथिलीन से", "ethylene (abscission)"]], "prajanan": [["फूल का नर जनन अंग कौन सा है", "Male reproductive part of a flower is", "पुंकेसर", "stamen"], ["फूल का मादा जनन अंग कौन सा है", "Female reproductive part of a flower is", "स्त्रीकेसर (अंडप)", "carpel (pistil)"], ["परागकण कहाँ बनते हैं", "Pollen grains are formed in", "परागकोश में", "anther"], ["बीजांड निषेचन के बाद किसमें बदलता है", "After fertilisation, the ovule becomes", "बीज", "seed"], ["अंडाशय निषेचन के बाद किसमें बदलता है", "After fertilisation, the ovary becomes", "फल", "fruit"], ["परागकण का वर्तिकाग्र तक पहुँचना क्या कहलाता है", "Transfer of pollen to the stigma is", "परागण", "pollination"], ["एक ही फूल में परागण क्या कहलाता है", "Pollination within the same flower is", "स्वपरागण", "self-pollination"], ["मक्का में परागण मुख्यतः किससे होता है", "Pollination in maize is mainly by", "वायु से", "wind"], ["आम व सरसों में परागण मुख्यतः किससे होता है", "Pollination in mango and mustard is mainly by", "कीटों से", "insects"], ["एकबीजपत्री पौधे का उदाहरण कौन सा है", "Example of a monocot plant is", "मक्का", "maize"], ["द्विबीजपत्री पौधे का उदाहरण कौन सा है", "Example of a dicot plant is", "चना", "chickpea"], ["वानस्पतिक प्रजनन का उदाहरण कौन सा है", "Example of vegetative propagation is", "गन्ने की कलम", "sugarcane cutting"], ["ब्रायोफिलम (पत्थरचट्टा) में नई पौध कहाँ से निकलती है", "In Bryophyllum, new plants grow from", "पत्ती के किनारों से", "leaf margins"], ["बीज अंकुरण के लिए आवश्यक शर्तें कौन सी हैं", "Conditions needed for seed germination are", "जल, वायु व उचित ताप", "water, air and suitable temperature"], ["प्रकाश की ओर तने का झुकना क्या कहलाता है", "Bending of a shoot towards light is", "प्रकाशानुवर्तन", "phototropism"]]};
      function erPadapState() {
        if (!window.__erPadap) window.__erPadap = { tab: "sanshleshan", quiz: null };
        return window.__erPadap;
      }
      function erPadapBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erPadapBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erPadapQuizMake(tab) {
        var list = ER_PADAP[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erPadapQuizHtml() {
        var st = erPadapState(), qz = st.quiz;
        if (!qz) {
          var best = erPadapBest();
          return '<button type="button" data-padap-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-padap-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-padap-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erPadapHtml() {
        var st = erPadapState();
        var tabs = ER_PADAP_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-padap-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_PADAP[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-padap-card" data-home-extra aria-label="' +
          erST("🌱 पादप-जीवन केंद्र", "Plant Life Centre") + '">' +
          "<h2>" + erST("🌱 पादप-जीवन केंद्र", "Plant Life Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में प्रकाश संश्लेषण, पादप हार्मोन और प्रजनन सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Photosynthesis, plant hormones and reproduction are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-padap-quiz" style="margin-top:14px">' +
          erPadapQuizHtml() + "</div></section>";
      }
      function erPadapRefresh() {
        var card = document.getElementById("er-padap-card");
        if (card) card.outerHTML = erPadapHtml();
      }
      function erPadapQuizStart() {
        var st = erPadapState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erPadapQuizMake(st.tab) };
        erPadapRefresh();
      }
      function erPadapQuizAnswer(val) {
        var st = erPadapState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erPadapBest()) {
            try {
              localStorage.setItem("erPadapBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erPadapQuizMake(st.tab);
        erPadapRefresh();
      }
      function erPadapQuizStop() {
        erPadapState().quiz = null;
        erPadapRefresh();
      }
      /* Jantu-jagat kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         jantu sangh, kasheruki varg, rashtriya
         jantu-pakshi aur anukoolan tathya
         seedhe poochhe jate hain (research:
         kai sources; arthropoda sabse bada
         sangh, platypus anda deta hai) — 60
         tathya 4 samoohon mein + chhipaakar
         abhyaas (streak, best erJantuBest
         mein). Kisi site se copy nahi.
         English mode mein angrezi, Hindi
         leak nahi. */
      var ER_JANTU_TABS = [["sangh", "संघ व उदाहरण", "Phyla & Examples"], ["kasheruki", "कशेरुकी वर्ग", "Vertebrate Classes"], ["vishesh", "विशेष तथ्य", "Special Facts"], ["jeevan", "जीवन व अनुकूलन", "Life & Adaptation"]];
      var ER_JANTU = {"sangh": [["स्पंज किस संघ का जंतु है", "Sponge belongs to which phylum", "पोरीफेरा", "Porifera"], ["जेलीफ़िश व हाइड्रा किस संघ में आते हैं", "Jellyfish and Hydra belong to", "सीलेंट्रेटा (निडेरिया)", "Cnidaria (Coelenterata)"], ["फ़ीताकृमि (टेपवर्म) किस संघ का है", "Tapeworm belongs to which phylum", "प्लैटीहेल्मिंथीज़ (चपटे कृमि)", "Platyhelminthes (flatworms)"], ["ऐस्कैरिस (गोलकृमि) किस संघ का है", "Ascaris (roundworm) belongs to", "ऐस्केहेल्मिंथीज़ (निमैटोडा)", "Aschelminthes (Nematoda)"], ["केंचुआ किस संघ का जंतु है", "Earthworm belongs to which phylum", "ऐनेलिडा", "Annelida"], ["झींगा, केकड़ा व तिलचट्टा किस संघ में हैं", "Prawn, crab and cockroach belong to", "आर्थ्रोपोडा", "Arthropoda"], ["घोंघा व ऑक्टोपस किस संघ के हैं", "Snail and octopus belong to", "मोलस्का", "Mollusca"], ["तारामछली (स्टारफ़िश) किस संघ की है", "Starfish belongs to which phylum", "एकाइनोडर्मेटा", "Echinodermata"], ["सबसे बड़ा जंतु संघ कौन सा है", "Largest animal phylum is", "आर्थ्रोपोडा (सबसे बड़ा संघ)", "Arthropoda (largest phylum)"], ["कशेरुकी जंतु किस संघ में आते हैं", "Vertebrates belong to which phylum", "कॉर्डेटा", "Chordata"], ["जोंक (लीच) किस संघ की है", "Leech belongs to which phylum", "ऐनेलिडा (जोंक)", "Annelida (leech)"], ["मकड़ी के कितने पैर होते हैं", "How many legs does a spider have", "आठ पैर", "eight legs"], ["कीटों के कितने पैर होते हैं", "How many legs do insects have", "छह पैर", "six legs"], ["केंचुए में श्वसन किससे होता है", "Earthworm breathes through its", "त्वचा से", "skin"], ["मोती किस जंतु से प्राप्त होता है", "Pearl is obtained from which animal", "सीप (ऑयस्टर) से", "oyster"]], "kasheruki": [["मछलियाँ किस वर्ग में आती हैं", "Fishes belong to which class", "मत्स्य वर्ग (पिसीज़)", "Pisces"], ["मेंढक किस वर्ग का जंतु है", "Frog belongs to which class", "उभयचर (एम्फ़िबिया)", "Amphibia"], ["साँप व छिपकली किस वर्ग में हैं", "Snake and lizard belong to", "सरीसृप (रेप्टीलिया)", "Reptilia"], ["पक्षी किस वर्ग में आते हैं", "Birds belong to which class", "एवीज़ (पक्षी वर्ग)", "Aves"], ["मनुष्य किस वर्ग का है", "Humans belong to which class", "स्तनधारी (मैमेलिया)", "Mammalia"], ["मछली में श्वसन किससे होता है", "Fish breathe through", "गलफड़ों (गिल) से", "gills"], ["मेंढक के हृदय में कितने कक्ष होते हैं", "How many chambers does a frog heart have", "तीन कक्ष", "three chambers"], ["पक्षियों व स्तनधारियों के हृदय में कितने कक्ष होते हैं", "Bird and mammal hearts have how many chambers", "चार कक्ष", "four chambers"], ["अंडे देने वाला स्तनधारी कौन सा है", "Which mammal lays eggs", "प्लैटीपस", "platypus"], ["चमगादड़ किस वर्ग का जंतु है", "Bat belongs to which class", "स्तनधारी (चमगादड़)", "mammal (bat)"], ["व्हेल किस वर्ग की है", "Whale belongs to which class", "स्तनधारी (व्हेल)", "mammal (whale)"], ["समुद्री घोड़ा (सी हॉर्स) किस वर्ग का है", "Sea horse belongs to which class", "मछली वर्ग", "fish class"], ["मगरमच्छ के हृदय में कितने कक्ष होते हैं", "How many chambers does a crocodile heart have", "चार कक्ष (मगरमच्छ)", "four chambers (crocodile)"], ["गर्म रक्त वाले (समतापी) जंतु कौन से वर्ग हैं", "Warm-blooded classes are", "पक्षी व स्तनधारी", "birds and mammals"], ["मेंढक का लार्वा क्या कहलाता है", "Larva of a frog is called", "टैडपोल", "tadpole"]], "vishesh": [["विश्व का सबसे बड़ा स्थलीय जंतु कौन सा है", "Largest land animal in the world is", "अफ़्रीकी हाथी", "African elephant"], ["विश्व का सबसे बड़ा जंतु कौन सा है", "Largest animal in the world is", "नीली व्हेल", "blue whale"], ["सबसे तेज़ दौड़ने वाला स्थलीय जंतु कौन सा है", "Fastest land animal is", "चीता", "cheetah"], ["सबसे बड़ा पक्षी कौन सा है", "Largest bird is", "शुतुरमुर्ग", "ostrich"], ["सबसे छोटा पक्षी कौन सा है", "Smallest bird is", "हमिंगबर्ड", "hummingbird"], ["भारत का राष्ट्रीय जंतु कौन सा है", "National animal of India is", "बंगाल टाइगर", "Bengal tiger"], ["भारत का राष्ट्रीय पक्षी कौन सा है", "National bird of India is", "भारतीय मोर", "Indian peacock"], ["भारत का राष्ट्रीय जलीय जंतु कौन सा है", "National aquatic animal of India is", "गंगा डॉल्फ़िन", "Ganga dolphin"], ["जिराफ़ की गर्दन में कितनी कशेरुकाएँ होती हैं", "How many neck vertebrae does a giraffe have", "सात कशेरुकाएँ", "seven vertebrae"], ["ऑक्टोपस के कितने हृदय होते हैं", "How many hearts does an octopus have", "तीन हृदय", "three hearts"], ["केंचुए को किसान का मित्र क्यों कहते हैं", "Earthworm is called farmer's friend because it", "मिट्टी को उपजाऊ बनाता है", "makes soil fertile"], ["रेशम किस कीट से मिलता है", "Silk is obtained from which insect", "रेशम कीट से", "silkworm"], ["शहद बनाने वाली मक्खी क्या कहलाती है", "Honey-making insect is called", "मधुमक्खी", "honey bee"], ["लाख (लैक) किस कीट से मिलती है", "Lac is obtained from which insect", "लाख कीट से", "lac insect"], ["विद्युत किरण (इलेक्ट्रिक रे) क्या उत्पन्न करती है", "Electric ray produces", "बिजली का झटका", "electric shock"]], "jeevan": [["मेंढक जल व थल दोनों पर रहता है, इसलिए वह है", "Frog lives in water and on land, so it is", "उभयचर जंतु", "amphibious animal"], ["ऊँट के कूबड़ में क्या संग्रहित होता है", "What is stored in a camel's hump", "वसा", "fat"], ["ध्रुवीय भालू का सफ़ेद रंग किसमें मदद करता है", "Polar bear's white colour helps in", "बर्फ़ में छिपने में", "camouflage in snow"], ["मछली के शरीर की धारारेखीय आकृति किसमें सहायक है", "Streamlined body of fish helps in", "तैरने में", "swimming"], ["चमगादड़ अंधेरे में रास्ता किससे खोजता है", "Bat finds its way in darkness by", "पराश्रव्य ध्वनि (इकोलोकेशन) से", "echolocation (ultrasound)"], ["साँप जीभ से क्या सूँघता है", "Snake uses its tongue to", "गंध पहचानने के लिए", "smell its surroundings"], ["तितली के जीवन चक्र की अवस्थाएँ कितनी होती हैं", "How many stages are in a butterfly life cycle", "चार अवस्थाएँ", "four stages"], ["रेशम कीट के लार्वा को क्या कहते हैं", "Larva of silkworm is called", "कैटरपिलर", "caterpillar"], ["मच्छर का लार्वा कहाँ पलता है", "Mosquito larva grows in", "रुके हुए पानी में", "stagnant water"], ["हाइबरनेशन (शीतनिद्रा) किस जंतु में मिलती है", "Hibernation is seen in which animal", "भालू में", "bear"], ["ग्रीष्मनिद्रा (एस्टिवेशन) किसमें मिलती है", "Aestivation is seen in", "मेंढक व घोंघे में", "frog and snail"], ["कंगारू अपने बच्चे को कहाँ रखता है", "Kangaroo keeps its baby in", "थैली (मार्सूपियम) में", "pouch (marsupium)"], ["मछली जल में घुली ऑक्सीजन किससे लेती है", "Fish takes dissolved oxygen through", "गलफड़ों से (ऑक्सीजन)", "gills (oxygen)"], ["पक्षियों की हड्डियाँ कैसी होती हैं", "Bones of birds are", "खोखली व हल्की", "hollow and light"], ["गिरगिट रंग क्यों बदलता है", "Chameleon changes colour for", "छिपने व संवाद हेतु", "camouflage and communication"]]};
      function erJantuState() {
        if (!window.__erJantu) window.__erJantu = { tab: "sangh", quiz: null };
        return window.__erJantu;
      }
      function erJantuBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erJantuBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erJantuQuizMake(tab) {
        var list = ER_JANTU[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erJantuQuizHtml() {
        var st = erJantuState(), qz = st.quiz;
        if (!qz) {
          var best = erJantuBest();
          return '<button type="button" data-jantu-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-jantu-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-jantu-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erJantuHtml() {
        var st = erJantuState();
        var tabs = ER_JANTU_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-jantu-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_JANTU[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-jantu-card" data-home-extra aria-label="' +
          erST("🦁 जंतु-जगत केंद्र", "Animal Kingdom Centre") + '">' +
          "<h2>" + erST("🦁 जंतु-जगत केंद्र", "Animal Kingdom Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में जंतु संघ, कशेरुकी वर्ग और अनुकूलन सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Animal phyla, vertebrate classes and adaptation are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-jantu-quiz" style="margin-top:14px">' +
          erJantuQuizHtml() + "</div></section>";
      }
      function erJantuRefresh() {
        var card = document.getElementById("er-jantu-card");
        if (card) card.outerHTML = erJantuHtml();
      }
      function erJantuQuizStart() {
        var st = erJantuState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erJantuQuizMake(st.tab) };
        erJantuRefresh();
      }
      function erJantuQuizAnswer(val) {
        var st = erJantuState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erJantuBest()) {
            try {
              localStorage.setItem("erJantuBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erJantuQuizMake(st.tab);
        erJantuRefresh();
      }
      function erJantuQuizStop() {
        erJantuState().quiz = null;
        erJantuRefresh();
      }
      /* Prakash-dhwani kendra (14 Dec 2026):
         SSC, Railway aur anya parikshaon mein
         darpan, lens, aankh ke dosh, prakash
         ghatnayein aur dhwani tathya seedhe
         poochhe jate hain (research: kai
         sources; uttal darpan rear-view,
         myopia mein avatal lens, dhwani
         343 m/s) — 60 tathya 4 samoohon
         mein + chhipaakar abhyaas (streak,
         best erPrakashBest mein). Kisi site
         se copy nahi. English mode mein
         angrezi, Hindi leak nahi. */
      var ER_PRAKASH_TABS = [["darpan", "दर्पण व परावर्तन", "Mirrors & Reflection"], ["lens", "लेंस व आँख", "Lenses & Eye"], ["ghatna", "प्रकाश घटनाएँ", "Light Phenomena"], ["dhwani", "ध्वनि", "Sound"]];
      var ER_PRAKASH = {"darpan": [["वाहनों में पीछे देखने (rear-view) के लिए कौन सा दर्पण लगता है", "Which mirror is used as rear-view mirror in vehicles", "उत्तल दर्पण", "convex mirror"], ["दाढ़ी बनाने व दंत चिकित्सक के लिए कौन सा दर्पण", "Which mirror is used for shaving and by dentists", "अवतल दर्पण", "concave mirror"], ["टॉर्च व हेडलाइट के परावर्तक में कौन सा दर्पण", "Torch and headlight reflectors use which mirror", "अवतल दर्पण (परावर्तक)", "concave mirror (reflector)"], ["समतल दर्पण में प्रतिबिंब कैसा बनता है", "Image in a plane mirror is", "आभासी, सीधा, समान आकार", "virtual, erect, same size"], ["समतल दर्पण में बायाँ-दायाँ उलटना क्या कहलाता है", "Left-right reversal in a plane mirror is called", "पार्श्व व्युत्क्रमण", "lateral inversion"], ["अवतल दर्पण प्रकाश किरणों को क्या करता है", "A concave mirror does what to light rays", "अभिसरित (केंद्रित) करता है", "converges them"], ["उत्तल दर्पण प्रकाश किरणों को क्या करता है", "A convex mirror does what to light rays", "अपसरित (फैलाता) करता है", "diverges them"], ["गोलीय दर्पण की फोकस दूरी f और वक्रता त्रिज्या R का संबंध", "For a spherical mirror, focal length f and radius R relation", "f = R/2", "f = R/2"], ["दर्पण सूत्र क्या है", "Mirror formula is", "1/v + 1/u = 1/f", "1/v + 1/u = 1/f"], ["परावर्तन के नियम में आपतन कोण बराबर होता है", "In laws of reflection, angle of incidence equals", "परावर्तन कोण के", "angle of reflection"], ["दो दर्पण 90° पर हों तो प्रतिबिंबों की संख्या", "Two mirrors at 90 degrees form how many images", "तीन प्रतिबिंब", "three images"], ["सौर कुकर/भट्टी में कौन सा दर्पण लगता है", "Solar cooker/furnace uses which mirror", "अवतल दर्पण (सौर)", "concave mirror (solar)"], ["उत्तल दर्पण का प्रतिबिंब हमेशा कैसा होता है", "Image by a convex mirror is always", "आभासी, सीधा, छोटा", "virtual, erect, diminished"], ["पेरिस्कोप में कौन सा दर्पण लगता है", "Periscope uses which mirror", "समतल दर्पण", "plane mirror"], ["पूरी लंबाई देखने के लिए समतल दर्पण की न्यूनतम ऊँचाई", "Minimum plane mirror height to see full body", "लंबाई की आधी", "half of body height"]], "lens": [["उत्तल लेंस प्रकाश को क्या करता है", "A convex lens does what to light", "अभिसरित करता है (उत्तल लेंस)", "converges light (convex lens)"], ["अवतल लेंस प्रकाश को क्या करता है", "A concave lens does what to light", "अपसरित करता है (अवतल लेंस)", "diverges light (concave lens)"], ["निकट दृष्टि दोष (मायोपिया) किस लेंस से ठीक होता है", "Myopia is corrected by which lens", "अवतल लेंस से", "concave lens"], ["दूर दृष्टि दोष (हाइपरमेट्रोपिया) किस लेंस से ठीक होता है", "Hypermetropia is corrected by which lens", "उत्तल लेंस से", "convex lens"], ["जरादृष्टि दोष (प्रेसबायोपिया) में कौन सा लेंस", "Presbyopia is corrected by which lens", "द्विफोकसी (बाइफोकल) लेंस", "bifocal lens"], ["अबिंदुकता (ऐस्टिग्मैटिज्म) में कौन सा लेंस", "Astigmatism is corrected by which lens", "बेलनाकार (सिलिंड्रिकल) लेंस", "cylindrical lens"], ["लेंस की क्षमता का सूत्र और इकाई", "Power of a lens formula and unit", "P = 1/f, डायोप्टर (D)", "P = 1/f, dioptre (D)"], ["उत्तल लेंस की क्षमता का चिह्न", "Sign of power of a convex lens", "धनात्मक (+)", "positive (+)"], ["अवतल लेंस की क्षमता का चिह्न", "Sign of power of a concave lens", "ऋणात्मक (−)", "negative (−)"], ["आवर्धक काँच (मैग्निफाइंग ग्लास) कौन सा लेंस है", "Magnifying glass is which lens", "उत्तल लेंस (आवर्धक)", "convex lens (magnifier)"], ["आँख में प्रतिबिंब कहाँ बनता है", "Image in the eye forms on the", "रेटिना (दृष्टिपटल) पर", "retina"], ["आँख के लेंस से बना प्रतिबिंब कैसा होता है", "Image formed by eye lens is", "वास्तविक व उल्टा", "real and inverted"], ["लेंस सूत्र क्या है", "Lens formula is", "1/v − 1/u = 1/f", "1/v − 1/u = 1/f"], ["मायोपिया में प्रतिबिंब रेटिना के कहाँ बनता है", "In myopia image forms where relative to retina", "रेटिना के सामने", "in front of retina"], ["हाइपरमेट्रोपिया में प्रतिबिंब रेटिना के कहाँ बनता है", "In hypermetropia image forms where relative to retina", "रेटिना के पीछे", "behind retina"]], "ghatna": [["निर्वात में प्रकाश की चाल कितनी है", "Speed of light in vacuum is", "3 × 10⁸ m/s", "3 × 10^8 m/s"], ["प्रिज्म से श्वेत प्रकाश के सात रंगों में बँटने को क्या कहते हैं", "Splitting of white light into seven colours by prism is", "वर्ण-विक्षेपण (डिस्पर्शन)", "dispersion"], ["इंद्रधनुष के रंगों का क्रम किससे याद रखते हैं", "Rainbow colours order is remembered by", "VIBGYOR (बैंगनी से लाल)", "VIBGYOR (violet to red)"], ["आकाश नीला क्यों दिखता है", "Why does sky appear blue", "प्रकाश के प्रकीर्णन से", "due to scattering of light"], ["सूर्योदय/सूर्यास्त पर सूर्य लाल क्यों दिखता है", "Why sun appears red at sunrise/sunset", "लाल रंग का प्रकीर्णन सबसे कम", "red scatters the least"], ["खतरे का संकेत लाल क्यों होता है", "Why danger signal is red", "लाल सबसे दूर तक दिखता है (कम प्रकीर्णन)", "red visible farthest (least scattering)"], ["हीरे की चमक किस घटना से होती है", "Sparkle of diamond is due to", "पूर्ण आंतरिक परावर्तन", "total internal reflection"], ["ऑप्टिकल फाइबर किस सिद्धांत पर काम करता है", "Optical fibre works on which principle", "पूर्ण आंतरिक परावर्तन (फाइबर)", "total internal reflection (fibre)"], ["पानी में डूबी छड़ टेढ़ी क्यों दिखती है", "Why stick appears bent in water", "अपवर्तन से", "due to refraction"], ["तारे टिमटिमाते क्यों दिखते हैं", "Why stars twinkle", "वायुमंडलीय अपवर्तन से", "due to atmospheric refraction"], ["मरीचिका (मिराज) किस घटना से बनती है", "Mirage is formed due to", "पूर्ण आंतरिक परावर्तन (मरीचिका)", "total internal reflection (mirage)"], ["पानी का अपवर्तनांक लगभग कितना है", "Refractive index of water is about", "1.33", "1.33"], ["हीरे का अपवर्तनांक लगभग कितना है", "Refractive index of diamond is about", "2.42", "2.42"], ["प्रकाश किस प्रकार की तरंग है", "Light is which type of wave", "विद्युतचुंबकीय तरंग", "electromagnetic wave"], ["सूर्य का प्रकाश पृथ्वी तक पहुँचने में कितना समय लेता है", "Sunlight takes how long to reach Earth", "लगभग 8 मिनट 20 सेकंड", "about 8 minutes 20 seconds"]], "dhwani": [["वायु में ध्वनि की चाल लगभग कितनी है (20°C)", "Speed of sound in air at 20°C is about", "343 m/s", "343 m/s"], ["ध्वनि निर्वात में क्यों नहीं चल सकती", "Why sound cannot travel in vacuum", "माध्यम चाहिए (यांत्रिक तरंग)", "needs a medium (mechanical wave)"], ["ध्वनि की चाल सबसे अधिक किसमें होती है", "Sound travels fastest in", "ठोस में", "solids"], ["मनुष्य के सुनने की आवृत्ति परास कितनी है", "Human audible frequency range is", "20 Hz से 20,000 Hz", "20 Hz to 20,000 Hz"], ["20,000 Hz से अधिक आवृत्ति की ध्वनि क्या कहलाती है", "Sound above 20,000 Hz is called", "पराश्रव्य (अल्ट्रासोनिक)", "ultrasonic"], ["20 Hz से कम आवृत्ति की ध्वनि क्या कहलाती है", "Sound below 20 Hz is called", "अवश्रव्य (इन्फ्रासोनिक)", "infrasonic"], ["प्रतिध्वनि (echo) सुनने के लिए न्यूनतम दूरी कितनी है", "Minimum distance for distinct echo is", "लगभग 17 मीटर", "about 17 metres"], ["चमगादड़ रास्ता किससे खोजता है", "Bat navigates using", "पराश्रव्य ध्वनि (प्रतिध्वनि-स्थान)", "ultrasound (echolocation)"], ["SONAR में कौन सी तरंग काम आती है", "SONAR uses which waves", "पराश्रव्य तरंगें", "ultrasonic waves"], ["ध्वनि की तीव्रता (loudness) किस इकाई में मापते हैं", "Loudness of sound is measured in", "डेसिबल (dB)", "decibel (dB)"], ["ध्वनि का तारत्व (pitch) किस पर निर्भर करता है", "Pitch of sound depends on", "आवृत्ति पर", "frequency"], ["बिजली पहले दिखती है, गड़गड़ाहट बाद में क्यों", "Why lightning seen before thunder heard", "प्रकाश ध्वनि से बहुत तेज है", "light is much faster than sound"], ["पानी में ध्वनि की चाल लगभग कितनी है", "Speed of sound in water is about", "1,500 m/s", "1,500 m/s"], ["तापमान बढ़ने पर वायु में ध्वनि की चाल", "With rise in temperature, speed of sound in air", "बढ़ती है", "increases"], ["मैक संख्या (Mach number) किसका अनुपात है", "Mach number is ratio of", "वस्तु की चाल / ध्वनि की चाल", "object speed / speed of sound"]]};
      function erPrakashState() {
        if (!window.__erPrakash) window.__erPrakash = { tab: "darpan", quiz: null };
        return window.__erPrakash;
      }
      function erPrakashBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erPrakashBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erPrakashQuizMake(tab) {
        var list = ER_PRAKASH[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erPrakashQuizHtml() {
        var st = erPrakashState(), qz = st.quiz;
        if (!qz) {
          var best = erPrakashBest();
          return '<button type="button" data-prakash-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-prakash-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-prakash-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erPrakashHtml() {
        var st = erPrakashState();
        var tabs = ER_PRAKASH_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-prakash-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_PRAKASH[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-prakash-card" data-home-extra aria-label="' +
          erST("🔦 प्रकाश-ध्वनि केंद्र", "Light & Sound Centre") + '">' +
          "<h2>" + erST("🔦 प्रकाश-ध्वनि केंद्र", "Light & Sound Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में दर्पण, लेंस, आँख के दोष और ध्वनि सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Mirrors, lenses, eye defects and sound are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-prakash-quiz" style="margin-top:14px">' +
          erPrakashQuizHtml() + "</div></section>";
      }
      function erPrakashRefresh() {
        var card = document.getElementById("er-prakash-card");
        if (card) card.outerHTML = erPrakashHtml();
      }
      function erPrakashQuizStart() {
        var st = erPrakashState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erPrakashQuizMake(st.tab) };
        erPrakashRefresh();
      }
      function erPrakashQuizAnswer(val) {
        var st = erPrakashState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erPrakashBest()) {
            try {
              localStorage.setItem("erPrakashBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erPrakashQuizMake(st.tab);
        erPrakashRefresh();
      }
      function erPrakashQuizStop() {
        erPrakashState().quiz = null;
        erPrakashRefresh();
      }
      /* Ushma-taap kendra (14 Dec 2026):
         site par "ushma" shabd zero baar tha,
         jabki SSC/Railway GS mein taap, ushma
         sancharan, avastha parivartan aur
         vishisht ushma seedhe poochhe jate hain
         (research: kai sources; paani vishisht
         ushma 4186, gupt ushma 80/540 cal/g,
         trik bindu 0.01C) — 60 tathya 4 samoohon
         mein + chhipaakar abhyaas (streak, best
         erUshmaBest mein). Kisi site se copy
         nahi. English mode mein angrezi, Hindi
         leak nahi. */
      var ER_USHMA_TABS = [["taap", "ताप व माप", "Temperature & Scales"], ["sancharan", "ऊष्मा संचरण", "Heat Transfer"], ["avastha", "अवस्था परिवर्तन", "Change of State"], ["roz", "विशिष्ट ऊष्मा व रोज़", "Specific Heat & Daily Life"]];
      var ER_USHMA = {"taap": [["तापमान की SI इकाई", "SI unit of temperature", "kelvin (K)", "kelvin (K)"], ["ऊष्मा की SI इकाई", "SI unit of heat", "joule (J)", "joule (J)"], ["परम शून्य (absolute zero) कितना होता है", "What is absolute zero", "−273.15°C (0 K)", "−273.15°C (0 K)"], ["किस ताप पर Celsius और Fahrenheit बराबर होते हैं", "At what temperature are Celsius and Fahrenheit equal", "−40° पर दोनों बराबर", "Both equal at −40°"], ["मानव शरीर का सामान्य तापमान", "Normal human body temperature", "37°C (98.6°F)", "37°C (98.6°F)"], ["पानी का हिमांक (सामान्य दाब पर)", "Freezing point of water (normal pressure)", "0°C / 32°F", "0°C / 32°F"], ["पानी का क्वथनांक (सामान्य दाब पर)", "Boiling point of water (normal pressure)", "100°C / 212°F", "100°C / 212°F"], ["पानी का त्रिक बिंदु (triple point)", "Triple point of water", "0.01°C (273.16 K)", "0.01°C (273.16 K)"], ["Celsius को Kelvin में बदलना", "Converting Celsius to Kelvin", "273.15 जोड़ो", "Add 273.15"], ["Celsius को Fahrenheit में बदलना", "Converting Celsius to Fahrenheit", "×9/5 + 32 करो", "Multiply by 9/5, add 32"], ["1 calorie बराबर कितने joule", "One calorie equals how many joules", "4.186 J", "4.186 J"], ["चिकित्सा तापमापी (clinical thermometer) का परास", "Range of a clinical thermometer", "35°C से 42°C", "35°C to 42°C"], ["पारा (mercury) किस ताप पर जम जाता है", "At what temperature does mercury freeze", "लगभग −39°C पर", "At about −39°C"], ["बहुत ठंडे प्रदेशों में कौन सा तापमापी चलता है", "Which thermometer works in very cold regions", "Alcohol thermometer (पारा जम जाता है)", "Alcohol thermometer (mercury freezes)"], ["भट्टी व सूर्य जैसा उच्च ताप किससे मापते हैं", "What measures very high temperature like a furnace", "Pyrometer से", "With a pyrometer"]], "sancharan": [["ठोस में ऊष्मा मुख्यतः किस विधि से जाती है", "Heat travels through solids mainly by", "चालन (conduction)", "Conduction"], ["द्रव व गैस में ऊष्मा किस विधि से फैलती है", "Heat spreads in liquids and gases by", "संवहन (convection)", "Convection"], ["बिना किसी माध्यम के ऊष्मा किस विधि से जाती है", "Heat travels without a medium by", "विकिरण (radiation)", "Radiation"], ["कौन सी सतह ऊष्मा सबसे अधिक अवशोषित करती है", "Which surface absorbs heat the most", "काली व खुरदरी सतह", "Black, rough surface"], ["चमकीली सफेद सतह विकिरण के साथ क्या करती है", "What does a shiny white surface do to radiation", "अधिकांश परावर्तित कर देती है", "Reflects most of it"], ["गर्मियों में हल्के रंग के कपड़े क्यों आरामदायक हैं", "Why are light-coloured clothes comfortable in summer", "कम ऊष्मा अवशोषित करते हैं", "They absorb less heat"], ["समुद्र समीर (sea breeze) दिन में किस ओर बहती है", "Sea breeze blows in which direction by day", "समुद्र से स्थल की ओर", "From sea towards land"], ["स्थल समीर (land breeze) रात में किस ओर बहती है", "Land breeze blows in which direction at night", "स्थल से समुद्र की ओर", "From land towards sea"], ["बर्तन का हैंडल लकड़ी या plastic का क्यों होता है", "Why are utensil handles wood or plastic", "ये ऊष्मा के कुचालक हैं", "They are poor conductors of heat"], ["ऊनी कपड़े शरीर गर्म क्यों रखते हैं", "Why do woollen clothes keep the body warm", "रेशों में हवा फँसाकर ऊष्मा रोकते हैं", "Trapped air in fibres blocks heat loss"], ["Thermos flask ऊष्मा कैसे रोकता है", "How does a thermos flask stop heat flow", "निर्वात व चमकीली दीवार से तीनों विधियाँ रुकती हैं", "Vacuum and shiny walls block all three modes"], ["बर्फ को बुरादे में लपेटकर क्यों रखते हैं", "Why is ice wrapped in sawdust", "बुरादा कुचालक है, बर्फ धीरे पिघलती है", "Sawdust insulates, ice melts slowly"], ["धातुएँ ऊष्मा के मामले में कैसी होती हैं", "Metals are what kind of heat conductors", "ऊष्मा की सुचालक", "Good conductors of heat"], ["Refrigerator का freezer ऊपर क्यों होता है", "Why is the freezer at the top of a refrigerator", "ठंडी हवा संवहन से नीचे फैलती है", "Cold air sinks and spreads by convection"], ["कमरे का heater नीचे रखने से पूरा कमरा क्यों गर्म होता है", "Why does a heater near the floor warm the whole room", "गर्म हवा ऊपर उठकर संवहन धारा बनाती है", "Warm air rises, setting up convection currents"]], "avastha": [["ठोस का द्रव बनना क्या कहलाता है", "Solid changing into liquid is called", "गलन (melting)", "Melting (fusion)"], ["द्रव का गैस बनना क्या कहलाता है", "Liquid changing into gas is called", "वाष्पीकरण (vaporisation)", "Vaporisation"], ["गैस का द्रव बनना क्या कहलाता है", "Gas changing into liquid is called", "संघनन (condensation)", "Condensation"], ["कपूर व शुष्क बर्फ सीधे गैस बनते हैं — यह क्या है", "Camphor and dry ice turn straight into gas — this is", "ऊर्ध्वपातन (sublimation)", "Sublimation"], ["बर्फ की गलन गुप्त ऊष्मा कितनी है", "Latent heat of fusion of ice", "80 cal/g (3.34×10⁵ J/kg)", "80 cal/g (3.34×10⁵ J/kg)"], ["पानी की वाष्पन गुप्त ऊष्मा कितनी है", "Latent heat of vaporisation of water", "540 cal/g (22.6×10⁵ J/kg)", "540 cal/g (22.6×10⁵ J/kg)"], ["100°C की भाप 100°C के पानी से अधिक क्यों जलाती है", "Why does steam at 100°C burn more than water at 100°C", "भाप में गुप्त ऊष्मा अतिरिक्त होती है", "Steam carries extra latent heat"], ["0°C की बर्फ 0°C के पानी से अधिक ठंडा क्यों करती है", "Why does ice at 0°C cool more than water at 0°C", "बर्फ पिघलने में गुप्त ऊष्मा लेती है", "Ice absorbs latent heat while melting"], ["पहाड़ों पर पानी का क्वथनांक क्यों घट जाता है", "Why does water boil at a lower temperature in hills", "ऊँचाई पर वायुदाब कम होता है", "Air pressure is lower at height"], ["Pressure cooker में खाना जल्दी क्यों पकता है", "Why does food cook faster in a pressure cooker", "दाब बढ़ने से क्वथनांक बढ़ जाता है", "Higher pressure raises the boiling point"], ["पसीना व मिट्टी का घड़ा ठंडक क्यों देते हैं", "Why do sweat and an earthen pot give cooling", "वाष्पन ठंडक पैदा करता है", "Evaporation produces cooling"], ["पाला (frost) कैसे बनता है", "How does frost form", "जलवाष्प सीधे बर्फ बन जाता है (निक्षेपण)", "Water vapour turns directly into ice (deposition)"], ["आर्द्र दिन में कपड़े देर से क्यों सूखते हैं", "Why do clothes dry slowly on a humid day", "आर्द्रता अधिक होने से वाष्पन धीमा होता है", "High humidity slows evaporation"], ["अवस्था परिवर्तन के समय तापमान का क्या होता है", "What happens to temperature during a change of state", "तापमान स्थिर रहता है", "Temperature stays constant"], ["बर्फ में नमक मिलाने से क्या होता है", "What happens when salt is mixed with ice", "गलनांक घट जाता है, मिश्रण और ठंडा होता है", "Melting point falls, mixture gets colder"]], "roz": [["पानी की विशिष्ट ऊष्मा कितनी है", "Specific heat of water", "4186 J/kg·K — सामान्य पदार्थों में सबसे अधिक", "4186 J/kg·K — highest among common substances"], ["तटीय क्षेत्रों की जलवायु सम क्यों रहती है", "Why is coastal climate moderate", "पानी धीरे गर्म व धीरे ठंडा होता है", "Water heats and cools slowly"], ["रेत दिन में जल्दी गर्म व रात में जल्दी ठंडी क्यों होती है", "Why does sand heat and cool quickly", "रेत की विशिष्ट ऊष्मा कम है", "Sand has low specific heat"], ["पानी का घनत्व सबसे अधिक किस ताप पर होता है", "Water has maximum density at", "4°C पर", "At 4°C"], ["बर्फ पानी पर क्यों तैरती है", "Why does ice float on water", "जमने पर फैलती है, घनत्व घट जाता है", "It expands on freezing, density decreases"], ["झील ऊपर से जमती है, मछलियाँ नीचे कैसे जीवित रहती हैं", "A lake freezes on top; how do fish survive below", "नीचे का पानी लगभग 4°C रहता है", "Water below stays near 4°C"], ["रेल पटरियों के जोड़ों में अंतराल क्यों छोड़ा जाता है", "Why are gaps left between rail joints", "गर्मी में तापीय प्रसार की जगह के लिए", "Room for thermal expansion in heat"], ["द्विधात्वीय पट्टी (bimetallic strip) कहाँ लगती है", "Where is a bimetallic strip used", "Thermostat व ताप-नियंत्रण में", "In thermostats and temperature control"], ["धातु का ढक्कन गर्म पानी में डालने से ढीला क्यों पड़ता है", "Why does a metal lid loosen in hot water", "धातु प्रसारित होकर फैल जाती है", "The metal expands on heating"], ["काँच के गिलास में उबलता पानी डालने से वह चटक क्यों सकता है", "Why can a glass crack with boiling water", "असमान प्रसार से तनाव पड़ता है", "Uneven expansion creates stress"], ["गर्म हवा का गुब्बारा ऊपर क्यों उठता है", "Why does a hot-air balloon rise", "गर्म हवा हल्की होकर ऊपर उठती है", "Hot air is lighter and rises"], ["कार के radiator में पानी शीतलक क्यों है", "Why is water the coolant in a car radiator", "उच्च विशिष्ट ऊष्मा से अधिक ऊष्मा ले जाता है", "High specific heat carries away more heat"], ["ऊष्मा का सूत्र Q किससे दिया जाता है", "Heat taken by a body is given by", "Q = mcΔT", "Q = mcΔT"], ["ऊष्मा स्वयं किस दिशा में बहती है", "Heat flows on its own in which direction", "गर्म वस्तु से ठंडी वस्तु की ओर", "From hot body to cold body"], ["दो वस्तुओं का ताप बराबर हो जाने पर क्या होता है", "When two bodies reach equal temperature", "ऊष्मा प्रवाह रुक जाता है — तापीय साम्य", "Heat flow stops — thermal equilibrium"]]};
      function erUshmaState() {
        if (!window.__erUshma) window.__erUshma = { tab: "taap", quiz: null };
        return window.__erUshma;
      }
      function erUshmaBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erUshmaBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erUshmaQuizMake(tab) {
        var list = ER_USHMA[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erUshmaQuizHtml() {
        var st = erUshmaState(), qz = st.quiz;
        if (!qz) {
          var best = erUshmaBest();
          return '<button type="button" data-ushma-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-ushma-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-ushma-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erUshmaHtml() {
        var st = erUshmaState();
        var tabs = ER_USHMA_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-ushma-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_USHMA[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-ushma-card" data-home-extra aria-label="' +
          erST("🌡️ ऊष्मा-ताप केंद्र", "Heat & Temperature Centre") + '">' +
          "<h2>" + erST("🌡️ ऊष्मा-ताप केंद्र", "Heat & Temperature Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में ताप, ऊष्मा संचरण और अवस्था परिवर्तन सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Temperature, heat transfer and change of state are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-ushma-quiz" style="margin-top:14px">' +
          erUshmaQuizHtml() + "</div></section>";
      }
      function erUshmaRefresh() {
        var card = document.getElementById("er-ushma-card");
        if (card) card.outerHTML = erUshmaHtml();
      }
      function erUshmaQuizStart() {
        var st = erUshmaState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erUshmaQuizMake(st.tab) };
        erUshmaRefresh();
      }
      function erUshmaQuizAnswer(val) {
        var st = erUshmaState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erUshmaBest()) {
            try {
              localStorage.setItem("erUshmaBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erUshmaQuizMake(st.tab);
        erUshmaRefresh();
      }
      function erUshmaQuizStop() {
        erUshmaState().quiz = null;
        erUshmaRefresh();
      }
      /* Bal-gati kendra (14 Dec 2026):
         site par "gurutva" shabd keval 1 baar
         tha, jabki SSC/Railway GS mein gati ke
         samikaran, Newton ke niyam, gurutva aur
         gharshan seedhe poochhe jate hain
         (research: kai sources; g 9.8, G
         6.67e-11, palayan veg 11.2 km/s) — 60
         tathya 4 samoohon mein + chhipaakar
         abhyaas (streak, best erGatiBest mein).
         Kisi site se copy nahi. English mode
         mein angrezi, Hindi leak nahi. */
      var ER_GATI_TABS = [["gati", "गति व त्वरण", "Motion & Acceleration"], ["newton", "न्यूटन के नियम", "Newton's Laws"], ["gurutva", "गुरुत्व व भार", "Gravitation & Weight"], ["gharshan", "घर्षण व रोज़", "Friction & Daily Life"]];
      var ER_GATI = {"gati": [["चाल (speed) किसे कहते हैं", "What is speed", "दूरी ÷ समय, अदिश राशि (m/s)", "Distance ÷ time, a scalar (m/s)"], ["वेग (velocity) किसे कहते हैं", "What is velocity", "विस्थापन ÷ समय, सदिश राशि", "Displacement ÷ time, a vector"], ["त्वरण (acceleration) किसे कहते हैं", "What is acceleration", "वेग परिवर्तन ÷ समय (m/s²)", "Change in velocity ÷ time (m/s²)"], ["km/h को m/s में बदलना", "Converting km/h to m/s", "5/18 से गुणा करो", "Multiply by 5/18"], ["m/s को km/h में बदलना", "Converting m/s to km/h", "18/5 से गुणा करो", "Multiply by 18/5"], ["गति का पहला समीकरण", "First equation of motion", "v = u + at", "v = u + at"], ["गति का दूसरा समीकरण", "Second equation of motion", "s = ut + ½at²", "s = ut + ½at²"], ["गति का तीसरा समीकरण", "Third equation of motion", "v² = u² + 2as", "v² = u² + 2as"], ["एकसमान वेग से चलती वस्तु का त्वरण", "Acceleration of a body moving with uniform velocity", "शून्य होता है", "It is zero"], ["दूरी-समय graph की ढाल क्या देती है", "Slope of a distance-time graph gives", "चाल देती है", "It gives speed"], ["वेग-समय graph के नीचे का क्षेत्रफल", "Area under a velocity-time graph", "विस्थापन देता है", "It gives displacement"], ["गाड़ी ने कुल कितनी दूरी तय की, यह कौन बताता है", "What tells the total distance travelled by a vehicle", "Odometer बताता है", "The odometer"], ["गाड़ी की उसी क्षण की चाल कौन बताता है", "What shows a vehicle's speed at that instant", "Speedometer बताता है", "The speedometer"], ["एकसमान चाल से वृत्त में घूमती वस्तु का वेग", "Velocity of a body moving in a circle at uniform speed", "दिशा बदलने से वेग बदलता रहता है", "Velocity keeps changing as direction changes"], ["औसत चाल कैसे निकालते हैं", "How is average speed found", "कुल दूरी ÷ कुल समय", "Total distance ÷ total time"]], "newton": [["न्यूटन का पहला नियम क्या कहता है", "What does Newton's first law say", "बाहरी बल न लगे तो अवस्था नहीं बदलती — जड़त्व का नियम", "State does not change without external force — law of inertia"], ["चलती बस अचानक रुके तो यात्री आगे क्यों झुकते हैं", "Why do passengers lurch forward when a bus stops suddenly", "शरीर गति की अवस्था बनाए रखना चाहता है", "The body tends to maintain its state of motion"], ["खड़ी बस अचानक चले तो यात्री पीछे क्यों झुकते हैं", "Why do passengers lean back when a bus starts suddenly", "शरीर विराम की अवस्था बनाए रखना चाहता है", "The body tends to maintain its state of rest"], ["कालीन पीटने से धूल क्यों झड़ती है", "Why does dust fall when a carpet is beaten", "धूल जड़त्व से वहीं रहती है, कालीन हट जाता है", "Dust stays by inertia while the carpet moves away"], ["न्यूटन का दूसरा नियम सूत्र में", "Newton's second law as a formula", "F = ma (बल = द्रव्यमान × त्वरण)", "F = ma (force = mass × acceleration)"], ["बल की SI इकाई और उसका मान", "SI unit of force and its value", "newton (N), 1 N = 1 kg·m/s²", "newton (N), 1 N = 1 kg·m/s²"], ["संवेग (momentum) का सूत्र व इकाई", "Formula and unit of momentum", "p = mv, इकाई kg·m/s", "p = mv, unit kg·m/s"], ["आवेग (impulse) किसके बराबर होता है", "Impulse equals what", "बल × समय = संवेग परिवर्तन", "Force × time = change in momentum"], ["गेंद पकड़ते समय हाथ पीछे क्यों खींचते हैं", "Why are hands pulled back while catching a ball", "समय बढ़ने से लगने वाला बल घट जाता है", "More time reduces the force felt"], ["न्यूटन का तीसरा नियम क्या कहता है", "What does Newton's third law say", "हर क्रिया की बराबर व विपरीत प्रतिक्रिया, अलग वस्तुओं पर", "Every action has an equal opposite reaction, on different bodies"], ["Rocket ऊपर किस नियम से उठता है", "By which law does a rocket rise", "गैस नीचे, rocket ऊपर — तीसरा नियम", "Gas goes down, rocket goes up — third law"], ["बंदूक चलाने पर कंधे को झटका क्यों लगता है", "Why does a gun kick back on firing", "गोली आगे, बंदूक पीछे — प्रतिक्षेप (recoil)", "Bullet forward, gun backward — recoil"], ["तैराक आगे कैसे बढ़ता है", "How does a swimmer move forward", "पानी को पीछे धकेलता है, पानी उसे आगे धकेलता है", "Pushes water back, water pushes him forward"], ["चलते समय पैर ज़मीन के साथ क्या करता है", "What does the foot do to the ground while walking", "ज़मीन को पीछे धकेलता है, ज़मीन आगे धकेलती है", "Pushes ground backward, ground pushes forward"], ["जड़त्व किस पर निर्भर करता है", "Inertia depends on what", "द्रव्यमान पर — भारी वस्तु का जड़त्व अधिक", "On mass — heavier body, more inertia"]], "gurutva": [["गुरुत्वाकर्षण का सार्वत्रिक नियम सूत्र में", "Universal law of gravitation as a formula", "F = G·m₁m₂/r²", "F = G·m₁m₂/r²"], ["सार्वत्रिक गुरुत्वीय नियतांक G का मान", "Value of the universal gravitational constant G", "6.67×10⁻¹¹ N·m²/kg²", "6.67×10⁻¹¹ N·m²/kg²"], ["G का मान सबसे पहले किसने मापा", "Who first measured the value of G", "Henry Cavendish ने", "Henry Cavendish"], ["पृथ्वी पर g का लगभग मान", "Approximate value of g on Earth", "9.8 m/s²", "9.8 m/s²"], ["g सबसे अधिक कहाँ होता है", "Where is g maximum", "ध्रुवों पर सबसे अधिक", "Maximum at the poles"], ["g सबसे कम कहाँ होता है", "Where is g minimum", "भूमध्य रेखा पर सबसे कम", "Minimum at the equator"], ["पृथ्वी के केंद्र पर g कितना होता है", "What is g at the centre of the Earth", "केंद्र पर शून्य होता है", "Zero at the centre"], ["भार (weight) का सूत्र व इकाई", "Formula and unit of weight", "W = mg, इकाई newton", "W = mg, unit newton"], ["द्रव्यमान (mass) जगह बदलने से क्या होता है", "What happens to mass when place changes", "हर जगह एक समान रहता है (kg)", "It stays the same everywhere (kg)"], ["चाँद पर भार पृथ्वी की तुलना में", "Weight on the Moon compared with Earth", "लगभग छठा भाग (1/6) रह जाता है", "About one-sixth (1/6)"], ["पृथ्वी से पलायन वेग कितना है", "Escape velocity from Earth", "11.2 km/s", "11.2 km/s"], ["निर्वात में भारी व हल्की वस्तु गिराने पर", "Heavy and light bodies dropped in vacuum", "दोनों एक साथ, एक ही त्वरण g से गिरती हैं", "Both fall together with the same acceleration g"], ["Lift ऊपर त्वरित हो तो आभासी भार", "Apparent weight when a lift accelerates upward", "बढ़ जाता है — m(g+a)", "It increases — m(g+a)"], ["मुक्त पतन (free fall) में भार कैसा लगता है", "How does weight feel in free fall", "भारहीनता — आभासी भार शून्य", "Weightlessness — apparent weight zero"], ["भूस्थिर उपग्रह की कक्षा कितनी ऊँची होती है", "How high is a geostationary satellite orbit", "लगभग 36,000 km, अवधि 24 घंटे", "About 36,000 km, period 24 hours"]], "gharshan": [["घर्षण बल किस दिशा में लगता है", "In which direction does friction act", "गति की विपरीत दिशा में", "Opposite to the direction of motion"], ["तीनों घर्षणों का क्रम (अधिक से कम)", "Order of the three frictions (most to least)", "स्थैतिक > सर्पी > लोटनिक", "Static > sliding > rolling"], ["पहिए लगने से भारी सामान आसान क्यों होता है", "Why do wheels make heavy loads easier", "लोटनिक घर्षण सबसे कम होता है", "Rolling friction is the least"], ["Machine में ball bearing क्यों लगाते हैं", "Why are ball bearings used in machines", "सर्पी घर्षण को लोटनिक में बदलकर घटाते हैं", "They turn sliding friction into rolling friction"], ["तेल व grease लगाने से घर्षण का क्या होता है", "What do oil and grease do to friction", "स्नेहन से घर्षण घट जाता है", "Lubrication reduces friction"], ["टायरों पर गहरी नालियाँ (tread) क्यों होती हैं", "Why do tyres have deep treads", "पकड़ बढ़ाने के लिए घर्षण बढ़ता है", "To increase friction and grip"], ["चलना किस बल के कारण संभव है", "Walking is possible because of which force", "पैर व ज़मीन के बीच घर्षण के कारण", "Friction between foot and ground"], ["गाड़ी के brake किस सिद्धांत पर रुकते हैं", "Vehicle brakes stop by which principle", "घर्षण गति को रोकता है", "Friction opposes and stops motion"], ["Pencil से लिखना किसके कारण संभव है", "Writing with a pencil is possible due to", "कागज़ व नोक के बीच घर्षण से", "Friction between paper and tip"], ["माचिस की तीली रगड़ने से क्यों जलती है", "Why does a matchstick light on striking", "घर्षण से उत्पन्न ऊष्मा से", "Heat produced by friction"], ["हवाई जहाज़ व तेज़ गाड़ियाँ धारारेखीय क्यों होती हैं", "Why are aeroplanes and fast cars streamlined", "हवा का घर्षण (drag) घटाने के लिए", "To reduce air friction (drag)"], ["घर्षण का एक नुकसान क्या है", "One disadvantage of friction", "ऊर्जा ऊष्मा बनकर व्यर्थ जाती है, पुर्ज़े घिसते हैं", "Energy is wasted as heat, parts wear out"], ["सीमांत घर्षण का सूत्र क्या है", "Formula for limiting friction", "f = μN (μ घर्षण गुणांक)", "f = μN (μ is coefficient of friction)"], ["घर्षण संपर्क क्षेत्रफल पर निर्भर करता है क्या", "Does friction depend on contact area", "नहीं — सतह की प्रकृति व अभिलंब बल पर निर्भर है", "No — it depends on surface nature and normal force"], ["सतह को polish करने से घर्षण का क्या होता है", "What does polishing a surface do to friction", "सतह चिकनी होने से घर्षण घटता है", "Smoother surface means less friction"]]};
      function erGatiState() {
        if (!window.__erGati) window.__erGati = { tab: "gati", quiz: null };
        return window.__erGati;
      }
      function erGatiBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erGatiBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erGatiQuizMake(tab) {
        var list = ER_GATI[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erGatiQuizHtml() {
        var st = erGatiState(), qz = st.quiz;
        if (!qz) {
          var best = erGatiBest();
          return '<button type="button" data-gati-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-gati-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-gati-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erGatiHtml() {
        var st = erGatiState();
        var tabs = ER_GATI_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-gati-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_GATI[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-gati-card" data-home-extra aria-label="' +
          erST("🏃 बल-गति केंद्र", "Force & Motion Centre") + '">' +
          "<h2>" + erST("🏃 बल-गति केंद्र", "Force & Motion Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में गति, न्यूटन के नियम, गुरुत्व और घर्षण सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Motion, Newton's laws, gravitation and friction are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-gati-quiz" style="margin-top:14px">' +
          erGatiQuizHtml() + "</div></section>";
      }
      function erGatiRefresh() {
        var card = document.getElementById("er-gati-card");
        if (card) card.outerHTML = erGatiHtml();
      }
      function erGatiQuizStart() {
        var st = erGatiState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erGatiQuizMake(st.tab) };
        erGatiRefresh();
      }
      function erGatiQuizAnswer(val) {
        var st = erGatiState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erGatiBest()) {
            try {
              localStorage.setItem("erGatiBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erGatiQuizMake(st.tab);
        erGatiRefresh();
      }
      function erGatiQuizStop() {
        erGatiState().quiz = null;
        erGatiRefresh();
      }
      /* Daab-utplavan kendra (14 Dec 2026):
         site par "utplavan" shabd ek bhi baar
         nahi tha, jabki SSC/Railway GS mein
         daab, Pascal aur Archimedes ke
         siddhant aur ghanatva seedhe poochhe
         jate hain (research: kai sources;
         P=F/A, P=h rho g, F=rho V g, 1 atm
         760 mm Hg) — 60 tathya 4 samoohon
         mein + chhipaakar abhyaas (streak,
         best erDaabBest mein). Kisi site se
         copy nahi. English mode mein angrezi,
         Hindi leak nahi. */
      var ER_DAAB_TABS = [["daab", "दाब व पास्कल", "Pressure & Pascal"], ["utplavan", "उत्प्लावन व आर्किमिडीज़", "Buoyancy & Archimedes"], ["ghanatva", "घनत्व व तैरना", "Density & Floating"], ["roz", "रोज़ के उपयोग", "Daily-Life Uses"]];
      var ER_DAAB = {"daab": [["दाब (pressure) का सूत्र", "Formula for pressure", "दाब = बल ÷ क्षेत्रफल (P = F/A)", "Pressure = force ÷ area (P = F/A)"], ["दाब की SI इकाई", "SI unit of pressure", "pascal (Pa), 1 Pa = 1 N/m²", "pascal (Pa), 1 Pa = 1 N/m²"], ["क्षेत्रफल घटाने से दाब पर असर", "Effect of reducing area on pressure", "उसी बल पर दाब बढ़ जाता है", "Pressure increases for the same force"], ["चाकू की धार तेज़ क्यों रखते हैं", "Why is a knife edge kept sharp", "क्षेत्रफल कम, दाब अधिक — आसानी से कटता है", "Less area, more pressure — cuts easily"], ["कील का सिरा नुकीला क्यों होता है", "Why is a nail tip pointed", "छोटे क्षेत्रफल पर अधिक दाब पड़ता है", "More pressure on a small area"], ["ऊँट के पैर चौड़े क्यों होते हैं", "Why are a camel's feet broad", "क्षेत्रफल अधिक, दाब कम — रेत में नहीं धँसता", "More area, less pressure — does not sink in sand"], ["बर्फ़ पर चलते समय लेटने की सलाह क्यों", "Why lie flat while crossing thin ice", "वज़न बड़े क्षेत्रफल पर फैलता है, दाब घटता है", "Weight spreads over more area, pressure falls"], ["तरल में गहराई पर दाब का सूत्र", "Pressure at a depth in a liquid", "P = hρg (गहराई × घनत्व × g)", "P = hρg (depth × density × g)"], ["बाँध की दीवार नीचे मोटी क्यों होती है", "Why is a dam wall thicker at the bottom", "गहराई के साथ पानी का दाब बढ़ता है", "Water pressure increases with depth"], ["पास्कल का नियम क्या कहता है", "What does Pascal's law say", "बंद तरल पर दाब सब दिशाओं में बराबर फैलता है", "Pressure on an enclosed fluid spreads equally in all directions"], ["Hydraulic lift किस नियम पर चलता है", "Hydraulic lift works on which law", "पास्कल के नियम पर", "Pascal's law"], ["गाड़ी के hydraulic brake का सिद्धांत", "Principle of hydraulic car brakes", "पास्कल का नियम — दाब बराबर पहुँचता है", "Pascal's law — pressure is transmitted equally"], ["समुद्र तल पर वायुमंडलीय दाब", "Atmospheric pressure at sea level", "लगभग 1.01×10⁵ Pa (1 atm)", "About 1.01×10⁵ Pa (1 atm)"], ["1 atm कितने mm पारे के बराबर है", "1 atm equals how many mm of mercury", "760 mm Hg के बराबर", "Equal to 760 mm Hg"], ["वायुदाब नापने का यंत्र", "Instrument to measure air pressure", "Barometer (वायुदाबमापी)", "Barometer"]], "utplavan": [["उत्प्लावन बल (buoyant force) किस दिशा में लगता है", "Direction of the buoyant force", "ऊपर की ओर, भार के विपरीत", "Upward, opposite to weight"], ["आर्किमिडीज़ का सिद्धांत क्या कहता है", "What does Archimedes' principle say", "उत्प्लावन = हटाए गए तरल का भार", "Buoyancy = weight of fluid displaced"], ["उत्प्लावन बल का सूत्र", "Formula for buoyant force", "F = ρVg (घनत्व × आयतन × g)", "F = ρVg (density × volume × g)"], ["उत्प्लावन किन बातों पर निर्भर करता है", "Buoyancy depends on what", "तरल का घनत्व और डूबा आयतन", "Fluid density and submerged volume"], ["पानी में वस्तु हल्की क्यों लगती है", "Why does a body feel lighter in water", "उत्प्लावन भार का कुछ हिस्सा संभालता है", "Buoyancy supports part of the weight"], ["आभासी भार का सूत्र (तरल में)", "Apparent weight in a fluid", "आभासी भार = असली भार − उत्प्लावन", "Apparent weight = true weight − buoyancy"], ["आर्किमिडीज़ कहाँ के वैज्ञानिक थे", "Archimedes was from where", "Syracuse, प्राचीन यूनान के", "Syracuse, ancient Greece"], ["तैरती वस्तु के लिए शर्त", "Condition for a floating body", "उत्प्लावन = वस्तु का भार", "Buoyancy = weight of the body"], ["डूबती वस्तु के लिए शर्त", "Condition for a sinking body", "भार > अधिकतम उत्प्लावन", "Weight > maximum buoyancy"], ["Hydrometer किस सिद्धांत पर चलता है", "Hydrometer works on which principle", "आर्किमिडीज़ के सिद्धांत पर — तरल का घनत्व नापता है", "Archimedes' principle — measures liquid density"], ["Lactometer से क्या नापते हैं", "What does a lactometer measure", "दूध की शुद्धता (घनत्व से)", "Purity of milk (by density)"], ["समुद्री पानी में तैरना आसान क्यों है", "Why is floating easier in sea water", "खारे पानी का घनत्व अधिक, उत्प्लावन अधिक", "Salt water is denser, so buoyancy is greater"], ["Dead Sea में लोग बिना तैरे क्यों तैरते हैं", "Why do people float in the Dead Sea", "पानी अत्यधिक खारा व घना है", "The water is extremely salty and dense"], ["उत्प्लावन केंद्र (centre of buoyancy) क्या है", "What is the centre of buoyancy", "हटाए गए तरल के गुरुत्व केंद्र का बिंदु", "Centre of gravity of the displaced fluid"], ["वस्तु का आकार बदलने से उत्प्लावन", "Effect of changing shape on buoyancy", "डूबा आयतन वही रहे तो उत्प्लावन वही रहता है", "Same submerged volume means same buoyancy"]], "ghanatva": [["घनत्व (density) का सूत्र", "Formula for density", "घनत्व = द्रव्यमान ÷ आयतन", "Density = mass ÷ volume"], ["घनत्व की SI इकाई", "SI unit of density", "kg/m³", "kg/m³"], ["पानी का घनत्व कितना है", "Density of water", "1000 kg/m³ (1 g/cm³)", "1000 kg/m³ (1 g/cm³)"], ["पानी का घनत्व सबसे अधिक किस ताप पर", "Water is densest at which temperature", "4°C पर सबसे अधिक", "Maximum at 4°C"], ["बर्फ़ पानी पर क्यों तैरती है", "Why does ice float on water", "बर्फ़ का घनत्व पानी से कम है", "Ice is less dense than water"], ["हिमखंड (iceberg) का कितना हिस्सा डूबा रहता है", "How much of an iceberg stays submerged", "लगभग 90% हिस्सा पानी के नीचे", "About 90% below the surface"], ["लोहा पानी में क्यों डूबता है", "Why does iron sink in water", "लोहे का घनत्व पानी से अधिक है", "Iron is denser than water"], ["लकड़ी पानी पर क्यों तैरती है", "Why does wood float on water", "लकड़ी का घनत्व पानी से कम है", "Wood is less dense than water"], ["जहाज़ लोहे का होकर भी क्यों तैरता है", "Why does an iron ship float", "खोखला आकार औसत घनत्व घटा देता है", "Hollow shape lowers average density"], ["आपेक्षिक घनत्व (relative density) क्या है", "What is relative density", "पदार्थ का घनत्व ÷ पानी का घनत्व, इकाई नहीं", "Density of substance ÷ density of water, no unit"], ["पारे का घनत्व पानी की तुलना में", "Density of mercury compared with water", "लगभग 13.6 गुना अधिक", "About 13.6 times greater"], ["तेल पानी के ऊपर क्यों रहता है", "Why does oil stay above water", "तेल का घनत्व पानी से कम है", "Oil is less dense than water"], ["अंडा नमक वाले पानी में क्यों तैरता है", "Why does an egg float in salt water", "नमक से पानी का घनत्व बढ़ जाता है", "Salt increases the water's density"], ["पानी से हल्की वस्तु का आपेक्षिक घनत्व", "Relative density of a body lighter than water", "1 से कम होता है", "Less than 1"], ["सबसे घना ज्ञात तत्व कौन सा है", "Densest known element", "Osmium सबसे घना तत्व है", "Osmium is the densest element"]], "roz": [["पनडुब्बी (submarine) ऊपर-नीचे कैसे होती है", "How does a submarine rise and dive", "Ballast tank में पानी भरकर या निकालकर", "By filling or emptying ballast tanks"], ["गर्म हवा का गुब्बारा क्यों उठता है", "Why does a hot-air balloon rise", "गर्म हवा हल्की होती है, उत्प्लावन भार से अधिक", "Hot air is lighter, buoyancy exceeds weight"], ["हवाई जहाज़ के पंखों पर lift किससे बनती है", "Lift on aeroplane wings comes from", "पंख के ऊपर-नीचे दाब का अंतर", "Pressure difference above and below the wing"], ["Bernoulli का सिद्धांत क्या कहता है", "What does Bernoulli's principle say", "तेज़ बहाव वाली जगह दाब कम होता है", "Faster flow means lower pressure"], ["पीने की straw कैसे काम करती है", "How does a drinking straw work", "मुँह का दाब घटता है, वायुदाब पेय ऊपर धकेलता है", "Mouth pressure drops, air pressure pushes drink up"], ["Syringe में दवा कैसे भरती है", "How does medicine fill a syringe", "Piston खींचने से दाब घटता है, दवा अंदर आती है", "Pulling piston lowers pressure, medicine enters"], ["ऊँचाई पर कान क्यों बंद से लगते हैं", "Why do ears pop at altitude", "बाहर का वायुदाब घट जाता है", "Outside air pressure decreases"], ["पहाड़ पर खाना देर से क्यों पकता है", "Why does food cook slowly on hills", "दाब कम, पानी का क्वथनांक घट जाता है", "Lower pressure lowers water's boiling point"], ["Pressure cooker में खाना जल्दी क्यों पकता है", "Why does a pressure cooker cook fast", "दाब अधिक, क्वथनांक बढ़ जाता है", "Higher pressure raises the boiling point"], ["गाड़ी के टायर में हवा का दाब क्यों ज़रूरी है", "Why does tyre air pressure matter", "सही दाब से पकड़ व ईंधन बचत ठीक रहती है", "Correct pressure keeps grip and fuel use right"], ["पानी की टंकी ऊँची क्यों रखते हैं", "Why is a water tank kept high", "ऊँचाई से नल में दाब अधिक मिलता है", "Height gives more pressure at the tap"], ["रक्तचाप (blood pressure) किसमें नापते हैं", "Blood pressure is measured in", "mm Hg में नापते हैं", "Measured in mm Hg"], ["सामान्य रक्तचाप कितना माना जाता है", "Normal blood pressure is taken as", "लगभग 120/80 mm Hg", "About 120/80 mm Hg"], ["मछली पानी में ऊपर-नीचे कैसे होती है", "How does a fish move up and down", "Swim bladder में गैस घटा-बढ़ाकर", "By adjusting gas in the swim bladder"], ["नाव में अधिक सामान लादने से क्या होता है", "What happens if a boat is overloaded", "नाव अधिक डूबती है, किनारा पानी के पास आता है", "Boat sits lower, edge nears the water"]]};
      function erDaabState() {
        if (!window.__erDaab) window.__erDaab = { tab: "daab", quiz: null };
        return window.__erDaab;
      }
      function erDaabBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erDaabBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erDaabQuizMake(tab) {
        var list = ER_DAAB[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erDaabQuizHtml() {
        var st = erDaabState(), qz = st.quiz;
        if (!qz) {
          var best = erDaabBest();
          return '<button type="button" data-daab-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-daab-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-daab-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erDaabHtml() {
        var st = erDaabState();
        var tabs = ER_DAAB_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-daab-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_DAAB[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-daab-card" data-home-extra aria-label="' +
          erST("🌊 दाब-उत्प्लावन केंद्र", "Pressure & Buoyancy Centre") + '">' +
          "<h2>" + erST("🌊 दाब-उत्प्लावन केंद्र", "Pressure & Buoyancy Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में दाब, पास्कल व आर्किमिडीज़ के सिद्धांत और घनत्व सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Pressure, Pascal and Archimedes principles and density are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-daab-quiz" style="margin-top:14px">' +
          erDaabQuizHtml() + "</div></section>";
      }
      function erDaabRefresh() {
        var card = document.getElementById("er-daab-card");
        if (card) card.outerHTML = erDaabHtml();
      }
      function erDaabQuizStart() {
        var st = erDaabState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erDaabQuizMake(st.tab) };
        erDaabRefresh();
      }
      function erDaabQuizAnswer(val) {
        var st = erDaabState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erDaabBest()) {
            try {
              localStorage.setItem("erDaabBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erDaabQuizMake(st.tab);
        erDaabRefresh();
      }
      function erDaabQuizStop() {
        erDaabState().quiz = null;
        erDaabRefresh();
      }
      /* Saral machine kendra (14 Dec 2026):
         site par "ghirni" aur "uttolak" shabd
         ek bhi baar nahi the, jabki SSC/
         Railway GS mein lever ki shreniyan,
         ghirni, dhalan-painch aur karya-shakti
         ke sootra seedhe poochhe jate hain
         (research: kai sources; 6 saral
         machine, MA = bhaar/aayas, 1 hp =
         746 W) — 60 tathya 4 samoohon mein +
         chhipaakar abhyaas (streak, best
         erYantraBest mein). Kisi site se copy
         nahi. English mode mein angrezi,
         Hindi leak nahi. */
      var ER_YANTRA_TABS = [["uttolak", "उत्तोलक (Lever)", "Levers"], ["ghirni", "घिरनी व पहिया-धुरी", "Pulley & Wheel-Axle"], ["dhalan", "ढलान, पेंच व कीलक", "Incline, Screw & Wedge"], ["karya", "कार्य, शक्ति व दक्षता", "Work, Power & Efficiency"]];
      var ER_YANTRA = {"uttolak": [["सरल मशीनें कुल कितनी मानी जाती हैं", "How many simple machines are there", "छह — उत्तोलक, घिरनी, पहिया-धुरी, ढलान, कीलक, पेंच", "Six — lever, pulley, wheel-axle, incline, wedge, screw"], ["उत्तोलक (lever) किसे कहते हैं", "What is a lever", "नियत बिंदु (आलंब) पर घूमने वाली दृढ़ छड़", "A rigid bar turning about a fixed fulcrum"], ["आलंब (fulcrum) क्या होता है", "What is the fulcrum", "वह नियत बिंदु जिसके चारों ओर छड़ घूमती है", "The fixed point about which the bar turns"], ["उत्तोलक का संतुलन नियम", "Balance rule of a lever", "आयास × आयास-भुजा = भार × भार-भुजा", "Effort × effort arm = load × load arm"], ["प्रथम श्रेणी उत्तोलक में बीच में क्या होता है", "In a first-class lever, what is in the middle", "आलंब बीच में होता है", "The fulcrum is in the middle"], ["प्रथम श्रेणी उत्तोलक का उदाहरण", "Example of a first-class lever", "झूला-तराज़ू (seesaw), कैंची, प्लास", "Seesaw, scissors, pliers"], ["द्वितीय श्रेणी उत्तोलक में बीच में क्या होता है", "In a second-class lever, what is in the middle", "भार बीच में होता है", "The load is in the middle"], ["द्वितीय श्रेणी उत्तोलक का उदाहरण", "Example of a second-class lever", "ठेला-गाड़ी (wheelbarrow), सरौता, बोतल-खोलनी", "Wheelbarrow, nutcracker, bottle opener"], ["तृतीय श्रेणी उत्तोलक में बीच में क्या होता है", "In a third-class lever, what is in the middle", "आयास बीच में होता है", "The effort is in the middle"], ["तृतीय श्रेणी उत्तोलक का उदाहरण", "Example of a third-class lever", "चिमटी (tweezers), झाड़ू, मछली पकड़ने की छड़", "Tweezers, broom, fishing rod"], ["किस श्रेणी का यांत्रिक लाभ हमेशा 1 से अधिक होता है", "Which lever class always has MA above 1", "द्वितीय श्रेणी का", "The second class"], ["किस श्रेणी का यांत्रिक लाभ हमेशा 1 से कम होता है", "Which lever class always has MA below 1", "तृतीय श्रेणी का — गति व पहुँच बढ़ती है", "The third class — it gains speed and reach"], ["यांत्रिक लाभ (mechanical advantage) का सूत्र", "Formula for mechanical advantage", "यांत्रिक लाभ = भार ÷ आयास", "MA = load ÷ effort"], ["लंबा हैंडल वाली रिंच क्यों आसान पड़ती है", "Why does a long-handled wrench help", "आयास-भुजा लंबी, कम बल में अधिक घूर्णन", "Longer effort arm gives more turning effect for less force"], ["मानव बाँह (forearm) किस श्रेणी का उत्तोलक है", "Human forearm is which lever class", "तृतीय श्रेणी — कोहनी आलंब, मांसपेशी बीच में", "Third class — elbow fulcrum, muscle in the middle"]], "ghirni": [["घिरनी (pulley) क्या होती है", "What is a pulley", "खाँचेदार पहिया जिस पर रस्सी चलती है", "A grooved wheel with a rope over it"], ["नियत घिरनी (fixed pulley) का यांत्रिक लाभ", "MA of a single fixed pulley", "1 — केवल बल की दिशा बदलती है", "1 — it only changes direction of force"], ["नियत घिरनी का रोज़ का उदाहरण", "Daily example of a fixed pulley", "झंडे का खंभा, कुएँ पर रस्सी खींचना", "Flagpole, drawing water from a well"], ["चल घिरनी (movable pulley) का यांत्रिक लाभ", "MA of a single movable pulley", "लगभग 2 — भार दो रस्सियों में बँटता है", "About 2 — load shared by two rope strands"], ["घिरनी-तंत्र का यांत्रिक लाभ किस पर निर्भर है", "Pulley system MA depends on what", "भार संभालने वाली रस्सी-शाखाओं की संख्या पर", "Number of rope strands supporting the load"], ["क्रेन में घिरनियों का समूह क्यों लगता है", "Why do cranes use pulley blocks", "भारी भार कम बल से उठाने के लिए", "To lift heavy loads with less force"], ["पहिया-धुरी (wheel and axle) का उदाहरण", "Example of wheel and axle", "दरवाज़े का हैंडल, स्टीयरिंग, नल की टोंटी", "Door knob, steering wheel, tap"], ["पहिया-धुरी का यांत्रिक लाभ", "MA of wheel and axle", "पहिए की त्रिज्या ÷ धुरी की त्रिज्या", "Wheel radius ÷ axle radius"], ["बड़ा स्टीयरिंग पहिया घुमाना आसान क्यों है", "Why is a big steering wheel easier", "त्रिज्या अधिक, यांत्रिक लाभ अधिक", "Larger radius gives greater MA"], ["पेचकस (screwdriver) किस सरल मशीन का रूप है", "A screwdriver is which simple machine", "पहिया-धुरी — मोटा हैंडल पहिया, पतली छड़ धुरी", "Wheel and axle — handle is wheel, shaft is axle"], ["साइकिल के पैडल किस सिद्धांत पर हैं", "Bicycle pedals work on which principle", "पहिया-धुरी — पैडल-क्रैंक पहिए जैसा", "Wheel and axle — pedal crank acts like the wheel"], ["कुएँ की गरारी (windlass) क्या है", "What is a well windlass", "पहिया-धुरी — हैंडल घुमाने से रस्सी लिपटती है", "Wheel and axle — turning handle winds the rope"], ["घिरनी में घर्षण बढ़ने से क्या होता है", "Effect of friction in a pulley", "दक्षता घटती है, अधिक बल लगाना पड़ता है", "Efficiency falls, more force is needed"], ["लिफ्ट में घिरनी-तंत्र क्यों होता है", "Why do lifts use pulley systems", "केबिन का भार संतुलित कर मोटर का बोझ घटाने", "To balance cabin weight and ease the motor"], ["रस्सी खींचने की दूरी बढ़ने पर बल पर असर", "Pulling more rope does what to force", "बल घटता है — बल के बदले दूरी देनी पड़ती है", "Force falls — distance is traded for force"]], "dhalan": [["ढलान (inclined plane) क्या होता है", "What is an inclined plane", "तिरछी समतल सतह — रैंप या चढ़ाई वाला रास्ता", "A slanted flat surface — ramp or sloping path"], ["ढलान से भारी सामान चढ़ाना आसान क्यों है", "Why does a ramp ease lifting loads", "कम बल लगता है, पर दूरी अधिक चलनी पड़ती है", "Less force needed, but over a longer distance"], ["ढलान का यांत्रिक लाभ", "MA of an inclined plane", "ढलान की लंबाई ÷ ऊँचाई", "Slope length ÷ height"], ["पहाड़ी सड़कें घुमावदार क्यों बनती हैं", "Why do hill roads zigzag", "ढलान लंबा व हल्का हो जाता है, चढ़ाई आसान", "Slope becomes longer and gentler, climb easier"], ["पेंच (screw) किसका रूप है", "A screw is a form of which machine", "ढलान का — बेलन पर लिपटा हुआ ढलान", "Inclined plane wrapped around a cylinder"], ["पेंच का रोज़ का उदाहरण", "Daily example of a screw", "बोल्ट, बोतल का ढक्कन, कार जैक", "Bolt, jar lid, car jack"], ["पेंच की चूड़ी (thread) पास-पास होने से असर", "Effect of closely spaced screw threads", "यांत्रिक लाभ बढ़ता है, घुमाना आसान पड़ता है", "MA increases, turning becomes easier"], ["कीलक (wedge) क्या होता है", "What is a wedge", "दो ढलानों से बनी नुकीली आकृति", "A pointed shape made of two inclined planes"], ["कीलक के उदाहरण", "Examples of a wedge", "कुल्हाड़ी, चाकू, छेनी, कील", "Axe, knife, chisel, nail"], ["कुल्हाड़ी लकड़ी कैसे फाड़ती है", "How does an axe split wood", "कीलक बल को बगल की ओर फैलाकर फाड़ता है", "Wedge spreads force sideways to split"], ["चाकू की धार पतली क्यों रखते हैं", "Why is a knife edge kept thin", "कीलक पतला, यांत्रिक लाभ अधिक, कटाई आसान", "Thinner wedge, greater MA, easier cutting"], ["सीढ़ी किस सरल मशीन का रूप है", "Stairs are a form of which machine", "ढलान का — छोटे-छोटे कदमों में बँटा ढलान", "Inclined plane split into small steps"], ["दरवाज़ा रोकने वाला गुटका (doorstop) क्या है", "A doorstop is which machine", "कीलक — दरवाज़े के नीचे फँसकर रोकता है", "A wedge that jams under the door"], ["सरल मशीन ऊर्जा पैदा करती है क्या", "Does a simple machine create energy", "नहीं — केवल बल की दिशा या मात्रा बदलती है", "No — it only changes force direction or size"], ["दो या अधिक सरल मशीनों का मेल क्या कहलाता है", "Combination of simple machines is called", "संयुक्त मशीन (compound machine), जैसे साइकिल", "Compound machine, such as a bicycle"]], "karya": [["कार्य (work) का सूत्र", "Formula for work", "कार्य = बल × विस्थापन (W = F × d)", "Work = force × displacement (W = F × d)"], ["कार्य की SI इकाई", "SI unit of work", "जूल (J), 1 J = 1 N·m", "Joule (J), 1 J = 1 N·m"], ["दीवार धकेलने पर कार्य कितना होता है", "Work done pushing an unmoving wall", "शून्य — विस्थापन नहीं हुआ", "Zero — there is no displacement"], ["गतिज ऊर्जा (kinetic energy) का सूत्र", "Formula for kinetic energy", "KE = ½mv²", "KE = ½mv²"], ["स्थितिज ऊर्जा (potential energy) का सूत्र", "Formula for potential energy", "PE = mgh", "PE = mgh"], ["शक्ति (power) किसे कहते हैं", "What is power", "कार्य करने की दर — प्रति सेकंड कार्य", "Rate of doing work — work per second"], ["शक्ति का सूत्र", "Formula for power", "शक्ति = कार्य ÷ समय (P = W/t)", "Power = work ÷ time (P = W/t)"], ["शक्ति की SI इकाई", "SI unit of power", "वाट (W), 1 W = 1 J/s", "Watt (W), 1 W = 1 J/s"], ["1 अश्वशक्ति (horsepower) कितने वाट है", "1 horsepower equals how many watts", "लगभग 746 वाट", "About 746 watts"], ["शक्ति का दूसरा सूत्र (बल व वेग से)", "Power from force and velocity", "P = F × v", "P = F × v"], ["दक्षता (efficiency) का सूत्र", "Formula for efficiency", "दक्षता = उपयोगी कार्य ÷ कुल कार्य × 100%", "Efficiency = useful work ÷ total work × 100%"], ["कोई मशीन 100% दक्ष क्यों नहीं होती", "Why is no machine 100% efficient", "घर्षण व ऊष्मा में ऊर्जा नष्ट होती है", "Energy is lost to friction and heat"], ["1 kWh कितने जूल के बराबर है", "1 kWh equals how many joules", "3.6 × 10⁶ जूल", "3.6 × 10⁶ joules"], ["ऊर्जा संरक्षण का नियम क्या कहता है", "Law of conservation of energy", "ऊर्जा न बनती है न नष्ट होती, केवल रूप बदलती है", "Energy is neither created nor destroyed, only transformed"], ["तेज़ दौड़ने वाले की शक्ति अधिक क्यों मानी जाती है", "Why does a fast runner show more power", "वही कार्य कम समय में करता है", "Same work done in less time"]]};
      function erYantraState() {
        if (!window.__erYantra) window.__erYantra = { tab: "uttolak", quiz: null };
        return window.__erYantra;
      }
      function erYantraBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erYantraBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erYantraQuizMake(tab) {
        var list = ER_YANTRA[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erYantraQuizHtml() {
        var st = erYantraState(), qz = st.quiz;
        if (!qz) {
          var best = erYantraBest();
          return '<button type="button" data-yantra-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-yantra-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-yantra-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erYantraHtml() {
        var st = erYantraState();
        var tabs = ER_YANTRA_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-yantra-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_YANTRA[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-yantra-card" data-home-extra aria-label="' +
          erST("⚙️ सरल मशीन केंद्र", "Simple Machines Centre") + '">' +
          "<h2>" + erST("⚙️ सरल मशीन केंद्र", "Simple Machines Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में उत्तोलक की श्रेणियाँ, घिरनी, ढलान-पेंच और कार्य-शक्ति के सूत्र सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Lever classes, pulleys, incline and screw, and work-power formulas are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-yantra-quiz" style="margin-top:14px">' +
          erYantraQuizHtml() + "</div></section>";
      }
      function erYantraRefresh() {
        var card = document.getElementById("er-yantra-card");
        if (card) card.outerHTML = erYantraHtml();
      }
      function erYantraQuizStart() {
        var st = erYantraState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erYantraQuizMake(st.tab) };
        erYantraRefresh();
      }
      function erYantraQuizAnswer(val) {
        var st = erYantraState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erYantraBest()) {
            try {
              localStorage.setItem("erYantraBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erYantraQuizMake(st.tab);
        erYantraRefresh();
      }
      function erYantraQuizStop() {
        erYantraState().quiz = null;
        erYantraRefresh();
      }
      /* Vidyut-chumbakatva kendra (14 Dec 2026):
         site par "transformer", "generator",
         "fuse" aur "ampere" shabd ek bhi baar
         nahi the, jabki SSC/Railway GS mein
         Ohm niyam, shreni-samanantar kram,
         Fleming niyam aur motor-generator-
         transformer seedhe poochhe jate hain
         (research: kai sources; V = IR,
         P = VI, F = BIL, Vs/Vp = Ns/Np) —
         60 tathya 4 samoohon mein +
         chhipaakar abhyaas (streak, best
         erBijliBest mein). Kisi site se copy
         nahi. English mode mein angrezi,
         Hindi leak nahi. */
      var ER_BIJLI_TABS = [["dhara", "धारा व ओम नियम", "Current & Ohm's Law"], ["paripath", "परिपथ, शक्ति व ऊष्मा", "Circuits, Power & Heat"], ["chumbak", "चुंबकत्व", "Magnetism"], ["upkaran", "मोटर, जनरेटर व सुरक्षा", "Motor, Generator & Safety"]];
      var ER_BIJLI = {"dhara": [["विद्युत धारा किसे कहते हैं", "What is electric current", "आवेश के प्रवाह की दर, I = Q/t", "Rate of flow of charge, I = Q/t"], ["धारा की SI इकाई क्या है", "SI unit of current", "एम्पियर (A)", "Ampere (A)"], ["विभवांतर की SI इकाई क्या है", "SI unit of potential difference", "वोल्ट (V)", "Volt (V)"], ["प्रतिरोध की SI इकाई क्या है", "SI unit of resistance", "ओम (Ω)", "Ohm (Ω)"], ["आवेश की SI इकाई क्या है", "SI unit of charge", "कूलॉम (C)", "Coulomb (C)"], ["ओम का नियम क्या है", "What is Ohm's law", "स्थिर ताप पर V = IR", "At constant temperature, V = IR"], ["1 वोल्ट किसके बराबर है", "1 volt equals", "1 जूल प्रति कूलॉम", "1 joule per coulomb"], ["1 एम्पियर किसके बराबर है", "1 ampere equals", "1 कूलॉम प्रति सेकंड", "1 coulomb per second"], ["प्रतिरोध का सूत्र लंबाई-क्षेत्रफल से", "Resistance from length and area", "R = ρL/A", "R = ρL/A"], ["तार लंबा करने से प्रतिरोध पर असर", "Effect of a longer wire on resistance", "प्रतिरोध बढ़ता है", "Resistance increases"], ["तार मोटा करने से प्रतिरोध पर असर", "Effect of a thicker wire on resistance", "प्रतिरोध घटता है", "Resistance decreases"], ["धातु का ताप बढ़ने से प्रतिरोध", "Metal resistance when heated", "सामान्यतः बढ़ता है", "Generally increases"], ["एमीटर परिपथ में कैसे जुड़ता है", "How is an ammeter connected", "श्रेणी में, बहुत कम प्रतिरोध के साथ", "In series, with very low resistance"], ["वोल्टमीटर परिपथ में कैसे जुड़ता है", "How is a voltmeter connected", "समानांतर में, बहुत अधिक प्रतिरोध के साथ", "In parallel, with very high resistance"], ["परंपरागत धारा की दिशा किस ओर मानी जाती है", "Direction of conventional current", "धन आवेश के प्रवाह की ओर", "Direction of positive charge flow"]], "paripath": [["श्रेणी क्रम में कुल प्रतिरोध", "Total resistance in series", "R = R1 + R2 + R3", "R = R1 + R2 + R3"], ["श्रेणी क्रम में हर प्रतिरोधक में क्या समान रहता है", "What stays same in series", "धारा समान, विभव बँटता है", "Current same, voltage divides"], ["समानांतर क्रम में कुल प्रतिरोध का सूत्र", "Total resistance in parallel", "1/R = 1/R1 + 1/R2 + 1/R3", "1/R = 1/R1 + 1/R2 + 1/R3"], ["समानांतर क्रम में हर शाखा में क्या समान रहता है", "What stays same in parallel", "विभव समान, धारा बँटती है", "Voltage same, current divides"], ["घर की वायरिंग किस क्रम में होती है", "House wiring connection", "समानांतर क्रम में", "In parallel"], ["विद्युत शक्ति का मूल सूत्र", "Basic formula for electric power", "P = VI", "P = VI"], ["शक्ति के अन्य दो रूप कौन से हैं", "Other two forms of power", "P = I²R और P = V²/R", "P = I²R and P = V²/R"], ["विद्युत ऊर्जा का सूत्र", "Formula for electric energy", "E = Pt", "E = Pt"], ["जूल ऊष्मा नियम क्या है", "Joule's law of heating", "H = I²Rt", "H = I²Rt"], ["हीटर व इस्त्री किस प्रभाव पर चलते हैं", "Heater and iron work on which effect", "धारा के ऊष्मीय प्रभाव पर", "Heating effect of current"], ["फ्यूज तार की खासियत क्या है", "Special feature of fuse wire", "निम्न गलनांक वाली मिश्रधातु", "Low-melting-point alloy"], ["फ्यूज किस तार में लगता है", "Fuse is placed in which wire", "सजीव (live) तार में श्रेणी में", "In series with the live wire"], ["भूसंपर्कन (earthing) का काम क्या है", "Purpose of earthing", "रिसाव धारा को ज़मीन में भेजकर सुरक्षा", "Sends leakage current to earth for safety"], ["भारत में घरेलू आपूर्ति की आवृत्ति", "Frequency of Indian domestic supply", "50 Hz प्रत्यावर्ती धारा", "50 Hz alternating current"], ["एक यूनिट बिजली किसके बराबर है", "One unit of electricity equals", "1 kWh = 3.6 × 10⁶ जूल", "1 kWh = 3.6 × 10⁶ joules"]], "chumbak": [["चुंबकीय क्षेत्र की SI इकाई क्या है", "SI unit of magnetic field", "टेस्ला (T)", "Tesla (T)"], ["चुंबक के समान ध्रुवों में क्या होता है", "Like poles of magnets", "एक-दूसरे को प्रतिकर्षित करते हैं", "Repel each other"], ["चुंबक के विपरीत ध्रुवों में क्या होता है", "Unlike poles of magnets", "एक-दूसरे को आकर्षित करते हैं", "Attract each other"], ["चुंबकीय क्षेत्र रेखाएँ कहाँ से कहाँ जाती हैं", "Direction of magnetic field lines outside", "बाहर उत्तर ध्रुव से दक्षिण ध्रुव की ओर", "North pole to south pole outside"], ["धारा वाले सीधे तार के चारों ओर क्षेत्र का आकार", "Field shape around a straight current wire", "समकेंद्रीय वृत्त", "Concentric circles"], ["दायाँ-हाथ अंगूठा नियम क्या बताता है", "Right-hand thumb rule gives", "धारा वाले तार के क्षेत्र की दिशा", "Direction of field around a current wire"], ["परिनालिका (solenoid) क्या होती है", "What is a solenoid", "कुंडली के अनेक फेरे वाली नली जैसी रचना", "A coil of many turns like a tube"], ["विद्युत चुंबक मज़बूत कैसे होता है", "How is an electromagnet strengthened", "धारा, फेरे बढ़ाकर व नरम लोहे की क्रोड से", "More current, more turns, soft-iron core"], ["धारा वाले चालक पर बल कब अधिकतम होता है", "Force on current conductor is maximum when", "चालक क्षेत्र के लंबवत हो, F = BIL", "Conductor perpendicular to field, F = BIL"], ["फ्लेमिंग का बायाँ-हाथ नियम किसके लिए है", "Fleming's left-hand rule is for", "मोटर में बल/गति की दिशा", "Force/motion direction in a motor"], ["फ्लेमिंग का दायाँ-हाथ नियम किसके लिए है", "Fleming's right-hand rule is for", "जनरेटर में प्रेरित धारा की दिशा", "Induced current direction in a generator"], ["विद्युत चुंबकीय प्रेरण किसने खोजा", "Who discovered electromagnetic induction", "माइकल फैराडे ने", "Michael Faraday"], ["धारा से चुंबकीय प्रभाव किसने दिखाया", "Who showed magnetic effect of current", "हैंस क्रिश्चियन ओर्स्टेड ने", "Hans Christian Oersted"], ["दिक्सूचक सुई किस दिशा में ठहरती है", "Compass needle settles along", "पृथ्वी के चुंबकीय क्षेत्र की दिशा में", "Earth's magnetic field direction"], ["चुंबक तोड़ने से क्या होता है", "What happens when a magnet is broken", "हर टुकड़ा नया चुंबक बनता है", "Each piece becomes a new magnet"]], "upkaran": [["विद्युत मोटर ऊर्जा का कौन सा रूपांतरण करती है", "Electric motor converts", "विद्युत ऊर्जा को यांत्रिक ऊर्जा में", "Electrical energy into mechanical energy"], ["जनरेटर ऊर्जा का कौन सा रूपांतरण करता है", "Generator converts", "यांत्रिक ऊर्जा को विद्युत ऊर्जा में", "Mechanical energy into electrical energy"], ["जनरेटर किस सिद्धांत पर चलता है", "Generator works on which principle", "विद्युत चुंबकीय प्रेरण पर", "Electromagnetic induction"], ["ट्रांसफॉर्मर किस सिद्धांत पर चलता है", "Transformer works on which principle", "अन्योन्य प्रेरण पर, केवल AC पर", "Mutual induction, only on AC"], ["उच्चायी (step-up) ट्रांसफॉर्मर क्या करता है", "Step-up transformer does what", "वोल्टता बढ़ाता, धारा घटाता है", "Raises voltage, lowers current"], ["अपचायी (step-down) ट्रांसफॉर्मर क्या करता है", "Step-down transformer does what", "वोल्टता घटाता, धारा बढ़ाता है", "Lowers voltage, raises current"], ["ट्रांसफॉर्मर में वोल्टता अनुपात किसके बराबर है", "Transformer voltage ratio equals", "Vs/Vp = Ns/Np (फेरों का अनुपात)", "Vs/Vp = Ns/Np (turns ratio)"], ["लंबी दूरी तक बिजली ऊँची वोल्टता पर क्यों भेजते हैं", "Why transmit power at high voltage", "धारा घटती है, तार में ऊष्मा-हानि कम होती है", "Lower current means less heat loss in wires"], ["DC का पूरा अर्थ क्या है", "DC stands for", "दिष्ट धारा — एक ही दिशा में बहती है", "Direct current — flows one way"], ["AC का पूरा अर्थ क्या है", "AC stands for", "प्रत्यावर्ती धारा — दिशा बदलती रहती है", "Alternating current — reverses direction"], ["बैटरी किस प्रकार की धारा देती है", "Battery supplies which current", "दिष्ट धारा (DC)", "Direct current (DC)"], ["LED का पूरा नाम क्या है", "LED stands for", "Light Emitting Diode", "Light Emitting Diode"], ["घर में लघुपथन (short circuit) कब होता है", "Short circuit happens when", "सजीव व उदासीन तार सीधे छू जाएँ", "Live and neutral wires touch directly"], ["अतिभारण (overloading) किसे कहते हैं", "What is overloading", "एक परिपथ में क्षमता से अधिक उपकरण चलाना", "Running too many appliances on one circuit"], ["बिजली के तारों पर PVC आवरण क्यों होता है", "Why PVC covering on electric wires", "विद्युतरोधी है, झटके से बचाता है", "It insulates and prevents shocks"]]};
      function erBijliState() {
        if (!window.__erBijli) window.__erBijli = { tab: "dhara", quiz: null };
        return window.__erBijli;
      }
      function erBijliBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erBijliBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erBijliQuizMake(tab) {
        var list = ER_BIJLI[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erBijliQuizHtml() {
        var st = erBijliState(), qz = st.quiz;
        if (!qz) {
          var best = erBijliBest();
          return '<button type="button" data-bijli-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-bijli-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-bijli-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erBijliHtml() {
        var st = erBijliState();
        var tabs = ER_BIJLI_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-bijli-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_BIJLI[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-bijli-card" data-home-extra aria-label="' +
          erST("⚡ विद्युत-चुंबकत्व केंद्र", "Electricity & Magnetism Centre") + '">' +
          "<h2>" + erST("⚡ विद्युत-चुंबकत्व केंद्र", "Electricity & Magnetism Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में ओम नियम, श्रेणी-समानांतर क्रम, फ्लेमिंग नियम और मोटर-जनरेटर-ट्रांसफॉर्मर सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Ohm's law, series-parallel circuits, Fleming's rules and motor-generator-transformer are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-bijli-quiz" style="margin-top:14px">' +
          erBijliQuizHtml() + "</div></section>";
      }
      function erBijliRefresh() {
        var card = document.getElementById("er-bijli-card");
        if (card) card.outerHTML = erBijliHtml();
      }
      function erBijliQuizStart() {
        var st = erBijliState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erBijliQuizMake(st.tab) };
        erBijliRefresh();
      }
      function erBijliQuizAnswer(val) {
        var st = erBijliState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erBijliBest()) {
            try {
              localStorage.setItem("erBijliBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erBijliQuizMake(st.tab);
        erBijliRefresh();
      }
      function erBijliQuizStop() {
        erBijliState().quiz = null;
        erBijliRefresh();
      }
      /* Parmanu kendra (14 Dec 2026):
         site par "proton", "neutron",
         "samasthanik" aur "radiodharmi"
         shabd ek bhi baar nahi the,
         jabki SSC/Railway GS mein
         parmanu sanrachna, samasthanik-
         sambharik aur alpha-beta-gamma
         seedhe poochhe jate hain
         (research: kai sources; Z, A,
         2n2, C-14, Co-60) — 60 tathya
         4 samoohon mein + chhipaakar
         abhyaas (streak, best
         erParmanuBest mein). Kisi site
         se copy nahi. English mode
         mein angrezi, Hindi leak nahi. */
      var ER_PARMANU_TABS = [["kan", "कण व परमाणु मॉडल", "Particles & Atomic Models"], ["sankhya", "परमाणु क्रमांक व कोश", "Atomic Number & Shells"], ["samasthanik", "समस्थानिक व समभारिक", "Isotopes & Isobars"], ["vikiran", "रेडियोधर्मिता व उपयोग", "Radioactivity & Uses"]];
      var ER_PARMANU = {"kan": [["परमाणु के केंद्र में क्या होता है", "What is at the centre of an atom", "नाभिक — प्रोटॉन व न्यूट्रॉन", "Nucleus — protons and neutrons"], ["प्रोटॉन पर आवेश कितना होता है", "Charge on a proton", "धनात्मक (+1)", "Positive (+1)"], ["न्यूट्रॉन पर आवेश कितना होता है", "Charge on a neutron", "कोई आवेश नहीं (उदासीन)", "No charge (neutral)"], ["इलेक्ट्रॉन पर आवेश कितना होता है", "Charge on an electron", "ऋणात्मक (−1)", "Negative (−1)"], ["इलेक्ट्रॉन की खोज किसने की", "Who discovered the electron", "जे. जे. थॉमसन ने", "J. J. Thomson"], ["प्रोटॉन की खोज किसने की", "Who discovered the proton", "अर्नेस्ट रदरफोर्ड ने", "Ernest Rutherford"], ["न्यूट्रॉन की खोज किसने की", "Who discovered the neutron", "जेम्स चैडविक ने (1932)", "James Chadwick (1932)"], ["नाभिक की खोज किस प्रयोग से हुई", "Nucleus was found by which experiment", "रदरफोर्ड के स्वर्ण पन्नी प्रयोग से", "Rutherford's gold foil experiment"], ["थॉमसन के मॉडल को क्या कहते हैं", "Thomson's model is called", "प्लम पुडिंग (तरबूज) मॉडल", "Plum pudding model"], ["बोहर मॉडल में इलेक्ट्रॉन कहाँ रहते हैं", "In Bohr model electrons stay in", "निश्चित ऊर्जा कोशों (कक्षाओं) में", "Fixed energy shells (orbits)"], ["प्रोटॉन व न्यूट्रॉन को साथ क्या कहते हैं", "Protons and neutrons together are called", "न्यूक्लिऑन", "Nucleons"], ["इलेक्ट्रॉन का द्रव्यमान प्रोटॉन से कितना", "Electron mass compared to proton", "लगभग 1/1840 गुना", "About 1/1840 of it"], ["सबसे हल्का परमाणु कौन सा है", "Lightest atom is", "हाइड्रोजन का", "Hydrogen"], ["परमाणु का अधिकांश द्रव्यमान कहाँ है", "Most of atom's mass is in", "नाभिक में", "The nucleus"], ["उदासीन परमाणु में इलेक्ट्रॉन कितने होते हैं", "Electrons in a neutral atom equal", "प्रोटॉन की संख्या के बराबर", "The number of protons"]], "sankhya": [["परमाणु क्रमांक (Z) किसके बराबर है", "Atomic number Z equals", "प्रोटॉन की संख्या के", "Number of protons"], ["द्रव्यमान संख्या (A) किसके बराबर है", "Mass number A equals", "प्रोटॉन + न्यूट्रॉन के", "Protons + neutrons"], ["न्यूट्रॉन की संख्या का सूत्र", "Formula for number of neutrons", "A − Z", "A − Z"], ["तत्व की पहचान किससे तय होती है", "Identity of an element is fixed by", "परमाणु क्रमांक (Z) से", "Atomic number (Z)"], ["कोश n में अधिकतम इलेक्ट्रॉन कितने", "Maximum electrons in shell n", "2n²", "2n²"], ["K कोश में अधिकतम इलेक्ट्रॉन", "Maximum electrons in K shell", "2", "2"], ["L कोश में अधिकतम इलेक्ट्रॉन", "Maximum electrons in L shell", "8", "8"], ["M कोश में अधिकतम इलेक्ट्रॉन", "Maximum electrons in M shell", "18", "18"], ["सोडियम (Z=11) का इलेक्ट्रॉन विन्यास", "Electron configuration of sodium (Z=11)", "2, 8, 1", "2, 8, 1"], ["ऑक्सीजन (Z=8) का इलेक्ट्रॉन विन्यास", "Electron configuration of oxygen (Z=8)", "2, 6", "2, 6"], ["कैल्शियम (Z=20) का इलेक्ट्रॉन विन्यास", "Electron configuration of calcium (Z=20)", "2, 8, 8, 2", "2, 8, 8, 2"], ["संयोजकता इलेक्ट्रॉन किस कोश में होते हैं", "Valence electrons are in which shell", "सबसे बाहरी कोश में", "The outermost shell"], ["धनायन कैसे बनता है", "How is a cation formed", "इलेक्ट्रॉन खोने से", "By losing electrons"], ["ऋणायन कैसे बनता है", "How is an anion formed", "इलेक्ट्रॉन पाने से", "By gaining electrons"], ["परमाणु आकार का क्रम कितना है", "Order of size of an atom", "लगभग 10⁻¹⁰ मीटर", "About 10⁻¹⁰ metre"]], "samasthanik": [["समस्थानिक किसे कहते हैं", "What are isotopes", "समान Z, भिन्न A वाले परमाणु", "Same Z, different A"], ["समभारिक किसे कहते हैं", "What are isobars", "समान A, भिन्न Z वाले परमाणु", "Same A, different Z"], ["समन्यूट्रॉनिक किसे कहते हैं", "What are isotones", "समान न्यूट्रॉन संख्या वाले परमाणु", "Same number of neutrons"], ["हाइड्रोजन के समस्थानिक कितने हैं", "How many isotopes of hydrogen", "तीन — प्रोटियम, ड्यूटेरियम, ट्रिटियम", "Three — protium, deuterium, tritium"], ["ड्यूटेरियम में न्यूट्रॉन कितने हैं", "Neutrons in deuterium", "1", "1"], ["ट्रिटियम में न्यूट्रॉन कितने हैं", "Neutrons in tritium", "2", "2"], ["कार्बन-14 का उपयोग किसमें होता है", "Carbon-14 is used in", "जीवाश्मों की आयु ज्ञात करने में", "Dating fossils"], ["कैंसर उपचार में कौन सा समस्थानिक", "Isotope used in cancer treatment", "कोबाल्ट-60", "Cobalt-60"], ["थायरॉयड उपचार में कौन सा समस्थानिक", "Isotope used for thyroid treatment", "आयोडीन-131", "Iodine-131"], ["परमाणु ईंधन में कौन सा यूरेनियम", "Uranium used as nuclear fuel", "यूरेनियम-235", "Uranium-235"], ["समस्थानिकों के रासायनिक गुण कैसे होते हैं", "Chemical properties of isotopes are", "समान होते हैं", "The same"], ["समस्थानिकों में भिन्न क्या होता है", "What differs among isotopes", "न्यूट्रॉन की संख्या व द्रव्यमान", "Neutron number and mass"], ["भारी जल का सूत्र क्या है", "Formula of heavy water", "D₂O", "D₂O"], ["क्लोरीन के समस्थानिक कौन से हैं", "Isotopes of chlorine are", "Cl-35 व Cl-37", "Cl-35 and Cl-37"], ["समभारिक का एक उदाहरण क्या है", "An example of isobars", "आर्गन-40 व कैल्शियम-40", "Argon-40 and calcium-40"]], "vikiran": [["रेडियोधर्मिता की खोज किसने की", "Who discovered radioactivity", "हेनरी बेक्वेरल ने (1896)", "Henri Becquerel (1896)"], ["अल्फा कण क्या होता है", "What is an alpha particle", "हीलियम नाभिक (2 प्रोटॉन, 2 न्यूट्रॉन)", "Helium nucleus (2 protons, 2 neutrons)"], ["बीटा कण क्या होता है", "What is a beta particle", "तेज़ गति वाला इलेक्ट्रॉन", "A fast-moving electron"], ["गामा किरण क्या होती है", "What is a gamma ray", "उच्च ऊर्जा विद्युत-चुंबकीय विकिरण", "High-energy electromagnetic radiation"], ["सबसे अधिक भेदन क्षमता किसकी है", "Highest penetrating power is of", "गामा किरणों की", "Gamma rays"], ["अल्फा कण किससे रुक जाता है", "Alpha particle is stopped by", "कागज़ की शीट से", "A sheet of paper"], ["बीटा कण किससे रुकता है", "Beta particle is stopped by", "एल्युमिनियम की पतली परत से", "A thin aluminium sheet"], ["अर्ध-आयु किसे कहते हैं", "What is half-life", "आधी मात्रा क्षय होने का समय", "Time for half the amount to decay"], ["अल्फा क्षय में Z व A पर असर", "Effect of alpha decay on Z and A", "Z घटता 2, A घटता 4", "Z decreases by 2, A by 4"], ["बीटा क्षय में Z व A पर असर", "Effect of beta decay on Z and A", "Z बढ़ता 1, A अपरिवर्तित", "Z increases by 1, A unchanged"], ["नाभिकीय विखंडन किसे कहते हैं", "What is nuclear fission", "भारी नाभिक का दो हल्के नाभिकों में टूटना", "Heavy nucleus splitting into two lighter nuclei"], ["नाभिकीय संलयन किसे कहते हैं", "What is nuclear fusion", "हल्के नाभिकों का जुड़कर भारी नाभिक बनना", "Light nuclei joining into a heavier nucleus"], ["सूर्य की ऊर्जा किस प्रक्रिया से आती है", "Sun's energy comes from", "नाभिकीय संलयन से", "Nuclear fusion"], ["E = mc² समीकरण किसने दिया", "Who gave E = mc²", "अल्बर्ट आइंस्टीन ने", "Albert Einstein"], ["रेडियोधर्मिता की SI इकाई क्या है", "SI unit of radioactivity", "बेक्वेरल (Bq)", "Becquerel (Bq)"]]};
      function erParmanuState() {
        if (!window.__erParmanu) window.__erParmanu = { tab: "kan", quiz: null };
        return window.__erParmanu;
      }
      function erParmanuBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erParmanuBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erParmanuQuizMake(tab) {
        var list = ER_PARMANU[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erParmanuQuizHtml() {
        var st = erParmanuState(), qz = st.quiz;
        if (!qz) {
          var best = erParmanuBest();
          return '<button type="button" data-parmanu-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-parmanu-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-parmanu-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erParmanuHtml() {
        var st = erParmanuState();
        var tabs = ER_PARMANU_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-parmanu-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_PARMANU[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-parmanu-card" data-home-extra aria-label="' +
          erST("⚛️ परमाणु केंद्र", "Atom Centre") + '">' +
          "<h2>" + erST("⚛️ परमाणु केंद्र", "Atom Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में प्रोटॉन-न्यूट्रॉन, समस्थानिक-समभारिक और रेडियोधर्मिता सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Protons and neutrons, isotopes and isobars, and radioactivity are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-parmanu-quiz" style="margin-top:14px">' +
          erParmanuQuizHtml() + "</div></section>";
      }
      function erParmanuRefresh() {
        var card = document.getElementById("er-parmanu-card");
        if (card) card.outerHTML = erParmanuHtml();
      }
      function erParmanuQuizStart() {
        var st = erParmanuState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erParmanuQuizMake(st.tab) };
        erParmanuRefresh();
      }
      function erParmanuQuizAnswer(val) {
        var st = erParmanuState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erParmanuBest()) {
            try {
              localStorage.setItem("erParmanuBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erParmanuQuizMake(st.tab);
        erParmanuRefresh();
      }
      function erParmanuQuizStop() {
        erParmanuState().quiz = null;
        erParmanuRefresh();
      }
      /* Aavart kendra (14 Dec 2026):
         site par "mendleev", "halogen",
         "utkrisht gas" aur "kshar dhatu"
         shabd ek bhi baar nahi the,
         jabki SSC/Railway GS mein
         samuh-aavart, parivar aur
         pravrittiyaan seedhe poochhe
         jate hain (research: kai
         sources; 118 tatva, 18 samuh,
         7 aavart) — 60 tathya 4
         samoohon mein + chhipaakar
         abhyaas (streak, best
         erAavartBest mein). Kisi site
         se copy nahi. English mode
         mein angrezi, Hindi leak nahi. */
      var ER_AAVART_TABS = [["itihas", "इतिहास व नियम", "History & Laws"], ["samooh", "समूह व परिवार", "Groups & Families"], ["aavart", "आवर्त व ब्लॉक", "Periods & Blocks"], ["pravritti", "प्रवृत्तियाँ व विशेष", "Trends & Special Facts"]];
      var ER_AAVART = {"itihas": [["आधुनिक आवर्त सारणी किस आधार पर बनी है", "Modern periodic table is based on", "परमाणु क्रमांक (Z) के बढ़ते क्रम पर", "Increasing atomic number (Z)"], ["मेंडलीव ने 1869 में तत्व किस आधार पर रखे", "Mendeleev (1869) arranged elements by", "परमाणु द्रव्यमान के बढ़ते क्रम पर", "Increasing atomic mass"], ["आधुनिक आवर्त नियम किसने दिया", "Who gave the modern periodic law", "हेनरी मोस्ले ने (1913)", "Henry Moseley (1913)"], ["आवर्त सारणी में कुल तत्व कितने हैं", "Total elements in the periodic table", "118 तत्व", "118 elements"], ["ऊर्ध्वाधर स्तंभों (समूह) की संख्या कितनी है", "Number of vertical columns (groups)", "18 समूह", "18 groups"], ["क्षैतिज पंक्तियों (आवर्त) की संख्या कितनी है", "Number of horizontal rows (periods)", "7 आवर्त", "7 periods"], ["आवर्त सारणी का पहला तत्व कौन सा है", "First element of the periodic table", "हाइड्रोजन (H, Z = 1)", "Hydrogen (H, Z = 1)"], ["118वाँ (अंतिम) तत्व कौन सा है", "The 118th (last) element is", "ओगानेसन (Og)", "Oganesson (Og)"], ["मेंडलीव ने सारणी में खाली स्थान क्यों छोड़े", "Why did Mendeleev leave gaps", "अज्ञात तत्वों के लिए स्थान रखा", "To leave room for undiscovered elements"], ["एका-एल्युमिनियम बाद में कौन सा तत्व निकला", "Eka-aluminium later turned out to be", "गैलियम (Ga)", "Gallium (Ga)"], ["एका-सिलिकॉन बाद में कौन सा तत्व निकला", "Eka-silicon later turned out to be", "जर्मेनियम (Ge)", "Germanium (Ge)"], ["डोबेराइनर ने तत्वों के लिए क्या नियम दिया", "Dobereiner gave which rule for elements", "त्रिक (Triads) का नियम", "Law of Triads"], ["न्यूलैंड्स का प्रसिद्ध नियम कौन सा है", "Newlands' famous rule is", "अष्टक (Octaves) का नियम", "Law of Octaves"], ["समस्थानिकों को आधुनिक सारणी में स्थान कैसे मिलता है", "Where do isotopes sit in the modern table", "एक ही स्थान पर (समान Z)", "At the same place (same Z)"], ["आधुनिक नियम में गुण किसके आवर्ती फलन हैं", "In the modern law, properties are periodic functions of", "परमाणु क्रमांक के", "Atomic number"]], "samooh": [["समूह 1 के तत्व क्या कहलाते हैं", "Group 1 elements are called", "क्षार धातु (Alkali metals)", "Alkali metals"], ["समूह 2 के तत्व क्या कहलाते हैं", "Group 2 elements are called", "क्षारीय मृदा धातु", "Alkaline earth metals"], ["समूह 17 के तत्व क्या कहलाते हैं", "Group 17 elements are called", "हैलोजन", "Halogens"], ["समूह 18 के तत्व क्या कहलाते हैं", "Group 18 elements are called", "उत्कृष्ट गैस (Noble gases)", "Noble gases"], ["समूह 3 से 12 के तत्व क्या कहलाते हैं", "Groups 3 to 12 elements are called", "संक्रमण धातु", "Transition metals"], ["सोडियम किस समूह में है", "Sodium belongs to which group", "समूह 1 में", "Group 1"], ["कैल्शियम किस समूह में है", "Calcium belongs to which group", "समूह 2 में", "Group 2"], ["क्लोरीन किस समूह में है", "Chlorine belongs to which group", "समूह 17 में", "Group 17"], ["हीलियम किस समूह में है", "Helium belongs to which group", "समूह 18 में", "Group 18"], ["हैलोजन शब्द का अर्थ क्या है", "The word halogen means", "लवण बनाने वाले", "Salt formers"], ["उत्कृष्ट गैसें लगभग अक्रिय क्यों होती हैं", "Why are noble gases almost unreactive", "बाहरी कोश पूर्ण भरा होता है", "Their outer shell is completely filled"], ["क्षार धातुओं के आयन पर आवेश कितना होता है", "Charge on alkali metal ions", "धनात्मक +1", "Positive +1"], ["क्षारीय मृदा धातुओं के आयन पर आवेश", "Charge on alkaline earth metal ions", "धनात्मक +2", "Positive +2"], ["हैलोजन आयन पर आवेश कितना होता है", "Charge on halide ions", "ऋणात्मक −1", "Negative −1"], ["हाइड्रोजन की स्थिति विशेष क्यों है", "Why is hydrogen's position special", "समूह 1 में है, पर क्षार धातु नहीं", "In group 1, but not an alkali metal"]], "aavart": [["पहले आवर्त में कितने तत्व हैं", "How many elements in period 1", "केवल 2 तत्व (H, He)", "Only 2 elements (H, He)"], ["दूसरे व तीसरे आवर्त में प्रत्येक में कितने तत्व", "Elements in each of periods 2 and 3", "8–8 तत्व", "8 elements each"], ["चौथे व पाँचवें आवर्त में प्रत्येक में कितने तत्व", "Elements in each of periods 4 and 5", "18–18 तत्व", "18 elements each"], ["छठे व सातवें आवर्त में प्रत्येक में कितने तत्व", "Elements in each of periods 6 and 7", "32–32 तत्व", "32 elements each"], ["आवर्त संख्या क्या बताती है", "Period number tells us", "कोशों (shells) की संख्या", "The number of shells"], ["s-ब्लॉक में कौन से समूह आते हैं", "Which groups form the s-block", "समूह 1 व 2", "Groups 1 and 2"], ["p-ब्लॉक में कौन से समूह आते हैं", "Which groups form the p-block", "समूह 13 से 18", "Groups 13 to 18"], ["d-ब्लॉक में कौन से समूह आते हैं", "Which groups form the d-block", "समूह 3 से 12", "Groups 3 to 12"], ["f-ब्लॉक में कौन सी श्रेणियाँ आती हैं", "Which series form the f-block", "लैंथेनाइड व एक्टिनाइड", "Lanthanides and actinides"], ["लैंथेनाइड श्रेणी किस आवर्त में है", "Lanthanide series is in which period", "छठे आवर्त में", "Period 6"], ["एक्टिनाइड श्रेणी किस आवर्त में है", "Actinide series is in which period", "सातवें आवर्त में", "Period 7"], ["सबसे हल्की धातु कौन सी है", "The lightest metal is", "लिथियम (Li)", "Lithium (Li)"], ["कमरे के ताप पर द्रव रहने वाली धातु", "Metal liquid at room temperature", "पारा (Hg)", "Mercury (Hg)"], ["कमरे के ताप पर द्रव रहने वाली अधातु", "Non-metal liquid at room temperature", "ब्रोमीन (Br)", "Bromine (Br)"], ["सामान्य रूप से मिलने वाला सबसे भारी प्राकृतिक तत्व", "Heaviest naturally occurring element in common use", "यूरेनियम (U)", "Uranium (U)"]], "pravritti": [["आवर्त में बाएँ से दाएँ जाने पर परमाणु आकार", "Atomic size across a period, left to right", "परमाणु आकार घटता जाता है", "Atomic size decreases"], ["समूह में ऊपर से नीचे जाने पर परमाणु आकार", "Atomic size down a group", "परमाणु आकार बढ़ता जाता है", "Atomic size increases"], ["आवर्त में बाएँ से दाएँ धात्विक गुण", "Metallic character across a period", "धात्विक गुण घटता जाता है", "Metallic character decreases"], ["समूह में ऊपर से नीचे धात्विक गुण", "Metallic character down a group", "धात्विक गुण बढ़ता जाता है", "Metallic character increases"], ["सबसे अधिक विद्युत-ऋणात्मक तत्व कौन सा है", "Most electronegative element is", "फ्लोरीन (F)", "Fluorine (F)"], ["आवर्त में बाएँ से दाएँ विद्युत-ऋणात्मकता", "Electronegativity across a period", "विद्युत-ऋणात्मकता बढ़ती जाती है", "Electronegativity increases"], ["समूह में ऊपर से नीचे विद्युत-ऋणात्मकता", "Electronegativity down a group", "विद्युत-ऋणात्मकता घटती जाती है", "Electronegativity decreases"], ["आवर्त में बाएँ से दाएँ आयनन ऊर्जा", "Ionisation energy across a period", "आयनन ऊर्जा बढ़ती है", "Ionisation energy increases"], ["उपधातु (metalloid) का एक उदाहरण क्या है", "An example of a metalloid", "सिलिकॉन (Si)", "Silicon (Si)"], ["विद्युत की सबसे अच्छी चालक धातु कौन सी है", "Best conducting metal for electricity", "चाँदी (Ag)", "Silver (Ag)"], ["कार्बन का सबसे कठोर प्राकृतिक रूप कौन सा है", "Hardest natural form of carbon", "हीरा (Diamond)", "Diamond"], ["विद्युत चालक अधातु का उदाहरण क्या है", "An example of a conducting non-metal", "ग्रेफाइट (कार्बन)", "Graphite (carbon)"], ["ब्रह्मांड में सबसे प्रचुर तत्व कौन सा है", "Most abundant element in the universe", "हाइड्रोजन", "Hydrogen"], ["भूपर्पटी में सबसे प्रचुर तत्व कौन सा है", "Most abundant element in Earth's crust", "ऑक्सीजन", "Oxygen"], ["भूपर्पटी में सबसे प्रचुर धातु कौन सी है", "Most abundant metal in Earth's crust", "एल्युमिनियम (Al)", "Aluminium (Al)"]]};
      function erAavartState() {
        if (!window.__erAavart) window.__erAavart = { tab: "itihas", quiz: null };
        return window.__erAavart;
      }
      function erAavartBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erAavartBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erAavartQuizMake(tab) {
        var list = ER_AAVART[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erAavartQuizHtml() {
        var st = erAavartState(), qz = st.quiz;
        if (!qz) {
          var best = erAavartBest();
          return '<button type="button" data-aavart-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-aavart-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-aavart-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erAavartHtml() {
        var st = erAavartState();
        var tabs = ER_AAVART_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-aavart-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_AAVART[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-aavart-card" data-home-extra aria-label="' +
          erST("🧪 आवर्त सारणी केंद्र", "Periodic Table Centre") + '">' +
          "<h2>" + erST("🧪 आवर्त सारणी केंद्र", "Periodic Table Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में समूह-आवर्त, हैलोजन-उत्कृष्ट गैस और मेंडलीव-मोस्ले के नियम सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Groups and periods, halogens and noble gases, and the Mendeleev-Moseley laws are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-aavart-quiz" style="margin-top:14px">' +
          erAavartQuizHtml() + "</div></section>";
      }
      function erAavartRefresh() {
        var card = document.getElementById("er-aavart-card");
        if (card) card.outerHTML = erAavartHtml();
      }
      function erAavartQuizStart() {
        var st = erAavartState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erAavartQuizMake(st.tab) };
        erAavartRefresh();
      }
      function erAavartQuizAnswer(val) {
        var st = erAavartState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erAavartBest()) {
            try {
              localStorage.setItem("erAavartBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erAavartQuizMake(st.tab);
        erAavartRefresh();
      }
      function erAavartQuizStop() {
        erAavartState().quiz = null;
        erAavartRefresh();
      }
      /* Sansad kendra (14 Dec 2026):
         site par "loksabha" aur
         "rajyasabha" shabd ek bhi
         baar nahi the, jabki SSC/
         Railway GS mein sadan ki
         sankhya, karyakaal, dhan
         vidheyak aur sanyukt baithak
         seedhe poochhe jate hain
         (research: kai sources;
         550/543, 250/245, 14 din,
         anuchhed 108/110) — 60
         tathya 4 samoohon mein +
         chhipaakar abhyaas (streak,
         best erSansadBest mein).
         Kisi site se copy nahi.
         English mode mein angrezi,
         Hindi leak nahi. */
      var ER_SANSAD_TABS = [["loksabha", "लोकसभा", "Lok Sabha"], ["rajyasabha", "राज्यसभा", "Rajya Sabha"], ["satra", "सत्र व प्रक्रिया", "Sessions & Procedure"], ["vidheyak", "विधेयक व नियम", "Bills & Rules"]];
      var ER_SANSAD = {"loksabha": [["लोकसभा की अधिकतम सदस्य संख्या कितनी है", "Maximum strength of the Lok Sabha", "550 सदस्य", "550 members"], ["राज्यों से लोकसभा में अधिकतम कितने सदस्य", "Maximum Lok Sabha members from states", "530 सदस्य", "530 members"], ["केंद्र शासित प्रदेशों से अधिकतम कितने सदस्य", "Maximum members from Union Territories", "20 सदस्य", "20 members"], ["वर्तमान में लोकसभा के निर्वाचित सदस्य कितने हैं", "Elected Lok Sabha members at present", "543 सदस्य", "543 members"], ["लोकसभा का सामान्य कार्यकाल कितना है", "Normal term of the Lok Sabha", "5 वर्ष", "5 years"], ["लोकसभा सदस्य बनने की न्यूनतम आयु कितनी है", "Minimum age for a Lok Sabha member", "25 वर्ष", "25 years"], ["लोकसभा की अध्यक्षता कौन करता है", "Who presides over the Lok Sabha", "अध्यक्ष (Speaker)", "The Speaker"], ["लोकसभा के सदस्य कैसे चुने जाते हैं", "How are Lok Sabha members chosen", "जनता द्वारा प्रत्यक्ष चुनाव से", "Direct election by voters"], ["आंग्ल-भारतीय मनोनयन किस संशोधन से समाप्त हुआ", "Anglo-Indian nomination ended by which amendment", "104वें संविधान संशोधन (2019) से", "104th Amendment (2019)"], ["लोकसभा को समय से पहले कौन भंग कर सकता है", "Who can dissolve the Lok Sabha early", "राष्ट्रपति", "The President"], ["अविश्वास प्रस्ताव किस सदन में लाया जाता है", "No-confidence motion is moved in which House", "केवल लोकसभा में", "Only in the Lok Sabha"], ["राष्ट्रीय आपातकाल में लोकसभा का कार्यकाल एक बार में कितना बढ़ सकता है", "Lok Sabha term extension at a time in national emergency", "1 वर्ष", "1 year"], ["पहली लोकसभा कब गठित हुई", "First Lok Sabha was constituted in", "1952 में", "1952"], ["लोकसभा अध्यक्ष का चुनाव कौन करता है", "Who elects the Lok Sabha Speaker", "लोकसभा सदस्य अपने बीच से", "Lok Sabha members from among themselves"], ["लोकसभा में सबसे अधिक सीटें किस राज्य की हैं", "State with most Lok Sabha seats", "उत्तर प्रदेश (80 सीटें)", "Uttar Pradesh (80 seats)"]], "rajyasabha": [["राज्यसभा की अधिकतम सदस्य संख्या कितनी है", "Maximum strength of the Rajya Sabha", "250 सदस्य", "250 members"], ["राज्यसभा में निर्वाचित सदस्य अधिकतम कितने हैं", "Maximum elected Rajya Sabha members", "238 सदस्य", "238 members"], ["राज्यसभा में राष्ट्रपति कितने सदस्य मनोनीत करते हैं", "Members nominated by the President to Rajya Sabha", "12 सदस्य", "12 members"], ["वर्तमान में राज्यसभा की कुल सदस्य संख्या कितनी है", "Present total strength of the Rajya Sabha", "245 सदस्य (233 + 12)", "245 members (233 + 12)"], ["राज्यसभा सदस्य का कार्यकाल कितना होता है", "Term of a Rajya Sabha member", "6 वर्ष", "6 years"], ["राज्यसभा के कितने सदस्य हर दो वर्ष में सेवानिवृत्त होते हैं", "Rajya Sabha members retiring every two years", "एक-तिहाई सदस्य", "One-third of members"], ["राज्यसभा सदस्य बनने की न्यूनतम आयु कितनी है", "Minimum age for a Rajya Sabha member", "30 वर्ष", "30 years"], ["राज्यसभा के पदेन सभापति कौन होते हैं", "Ex-officio Chairman of the Rajya Sabha", "उपराष्ट्रपति", "The Vice-President"], ["राज्यसभा की प्रकृति कैसी है", "Nature of the Rajya Sabha", "स्थायी सदन, कभी भंग नहीं होती", "Permanent House, never dissolved"], ["राज्यसभा के निर्वाचित सदस्य कौन चुनते हैं", "Who elects Rajya Sabha members", "राज्यों के निर्वाचित विधायक", "Elected MLAs of states"], ["मनोनीत सदस्य किन क्षेत्रों से लिए जाते हैं", "Nominated members come from which fields", "साहित्य, विज्ञान, कला व समाज सेवा", "Literature, science, art and social service"], ["राज्यसभा में सबसे अधिक सीटें किस राज्य की हैं", "State with most Rajya Sabha seats", "उत्तर प्रदेश (31 सीटें)", "Uttar Pradesh (31 seats)"], ["राज्यसभा के उपसभापति का चुनाव कौन करता है", "Who elects the Rajya Sabha Deputy Chairman", "राज्यसभा सदस्य अपने बीच से", "Rajya Sabha members from among themselves"], ["राज्यसभा की संरचना किस अनुच्छेद में है", "Rajya Sabha composition is in which Article", "अनुच्छेद 80", "Article 80"], ["अखिल भारतीय सेवा बनाने का विशेष अधिकार राज्यसभा को किस अनुच्छेद से है", "Rajya Sabha special power for All India Services is under", "अनुच्छेद 312", "Article 312"]], "satra": [["संसद के एक वर्ष में सामान्यतः कितने सत्र होते हैं", "Sessions of Parliament in a year, normally", "3 सत्र (बजट, मानसून, शीतकालीन)", "3 sessions (Budget, Monsoon, Winter)"], ["संसद का सबसे लंबा सत्र कौन सा है", "Longest session of Parliament", "बजट सत्र", "Budget session"], ["दो सत्रों के बीच अधिकतम अंतराल कितना हो सकता है", "Maximum gap between two sessions", "6 महीने", "6 months"], ["सदन की कार्यवाही के लिए गणपूर्ति (कोरम) कितनी है", "Quorum needed to conduct House business", "कुल सदस्य संख्या का दसवाँ भाग", "One-tenth of total members"], ["प्रश्नकाल कब होता है", "When is Question Hour held", "बैठक के पहले घंटे में", "First hour of the sitting"], ["शून्यकाल सामान्यतः कब शुरू होता है", "Zero Hour normally begins at", "दोपहर 12 बजे, प्रश्नकाल के बाद", "12 noon, after Question Hour"], ["संसद का सत्र कौन बुलाता है", "Who summons a session of Parliament", "राष्ट्रपति (अनुच्छेद 85)", "The President (Article 85)"], ["सत्रावसान (प्रोरोगेशन) कौन करता है", "Who prorogues a session", "राष्ट्रपति द्वारा सत्रावसान होता है", "Prorogation is by the President"], ["बैठक का स्थगन कौन करता है", "Who adjourns a sitting", "पीठासीन अधिकारी", "The presiding officer"], ["राष्ट्रपति का अभिभाषण कब होता है", "President's Address is delivered when", "वर्ष के पहले सत्र व आम चुनाव के बाद", "First session of the year and after general elections"], ["संयुक्त बैठक का प्रावधान किस अनुच्छेद में है", "Joint sitting provision is in which Article", "अनुच्छेद 108", "Article 108"], ["संयुक्त बैठक की अध्यक्षता कौन करता है", "Who presides over a joint sitting", "लोकसभा अध्यक्ष", "Lok Sabha Speaker"], ["संयुक्त बैठक अब तक कितनी बार हुई है", "Joint sittings held so far", "केवल 3 बार (1961, 1978, 2002)", "Only 3 times (1961, 1978, 2002)"], ["स्थगन प्रस्ताव किस सदन में लाया जा सकता है", "Adjournment motion can be moved in", "केवल लोकसभा (स्थगन प्रस्ताव)", "Only the Lok Sabha (adjournment motion)"], ["संसद किससे मिलकर बनती है", "Parliament consists of", "राष्ट्रपति, लोकसभा व राज्यसभा (अनुच्छेद 79)", "President, Lok Sabha and Rajya Sabha (Article 79)"]], "vidheyak": [["धन विधेयक की परिभाषा किस अनुच्छेद में है", "Money Bill is defined in which Article", "अनुच्छेद 110", "Article 110"], ["धन विधेयक कहाँ पेश किया जा सकता है", "Money Bill can be introduced in", "केवल लोकसभा में पेश होता है", "Introduced only in the Lok Sabha"], ["राज्यसभा धन विधेयक कितने दिन में लौटाए", "Rajya Sabha must return a Money Bill within", "14 दिन के भीतर", "Within 14 days"], ["धन विधेयक होने का प्रमाण कौन देता है", "Who certifies a Money Bill", "लोकसभा अध्यक्ष प्रमाणित करते हैं", "Certified by the Lok Sabha Speaker"], ["साधारण विधेयक कहाँ पेश हो सकता है", "Ordinary Bill can be introduced in", "किसी भी सदन में", "Either House"], ["संविधान संशोधन की प्रक्रिया किस अनुच्छेद में है", "Constitutional amendment procedure is in", "अनुच्छेद 368", "Article 368"], ["संयुक्त बैठक किन विधेयकों पर नहीं हो सकती", "Joint sitting cannot be held for which Bills", "धन विधेयक व संविधान संशोधन विधेयक", "Money Bills and Constitutional Amendment Bills"], ["विधेयक पर राष्ट्रपति की स्वीकृति किस अनुच्छेद में है", "President's assent to Bills is under", "अनुच्छेद 111", "Article 111"], ["राष्ट्रपति साधारण विधेयक कितनी बार लौटा सकते हैं", "President can return an ordinary Bill how many times", "केवल एक बार पुनर्विचार हेतु", "Only once, for reconsideration"], ["वार्षिक वित्तीय विवरण (बजट) किस अनुच्छेद में है", "Annual Financial Statement (Budget) is under", "अनुच्छेद 112", "Article 112"], ["अध्यादेश जारी करने की शक्ति किस अनुच्छेद में है", "Ordinance-making power is under which Article", "अनुच्छेद 123", "Article 123"], ["अध्यादेश कब जारी किया जा सकता है", "Ordinance can be issued when", "संसद का सत्र न चल रहा हो", "Parliament is not in session"], ["अध्यादेश को संसद की स्वीकृति कब तक चाहिए", "Ordinance approval by Parliament is needed within", "सत्र शुरू होने के 6 सप्ताह के भीतर", "Within 6 weeks of reassembly"], ["दल-बदल विरोधी कानून किस अनुसूची में है", "Anti-defection law is in which Schedule", "दसवीं अनुसूची", "Tenth Schedule"], ["गैर-सरकारी विधेयक कौन पेश करता है", "Private Member's Bill is introduced by", "मंत्री के अलावा कोई सांसद", "An MP other than a minister"]]};
      function erSansadState() {
        if (!window.__erSansad) window.__erSansad = { tab: "loksabha", quiz: null };
        return window.__erSansad;
      }
      function erSansadBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erSansadBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erSansadQuizMake(tab) {
        var list = ER_SANSAD[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erSansadQuizHtml() {
        var st = erSansadState(), qz = st.quiz;
        if (!qz) {
          var best = erSansadBest();
          return '<button type="button" data-sansad-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-sansad-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-sansad-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erSansadHtml() {
        var st = erSansadState();
        var tabs = ER_SANSAD_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-sansad-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_SANSAD[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-sansad-card" data-home-extra aria-label="' +
          erST("🏛️ संसद केंद्र", "Parliament Centre") + '">' +
          "<h2>" + erST("🏛️ संसद केंद्र", "Parliament Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में लोकसभा-राज्यसभा की संख्या, कार्यकाल और धन विधेयक व संयुक्त बैठक के नियम सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Lok Sabha and Rajya Sabha strength, terms, and the Money Bill and joint sitting rules are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-sansad-quiz" style="margin-top:14px">' +
          erSansadQuizHtml() + "</div></section>";
      }
      function erSansadRefresh() {
        var card = document.getElementById("er-sansad-card");
        if (card) card.outerHTML = erSansadHtml();
      }
      function erSansadQuizStart() {
        var st = erSansadState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erSansadQuizMake(st.tab) };
        erSansadRefresh();
      }
      function erSansadQuizAnswer(val) {
        var st = erSansadState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erSansadBest()) {
            try {
              localStorage.setItem("erSansadBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erSansadQuizMake(st.tab);
        erSansadRefresh();
      }
      function erSansadQuizStop() {
        erSansadState().quiz = null;
        erSansadRefresh();
      }
      /* Nyay kendra (14 Dec 2026):
         site par "nyaypalika" shabd
         0 baar tha, "uchch
         nyayalaya" bhi 0, jabki
         SSC/Railway GS mein
         nyayadhish sankhya,
         sevanivritti aayu, rit aur
         prasiddh mamle seedhe
         poochhe jate hain
         (research: kai sources;
         34, 65/62, 25, anuchhed
         32/124/226) — 60 tathya
         4 samoohon mein +
         chhipaakar abhyaas (streak,
         best erNyayBest mein).
         Kisi site se copy nahi.
         English mode mein angrezi,
         Hindi leak nahi. */
      var ER_NYAY_TABS = [["sarvochch", "सर्वोच्च न्यायालय", "Supreme Court"], ["uchch", "उच्च न्यायालय", "High Courts"], ["rit", "रिट", "Writs"], ["niyam", "शक्तियाँ व मामले", "Powers & Cases"]];
      var ER_NYAY = {"sarvochch": [["सर्वोच्च न्यायालय की वर्तमान स्वीकृत संख्या कितनी है", "Present sanctioned strength of the Supreme Court", "34 न्यायाधीश (मुख्य न्यायाधीश + 33)", "34 judges (CJI + 33)"], ["सर्वोच्च न्यायालय की स्थापना कब हुई", "Supreme Court was established on", "28 जनवरी 1950", "28 January 1950"], ["सर्वोच्च न्यायालय के अनुच्छेद कौन से हैं", "Articles for the Supreme Court", "अनुच्छेद 124 से 147", "Articles 124 to 147"], ["सर्वोच्च न्यायालय न्यायाधीश की सेवानिवृत्ति आयु कितनी है", "Retirement age of a Supreme Court judge", "65 वर्ष", "65 years"], ["भारत के पहले मुख्य न्यायाधीश कौन थे", "First Chief Justice of India", "हीरालाल जे. कानिया", "H. J. Kania"], ["सर्वोच्च न्यायालय के न्यायाधीशों की नियुक्ति कौन करता है", "Who appoints Supreme Court judges", "राष्ट्रपति द्वारा नियुक्ति होती है", "Appointed by the President"], ["न्यायाधीश बनने हेतु उच्च न्यायालय न्यायाधीश का अनुभव कितना चाहिए", "High Court judge experience needed for Supreme Court", "उच्च न्यायालय न्यायाधीश के रूप में 5 वर्ष", "5 years as a High Court judge"], ["न्यायाधीश बनने हेतु वकालत का अनुभव कितना चाहिए", "Advocacy experience needed for Supreme Court judge", "उच्च न्यायालय में अधिवक्ता के रूप में 10 वर्ष", "10 years as a High Court advocate"], ["तीसरी योग्यता के रूप में कौन नियुक्त हो सकता है", "Third qualification route for a Supreme Court judge", "प्रतिष्ठित विधिवेत्ता (राष्ट्रपति की राय में)", "A distinguished jurist (in President's opinion)"], ["सर्वोच्च न्यायालय का मुख्यालय कहाँ है", "Seat of the Supreme Court", "दिल्ली (अनुच्छेद 130)", "Delhi (Article 130)"], ["सर्वोच्च न्यायालय अभिलेख न्यायालय किस अनुच्छेद से है", "Supreme Court is a court of record under", "अनुच्छेद 129", "Article 129"], ["न्यायाधीश को किस आधार पर हटाया जा सकता है", "Ground for removing a Supreme Court judge", "सिद्ध कदाचार या असमर्थता पर संसद द्वारा", "Proved misbehaviour or incapacity, by Parliament"], ["न्यायाधीश त्यागपत्र किसे देता है", "A Supreme Court judge resigns to", "राष्ट्रपति को त्यागपत्र देकर", "By resigning to the President"], ["शुरुआत में सर्वोच्च न्यायालय में कितने न्यायाधीश थे", "Initial strength of the Supreme Court", "8 न्यायाधीश (मुख्य न्यायाधीश + 7)", "8 judges (CJI + 7)"], ["सर्वोच्च न्यायालय कॉलेजियम में मुख्य न्यायाधीश के साथ कितने वरिष्ठ न्यायाधीश होते हैं", "Senior judges with CJI in Supreme Court collegium", "4 वरिष्ठतम न्यायाधीश", "4 senior-most judges"]], "uchch": [["भारत में कुल उच्च न्यायालय कितने हैं", "Total High Courts in India", "25 उच्च न्यायालय", "25 High Courts"], ["उच्च न्यायालयों के अनुच्छेद कौन से हैं", "Articles for High Courts", "अनुच्छेद 214 से 231", "Articles 214 to 231"], ["उच्च न्यायालय न्यायाधीश की सेवानिवृत्ति आयु कितनी है", "Retirement age of a High Court judge", "62 वर्ष", "62 years"], ["सबसे पुराने उच्च न्यायालय कौन से हैं", "Oldest High Courts of India", "कलकत्ता, बंबई और मद्रास (1862)", "Calcutta, Bombay and Madras (1862)"], ["सबसे बड़ा उच्च न्यायालय कौन सा है", "Largest High Court in India", "इलाहाबाद उच्च न्यायालय", "Allahabad High Court"], ["उच्च न्यायालय न्यायाधीश शपथ किसके सामने लेता है", "High Court judge takes oath before", "राज्यपाल के सामने शपथ", "Oath before the Governor"], ["उच्च न्यायालय न्यायाधीशों की नियुक्ति कौन करता है", "Who appoints High Court judges", "राष्ट्रपति नियुक्त करते हैं", "The President appoints them"], ["उच्च न्यायालय न्यायाधीश की योग्यता क्या है", "Qualification for a High Court judge", "न्यायिक पद या वकालत में 10 वर्ष का अनुभव", "10 years in judicial office or advocacy"], ["उच्च न्यायालय अभिलेख न्यायालय किस अनुच्छेद से है", "High Court is a court of record under", "अनुच्छेद 215", "Article 215"], ["अधीनस्थ न्यायालयों पर अधीक्षण किस अनुच्छेद से है", "Supervision over subordinate courts is under", "अनुच्छेद 227", "Article 227"], ["दो राज्यों हेतु साझा उच्च न्यायालय किस अनुच्छेद से बनता है", "Common High Court for states is under", "अनुच्छेद 231", "Article 231"], ["न्यायाधीश का स्थानांतरण किस अनुच्छेद से होता है", "Transfer of a High Court judge is under", "अनुच्छेद 222", "Article 222"], ["अतिरिक्त न्यायाधीश अधिकतम कितने समय हेतु नियुक्त होते हैं", "Additional judges are appointed for at most", "2 वर्ष तक (अनुच्छेद 224)", "Up to 2 years (Article 224)"], ["पंजाब और हरियाणा उच्च न्यायालय कहाँ स्थित है", "Punjab and Haryana High Court is at", "चंडीगढ़ में स्थित है", "Located at Chandigarh"], ["2019 में अलग बना नया उच्च न्यायालय कौन सा है", "High Court separated in 2019", "आंध्र प्रदेश उच्च न्यायालय (2019)", "Andhra Pradesh High Court (2019)"]], "rit": [["रिट कुल कितने प्रकार की होती हैं", "How many types of writs are there", "5 प्रकार की रिट", "5 types of writs"], ["बंदी प्रत्यक्षीकरण (Habeas Corpus) का अर्थ क्या है", "Meaning of Habeas Corpus", "बंदी को सशरीर प्रस्तुत करो", "Produce the detained person in court"], ["परमादेश (Mandamus) का अर्थ क्या है", "Meaning of Mandamus", "हम आदेश देते हैं", "We command"], ["प्रतिषेध (Prohibition) रिट का अर्थ क्या है", "Meaning of Prohibition writ", "कार्यवाही पर रोक / निषेध", "To stop the proceedings"], ["उत्प्रेषण (Certiorari) रिट का अर्थ क्या है", "Meaning of Certiorari writ", "अभिलेख मँगाकर निर्णय रद्द करना", "Quashing an order after calling records"], ["अधिकार पृच्छा (Quo Warranto) का अर्थ क्या है", "Meaning of Quo Warranto", "किस अधिकार से पद धारण किया है", "By what authority is the office held"], ["सर्वोच्च न्यायालय रिट किस अनुच्छेद से जारी करता है", "Supreme Court issues writs under", "अनुच्छेद 32 से रिट", "Writs under Article 32"], ["उच्च न्यायालय रिट किस अनुच्छेद से जारी करता है", "High Court issues writs under", "अनुच्छेद 226 से रिट", "Writs under Article 226"], ["अनुच्छेद 32 को संविधान की आत्मा किसने कहा", "Who called Article 32 the soul of the Constitution", "डॉ. भीमराव अंबेडकर ने", "Dr. B. R. Ambedkar"], ["किस न्यायालय की रिट शक्ति अधिक व्यापक है", "Whose writ power is wider", "उच्च न्यायालय की (अन्य प्रयोजन हेतु भी)", "High Court (for other purposes too)"], ["बंदी प्रत्यक्षीकरण किसके विरुद्ध जारी होती है", "Habeas Corpus is issued against", "अवैध बंदीकरण के विरुद्ध", "Against illegal detention"], ["परमादेश रिट किसे आदेश देती है", "Mandamus orders whom", "लोक अधिकारी को कर्तव्य पालन का आदेश", "Orders a public official to do duty"], ["अधिकार पृच्छा से क्या जाँचा जाता है", "Quo Warranto examines what", "लोक पद धारण की वैधता", "Legality of holding a public office"], ["प्रतिषेध रिट कौन किसे जारी करता है", "Prohibition is issued by whom to whom", "उच्च न्यायालय से अधीनस्थ न्यायालय को", "High Court to a subordinate court"], ["PIL का पूरा नाम क्या है", "Full form of PIL", "जनहित याचिका", "Public Interest Litigation"]], "niyam": [["मूल क्षेत्राधिकार (केंद्र-राज्य विवाद) किस अनुच्छेद में है", "Original jurisdiction (Centre-State disputes) is under", "अनुच्छेद 131", "Article 131"], ["राष्ट्रपति को परामर्श देने की शक्ति किस अनुच्छेद में है", "Advisory power to the President is under", "अनुच्छेद 143", "Article 143"], ["विशेष अनुमति याचिका (SLP) किस अनुच्छेद में है", "Special Leave Petition is under", "अनुच्छेद 136", "Article 136"], ["पूर्ण न्याय हेतु आदेश किस अनुच्छेद से दिया जाता है", "Complete justice orders are under", "अनुच्छेद 142", "Article 142"], ["सर्वोच्च न्यायालय का निर्णय सब पर बाध्यकारी किस अनुच्छेद से है", "Supreme Court law binds all courts under", "अनुच्छेद 141", "Article 141"], ["मूल संरचना का सिद्धांत किस मामले से आया", "Basic structure doctrine came from which case", "केशवानंद भारती मामला (1973)", "Kesavananda Bharati case (1973)"], ["गोलकनाथ मामला किस वर्ष का है", "Golaknath case was in which year", "1967 का गोलकनाथ मामला", "Golaknath case of 1967"], ["मिनर्वा मिल्स मामला किस वर्ष का है", "Minerva Mills case was in which year", "1980 का मिनर्वा मिल्स मामला", "Minerva Mills case of 1980"], ["अनुच्छेद 21 का विस्तार किस प्रसिद्ध मामले से हुआ", "Article 21 was expanded by which famous case", "मेनका गांधी मामला (1978)", "Maneka Gandhi case (1978)"], ["निजता का अधिकार किस मामले से मौलिक अधिकार बना", "Right to privacy became fundamental in which case", "पुट्टस्वामी मामला (2017)", "Puttaswamy case (2017)"], ["NJAC को किस वर्ष रद्द किया गया", "NJAC was struck down in which year", "2015 में NJAC रद्द हुआ", "NJAC struck down in 2015"], ["न्यायिक पुनरावलोकन का मुख्य आधार अनुच्छेद कौन सा है", "Main basis of judicial review is which Article", "अनुच्छेद 13 आधार है", "Article 13 is the basis"], ["अधीनस्थ न्यायालयों के अनुच्छेद कौन से हैं", "Articles for subordinate courts", "अनुच्छेद 233 से 237", "Articles 233 to 237"], ["जिला न्यायाधीश की नियुक्ति कौन करता है", "Who appoints a District Judge", "राज्यपाल, उच्च न्यायालय से परामर्श कर", "Governor, consulting the High Court"], ["लोक अदालत किस अधिनियम के अंतर्गत है", "Lok Adalat is under which Act", "विधिक सेवा प्राधिकरण अधिनियम, 1987", "Legal Services Authorities Act, 1987"]]};
      function erNyayState() {
        if (!window.__erNyay) window.__erNyay = { tab: "sarvochch", quiz: null };
        return window.__erNyay;
      }
      function erNyayBest() {
        try {
          var v = JSON.parse(localStorage.getItem("erNyayBest") || "0");
          return typeof v === "number" ? v : 0;
        } catch (e) { return 0; }
      }
      function erNyayQuizMake(tab) {
        var list = ER_NYAY[tab];
        var idx = Math.floor(Math.random() * list.length);
        var item = list[idx];
        var others = erFmlShuffle(list.filter(function (x, i) {
          return i !== idx;
        }).slice()).slice(0, 3);
        var opts = erFmlShuffle(others.concat([item]).slice());
        return { nameHi: item[0], nameEn: item[1],
          ansHi: item[2], ansEn: item[3],
          optsHi: opts.map(function (o) { return o[2]; }),
          optsEn: opts.map(function (o) { return o[3]; }) };
      }
      function erNyayQuizHtml() {
        var st = erNyayState(), qz = st.quiz;
        if (!qz) {
          var best = erNyayBest();
          return '<button type="button" data-nyay-quiz-start="1" ' +
            'style="min-height:44px;padding:8px 16px;border-radius:999px;' +
            'border:0;background:#f97316;color:#fff;font-weight:700">' +
            erST("छिपाकर अभ्यास शुरू करो", "Start recall practice") +
            "</button>" + (best
              ? ' <span style="color:var(--muted)">' +
                erST("सबसे लंबी streak: ", "Best streak: ") +
                '<b class="num">' + best + "</b></span>" : "");
        }
        var curOpts = erST("hi", "en") === "en" ? qz.cur.optsEn : qz.cur.optsHi;
        var opts = curOpts.map(function (o) {
          return '<button type="button" data-nyay-opt="' + esc(o) + '" ' +
            'style="min-height:44px;padding:8px 12px;border-radius:12px;' +
            'border:1.5px solid var(--line);background:transparent;' +
            'color:inherit;text-align:left;font-weight:700">' + esc(o) + "</button>";
        }).join("");
        var ask = erST("इसका सही विवरण चुनो:", "Choose the correct detail for this:");
        return '<p style="margin:0 0 4px;color:var(--muted)">' + ask +
          '</p><p style="margin:0 0 10px;font-size:1.05rem"><b>' +
          esc(erST(qz.cur.nameHi, qz.cur.nameEn)) + "</b></p>" +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          opts + "</div>" +
          (qz.msg ? '<p style="margin:10px 0 0">' + qz.msg + "</p>" : "") +
          '<p style="margin:10px 0 0;color:var(--muted)">' +
          erST("Score ", "Score ") + '<b class="num">' + qz.score +
          "/" + qz.total + "</b> · streak " +
          '<b class="num">' + qz.streak + "</b> " +
          '<button type="button" data-nyay-quiz-stop="1" ' +
          'style="min-height:36px;padding:4px 12px;border-radius:999px;' +
          'border:1.5px solid var(--line);background:transparent;' +
          'color:inherit">' + erST("बंद करो", "Stop") + "</button></p>";
      }
      function erNyayHtml() {
        var st = erNyayState();
        var tabs = ER_NYAY_TABS.map(function (t) {
          var on = st.tab === t[0];
          return '<button type="button" data-nyay-tab="' + t[0] + '" ' +
            'aria-pressed="' + on + '" style="min-height:44px;padding:8px 12px;' +
            'border-radius:999px;border:1.5px solid ' +
            (on ? "#f97316" : "var(--line)") + ';background:' +
            (on ? "rgba(249,115,22,.12)" : "transparent") +
            ';color:inherit;font-weight:' + (on ? "700" : "400") + '">' +
            erST(t[1], t[2]) + "</button>";
        }).join("");
        var rows = ER_NYAY[st.tab].map(function (r) {
          return '<div style="display:flex;justify-content:space-between;' +
            'gap:12px;padding:7px 2px;border-bottom:1px solid var(--line)">' +
            "<span>" + esc(erST(r[0], r[1])) + "</span>" +
            '<b style="text-align:right">' + esc(erST(r[2], r[3])) + "</b></div>";
        }).join("");
        return '<section class="tb-card" id="er-nyay-card" data-home-extra aria-label="' +
          erST("⚖️ न्यायपालिका केंद्र", "Judiciary Centre") + '">' +
          "<h2>" + erST("⚖️ न्यायपालिका केंद्र", "Judiciary Centre") + "</h2>" +
          '<p style="margin:0 0 10px;color:var(--muted)">' +
          erST("SSC, Railway और अन्य परीक्षाओं में न्यायाधीशों की संख्या, सेवानिवृत्ति आयु, रिट और प्रसिद्ध मामलों के अनुच्छेद सीधे पूछे जाते हैं — रोज़ एक समूह देखो, फिर छिपाकर अभ्यास करो।",
               "Judge strength, retirement ages, writs and famous case Articles are asked directly in SSC, Railway and other exams — glance at one group daily, then practise from memory.") +
          "</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          tabs + "</div>" + rows +
          '<div id="er-nyay-quiz" style="margin-top:14px">' +
          erNyayQuizHtml() + "</div></section>";
      }
      function erNyayRefresh() {
        var card = document.getElementById("er-nyay-card");
        if (card) card.outerHTML = erNyayHtml();
      }
      function erNyayQuizStart() {
        var st = erNyayState();
        st.quiz = { score: 0, total: 0, streak: 0, msg: "",
          cur: erNyayQuizMake(st.tab) };
        erNyayRefresh();
      }
      function erNyayQuizAnswer(val) {
        var st = erNyayState(), qz = st.quiz;
        if (!qz) return;
        qz.total++;
        var ans = erST(qz.cur.ansHi, qz.cur.ansEn);
        if (val === ans) {
          qz.score++; qz.streak++;
          qz.msg = "✅ " + erST("सही!", "Correct!");
          if (qz.streak > erNyayBest()) {
            try {
              localStorage.setItem("erNyayBest", JSON.stringify(qz.streak));
            } catch (e) {}
          }
        } else {
          qz.streak = 0;
          qz.msg = "❌ " + erST("गलत — सही उत्तर: ", "Wrong — correct answer: ") +
            "<b>" + esc(ans) + "</b>";
        }
        qz.cur = erNyayQuizMake(st.tab);
        erNyayRefresh();
      }
      function erNyayQuizStop() {
        erNyayState().quiz = null;
        erNyayRefresh();
      }
      function erReminderHtml() {
        erReminderArm();
        var r = erReminderLoad();
        var st = erTodayStats();
        var perm = (window.Notification) ? Notification.permission : "unsupported";
        var status;
        if (st.doneToday)
          status = erST("आज का अभ्यास हो गया — शाबाश! 🎉",
                        "Today's practice is done — well done! 🎉");
        else if (st.streak > 0)
          status = erST("आज अभी टेस्ट नहीं दिया — ", "No test yet today — ") +
            '<b class="num">' + st.streak + "</b> " +
            erST("दिन की streak टूटने से बचाओ!", "day streak is at risk!");
        else
          status = erST("आज एक छोटा टेस्ट देकर शुरुआत करो।",
                        "Start today with one short test.");
        var permNote = "";
        if (r.on && perm === "denied")
          permNote = '<p style="color:var(--muted);margin:8px 0 0;">' +
            erST("Browser में notification बंद है — Reminder page पर ही दिखेगा। Browser settings से notification चालू कर सकते हो।",
                 "Notifications are blocked in the browser — the reminder will show on this page only. You can allow notifications in browser settings.") + "</p>";
        else if (r.on && perm === "unsupported")
          permNote = '<p style="color:var(--muted);margin:8px 0 0;">' +
            erST("इस browser में notification नहीं है — Reminder page पर ही दिखेगा।",
                 "This browser has no notifications — the reminder will show on this page only.") + "</p>";
        return '<section class="tb-card" id="er-reminder-card" data-home-extra aria-label="' +
          erST("रोज़ाना Reminder", "Daily Reminder") + '">' +
          "<h2>🔔 " + erST("रोज़ाना Reminder", "Daily Reminder") +
          (r.on ? ' — <span class="num">' + r.time + "</span>" : "") + "</h2>" +
          '<p style="margin:0 0 8px;">' + status + "</p>" +
          '<p style="margin:0 0 10px;color:var(--muted);">' +
          erST("आज: ", "Today: ") + '<b class="num">' + st.tests + "</b> " +
          erST("टेस्ट", "tests") + ' · <b class="num">' + st.q + "</b> " +
          erST("सवाल", "questions") + ' · Streak <b class="num">' +
          st.streak + "</b> " + erST("दिन", "days") + "</p>" +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
          '<label style="display:flex;gap:6px;align-items:center;">' +
          erST("समय", "Time") +
          ' <input type="time" id="er-reminder-time" value="' + r.time +
          '" style="min-height:44px;padding:8px 10px;border:1.5px solid var(--line);' +
          'border-radius:10px;background:var(--card,#fff);color:inherit"></label>' +
          '<button class="btn btn-primary" type="button" data-reminder-toggle="1">' +
          (r.on ? erST("Reminder बंद करो", "Turn reminder off")
                : erST("Reminder चालू करो", "Turn reminder on")) + "</button>" +
          (r.on
            ? '<button class="outline-cyan-btn" type="button" data-reminder-test="1">' +
              erST("अभी Test करो", "Test it now") + "</button>"
            : "") +
          "</div>" +
          '<p id="er-reminder-msg" hidden role="status" style="margin:10px 0 0;' +
          'border:1px solid var(--accent,#0e7490);border-radius:10px;padding:10px;' +
          'background:var(--accent-soft,rgba(14,116,144,.08));"></p>' +
          permNote +
          '<p style="color:var(--muted);margin:8px 0 0;font-size:13px;">' +
          erST("Site या app खुला हो तभी Reminder बजेगा।",
               "The reminder rings while the site or app is open.") + "</p>" +
          "</section>";
      }

      function erBadgeStats() {
        var st = { tests: 0, q: 0, correct: 0, papers: 0, bestAcc: 0,
                   perfect: 0, streak: 0, bookmarks: 0 };
        var paperSet = {}, daySet = {};
        (attempts || []).forEach(function (r) {
          if (!r) return;
          st.tests++;
          if (r.testId) paperSet[r.testId] = 1;
          var c = (typeof r.correct === "number") ? r.correct : 0;
          var w = (typeof r.wrong === "number") ? r.wrong : 0;
          if (c + w > 0) {
            st.q += c + w; st.correct += c;
            if (c + w >= 10) {
              var acc = Math.round(c * 100 / (c + w));
              if (acc > st.bestAcc) st.bestAcc = acc;
              if (w === 0) st.perfect++;
            }
          } else if (r.answers) {
            r.answers.forEach(function (a) {
              if (typeof a === "number" && a >= 0) st.q++;
            });
          }
          if (r.attemptedAt) {
            var d = new Date(r.attemptedAt); d.setHours(0, 0, 0, 0);
            daySet[d.getTime()] = 1;
          }
        });
        st.papers = Object.keys(paperSet).length;
        var days = Object.keys(daySet).map(Number).sort(function (a, b) { return a - b; });
        var run = 0, prev = 0;
        days.forEach(function (t) {
          run = (prev && t - prev === 86400000) ? run + 1 : 1;
          if (run > st.streak) st.streak = run;
          prev = t;
        });
        try {
          var m = (typeof bmLoad === "function") ? bmLoad() : {};
          Object.keys(m).forEach(function (pid) {
            if (m[pid] && m[pid].length) st.bookmarks += m[pid].length;
          });
        } catch (e) {}
        return st;
      }
      function erBadgeList(st) {
        return [
          ["🌱", "पहला कदम", "First Step", st.tests, 1, "टेस्ट", "test"],
          ["🚀", "अभ्यास शुरू", "Getting Started", st.tests, 5, "टेस्ट", "tests"],
          ["📚", "नियमित विद्यार्थी", "Regular Learner", st.tests, 25, "टेस्ट", "tests"],
          ["🏆", "टेस्ट मास्टर", "Test Master", st.tests, 100, "टेस्ट", "tests"],
          ["✍️", "500 सवाल", "500 Questions", st.q, 500, "सवाल", "questions"],
          ["🔥", "2,000 सवाल", "2,000 Questions", st.q, 2000, "सवाल", "questions"],
          ["💎", "10,000 सवाल", "10,000 Questions", st.q, 10000, "सवाल", "questions"],
          ["🎯", "सटीक निशाना", "Sharp Aim", st.bestAcc, 90, "% Accuracy", "% accuracy"],
          ["⭐", "परफेक्ट स्कोर", "Perfect Score", st.perfect, 1, "परफेक्ट टेस्ट", "perfect test"],
          ["📅", "3 दिन लगातार", "3-Day Streak", st.streak, 3, "दिन", "days"],
          ["🗓️", "7 दिन लगातार", "7-Day Streak", st.streak, 7, "दिन", "days"],
          ["🔖", "बुकमार्क संग्रह", "Bookmark Collector", st.bookmarks, 25, "बुकमार्क", "bookmarks"]
        ];
      }
      function erBadgesHtml() {
        var st = erBadgeStats();
        if (!st.tests) return "";
        var list = erBadgeList(st);
        var unlocked = list.filter(function (b) { return b[3] >= b[4]; }).length;
        var next = null, nextPct = -1;
        list.forEach(function (b) {
          if (b[3] < b[4]) {
            var pct = b[3] * 100 / b[4];
            if (pct > nextPct) { nextPct = pct; next = b; }
          }
        });
        var tiles = list.map(function (b) {
          var done = b[3] >= b[4];
          var pct = Math.min(100, Math.round(b[3] * 100 / b[4]));
          var name = erST(b[1], b[2]);
          var prog = done
            ? erST("मिल गया ✓", "Unlocked ✓")
            : '<span class="num">' + b[3].toLocaleString("en-IN") + " / " +
              b[4].toLocaleString("en-IN") + "</span> " + erST(b[5], b[6]);
          return '<div data-er-badge="' + (done ? "1" : "0") + '" style="border:1px solid ' +
            (done ? "var(--accent,#0e7490)" : "var(--line)") + ';border-radius:12px;padding:10px;' +
            (done ? "background:var(--accent-soft,rgba(14,116,144,.08));" : "opacity:.78;") + '">' +
            '<div style="font-size:22px;line-height:1;" aria-hidden="true">' + b[0] + '</div>' +
            '<div style="font-weight:700;margin:6px 0 2px;">' + name + '</div>' +
            '<div style="font-size:12px;color:var(--muted);">' + prog + '</div>' +
            '<div role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="' +
            name + '" style="height:6px;border-radius:4px;background:var(--line);overflow:hidden;margin-top:7px;">' +
            '<div style="height:100%;width:' + pct + '%;background:var(--accent,#0e7490);border-radius:4px;"></div></div></div>';
        }).join("");
        var nextLine = next
          ? '<p style="margin:0 0 10px;">' + erST("अगला badge करीब है: ", "Next badge is close: ") +
            "<b>" + next[0] + " " + erST(next[1], next[2]) + "</b> — " +
            erST("बस ", "only ") + '<span class="num">' +
            (next[4] - next[3]).toLocaleString("en-IN") + "</span> " +
            erST(next[5], next[6]) + erST(" और!", " to go!") + "</p>"
          : '<p style="margin:0 0 10px;"><b>' +
            erST("सारे badge मिल गए — शानदार! 🎉", "All badges unlocked — brilliant! 🎉") + "</b></p>";
        return '<section class="tb-card" id="er-badges-card" data-home-extra aria-label="' +
          erST("मेरी उपलब्धियाँ", "My Achievements") + '">' +
          "<h2>🏅 " + erST("मेरी उपलब्धियाँ", "My Achievements") + ' — <span class="num">' +
          unlocked + " / " + list.length + "</span></h2>" +
          erLevelHtml(st) + nextLine +
          '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;">' +
          tiles + "</div>" +
          '<p style="margin:12px 0 0;display:flex;gap:8px;flex-wrap:wrap;">' +
          (unlocked
            ? '<button class="outline-cyan-btn" type="button" data-badge-share="1">' +
              erST("📋 उपलब्धियाँ Copy करो", "📋 Copy Achievements") + "</button>"
            : "") +
          '<button class="outline-cyan-btn" type="button" data-cert-open="1">' +
          erST("🏆 Certificate बनाओ", "🏆 Make Certificate") + "</button></p>" +
          "</section>";
      }

      /* Level + XP + Certificate (13 Dec 2026): badge ke saath
         ek saaf Level pranaali — XP keval asal attempt/bookmark
         data se banta hai, nakli ank nahi. Certificate apni
         abhyaas-pragati ka pramaan hai, sarkari pramaan nahi;
         naam keval login profile se, email/pata kahin nahi. */
      function erLevelInfo(st) {
        var xp = st.q + st.tests * 25 + st.perfect * 100 +
          st.streak * 30 + st.bookmarks * 2;
        var steps = [
          [0, "शुरुआत", "Beginner"], [100, "अभ्यासी", "Learner"],
          [300, "नियमित", "Regular"], [600, "मेहनती", "Hard Worker"],
          [1000, "आत्मविश्वासी", "Confident"], [1600, "तेज़", "Sharp"],
          [2400, "विशेषज्ञ", "Expert"], [3500, "मास्टर", "Master"],
          [5000, "चैंपियन", "Champion"], [7500, "स्टार", "Star"],
          [11000, "लीजेंड", "Legend"], [16000, "महानायक", "Grand Master"]
        ];
        var i = 0;
        while (i + 1 < steps.length && xp >= steps[i + 1][0]) i++;
        var next = steps[i + 1] || null;
        var pct = next
          ? Math.min(100, Math.round((xp - steps[i][0]) * 100 /
              (next[0] - steps[i][0])))
          : 100;
        return { xp: xp, level: i + 1, hi: steps[i][1], en: steps[i][2],
                 nextAt: next ? next[0] : 0, pct: pct,
                 toNext: next ? next[0] - xp : 0 };
      }
      function erLevelHtml(st) {
        var lv = erLevelInfo(st);
        var line = lv.toNext
          ? erST("अगले Level के लिए बस ", "Only ") +
            '<span class="num">' + lv.toNext.toLocaleString("en-IN") +
            "</span> XP" + erST(" और", " to the next level")
          : erST("सबसे ऊँचा Level मिल गया — शानदार! 🎉",
                 "Highest level reached — brilliant! 🎉");
        return '<div data-er-level="' + lv.level + '" style="border:1px solid ' +
          'var(--accent,#0e7490);border-radius:12px;padding:12px;margin:0 0 12px;' +
          'background:var(--accent-soft,rgba(14,116,144,.08));">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;' +
          'flex-wrap:wrap;align-items:baseline;">' +
          '<b style="font-size:18px;">⭐ Level <span class="num">' + lv.level +
          "</span> — " + erST(lv.hi, lv.en) + "</b>" +
          '<span><b class="num">' + lv.xp.toLocaleString("en-IN") +
          "</b> XP</span></div>" +
          '<div role="progressbar" aria-valuenow="' + lv.pct +
          '" aria-valuemin="0" aria-valuemax="100" aria-label="Level XP" ' +
          'style="height:8px;border-radius:5px;background:var(--line);' +
          'overflow:hidden;margin:8px 0 6px;">' +
          '<div style="height:100%;width:' + lv.pct +
          '%;background:var(--accent,#0e7490);border-radius:5px;"></div></div>' +
          '<div style="font-size:13px;">' + line + "</div>" +
          '<div style="font-size:12px;color:var(--muted);margin-top:4px;">' +
          erST("XP कैसे मिलता है: हर सवाल 1 · हर टेस्ट 25 · Perfect टेस्ट 100 · Streak का हर दिन 30 · हर Bookmark 2",
               "How XP works: 1 per question · 25 per test · 100 per perfect test · 30 per streak day · 2 per bookmark") +
          "</div></div>";
      }
      function erCertOpen() {
        var st = erBadgeStats();
        if (!st.tests) return;
        var lv = erLevelInfo(st);
        var list = erBadgeList(st);
        var got = list.filter(function (b) { return b[3] >= b[4]; });
        var en = window.erUiLangPref === "en";
        var name = "";
        try {
          name = (typeof erProfile !== "undefined" && erProfile &&
            erProfile.name) ? String(erProfile.name).trim() : "";
        } catch (e) {}
        if (!name) name = en ? "Student" : "विद्यार्थी";
        var today = new Date();
        var dateStr = today.toLocaleDateString(en ? "en-IN" : "hi-IN",
          { day: "numeric", month: "long", year: "numeric" });
        var badgeRows = got.length
          ? got.map(function (b) {
              return "<span style='display:inline-block;border:1px solid #f59e0b;" +
                "border-radius:999px;padding:4px 12px;margin:3px;background:#fff7ed'>" +
                b[0] + " " + esc(en ? b[2] : b[1]) + "</span>";
            }).join("")
          : "<p>" + (en ? "Badges are on the way." : "Badge जल्द मिलेंगे।") + "</p>";
        var stat = function (v, hi, enL) {
          return "<div style='flex:1;min-width:110px;border:1px solid #e5e7eb;" +
            "border-radius:12px;padding:10px'><div style='font-size:22px;" +
            "font-weight:800;color:#1e3a8a'>" + v + "</div><div style=" +
            "'font-size:12px;color:#555'>" + (en ? enL : hi) + "</div></div>";
        };
        var w = window.open("", "_blank");
        if (!w) { window.print(); return; }
        w.document.write("<!doctype html><html lang='" + (en ? "en" : "hi") +
          "'><head><meta charset='utf-8'><title>ExamRankers Certificate</title>" +
          "<style>body{font-family:system-ui,sans-serif;margin:20px;color:#111;" +
          "background:#f8fafc}.cert{max-width:860px;margin:auto;background:#fff;" +
          "border:6px double #1e3a8a;border-radius:18px;padding:34px 30px;" +
          "text-align:center;box-shadow:0 8px 30px rgba(30,58,138,.15)}" +
          "h1{color:#1e3a8a;margin:6px 0;font-size:30px}" +
          ".brand{font-weight:900;font-size:22px;color:#1e3a8a}" +
          ".brand b{color:#f97316}.name{font-size:34px;font-weight:900;" +
          "margin:14px 0 4px;color:#111}.line{width:180px;height:4px;" +
          "background:#f97316;border-radius:3px;margin:12px auto}" +
          "@media print{button{display:none}body{background:#fff;margin:0}" +
          ".cert{box-shadow:none}}</style></head><body><div class='cert'>" +
          "<div class='brand'>Exam<b>Rankers</b></div>" +
          "<div style='color:#555'>" +
          (en ? "100% Free Right Now" : "अभी 100% फ्री") + "</div>" +
          "<h1>🏆 " + (en ? "Certificate of Achievement" :
            "उपलब्धि प्रमाण पत्र") + "</h1><div class='line'></div>" +
          "<p>" + (en ? "This is to recognise the practice progress of" :
            "यह प्रमाण पत्र अभ्यास-प्रगति के लिए दिया जाता है") + "</p>" +
          "<div class='name'>" + esc(name) + "</div>" +
          "<p style='font-size:18px'>⭐ Level " + lv.level + " — " +
          esc(en ? lv.en : lv.hi) + " · <b>" +
          lv.xp.toLocaleString("en-IN") + " XP</b></p>" +
          "<div style='display:flex;gap:10px;flex-wrap:wrap;margin:18px 0'>" +
          stat(st.tests.toLocaleString("en-IN"), "टेस्ट दिए", "Tests taken") +
          stat(st.q.toLocaleString("en-IN"), "सवाल हल किए", "Questions solved") +
          stat(st.bestAcc + "%", "Best Accuracy", "Best accuracy") +
          stat(got.length + " / " + list.length, "Badge मिले", "Badges earned") +
          "</div><div>" + badgeRows + "</div>" +
          "<p style='margin-top:20px;color:#444'>" +
          (en ? "Date: " : "तारीख: ") + esc(dateStr) +
          " · https://examrankers.github.io/</p>" +
          "<p style='font-size:12px;color:#777'>" +
          (en ? "This certificate records your own practice progress on ExamRankers."
              : "यह प्रमाण पत्र ExamRankers पर आपकी अपनी अभ्यास-प्रगति का रिकॉर्ड है।") +
          "</p></div><p style='text-align:center'>" +
          "<button onclick='window.print()' style='font-size:16px;padding:10px 22px'>" +
          (en ? "Print / Save PDF" : "Print करो / PDF बचाओ") +
          "</button></p></body></html>");
        w.document.close();
      }
      function erBadgeShareText() {
        var st = erBadgeStats();
        var list = erBadgeList(st);
        var got = list.filter(function (b) { return b[3] >= b[4]; });
        var lines = got.map(function (b) { return b[0] + " " + b[1]; });
        return "🏅 ExamRankers — मेरी उपलब्धियाँ: " + got.length + "/" + list.length +
          "\n" + lines.join("\n") +
          "\n📝 " + st.tests + " टेस्ट · " + st.q.toLocaleString("en-IN") +
          " सवाल · Best Accuracy " + st.bestAcc + "%" +
          "\nhttps://examrankers.github.io/ — अभी 100% फ्री";
      }
      function dailyQuizHtml() {
        var pick = dailyQuizPick();
        if (!pick) return "";
        var cat = findCat(pick.paperId);
        var s = dailyQuizState();
        var today = s.done && s.done[pick.key];
        var streak = (s.streak || 0);
        var statusLine = today
          ? '<p>Daily Quiz पूरा ✓ — <span class="num">' + today.correct + '/' + today.total + '</span> सही' + (streak >= 2 ? ' · लगातार <span class="num">' + streak + '</span> दिन की स्ट्रीक' : '') + '</p>'
          : (streak >= 2 ? '<p>स्ट्रीक: <span class="num">' + streak + '</span> दिन</p>' : '');
        return '<section class="tb-card" id="er-daily-card" data-home-extra aria-label="Daily Quiz">' +
          '<h2>Daily Quiz — ' + dailyQuizDateLabel(pick.key) + '</h2>' +
          '<p><span class="num">10</span> सवाल · <span class="num">10</span> मिनट · <b>' + esc(cat ? cat.name : "") + '</b></p>' +
          statusLine +
          '<p><button class="btn btn-primary" type="button" data-daily>' + (today ? "फिर से खेलें" : "Daily Quiz शुरू करें") + '</button></p>' +
          '</section>';
      }
      function customCardHtml() {
        if (!CATEGORIES.length) return "";
        return '<section class="tb-card" id="er-custom-card" aria-label="अपना टेस्ट खुद बनाओ">' +
          '<h2>अपना टेस्ट खुद बनाओ</h2>' +
          '<p>परीक्षा या विषय चुनो, सवाल और समय तय करो — टेस्ट तुम्हारे हिसाब से बनेगा।</p>' +
          '<p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" type="button" data-custom-open>टेस्ट बनाओ</button>' +
          '<button class="btn btn-ghost" type="button" data-plan-open>Study Plan</button>' +
          '<button class="btn btn-ghost" type="button" data-qs-open-page>Search Questions</button>' +
          '<button class="btn btn-ghost" type="button" data-diag-open>🎯 स्तर जाँच</button></p>' +
          '</section>';
      }
      function syllabusCardHtml() {
        if (!CATEGORIES.length || !customSubjectList().length) return "";
        var s = sylSummary();
        var line = (s.done || s.doing || s.revise)
          ? '<p><b><span class="num">' + s.pct + '%</span> हो गया</b> · ' +
            '<span class="num">' + s.done + '</span> अध्याय पूरे · ' +
            '<span class="num">' + s.doing + '</span> चल रहे · ' +
            '<span class="num">' + s.revise + '</span> दोहराने हैं</p>' + sylBar(s.pct)
          : '<p>हर अध्याय पर निशान करो — क्या बाकी है, क्या हो गया, क्या दोहराना है।</p>';
        return '<section class="tb-card" id="er-syllabus-card" aria-label="अध्याय-वार पढ़ाई Progress">' +
          '<h2>अध्याय-वार पढ़ाई Progress</h2>' + line +
          '<p><button class="btn btn-primary" type="button" data-syllabus-open>Progress देखो</button></p>' +
          '</section>';
      }

      /* Speed split (13 Dec 2026): ye helper pehle app.js mein
         the, par inka bulawa sirf home-study cardon se aata
         hai — ab har page par parse nahi hote. */
      function bmPaperSecCountsHtml(cat, arr) {
        if (!cat || !arr || !arr.length) return "";
        var secs = getSections(cat);
        if (!secs || secs.length < 2) return "";
        var parts = [];
        secs.forEach(function (sec) {
          var n = 0;
          arr.forEach(function (qi) { if (qi >= sec.from && qi <= sec.to) n++; });
          if (n) parts.push(esc(sec.name) + ' <span class="num">' + n + '</span>');
        });
        if (!parts.length) return "";
        return '<br><span style="color:var(--muted);">सेक्शन: ' + parts.join(' · ') + '</span>';
      }
      function erVocabProgress() {
        var done = erVocabDoneLoad(), n = 0, total;
        if (ER_VOCAB_DATA) {
          total = ER_VOCAB_DATA.length;
          ER_VOCAB_DATA.forEach(function (_d, i) { if (done[i]) n++; });
        } else {
          total = 60;
          try { total = parseInt(localStorage.getItem("erVocabTotal"), 10) || total; } catch (e) {}
          Object.keys(done).forEach(function (k) { if (done[k]) n++; });
        }
        return { done: n, total: total,
          pct: total ? Math.round(n * 100 / total) : 0 };
      }
      function erNotesProgress() {
        var done = erNotesDoneLoad(), n = 0, total;
        if (ER_NOTE_DATA) {
          total = ER_NOTE_DATA.length;
          ER_NOTE_DATA.forEach(function (_d, i) { if (done[i]) n++; });
        } else {
          total = 62;
          try { total = parseInt(localStorage.getItem("erNoteTotal"), 10) || total; } catch (e) {}
          Object.keys(done).forEach(function (k) { if (done[k]) n++; });
        }
        return { done: n, total: total,
          pct: total ? Math.round(n * 100 / total) : 0 };
      }
      function goalTodayQ() {
        var start = new Date(); start.setHours(0, 0, 0, 0);
        var q = 0, tests = 0;
        (attempts || []).forEach(function (r) {
          if (!r || !(r.attemptedAt >= start.getTime())) return;
          tests++;
          (r.answers || []).forEach(function (a) { if (typeof a === "number" && a >= 0) q++; });
        });
        return { q: q, tests: tests };
      }
      function sylSummary() {
        var map = sylLoad(), all = sylAllChapters();
        var done = 0, doing = 0, revise = 0;
        all.forEach(function (c) {
          var st = sylState(map, c.subject, c.chapter);
          if (st === 2) done++; else if (st === 1) doing++;
          else if (st === 3) revise++;
        });
        return { total: all.length, done: done, doing: doing,
          revise: revise, left: all.length - done - doing - revise,
          pct: all.length ? Math.round(done * 100 / all.length) : 0 };
      }
      function sylBar(pct) {
        return '<div style="height:10px;border-radius:99px;background:var(--line);' +
          'overflow:hidden;margin:8px 0" role="progressbar" aria-valuenow="' + pct +
          '" aria-valuemin="0" aria-valuemax="100" aria-label="Progress ' + pct + '%">' +
          '<div style="height:100%;width:' + pct + '%;background:var(--accent,#2563eb);' +
          'border-radius:99px"></div></div>';
      }
      function dailyQuizDateLabel(key) {
        var p = key.split("-");
        var months = ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
        return (+p[2]) + " " + months[(+p[1]) - 1] + " " + p[0];
      }
      function dailyQuizSeed(str) {
        var h = 2166136261;
        for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
        return h >>> 0;
      }
      function dailyQuizRand(seed) {
        var a = seed >>> 0;
        return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      }
      function dailyQuizPool() {
        return CATEGORIES.filter(function (c) { return c.questions && c.questions.length >= 10; });
      }
      function dailyQuizPick(key) {
        key = key || dailyQuizKey(new Date());
        var pool = dailyQuizPool();
        if (!pool.length) return null;
        var rnd = dailyQuizRand(dailyQuizSeed(key));
        var cat = pool[Math.floor(rnd() * pool.length)];
        return { key: key, paperId: cat.id, seed: dailyQuizSeed(key) };
      }

      /* Speed split (13 Dec 2026): galti-notebook
         (kaaran, drill), dhyaan timer, lakshya form,
         roz-quiz state aur custom/syllabus sahayak —
         pehle app.js mein the, har page par parse
         hote the; bulawa sirf 'Meri padhai' card,
         unke click, tools ya roz-quiz finish se
         aata hai. goalLoad/goalSave app.js mein
         hi hain. */
      /* Galti ka Karan (11 Dec 2026): galat sawal ka kaaran tag karo —
         concept / ganana / galat padha / samay / andaaza. Summary se
         pata chalta hai sabse zyada galti kahan hoti hai, aur kaaran
         ke hisaab se drill bhi hota hai. Sirf apna data. */
      var ER_MIST_WHY = [
        ["concept", "जानकारी / तरीका नहीं पता था", "उस विषय की जानकारी फिर से पढ़ें, फिर सवाल करें।"],
        ["calc", "गणना की गलती", "हर चरण लिखकर हल करें, आख़िर में उत्तर जाँचें।"],
        ["misread", "सवाल गलत पढ़ा", "सवाल के मुख्य शब्दों को ध्यान से पढ़ें — क्या पूछा है, पहले वही तय करें।"],
        ["time", "समय कम / जल्दबाज़ी", "आसान सवाल पहले करें, कठिन पर अटको मत — समय बाँटकर चलें।"],
        ["guess", "अंदाज़ा लगाया", "पक्का न हो तो विकल्प घटाकर सोचें; अंदाज़े से अंक कटते हैं।"]
      ];
      function mistWhyLabel(code) {
        for (var i = 0; i < ER_MIST_WHY.length; i++) if (ER_MIST_WHY[i][0] === code) return ER_MIST_WHY[i][1];
        return "";
      }
      function mistWhySet(pid, qi, why) {
        var m = mistLoad();
        if (!m[pid] || !m[pid][qi]) return;
        if (mistWhyLabel(why)) m[pid][qi].why = why; else delete m[pid][qi].why;
        mistSave(m);
        renderHome();
      }
      document.addEventListener("change", function (e) {
        var sel = e.target && e.target.closest ? e.target.closest("[data-mist-why]") : null;
        if (!sel) return;
        var parts = String(sel.getAttribute("data-mist-why") || "").split("|");
        if (parts.length === 2) mistWhySet(parts[0], +parts[1], sel.value);
      });
      function startMistakeWhyDrill(why) {
        if (!mistWhyLabel(why)) return;
        if (!erRequireLogin(function () { startMistakeWhyDrill(why); })) return;
        var m = mistLoad(), entries = [];
        Object.keys(m).forEach(function (p) {
          Object.keys(m[p]).forEach(function (qi) {
            var e = m[p][qi] || {};
            if (e.why === why) entries.push({ pid: p, qi: +qi, due: e.due || 0 });
          });
        });
        entries.sort(function (a, b) { return a.due - b.due; });
        entries = entries.slice(0, 50);
        if (!entries.length) { renderHome(); return; }
        var pids = [];
        entries.forEach(function (e) { if (pids.indexOf(e.pid) < 0) pids.push(e.pid); });
        var step = 0;
        (function loadNext() {
          if (step >= pids.length) {
            var qs = [], srcIds = [], origIdx = [], src0 = null;
            entries.forEach(function (e) {
              var src = getTest(e.pid);
              if (!src || !src.questions) return;
              if (!src0) src0 = src;
              if (e.qi >= 0 && e.qi < src.questions.length) { qs.push(src.questions[e.qi]); srcIds.push(e.pid); origIdx.push(e.qi); }
            });
            if (!qs.length || !src0) { renderHome(); return; }
            var bt = Object.assign({}, src0, {
              id: "all-mistakes-why-" + why,
              questions: qs,
              minutes: Math.max(5, qs.length),
              sections: [{ name: "गलती नोटबुक", from: 0, to: qs.length - 1 }],
              name: "गलती नोटबुक — कारण: " + mistWhyLabel(why),
              retryOnly: true,
              __srcIds: srcIds,
              __origIdx: origIdx
            });
            startTest(bt, "practice", null, "both");
            return;
          }
          ensureTestData(pids[step], function (ok) { if (!ok) { renderHome(); return; } step++; loadNext(); });
        })();
      }
      function mistClearPaper(pid) {
        var m = mistLoad();
        delete m[pid];
        mistSave(m);
        renderHome();
      }
      function startMistakeDrill(pid, dueOnly) {
        if (!erRequireLogin(function () { startMistakeDrill(pid, dueOnly); })) return;
        var m = mistLoad(), now = Date.now(), entries = [];
        if (pid) {
          Object.keys(m[pid] || {}).forEach(function (qi) { entries.push({ pid: pid, qi: +qi, due: (m[pid][qi] || {}).due || 0 }); });
          entries.sort(function (a, b) { return a.qi - b.qi; });
        } else {
          Object.keys(m).forEach(function (p) { Object.keys(m[p]).forEach(function (qi) { var e = m[p][qi] || {}; if (!dueOnly || (e.due || 0) <= now) entries.push({ pid: p, qi: +qi, due: e.due || 0 }); }); });
          entries.sort(function (a, b) { return a.due - b.due; });
          entries = entries.slice(0, 50);
        }
        if (!entries.length) { renderHome(); return; }
        var pids = [];
        entries.forEach(function (e) { if (pids.indexOf(e.pid) < 0) pids.push(e.pid); });
        var step = 0;
        (function loadNext() {
          if (step >= pids.length) {
            var qs = [], srcIds = [], origIdx = [], src0 = null;
            entries.forEach(function (e) {
              var src = getTest(e.pid);
              if (!src || !src.questions) return;
              if (!src0) src0 = src;
              if (e.qi >= 0 && e.qi < src.questions.length) { qs.push(src.questions[e.qi]); srcIds.push(e.pid); origIdx.push(e.qi); }
            });
            if (!qs.length || !src0) { renderHome(); return; }
            var cat = pid ? findCat(pid) : null;
            var bt = Object.assign({}, src0, {
              id: (pid || "all") + "-mistakes",
              questions: qs,
              minutes: Math.max(5, qs.length),
              sections: [{ name: "गलती नोटबुक", from: 0, to: qs.length - 1 }],
              name: pid ? ((cat ? cat.name : src0.name) + " — गलती नोटबुक") : "गलती नोटबुक — आज का रिवीजन",
              retryOnly: true,
              __srcIds: srcIds,
              __origIdx: origIdx
            });
            startTest(bt, "practice", null, "both");
            return;
          }
          ensureTestData(pids[step], function (ok) { if (!ok) { renderHome(); return; } step++; loadNext(); });
        })();
      }

      /* Dhyaan Timer (11 Dec 2026): padhai ke liye focus timer.
         Ginati sirf apne browser me — dusro ka data nahi. */
      function erFocusToday() {
        var d = new Date();
        var key = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
        try {
          var v = JSON.parse(localStorage.getItem("erFocus") || "null");
          if (v && v.date === key) return v;
        } catch (e) {}
        return { date: key, sec: 0, sessions: 0 };
      }
      function erFocusSaveToday(v) {
        try { localStorage.setItem("erFocus", JSON.stringify(v)); } catch (e) {}
      }
      function erFocusFmt(sec) {
        sec = Math.max(0, Math.ceil(sec));
        var m = Math.floor(sec / 60), s = sec % 60;
        return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
      }
      function erFocusState() {
        if (!window.__erFocus) window.__erFocus = { total: 25 * 60, remain: 25 * 60, endAt: 0, running: false, done: false, id: null };
        return window.__erFocus;
      }
      function erFocusPaint() {
        var st = erFocusState();
        var t = document.getElementById("er-focus-time");
        if (t) t.textContent = erFocusFmt(st.remain);
        var b = document.getElementById("er-focus-toggle");
        if (b) b.textContent = st.running ? "⏸️ Stop" : (st.done || st.remain < st.total ? "▶️ फिर शुरू करें" : "▶️ शुरू करें");
        var msg = document.getElementById("er-focus-msg");
        if (msg) msg.textContent = st.done ? "🎉 समय पूरा! 5 मिनट आराम करो।" : "";
        var today = erFocusToday();
        var sum = document.getElementById("er-focus-today");
        if (sum) sum.textContent = today.sessions ? ("आज ध्यान: " + Math.floor(today.sec / 60) + " मिनट · " + today.sessions + " round पूरे") : "";
      }
      function erFocusTick() {
        var st = erFocusState();
        if (!st.running) return;
        st.remain = Math.max(0, (st.endAt - Date.now()) / 1000);
        if (st.remain <= 0) {
          st.running = false; st.done = true; st.remain = 0;
          if (st.id) { clearInterval(st.id); st.id = null; }
          var today = erFocusToday();
          today.sec += st.total; today.sessions += 1;
          erFocusSaveToday(today);
          try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) {}
        }
        erFocusPaint();
      }
      function erFocusStart(totalSec) {
        var st = erFocusState();
        if (totalSec && totalSec > 0) { st.total = totalSec; st.remain = totalSec; st.done = false; }
        if (st.done || st.remain <= 0) { st.remain = st.total; st.done = false; }
        st.endAt = Date.now() + st.remain * 1000;
        st.running = true;
        if (st.id) clearInterval(st.id);
        st.id = setInterval(erFocusTick, 250);
        erFocusPaint();
      }
      function erFocusToggle() {
        var st = erFocusState();
        if (st.running) {
          st.remain = Math.max(0, (st.endAt - Date.now()) / 1000);
          st.running = false;
          if (st.id) { clearInterval(st.id); st.id = null; }
          erFocusPaint();
        } else {
          erFocusStart(0);
        }
      }
      function erFocusReset() {
        var st = erFocusState();
        st.running = false; st.done = false; st.remain = st.total;
        if (st.id) { clearInterval(st.id); st.id = null; }
        erFocusPaint();
      }
      function goalSetFromForm() {
        var nameEl = document.getElementById("er-goal-name");
        var dateEl = document.getElementById("er-goal-date");
        var dailyEl = document.getElementById("er-goal-daily");
        var err = document.getElementById("er-goal-err");
        var date = dateEl ? dateEl.value : "";
        var daily = dailyEl ? parseInt(dailyEl.value, 10) : 50;
        function fail(msg) { if (err) { err.textContent = msg; err.hidden = false; } }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) { fail("परीक्षा की तारीख़ चुनो।"); return; }
        var today = new Date(); today.setHours(0, 0, 0, 0);
        if (new Date(date + "T00:00:00").getTime() < today.getTime()) { fail("तारीख़ आज या आगे की होनी चाहिए।"); return; }
        if (!(daily >= 10 && daily <= 500)) { fail("रोज़ के सवाल 10 से 500 के बीच रखो।"); return; }
        window.__erGoalEdit = null;
        goalSave({ name: (nameEl ? nameEl.value.trim().slice(0, 60) : ""), date: date, daily: daily });
        renderHome();
      }

      function dailyQuizKey(d) {
        var y = d.getFullYear(), m = d.getMonth() + 1, dd = d.getDate();
        return y + "-" + (m < 10 ? "0" : "") + m + "-" + (dd < 10 ? "0" : "") + dd;
      }

      function dailyQuizState() {
        try { var s = JSON.parse(localStorage.getItem("erDaily") || "null"); return (s && typeof s === "object") ? s : {}; } catch (e) { return {}; }
      }
      function dailyQuizSave(s) { try { localStorage.setItem("erDaily", JSON.stringify(s)); } catch (e) {} }
      function dailyQuizPrevKey(key) {
        var p = key.split("-");
        var d = new Date(+p[0], +p[1] - 1, +p[2]);
        d.setDate(d.getDate() - 1);
        return dailyQuizKey(d);
      }
      function recordDailyDone(t, r) {
        var key = t.dailyKey; if (!key) return;
        var s = dailyQuizState();
        var done = s.done || {};
        var streak = 1;
        if (s.last === key) streak = s.streak || 1;
        else if (s.last === dailyQuizPrevKey(key)) streak = (s.streak || 0) + 1;
        done[key] = { correct: r.correct, total: r.effQ };
        var cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 90);
        var cutoffKey = dailyQuizKey(cutoff);
        Object.keys(done).forEach(function (k) { if (k < cutoffKey) delete done[k]; });
        s.done = done; s.last = key; s.streak = streak;
        dailyQuizSave(s);
      }

      var erSylView = { subject: "", filter: -1, q: "" };
      function customSubjectOf(c) {
        if (c.id.indexOf("yct-") !== 0 && !erChapterKindOf(c.id)) return "";
        return (c.sections && c.sections[0] && c.sections[0].name) || "";
      }
      function customChapterOf(c) {
        var n = String(c.name || "");
        var p = n.split(" — ");
        var last = p[p.length - 1];
        last = last.replace(/\s*·\s*(भाग|Part)\s*[0-9]+\s*$/, "").trim();
        return last;
      }
      function customSubjectList() {
        var map = {}, order = [];
        CATEGORIES.forEach(function (c) {
          var s = customSubjectOf(c);
          if (!s) return;
          if (!map[s]) { map[s] = { name: s, tests: 0, qs: 0 }; order.push(s); }
          map[s].tests++;
          map[s].qs += (c.__eff != null ? c.__eff : c.questions.length);
        });
        return order.map(function (s) { return map[s]; });
      }
      function customChapterList(subject) {
        var map = {}, order = [];
        CATEGORIES.forEach(function (c) {
          if (customSubjectOf(c) !== subject) return;
          var ch = customChapterOf(c);
          if (!ch) return;
          if (!map[ch]) { map[ch] = { name: ch, tests: 0, qs: 0 }; order.push(ch); }
          map[ch].tests++;
          map[ch].qs += (c.__eff != null ? c.__eff : c.questions.length);
        });
        return order.map(function (s) { return map[s]; });
      }
      function sylLoad() {
        try {
          var s = JSON.parse(localStorage.getItem("erSyllabus") || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return {};
      }
      function sylKey(subject, chapter) { return subject + "||" + chapter; }
      function sylState(map, subject, chapter) {
        var e = map[sylKey(subject, chapter)];
        return e && e.s >= 0 && e.s <= 3 ? e.s : 0;
      }
      function sylAllChapters() {
        var out = [];
        customSubjectList().forEach(function (s) {
          customChapterList(s.name).forEach(function (ch) {
            out.push({ subject: s.name, chapter: ch.name,
              tests: ch.tests, qs: ch.qs });
          });
        });
        return out;
      }

      /* Kendra samooh (14 Dec 2026): 34 kendra card ek saath
         khule rehne se homepage/mobile page bahut lamba ho gaya
         tha. Ab har kendra band rehta hai — naam dikhta hai,
         "kholo" dabane par khulta hai (multi-expand, ek kholne
         se dusra band nahi hota), upar khoj se kendra turant
         milta hai, "sab kholo / sab band karo" bhi hai. Card
         refresh (tab/quiz click par outerHTML badalta hai) ke
         baad MutationObserver wahi khula/band haal wapas laga
         deta hai. Samagri DOM mein hi rehti hai, sirf chhupi
         hoti hai. */
      var ER_KENDRA_IDS = ["er-timetable-card","er-tables-card",
        "er-formula-card","er-idiom-card","er-syn-card","er-ss-card",
        "er-up-card","er-chem-card","er-phys-card","er-bio-card",
        "er-geo-card","er-hist-card","er-pol-card","er-eco-card",
        "er-sport-card","er-metal-card","er-river-card","er-award-card",
        "er-author-card","er-transport-card","er-energy-card",
        "er-agri-card","er-comm-card","er-space-card","er-def-card",
        "er-cen-card","er-env-card","er-agr-card","er-art-card",
        "er-wld-card","er-org-card","er-maha-card","er-yoj-card",
        "er-din-card","er-cmp-card","er-rail-card","er-bank-card","er-inv-card","er-ras-card","er-par-card","er-jheel-card","er-van-card","er-tyohar-card","er-bandh-card","er-udyog-card","er-mitti-card","er-parvat-card","er-dweep-card","er-mausam-card","er-maapan-card","er-sharir-card","er-vit-card","er-padap-card","er-jantu-card","er-prakash-card","er-ushma-card","er-gati-card","er-daab-card","er-yantra-card","er-bijli-card","er-parmanu-card","er-aavart-card","er-sansad-card","er-nyay-card"];
      /* Samooh: 37 kendra 6 samoohon mein, taaki homepage par
         bheed kam lage. Chip dabane par keval usi samooh ke
         kendra dikhte hain; khoj uske upar bhi kaam karti hai. */
      var ER_KENDRA_GROUPS = [
        ["all", "सभी", "All"],
        ["fav", "पसंदीदा", "Favourites"],
        ["padhai", "पढ़ाई-योजना", "Study Plan"],
        ["bhasha", "भाषा-गणित", "Language-Maths"],
        ["vigyan", "विज्ञान", "Science"],
        ["bharat", "भारत", "India"],
        ["arth", "अर्थ-सेवा", "Economy-Services"],
        ["samanya", "सामान्य", "General"]];
      var ER_KENDRA_GROUP_OF = {
        "er-timetable-card": "padhai", "er-tables-card": "padhai",
        "er-formula-card": "bhasha", "er-idiom-card": "bhasha",
        "er-syn-card": "bhasha", "er-ss-card": "bhasha",
        "er-up-card": "bhasha",
        "er-chem-card": "vigyan", "er-phys-card": "vigyan",
        "er-bio-card": "vigyan", "er-metal-card": "vigyan",
        "er-space-card": "vigyan", "er-cmp-card": "vigyan",
        "er-env-card": "vigyan",
        "er-geo-card": "bharat", "er-hist-card": "bharat",
        "er-pol-card": "bharat", "er-river-card": "bharat",
        "er-maha-card": "bharat", "er-cen-card": "bharat",
        "er-art-card": "bharat", "er-author-card": "bharat",
        "er-eco-card": "arth", "er-transport-card": "arth",
        "er-energy-card": "arth", "er-agri-card": "arth",
        "er-comm-card": "arth", "er-agr-card": "arth",
        "er-rail-card": "arth", "er-bank-card": "arth",
        "er-inv-card": "vigyan",
        "er-ras-card": "bharat",
        "er-par-card": "bharat",
        "er-jheel-card": "bharat",
        "er-van-card": "bharat",
        "er-tyohar-card": "bharat",
        "er-bandh-card": "bharat",
        "er-udyog-card": "bharat",
        "er-mitti-card": "bharat",
        "er-parvat-card": "bharat",
        "er-dweep-card": "bharat",
        "er-mausam-card": "bharat",
        "er-maapan-card": "vigyan",
        "er-sharir-card": "vigyan",
        "er-vit-card": "vigyan",
        "er-padap-card": "vigyan",
        "er-jantu-card": "vigyan",
        "er-prakash-card": "vigyan",
        "er-ushma-card": "vigyan",
        "er-gati-card": "vigyan",
        "er-daab-card": "vigyan",
        "er-yantra-card": "vigyan",
        "er-bijli-card": "vigyan",
        "er-parmanu-card": "vigyan",
        "er-aavart-card": "vigyan",
        "er-sansad-card": "bharat",
        "er-nyay-card": "bharat",
        "er-sport-card": "samanya", "er-award-card": "samanya",
        "er-def-card": "samanya", "er-wld-card": "samanya",
        "er-org-card": "samanya", "er-yoj-card": "samanya",
        "er-din-card": "samanya"};
      window.__erKendraGroup = window.__erKendraGroup || "all";
      /* Pasandida kendra (14 Dec 2026): star dabane par kendra
         sabse upar pin ho jata hai aur "Pasandida" samooh mein
         alag dikhta hai — 37 kendraon mein roz wale turant
         milen. Pasand erKendraPins mein sahji rehti hai
         (ER_PERSONAL_KEYS mein hai, logout par stash). */
      function erKendraPins() {
        try {
          var a = JSON.parse(localStorage.getItem("erKendraPins") || "[]");
          return Array.isArray(a) ? a.filter(function (id) {
            return ER_KENDRA_IDS.indexOf(id) >= 0; }) : [];
        } catch (e) { return []; }
      }
      function erKendraPinSave(a) {
        try { localStorage.setItem("erKendraPins", JSON.stringify(a)); }
        catch (e) {}
      }
      function erKendraSort() {
        var sec = document.getElementById("er-kendra-search-card");
        if (!sec || !sec.parentNode) return;
        var pins = erKendraPins();
        var cards = erKendraCards().slice().sort(function (a, b) {
          var pa = pins.indexOf(a.id), pb = pins.indexOf(b.id);
          if (pa >= 0 || pb >= 0) {
            if (pa < 0) return 1;
            if (pb < 0) return -1;
            return pa - pb;
          }
          return ER_KENDRA_IDS.indexOf(a.id) -
            ER_KENDRA_IDS.indexOf(b.id);
        });
        var anchor = sec;
        cards.forEach(function (c) {
          anchor.parentNode.insertBefore(c, anchor.nextSibling);
          anchor = c;
        });
        var chip = document.querySelector(
          '[data-er-kendra-group="fav"]');
        if (chip) chip.textContent =
          erST("पसंदीदा", "Favourites") + " (" + pins.length + ")";
      }
      window.__erKendraOpen = window.__erKendraOpen || {};
      function erKendraApply(card) {
        if (!card || ER_KENDRA_IDS.indexOf(card.id) < 0) return;
        var h = card.querySelector("h2");
        if (!h) return;
        var open = !!window.__erKendraOpen[card.id];
        card.classList.toggle("er-kendra-closed", !open);
        var btn = h.querySelector("[data-er-kendra-toggle]");
        if (!btn) {
          btn = document.createElement("button");
          btn.type = "button";
          btn.className = "er-kendra-toggle";
          btn.setAttribute("data-er-kendra-toggle", card.id);
          h.appendChild(btn);
        }
        var pin = h.querySelector("[data-er-kendra-pin]");
        if (!pin) {
          pin = document.createElement("button");
          pin.type = "button";
          pin.className = "er-kendra-pin";
          pin.setAttribute("data-er-kendra-pin", card.id);
          h.appendChild(pin);
        }
        var pinned = erKendraPins().indexOf(card.id) >= 0;
        pin.setAttribute("aria-pressed", pinned ? "true" : "false");
        pin.setAttribute("aria-label", erST(
          pinned ? "पसंदीदा से हटाओ" : "पसंदीदा में रखो",
          pinned ? "Remove from favourites" : "Add to favourites"));
        pin.textContent = pinned ? "\u2605" : "\u2606";
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        btn.textContent = (open ? "\u25b4 " : "\u25be ") +
          erST(open ? "बंद करो" : "खोलो", open ? "Close" : "Open");
      }
      function erKendraCards() {
        var g = document.getElementById("er-study-practice");
        if (!g) return [];
        return ER_KENDRA_IDS.map(function (id) {
          return document.getElementById(id);
        }).filter(function (c) { return c && g.contains(c); });
      }
      function erKendraFilter() {
        var inp = document.querySelector("[data-er-kendra-search]");
        var q = inp ? String(inp.value || "").trim().toLowerCase() : "";
        var cards = erKendraCards(), shown = 0;
        cards.forEach(function (c) {
          var h = c.querySelector("h2");
          var name = ((h ? h.textContent : "") + " " +
            (c.getAttribute("aria-label") || "")).toLowerCase();
          var grp = window.__erKendraGroup || "all";
          var hit = (grp === "all" ||
              (grp === "fav" &&
                erKendraPins().indexOf(c.id) >= 0) ||
              ER_KENDRA_GROUP_OF[c.id] === grp) &&
            (!q || name.indexOf(q) >= 0);
          c.style.display = hit ? "" : "none";
          if (hit) shown++;
        });
        var cnt = document.querySelector("[data-er-kendra-count]");
        if (cnt) cnt.textContent = shown + " / " + cards.length + " " +
          erST("केंद्र", "centres");
        return shown;
      }
      function erKendraInit() {
        var g = document.getElementById("er-study-practice");
        if (!g) return;
        if (!document.getElementById("er-kendra-style")) {
          var st = document.createElement("style");
          st.id = "er-kendra-style";
          st.textContent =
            ".er-kendra-closed>*:not(h2){display:none!important}" +
            ".er-kendra-toggle{float:right;min-height:44px;" +
            "padding:8px 14px;margin-left:8px;border-radius:999px;" +
            "border:1.5px solid #f97316;background:rgba(249,115,22,.12);" +
            "color:inherit;font-weight:700;cursor:pointer}" +
            ".er-kendra-pin{float:right;min-width:44px;min-height:44px;" +
            "margin-left:8px;border-radius:999px;cursor:pointer;" +
            "border:1.5px solid var(--line);background:transparent;" +
            "color:#f97316;font-size:1.15rem;line-height:1}" +
            ".er-kendra-pin[aria-pressed='true']{" +
            "border-color:#f97316;background:rgba(249,115,22,.16)}" +
            ".er-kendra-chip{min-height:44px;padding:8px 14px;" +
            "border-radius:999px;border:1.5px solid var(--line);" +
            "background:transparent;color:inherit;font-weight:700;" +
            "cursor:pointer}" +
            ".er-kendra-chip[aria-pressed='true']{border-color:#f97316;" +
            "background:rgba(249,115,22,.16)}" +
            "#er-kendra-search-card input{width:100%;box-sizing:border-box;" +
            "min-height:48px;padding:10px 14px;border-radius:12px;" +
            "border:1.5px solid var(--line);background:transparent;" +
            "color:inherit;font-size:1rem}";
          document.head.appendChild(st);
        }
        if (!document.getElementById("er-kendra-search-card")) {
          var cards0 = erKendraCards();
          if (cards0.length) {
            var sec = document.createElement("section");
            sec.className = "tb-card";
            sec.id = "er-kendra-search-card";
            sec.setAttribute("data-home-extra", "");
            sec.setAttribute("aria-label",
              erST("केंद्र खोजो", "Search a Centre"));
            sec.innerHTML = "<h2>" +
              erST("🔎 केंद्र खोजो", "🔎 Search a Centre") + "</h2>" +
              '<p style="margin:0 0 10px;color:var(--muted)">' +
              erST("सारे केंद्र बंद रहते हैं ताकि page छोटा रहे — नाम लिखो, फिर खोलो दबाओ।",
                   "All centres stay closed so the page stays short — type a name, then tap Open.") +
              "</p>" +
              '<p style="display:flex;flex-wrap:wrap;gap:8px;' +
              'margin:0 0 12px" role="group" aria-label="' +
              erST("केंद्र समूह", "Centre groups") + '">' +
              ER_KENDRA_GROUPS.map(function (g) {
                var n = g[0] === "all" ? ER_KENDRA_IDS.length :
                  g[0] === "fav" ? erKendraPins().length :
                  ER_KENDRA_IDS.filter(function (id) {
                    return ER_KENDRA_GROUP_OF[id] === g[0];
                  }).length;
                var on = (window.__erKendraGroup || "all") === g[0];
                return '<button type="button" class="er-kendra-chip" ' +
                  'data-er-kendra-group="' + g[0] +
                  '" aria-pressed="' + (on ? "true" : "false") + '">' +
                  erST(g[1], g[2]) + " (" + n + ")</button>";
              }).join("") + "</p>" +
              '<input type="search" data-er-kendra-search placeholder="' +
              erST("केंद्र का नाम — जैसे नदी, योजना, दिन",
                   "Centre name — like River, Schemes, Days") +
              '" aria-label="' + erST("केंद्र खोजो", "Search a Centre") + '">' +
              '<p style="display:flex;flex-wrap:wrap;gap:8px;' +
              'align-items:center;margin:12px 0 0">' +
              '<button class="btn btn-ghost" type="button" ' +
              'data-er-kendra-all="1">' + erST("सब खोलो", "Open all") +
              "</button>" +
              '<button class="btn btn-ghost" type="button" ' +
              'data-er-kendra-all="0">' + erST("सब बंद करो", "Close all") +
              "</button>" +
              '<b data-er-kendra-count></b></p>';
            g.insertBefore(sec, cards0[0]);
          }
        }
        erKendraCards().forEach(erKendraApply);
        erKendraSort();
        erKendraFilter();
        if (window.__erKendraObs) window.__erKendraObs.disconnect();
        if (window.MutationObserver) {
          window.__erKendraObs = new MutationObserver(function () {
            erKendraCards().forEach(erKendraApply);
            erKendraFilter();
          });
          window.__erKendraObs.observe(g, { childList: true });
        }
        if (!window.__erKendraBound) {
          window.__erKendraBound = 1;
          document.addEventListener("click", function (e) {
            var t = e.target && e.target.closest ? e.target : null;
            if (!t) return;
            var pinBtn = t.closest("[data-er-kendra-pin]");
            if (pinBtn) {
              var pid = pinBtn.getAttribute("data-er-kendra-pin");
              var pins = erKendraPins(), at = pins.indexOf(pid);
              if (at >= 0) pins.splice(at, 1); else pins.push(pid);
              erKendraPinSave(pins);
              erKendraCards().forEach(erKendraApply);
              erKendraSort();
              erKendraFilter();
              return;
            }
            var tg = t.closest("[data-er-kendra-toggle]");
            if (tg) {
              var id = tg.getAttribute("data-er-kendra-toggle");
              window.__erKendraOpen[id] = !window.__erKendraOpen[id];
              erKendraApply(document.getElementById(id));
              return;
            }
            var grpBtn = t.closest("[data-er-kendra-group]");
            if (grpBtn) {
              window.__erKendraGroup =
                grpBtn.getAttribute("data-er-kendra-group");
              document.querySelectorAll("[data-er-kendra-group]")
                .forEach(function (b) {
                  b.setAttribute("aria-pressed",
                    b === grpBtn ? "true" : "false");
                });
              erKendraFilter();
              return;
            }
            var all = t.closest("[data-er-kendra-all]");
            if (all) {
              var open = all.getAttribute("data-er-kendra-all") === "1";
              ER_KENDRA_IDS.forEach(function (id) {
                window.__erKendraOpen[id] = open;
              });
              erKendraCards().forEach(erKendraApply);
            }
          });
          document.addEventListener("input", function (e) {
            if (e.target && e.target.closest &&
                e.target.closest("[data-er-kendra-search]"))
              erKendraFilter();
          });
        }
      }
