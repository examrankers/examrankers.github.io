/* ExamRankers home render (13 Dec 2026 speed split).
   renderHome ka asli code yahan hai; app.js ka stub pehli baar
   home view chahiye hone par ise load karta hai (index.html par
   preload). Category page par ye file tab tak nahi aati jab tak
   home view na khule. Badlaav yahin karo, app.js mein nahi. */
window.erRenderHomeReal = function renderHome(examKey, allPapers, sideOnly) {
        /* Speed split (13 Dec 2026): series page ka code lazy hai —
           pehli baar exam khulne par home-series.js load hota hai,
           phir wahi page dobara render ho jata hai (saari binding
           dusre render mein hoti hai). Load fail par home khul
           jata hai, agla click phir koshish karta hai. */
        if (examKey && typeof window.erSeriesPageHtml !== "function" &&
            !ER_SERIES_LOADED) {
          erSideOnly = openExamKeySide(examKey, sideOnly);
          erSaveView({ v: "home", exam: examKey || "", all: !!allPapers,
                       side: erSideOnly || "" });
          clearLastResult();
          openExamKey = examKey;
          showAllPapers = false;
          setInstrMode(false);
          setPlayerMode(false);
          applyYctTheme(isBookExam(openExamKey) || isYctPage());
          setTabs("series");
          app.innerHTML =
            '<div class="tb-loading" id="tb-loading" role="status">' +
            '<span class="tb-spinner" aria-hidden="true"></span>' +
            '<p class="tb-loading-title">Test Series</p>' +
            '<p>टेस्ट खुल रहा है, थोड़ा इंतज़ार करें…</p>' +
            '<button class="btn btn-ghost" type="button" id="tb-load-back">वापस जाएँ</button>' +
            '</div>';
          document.getElementById("tb-load-back").addEventListener("click", function () { renderHome(); });
          window.scrollTo(0, 0);
          var wantExamKey = examKey;
          erLoadHomeSeries(function (ok) {
            if (openExamKey !== wantExamKey) return;
            if (ok && typeof window.erSeriesPageHtml === "function")
              renderHome(wantExamKey, allPapers, sideOnly);
            else renderHome();
          });
          return;
        }
        erSideOnly = openExamKeySide(examKey, sideOnly);
        erSaveView({ v: "home", exam: examKey || "", all: !!allPapers,
                     side: erSideOnly || "" });
        clearLastResult();
        openExamKey = examKey || null;
        showAllPapers = !!allPapers && !openExamKey;
        setInstrMode(false);
        setPlayerMode(false);
        applyYctTheme(isBookExam(openExamKey) || isYctPage());
        setTabs(openExamKey ? "series" : (showAllPapers || erSideOnly === "papers" ? "papers" : (erSideOnly ? "series" : "home")));
        var savedList = allProgress();
        var bellDot = document.getElementById("bell-dot");
        if (bellDot) bellDot.hidden = !savedList.length;
        var savedById = {};
        savedList.forEach(function (p) { savedById[p.testId] = p; });

        /* papers ko exam ke hisaab se baanto; har exam ke andar naya saal
           pehle, phir taarikh aur Shift 1, 2, 3 ke kram mein */
        var byExam = {};
        CATEGORIES.forEach(function (c, i) {
          var k = examKeyOf(c.id);
          if (!byExam[k]) byExam[k] = [];
          byExam[k].push({ c: c, idx: i, sk: paperSortKey(c) });
        });
        Object.keys(byExam).forEach(function (k) {
          byExam[k].sort(function (a, b) {
            return ((a.sk.grp || 0) - (b.sk.grp || 0)) || (b.sk.year - a.sk.year) || (a.sk.date - b.sk.date) || (a.sk.shift - b.sk.shift) || (a.idx - b.idx);
          });
        });
        if (openExamKey && !(byExam[openExamKey] && byExam[openExamKey].length)) openExamKey = null;
        if (!openExamKey && !showAllPapers && !erSideOnly) setTabs("home");

        function escAttr(s) { return esc(s).replace(/"/g, "&quot;"); }
        var bookIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>';
        var searchIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>';
        var catIcons = {
          yct: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3v5.2L4.9 18a2 2 0 0 0 1.8 3h10.6a2 2 0 0 0 1.8-3L14 8.2V3"/><path d="M8.5 3h7"/><path d="M7.4 14.5h9.2"/><circle cx="12" cy="17.2" r="1.1"/><circle cx="14.6" cy="16.4" r="0.7"/></svg>',
          railway: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14"/><path d="M9.5 20L11 16M14.5 20L13 16"/><path d="M9 13h.01M15 13h.01"/></svg>',
          ssc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21v-9M9.5 21v-9M14.5 21v-9M19 21v-9"/><path d="M3 12l9-7 9 7z"/></svg>',
          banking: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5h.01M17.5 14.5h.01"/></svg>',
          state: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h12l-2.5 3.5L17 11H5"/></svg>',
        defence: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.6-3 8.1-7 10-4-1.9-7-5.4-7-10V6z"/><path d="M9 11.5l2.2 2.2L15.5 9.5"/></svg>',
          other: bookIc
        };

        var icFile = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2.5h9L19 6.5v15H6z"/><path d="M14.5 2.5v4.5H19M9 11h6M9 14.5h6M9 18h4"/></svg>';
        var icClock = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>';
        var icAward = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M8.8 13.5L7 21l5-2.6L17 21l-1.8-7.5"/></svg>';
        var icCal = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
        var icGlobe = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg>';

        var icTranslate = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>';
        var icBolt = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2z"/></svg>';
        var icArrowR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';
        var icChev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9.5 6 6 6-6"/></svg>';

        /* home/series rows aur cards ke neeche section breakup — har jagah
           ek hi order/count (testBreakupFor). */
        function testSectionLineHtml(c) {
          var b = testBreakupFor(c);
          if (!b) return "";
          /* mixed paper (NTPC/ALP/Technician/JE/Group D): pattern counts
             hain, section-order nahi — note ke saath dikhao, taaki user
             section-wise kram ki ummeed na kare. Verified exams aur
             CDS/NDA (alag paper) mein note nahi. */
          var _k = examKeyOf(c.id);
          var _note = (_k && !SECTION_DATA[_k] && _k !== "cds" && _k !== "nda") ? " · सवाल मिले-जुले क्रम में" : "";
          return '<span class="test-sections">सेक्शन: ' + b + _note + '</span>';
        }
        function seriesBreakupLineHtml(key) {
          if (isBookExam(key)) return "";
          var bl = bankSectionsForKey(key);
          if (!bl.length) return "";
          if (key === "cds" || key === "nda") return '<span class="test-sections">अलग-अलग पेपर — हर विषय का अपना पेपर</span>';
          if (key === "afcat") return '<span class="test-sections">सेक्शन: ' + sectionBreakupText(bl) + ' · क्रम पेपर के अनुसार बदलता है</span>';
          var note = SECTION_DATA[key] ? "" : " · सवाल मिले-जुले क्रम में";
          return '<span class="test-sections">सेक्शन: ' + sectionBreakupText(bl) + note + '</span>';
        }
        function seriesInfoSectionsHtml(key) {
          if (isBookExam(key)) return "";
          var bl = bankSectionsForKey(key);
          if (!bl.length) return "";
          if (key === "cds" || key === "nda") return '<div><dt>सेक्शन</dt><dd>अलग-अलग पेपर — हर विषय का अपना पेपर (' + sectionBreakupText(bl) + ')</dd></div>';
          if (key === "afcat") return '<div><dt>सेक्शन (प्रति पेपर)</dt><dd>' + sectionBreakupText(bl) + ' — क्रम पेपर के अनुसार बदलता है</dd></div>';
          var note = SECTION_DATA[key] ? "" : " — सवाल मिले-जुले क्रम में हैं";
          return '<div><dt>सेक्शन (प्रति पेपर)</dt><dd>' + sectionBreakupText(bl) + note + '</dd></div>';
        }
        function cardHtml(item, def, catTitle) {
          var c = item.c;
          var prog = savedById[c.id] || null;
          var enParts = (c.en || "").split("·");
          var dateLine = enParts.length > 1 ? enParts.slice(1).join("·").trim() : "";
          var secText = testBreakupFor(c).replace(/<[^>]+>/g, " ");
          var hay = (c.name + " " + (c.en || "") + " " + def.title + " " + (def.alias || "") + " " + catTitle + " " + secText).toLowerCase();
          var yg = def.key + "-" + (item.sk.grp || 0) + "-" + item.sk.year;
          var sfAttrs = ' data-sf-year="' + paperYear(c) + '" data-sf-lang="' +
            (c.enOnly ? "en" : (c.hiOnly ? "hi" : "both")) + '" data-sf-type="' +
            erTestType(c).key + '" data-sf-done="' +
            (attempts.some(function (r) { return r.testId === c.id; }) ? "1" : "0") +
            '" data-sf-resume="' + (prog ? "1" : "0") + '" data-sf-q="' + c.questions.length +
            '" data-sf-min="' + (c.minutes || 10) + '" data-sf-idx="' + item.idx + '" data-sf-cat="' + erCatOfExam(def.key) + '" data-sf-fav="' + (erFavHas(c.id) ? "1" : "0") +
            '" data-pyq="' + (/original paper/i.test(c.en || "") && !/similar/i.test(c.en || "") ? "1" : "0") + '"';
          var cardBody =
            '<span class="card-top"><span class="card-ic">' + c.icon + '</span><span class="card-tags"><span class="tag-type">' + erTestType(c).label + '</span><span class="tag-free">FREE</span></span></span>' +
            '<h3>' + esc(c.name) + '</h3>' +
            (dateLine ? '<p class="card-date">' + icCal + esc(dateLine) + '</p>' : '') +
            '<span class="card-meta2"><span>' + icFile + '<span class="num">' + c.questions.length + '</span> सवाल</span><span>' + icClock + '<span class="num">' + (c.minutes || 10) + '</span> मिनट</span><span class="card-pace"><span class="num">' + Math.round((c.minutes || 10) * 60 / Math.max(1, c.questions.length)) + '</span> सेकंड/सवाल</span><span>' + icAward + '<span class="num">' + (Math.round(effQuestions(c) * (c.marksEach || 1) * 100) / 100) + '</span> अंक</span>' + (erMarksNote(c) ? '<span class="marks-note">(' + esc(erMarksNote(c)) + ')</span>' : '') + (c.negLabel ? '<span class="neg">−' + esc(c.negLabel) + ' नेगेटिव</span>' : '<span class="neg-none">कोई नेगेटिव नहीं</span>') + '</span>' + testSectionLineHtml(c);
          if (prog) {
            var pctDone = prog.total ? Math.round(prog.answered / prog.total * 100) : 0;
            return '<article class="cat-card has-resume" data-yg="' + yg + '" data-search="' + escAttr(hay) + '"' + sfAttrs + '>' +
              erFavBtnHtml(c.id) + cardBody +
              '<p class="resume-info"><span class="num">' + prog.answered + '/' + prog.total + '</span> सवाल, <span class="num">' + fmtTime(prog.timeLeft) + '</span> बचा · ' + (prog.mode === "practice" ? "Practice mode" : "Exam mode") + '</p>' +
              '<span class="resume-track" aria-hidden="true"><span style="width:' + pctDone + '%"></span></span>' +
              '<span class="card-foot card-foot-resume">' +
                '<button class="btn btn-primary btn-sm" type="button" data-resume="' + c.id + '">जारी रखें</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-fresh="' + c.id + '">नए सिरे से शुरू करें</button>' +
                
              '</span></article>';
          }
          return '<article class="cat-card" data-yg="' + yg + '" data-search="' + escAttr(hay) + '"' + sfAttrs + '>' +
            erFavBtnHtml(c.id) +
            '<button class="cat-card-main" type="button" data-start="' + c.id + '">' + cardBody +
            '<span class="card-foot"><span class="card-lang">' + icGlobe + (c.enOnly ? 'English only' : (c.hiOnly ? 'केवल हिंदी' : 'हिंदी + English · Bilingual')) + '</span><span class="cat-go"><span>Start Test</span><span aria-hidden="true">→</span></span></span></button>' +
            '</article>';
        }

        function examHtml(def, catTitle) {
          var items = byExam[def.key];
          if (!items || !items.length) return "";
          var qn = 0;
          items.forEach(function (it) { qn += it.c.questions.length; });
          var cards = "", lastYg = null;
          var isYctExam = def.key === "ycthin" || def.key === "reasoning" || def.key === "pcsgs" || def.key === "secctl" || def.key === "upsi" || def.key === "lekhpal" || def.key === "mppsc" || def.key === "railsubj";
          items.forEach(function (it, ii) {
            var yg = isYctExam ? yctChapterOfId(it.c.id).chapter : (it.sk.grp || 0) + "-" + it.sk.year;
            if (yg !== lastYg) {
              lastYg = yg;
              var yc = 0;
              for (var j = ii; j < items.length && (isYctExam ? yctChapterOfId(items[j].c.id).chapter : (items[j].sk.grp || 0) + "-" + items[j].sk.year) === yg; j++) yc++;
              cards += '<div class="year-divider" data-yg="' + def.key + "-" + yg + '"><b class="num">' + esc(isYctExam ? yctChapterLabel(it) : (it.sk.label || it.sk.year)) + '</b><span>' + yc + ' पेपर</span></div>';
            }
            cards += cardHtml(it, def, catTitle);
          });
          return '<div class="exam-block" id="exam-' + def.key + '">' +
            '<div class="exam-head"><h3>' + esc(def.title) + '</h3><span class="exam-line"></span><span class="exam-count num">' + items.length + ' पेपर · ' + qn + ' सवाल</span></div>' +
            '<div class="cat-grid">' + cards + '</div></div>';
        }

        /* ek exam = ek series card: icon, title, Total/Free Tests, bhasha,
           andar ke pehle 3 paper + "+N more tests" — counts hamare apne */
        /* series ki bhasha — papers ke asal text se (Hindi/English dono,
           sirf Hindi, ya sirf English) */
        function seriesLangLabel(items, defKey) {
          if (defKey && seriesLangCache[defKey]) return seriesLangCache[defKey];
          var hasHi = false, hasEn = false;
          items.forEach(function (it) {
            if (it.c.__lang != null) {
              if (it.c.__lang & 1) hasHi = true;
              if (it.c.__lang & 2) hasEn = true;
              return;
            }
            if (it.c.enOnly) hasEn = true;
            it.c.questions.forEach(function (qq) {
              if (qq.qe || qq.hiMissing) hasEn = true;
              if (!it.c.enOnly && !qq.hiMissing) hasHi = true;
            });
          });
          var label = hasHi && hasEn ? "Hindi, English" : (hasHi ? "Hindi only" : "English only");
          if (defKey) seriesLangCache[defKey] = label;
          return label;
        }

        /* ek exam = ek series card: lilac band, badge, bolt pill, title,
           Total/Free Tests, bhasha, pehle 3 paper + "+N more tests",
           neeche chauda cyan "View Test Series" — counts hamare apne */
        function seriesCardHtml(def) {
          var items = byExam[def.key];
          if (!items || !items.length) return "";
          var bullets = items.slice(0, 3).map(function (it) {
            return '<span>' + esc(it.c.name) + '</span>';
          }).join("");
          if (items.length > 3) bullets += '<span class="series-more">+' + (items.length - 3) + ' more tests</span>';
          return '<button class="series-card" type="button" data-open-exam="' + def.key + '" aria-label="' + escAttr(def.title) + ' — ' + items.length + ' टेस्ट देखें">' +
            '<span class="series-band"><span class="series-badge">' + items[0].c.icon + '</span>' +
            '<span class="series-bolt" aria-hidden="true">' + icBolt + '</span></span>' +
            '<span class="series-body">' +
              '<h3>' + esc(def.title) + '</h3>' +
              '<span class="series-counts"><span><b class="num">' + items.length + '</b>Total Tests</span><span class="sep" aria-hidden="true">|</span><span class="free-part"><b class="num">' + items.length + '</b>Free Tests</span></span>' +
              '<span class="series-lang">' + icTranslate + seriesLangLabel(items, def.key) + '</span>' +
              seriesBreakupLineHtml(def.key) +
              (function () {
                var nP = 0, nF = 0;
                items.forEach(function (it) {
                  if (/original paper/i.test(it.c.en || "") && !/similar/i.test(it.c.en || "")) nP++; else nF++;
                });
                var parts = [];
                if (isBookExam(def.key)) parts.push("Chapter-wise " + items.length);
                else parts.push("Chapter-wise · Sectional");
                if (nP) parts.push("PYQ " + nP);
                if (nF && !isBookExam(def.key)) parts.push("Full Test " + nF);
                return '<span class="series-tabs-line">' + parts.join(" · ") + '</span>';
              })() +
              '<span class="series-divider" aria-hidden="true"></span>' +
              '<span class="series-bullets">' + bullets + '</span>' +
            '</span>' +
            '<span class="series-cta">View Test Series</span>' +
            '</button>';
        }

        /* series page ka code assets/home-series.js mein hai (upar loader dekho) */
        var seriesHtml = "", examCount = 0, openCat = null, openDef = null, openItems = null;
        var catInfos = [];
        EXAM_CATALOG.forEach(function (cat) {
          var cards = "", tn = 0, qn = 0, defs = [];
          cat.exams.forEach(function (def) {
            if (byExam[def.key] && byExam[def.key].length) {
              cards += seriesCardHtml(def); examCount++;
              defs.push(def);
              tn += byExam[def.key].length;
              byExam[def.key].forEach(function (it) { qn += it.c.questions.length; });
              if (def.key === openExamKey) { openCat = cat; openDef = def; openItems = byExam[def.key]; }
            }
          });
          if (!defs.length) return;
          var band = '<div class="cat-band"><span class="cat-band-ic">' + (catIcons[cat.cat] || bookIc) + '</span>' +
            '<div class="cat-band-text"><h2>' + esc(cat.title) + '</h2><p>' + esc(cat.sub) + '</p></div>' +
            '<span class="cat-band-count num">' + tn + ' टेस्ट<br>' + qn + ' सवाल</span></div>';
          catInfos.push({ cat: cat, band: band, defs: defs, cards: cards });
        });
        /* homepage arrangement (arrangement research): bade exam
           pehle, vishayvaar teesra; catalogue ke upar category-pill
           filter — pill dabane par wahi shreni dikhti hai. */
        var catPriority = { ssc: 0, railway: 1, yct: 2, defence: 3, banking: 4, state: 5, other: 6 };
        catInfos.sort(function (a, b) {
          var pa = catPriority[a.cat.cat] != null ? catPriority[a.cat.cat] : 9;
          var pb = catPriority[b.cat.cat] != null ? catPriority[b.cat.cat] : 9;
          return pa - pb;
        });
        seriesHtml = catInfos.map(function (info) {
          return '<section class="cat-block cat-' + info.cat.cat + '" id="cat-' + info.cat.cat + '">' + info.band +
            '<div class="series-grid">' + info.cards + '</div></section>';
        }).join("");
        var catPillLabels = { ssc: "SSC", railway: "Railway", yct: "Subject-wise", defence: "Defence", banking: "Banking", state: "BPSC", other: "अन्य" };
        var erPillHtml = '<nav class="er-cat-pills" data-home-extra aria-label="श्रेणी चुनो">' +
          '<button type="button" class="er-cat-pill active" data-cat-filter="all" aria-pressed="true">सभी</button>' +
          catInfos.map(function (info) {
            return '<button type="button" class="er-cat-pill" data-cat-filter="' + info.cat.cat + '" aria-pressed="false">' + esc(catPillLabels[info.cat.cat] || info.cat.title) + '</button>';
          }).join("") + '</nav>';
        /* saare 428 paper cards (search / Previous Year Papers) tabhi
           banao jab dikhane hon — home khulte hi banane se phone atak
           jata tha, jabki default view mein woh chhupe rehte hain */
        ensureTestSections = function () {
          var el = document.getElementById("test-sections");
          if (!el || el.getAttribute("data-built")) return;
          var sectionsHtml = "";
          catInfos.forEach(function (info) {
            var blocks = "";
            info.defs.forEach(function (def) { blocks += examHtml(def, info.cat.title); });
            sectionsHtml += '<section class="cat-block cat-' + info.cat.cat + '">' + info.band + blocks + '</section>';
          });
          el.innerHTML = sectionsHtml;
          el.setAttribute("data-built", "1");
        };

        var checkIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
        var adhureHtml = "";
        if (savedList.length) {
          adhureHtml =
            '<section class="resume-section" id="adhure-tests" aria-label="अधूरे टेस्ट">' +
              '<div class="resume-head"><h2>अधूरे टेस्ट</h2><span class="resume-count num">' + savedList.length + '</span>' +
              '<p>अधूरा टेस्ट जारी रखें।</p></div>' +
              '<div class="resume-list">' +
              savedList.map(function (p) {
                return '<div class="resume-row"><div class="resume-main"><b>' + esc(p.name) + '</b>' +
                  '<span><span class="num">' + p.answered + '/' + p.total + '</span> सवाल, <span class="num">' + fmtTime(p.timeLeft) + '</span> बचा · ' + (p.mode === "practice" ? "Practice mode" : "Exam mode") + '</span></div>' +
                  '<div class="resume-actions">' +
                    '<button class="btn btn-primary btn-sm" type="button" data-resume="' + p.testId + '">जारी रखें</button>' +
                    '<button class="btn btn-ghost btn-sm" type="button" data-fresh="' + p.testId + '">नए सिरे से शुरू करें</button>' +
                  '</div></div>';
              }).join("") +
              '</div></section>';
        }
        /* Your Exams row hataya (homepage clean, 11 Dec 2026) — wahi 18
           exams "अपनी परीक्षा चुनो" grid mein pehle se hain; duplicate row
           sirf jagah khati thi. Koi exam/test delete nahi hua. */

        /* ===== ExamRank brief homepage: hero -> trust -> categories ->
           section/year -> how -> PYQ strips -> series catalogue ->
           why free -> FAQ -> footer CTA. Counts site se gin kar
           (CATEGORIES / totalQuestions) — invent nahi. (11 Dec 2026:
           Your Exams row, Popular rows aur Sample-Result section hataye
           — wahi cheez dobara dikhate the.) ===== */
        var erTotalTests = CATEGORIES.length;
        var erTotalQ = totalQuestions();
        function erCountCat(catKey) {
          var tn = 0, qn = 0;
          EXAM_CATALOG.forEach(function (cat) {
            if (cat.cat !== catKey) return;
            cat.exams.forEach(function (def) {
              (byExam[def.key] || []).forEach(function (it) { tn++; qn += it.c.questions.length; });
            });
          });
          return { t: tn, q: qn };
        }
        function erCountExam(key) {
          var tn = 0, qn = 0;
          (byExam[key] || []).forEach(function (it) { tn++; qn += it.c.questions.length; });
          return { t: tn, q: qn };
        }
        /* home category card par bookmark pill: is category/exam ke
           papers mein bookmark kiye gaye sawalon ki ginti — sirf user
           ke apne browser ka data (bmLoad), koi dusre student ka data
           nahi. 0 ho to pill dikhta hi nahi. */
        function bmCountKeys(keys) {
          var m = bmLoad(), n = 0;
          keys.forEach(function (k) {
            (byExam[k] || []).forEach(function (it) { var a = m[it.c.id]; if (a) n += a.length; });
          });
          return n;
        }
        function bmCountCat(catKey) {
          var keys = [];
          EXAM_CATALOG.forEach(function (cat) {
            if (cat.cat !== catKey) return;
            cat.exams.forEach(function (def) { keys.push(def.key); });
          });
          return bmCountKeys(keys);
        }
        function bmTotal() {
          var m = bmLoad(), n = 0;
          Object.keys(m).forEach(function (k) { n += (m[k] || []).length; });
          return n;
        }
        function erFmt(n) { return n.toLocaleString("en-IN"); }
        var erHeroHtml =
          '<section class="er-hero" data-home-extra aria-label="ExamRankers">' +
            '<div class="er-hero-main">' +
            '<span class="er-free-pill">SSC · रेलवे · डिफेंस — सभी टेस्ट बिल्कुल फ्री</span>' +
            '<h1>परीक्षा की तैयारी,<br><span class="er-hero-hl">टेस्ट से शुरू करो।</span></h1>' +
            '<p><b class="num">' + erFmt(erTotalTests) + ' टेस्ट</b> · <b class="num">' + erFmt(erTotalQ) + ' सवाल</b> · पिछले साल के असली पेपर (PYQ) · हर सवाल का विस्तृत हल। टेस्ट देने के लिए Google से लॉगिन करो — लॉगिन के बाद कोई पेमेंट नहीं।</p>' +
            '<div class="er-hero-ctas">' +
              '<button class="er-cta-primary" type="button" data-er-start>फ्री टेस्ट शुरू करो</button>' +
              '<button class="er-cta-secondary" type="button" data-er-allpapers>Previous-Year Papers देखें</button>' +
            '</div>' +
            '<div class="er-hero-search">' + searchIc +
              '<input id="er-hero-search" type="search" autocomplete="off" placeholder="SSC CGL, RRB NTPC, ALP खोजें…" aria-label="टेस्ट खोजें">' +
            '</div>' +
            '<div class="er-hero-pop"><span>लोकप्रिय:</span>' +
              '<button type="button" data-er-pop="SSC CGL">SSC CGL</button>' +
              '<button type="button" data-er-pop="RRB NTPC">RRB NTPC</button>' +
              '<button type="button" data-er-pop="AFCAT">AFCAT</button>' +
              '<button type="button" data-er-pop="सामान्य विज्ञान">सामान्य विज्ञान</button>' +
            '</div>' +
          '</div>' +
          '<div class="er-hero-art" aria-hidden="true"><div class="er-rank-card">' +
            '<h3>टेस्ट के बाद ऐसा रिज़ल्ट</h3>' +
            '<div class="er-rank-big">132.5/200 <small>नमूना</small></div>' +
            '<div class="er-rank-bars"><i style="height:68%"></i><i style="height:79%"></i><i style="height:71%"></i><i style="height:86%"></i></div>' +
            '<div class="er-rank-labels"><span>Quant</span><span>Reasoning</span><span>एक्यूरेसी</span><span>हल किए</span></div>' +
            '<div class="er-rank-foot"><span>स्कोर पहले</span><span>सेक्शन-वार एनालिसिस</span></div>' +
          '</div></div>' +
          '</section>'; /* trust strip hatayi (11 Dec): wahi counts/free/login hero mein pehle se hain */
        var erCatDefs = [
          { title: "SSC", exams: "CGL · CHSL · GD Constable · MTS", icon: catIcons.ssc, counts: erCountCat("ssc"), bm: bmCountCat("ssc"), attr: 'data-er-scroll="cat-ssc"' },
          { title: "Railway", exams: "RRB ALP · NTPC · Group D · JE · Technician", icon: catIcons.railway, counts: erCountCat("railway"), bm: bmCountCat("railway"), attr: 'data-er-scroll="cat-railway"' },
          { title: "Subject-wise Test", exams: "सामान्य विज्ञान · GK · कंप्यूटर · English Tests", icon: catIcons.yct, counts: erCountCat("yct"), bm: bmCountCat("yct"), attr: 'data-er-scroll="cat-yct"' },
          { title: "Defence", exams: "CDS · NDA · AFCAT · Agniveer", icon: catIcons.defence, counts: erCountCat("defence"), bm: bmCountCat("defence"), attr: 'data-er-scroll="cat-defence"' },
          { title: "Banking", exams: "IBPS Clerk · IBPS PO", icon: catIcons.banking, counts: erCountCat("banking"), bm: bmCountCat("banking"), attr: 'data-er-scroll="cat-banking"' },
          { title: "BPSC", exams: "BPSC CCE Prelims", icon: catIcons.state, counts: erCountCat("state"), bm: bmCountCat("state"), attr: 'data-er-scroll="cat-state"' },
          { title: "AFCAT", exams: "Air Force Common Admission Test", icon: (byExam.afcat && byExam.afcat[0] ? byExam.afcat[0].c.icon : catIcons.defence), counts: erCountExam("afcat"), bm: bmCountKeys(["afcat"]), attr: 'data-open-exam="afcat"' },
          { title: "RPF SI", exams: "Railway Protection Force SI", icon: (byExam.rpfsi && byExam.rpfsi[0] ? byExam.rpfsi[0].c.icon : catIcons.railway), counts: erCountExam("rpfsi"), bm: bmCountKeys(["rpfsi"]), attr: 'data-open-exam="rpfsi"' },
          { title: "सभी परीक्षाएँ", exams: "सारे Previous-Year Papers एक जगह", icon: bookIc, counts: { t: erTotalTests, q: erTotalQ }, bm: bmTotal(), attr: "data-er-allpapers" }
        ];
        var erCatHtml =
          '<section data-home-extra aria-label="परीक्षा श्रेणियाँ">' +
            '<div class="er-sec-head"><h2>अपनी परीक्षा चुनो</h2></div>' +
            '<div class="er-cat-grid">' +
            erCatDefs.filter(function (d) { return d.counts.t > 0; }).map(function (d) {
              return '<button class="er-cat-card" type="button" ' + d.attr + '>' +
                '<span class="er-cat-top"><span class="er-cat-ic">' + d.icon + '</span><span class="tag-free">FREE</span></span>' +
                '<h3>' + esc(d.title) + '</h3><span class="er-cat-exams">' + esc(d.exams) + '</span>' +
                '<span class="er-cat-counts"><b class="num">' + erFmt(d.counts.t) + '</b> टेस्ट · <b class="num">' + erFmt(d.counts.q) + '</b> सवाल' + (d.bm ? '<span class="er-bm-pill">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5h12V21l-6-4.2L6 21z"/></svg>' + '<span class="num">' + d.bm + '</span> बुकमार्क</span>' : '') + '</span>' +
              '</button>';
            }).join("") +
            '</div></section>';
        var erHowHtml = '';
        /* "लोकप्रिय टेस्ट" ki 6 rows hatayi (homepage clean, 11 Dec 2026) —
           wahi 6 pehle paper series catalogue mein neeche pehle se hain.
           Sirf PYQ wali do strips rakhi hain — id="popular-tests" wahi hai,
           kyunki "फ्री टेस्ट शुरू करो" button yahin scroll karta hai. */
        var erPopularHtml =
          '<section data-home-extra id="popular-tests" aria-label="PYQ Analysis और प्रश्न बैंक">' +
            '<div class="er-pyq-strip"><b>Previous-Year Papers</b><span><span class="num">' + erFmt(erTotalTests) + '</span> पेपर</span>' +
            '<button class="btn btn-primary btn-sm" type="button" data-er-allpapers>सारे पेपर देखें</button></div>' +
            '<div class="er-pyq-strip"><b>PYQ Analysis</b>' +
            '<span class="er-pyq-actions"><button class="btn btn-primary btn-sm" type="button" data-pyq-analysis>एनालिसिस देखें</button><button class="btn btn-ghost btn-sm" type="button" data-pyq-bank>प्रश्न बैंक देखें</button></span></div>' +
          '</section>';
        var erWhyHtml =
          '<section data-home-extra aria-label="ExamRankers क्यों">' +
            '<div class="er-sec-head"><h2>अभी फ्री, बिना किसी छिपी शर्त के</h2></div>' +
            '<div class="er-free-banner"><span class="er-zero">₹0<small>अभी बिल्कुल फ्री</small></span>' +
              '<ul><li>लॉगिन के बाद सभी <span class="num">' + erFmt(erTotalTests) + '</span> टेस्ट, बिना रोक</li>' +
              '<li>हर सवाल का पूरा हल — Key Points के साथ</li>' +
              '<li>सेक्शन-वार एनालिसिस और प्रगति</li>' +
              '<li>हिंदी + English दोनों मोड</li></ul></div>' + '</section>';
        /* "रिज़ल्ट ऐसा दिखेगा" section hataya (homepage clean, 11 Dec 2026) —
           wahi namuna (132.5/200) hero ke rank card mein pehle se hai. */
        var erFaqHtml =
          '<section data-home-extra aria-label="आम सवाल">' +
            '<div class="er-sec-head"><h2>आम सवाल</h2></div><div class="er-faq">' +
            '<details><summary>क्या सच में फ्री है?</summary><p>हाँ, अभी 100% फ्री।</p></details>' +
            '<details><summary>Google लॉगिन क्यों ज़रूरी है?</summary><p>टेस्ट और प्रगति एक जगह रखने के लिए।</p></details>' +
            '<details><summary>हिंदी में टेस्ट दे सकता हूँ?</summary><p>हाँ — हिंदी, English या दोनों।</p></details>' +
            '<details><summary>Previous-Year Papers कहाँ से आए?</summary><p>असली पेपर के कार्ड पर ORIGINAL PAPER लिखा है। Practice, Mock और Chapter Test पर उनका अपना नाम लिखा है।</p></details>' +
            '<details><summary>अधूरा टेस्ट फिर से मिलेगा?</summary><p>हाँ, अधूरे टेस्ट से जारी रख सकते हो।</p></details>' +
            '</div></section>';
        var erFinalHtml =
          '<section class="er-final-cta" data-home-extra>' +
            '<h2>सभी ' + erFmt(erTotalTests) + ' टेस्ट अभी बिल्कुल फ्री हैं</h2>' +
            
            '<button class="er-cta-primary" type="button" data-er-start>फ्री टेस्ट शुरू करो</button>' +
          '</section>';

        app.innerHTML =
          '<div class="view-in tb-home">' +
          erHeroHtml +
          (openExamKey ? "" : erInstallHtml()) +
          adhureHtml +
          '<p class="search-count num" id="search-count" aria-live="polite"></p>' +
          erSfBarHtml() +
          erCatHtml +
          (openExamKey && openDef && typeof window.erSeriesPageHtml === "function" ?
            window.erSeriesPageHtml(openDef, openCat, openItems, {
              savedById: savedById, icTranslate: icTranslate,
              icChev: icChev, testSectionLineHtml: testSectionLineHtml,
              seriesInfoSectionsHtml: seriesInfoSectionsHtml,
              seriesLangLabel: seriesLangLabel }) :
            '<div id="series-page" style="display:none"></div>') +
          erPillHtml +
          '<div id="series-sections">' + seriesHtml + '</div>' +
          '<div id="test-sections"></div>' +
          '<div class="no-results" id="no-results" hidden><b>कोई टेस्ट नहीं मिला</b><button class="btn btn-ghost btn-sm" id="no-results-clear" type="button">खोज साफ़ करें</button></div>' +
          erPopularHtml +
          (openExamKey ? "" : '<div id="er-study-slot" data-home-extra></div>') +
          erHowHtml +
          erWhyHtml +
          erFaqHtml +
          erFinalHtml +
          '<footer class="site-foot" data-home-extra><div class="foot-line"><span class="foot-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-1.8-1.5-4-2-7.5-2v14c3.5 0 5.7.5 7.5 2 1.8-1.5 4-2 7.5-2V4c-3.5 0-5.7.5-7.5 2z"/><path d="M12 6v14"/></svg></span></div>' +
          '<b>ExamRankers</b> · अभी 100% फ्री।<br>' +
          'किसी सरकारी संस्था से जुड़ा नहीं है।</footer>' +
          '</div>';

        app.querySelectorAll("[data-open-exam]").forEach(function (b) {
          b.addEventListener("click", function () { renderHome(b.getAttribute("data-open-exam")); });
        });
        app.querySelectorAll("[data-cat-filter]").forEach(function (b) {
          b.addEventListener("click", function () {
            var f = b.getAttribute("data-cat-filter");
            if (erSideOnly) {
              /* side-only mein pill = sirf wahi category khule,
                 link bhi usi ka ho jaye */
              erSideOnly = f === "all" ? "series" : "cat:" + f;
              erSaveView({ v: "home", exam: "", all: false,
                           side: erSideOnly });
              try {
                var wantHash = f === "all" ? "#test-series" : "#exams-" + f;
                if (window.location.hash !== wantHash)
                  history.pushState(null, "", wantHash);
              } catch (e) {}
              applyHomeSearch();
              return;
            }
            app.querySelectorAll("[data-cat-filter]").forEach(function (x) {
              var on = x === b;
              x.classList.toggle("active", on);
              x.setAttribute("aria-pressed", on ? "true" : "false");
            });
            app.querySelectorAll("#series-sections .cat-block").forEach(function (blk) {
              blk.style.display = (f === "all" || blk.id === "cat-" + f) ? "" : "none";
            });
          });
        });
        var backBtn = document.getElementById("exam-back");
        if (backBtn) backBtn.addEventListener("click", function () {
          var catId = openCat ? "cat-" + openCat.cat : null;
          renderHome();
          if (catId) {
            var el = document.getElementById(catId);
            if (el) el.scrollIntoView({ block: "start" });
          }
        });
        var siBtn = document.getElementById("sections-info-btn");
        if (siBtn) siBtn.addEventListener("click", function () {
          var panel = document.getElementById("sections-info");
          var open = panel.hidden;
          panel.hidden = !open;
          siBtn.setAttribute("aria-expanded", open ? "true" : "false");
        });
        /* data-start ke click delegated handler sambhalta hai (neeche) —
           search wale cards baad mein bante hain, unpar bhi chalega */
        /* Resume/Fresh ke click ek hi delegated handler sambhalta hai
           (TEST ENGINE ke paas) — re-render par binding chhutne ka
           khatra nahi, aur tap par turant feedback milta hai */

        /* header search ka filter (applyHomeSearch shell code mein hai) */
        document.getElementById("no-results-clear").addEventListener("click", function () { clearHomeSearch(true); });
        erSfBind();
        applyHomeSearch();
        erFillHomeStudy();
        erFillInstall();
        /* series page ka code (home-series.js,
           ~8.3 KB gzip) ab khaali samay mein pehle se NAHI aata —
           sirf exam/series ki taraf sanket (hover/focus/tap)
           milne par load hota hai, taaki homepage par rehne
           wale aam session use download/parse na karein. Sanket
           click se pehle milta hai, isliye exam page pehle
           jaisa hi turant khulta hai; bina sanket seedha click
           ho to wahi load hokar page render ho jata hai. */
        if (!openExamKey && typeof window.erSeriesPageHtml !== "function" &&
            !window.__erSeriesIntent) {
          window.__erSeriesIntent = 1;
          var erSeriesSel = "[data-open-exam],[data-examlink]," +
            "[data-nav-cat],[data-side='series']," +
            "[data-side='papers'],[data-side^='cat:']," +
            "[data-er-allpapers],[data-series-jump]";
          var erSeriesIntent = function (ev) {
            var t = ev.target;
            if (!t || !t.closest || !t.closest(erSeriesSel)) return;
            ["pointerover", "focusin", "touchstart"].forEach(
              function (type) {
                document.removeEventListener(type, erSeriesIntent, true);
              });
            erLoadHomeSeries(function () {});
          };
          ["pointerover", "focusin", "touchstart"].forEach(
            function (type) {
              document.addEventListener(type, erSeriesIntent,
                { capture: true, passive: true });
            });
        }

        window.scrollTo(0, 0);
      };
