/* ExamRankers test-flow code (12 Dec 2026 speed split 7).
   Instructions, question, result aur PYQ bank ka code
   app.js se yahan aaya hai — pehli baar test khulne par
   erLoadTestUi se load hota hai, pehla page halka rehta
   hai. Naya test-flow sudhaar YAHIN karo.
   ZARURI: ye file global naam overwrite nahi karti;
   asli function __ER_TEST_IMPL mein milte hain aur
   app.js ke stub unhe bulate hain. Andar dusre function
   ka bulawa global stub se jata hai. */
(function () {
      function _T(h, e) { return window.erUiLangPref === "en" ? e : h; }
      function renderInstructionsImpl(testId) {
        if (typeof stopTimer === "function") stopTimer();
        erSaveView({ v: "instr", id: testId });
        clearLastResult();
        if (!erRequireLogin(function () { renderInstructions(testId); })) return;
        var entry = findCat(testId);
        if (entry && !entryLoaded(entry)) {
          withTestData(testId, function () { renderInstructions(testId); });
          return;
        }
        var t = getTest(testId);
        if (!t) { renderHome(); return; }
        /* Reattempt bhi pehle attempt jaisa (13 Dec 2026, user ne
           11 Dec wala sirf-Practice rule badal diya): dobara dene
           par bhi saare mode choose karne ko milte hain — Exam /
           Practice / Exam Hall / Section Timer. Default Exam. */
        var priorAttempts = attempts.filter(function (a) { return a.testId === testId; }).length;
        var isReattempt = priorAttempts > 0;
        chosenMode = "exam"; /* reattempt bhi pehle attempt jaisa: saare mode chun sakte hain */
        applyYctTheme(t.theme === "yct" || isYctPage());
        setPlayerMode(false);
        setInstrMode(true);
        var delNums = [], unvNums = [], delBy = "BPSC";
        t.questions.forEach(function (q, qi) { if (q.unv) { unvNums.push(qi + 1); } else if (q.del) { delNums.push(qi + 1); if (q.delBy) delBy = q.delBy; } });
        var totalMarks = Math.round(t.questions.length * t.marksEach * 100) / 100;
        var marksEach = Math.round(t.marksEach * 100) / 100;
        var chosenLang = t.langLock || (window.erUiLangPref === "en" ? "en" : "both");
        var catEntry = null;
        CATEGORIES.forEach(function (c) { if (c.id === testId) catEntry = c; });
        var instrIcon = catEntry && catEntry.icon ? catEntry.icon : "";
        var langOptions = [["both", "Bilingual — दोनों (हिंदी + English)"], ["hi", "केवल हिंदी"], ["en", "केवल English"]].map(function (o) {
          return '<option value="' + o[0] + '"' + (chosenLang === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join("");
        var langDisabled = t.langLock ? ' disabled' : '';
        var backIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>';
        var personIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.4-3.4 4.2-5 7.5-5s6.1 1.6 7.5 5"/></svg>';

        var notesHtml =
          (t.enOnly && !t.langLock ? '<p class="lang-note">नोट: सवाल केवल English में हैं।</p>' : '') +
          (t.note ? '<p class="lang-note">नोट: ' + esc(t.note) + '</p>' : '') +
          '';

        var _tBr = testBreakupFor(t);
        var _tBrNote = "";
        if (_tBr) {
          var _tKey = examKeyOf(t.id);
          _tBrNote = SECTION_DATA[_tKey] ? _T(" — सवाल सेक्शन-वार क्रम में हैं", " — questions are in section-wise order") : (paperSubjectName(t.id) ? _T(" — पूरा पेपर इसी विषय का है", " — the whole paper is of this subject") : _T(" — सवाल मिले-जुले क्रम में हैं", " — questions are in mixed order"));
        }
        app.innerHTML =
          '<div class="instr-page view-in">' +
          '<div class="instr-topbar">' +
            '<button class="instr-back" id="back-home" type="button" aria-label="टेस्ट सूची पर वापस">' + backIc + '</button>' +
            (instrIcon ? '<span class="instr-ic" aria-hidden="true">' + instrIcon + '</span>' : '') +
            '<nav class="instr-tabs" aria-label="Instructions tabs">' +
              '<button class="instr-tab active" id="instr-tab-main" type="button" aria-current="page">Instructions</button>' +
              '<button class="instr-tab" id="instr-tab-qpaper" type="button">Question Paper</button>' +
            '</nav>' +
            '<div class="instr-top-right">' +
              
              '<span class="instr-avatar" aria-hidden="true">' + personIc + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="instr-progress" aria-hidden="true"><span id="instr-progress-fill"></span></div>' +

          '<div class="instr-col">' +
            '<h1 class="instr-title">' + esc(t.name) + ' <span class="tag-free">FREE</span></h1>' +
            '<p class="instr-sub">' + esc(t.en) + '</p>' +
            (_tBr ? '<p class="instr-sec-line">' + _T('<b>इस पेपर के सेक्शन:</b> ', '<b>Sections in this paper:</b> ') + _tBr + esc(_tBrNote) + '</p>' : '') +
            '<div class="instr-lang-row">' +
              '<label for="instr-lang">भाषा / Language</label>' +
              '<select class="instr-lang-select" id="instr-lang"' + langDisabled + '>' + langOptions + '</select>' +
            '</div>' +
            (notesHtml ? '<div class="instr-notes">' + notesHtml + '</div>' : '') +

            '<div id="instr-main">' +
              '<section class="instr-panel">' +
                '<h2>Instructions</h2>' +
                '<ol class="instr-list">' +
                  _T('<li>इस टेस्ट में कुल <b class="num">', '<li>This test has <b class="num">') + t.questions.length + _T(' सवाल</b> हैं।</li>', ' questions</b> in total.</li>') +
                  _T('<li>टेस्ट की अवधि <b class="num">', '<li>Duration is <b class="num">') + t.minutes + _T(' मिनट</b> है और कुल अंक <b class="num">', ' minutes</b> and total marks are <b class="num">') + totalMarks + _T('</b> हैं।</li>', '</b>.</li>') +
                  
                  (t.negEach > 0
                    ? _T('<li>सही: <b>+', '<li>Correct: <b>+') + marksEach + _T('</b> · गलत: <b>−', '</b> · Wrong: <b>−') + esc(t.negLabel) + _T('</b> (प्रैक्टिस में 0) · छोड़ा: <b>0</b></li>', '</b> (0 in Practice) · Skipped: <b>0</b></li>')
                    : _T('<li>सही: <b>+', '<li>Correct: <b>+') + marksEach + _T('</b> · गलत/छोड़ा: <b>0</b></li>', '</b> · Wrong/Skipped: <b>0</b></li>')) +
                  _T('<li>समय खत्म होते ही टेस्ट अपने-आप सबमिट होगा।</li>', '<li>The test will submit automatically when time runs out.</li>') +
                  (getSections(t).length >= 2
                    ? _T('<li><b>सेक्शन टाइमर मोड</b> में हर सेक्शन को बराबर समय (लगभग <b class="num">', '<li>In <b>Section Timer Mode</b> every section gets equal time (about <b class="num">') + Math.max(1, Math.round(secTimerPer(t) / 60)) + _T(' मिनट</b>) मिलेगा — समय खत्म होते ही अगला सेक्शन खुलेगा, वापस नहीं जा सकेंगे।</li>', ' minutes</b>) — when time ends the next section opens and you cannot go back.</li>')
                    : '') +
                  
                  
                  _T('<li>कीबोर्ड: <b>1–5</b> विकल्प · <b>←</b>/<b>→</b> या <b>P</b>/<b>N</b> सवाल · <b>Home</b>/<b>End</b> पहला/आख़िरी · <b>M</b> मार्क · <b>X</b> जवाब हटाएँ</li>', '<li>Keyboard: <b>1–5</b> options · <b>←</b>/<b>→</b> or <b>P</b>/<b>N</b> questions · <b>Home</b>/<b>End</b> first/last · <b>M</b> mark · <b>X</b> clear answer</li>') +
                  
                  
                  
                  (t.langLock
                    ? '<li>' + (t.langLock === "hi" ? _T('सवाल केवल हिंदी में।', 'Questions are in Hindi only.') : _T('सवाल केवल English में।', 'Questions are in English only.')) + '</li>'
                    : _T('<li>भाषा टेस्ट के बीच में भी बदल सकते हैं।</li>', '<li>You can change the language during the test too.</li>')) +
                '</ol>' +
              '</section>' +

              '<section class="instr-panel">' +
                    '<h2>' + (isReattempt ? _T('Reattempt — Mode चुनें', 'Reattempt — Choose Mode') : _T('Mode चुनें', 'Choose Mode')) + '</h2>' +
                    '<div class="mode-row" style="margin-bottom:0;">' +
                      '<button class="mode-card" id="mode-exam" type="button" aria-pressed="true"><b>Exam Mode</b><span>Timer + Negative marking</span></button>' +
                      '<button class="mode-card" id="mode-practice" type="button" aria-pressed="false"><b>Practice Mode</b><span>' + _T('Solution तुरंत · Negative marking नहीं', 'Instant solutions · No negative marking') + '</span></button>' +
                      '<button class="mode-card" id="mode-hall" type="button" aria-pressed="false"><b>Exam Hall Mode</b><span>' + _T('Timer + Negative marking · Pause नहीं', 'Timer + Negative marking · No pause') + '</span></button>' +
                      (getSections(t).length >= 2
                        ? '<button class="mode-card" id="mode-sectional" type="button" aria-pressed="false"><b>Section Timer Mode</b><span>' + _T('हर section का अलग time · वापस नहीं', 'Separate time per section · No going back') + '</span></button>'
                        : '') +
                    '</div>' +
                  '</section>' +

              '<section class="instr-panel">' +
                '<h2>Marking Scheme</h2>' +
                '<div class="marking-grid">' +
                  '<div class="marking-cell"><b class="num">' + marksEach + '</b><span>' + _T('हर सवाल के अंक', 'Marks per question') + '</span></div>' +
                  '<div class="marking-cell"><b class="num plus">+' + marksEach + '</b><span>' + _T('सही जवाब पर', 'For a correct answer') + '</span></div>' +
                  '<div class="marking-cell"><b class="num minus">' + (t.negEach > 0 ? '−' + esc(t.negLabel) : '0') + '</b><span>' + _T('गलत जवाब पर', 'For a wrong answer') + '</span></div>' +
                  '<div class="marking-cell"><b class="num">0</b><span>' + _T('बिना जवाब छोड़े सवाल पर', 'For a skipped question') + '</span></div>' +
                '</div>' +
              '</section>' +

              (function () {
                var plan = (typeof erPacePlan === "function") ? erPacePlan(t) : null;
                if (!plan) return '';
                var cells = plan.checks.map(function (c) {
                  return '<div class="marking-cell"><b class="num">' + c.min + _T(' मिनट', ' min') + '</b><span>' +
                    _T('तक ~', 'by then ~') + '<b class="num">' + c.q + '</b>' + _T(' सवाल पूरे', ' questions done') + '</span></div>';
                }).join('');
                return '<section class="instr-panel">' +
                  '<h2>' + _T('गति योजना (Pacing Plan)', 'Pacing Plan') + '</h2>' +
                  '<p class="pace-plan-line">' + _T('हर सवाल के लिए औसतन ', 'On average ') + '<b>' + esc(erPacePerQText(plan).replace(/^हर सवाल /, '').replace(/ per question$/, '')) + '</b>' +
                    _T(' रखें और आख़िरी ', ' per question, and keep the last ') + '<b class="num">' + Math.max(1, Math.round(plan.buffer / 60)) + _T(' मिनट</b> review के लिए बचाएँ। टेस्ट के बीच timer के साथ आपकी गति (आगे / पीछे) दिखती रहेगी — कठिन सवाल पर अटकें तो Mark करके आगे बढ़ें।',
                    ' minutes</b> for review. During the test your pace (ahead / behind) shows beside the timer — if a hard question holds you up, mark it and move on.') + '</p>' +
                  '<div class="marking-grid">' + cells + '</div>' +
                '</section>';
              })() +
              (function () {
                var g = (typeof erGuessMath === "function") ? erGuessMath(t) : null;
                if (!g) return '';
                if (g.neg <= 0)
                  return '<section class="instr-panel">' +
                    '<h2>' + _T('अनुमान रणनीति (Guess Strategy)', 'Guess Strategy') + '</h2>' +
                    '<p class="pace-plan-line">' + _T('इस टेस्ट में कोई नेगेटिव मार्किंग नहीं है — <b>हर सवाल का जवाब ज़रूर दें</b>, खाली छोड़ने से कोई फ़ायदा नहीं।', 'This test has no negative marking — <b>answer every question</b>; leaving one blank gains nothing.') + '</p></section>';
                function cell(v, hi, en) {
                  if (v == null) return '';
                  return '<div class="marking-cell"><b class="num ' + (v >= 0 ? 'plus' : 'minus') + '">' + erEvText(v) + '</b><span>' + _T(hi, en) + '</span></div>';
                }
                return '<section class="instr-panel">' +
                  '<h2>' + _T('अनुमान रणनीति (Guess Strategy)', 'Guess Strategy') + '</h2>' +
                  '<p class="pace-plan-line">' +
                    _T('सही होने की उम्मीद <b class="num">', 'Guess only when your chance of being right is above <b class="num">') + g.breakEven + '%</b>' +
                    _T(' से ज़्यादा हो तभी अनुमान लगाएँ, वरना सवाल छोड़ दें — छोड़ने पर 0 अंक कटता है। विकल्प हटाने से अनुमान का औसत फ़ायदा बढ़ता है:', ' — otherwise skip the question; skipping costs 0. Eliminating options raises the average gain of a guess:') + '</p>' +
                  '<div class="marking-grid">' +
                    cell(g.evRandom, 'अंधा अनुमान (औसत अंक)', 'Blind guess (avg marks)') +
                    cell(g.evElim1, '1 विकल्प हटाकर (औसत अंक)', 'After removing 1 option (avg marks)') +
                    cell(g.evElim2, '2 विकल्प हटाकर (औसत अंक)', 'After removing 2 options (avg marks)') +
                  '</div></section>';
              })() +

              '<section class="instr-panel">' +
                '<h2>Question Palette</h2>' +
                '<div class="pal-legend-rows">' +
                  '<div class="pal-legend-row"><span class="pal-sq current" aria-hidden="true"></span>' + _T('वर्तमान सवाल (Current question)', 'Current question') + '</div>' +
                  '<div class="pal-legend-row"><span class="pal-sq answered" aria-hidden="true"></span>' + _T('जवाब दिया (Answered)', 'Answered') + '</div>' +
                  '<div class="pal-legend-row"><span class="pal-sq not-answered" aria-hidden="true"></span>' + _T('जवाब नहीं दिया (Not answered)', 'Not answered') + '</div>' +
                  '<div class="pal-legend-row"><span class="pal-sq not-visited" aria-hidden="true"></span>' + _T('अभी देखा नहीं (Not visited)', 'Not visited') + '</div>' +
                  '<div class="pal-legend-row"><span class="pal-sq marked" aria-hidden="true"></span>' + _T('रिव्यू के लिए मार्क (Marked for review)', 'Marked for review') + '</div>' +
                '</div>' +
              '</section>' +

              '<section class="instr-panel">' +
                '<h2>Declaration</h2>' +
                '<div class="declare-lang-row">' +
                '</div>' +
                '<label class="declare-box" for="declare-check">' +
                  '<input type="checkbox" id="declare-check" aria-label="I have read and understood the instructions">' +
                  '<span>' + _T('मैंने निर्देश पढ़ लिए हैं।', 'I have read the instructions.') + '</span>' +
                '</label>' +
                '<div class="ready-row">' +
                  '<button class="cyan-btn" id="ready-begin" type="button" disabled>I am ready to begin</button>' +
                '</div>' +
              '</section>' +
            '</div>' +

            '<div id="instr-qpaper" hidden>' +
              '<section class="instr-panel" style="border-top:0;padding-top:6px;">' +
                '<h2>Question Paper</h2>' +
                '<p style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 6px">' +
                  '<button class="btn btn-primary" type="button" data-er-print="paper" data-er-print-test="' + esc(testId) + '">' + _T('प्रश्न-पत्र PDF / प्रिंट', 'Question Paper PDF / Print') + '</button>' +
                  '<button class="btn btn-ghost" type="button" data-er-print="key" data-er-print-test="' + esc(testId) + '">' + _T('उत्तर-कुंजी PDF / प्रिंट', 'Answer Key PDF / Print') + '</button>' +
                  '<button class="btn btn-ghost" type="button" data-er-print="sol" data-er-print-test="' + esc(testId) + '">' + _T('हल सहित PDF / प्रिंट', 'With Solutions PDF / Print') + '</button></p>' +
                '<p style="margin:0 0 10px">' + _T('PDF के लिए प्रिंट में Save as PDF चुनो।', 'For PDF, choose Save as PDF in print.') + '</p>' +
                '<div id="qpaper-list"></div>' +
              '</section>' +
            '</div>' +
          '</div>' +

          '<footer class="instr-footer">' +
            '<div class="instr-foot-meta">' +
              '<span><b class="num">' + t.questions.length + '</b> Questions</span>' +
              '<span><b class="num">' + totalMarks + '</b> Marks</span>' +
              '<span><b class="num">' + t.minutes + '</b> Mins</span>' +
            '</div>' +
            '<div class="instr-foot-time">Total Time Left: <b class="num" id="instr-clock">00 : 00 : 00</b></div>' +
            '<div class="instr-foot-btns">' +
              '<button class="btn instr-prev" id="instr-prev" type="button">Previous</button>' +
              '<button class="btn instr-next" id="begin-test" type="button" disabled>Next</button>' +
            '</div>' +
          '</footer>' +
          '</div>';

        document.getElementById("back-home").addEventListener("click", renderHome);
        document.getElementById("instr-prev").addEventListener("click", renderHome);
        var me = document.getElementById("mode-exam"), mp = document.getElementById("mode-practice"), mh = document.getElementById("mode-hall"), mst = document.getElementById("mode-sectional");
        function pickMode(m) {
          chosenMode = m;
          if (me) me.setAttribute("aria-pressed", m === "exam" ? "true" : "false");
          if (mp) mp.setAttribute("aria-pressed", m === "practice" ? "true" : "false");
          if (mh) mh.setAttribute("aria-pressed", m === "hall" ? "true" : "false");
          if (mst) mst.setAttribute("aria-pressed", m === "sectional" ? "true" : "false");
        }
        if (me) me.addEventListener("click", function () { pickMode("exam"); });
        if (mp) mp.addEventListener("click", function () { pickMode("practice"); });
        if (mh) mh.addEventListener("click", function () { pickMode("hall"); });
        if (mst) mst.addEventListener("click", function () { pickMode("sectional"); });
        document.getElementById("begin-test").addEventListener("click", function () { startTest(t, chosenMode, null, chosenLang); });
        document.getElementById("ready-begin").addEventListener("click", function () { startTest(t, chosenMode, null, chosenLang); });
        document.getElementById("declare-check").addEventListener("change", function () {
          var ok = this.checked;
          document.getElementById("ready-begin").disabled = !ok;
          document.getElementById("begin-test").disabled = !ok;
        });

        /* upar aur title ke neeche — dono language dropdown ek saath */
        var langTop = document.getElementById("instr-lang-top");
        var langMain = document.getElementById("instr-lang");
        var langDeclare = document.getElementById("instr-lang-declare");
        function onLangChange(v) {
          chosenLang = v;
          if (langTop) langTop.value = v;
          langMain.value = v;
          if (langDeclare) langDeclare.value = v;
          if (qpBuilt) buildQPaper();
        }
        if (langTop) langTop.addEventListener("change", function () { onLangChange(langTop.value); });
        langMain.addEventListener("change", function () { onLangChange(langMain.value); });
        if (langDeclare) langDeclare.addEventListener("change", function () { onLangChange(langDeclare.value); });

        /* Question Paper tab: saare sawal bina jawab ke (pehli baar par banta hai) */
        var qpBuilt = false;
        function buildQPaper() {
          var _qpSecs = getSections(t);
          document.getElementById("qpaper-list").innerHTML = t.questions.map(function (q, qi) {
            var _qpHead = "";
            if (_qpSecs.length > 1) {
              for (var _k = 0; _k < _qpSecs.length; _k++) {
                if (_qpSecs[_k].from === qi) _qpHead = '<div class="qpaper-sec-head">' + esc(_qpSecs[_k].name) + ' <span class="num">(Q.' + (_qpSecs[_k].from + 1) + '–' + (_qpSecs[_k].to + 1) + ')</span></div>';
              }
            }
            var enQ = qEn(q), enOpts = qEnOpts(q);
            var single = t.enOnly || q.enOnlyQ || q.hiMissing;
            var bilingual = !single && chosenLang === "both" && !!enQ;
            var opts = (!single && chosenLang === "en" && enOpts) ? enOpts : q.o;
            var qHtml = bilingual ? bilingualHtml(q.q, enQ, "qp-en-inline")
              : esc(!single && chosenLang === "en" && enQ ? enQ : q.q);
            var h = _qpHead + '<div class="qpaper-item"><p class="qp-q"><span class="num">Q.' + (qi + 1) + '</span> ' + qHtml + '</p>' + stemFigHtml(q, chosenLang);

            h += '<ol class="qpaper-opts" type="A">' + opts.map(function (o, oi) {
              return '<li>' + (bilingual ? bilingualHtml(o, enOpts ? enOpts[oi] : "", "qp-en-inline") : esc(o)) + optFigHtml(q, oi, chosenLang, "ABCDE"[oi]) + '</li>';
            }).join("") + '</ol></div>';
            return h;
          }).join("");
          qpBuilt = true;
        }
        var tabMain = document.getElementById("instr-tab-main");
        var tabQp = document.getElementById("instr-tab-qpaper");
        function showInstrTab(which) {
          var qp = which === "qpaper";
          document.getElementById("instr-main").hidden = qp;
          document.getElementById("instr-qpaper").hidden = !qp;
          tabMain.classList.toggle("active", !qp);
          tabQp.classList.toggle("active", qp);
          if (qp) { tabQp.setAttribute("aria-current", "page"); tabMain.removeAttribute("aria-current"); }
          else { tabMain.setAttribute("aria-current", "page"); tabQp.removeAttribute("aria-current"); }
          if (qp && !qpBuilt) buildQPaper();
          window.scrollTo(0, 0);
        }
        tabMain.addEventListener("click", function () { showInstrTab("main"); });
        tabQp.addEventListener("click", function () { showInstrTab("qpaper"); });

        /* footer countdown (sirf display — asal timer Next par shuru hota hai) */
        var clockEl = document.getElementById("instr-clock");
        var remain = t.minutes * 60;
        function paintClock() {
          var h = Math.floor(remain / 3600), m = Math.floor((remain % 3600) / 60), sec = remain % 60;
          clockEl.textContent = (h < 10 ? "0" : "") + h + " : " + (m < 10 ? "0" : "") + m + " : " + (sec < 10 ? "0" : "") + sec;
        }
        paintClock();
        instrClockId = setInterval(function () { if (remain > 0) { remain--; paintClock(); } }, 1000);

        /* topbar ke neeche patli cyan progress bar — scroll ke saath */
        var bar = document.getElementById("instr-progress-fill");
        instrScrollFn = function () {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          bar.style.width = (max > 0 ? Math.min(100, Math.round(window.scrollY / max * 100)) : 100) + "%";
        };
        window.addEventListener("scroll", instrScrollFn, { passive: true });
        instrScrollFn();

        window.scrollTo(0, 0);
      }

      function freshStartImpl(testId) {
        if (!erRequireLogin(function () { freshStart(testId); })) return;
        if (resumeStarting) return;
        var entry = findCat(testId);
        if (entry && !entryLoaded(entry)) {
          closeDropdowns(); closeSidebar();
          withTestData(testId, function () { freshStart(testId); });
          return;
        }
        var t = getTest(testId);
        if (!t) { renderHome(); return; }
        var p = getProgress(testId);
        /* reattempt practice mode mein — fresh restart bhi waisa hi */
        var mode = p ? p.mode : "exam"; /* fresh restart par bhi practice ki majboori nahi */
        clearProgress(testId);
        resumeStarting = true;
        try {
          closeDropdowns(); closeSidebar();
          startTest(t, mode, null);
        } finally {
          resumeStarting = false;
        }
      }


      /* Mobile scroll khatm (13 Dec 2026): user "scroll nahi chahiye".
         Sawaal ki lambai naap kar compact level lagao — chhota sawal
         bade font par, lamba compact, sabse lamba passage ke andar
         chhota scroll. Page scroll kabhi nahi, option hamesha dikhen.
         Sirf mobile (<=760px) aur sirf sawal view par. */
      function erFitNoScroll(view) {
        try {
          var page = document.querySelector(".player-page");
          if (!page) return;
          var qa = page.querySelector(".q-area");
          var levels = ["er-fit-1", "er-fit-2", "er-fit-3", "er-fit-4", "er-fit-5"];
          if (view !== "q" || window.innerWidth > 760 || !qa ||
              !page.querySelector("[data-opt]")) {
            document.body.classList.remove("er-noscroll");
            page.classList.remove("er-fit");
            levels.forEach(function (c) { page.classList.remove(c); });
            return;
          }
          /* passage (lang-note + q-text + figure) ek dabbe mein, taaki
             sabse lambe sawal mein sirf wahi andar scroll ho */
          if (!qa.querySelector(".er-stem")) {
            var first = qa.querySelector(".lang-note, .q-text, .q-fig");
            if (first) {
              var stem = document.createElement("div");
              stem.className = "er-stem";
              qa.insertBefore(stem, first);
              var n = first;
              while (n && n.classList && (n.classList.contains("lang-note") ||
                     n.classList.contains("q-text") ||
                     n.classList.contains("q-fig"))) {
                var nx = n.nextSibling;
                stem.appendChild(n);
                n = nx;
              }
            }
          }
          document.body.classList.add("er-noscroll");
          page.classList.add("er-fit");
          levels.forEach(function (c) { page.classList.remove(c); });
          function over() {
            return qa.scrollHeight > qa.clientHeight + 1 ||
                   page.scrollHeight > window.innerHeight + 1;
          }
          for (var li = 0; li < levels.length && over(); li++)
            page.classList.add(levels[li]);
          /* figure der se load ho to dobara naapo */
          qa.querySelectorAll("img").forEach(function (im) {
            if (!im.complete && !im.__erFitBound) {
              im.__erFitBound = true;
              im.addEventListener("load", function () { erFitNoScroll("q"); });
            }
          });
          /* A- / A+ dabane par font badle to dobara fit karo */
          ["btn-font-dec", "btn-font-inc"].forEach(function (id) {
            var b = document.getElementById(id);
            if (b && !b.__erFitBound) {
              b.__erFitBound = true;
              b.addEventListener("click", function () {
                setTimeout(function () { erFitNoScroll("q"); }, 0);
              });
            }
          });
          if (!window.__erFitResize) {
            window.__erFitResize = true;
            var rt = null;
            window.addEventListener("resize", function () {
              clearTimeout(rt);
              rt = setTimeout(function () {
                if (document.querySelector(".player-page [data-opt]"))
                  erFitNoScroll("q");
              }, 120);
            });
          }
        } catch (e) {}
      }

      function renderQuestionImpl(keepScroll) {
        var s = session, t = s.test, i = s.current, q = t.questions[i];
        if (s.secTimer) {
          var _stSec = secTimerRange(s, t);
          if (_stSec) {
            if (s.current < _stSec.from) s.current = _stSec.from;
            if (s.current > _stSec.to) s.current = _stSec.to;
            i = s.current; q = t.questions[i];
          }
        }
        var letters = ["A", "B", "C", "D", "E"];
        var practiceLocked = s.mode === "practice" && s.checked[i];
        var scrollY = window.scrollY || 0;
        setInstrMode(false);
        setPlayerMode(true);
        applyYctTheme(t.theme === "yct" || isYctPage());
        s.visited[i] = true;

        var lang = t.langLock || s.lang || "both";
        var enQ = qEn(q), enOpts = qEnOpts(q), enExp = qEnExp(q);
        var hasEn = !!enQ;
        var enList = enOpts || q.o;

        function optsList(list, enBilingual, figLang) {
          var elimList = (s.elim && s.elim[i]) || [];
          return '<div class="opt-rows">' + list.map(function (opt, oi) {
            var enBi = enBilingual;
            if (!String(opt || "").trim()) {
              opt = (enBi && String(enBi[oi] || "").trim()) ? enBi[oi]
                : "विकल्प " + letters[oi] + " की आकृति";
              enBi = null;
            }
            var cls = "opt-row", inner = '<span class="dot"></span>';
            var isElim = elimList.indexOf(oi) >= 0 && !practiceLocked;
            if (isElim) cls += " elim";
            var effAns = (s.mode === "hall" && s.pendingQ === i) ? s.pending : s.answers[i];
            if (effAns === oi && !practiceLocked) cls += " sel";
            if (practiceLocked && !q.del) {
              if (oi === q.a) { cls += " right"; inner = TB_ICONS.tick; }
              else if (s.answers[i] === oi) { cls += " wrong"; inner = TB_ICONS.cross; }
            }
            var row = '<button class="' + cls + '" data-opt="' + oi + '" type="button" aria-pressed="' + (effAns === oi) + '"' + (practiceLocked ? " disabled" : "") + '>' +
              '<span class="radio" aria-hidden="true">' + inner + '</span>' +
              '<span class="opt-letter num">' + letters[oi] + '</span>' +
              '<span class="opt-text">' + optFigHtml(q, oi, figLang || lang, letters[oi]) + ((optFigSrcs(q, oi, figLang || lang).length && isFigPlaceholder(opt) && (!enBilingual || isFigPlaceholder(enBilingual[oi]))) ? '' : (enBi ? bilingualHtml(opt, enBi[oi], "opt-en-inline") : esc(opt))) + '</span></button>';
            if (practiceLocked || s.mode === "hall") return row;
            return '<div class="opt-wrap">' + row +
              '<button class="elim-btn' + (isElim ? " is-on" : "") + '" data-elim="' + oi + '" type="button" aria-pressed="' + isElim + '" aria-label="' + _T('विकल्प ', 'Option ') + letters[oi] + (isElim ? _T(' वापस लाएँ', ' restore') : _T(' काटें', ' strike out')) + '" title="' + (isElim ? _T('कटा विकल्प वापस लाएँ', 'Restore struck-out option') : _T('यह विकल्प गलत है — काट दें', 'This option is wrong — strike it out')) + '">✕</button></div>';
          }).join("") + '</div>' +
            (practiceLocked || s.mode === "hall" ? "" : '<p class="elim-hint">' + _T('✕ दबाकर विकल्प काट सकते हैं।', 'Tap ✕ to strike out an option.') + '</p>');
        }

        var bodyHtml = "";
        var qEnOnly = t.enOnly || !!q.enOnlyQ;
        var qHiMissing = !!q.hiMissing;
        if (qHiMissing) {
          bodyHtml = (t.langLock === "en" ? '' : '<p class="lang-note">इस सवाल का हिंदी पाठ उपलब्ध नहीं है — सवाल English में दिया गया है।</p>') +
            '<p class="q-text">' + esc(q.q) + '</p>' + stemFigHtml(q, "hi") + optsList(q.o, null, "hi");
        } else if (qEnOnly) {
          bodyHtml = (t.langLock === "en" ? '' : '<p class="lang-note">' + (t.enOnly ? 'सवाल केवल English में है।' : 'Part-D का प्रश्न — परीक्षा में Part-D में English या Hindi में से एक ही चुना जाता है; यह प्रश्न English में है।') + '</p>') +
            '<p class="q-text">' + esc(q.q) + '</p>' + stemFigHtml(q, "en") + optsList(q.o, null, "en");
        } else if (lang === "en" && hasEn) {
          bodyHtml = '<p class="q-text">' + esc(enQ) + '</p>' + stemFigHtml(q, "en") + optsList(enList, null, "en");
        } else if (lang === "hi" || !hasEn) {
          bodyHtml = (lang === "en" ? '<p class="lang-note">English उपलब्ध नहीं है — यह सवाल हिंदी में दिखाया गया है।</p>' : '') +
            '<p class="q-text">' + esc(q.q) + '</p>' + stemFigHtml(q, "hi") + optsList(q.o, null, "hi");
        } else {
          bodyHtml = qBothStemHtml(q.q, enQ) + stemFigHtml(q, "both") +
            optsList(q.o, enOpts, "both");
        }

        var fbHtml = "";
        if (practiceLocked && q.del) {
          fbHtml = '<div class="feedback show" style="background:var(--mark-soft);border:1px solid var(--mark);">' + detailedSolHtml(q, true) + '</div>';
        } else if (practiceLocked) {
          var right = s.answers[i] === q.a;
          var fbLines;
          if (qEnOnly || qHiMissing) {
            fbLines = 'Correct answer: ' + esc(optTextLabel(q, q.a, "en")) + detailedSolHtml(q, true);
          } else if (lang === "en" && hasEn) {
            fbLines = 'Correct answer: ' + esc(optTextLabel(q, q.a, "en")) + detailedSolHtml(q, true, enExp, "en");
          } else if (lang === "hi") {
            fbLines = detailedSolHtml(q, false, enExp, "hi");
          } else {
            fbLines = detailedSolHtml(q, false, enExp);
          }
          fbHtml = '<div class="feedback show ' + (right ? "ok" : "bad") + '"><b>' +
            (lang === "en"
              ? (right ? "Correct answer! +" + (Math.round(t.marksEach * 100) / 100) + " marks" : (s.answers[i] === -1 ? "You skipped this question." : "Wrong answer."))
              : (right ? "सही जवाब! +" + (Math.round(t.marksEach * 100) / 100) + " अंक" : (s.answers[i] === -1 ? "आपने यह सवाल छोड़ा।" : "गलत जवाब।"))) +
            '</b>' + fbLines + '</div>';
        }

        /* palette states + counts (mutually exclusive, kul = N) */
        var counts = { answered: 0, marked: 0, notVisited: 0, markedAnswered: 0, notAnswered: 0 };
        function palState(pi) {
          var ans = s.answers[pi] !== -1, mk = !!s.marked[pi], vis = !!s.visited[pi] || pi === i;
          if (ans && mk) return "markedAnswered";
          if (ans) return "answered";
          if (mk) return "marked";
          if (vis) return "notAnswered";
          return "notVisited";
        }
        t.questions.forEach(function (_, pi) { counts[palState(pi)]++; });
        var ansCount = counts.answered + counts.markedAnswered;
        var ansPct = t.questions.length ? Math.round(ansCount / t.questions.length * 100) : 0;
        var stateCls = {
          answered: "st-answered", marked: "st-marked", markedAnswered: "st-marked-answered",
          notAnswered: "st-not-answered", notVisited: "st-not-visited"
        };
        var stateLbl = {
          answered: "Answered", marked: "Marked", markedAnswered: "Marked and answered",
          notAnswered: "Not Answered", notVisited: "Not Visited"
        };
        function filterMatch(st) {
          if (s.filter === "all") return true;
          if (s.filter === "answered") return st === "answered" || st === "markedAnswered";
          if (s.filter === "marked") return st === "marked" || st === "markedAnswered";
          if (s.filter === "not-answered") return st === "notAnswered";
          if (s.filter === "not-visited") return st === "notVisited";
          return true;
        }
        var _secs = getSections(t);
        var _curSec = sectionIndexOf(t, i);
        var _secRange = _secs[_curSec] || { from: 0, to: t.questions.length - 1 };
        /* palette: sirf current section ke sawal; upar har section ki
           progress (answered / not visited) — click karke section badlo */
        function secProgCounts(sec) {
          var c = { total: 0, answered: 0, notVisited: 0 };
          for (var pi = sec.from; pi <= sec.to && pi < t.questions.length; pi++) {
            var st = palState(pi);
            c.total++;
            if (st === "answered" || st === "markedAnswered") c.answered++;
            if (st === "notVisited") c.notVisited++;
          }
          return c;
        }
        var secProgHtml = "";
        if (_secs.length > 1) {
          secProgHtml = '<div class="sec-prog-head">SECTIONS — Progress</div><div class="sec-prog">' + _secs.map(function (sec, k) {
            var c = secProgCounts(sec);
            return '<button class="sec-prog-row' + (k === _curSec ? ' is-current' : '') + '" type="button" data-sec-jump="' + k + '">' +
              '<b>' + esc(erSecDisplayName(sec.name)) + '</b><span>Answered <span class="num">' + c.answered + '/' + c.total + '</span> · Not visited <span class="num">' + c.notVisited + '</span></span></button>';
          }).join("") + '</div>';
        }
        var palHtml = t.questions.map(function (_, pi) {
          if (pi < _secRange.from || pi > _secRange.to) return "";
          var st = palState(pi);
          var cls = "pal-tile " + ((pi === i && st === "notAnswered") ? "st-current-open" : stateCls[st]);
          if (pi === i) cls += " is-current";
          if (!filterMatch(st)) cls += " dim";
          return '<button class="' + cls + '" data-pal="' + pi + '" type="button" aria-label="Question ' + (pi + 1) + ', ' + stateLbl[st] + (pi === i ? ', current' : '') + '">' +
            '<span class="num">' + (pi + 1) + '</span>' +
            (st === "markedAnswered" ? '<span class="pal-tick" aria-hidden="true">' + TB_ICONS.tick + '</span>' : '') +
            '</button>';
        }).join("");
        function legendItem(st) {
          return '<span class="legend-item"><span class="leg-shape ' + stateCls[st] + '" aria-hidden="true">' +
            (st === "markedAnswered" ? '<span class="pal-tick">' + TB_ICONS.tick + '</span>' : '') +
            '</span>' + stateLbl[st] + '<b class="num">' + counts[st] + '</b></span>';
        }
        var answeredTotal = counts.answered + counts.markedAnswered;
        var markedTotal = counts.marked + counts.markedAnswered;
        /* submit/pause modal: sections[] ho to har section ki row + Total, warna purani ek "Test" row */
        var submitRowsHtml, pauseRowsHtml;
        (function () {
          var JUMP_LBL = { notAnswered: "बिना जवाब वाले सवाल पर जाएँ", marked: "रिव्यू के लिए मार्क किए सवाल पर जाएँ", notVisited: "न देखे गए सवाल पर जाएँ" };
          function jumpCell(n, secIdx, status, clickable) {
            if (!clickable || n <= 0) return n;
            return '<button class="submit-jump num" type="button" data-jump-sec="' + secIdx + '" data-jump-status="' + status + '" aria-label="' + JUMP_LBL[status] + '">' + n + '</button>';
          }
          function rowHtml(label, total, answered, notAnswered, marked, notVisited, bold, secIdx, clickable) {
            return '<tr' + (bold ? ' class="total-row"' : '') + '>' +
              '<td data-label="Section">' + esc(label) + '</td>' +
              '<td data-label="No. of questions" class="num">' + total + '</td>' +
              '<td data-label="Answered" class="num">' + answered + '</td>' +
              '<td data-label="Not Answered" class="num">' + jumpCell(notAnswered, secIdx, "notAnswered", clickable) + '</td>' +
              '<td data-label="Marked for Review" class="num">' + jumpCell(marked, secIdx, "marked", clickable) + '</td>' +
              '<td data-label="Not Visited" class="num">' + jumpCell(notVisited, secIdx, "notVisited", clickable) + '</td></tr>';
          }
          function buildRows(clickable) {
            if (getSections(t).length <= 1 && !t.sections) {
              return rowHtml(singleSectionLabel(t), t.questions.length, answeredTotal, counts.notAnswered + counts.marked, markedTotal, counts.notVisited, false, -1, clickable);
            }
            var rows = "";
            var tot = { total: 0, answered: 0, notAnswered: 0, marked: 0, notVisited: 0 };
            getSections(t).forEach(function (sec, k) {
              var c = { total: 0, answered: 0, notAnswered: 0, marked: 0, notVisited: 0 };
              for (var pi = sec.from; pi <= sec.to && pi < t.questions.length; pi++) {
                var st = palState(pi);
                c.total++;
                if (st === "answered" || st === "markedAnswered") c.answered++;
                if (st === "notAnswered" || st === "marked") c.notAnswered++;
                if (st === "marked" || st === "markedAnswered") c.marked++;
                if (st === "notVisited") c.notVisited++;
              }
              rows += rowHtml(sec.name, c.total, c.answered, c.notAnswered, c.marked, c.notVisited, false, k, clickable);
              tot.total += c.total; tot.answered += c.answered; tot.notAnswered += c.notAnswered; tot.marked += c.marked; tot.notVisited += c.notVisited;
            });
            rows += rowHtml("Total", tot.total, tot.answered, tot.notAnswered, tot.marked, tot.notVisited, true, -1, clickable);
            return rows;
          }
          submitRowsHtml = buildRows(true);
          pauseRowsHtml = buildRows(false);
        })();
        function fmtMark(n) { return String(Math.round(n * 100) / 100); }
        var negVal = q.neg != null ? q.neg : t.negEach;
        var marksPillsHtml = q.del
          ? '<span class="meta-pill pill-ok">Marks +' + fmtMark(t.marksEach) + '</span>'
          : '<span class="meta-pill pill-ok">Marks +' + fmtMark(t.marksEach) + '</span>' +
            '<span class="meta-pill pill-bad">Marks \u2212' + fmtMark(negVal) + '</span>';

        var _bk = bmKey(t, i), _bkOn = bmHas(_bk.pid, _bk.qi);
        var leftHtml;
        if (s.view === "qpaper") {
          leftHtml = s.secTimer ? secQpaperHtml(s, t, lang) : qpaperPlainHtml(t, lang);
        } else {
          leftHtml =
            '<div class="q-head-row">' +
              '<span class="q-no">Q.<span class="num">' + (i + 1) + '</span>' + (q.sec ? '<span class="meta-pill pill-skip">' + esc(q.sec) + '</span>' : '') + '</span>' +
              '<span class="q-head-meta">' + marksPillsHtml +
                (s.mode === "hall" ? '' : '<span class="q-per-timer num" title="इस सवाल पर लगा समय / Time on this question">' + TB_ICONS.clock + '<span id="q-time-val">' + fmtTime(s.qTimes[i] || 0) + '</span></span>') +
              '</span>' +
              '<span class="q-timer num' + (s.timeLeft <= 60 ? ' low' : (s.timeLeft <= 300 && t.minutes * 60 > 300 ? ' warn' : '')) + '" id="timer-box">' + TB_ICONS.clock + 'Time Left: <span id="timer-val">' + fmtHMS(s.timeLeft) + '</span></span>' +
              (typeof erPaceChipHtml === "function" ? erPaceChipHtml(s) : '') +
              '<span class="q-tools">' +
                (s.mode === "hall" ? '' : '<button class="tool-btn" id="btn-pause" type="button">' + TB_ICONS.pause + 'Pause</button>') +
                (s.mode === "hall" ? '' : '<button class="tool-btn' + (s.marked[i] ? ' is-on' : '') + '" id="btn-mark" type="button">' + TB_ICONS.flag + (s.marked[i] ? 'Marked for Review' : 'Mark for Review') + '</button>') +
                (s.mode === "hall" ? '' : '<button class="tool-btn' + (_bkOn ? ' is-on' : '') + '" id="btn-bookmark" type="button">' + TB_ICONS.bookmark + (_bkOn ? 'Bookmark ✓' : 'Bookmark') + '</button>') +
                (s.mode === "hall" ? '' : '<button class="tool-btn' + (roughHas(s, i) ? ' is-on' : '') + '" id="btn-rough" type="button" aria-expanded="' + (!!s.roughOpen) + '" title="इस सवाल के लिए Rough Work — लिखें या बनाएँ">✏️ Rough Work' + (roughHas(s, i) ? ' ✓' : '') + '</button>') +
                (s.mode === "hall" ? '' : '<button class="tool-btn' + (s.calcOpen ? ' is-on' : '') + '" id="btn-calc" type="button" aria-expanded="' + (!!s.calcOpen) + '" title="अभ्यास के लिए कैलकुलेटर">🧮 Calculator</button>') +
                (s.mode === "hall" ? '' : '<button class="tool-btn' + ((s.hl && s.hl[i] && s.hl[i].length) ? ' is-on' : '') + '" id="btn-highlight" type="button" title="Select करके दबाएँ — highlight होगा।">🖍️ Highlight' + ((s.hl && s.hl[i] && s.hl[i].length) ? ' ✓' + s.hl[i].length : '') + '</button>') +
                (s.mode === "hall" ? '' : '<button class="tool-btn" id="btn-speak" type="button" aria-pressed="false" title="सवाल, विकल्प और हल आवाज़ में सुनें">🔊 Listen</button>') +
                (s.mode === "hall" ? '' : '<button class="tool-btn" id="btn-speak-pause" type="button" aria-pressed="false" title="सुनना रोकें या जारी करें" hidden>⏸️ Stop</button>') +
                '<button class="tool-btn" id="btn-mark-next" type="button">Mark for Review &amp; Next</button>' +
                '<button class="tool-text-btn" id="btn-clear" type="button">' + TB_ICONS.cross + 'Clear Response</button>' +
                (s.mode === "hall" ? '' : '<button class="tool-btn font-btn" id="btn-font-dec" type="button" title="अक्षर छोटा करें" aria-label="अक्षर छोटा करें">A-</button>') +
                (s.mode === "hall" ? '' : '<button class="tool-btn font-btn" id="btn-font-inc" type="button" title="अक्षर बड़ा करें" aria-label="अक्षर बड़ा करें">A+</button>') +
                (s.mode === "hall" ? '' : '<button class="tool-btn' + (nightGet() ? ' is-on' : '') + '" id="btn-night" type="button" title="रात मोड — कम रोशनी में आँखों को आराम" aria-label="रात मोड चालू या बंद करें">' + (nightGet() ? '☀️ Day Mode' : '🌙 Night Mode') + '</button>') +
                (s.mode === "hall" ? '' : '<button class="tool-text-btn" id="btn-report-test" type="button">' + TB_ICONS.flag + ((s.reports && s.reports[i]) ? 'Reported' : 'Report') + '</button>') +
              '</span>' +
            '</div>' +
            secTimerBannerHtml(s, t) +
            (s.warnShown && !s.warnDismissed ? '<div class="time-warn-banner" id="time-warn-banner" role="alert">⏰ सिर्फ 5 मिनट बचे हैं — बचे हुए सवाल जल्दी पूरे करें।<button type="button" id="time-warn-close" aria-label="बंद करें">✕</button></div>' : '') +

            bodyHtml + (s.mode === "hall" ? '' : confPillsHtml(s, i, practiceLocked)) + fbHtml +
            (s.roughOpen ? roughBoxHtml(s, i) : '') +
            (s.calcOpen ? '<div class="calc-box" id="calc-box"><label>🧮 Calculator (अभ्यास के लिए)</label>' +
              '<div class="calc-disp" id="calc-disp" aria-live="polite">' + esc(s.calcDisp || "0") + '</div>' +
              '<div class="calc-grid">' +
              ["C","⌫","%","/","7","8","9","*","4","5","6","-","1","2","3","+","+/-","0",".","="].map(function (k) {
                var lbl = k === "*" ? "×" : (k === "/" ? "÷" : k);
                var cls = k === "=" ? "calc-key eq" : ("0123456789.".indexOf(k) >= 0 ? "calc-key" : "calc-key op");
                return '<button class="' + cls + '" type="button" data-calc="' + k + '" aria-label="calculator ' + lbl + '">' + lbl + '</button>';
              }).join("") +
              '</div><p class="calc-note">सिर्फ़ अभ्यास के लिए।</p></div>' : '');
        }

        app.innerHTML =
          '<div class="player-page' + (s.palHidden ? ' pal-hidden' : '') + '" data-qfont="' + qFontGet() + '" data-night="' + (nightGet() ? '1' : '0') + '">' +
          playerTopbarHtml(t, s.rating, s.mode === "practice" ? "Practice Mode" : (s.mode === "hall" ? "Exam Hall Mode" : (s.mode === "sectional" ? "Section Timer Mode" : "Exam Mode"))) +
          '<div class="q-prog" role="progressbar" aria-label="Answered ' + ansCount + ' of ' + t.questions.length + ' questions" aria-valuemin="0" aria-valuemax="' + t.questions.length + '" aria-valuenow="' + ansCount + '" title="Answered ' + ansCount + '/' + t.questions.length + '"><span style="width:' + ansPct + '%"></span></div>' +
          sectionsStripHtml(lang, t.langLock, s.filter, [
            ["all", "Filter: All"], ["answered", "Filter: Answered"], ["not-answered", "Filter: Not Answered"],
            ["marked", "Filter: Marked"], ["not-visited", "Filter: Not Visited"]
          ], t, i) +
          '<button class="pal-dots pal-dots-open" type="button" data-pal-dots aria-label="Side panel dikhayein / Show side panel" title="Panel dikhayein">⋮</button>' +
          '<div class="player-main">' +
            '<section class="q-area">' + leftHtml + '</section>' +
            '<aside class="palette-rail" aria-label="Question palette">' +
              '<div class="palette-head"><span>SECTION: ' + esc(erSecDisplayName(getSections(t)[sectionIndexOf(t, i)].name)) + '</span>' +'<button class="pal-dots" type="button" data-pal-dots aria-label="Side panel chhupayein / Hide side panel" title="Panel chhupayein">⋮</button><button class="pal-close" type="button" data-pal-close aria-label="Question List बंद करें">✕</button></div>' +
              '<div class="palette-body">' +
                '<div class="legend-grid">' +
                  legendItem("answered") + legendItem("marked") +
                  legendItem("notVisited") + legendItem("markedAnswered") +
                  legendItem("notAnswered") +
                '</div>' +
                secProgHtml +
                '<div class="pal-grid2">' + palHtml + '</div>' +
              '</div>' +
            '</aside>' +
          '</div>' +
          '<footer class="player-footer">' +
            '<button class="foot-btn foot-prev" id="btn-prev" type="button"' + (i === 0 ? " disabled" : "") + '>Previous</button>' +
            '<button class="foot-btn foot-next" id="btn-next" type="button">Save &amp; Next</button>' +
            '<span class="footer-time">Total Time Left: <b class="num" id="footer-time-val">' + fmtClock(s.timeLeft) + '</b></span>' +
            '<button class="foot-btn foot-light pal-toggle" type="button" data-pal-toggle aria-expanded="false">Questions</button>' +
            '<button class="foot-btn foot-light" id="btn-qpaper" type="button">Paper</button>' +
            '<button class="foot-btn foot-submit" id="btn-submit-side" type="button">Submit</button>' +
            '<span class="kbd-hint">' + _T('कीबोर्ड: <kbd>1</kbd>–<kbd>5</kbd> विकल्प · <kbd>←</kbd> पिछला · <kbd>→</kbd> अगला · <kbd>M</kbd> रिव्यू के लिए मार्क · <kbd>X</kbd> जवाब हटाएँ · <kbd>+</kbd>/<kbd>-</kbd> अक्षर छोटा-बड़ा', 'Keyboard: <kbd>1</kbd>–<kbd>5</kbd> options · <kbd>←</kbd> previous · <kbd>→</kbd> next · <kbd>M</kbd> mark for review · <kbd>X</kbd> clear answer · <kbd>+</kbd>/<kbd>-</kbd> text size') + '</span>' +
          '</footer>' +

          '<div class="modal-overlay" id="submit-modal" hidden role="dialog" aria-modal="true" aria-label="Submit your test">' +
            '<div class="modal-card">' +
              '<h2 class="modal-title">Submit your test</h2>' +
              '<div class="modal-body">' +
                '<p class="submit-jump-hint">' + _T('किसी संख्या पर क्लिक करें — उस तरह के पहले सवाल पर सीधे जाएँ।', 'Click a number to jump straight to the first question of that kind.') + '</p>' +
                '<table class="tb-table resp-table"><thead><tr>' +
                  '<th>Section</th><th>No. of questions</th><th>Answered</th><th>Not Answered</th><th>Marked for Review</th><th>Not Visited</th>' +
                '</tr></thead><tbody>' + submitRowsHtml + '</tbody></table>' +
                '<div class="modal-actions">' +
                  '<button class="cyan-btn" id="btn-submit-cancel" type="button">Close</button>' +
                  '<button class="cyan-btn" id="btn-submit-final" type="button">Submit</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="modal-overlay" id="analytics-modal" hidden role="dialog" aria-modal="true" aria-label="Test analytics">' +
            '<div class="modal-card narrow">' +
              '<div class="modal-head-cyan">ANALYTICS</div>' +
              '<div class="modal-body">' +
                '<div class="donut-legend">' +
                  '<span class="row">Answered<b class="num">' + answeredTotal + ' / ' + t.questions.length + '</b></span>' +
                  '<span class="row">Marked for Review<b class="num">' + markedTotal + '</b></span>' +
                  '<span class="row">Not Answered<b class="num">' + (counts.notAnswered + counts.marked) + '</b></span>' +
                  '<span class="row">Not Visited<b class="num">' + counts.notVisited + '</b></span>' +
                  '<span class="row">Time Left<b class="num">' + fmtHMS(s.timeLeft) + '</b></span>' +
                '</div>' +
                '<div class="modal-actions"><button class="cyan-btn" id="analytics-close" type="button">Close</button></div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="modal-overlay" id="pause-confirm-modal" hidden role="dialog" aria-modal="true" aria-label="Pause the test">' +
            '<div class="modal-card narrow">' +
              '<h2 class="modal-title">Are you sure you want to pause the test?</h2>' +
              '<div class="modal-body">' +
                '<p class="card-sub" style="color:var(--muted);font-weight:600;margin:0;">टाइमर रुका रहेगा।</p>' +
                '<div class="modal-actions">' +
                  '<button class="outline-cyan-btn" id="btn-pause-cancel" type="button">Cancel</button>' +
                  '<button class="cyan-btn" id="btn-pause-confirm" type="button">Pause Test</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="modal-overlay" id="pause-modal"' + (s.paused ? '' : ' hidden') + ' role="dialog" aria-modal="true" aria-label="Test paused">' +
            '<div class="modal-card">' +
              '<h2 class="modal-title">Test Paused</h2>' +
              '<div class="modal-body">' +
                '<table class="tb-table resp-table"><thead><tr>' +
                  '<th>Section</th><th>No. of questions</th><th>Answered</th><th>Not Answered</th><th>Marked for Review</th><th>Not Visited</th>' +
                '</tr></thead><tbody>' + pauseRowsHtml + '</tbody></table>' +
                '<div class="modal-actions">' +
                  '<button class="outline-cyan-btn" id="btn-pause-tests" type="button">Tests</button>' +
                  '<button class="cyan-btn" id="btn-resume" type="button">Resume Test</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="modal-overlay" id="test-report-modal" hidden role="dialog" aria-modal="true" aria-label="Report question">' +
            '<div class="modal-card narrow">' +
              '<h2 class="modal-title">Report Question ' + (i + 1) + '</h2>' +
              '<div class="modal-body">' +
                '<label for="test-report-reason" style="font-weight:700;color:#334155;display:block;margin-bottom:8px;">कारण चुनें / Reason</label>' +
                '<select class="view-select" id="test-report-reason" style="width:100%;">' +
                  '<option>सवाल में गलती है</option><option>सही उत्तर गलत लग रहा है</option>' +
                  '<option>हल (Solution) समझ नहीं आया</option><option>आकृति / तालिका नहीं दिख रही</option><option>विकल्प टूटा या दोहरा है</option><option>अन्य</option>' +
                '</select>' +
                '<p style="color:var(--muted);font-weight:600;font-size:14px;">यह नोट आपकी Doubt List में रहेगा (Progress और दोहराव में) — कहीं भेजा नहीं जाएगा, सूची copy करके खुद भेज सकते हो।</p>' +
                '<div class="modal-actions">' +
                  '<button class="outline-cyan-btn" id="test-report-cancel" type="button">Close</button>' +
                  '<button class="cyan-btn" id="test-report-save" type="button">नोट करें</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '</div>';
        bindStars(function (v) { s.rating = v; saveProgress(); });
        (document.getElementById("player-back") || { addEventListener: function () {} }).addEventListener("click", function () {
          saveProgress(); stopTimer(); session = null; renderHome();
        });
        (document.getElementById("player-analytics") || { addEventListener: function () {} }).addEventListener("click", function () {
          document.getElementById("analytics-modal").hidden = false;
        });
        document.getElementById("analytics-close").addEventListener("click", function () {
          document.getElementById("analytics-modal").hidden = true;
        });
        var langSel = document.getElementById("player-lang");
        if (langSel) langSel.addEventListener("change", function () { s.lang = langSel.value; renderQuestion(true); });
        var filterSel = document.getElementById("player-filter");
        if (filterSel) filterSel.addEventListener("change", function () { s.filter = filterSel.value; renderQuestion(true); });
        app.querySelectorAll("[data-sec]").forEach(function (b) {
          b.addEventListener("click", function () {
            var secs = getSections(t), k = parseInt(b.getAttribute("data-sec"), 10) || 0;
            if (s.secTimer && k !== s.secIdx) return;
            s.pendingQ = -1;
            if (secs[k]) { s.current = secs[k].from; s.view = "q"; renderQuestion();
              var railJ = document.querySelector('.palette-rail[aria-label="Question palette"]');
              if (railJ) railJ.classList.remove("sheet-open"); }
          });
        });
        app.querySelectorAll("[data-sec-jump]").forEach(function (b) {
          b.addEventListener("click", function () {
            var secs = getSections(t), k = parseInt(b.getAttribute("data-sec-jump"), 10) || 0;
            if (s.secTimer && k !== s.secIdx) return;
            s.pendingQ = -1;
            if (secs[k]) { s.current = secs[k].from; s.view = "q"; renderQuestion();
              var railJ = document.querySelector('.palette-rail[aria-label="Question palette"]');
              if (railJ) railJ.classList.remove("sheet-open"); }
          });
        });
        var subSecBtn = document.getElementById("btn-submit-section");
        if (subSecBtn) subSecBtn.addEventListener("click", function () {
          var _secs = secTimerSecs(t);
          if (s.secTimer && _secs && s.secIdx < _secs.length - 1) secTimerAdvance(true);
          else showSubmitBox();
        });

        app.querySelectorAll("[data-opt]").forEach(function (b) {
          b.addEventListener("click", function () {
            var oi = parseInt(b.getAttribute("data-opt"), 10);
            noteAnswerPick(s, s.current, oi);
            if (s.mode === "hall") { s.pendingQ = s.current; s.pending = oi; }
            else s.answers[s.current] = oi;
            if (s.elim && s.elim[s.current]) {
              s.elim[s.current] = s.elim[s.current].filter(function (x) { return x !== oi; });
              if (!s.elim[s.current].length) delete s.elim[s.current];
            }
            if (s.mode === "practice") s.checked[s.current] = true;
            renderQuestion(true);
          });
        });
        app.querySelectorAll("[data-conf]").forEach(function (b) {
          b.addEventListener("click", function () {
            var v = parseInt(b.getAttribute("data-conf"), 10);
            if (!s.conf) s.conf = t.questions.map(function () { return 0; });
            s.conf[s.current] = (s.conf[s.current] === v) ? 0 : v;
            saveProgress();
            renderQuestion(true);
          });
        });
        app.querySelectorAll("[data-elim]").forEach(function (b) {
          b.addEventListener("click", function () {
            var oi = parseInt(b.getAttribute("data-elim"), 10);
            s.elim = s.elim || {};
            var list = s.elim[s.current] || (s.elim[s.current] = []);
            var at = list.indexOf(oi);
            if (at >= 0) {
              list.splice(at, 1);
              if (!list.length) delete s.elim[s.current];
            } else {
              list.push(oi);
              if (s.answers[s.current] === oi) s.answers[s.current] = -1;
            }
            saveProgress();
            renderQuestion(true);
          });
        });
        app.querySelectorAll("[data-pal]").forEach(function (b) {
          b.addEventListener("click", function () {
            s.pendingQ = -1;
            s.current = parseInt(b.getAttribute("data-pal"), 10);
            s.view = "q";
            renderQuestion();
          });
        });
        /* Pause/Resume ke click upar wale delegated handler se aate
           hain (pauseTest/unpauseTest) — yahan alag binding nahi */
        var testReportBtn = document.getElementById("btn-report-test");
        if (testReportBtn) testReportBtn.addEventListener("click", function () {
          document.getElementById("test-report-modal").hidden = false;
        });
        document.getElementById("test-report-cancel").addEventListener("click", function () {
          document.getElementById("test-report-modal").hidden = true;
        });
        document.getElementById("test-report-save").addEventListener("click", function () {
          s.reports = s.reports || {};
          s.reports[i] = document.getElementById("test-report-reason").value;
          saveProgress();
          renderQuestion(true);
        });
        var markBtn = document.getElementById("btn-mark");
        if (markBtn) markBtn.addEventListener("click", function () {
          s.marked[s.current] = !s.marked[s.current]; renderQuestion(true);
        });
        var bmBtn = document.getElementById("btn-bookmark");
        if (bmBtn) bmBtn.addEventListener("click", function () {
          var k = bmKey(t, s.current);
          bmToggle(k.pid, k.qi);
          renderQuestion(true);
        });
        /* highlight: saved snippets ko q-text mein dobara mark karo */
        (function applyHighlights() {
          var list = (s.hl && s.hl[s.current]) || [];
          if (!list.length) return;
          var paras = document.querySelectorAll(".q-area .q-text");
          list.forEach(function (snip) {
            for (var p = 0; p < paras.length; p++) {
              var walker = document.createTreeWalker(paras[p], NodeFilter.SHOW_TEXT);
              var node, done = false;
              while (!done && (node = walker.nextNode())) {
                if (node.parentNode && node.parentNode.className === "er-hl") continue;
                var idx = node.nodeValue.indexOf(snip);
                if (idx < 0) continue;
                var mid = node.splitText(idx);
                mid.splitText(snip.length);
                var mk = document.createElement("mark");
                mk.className = "er-hl";
                mk.title = "हाइलाइट हटाने के लिए क्लिक करें";
                mid.parentNode.replaceChild(mk, mid);
                mk.appendChild(mid);
                done = true;
              }
              if (done) break;
            }
          });
          document.querySelectorAll(".q-area mark.er-hl").forEach(function (mk) {
            mk.addEventListener("click", function () {
              var arr = (s.hl && s.hl[s.current]) || [];
              var at = arr.indexOf(mk.textContent);
              if (at >= 0) arr.splice(at, 1);
              if (s.hl && !arr.length) delete s.hl[s.current];
              saveProgress();
              renderQuestion(true);
            });
          });
        })();
        var hlBtn = document.getElementById("btn-highlight");
        if (hlBtn) hlBtn.addEventListener("click", function () {
          var sel = window.getSelection ? window.getSelection() : null;
          var text = sel ? String(sel).trim() : "";
          var inQ = false;
          if (sel && sel.rangeCount && text) {
            var node = sel.anchorNode;
            while (node) {
              if (node.className && String(node.className).indexOf("q-text") >= 0) { inQ = true; break; }
              node = node.parentNode;
            }
          }
          s.hl = s.hl || {};
          if (inQ && text.length <= 200) {
            var arr = s.hl[s.current] || (s.hl[s.current] = []);
            if (arr.indexOf(text) < 0 && arr.length < 20) arr.push(text);
          } else if (!text) {
            delete s.hl[s.current];
          } else {
            return;
          }
          if (sel) sel.removeAllRanges();
          saveProgress();
          renderQuestion(true);
        });
        var speakBtn = document.getElementById("btn-speak");
        if (speakBtn) speakBtn.addEventListener("click", function () { erSpeakToggle(); });
        var speakPauseBtn = document.getElementById("btn-speak-pause");
        if (speakPauseBtn) speakPauseBtn.addEventListener("click", function () { erSpeakPauseToggle(); });
        var speakRateSel = document.getElementById("speak-rate");
        if (speakRateSel) speakRateSel.addEventListener("change", function () {
          erSpeakRateSet(parseFloat(speakRateSel.value) || 1);
        });
        if (s.__speakQ !== i) { s.__speakQ = i; erSpeakStop(); }
        else erSpeakPaint();
        var calcBtn = document.getElementById("btn-calc");
        if (calcBtn) calcBtn.addEventListener("click", function () {
          s.calcOpen = !s.calcOpen;
          renderQuestion(true);
        });
        document.querySelectorAll("[data-calc]").forEach(function (kb) {
          kb.addEventListener("click", function () {
            var k = kb.getAttribute("data-calc");
            if (s.calcDisp == null) { s.calcDisp = "0"; s.calcAcc = null; s.calcOp = null; s.calcFresh = true; }
            function fmt(v) {
              if (!isFinite(v)) return "Error";
              var r = Math.round(v * 1e10) / 1e10;
              return String(r);
            }
            function compute() {
              var cur = parseFloat(s.calcDisp);
              if (s.calcAcc == null || !s.calcOp) return cur;
              if (s.calcOp === "+") return s.calcAcc + cur;
              if (s.calcOp === "-") return s.calcAcc - cur;
              if (s.calcOp === "*") return s.calcAcc * cur;
              if (s.calcOp === "/") return cur === 0 ? NaN : s.calcAcc / cur;
              return cur;
            }
            if (k === "C") { s.calcDisp = "0"; s.calcAcc = null; s.calcOp = null; s.calcFresh = true; }
            else if (k === "⌫") { s.calcDisp = s.calcFresh ? "0" : (s.calcDisp.length > 1 ? s.calcDisp.slice(0, -1) : "0"); }
            else if (k === "%") { s.calcDisp = fmt(parseFloat(s.calcDisp) / 100); s.calcFresh = true; }
            else if (k === "+/-") { s.calcDisp = fmt(-parseFloat(s.calcDisp)); }
            else if (k === "=") { s.calcDisp = fmt(compute()); s.calcAcc = null; s.calcOp = null; s.calcFresh = true; }
            else if ("+-*/".indexOf(k) >= 0) {
              var v = compute();
              s.calcAcc = isFinite(v) ? v : null;
              s.calcDisp = fmt(v); s.calcOp = isFinite(v) ? k : null; s.calcFresh = true;
            } else {
              if (s.calcDisp === "Error" || s.calcFresh) { s.calcDisp = k === "." ? "0." : k; s.calcFresh = false; }
              else if (k === "." && s.calcDisp.indexOf(".") >= 0) { /* ek hi dot */ }
              else if (s.calcDisp.replace(/[^0-9]/g, "").length < 15) s.calcDisp += k;
            }
            var d = document.getElementById("calc-disp");
            if (d) d.textContent = s.calcDisp;
          });
        });
        var roughBtn = document.getElementById("btn-rough");
        if (roughBtn) roughBtn.addEventListener("click", function () {
          s.roughOpen = !s.roughOpen;
          renderQuestion(true);
          var rt = document.getElementById("rough-text");
          if (rt) rt.focus();
        });
        var roughText = document.getElementById("rough-text");
        if (roughText) {
          roughText.value = (s.rough && s.rough[s.current]) || "";
          roughText.addEventListener("input", function () {
            s.rough = s.rough || {};
            if (roughText.value) s.rough[s.current] = roughText.value.slice(0, 4000);
            else delete s.rough[s.current];
            saveProgress();
          });
        }
        var roughClear = document.getElementById("rough-clear");
        if (roughClear) roughClear.addEventListener("click", function () {
          if (s.rough) delete s.rough[s.current];
          saveProgress();
          renderQuestion(true);
          var rt2 = document.getElementById("rough-text");
          if (rt2) rt2.focus();
        });
        roughDrawBind(s);
        var warnCloseBtn = document.getElementById("time-warn-close");
        if (warnCloseBtn) warnCloseBtn.addEventListener("click", function () { s.warnDismissed = true; var b = document.getElementById("time-warn-banner"); if (b) b.remove(); });
        var markNextBtn = document.getElementById("btn-mark-next");
        if (markNextBtn) markNextBtn.addEventListener("click", function () {
          if (s.mode === "hall" && s.pendingQ === s.current) { s.answers[s.current] = s.pending; s.pendingQ = -1; saveProgress(); }
          s.marked[s.current] = true;
          var _mnSec = secTimerRange(s, t);
          if (_mnSec && s.current >= _mnSec.to && s.secIdx < secTimerSecs(t).length - 1) secTimerAdvance(true);
          else if (s.current < t.questions.length - 1) { s.current++; renderQuestion(); }
          else renderQuestion(true);
        });
        var clearBtn = document.getElementById("btn-clear");
        if (clearBtn) clearBtn.addEventListener("click", function () {
          s.pendingQ = -1; s.pending = -1;
          s.answers[s.current] = -1;
          if (s.elim) delete s.elim[s.current];
          if (s.conf) s.conf[s.current] = 0;
          if (s.rough) delete s.rough[s.current];
          if (s.roughDraw) delete s.roughDraw[s.current];
          if (s.hl) delete s.hl[s.current];
          if (s.mode === "practice") s.checked[s.current] = false;
          renderQuestion(true);
        });
        var fontDecBtn = document.getElementById("btn-font-dec");
        if (fontDecBtn) fontDecBtn.addEventListener("click", function () { qFontStep(-1); });
        var fontIncBtn = document.getElementById("btn-font-inc");
        if (fontIncBtn) fontIncBtn.addEventListener("click", function () { qFontStep(1); });
        qFontApply(qFontGet());
        var nightBtn = document.getElementById("btn-night");
        if (nightBtn) nightBtn.addEventListener("click", function () { nightToggle(); });
        nightApply(nightGet());
        document.getElementById("btn-prev").addEventListener("click", function () {
          var _pSec = secTimerRange(s, t);
          if (_pSec && s.current <= _pSec.from) return;
          if (s.current > 0) { s.pendingQ = -1; s.current--; s.view = "q"; renderQuestion(); }
        });
        document.getElementById("btn-next").addEventListener("click", function () {
          if (s.mode === "hall" && s.pendingQ === s.current) { s.answers[s.current] = s.pending; s.pendingQ = -1; saveProgress(); }
          var _nSec = secTimerRange(s, t);
          if (_nSec && s.current >= _nSec.to) {
            if (s.secIdx < secTimerSecs(t).length - 1) secTimerAdvance(true);
            else showSubmitBox();
          }
          else if (s.current === t.questions.length - 1) { showSubmitBox(); }
          else { s.current++; s.view = "q"; renderQuestion(); }
        });
        document.getElementById("btn-qpaper").addEventListener("click", function () {
          s.view = s.view === "qpaper" ? "q" : "qpaper";
          renderQuestion();
        });
        var qpBack = document.getElementById("qpaper-back");
        if (qpBack) qpBack.addEventListener("click", function () { s.view = "q"; renderQuestion(); });
        document.getElementById("btn-submit-side").addEventListener("click", showSubmitBox);
        document.getElementById("btn-submit-cancel").addEventListener("click", function () {
          document.getElementById("submit-modal").hidden = true;
        });
        document.getElementById("btn-submit-final").addEventListener("click", function () { finishTest(false); });
        /* submit summary jump (11 Dec 2026): modal ki kisi count par click —
           us section ke us status wale pehle sawal par seedha jao. 0 wali
           count button nahi hoti, isliye dead click nahi. */
        document.getElementById("submit-modal").querySelectorAll("[data-jump-status]").forEach(function (b) {
          b.addEventListener("click", function () {
            var secIdx = parseInt(b.getAttribute("data-jump-sec"), 10);
            var status = b.getAttribute("data-jump-status");
            var secs = getSections(t);
            var from = 0, to = t.questions.length - 1;
            if (secIdx >= 0 && secs[secIdx]) { from = secs[secIdx].from; to = secs[secIdx].to; }
            function jumpMatch(st) {
              if (status === "notAnswered") return st === "notAnswered" || st === "marked";
              if (status === "marked") return st === "marked" || st === "markedAnswered";
              if (status === "notVisited") return st === "notVisited";
              return false;
            }
            for (var pi = from; pi <= to && pi < t.questions.length; pi++) {
              if (jumpMatch(palState(pi))) {
                document.getElementById("submit-modal").hidden = true;
                s.current = pi; s.view = "q"; renderQuestion();
                return;
              }
            }
          });
        });
        erFitNoScroll(s.view);
        saveProgress();
        if (keepScroll) window.scrollTo(0, scrollY); else window.scrollTo(0, 0);
      }

      function renderResultImpl(r, t) {
        if (findCat(r.testId))
          erSaveView({ v: "result", id: r.testId, at: r.attemptedAt });
        saveLastResult(r);
        setInstrMode(false);
        setPlayerMode(false);
        applyYctTheme(t.theme === "yct" || isYctPage());
        setTabs("results");
        var m = resultMeta(r, t);
        var speed = r.timeUsed > 0 ? (m.attempted / (r.timeUsed / 60)) : 0;
        var _negLost = negLostOf(r, t);
        var _gross = Math.round(r.correct * (r.marksEach != null ? r.marksEach : t.marksEach) * 100) / 100;
        var speedTxt = r.timeUsed > 0 ? (Math.round(speed * 100) / 100) : "—";
        function barRow(label, count, color) {
          var w = m.effQ > 0 ? Math.round(count / m.effQ * 100) : 0;
          return '<div class="bar-row"><span>' + label + '</span>' +
            '<span class="bar-track"><span class="bar-fill" style="width:' + w + '%;background:' + color + '"></span></span>' +
            '<span class="cnt num">' + count + '</span></div>';
        }
        var milestone;
        if (m.pct < 40) milestone = _T("अगला लक्ष्य: <b>40%</b> स्कोर — इसके लिए लगभग <b class=\"num\">", "Next goal: <b>40%</b> score — you need about <b class=\"num\">") + Math.max(1, Math.ceil(r.max * 0.4 - r.score)) + _T(" अंक</b> और चाहिए। Solutions में गलत सवालों के Key Points दोबारा पढ़ें।", " more marks</b>. Read the Key Points of wrong questions again in Solutions.");
        else if (m.pct < 60) milestone = _T("अगला लक्ष्य: <b>60%</b> स्कोर — इसके लिए लगभग <b class=\"num\">", "Next goal: <b>60%</b> score — you need about <b class=\"num\">") + Math.max(1, Math.ceil(r.max * 0.6 - r.score)) + _T(" अंक</b> और चाहिए। छूटे हुए सवालों को समय देकर हल करने का अभ्यास करें।", " more marks</b>. Practise solving the skipped questions with time.");
        else if (m.pct < 80) milestone = _T("अगला लक्ष्य: <b>80%</b> स्कोर — इसके लिए लगभग <b class=\"num\">", "Next goal: <b>80%</b> score — you need about <b class=\"num\">") + Math.max(1, Math.ceil(r.max * 0.8 - r.score)) + _T(" अंक</b> और चाहिए।", " more marks</b>.");
        else if (m.pct < 90) milestone = _T("अगला लक्ष्य: <b>90%</b> स्कोर — इसके लिए लगभग <b class=\"num\">", "Next goal: <b>90%</b> score — you need about <b class=\"num\">") + Math.max(1, Math.ceil(r.max * 0.9 - r.score)) + _T(" अंक</b> और चाहिए।", " more marks</b>.");
        else milestone = _T("शानदार स्कोर!", "Excellent score!");
        var totalSec = (r.minutes || t.minutes) * 60;
        var avgPerQ = m.effQ > 0 ? Math.round(r.timeUsed / m.effQ) : 0;
        /* सेक्शन-वार स्कोर — attempt ke asli answers aur section
           boundaries se (sectionStats); single-section test mein nahi */
        var resultSectionHtml = "";
        var _rSecs = getSections(t);
        var _rWorst = worstSectionOf(t, r);
        if (_rSecs.length > 1) {
          var _rRows = _rSecs.map(function (sec) {
            var st = sectionStats(t, r, sec);
            var _isWorst = _rWorst && _rWorst.sec.name === sec.name;
            return '<tr' + (_isWorst ? ' class="worst-row"' : '') + '><td data-label="Section">' + esc(sec.name) + '</td>' +
              '<td data-label="Questions" class="num">' + st.q + '</td>' +
              '<td data-label="Attempted" class="num">' + st.attempted + '</td>' +
              '<td data-label="Correct" class="num">' + st.correct + '</td>' +
              '<td data-label="Incorrect" class="num">' + st.wrong + '</td>' +
              '<td data-label="Score" class="num">' + st.score + ' / ' + Math.round(st.q * t.marksEach * 100) / 100 + '</td>' +
              '<td data-label="Accuracy" class="num">' + st.acc + '%</td></tr>';
          }).join("");
          resultSectionHtml = '<section class="tb-card"><h2>' + _T('सेक्शन-वार स्कोर', 'Section-wise Score') + '</h2>' +
            '<table class="tb-table resp-table"><thead><tr><th>Section</th><th>Questions</th><th>Attempted</th><th>Correct</th><th>Incorrect</th><th>Score</th><th>Accuracy</th></tr></thead><tbody>' + _rRows + '</tbody></table>' +
            (_rWorst ? '<p class="worst-line">' + _T('सबसे ज़्यादा गलती: ', 'Most mistakes: ') + '<b>' + esc(_rWorst.sec.name) + '</b> — <span class="num">' + _rWorst.st.wrong + '</span> ' + _T('गलत · एक्यूरेसी', 'wrong · Accuracy') + ' <span class="num">' + _rWorst.st.acc + '%</span></p>' + bmWorstSectionBtnHtml(t, _rWorst) : '') +
            '</section>';
        }
        if (!resultSectionHtml) resultSectionHtml = origSectionTableHtml(t, r);
        /* YCT: is attempt ka chapter + is subject mein ab tak sabse zyada
           galti wala chapter (attempts se; chapter data asli hai — ek
           part test ke saare sawal ek hi chapter ke hote hain) */
        var resultChapterHtml = "";
        if (t.theme === "yct") {
          var _rch = yctChapterOfId(r.testId);
          if (_rch) {
            var _rst = sectionStats(t, r, { from: 0, to: t.questions.length - 1 });
            var _rSub = yctSubjectChapterStats(_rch.kind);
            var _rWorstCh = _rSub.worst;
            if (!_rWorstCh && _rst.wrong > 0) _rWorstCh = { key: _rch.chapter, label: yctChapterLabel({ c: { name: t.name } }), wrong: _rst.wrong, acc: _rst.acc };
            resultChapterHtml = '<section class="tb-card yct-weak"><h3>' + _T('अध्याय-वार स्कोर', 'Chapter-wise Score') + '</h3>' +
              '<div class="yct-weak-row"><span>' + esc(yctChapterLabel({ c: { name: t.name } })) + '</span><span><span class="num">' + _rst.attempted + '/' + _rst.q + '</span> attempt · ' + _T('सही', 'correct') + ' <span class="num">' + _rst.correct + '</span> · <b class="num">' + _rst.wrong + '</b> ' + _T('गलत · एक्यूरेसी', 'wrong · Accuracy') + ' <span class="num">' + _rst.acc + '%</span></span></div>' +
              (_rWorstCh ? '<p class="worst-line">' + _T('इस विषय में अब तक सबसे ज़्यादा गलती: ', 'Most mistakes so far in this subject: ') + '<b>' + esc(_rWorstCh.label) + '</b> — <span class="num">' + _rWorstCh.wrong + '</span> ' + _T('गलत · एक्यूरेसी', 'wrong · Accuracy') + ' <span class="num">' + (_rWorstCh.acc == null ? '—' : _rWorstCh.acc + '%') + '</span></p>' + bmWorstChapterBtnHtml(_rWorstCh) : '<p class="yct-note">' + _T('अभी कोई attempt नहीं।', 'No attempt yet.') + '</p>') +
              '</section>';
          }
        }

        app.innerHTML =
          '<div class="view-in">' +
          diagResultHtml(r, t) +
          '<section class="tb-card thanks-card">' +
            '<h1>Thank You!</h1>' +
            
            (r.auto ? '<p class="card-sub" style="color:var(--bad);margin-top:6px;">' + _T('समय समाप्त — टेस्ट अपने-आप सबमिट हो गया।', 'Time over — the test was submitted automatically.') + '</p>' : '') +
            '<p class="card-sub" style="margin-top:6px;">' + esc(r.name) + ' · ' + (r.mode === "exam" ? _T("एग्ज़ाम मोड", "Exam Mode") : (r.mode === "hall" ? _T("एग्ज़ाम हॉल मोड", "Exam Hall Mode") : _T("प्रैक्टिस मोड", "Practice Mode"))) + ' · Attempt <span class="num">' + (r.attemptNo || 1) + '</span></p>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;">' +
              '<button class="cyan-btn" id="btn-analysis" type="button">Analysis</button>' +
              '<button class="outline-cyan-btn" id="btn-solutions" type="button">Solutions</button>' +
              '<button class="outline-cyan-btn" id="btn-retry" type="button">Reattempt</button>' +
              (r.wrong > 0 ? '<button class="outline-cyan-btn" id="btn-wrong-retry" type="button">Mistake Practice <span class="num">(' + r.wrong + ')</span></button>' : '') + mistResultNoteHtml(r) + skippedRetryBtnHtml(r, t) + bmResultBtnHtml(t) + '<button class="outline-cyan-btn" id="btn-print-result" type="button">' + _T('🖨️ रिज़ल्ट प्रिंट करें', '🖨️ Print Result') + '</button>' +
              '<button class="outline-cyan-btn" id="btn-to-home" type="button">' + _T('टेस्ट सूची', 'Test List') + '</button>' +
            '</div>' +
          '</section>' +

          '<section class="tb-card">' +
            '<h2>Report Card</h2>' +
            '<div class="report-tiles">' +
              '<div class="report-tile"><span class="big num c-red">' + r.score + '</span><span class="lbl">Score</span><span class="sub2">Out of <span class="num">' + r.max + '</span></span></div>' +
              '<div class="report-tile"><span class="big num c-cyan">' + m.attempted + '</span><span class="lbl">Attempts</span><span class="sub2">Out of <span class="num">' + m.effQ + '</span> questions</span></div>' +
              '<div class="report-tile"><span class="big num c-green">' + speedTxt + '</span><span class="lbl">Speed</span><span class="sub2">Questions / min</span></div>' +
              '<div class="report-tile"><span class="big num c-red">' + r.accuracy + '%</span><span class="lbl">Accuracy</span><span class="sub2">' + _T('सही / attempted', 'correct / attempted') + '</span></div>' +
            '</div>' +
            '<div class="bar-rows">' +
              barRow("Correct", r.correct, "#12a150") +
              barRow("Incorrect", r.wrong, "#e23b3b") +
              barRow("Skipped", r.skipped, "#94a3b8") +
            '</div>' +
            (_negLost > 0 ? '<p class="neg-line">' + _T('सही जवाब से ', 'Correct answers gave ') + '<b class="num">+' + _gross + '</b> ' + _T('अंक मिले, नेगेटिव मार्किंग से ', 'marks, negative marking deducted ') + '<b class="num">−' + _negLost + '</b> ' + _T('अंक कटे (', 'marks (') + '<span class="num">' + r.wrong + '</span> ' + _T('गलत जवाब', 'wrong answers') + ')</p>' : '') +
            ((typeof erGuessVerdictHtml === "function") ? erGuessVerdictHtml(r, t) : '') +
          '</section>' +

          prevAttemptHtml(r) +
          resultSectionHtml +
          sectionTimeHtml(t, r) +
          slowestHtml(t, r) +
          resultChapterHtml +

          '<section class="tb-card">' +
            '<h2>Your next milestone</h2>' +
            '<p class="card-sub" style="color:#334155;">' + milestone + '</p>' +
          '</section>' +

          erNextTestHtml(r, t) +

          '<section class="tb-card">' +
            '<h2>Performance Overview</h2>' +
            '<div class="donut-grid">' +
              '<div class="donut-card"><h3>Score Overview</h3><div class="donut-flex">' +
                donutHtml([
                  { value: r.correct, color: "#12a150" },
                  { value: r.wrong, color: "#e23b3b" },
                  { value: r.skipped, color: "#cbd5e1" }
                ], r.score, "Score") +
                '<div class="donut-legend">' +
                  '<span class="row"><span class="swatch" style="background:#00a9ce"></span>Score<b class="num">' + r.score + ' / ' + r.max + '</b></span>' +
                  '<span class="row"><span class="swatch" style="background:#f2b705"></span>Accuracy<b class="num">' + r.accuracy + '%</b></span>' +
                  '<span class="row"><span class="swatch" style="background:#12a150"></span>Correct<b class="num">' + r.correct + '</b></span>' +
                  '<span class="row"><span class="swatch" style="background:#e23b3b"></span>Incorrect<b class="num">' + r.wrong + '</b></span>' +
                  '<span class="row"><span class="swatch" style="background:#cbd5e1"></span>Skipped<b class="num">' + r.skipped + '</b></span>' +
                '</div>' +
              '</div></div>' +
              '<div class="donut-card"><h3>Time Overview</h3><div class="donut-flex">' +
                donutHtml([
                  { value: Math.min(r.timeUsed, totalSec), color: "#00a9ce" },
                  { value: Math.max(0, totalSec - r.timeUsed), color: "#e2e8f0" }
                ], fmtClock(r.timeUsed), "Time Used") +
                '<div class="donut-legend">' +
                  '<span class="row">Total Time<b class="num">' + (r.minutes || t.minutes) + ' Mins</b></span>' +
                  '<span class="row">Avg Time/Question<b class="num">' + fmtTime(avgPerQ) + '</b></span>' +
                  '<span class="row">Time Used<b class="num">' + fmtClock(r.timeUsed) + '</b></span>' +
                  '<span class="row">Questions Attempted<b class="num">' + m.attempted + '</b></span>' +
                '</div>' +
              '</div></div>' +
            '</div>' +
          '</section>' +
          '</div>';

        document.getElementById("btn-analysis").addEventListener("click", function () { renderAnalysis(r, t); });
        document.getElementById("btn-solutions").addEventListener("click", function () { openSolutions(r, t, 0); });
        document.getElementById("btn-retry").addEventListener("click", function () { renderInstructions(r.testId); });
        var bwr = document.getElementById("btn-wrong-retry");
        if (bwr) bwr.addEventListener("click", function () { startWrongRetry(r, t); });
        var bsr = document.getElementById("btn-skipped-retry");
        if (bsr) bsr.addEventListener("click", function () { startSkippedRetry(r, t); });
        var bbm = document.getElementById("btn-bm-retry");
        if (bbm) bbm.addEventListener("click", function () { startBookmarkDrill(t.__srcId || t.id); });
        var bpr = document.getElementById("btn-print-result");
        if (bpr) bpr.addEventListener("click", function () { window.print(); });
        document.getElementById("btn-to-home").addEventListener("click", renderHome);
        if (window.requestIdleCallback) requestIdleCallback(function () { erLoadTools(function () {}); });
        else setTimeout(function () { erLoadTools(function () {}); }, 800);
        window.scrollTo(0, 0);
      }

      function renderPyqBankImpl(examKey, subject, chapter, year) {
        erSaveView({ v: "pyqbank", exam: examKey || "",
                     subject: subject || "", chapter: chapter || "",
                     year: year || null });
        clearLastResult();
        setInstrMode(false);
        setPlayerMode(false);
        setTabs("home");
        closeDropdowns(); closeSidebar();
        var A = (typeof PYQ_ANALYSIS !== "undefined" && PYQ_ANALYSIS) ? PYQ_ANALYSIS : null;
        if (!A) { renderHome(); return; }
        var ex = examKey ? pyqBankExam(examKey) : null;
        if (examKey && !ex) { renderPyqBank(); return; }
        var isYct = isBookExam(examKey);
        /* saal: number ya null; YCT mein saal nahi hota — chapter-wise hi */
        year = (year != null && !isNaN(parseInt(year, 10))) ? parseInt(year, 10) : null;
        if (isYct) year = null;
        var subName = subject ? (isYct ? (YCT_SUBJECTS[subject] || subject) : subject) : "";
        var chLabel = "";
        if (isYct && chapter) {
          var _all = pyqBankPapers(examKey);
          for (var _i = 0; _i < _all.length; _i++) {
            var _ch = yctChapterOfId(_all[_i].c.id);
            if (_ch && _ch.chapter === chapter) { chLabel = yctChapterLabel(_all[_i]); break; }
          }
          if (!chLabel) chLabel = chapter;
        }
        var crumb = '<div class="crumb"><button type="button" data-pyq-bank-nav="">Question Bank</button>';
        if (ex) crumb += '<span class="sep">›</span><button type="button" data-pyq-bank-nav="' + ex.key + (year ? '||' + year : '') + '">' + esc(ex.title) + '</button>';
        if (subject) crumb += '<span class="sep">›</span><button type="button" data-pyq-bank-nav="' + ex.key + '|' + subject + (year ? '|' + year : '') + '">' + esc(subName) + '</button>';
        if (chapter) crumb += '<span class="sep">›</span><span aria-current="true">' + esc(chLabel) + '</span>';
        if (year && !chapter) crumb += '<span class="sep">›</span><span aria-current="true">' + year + ' के पेपर</span>';
        crumb += '</div>';
        var body = "";
        if (!ex) {
          var _allY = bankAllYears();
          var _topCards = A.exams.filter(function (e) { return pyqBankPapers(e.key).length > 0; });
          if (year) _topCards = _topCards.filter(function (e) { return (bankYearCounts(pyqBankPapers(e.key)).counts[year] || 0) > 0; });
          var _yTotP = 0, _yTotQ = 0;
          var examCards = _topCards.map(function (e) {
            var _ep = pyqBankPapers(e.key);
            var _br = "";
            if (isBookExam(e.key)) _br = "";
            else if (e.key === "cds" || e.key === "nda") _br = "अलग-अलग पेपर — हर विषय का अपना पेपर";
            else _br = sectionBreakupText(examSectionsOrdered(e)) + (MIXED_EXAM_KEYS.indexOf(e.key) !== -1 ? " · सवाल मिले-जुले क्रम में" : (e.key === "afcat" ? " · क्रम पेपर के अनुसार बदलता है" : ""));
            var _yl = bankYearLine(_ep);
            var _meta, _yAttr = year ? ' data-pyq-bank-year="' + year + '"' : '';
            if (year) {
              var _yn = bankYearCounts(_ep).counts[year] || 0;
              var _yq = bankYearQuestions(_ep, year);
              _yTotP += _yn; _yTotQ += _yq;
              _meta = '<span class="num">' + _yn + '</span> पेपर · <span class="num">' + erFmt(_yq) + '</span> सवाल · ' + year + ' के पेपर';
            } else {
              _meta = '<span class="num">' + erFmt(e.papers) + '</span> पेपर · <span class="num">' + erFmt(e.totalQ) + '</span> सवाल · <span class="num">' + esc(e.qpp) + '</span> सवाल/पेपर';
            }
            return '<div class="pyq-card"><h3>' + esc(e.title) + '</h3>' +
              '<p class="pyq-meta">' + _meta + '</p>' +
              (_yl && !year ? '<p class="pyq-meta">साल: ' + _yl + '</p>' : '') +
              (_br ? '<p class="pyq-meta">सेक्शन: ' + _br + '</p>' : '') +
              '<div class="pyq-actions"><button class="btn btn-primary btn-sm" type="button" data-pyq-bank-exam="' + e.key + '"' + _yAttr + '>विषय देखें</button>' + '</div></div>';
          }).join("");
          body = bankYearChipsHtml(_allY.years, _allY.counts, year) +
            '<div class="pyq-grid">' + examCards + '</div>' +
            (year
              ? '<p class="pyq-note">' + year + ' के पेपर — कुल <span class="num">' + _yTotP + '</span> पेपर · <span class="num">' + erFmt(_yTotQ) + '</span> सवाल — परीक्षा चुनो, फिर विषय, फिर पेपर।</p>'
              : '<p class="pyq-note">कुल <span class="num">' + erFmt(A.papers) + '</span> पेपर · <span class="num">' + erFmt(A.questions) + '</span> सवाल — परीक्षा चुनो, फिर विषय, फिर पेपर।</p>');
        } else if (!subject) {
          if (isYct) {
            body = yctSubjectChapterCounts(examKey).map(function (s) {
              return '<div class="pyq-card"><h3>' + esc(s.subject) + '</h3>' +
                '<p class="pyq-meta"><span class="num">' + s.chapters + '</span> अध्याय · <span class="num">' + s.tests + '</span> टेस्ट · <span class="num">' + erFmt(s.questions) + '</span> सवाल</p>' +
                '<div class="pyq-actions"><button class="btn btn-primary btn-sm" type="button" data-pyq-bank-subject="' + s.kind + '">अध्याय देखें</button>' + '</div></div>';
            }).join("");
            body = '<div class="pyq-grid">' + body + '</div>';
          } else {
            var _exPapers = pyqBankPapers(examKey);
            var _exYc = bankYearCounts(_exPapers);
            var _exList = year ? _exPapers.filter(function (it) { return paperYear(it.c) === year; }) : _exPapers;
            body = examSectionsOrdered(ex).map(function (s) {
              var _suf2 = (BANK_SUBJECT_SUFFIX[examKey] || {})[s[0]];
              var _n = _suf2 ? _exList.filter(function (it) { return it.c.id.slice(-(_suf2.length + 1)) === "-" + _suf2; }).length : _exList.length;
              var total = s[1] * _n;
              return '<div class="pyq-card"><h3>' + esc(s[0]) + '</h3>' +
                '<p class="pyq-meta">प्रति पेपर <span class="num">' + erFmt(s[1]) + '</span> सवाल · <span class="num">' + erFmt(_n) + '</span> पेपर · कुल <span class="num">' + erFmt(total) + '</span> सवाल</p>' +
                '<div class="pyq-actions"><button class="btn btn-primary btn-sm" type="button" data-pyq-bank-subject="' + esc(s[0]) + '"' + (year ? ' data-pyq-bank-year="' + year + '"' : '') + '>पेपर देखें</button>' + '</div></div>';
            }).join("");
            body = bankYearChipsHtml(_exYc.years, _exYc.counts, year) +
              '<div class="pyq-grid">' + body + '</div>' +
              '';
          }
        } else if (isYct && !chapter) {
          var chMap = {};
          var chOrder = [];
          pyqBankPapers(examKey).forEach(function (it) {
            var ch = yctChapterOfId(it.c.id);
            if (!ch || ch.kind !== subject) return;
            if (!chMap[ch.chapter]) { chMap[ch.chapter] = { key: ch.chapter, label: yctChapterLabel(it), tests: 0, questions: 0 }; chOrder.push(chMap[ch.chapter]); }
            chMap[ch.chapter].tests++;
            chMap[ch.chapter].questions += it.c.questions.length;
          });
          body = chOrder.map(function (ch) {
            return '<div class="pyq-card"><h3>' + esc(ch.label) + '</h3>' +
              '<p class="pyq-meta"><span class="num">' + ch.tests + '</span> भाग · <span class="num">' + erFmt(ch.questions) + '</span> सवाल</p>' +
              '<div class="pyq-actions"><button class="btn btn-primary btn-sm" type="button" data-pyq-bank-chapter="' + ch.key + '">भाग देखें</button>' + '</div></div>';
          }).join("");
          body = '<div class="pyq-grid">' + body + '</div>';
        } else if (isYct && chapter) {
          var parts = pyqBankPapers(examKey).filter(function (it) {
            var ch = yctChapterOfId(it.c.id);
            return ch && ch.chapter === chapter;
          });
          body = '<div class="test-list">' + parts.map(bankPaperRow).join("") + '</div>';
        } else {
          var sec = null;
          examSectionsOrdered(ex).forEach(function (s) { if (s[0] === subject) sec = s; });
          var papers = pyqBankPapers(examKey);
          /* CDS/NDA: har paper ek hi subject ka — sirf us subject ke
             paper dikhao; baaki exams mein har paper mein saare विषय
             hote hain, isliye saare paper dikhte hain. */
          var _suf = (BANK_SUBJECT_SUFFIX[examKey] || {})[subject];
          var _subjPapers = _suf ? papers.filter(function (it) { return it.c.id.slice(-(_suf.length + 1)) === "-" + _suf; }) : papers;
          var _singleSubj = !!_suf;
          var _yc2 = bankYearCounts(_subjPapers);
          var _list = year ? _subjPapers.filter(function (it) { return paperYear(it.c) === year; }) : _subjPapers;
          if (!_subjPapers.length) {
            body = '<div class="empty-note">इस पेज पर इस परीक्षा के पेपर नहीं हैं — सारे पेपर होम पेज (index.html) पर मिलेंगे।</div>';
          } else if (!_list.length) {
            body = bankYearChipsHtml(_yc2.years, _yc2.counts, year) +
              '<div class="empty-note">इस साल के पेपर इस परीक्षा में नहीं हैं — साल बदलकर देखें।</div>';
          } else {
            var _nShow = _singleSubj ? _list.length : (year ? _list.length : ex.papers);
            var _groupedHtml = year
              ? '<h3 class="bank-year-head">' + year + ' · <span class="num">' + _list.length + '</span> पेपर · <span class="num">' + erFmt(bankYearQuestions(_list)) + '</span> सवाल</h3><div class="test-list">' + _list.map(bankPaperRow).join("") + '</div>'
              : (_yc2.years.length
                  ? _yc2.years.map(function (y) {
                      var _gy = _subjPapers.filter(function (it) { return paperYear(it.c) === y; });
                      return '<h3 class="bank-year-head">' + y + ' · <span class="num">' + _gy.length + '</span> पेपर · <span class="num">' + erFmt(bankYearQuestions(_gy)) + '</span> सवाल</h3><div class="test-list">' + _gy.map(bankPaperRow).join("") + '</div>';
                    }).join("")
                  : '<div class="test-list">' + _list.map(bankPaperRow).join("") + '</div>');
            body = (sec ? '<p class="section-sub">' + esc(subject) + ' — प्रति पेपर <span class="num">' + erFmt(sec[1]) + '</span> सवाल · <span class="num">' + erFmt(_nShow) + '</span> पेपर · कुल <span class="num">' + erFmt(sec[1] * _nShow) + '</span> सवाल। ' + (_singleSubj ? 'इस विषय के अपने अलग पेपर हैं — नीचे पेपर चुनो।' : 'हर पेपर में सारे विषय होते हैं — ' + (MIXED_EXAM_KEYS.indexOf(examKey) !== -1 ? 'सवाल मिले-जुले क्रम में हैं, ' : (examKey === "afcat" ? 'क्रम और गिनती पेपर के अनुसार बदल सकती है, ' : '')) + 'नीचे पेपर चुनो।') + '</p>' + secTestBtnHtml(examKey, subject, sec) : '') +
              bankYearChipsHtml(_yc2.years, _yc2.counts, year) + _groupedHtml;
          }
        }
        app.innerHTML =
          '<div class="view-in">' +
          '<div class="pyq-top-row"><button class="btn btn-ghost btn-sm" type="button" id="pyq-bank-back">← वापस</button>' +
          '<button class="btn btn-primary btn-sm" type="button" data-pyq-analysis>View Analysis</button></div>' +
          '<h2 class="section-title" style="margin-top:10px;">Question Bank — पिछले साल के पेपर</h2>' +
          '<p class="section-sub">Analysis में आँकड़े हैं; यहाँ सवालों तक पहुँचो — परीक्षा → विषय → पेपर चुनो। पेपर खोलने पर टेस्ट Google लॉगिन के बाद खुलेगा। सवाल-दर-सवाल टॉपिक गिनती बैंक में नहीं है।</p>' +
          crumb + body + '</div>';
        document.getElementById("pyq-bank-back").addEventListener("click", function () { renderHome(); });
        function _bankYearAttr(b) { var v = b.getAttribute("data-pyq-bank-year"); return v ? parseInt(v, 10) : null; }
        app.querySelectorAll("[data-pyq-bank-exam]").forEach(function (b) {
          b.addEventListener("click", function () { renderPyqBank(b.getAttribute("data-pyq-bank-exam"), undefined, undefined, _bankYearAttr(b)); });
        });
        app.querySelectorAll("[data-pyq-bank-subject]").forEach(function (b) {
          b.addEventListener("click", function () { renderPyqBank(examKey, b.getAttribute("data-pyq-bank-subject"), undefined, _bankYearAttr(b)); });
        });
        app.querySelectorAll("[data-sec-test]").forEach(function (b) {
          b.addEventListener("click", function () {
            var v = b.getAttribute("data-sec-test") || "";
            var p = v.split("|");
            if (p.length === 2) { if (erLoggedIn) enterFullScreenAuto(); startSectionTest(p[0], p[1]); }
          });
        });
        app.querySelectorAll("[data-pyq-bank-chapter]").forEach(function (b) {
          b.addEventListener("click", function () { renderPyqBank(examKey, subject, b.getAttribute("data-pyq-bank-chapter")); });
        });
        app.querySelectorAll("[data-pyq-bank-start]").forEach(function (b) {
          b.addEventListener("click", function () { renderInstructions(b.getAttribute("data-pyq-bank-start")); });
        });
        app.querySelectorAll("[data-pyq-bank-nav]").forEach(function (b) {
          b.addEventListener("click", function () {
            var v = b.getAttribute("data-pyq-bank-nav") || "";
            if (!v) { renderPyqBank(); return; }
            var parts = v.split("|");
            renderPyqBank(parts[0], parts[1] || undefined, undefined, parts[2] ? parseInt(parts[2], 10) : null);
          });
        });
        app.querySelectorAll("[data-pyq-year-chip]").forEach(function (b) {
          b.addEventListener("click", function () {
            var v = b.getAttribute("data-pyq-year-chip");
            renderPyqBank(examKey, subject, chapter, v ? parseInt(v, 10) : null);
          });
        });
        window.scrollTo(0, 0);
      }
      /* Speed split (13 Dec 2026): rough-sheet + agla-test
         code app.js se yahan aaya — sirf test/result par
         chahiye tha, pehle page par bekaar parse hota tha. */
      /* ================= ROUGH SHEET (12 Dec 2026) =================
         Rough box ab do hisso mein: likhen (purana textarea) aur
         banaen — ungli/mouse se drawing sheet, jaise asal exam hall
         ki rough sheet par aakriti/hisaab banta hai. Har sawaal ki
         alag sheet; stroke save hote hain, resume par wapas aate
         hain. Stroke roop: [rangIdx(-1=rabad), motai, x1,y1,...]
         nirdeshank 0-1000 (chaudai/unchai ke anupaat mein). */
      var ER_ROUGH_COLORS = ["#2563eb", "#ea580c", "#16a34a", "#dc2626"];
      function roughHas(s, i) {
        return !!((s.rough && s.rough[i]) ||
                  (s.roughDraw && s.roughDraw[i] && s.roughDraw[i].length));
      }
      function roughBoxHtml(s, i) {
        var tab = s.roughTab === "draw" ? "draw" : "text";
        var tool = s.roughTool === "eraser" ? "eraser" : "pen";
        var col = (typeof s.roughColor === "number" &&
                   s.roughColor >= 0 && s.roughColor < 4) ? s.roughColor : 0;
        var wid = [3, 6, 11].indexOf(s.roughWidth) >= 0 ? s.roughWidth : 6;
        var strokes = (s.roughDraw && s.roughDraw[i]) || [];
        var colorBtns = ER_ROUGH_COLORS.map(function (c, k) {
          return '<button class="rough-color' + (col === k ? ' is-on' : '') +
            '" type="button" data-rough-color="' + k +
            '" style="background:' + c + '" aria-label="रंग ' + (k + 1) +
            '" aria-pressed="' + (col === k) + '"></button>';
        }).join("");
        var widthBtns = [[3, "पतला"], [6, "बीच का"], [11, "मोटा"]].map(
          function (w) {
            return '<button class="rough-tool' + (wid === w[0] ? ' is-on' : '') +
              '" type="button" data-rough-width="' + w[0] +
              '" aria-pressed="' + (wid === w[0]) + '">' + w[1] + '</button>';
          }).join("");
        return '<div class="rough-box" id="rough-box">' +
          '<div class="rough-head"><span class="rough-title">✏️ Rough Work — सवाल ' +
            (i + 1) + '</span>' +
            '<span class="rough-tabs" role="tablist" aria-label="Rough Work का तरीका">' +
              '<button class="rough-tab' + (tab === "text" ? ' is-on' : '') +
                '" type="button" role="tab" data-rough-tab="text" aria-selected="' +
                (tab === "text") + '">✍️ लिखें</button>' +
              '<button class="rough-tab' + (tab === "draw" ? ' is-on' : '') +
                '" type="button" role="tab" data-rough-tab="draw" aria-selected="' +
                (tab === "draw") + '">🎨 बनाएँ' +
                (strokes.length ? ' ✓' : '') + '</button>' +
            '</span></div>' +
          '<div class="rough-pane" id="rough-pane-text"' +
            (tab === "text" ? '' : ' hidden') + '>' +
            '<label for="rough-text" class="rough-sr">Rough Work — सवाल ' + (i + 1) + '</label>' +
            '<textarea id="rough-text" maxlength="4000" placeholder="यहाँ Rough Work लिखें… जैसे: 25 × 4 = 100"></textarea>' +
            '<button class="rough-clear" id="rough-clear" type="button">Rough Work साफ़ करें</button>' +
          '</div>' +
          '<div class="rough-pane" id="rough-pane-draw"' +
            (tab === "draw" ? '' : ' hidden') + '>' +
            '<div class="rough-tools">' +
              '<button class="rough-tool' + (tool === "pen" ? ' is-on' : '') +
                '" type="button" data-rough-tool="pen" aria-pressed="' +
                (tool === "pen") + '">🖊️ कलम</button>' +
              '<button class="rough-tool' + (tool === "eraser" ? ' is-on' : '') +
                '" type="button" data-rough-tool="eraser" aria-pressed="' +
                (tool === "eraser") + '">🧽 रबड़</button>' +
              '<span class="rough-colors">' + colorBtns + '</span>' +
              widthBtns +
              '<button class="rough-tool" type="button" id="rough-undo">↩ पिछला मिटाएँ</button>' +
              '<button class="rough-tool" type="button" id="rough-draw-clear">चित्र साफ़ करें</button>' +
            '</div>' +
            '<canvas id="rough-canvas" width="1200" height="620" ' +
              'aria-label="रफ चित्र बनाने की जगह — उँगली या माउस से बनाएँ"></canvas>' +
            '<p class="rough-note">उँगली या माउस से बनाएँ — आकृति, हिसाब, कुछ भी। हर सवाल की sheet अलग रहती है और Test दोबारा खोलने पर भी मिलती है।</p>' +
          '</div></div>';
      }
      function roughRedraw(s) {
        var cv = document.getElementById("rough-canvas");
        if (!cv || !cv.getContext) return;
        var ctx = cv.getContext("2d");
        if (!ctx) return;
        ctx.clearRect(0, 0, cv.width, cv.height);
        var strokes = (s.roughDraw && s.roughDraw[s.current]) || [];
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        strokes.forEach(function (st) {
          if (!Array.isArray(st) || st.length < 4) return;
          ctx.globalCompositeOperation =
            st[0] === -1 ? "destination-out" : "source-over";
          ctx.strokeStyle = ER_ROUGH_COLORS[st[0]] || ER_ROUGH_COLORS[0];
          ctx.lineWidth = Math.max(1, (st[1] || 6) * cv.width / 1000);
          ctx.beginPath();
          ctx.moveTo(st[2] * cv.width / 1000, st[3] * cv.height / 1000);
          if (st.length === 4) {
            ctx.lineTo(st[2] * cv.width / 1000 + 0.1,
                       st[3] * cv.height / 1000 + 0.1);
          }
          for (var k = 4; k + 1 < st.length; k += 2) {
            ctx.lineTo(st[k] * cv.width / 1000,
                       st[k + 1] * cv.height / 1000);
          }
          ctx.stroke();
        });
        ctx.globalCompositeOperation = "source-over";
      }

      /* Solutions par mera rough kaam (12 Dec 2026): test ke dauraan
         likha/banaya rough kaam result ke saath save hota hai, hal ke
         neeche dikhta hai — apna hisaab hal se milane ke liye. */
      function roughDrawBind(s) {
        var box = document.getElementById("rough-box");
        if (!box) return;
        function markOn(sel, el) {
          box.querySelectorAll(sel).forEach(function (b) {
            var on = b === el;
            b.classList.toggle("is-on", on);
            b.setAttribute("aria-pressed", String(on));
          });
        }
        box.querySelectorAll("[data-rough-tab]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            s.roughTab = btn.getAttribute("data-rough-tab");
            box.querySelectorAll("[data-rough-tab]").forEach(function (b) {
              var on = b === btn;
              b.classList.toggle("is-on", on);
              b.setAttribute("aria-selected", String(on));
            });
            var pt = document.getElementById("rough-pane-text");
            var pd = document.getElementById("rough-pane-draw");
            if (pt) pt.hidden = s.roughTab !== "text";
            if (pd) pd.hidden = s.roughTab !== "draw";
            if (s.roughTab === "draw") roughRedraw(s);
            else {
              var rt = document.getElementById("rough-text");
              if (rt) rt.focus();
            }
          });
        });
        box.querySelectorAll("[data-rough-tool]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            s.roughTool = btn.getAttribute("data-rough-tool");
            markOn("[data-rough-tool]", btn);
          });
        });
        box.querySelectorAll("[data-rough-color]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            s.roughColor = parseInt(btn.getAttribute("data-rough-color"), 10) || 0;
            s.roughTool = "pen";
            markOn("[data-rough-color]", btn);
            box.querySelectorAll("[data-rough-tool]").forEach(function (b) {
              var on = b.getAttribute("data-rough-tool") === "pen";
              b.classList.toggle("is-on", on);
              b.setAttribute("aria-pressed", String(on));
            });
          });
        });
        box.querySelectorAll("[data-rough-width]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            s.roughWidth = parseInt(btn.getAttribute("data-rough-width"), 10) || 6;
            markOn("[data-rough-width]", btn);
          });
        });
        var undoBtn = document.getElementById("rough-undo");
        if (undoBtn) undoBtn.addEventListener("click", function () {
          var arr = s.roughDraw && s.roughDraw[s.current];
          if (arr && arr.length) {
            arr.pop();
            if (!arr.length) delete s.roughDraw[s.current];
            saveProgress(); roughRedraw(s);
          }
        });
        var dcBtn = document.getElementById("rough-draw-clear");
        if (dcBtn) dcBtn.addEventListener("click", function () {
          if (s.roughDraw) delete s.roughDraw[s.current];
          saveProgress(); roughRedraw(s);
        });
        var cv = document.getElementById("rough-canvas");
        if (!cv) return;
        if (s.roughTab === "draw") roughRedraw(s);
        var drawing = null;
        function posOf(ev) {
          var r = cv.getBoundingClientRect();
          if (!r.width || !r.height) return null;
          return [
            Math.max(0, Math.min(1000, Math.round(
              (ev.clientX - r.left) / r.width * 1000))),
            Math.max(0, Math.min(1000, Math.round(
              (ev.clientY - r.top) / r.height * 1000)))];
        }
        cv.addEventListener("pointerdown", function (ev) {
          var p = posOf(ev);
          if (!p) return;
          ev.preventDefault();
          try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
          s.roughDraw = s.roughDraw || {};
          var arr = s.roughDraw[s.current] || (s.roughDraw[s.current] = []);
          if (arr.length >= 150) arr.shift();
          var eraser = s.roughTool === "eraser";
          drawing = [eraser ? -1 :
                       (typeof s.roughColor === "number" ? s.roughColor : 0),
                     eraser ? 30 : (s.roughWidth || 6), p[0], p[1]];
          arr.push(drawing);
          roughRedraw(s);
        });
        cv.addEventListener("pointermove", function (ev) {
          if (!drawing) return;
          var p = posOf(ev);
          if (!p) return;
          var lx = drawing[drawing.length - 2],
              ly = drawing[drawing.length - 1];
          if (Math.abs(p[0] - lx) + Math.abs(p[1] - ly) < 4) return;
          if (drawing.length < 802) drawing.push(p[0], p[1]);
          roughRedraw(s);
        });
        function endDraw() {
          if (!drawing) return;
          drawing = null;
          saveProgress();
          var rb = document.getElementById("btn-rough");
          if (rb) rb.classList.add("is-on");
        }
        cv.addEventListener("pointerup", endDraw);
        cv.addEventListener("pointercancel", endDraw);
      }

      /* ================= AGLA TEST (12 Dec 2026) =================
         Result ke baad khaali "Test suchi" par nahi chhodna: asli
         catalog aur asli attempts se teen sujhav —
         1) usi exam + usi type ka agla bina-diya test (kram mein,
            aakhir par pahunche to shuru se bina-diya),
         2) sabse kamzor section ka abhyaas (section naam se milta
            chapter/sectional test, bina-diya),
         3) chhota tez practice (<=30 minute) usi exam/vishay ka.
         Jo test de chuke hain woh sujhav mein nahi aata (sirf tab
         jab series ke saare test ho gaye hon — tab sabse kam
         accuracy wala dohraane ko). Start button data-start se
         wahi Instructions kholta hai jo card se khulta hai. */
      function erNextTestPicks(r, t) {
        var en = window.erUiLangPref === "en";
        var doneIds = {}, bestAcc = {};
        (attempts || []).forEach(function (a) {
          if (!a || !a.testId) return;
          doneIds[a.testId] = true;
          var ac = (typeof a.accuracy === "number") ? a.accuracy
            : (a.max ? Math.round(a.score / a.max * 100) : null);
          if (ac != null && (bestAcc[a.testId] == null || ac > bestAcc[a.testId]))
            bestAcc[a.testId] = ac;
        });
        var cur = findCat(r.testId);
        var curKey = examKeyOf(r.testId);
        var curType = cur ? erTestType(cur).key : null;
        var sameExam = CATEGORIES.filter(function (c) {
          return examKeyOf(c.id) === curKey;
        });
        function orderOf(c) {
          var sk = paperSortKey(c) || {};
          return [sk.grp || 0, -(sk.year || 0), sk.date || 0, sk.shift || 0];
        }
        function cmpOrder(a, b) {
          var x = orderOf(a), y = orderOf(b);
          for (var i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] - y[i];
          return a.id < b.id ? -1 : 1;
        }
        var picks = [], used = {};
        used[r.testId] = true;
        function add(c, reason) {
          if (!c || used[c.id] || picks.length >= 3) return false;
          used[c.id] = true;
          picks.push({ c: c, reason: reason });
          return true;
        }
        /* 1) agla bina-diya, usi exam + type, kram mein current ke baad */
        var pool1 = sameExam.filter(function (c) {
          return !doneIds[c.id] && erTestType(c).key === curType;
        }).sort(cmpOrder);
        var next1 = null;
        if (cur && pool1.length) {
          for (var i = 0; i < pool1.length; i++)
            if (cmpOrder(pool1[i], cur) > 0) { next1 = pool1[i]; break; }
          if (!next1) next1 = pool1[0];
        }
        if (next1) add(next1, en ? "Next in this series" : "इसी series का अगला Test");
        /* 2) kamzor section ka abhyaas */
        var worst = null;
        try { worst = worstSectionOf(t, r); } catch (e) {}
        if (worst && worst.sec && worst.sec.name) {
          var wname = String(worst.sec.name).toLowerCase();
          var wcore = wname.replace(/\(.*?\)/g, "").trim();
          /* section naam test ke naam mein seedha nahi milta
             (CGL "रीज़निंग" vs chapter test "Reasoning/तर्कशक्ति")
             — paryay shabdon se milao */
          var SYN = [
            ["रीज़निंग", ["reasoning", "तर्कशक्ति", "बुद्धिमत्ता"]],
            ["तर्कशक्ति", ["reasoning", "रीज़निंग"]],
            ["मात्रात्मक", ["maths", "mathematics", "गणित", "quant"]],
            ["गणित", ["maths", "mathematics", "मात्रात्मक"]],
            ["अंग्रेज़ी", ["english"]],
            ["english", ["अंग्रेज़ी"]],
            ["सामान्य जागरूकता", ["general knowledge", "सामान्य ज्ञान", "gk"]],
            ["सामान्य ज्ञान", ["general knowledge", "सामान्य जागरूकता", "gk"]],
            ["सामान्य विज्ञान", ["science", "विज्ञान"]],
            ["विज्ञान", ["science"]],
            ["अंकगणित", ["maths", "mathematics", "गणित", "arithmetic"]],
            ["हिंदी", ["hindi"]],
            ["इतिहास", ["history"]],
            ["भूगोल", ["geography"]],
            ["राजव्यवस्था", ["polity", "संविधान"]],
            ["अर्थव्यवस्था", ["economy", "economics"]],
            ["कंप्यूटर", ["computer"]]
          ];
          var wkeys = [wcore, wname];
          SYN.forEach(function (pair) {
            if (wname.indexOf(pair[0]) !== -1)
              wkeys = wkeys.concat(pair[1]);
          });
          function secMatch(c) {
            if (doneIds[c.id] || used[c.id]) return false;
            var ty = erTestType(c).key;
            if (ty === "original" || ty === "memory") return false;
            var hay = ((c.name || "") + " " + (c.en || "")).toLowerCase();
            if (c.sections) hay += " " + c.sections.map(function (x) {
              return x.name || "";
            }).join(" ").toLowerCase();
            return wkeys.some(function (k) { return k && hay.indexOf(k) !== -1; });
          }
          var cand = CATEGORIES.filter(secMatch).sort(function (a, b) {
            var ea = examKeyOf(a.id) === curKey ? 0 : 1;
            var eb = examKeyOf(b.id) === curKey ? 0 : 1;
            if (ea !== eb) return ea - eb;
            return (a.questions.length || 0) - (b.questions.length || 0);
          });
          if (cand.length)
            add(cand[0], en
              ? "Practice your weakest section: " + worst.sec.name
              : "सबसे कमज़ोर section का अभ्यास: " + worst.sec.name);
        }
        /* 3) chhota tez practice — usi exam, phir koi bhi chhota */
        var shortPool = CATEGORIES.filter(function (c) {
          return !doneIds[c.id] && !used[c.id] &&
            (c.minutes || 10) <= 30 && c.questions.length <= 50;
        }).sort(function (a, b) {
          var ea = examKeyOf(a.id) === curKey ? 0 : 1;
          var eb = examKeyOf(b.id) === curKey ? 0 : 1;
          if (ea !== eb) return ea - eb;
          return cmpOrder(a, b);
        });
        if (shortPool.length)
          add(shortPool[0], en ? "Quick practice" : "छोटा तेज़ Practice");
        /* bache hue sthan: usi exam ke bina-diye test kram mein */
        sameExam.filter(function (c) { return !doneIds[c.id]; })
          .sort(cmpOrder).forEach(function (c) {
            add(c, en ? "Not attempted yet" : "अभी तक नहीं दिया");
          });
        /* series poori ho gayi: sabse kam accuracy wala dohraao */
        if (!picks.length && sameExam.length) {
          var retry = sameExam.filter(function (c) {
            return c.id !== r.testId && bestAcc[c.id] != null;
          }).sort(function (a, b) { return bestAcc[a.id] - bestAcc[b.id]; })[0];
          if (retry) add(retry, en
            ? "Series complete — revise your lowest score (" + bestAcc[retry.id] + "%)"
            : "Series पूरी — सबसे कम score वाला दोहराएँ (" + bestAcc[retry.id] + "%)");
        }
        var doneInExam = sameExam.filter(function (c) {
          return doneIds[c.id];
        }).length;
        return { picks: picks, doneInExam: doneInExam,
                 totalInExam: sameExam.length };
      }
      function erNextTestHtml(r, t) {
        var en = window.erUiLangPref === "en";
        var info;
        try { info = erNextTestPicks(r, t); } catch (e) { return ""; }
        if (!info.picks.length) return "";
        var cards = info.picks.map(function (p) {
          var c = p.c;
          var marks = Math.round(effQuestions(c) * (c.marksEach || 1) * 100) / 100;
          var note = erMarksNote(c);
          return '<article class="er-next-card">' +
            '<span class="er-next-reason">' + esc(p.reason) + '</span>' +
            '<h3>' + esc(c.name) + '</h3>' +
            '<p class="er-next-meta"><span class="tag-type">' + erTestType(c).label + '</span>' +
            '<span class="tag-free">FREE</span>' +
            '<span><b class="num">' + c.questions.length + '</b> ' +
              (en ? "Questions" : "सवाल") + '</span>' +
            '<span><b class="num">' + (c.minutes || 10) + '</b> ' +
              (en ? "Mins" : "मिनट") + '</span>' +
            '<span><b class="num">' + marks + '</b> ' +
              (en ? "Marks" : "अंक") + '</span>' +
            (note ? '<span class="marks-note">(' + esc(note) + ')</span>' : '') +
            '<span>' + (c.enOnly ? "English only"
              : (c.hiOnly ? (en ? "Hindi only" : "केवल हिंदी")
                          : "Hindi + English")) + '</span></p>' +
            '<button class="btn btn-primary er-next-start" type="button" data-start="' +
              esc(c.id).replace(/"/g, "&quot;") + '">' +
              (en ? "Start Now" : "अभी शुरू करें") + ' <span aria-hidden="true">→</span></button>' +
            '</article>';
        }).join("");
        return '<section class="tb-card er-next" aria-label="' +
          (en ? "Your next test" : "आपका अगला Test") + '">' +
          '<div class="er-next-head"><h2>' +
            (en ? "Your Next Test" : "आपका अगला Test") + '</h2>' +
            (info.totalInExam > 1
              ? '<span class="er-next-prog"><b class="num">' + info.doneInExam +
                '</b> / <b class="num">' + info.totalInExam + '</b> ' +
                (en ? "tests done in this series" : "Test इस series में हो गए") +
                '</span>'
              : '') +
          '</div>' +
          '<div class="er-next-grid">' + cards + '</div></section>';
      }

      window.__ER_TEST_IMPL = {
        renderInstructions: renderInstructionsImpl,
        freshStart: freshStartImpl,
        renderQuestion: renderQuestionImpl,
        renderResult: renderResultImpl,
        renderPyqBank: renderPyqBankImpl
      };
})();
