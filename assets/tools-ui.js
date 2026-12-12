/* ExamRankers tools code (12 Dec 2026 speed split 2).
   मेरी प्रगति (dashboard), अध्ययन योजना (plan), सवाल खोज
   (qsearch) aur प्रश्न-पत्र प्रिंट — pehle ye sab assets/app.js
   mein tha aur har page par load hota tha. Ab pehli baar inmein
   se koi page khulne par hi load hota hai (erLoadTools).
   Naya sudhaar yahin karo; planLoad/planSave app.js mein bhi
   hain (diag ke liye), dono jagah ek jaisa rakho. */

      /* मेरी प्रगति (11 Dec 2026): सारे अपने attempts जोड़कर
         Accuracy, score trend, कमज़ोर/मज़बूत क्षेत्र और अगला कदम।
         सिर्फ़ अपना डेटा — दूसरों का कोई आँकड़ा नहीं। */
      var ER_DASHBOARD = 1;
      var erDashRange = 0; /* 0 = सभी समय, 30 / 7 = दिन */
      function dashAttempts() {
        var list = (attempts || []).slice();
        if (erDashRange > 0) {
          var from = Date.now() - erDashRange * 86400000;
          list = list.filter(function (r) { return r.attemptedAt >= from; });
        }
        return list;
      }
      function dashGroupOf(r) {
        var cat = findCat(r.testId);
        if (cat) {
          var subj = customSubjectOf(cat);
          if (subj) {
            var ch = customChapterOf(cat);
            return { key: "s||" + subj + "||" + ch,
              label: subj + " — " + ch, drill: "subject||" + subj + "||" + ch };
          }
          var ek = examKeyOf(cat.id), title = ek;
          customExamList().forEach(function (e) {
            if (e.key === ek) title = e.title;
          });
          return { key: "e||" + ek, label: title, drill: "exam||" + ek };
        }
        return { key: "n||" + r.name, label: r.name, drill: "" };
      }
      function dashStats(list) {
        var st = { tests: list.length, correct: 0, wrong: 0, skipped: 0,
          time: 0, scorePctSum: 0, scoreN: 0, best: null, groups: {},
          modes: {} };
        list.forEach(function (r) {
          st.correct += r.correct || 0;
          st.wrong += r.wrong || 0;
          st.skipped += r.skipped || 0;
          st.time += r.timeUsed || 0;
          if (r.max > 0) {
            var pct = Math.round(r.score / r.max * 100);
            st.scorePctSum += pct; st.scoreN++;
            if (!st.best || pct > st.best.pct) st.best = { pct: pct, name: r.name };
          }
          var g = dashGroupOf(r);
          if (!st.groups[g.key]) st.groups[g.key] = { label: g.label,
            drill: g.drill, correct: 0, wrong: 0, tests: 0 };
          st.groups[g.key].correct += r.correct || 0;
          st.groups[g.key].wrong += r.wrong || 0;
          st.groups[g.key].tests++;
          var mk = r.mode || "exam";
          if (!st.modes[mk]) st.modes[mk] = { tests: 0, correct: 0, wrong: 0 };
          st.modes[mk].tests++;
          st.modes[mk].correct += r.correct || 0;
          st.modes[mk].wrong += r.wrong || 0;
        });
        st.done = st.correct + st.wrong;
        st.acc = st.done ? Math.round(st.correct * 100 / st.done) : 0;
        st.avgPct = st.scoreN ? Math.round(st.scorePctSum / st.scoreN) : 0;
        st.groupList = Object.keys(st.groups).map(function (k) {
          var g = st.groups[k];
          g.done = g.correct + g.wrong;
          g.acc = g.done ? Math.round(g.correct * 100 / g.done) : 0;
          return g;
        }).filter(function (g) { return g.done >= 5; });
        st.weak = st.groupList.slice().sort(function (a, b) {
          return a.acc - b.acc || b.wrong - a.wrong;
        }).slice(0, 8);
        st.strong = st.groupList.slice().sort(function (a, b) {
          return b.acc - a.acc || b.done - a.done;
        }).slice(0, 3);
        return st;
      }
      function dashBar(pct, color) {
        return '<div style="height:10px;border-radius:99px;background:var(--line);' +
          'overflow:hidden;margin:6px 0" role="progressbar" aria-valuenow="' + pct +
          '" aria-valuemin="0" aria-valuemax="100" aria-label="Accuracy ' + pct + '%">' +
          '<div style="height:100%;width:' + Math.max(0, Math.min(100, pct)) +
          '%;background:' + color + ';border-radius:99px"></div></div>';
      }
      function dashKpi(label, value) {
        return '<div style="flex:1 1 130px;border:1px solid var(--line);' +
          'border-radius:12px;padding:12px"><div style="color:var(--muted);' +
          'font-size:13px">' + label + '</div><div style="font-size:22px;' +
          'font-weight:800">' + value + '</div></div>';
      }
      function dashGroupRow(g, weak) {
        var color = g.acc >= 70 ? "#15803d" : (g.acc >= 45 ? "#b45309" : "#b91c1c");
        return '<div class="er-dash-row" style="padding:12px 0;' +
          'border-bottom:1px solid var(--line)">' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;' +
          'justify-content:space-between"><div style="flex:1 1 220px;min-width:0">' +
          '<b>' + esc(g.label) + '</b><br><span class="num">' + g.tests +
          '</span> टेस्ट · सही <span class="num">' + g.correct +
          '</span> · गलत <span class="num">' + g.wrong +
          '</span> · Accuracy <b class="num">' + g.acc + '%</b></div>' +
          (weak && g.drill
            ? '<button type="button" class="btn btn-primary" data-dash-drill="' +
              esc(g.drill).replace(/"/g, "&quot;") + '">अभ्यास टेस्ट बनाओ</button>'
            : '') + '</div>' + dashBar(g.acc, color) + '</div>';
      }
      function renderDashboard() {
        erSaveView({ v: "dashboard" });
        if (!erRequireLogin(function () { renderDashboard(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        setTabs("results");
        var list = dashAttempts();
        var st = dashStats(list);
        var chips = [[0, "सभी समय"], [30, "30 दिन"], [7, "7 दिन"]].map(function (c) {
          return '<button type="button" class="er-cat-pill' +
            (erDashRange === c[0] ? " active" : "") + '" data-dash-range="' + c[0] +
            '" aria-pressed="' + (erDashRange === c[0] ? "true" : "false") + '">' +
            c[1] + '</button>';
        }).join("");
        var body;
        if (!list.length) {
          body = '<section class="tb-card" aria-label="मेरी प्रगति">' +
            '<h2>मेरी प्रगति</h2>' +
            '<p>इस समय में कोई टेस्ट नहीं दिया गया है। टेस्ट देने के बाद ' +
            'यहाँ Accuracy, कमज़ोर क्षेत्र और अगला कदम दिखेगा।</p>' +
            '<p><button class="btn btn-primary" type="button" data-dash-home>' +
            'टेस्ट सूची देखें</button></p></section>';
        } else {
          var trend = list.slice(0, 10).reverse();
          var maxPct = 1;
          trend.forEach(function (r) {
            if (r.max > 0) maxPct = Math.max(maxPct, Math.round(r.score / r.max * 100));
          });
          var trendHtml = '<div style="display:flex;align-items:end;gap:6px;' +
            'margin-top:10px">' + trend.map(function (r) {
              var pct = r.max > 0 ? Math.round(r.score / r.max * 100) : 0;
              var h = pct > 0 ? Math.max(8, Math.round(pct * 72 / maxPct)) : 3;
              var d = new Date(r.attemptedAt);
              var dl = d.getDate() + "/" + (d.getMonth() + 1);
              return '<div style="flex:1;text-align:center;min-width:0">' +
                '<div class="num" style="font-size:12px;font-weight:700">' + pct + '%</div>' +
                '<div role="img" aria-label="' + esc(r.name).replace(/"/g, "&quot;") +
                ': ' + pct + '%" style="height:' + h + 'px;margin:4px auto;width:70%;' +
                'max-width:36px;border-radius:5px 5px 0 0;background:var(--accent,#0e7490)"></div>' +
                '<div class="num" style="font-size:12px;color:var(--muted)">' + dl + '</div></div>';
            }).join("") + '</div>';
          var modeNames = { exam: "Exam mode", practice: "Practice mode", hall: "Exam Hall mode" };
          var modeHtml = Object.keys(st.modes).map(function (mk) {
            var m = st.modes[mk], md = m.correct + m.wrong;
            return '<p style="margin:6px 0"><b>' + (modeNames[mk] || mk) +
              '</b> · <span class="num">' + m.tests + '</span> टेस्ट · Accuracy ' +
              '<b class="num">' + (md ? Math.round(m.correct * 100 / md) : 0) + '%</b></p>';
          }).join("");
          var nextHtml = "";
          if (st.weak.length && st.weak[0].acc < 70) {
            var w0 = st.weak[0];
            nextHtml = '<section class="tb-card" aria-label="अगला कदम" ' +
              'style="margin-bottom:16px"><h2>अगला कदम</h2>' +
              '<p>सबसे कमज़ोर क्षेत्र <b>' + esc(w0.label) + '</b> है — Accuracy ' +
              '<b class="num">' + w0.acc + '%</b>। पहले इसी का अभ्यास करो।</p>' +
              (w0.drill ? '<p><button class="btn btn-primary" type="button" ' +
                'data-dash-drill="' + esc(w0.drill).replace(/"/g, "&quot;") +
                '">इसी क्षेत्र का टेस्ट बनाओ</button></p>' : '') + '</section>';
          }
          body = nextHtml +
            '<section class="tb-card" aria-label="मेरी प्रगति" style="margin-bottom:16px">' +
            '<h2>मेरी प्रगति</h2>' +
            '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px">' +
            dashKpi("टेस्ट दिए", '<span class="num">' + st.tests + '</span>') +
            dashKpi("सवाल किए", '<span class="num">' + st.done + '</span>') +
            dashKpi("Accuracy", '<span class="num">' + st.acc + '%</span>') +
            dashKpi("औसत स्कोर", '<span class="num">' + st.avgPct + '%</span>') +
            dashKpi("सबसे अच्छा स्कोर", st.best
              ? '<span class="num">' + st.best.pct + '%</span>' : "—") +
            dashKpi("छूटे सवाल", '<span class="num">' + st.skipped + '</span>') +
            dashKpi("कुल समय", '<span class="num">' + fmtClock(st.time) + '</span>') +
            dashKpi("औसत समय / सवाल", st.done
              ? '<span class="num">' + Math.round(st.time / st.done) + '</span> सेकंड' : "—") +
            '</div>' +
            (st.best ? '<p style="margin-top:10px">सबसे अच्छा टेस्ट: <b>' +
              esc(st.best.name) + '</b></p>' : '') +
            '<h3 style="margin-top:18px">पिछले टेस्टों का स्कोर</h3>' + trendHtml +
            '<h3 style="margin-top:18px">Mode के हिसाब से</h3>' + modeHtml +
            '</section>' +
            '<section class="tb-card" aria-label="कमज़ोर क्षेत्र" style="margin-bottom:16px">' +
            '<h2>कमज़ोर क्षेत्र</h2>' +
            (st.weak.length
              ? st.weak.map(function (g) { return dashGroupRow(g, true); }).join("")
              : '<p>अभी इतना डेटा नहीं है — कुछ टेस्ट और दो।</p>') + '</section>' +
            '<section class="tb-card" aria-label="मज़बूत क्षेत्र">' +
            '<h2>मज़बूत क्षेत्र</h2>' +
            (st.strong.length
              ? st.strong.map(function (g) { return dashGroupRow(g, false); }).join("")
              : '<p>अभी इतना डेटा नहीं है — कुछ टेस्ट और दो।</p>') + '</section>';
        }
        app.innerHTML =
          '<div class="wrap" style="max-width:760px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-dash-back>← वापस जाएँ</button></p>' +
          '<div class="er-cat-pills" role="group" aria-label="समय चुनो" ' +
          'style="margin:10px 0 16px">' + chips + '</div>' + body + '</div>';
        window.scrollTo(0, 0);
      }
      function dashDrill(spec) {
        var parts = String(spec || "").split("||");
        var cfg = customCfgLoad();
        if (parts[0] === "subject" && parts[1]) {
          cfg.src = "subject"; cfg.subject = parts[1]; cfg.chapter = parts[2] || "";
        } else if (parts[0] === "exam" && parts[1]) {
          cfg.src = "exam"; cfg.exam = parts[1];
        } else return;
        erCustomError = "";
        customCfgSave();
        renderCustomBuilder();
      }
      /* अध्ययन योजना (11 Dec 2026): परीक्षा + दिन + रोज़ का समय
         चुनो, असली टेस्टों से दिन-वार योजना बनती है। सिर्फ़ अपना
         डेटा — दूसरों का कोई आँकड़ा नहीं। */
      var ER_PLAN = 1;
      var erPlanDraft = { exam: "", days: 15, per: 60 };
      function planLoad() {
        try {
          var p = JSON.parse(localStorage.getItem("erPlan") || "null");
          return (p && p.exam && Array.isArray(p.plan)) ? p : null;
        } catch (e) { return null; }
      }
      function planSave(p) {
        try {
          if (p) localStorage.setItem("erPlan", JSON.stringify(p));
          else localStorage.removeItem("erPlan");
        } catch (e) {}
      }
      function planDateStr(d) {
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") +
          "-" + String(d.getDate()).padStart(2, "0");
      }
      function planDayDate(start, i) {
        var p = String(start).split("-");
        var d = new Date(+p[0], +p[1] - 1, +p[2]);
        d.setDate(d.getDate() + i);
        return d;
      }
      function planTodayIdx(p) {
        var start = planDayDate(p.start, 0); start.setHours(0, 0, 0, 0);
        var today = new Date(); today.setHours(0, 0, 0, 0);
        var i = Math.round((today - start) / 86400000);
        return Math.max(0, Math.min(p.plan.length - 1, i));
      }
      function planBuild(exam, days, per) {
        var doneIds = {};
        (attempts || []).forEach(function (r) { doneIds[r.testId] = 1; });
        var pool = CATEGORIES.filter(function (c) {
          return examKeyOf(c.id) === exam;
        }).sort(function (a, b) {
          var da = doneIds[a.id] ? 1 : 0, db = doneIds[b.id] ? 1 : 0;
          if (da !== db) return da - db;
          return String(a.name).localeCompare(String(b.name), "hi");
        });
        var plan = [], idx = 0;
        for (var d = 0; d < days; d++) {
          if (days >= 7 && (d + 1) % 7 === 0) { plan.push([]); continue; }
          var day = [], used = 0;
          while (idx < pool.length && day.length < 4) {
            var c = pool[idx];
            var mins = c.minutes || 30;
            if (day.length && used + mins > per) break;
            day.push(c.id); used += mins; idx++;
            if (used >= per) break;
          }
          plan.push(day);
        }
        var title = exam;
        customExamList().forEach(function (e) {
          if (e.key === exam) title = e.title;
        });
        return { exam: exam, title: title, days: days, per: per,
          start: planDateStr(new Date()), plan: plan, done: {} };
      }
      function planIsDone(p, id) {
        if (p.done && p.done[id]) return true;
        return (attempts || []).some(function (r) { return r.testId === id; });
      }
      function planTestRow(p, id) {
        var c = findCat(id);
        if (!c) return "";
        var done = planIsDone(p, id);
        var q = c.__eff != null ? c.__eff : c.questions.length;
        return '<div class="er-plan-row" style="display:flex;flex-wrap:wrap;' +
          'gap:8px;align-items:center;justify-content:space-between;' +
          'padding:10px 0;border-bottom:1px solid var(--line)">' +
          '<div style="flex:1 1 220px;min-width:0">' +
          (done ? "✓ " : "") + "<b>" + esc(c.name) + "</b><br>" +
          '<span class="num">' + q + "</span> सवाल · " +
          '<span class="num">' + (c.minutes || 30) + "</span> मिनट" +
          (done ? " · हो गया" : "") + "</div>" +
          '<span style="display:flex;gap:6px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-primary" data-plan-start="' +
          esc(id).replace(/"/g, "&quot;") + '">शुरू करो</button>' +
          '<button type="button" class="btn btn-ghost" data-plan-done="' +
          esc(id).replace(/"/g, "&quot;") + '" aria-pressed="' +
          (done ? "true" : "false") + '">' +
          (done ? "हो गया ✓" : "हो गया") + "</button></span></div>";
      }
      function planDayHtml(p, i, todayIdx) {
        var d = planDayDate(p.start, i);
        var label = "दिन " + (i + 1) + " · " + d.getDate() + "/" +
          (d.getMonth() + 1) + (i === todayIdx ? " · आज" : "");
        var ids = p.plan[i] || [];
        var inner;
        if (p.days >= 7 && (i + 1) % 7 === 0) {
          inner = "<p>दोहराव का दिन — नया टेस्ट नहीं। कमज़ोर क्षेत्र देखकर " +
            "उन्हीं का अभ्यास करो।</p>" +
            '<p><button type="button" class="btn btn-primary" data-dash-open>' +
            "मेरी प्रगति देखो</button></p>";
        } else if (!ids.length) {
          inner = "<p>इस दिन के लिए टेस्ट नहीं बचा — हल्का दिन, पुराने " +
            "टेस्ट दोहरा लो।</p>";
        } else {
          inner = ids.map(function (id) { return planTestRow(p, id); }).join("");
        }
        return '<section class="tb-card er-plan-day" aria-label="' + label +
          '" style="margin-bottom:12px' +
          (i === todayIdx ? ";outline:2px solid var(--accent,#0e7490)" : "") +
          '"><h3 style="margin:0 0 6px">' + label + "</h3>" + inner + "</section>";
      }
      function renderPlan() {
        erSaveView({ v: "plan" });
        if (!erRequireLogin(function () { renderPlan(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        setTabs("results");
        var p = planLoad();
        var body;
        if (!p) {
          var exams = customExamList();
          if (!erPlanDraft.exam && exams.length) erPlanDraft.exam = exams[0].key;
          var opts = exams.map(function (e) {
            return '<option value="' + esc(e.key).replace(/"/g, "&quot;") + '"' +
              (e.key === erPlanDraft.exam ? " selected" : "") + ">" +
              esc(e.title) + " (" + e.tests + " टेस्ट)</option>";
          }).join("");
          function chips(group, vals, cur, suffix) {
            return vals.map(function (v) {
              return '<button type="button" class="er-cat-pill' +
                (cur === v ? " active" : "") + '" data-plan-chip="' + group +
                ":" + v + '" aria-pressed="' + (cur === v ? "true" : "false") +
                '">' + v + suffix + "</button>";
            }).join("");
          }
          body = '<section class="tb-card" aria-label="अध्ययन योजना बनाओ">' +
            "<h2>अध्ययन योजना बनाओ</h2>" +
            "<p>परीक्षा, दिन और रोज़ का समय चुनो — रोज़ का काम तय हो जाएगा। " +
            "बिना दिए टेस्ट पहले आएँगे, हर सातवाँ दिन दोहराव का होगा।</p>" +
            '<label style="display:block;margin:14px 0 6px;font-weight:700" ' +
            'for="er-plan-exam">परीक्षा</label>' +
            '<select id="er-plan-exam" style="width:100%;padding:10px;' +
            'border-radius:10px;border:1px solid var(--line);' +
            'background:var(--card,#fff);color:inherit">' + opts + "</select>" +
            '<p style="margin:16px 0 6px;font-weight:700">कितने दिन</p>' +
            '<div class="er-cat-pills" role="group" aria-label="कितने दिन">' +
            chips("days", [7, 15, 30], erPlanDraft.days, " दिन") + "</div>" +
            '<p style="margin:16px 0 6px;font-weight:700">रोज़ कितना समय</p>' +
            '<div class="er-cat-pills" role="group" aria-label="रोज़ कितना समय">' +
            chips("per", [30, 60, 120], erPlanDraft.per, " मिनट") + "</div>" +
            '<p style="margin-top:18px"><button type="button" ' +
            'class="btn btn-primary" data-plan-create>योजना बनाओ</button></p>' +
            "</section>";
        } else {
          var todayIdx = planTodayIdx(p);
          var total = 0, doneN = 0;
          p.plan.forEach(function (ids) {
            ids.forEach(function (id) {
              total++; if (planIsDone(p, id)) doneN++;
            });
          });
          var pct = total ? Math.round(doneN * 100 / total) : 0;
          var order = [todayIdx];
          for (var i = 0; i < p.plan.length; i++) {
            if (i !== todayIdx) order.push(i);
          }
          body = '<section class="tb-card" aria-label="मेरी अध्ययन योजना" ' +
            'style="margin-bottom:16px"><h2>मेरी अध्ययन योजना</h2>' +
            "<p><b>" + esc(p.title) + "</b> · " + p.days + " दिन · रोज़ " +
            p.per + " मिनट · आज दिन " + (todayIdx + 1) + "</p>" +
            '<div style="height:10px;border-radius:99px;background:var(--line);' +
            'overflow:hidden;margin:8px 0" role="progressbar" aria-valuenow="' +
            pct + '" aria-valuemin="0" aria-valuemax="100" ' +
            'aria-label="योजना की प्रगति ' + pct + '%">' +
            '<div style="height:100%;width:' + pct +
            '%;background:var(--accent,#0e7490);border-radius:99px"></div></div>' +
            "<p>" + doneN + " / " + total + " टेस्ट हो गए (" + pct + "%)</p>" +
            '<p><button type="button" class="btn btn-ghost" data-plan-clear>' +
            "योजना बदलो</button></p></section>" +
            order.map(function (i) {
              return planDayHtml(p, i, todayIdx);
            }).join("");
        }
        app.innerHTML =
          '<div class="wrap" style="max-width:760px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-plan-back>' +
          "← वापस जाएँ</button></p>" + body + "</div>";
        window.scrollTo(0, 0);
      }
      /* सवाल खोज (11 Dec 2026): परीक्षा चुनो, शब्द लिखो — उस परीक्षा
         के सभी टेस्टों के सवालों में खोज। सूची assets/qs/<exam>.js से
         सिर्फ़ चुनी परीक्षा की आती है, पेज हल्का रहता है। */
      var ER_QSEARCH = 1;
      var erQsState = { exam: "cgl", q: "", sec: "", yr: "", sort: "", typ: "", mine: "", where: "", loading: {}, failed: {}, declined: {}, okData: {}, dl: {}, shown: 50, seq: 0 };
      function qsIndex(exam) { return window["__ER_QS_" + exam] || null; }
      /* खोज डेटा-समझदार (12 Dec 2026): सवाल सूची कई MB की है —
         आकार पहले दिखे, कम डेटा मोड में पुष्टि के बाद ही खुले,
         डाउनलोड की प्रगति और रद्द करने का बटन रहे। */
      var ER_QSDATA = 1;
      var QS_SIZES = {"rlypractice":145725,"afcat":1035719,"agniveer":82258,"alp":1821565,"bookshin":8328162,"bpsc":1453521,"cds":729746,"cgl":1536355,"chsl":1273298,"gd":1034491,"groupd":188484,"ibps":96118,"ibpspo":778922,"je":904544,"lekhpal":1621184,"mppsc":656875,"mts":1244358,"nda":577033,"ntpc":6014699,"pcsgs":19216678,"reasoning":3474158,"rpfsi":1060787,"secctl":927076,"technician":1387270,"upsi":4591014,"ycteng":12529961,"ycthin":7308422,"railsubj":5809830};
      function qsSize(key) { return QS_SIZES[key] || 0; }
      /* खोज सूची हिस्सों में (12 Dec 2026): बड़ी सूची छोटे हिस्सों
         में खुलती है — पहला हिस्सा आते ही result दिखने लगता है,
         बाकी हिस्से पीछे खुलते रहते हैं। रद्द करने पर खुले हिस्से
         बचे रहते हैं और दोबारा खोलने पर वहीं से आगे बढ़ता है। */
      var ER_QSPART = 1;
      var QS_PARTS = {"alp":3,"bookshin":10,"ntpc":8,"pcsgs":23,"reasoning":5,"upsi":6,"ycteng":15,"ycthin":9,"railsubj":7};
      function qsParts(key) { return QS_PARTS[key] || 1; }
      function qsComplete(key) {
        var idx = qsIndex(key);
        return !!idx && (!idx.parts || (idx.got || 1) >= idx.parts);
      }
      function qsPartUrl(key, p) {
        return qsParts(key) > 1
          ? "assets/qs/" + key + "-p" + p + ".js"
          : "assets/qs/" + key + ".js";
      }
      function qsRemainBytes(key) {
        if (qsComplete(key)) return 0;
        var idx = qsIndex(key), total = qsParts(key);
        var got = idx ? Math.min(idx.got || 1, total) : 0;
        return Math.round(qsSize(key) * (total - got) / total);
      }
      function qsFmtSize(b) {
        if (!b) return "";
        if (b >= 1048576)
          return (Math.round(b / 104857.6) / 10) + " MB";
        return Math.max(1, Math.round(b / 1024)) + " KB";
      }
      function qsLowData() {
        try {
          return !!(window.erLowDataOn && window.erLowDataOn());
        } catch (e) { return false; }
      }
      function qsEtaText(bytes) {
        try {
          var c = navigator.connection;
          if (c && c.downlink) {
            var sec = bytes * 8 / (c.downlink * 1e6);
            if (sec >= 90)
              return "लगभग " + Math.ceil(sec / 60) +
                " मिनट लग सकते हैं।";
            if (sec >= 8)
              return "लगभग " + Math.ceil(sec) +
                " सेकंड लग सकते हैं।";
          }
        } catch (e) {}
        return "";
      }
      function qsDataGate(key) {
        var bytes = qsSize(key);
        if (!bytes || bytes < 262144) return true;
        if (erQsState.okData[key] || erQsState.okData.__all)
          return true;
        if (!qsLowData()) return true;
        var msg = "कम डेटा मोड चालू है।\n\n\"" + qsExamTitle(key) +
          "\" की सवाल सूची लगभग " + qsFmtSize(bytes) + " की है। " +
          qsEtaText(bytes) + "\n\nफिर भी खोलें?";
        if (window.confirm(msg)) {
          erQsState.okData[key] = 1;
          delete erQsState.declined[key];
          return true;
        }
        erQsState.declined[key] = 1;
        return false;
      }
      function qsDlBar(pct) {
        return '<span style="display:inline-block;vertical-align:middle;' +
          'width:150px;max-width:45%;height:10px;border:1px solid ' +
          'var(--line,#ccc);border-radius:6px;overflow:hidden">' +
          '<span style="display:block;height:100%;width:' + pct +
          '%;background:#0c7a43"></span></span>';
      }
      function qsDlHtml() {
        var all = erQsState.exam === "__all";
        var exams = customExamList().filter(function (e) {
          return all || e.key === erQsState.exam;
        });
        var loaded = exams.filter(function (e) {
          return qsComplete(e.key);
        });
        var remain = exams.reduce(function (a, e) {
          return a + qsRemainBytes(e.key);
        }, 0);
        var active = Object.keys(erQsState.dl).filter(function (k) {
          return all || k === erQsState.exam;
        });
        if (active.length) {
          var k = active[0], d = erQsState.dl[k];
          return '<p style="margin:6px 0">सवाल सूची खुल रही है — ' +
            esc(qsExamTitle(k)) +
            (d.parts > 1
              ? ' · हिस्सा <b class="num">' + d.part + "/" +
                d.parts + "</b>"
              : "") +
            " · " + qsDlBar(d.pct || 0) +
            ' <b class="num">' + (d.pct || 0) + "%</b>" +
            (qsSize(k)
              ? ' <span class="num">(' + qsFmtSize(d.got || 0) +
                " / " + qsFmtSize(qsSize(k)) + ")</span>"
              : "") +
            ' <button type="button" class="btn btn-ghost" ' +
            'data-qs-cancel="' + esc(k) + '">रद्द करो</button></p>';
        }
        var declinedKey = all
          ? (erQsState.declined.__all ? "__all" : "")
          : (erQsState.declined[erQsState.exam]
              ? erQsState.exam : "");
        if (declinedKey && remain) {
          return '<p style="margin:6px 0"><b>सवाल सूची नहीं खोली ' +
            "गई</b> — लगभग " + qsFmtSize(remain) +
            " डेटा लगेगा। " + qsEtaText(remain) +
            ' <button type="button" class="btn btn-primary" ' +
            'data-qs-force="' + esc(declinedKey) +
            '">फिर भी खोलो</button></p>';
        }
        if (!remain && exams.length) {
          return '<p style="margin:6px 0">✓ सवाल सूची तैयार है — ' +
            "दोबारा डेटा नहीं लगेगा।</p>";
        }
        if (remain) {
          return '<p style="margin:6px 0">' +
            (all
              ? "<b class=\"num\">" + loaded.length + "/" +
                exams.length + "</b> परीक्षा की सूची तैयार है। " +
                "बाकी सूची लगभग " + qsFmtSize(remain) + " की है।"
              : "इस परीक्षा की सवाल सूची लगभग " +
                qsFmtSize(remain) + " की है।") +
            (qsLowData()
              ? " कम डेटा मोड चालू है — खोलने से पहले पूछा जाएगा।"
              : "") + "</p>";
        }
        return "";
      }
      function qsDlPaint() {
        var el = document.getElementById("er-qs-dl");
        if (el) el.innerHTML = qsDlHtml();
      }
      function qsForceLoad(key) {
        if (key === "__all") {
          erQsState.okData.__all = 1;
          delete erQsState.declined.__all;
          qsDlPaint(); qsPaintResults();
          if (erQsState.q.trim().length >= 2) qsLoadAll();
          else qsLoadAll();
          return;
        }
        erQsState.okData[key] = 1;
        delete erQsState.declined[key];
        delete erQsState.failed[key];
        qsDlPaint(); qsPaintResults();
        qsLoad(key, function () { qsDlPaint(); qsPaintResults(); },
          function () { qsPaintResults(); });
      }
      function qsCancelLoad(key) {
        var d = erQsState.dl[key];
        erQsState.declined[key] = 1;
        if (erQsState.exam === "__all") {
          erQsState.seq++;
          erQsState.declined.__all = 1;
        }
        if (d && d.xhr) {
          try { d.xhr.abort(); } catch (e) {}
        }
        qsDlPaint(); qsPaintResults();
      }

      function qsLoad(exam, cb, onPart) {
        if (qsComplete(exam)) { cb(true); return; }
        if (erQsState.loading[exam]) {
          erQsState.loading[exam].push({ cb: cb, onPart: onPart });
          return;
        }
        if (erQsState.exam !== "__all" && !qsDataGate(exam)) {
          qsDlPaint(); cb(false); return;
        }
        erQsState.loading[exam] = [{ cb: cb, onPart: onPart }];
        var finished = false;
        var totalParts = qsParts(exam);
        function done(ok) {
          if (finished) return;
          finished = true;
          var q = erQsState.loading[exam] || [];
          delete erQsState.loading[exam];
          delete erQsState.dl[exam];
          if (!ok && !erQsState.declined[exam])
            erQsState.failed[exam] = 1;
          qsDlPaint();
          q.forEach(function (f) { f.cb(ok); });
        }
        function partDone(p) {
          var idx = qsIndex(exam);
          var got = idx ? (idx.got || 1) : 0;
          if (!idx || got < p) { done(false); return; }
          var q = erQsState.loading[exam] || [];
          qsDlPaint();
          q.forEach(function (f) { if (f.onPart) f.onPart(); });
          if (p >= totalParts) { done(true); return; }
          loadPart(p + 1);
        }
        function fallback(p) {
          if (finished) return;
          var s = document.createElement("script");
          s.src = qsPartUrl(exam, p);
          s.onload = function () { partDone(p); };
          s.onerror = function () { done(false); };
          document.head.appendChild(s);
        }
        function loadPart(p) {
          if (finished) return;
          try {
            var xhr = new XMLHttpRequest();
            var baseGot = Math.round(
              qsSize(exam) * (p - 1) / totalParts);
            erQsState.dl[exam] = { xhr: xhr, pct: Math.round(
              (p - 1) * 100 / totalParts), got: baseGot,
              part: p, parts: totalParts };
            xhr.open("GET", qsPartUrl(exam, p), true);
            xhr.onprogress = function (ev) {
              var d = erQsState.dl[exam];
              if (!d) return;
              d.got = baseGot + (ev.loaded || 0);
              var total = qsSize(exam);
              d.pct = total
                ? Math.min(99, Math.round(d.got * 100 / total)) : 0;
              qsDlPaint();
            };
            xhr.onload = function () {
              if (xhr.status >= 200 && xhr.status < 300) {
                try { (0, eval)(xhr.responseText); } catch (e) {}
                var idx = qsIndex(exam);
                if (idx && (idx.got || 1) >= p) { partDone(p); return; }
              }
              fallback(p);
            };
            xhr.onerror = function () { fallback(p); };
            xhr.onabort = function () { done(false); };
            xhr.send();
            qsDlPaint();
          } catch (e) { fallback(p); }
        }
        var cur = qsIndex(exam);
        loadPart(cur ? Math.min((cur.got || 1) + 1, totalParts) : 1);
      }
      function qsHighlight(text, terms) {
        var out = esc(text);
        terms.forEach(function (term) {
          if (!term) return;
          var low = out.toLowerCase(), at = low.indexOf(term);
          if (at < 0) return;
          out = out.slice(0, at) + "<mark>" +
            out.slice(at, at + term.length) + "</mark>" +
            out.slice(at + term.length);
        });
        return out;
      }
      var ER_QSALL = 1;
      function qsExamTitle(key) {
        var list = customExamList();
        for (var i = 0; i < list.length; i++) {
          if (list[i].key === key) return list[i].title;
        }
        return key;
      }
      function qsLoadAll() {
        var remainKeys = customExamList().map(function (e) {
          return e.key;
        }).filter(function (k) {
          return !qsComplete(k) && !erQsState.failed[k];
        });
        var remainBytes = remainKeys.reduce(function (a, k) {
          return a + qsRemainBytes(k);
        }, 0);
        if (remainBytes >= 262144 && !erQsState.okData.__all &&
            qsLowData()) {
          var msg = "कम डेटा मोड चालू है।\n\nसभी परीक्षाओं की " +
            "सवाल सूची लगभग " + qsFmtSize(remainBytes) +
            " की है। " + qsEtaText(remainBytes) +
            "\n\nफिर भी खोलें?";
          if (!window.confirm(msg)) {
            erQsState.declined.__all = 1;
            qsDlPaint(); qsPaintResults();
            return;
          }
          erQsState.okData.__all = 1;
          delete erQsState.declined.__all;
        }
        var seq = ++erQsState.seq;
        var keys = customExamList().map(function (e) { return e.key; });
        var i = 0;
        function next() {
          if (seq !== erQsState.seq || erQsState.exam !== "__all") return;
          if (i >= keys.length) { qsPaintResults(); return; }
          var key = keys[i++];
          if (qsComplete(key) || erQsState.failed[key]) {
            next(); return;
          }
          qsLoad(key, function () { qsPaintResults(); next(); },
            function () { qsPaintResults(); });
        }
        next();
      }
      /* खंड छँटाई (12 Dec 2026): har hit ka asal khand */
      var ER_QSSEC = 1;
      var qsSecCache = {};
      function qsSecOf(testId, qi) {
        var secs = qsSecCache[testId];
        if (!secs) {
          var cat = findCat(testId);
          secs = [];
          if (cat) {
            var list = getSections(cat);
            if (list.length > 1 || (list[0] && list[0].name !== "Test")) secs = list;
            else {
              var subj = paperSubjectName(cat.id) || customSubjectOf(cat);
              if (subj) secs = [{ name: subj, from: 0, to: 1e9 }];
            }
          }
          qsSecCache[testId] = secs;
        }
        for (var i = 0; i < secs.length; i++)
          if (qi >= secs[i].from && qi <= secs[i].to) return secs[i].name;
        return "बिना खंड";
      }
      /* साल छँटाई (12 Dec 2026): har hit ka asal paper saal */
      var ER_QSYR = 1;
      var qsYrCache = {};
      function qsYrOf(testId) {
        if (!(testId in qsYrCache)) {
          var cat = findCat(testId);
          qsYrCache[testId] = cat ? (paperYear(cat) || 0) : 0;
        }
        return qsYrCache[testId];
      }
      /* खोज से अभ्यास टेस्ट (12 Dec 2026) */
      var ER_QSPRAC = 1;
      function qsStartPractice(n) {
        var pool = (erQsState.viewHits || []).slice();
        if (pool.length < 5) return;
        customShuffle(pool);
        pool.sort(function (a, b) {
          var ca = findCat(a.testId), cb = findCat(b.testId);
          var ha = ca && ca.questions && ca.questions[0] ? 0 : 1;
          var hb = cb && cb.questions && cb.questions[0] ? 0 : 1;
          return ha - hb;
        });
        var want = Math.min(n, pool.length);
        showTestLoading({ name: "खोज अभ्यास बन रहा है" });
        var collected = [], seenQ = {}, loadedSrc = {}, loads = 0, i = 0;
        function finish() {
          if (collected.length < 5) { renderQSearch(); return; }
          var groups = {}, groupOrder = [];
          collected.forEach(function (it) {
            if (!groups[it.sec]) { groups[it.sec] = []; groupOrder.push(it.sec); }
            groups[it.sec].push(it.q);
          });
          var qs = [], sections = [];
          groupOrder.forEach(function (sec) {
            var from = qs.length;
            groups[sec].forEach(function (q) { qs.push(q); });
            sections.push({ name: sec, from: from, to: qs.length - 1 });
          });
          var word = String(erQsState.q || "").trim();
          var test = {
            id: "qs-practice-" + Date.now(),
            name: "खोज अभ्यास" + (word ? " — " + word : ""),
            en: "Search Practice" + (word ? " · " + word : ""),
            questions: qs,
            minutes: qs.length,
            marksEach: 1,
            negEach: 0,
            negLabel: "0",
            sections: sections,
            retryOnly: true,
            __opts: qs.map(function (q) {
              return String((q.o && q.o.length) || 4);
            }).join("")
          };
          startTest(test, "practice", null, "both");
        }
        function next() {
          if (!document.getElementById("tb-loading")) return;
          if (collected.length >= want || i >= pool.length) {
            finish(); return;
          }
          var h = pool[i++];
          var cat0 = findCat(h.testId);
          var fresh = !(cat0 && cat0.questions && cat0.questions[0]);
          if (fresh && !loadedSrc[h.testId] && loads >= 25) {
            next(); return;
          }
          ensureTestData(h.testId, function (ok) {
            if (fresh && !loadedSrc[h.testId]) {
              loadedSrc[h.testId] = 1; loads++;
            }
            if (ok) {
              var cat = findCat(h.testId);
              var q = cat && cat.questions ? cat.questions[h.qi] : null;
              if (q && !q.del && !q.unv && q.o && q.o.length >= 2 &&
                  typeof q.a === "number" && q.a >= 0 &&
                  q.a < q.o.length) {
                var key = String(q.q || "").replace(/\s+/g, " ")
                  .trim().slice(0, 140);
                if (!seenQ[key]) {
                  seenQ[key] = 1;
                  collected.push({ q: q, sec: h.sec });
                }
              }
            }
            next();
          });
        }
        next();
      }
      /* सहेजी खोज + हाल की खोज + क्रम (12 Dec 2026) */
      var ER_QSSAVED = 1;
      function qsListLoad(key) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          if (!Array.isArray(s)) return [];
          return s.filter(function (x) {
            return x && typeof x.q === "string" && x.q.trim().length >= 2;
          }).map(function (x) {
            return { q: String(x.q).slice(0, 80),
              exam: String(x.exam || "cgl"),
              sec: String(x.sec || ""), yr: String(x.yr || ""),
              typ: String(x.typ || ""),
              mine: String(x.mine || ""),
              where: String(x.where || "") };
          });
        } catch (e) { return []; }
      }
      function qsListSave(key, list) {
        try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) {}
      }
      function qsCurrentItem() {
        return { q: String(erQsState.q || "").trim().slice(0, 80),
          exam: erQsState.exam, sec: erQsState.sec || "",
          yr: erQsState.yr || "", typ: erQsState.typ || "",
          mine: erQsState.mine || "",
          where: erQsState.where || "" };
      }
      function qsSameItem(a, b) {
        return a.q === b.q && a.exam === b.exam &&
          a.sec === b.sec && a.yr === b.yr &&
          (a.typ || "") === (b.typ || "") &&
          (a.mine || "") === (b.mine || "") &&
          (a.where || "") === (b.where || "");
      }
      function qsIsSaved() {
        var cur = qsCurrentItem();
        return qsListLoad("erQsSaved").some(function (x) {
          return qsSameItem(x, cur);
        });
      }
      function qsSaveCurrent() {
        var cur = qsCurrentItem();
        if (cur.q.length < 2) return;
        var list = qsListLoad("erQsSaved").filter(function (x) {
          return !qsSameItem(x, cur);
        });
        list.unshift(cur);
        qsListSave("erQsSaved", list.slice(0, 20));
      }
      function qsRecordRecent() {
        var cur = qsCurrentItem();
        if (cur.q.length < 2) return;
        var list = qsListLoad("erQsRecent").filter(function (x) {
          return !qsSameItem(x, cur);
        });
        list.unshift(cur);
        qsListSave("erQsRecent", list.slice(0, 10));
        qsPaintSaved();
      }
      var qsRecentTimer = null;
      function qsRecordSoon() {
        clearTimeout(qsRecentTimer);
        var q = String(erQsState.q || "").trim();
        if (q.length < 2) return;
        qsRecentTimer = setTimeout(function () {
          if (String(erQsState.q || "").trim() === q &&
              (erQsState.viewHits || []).length) qsRecordRecent();
        }, 1500);
      }
      function qsItemLabel(x) {
        var bits = [x.q];
        if (x.exam && x.exam !== "__all") bits.push(qsExamTitle(x.exam));
        else if (x.exam === "__all") bits.push("सभी परीक्षा");
        if (x.sec) bits.push(x.sec);
        if (x.yr) bits.push(x.yr === "0" ? "बिना साल" : x.yr);
        if (x.typ && qsTypeLabel(x.typ)) bits.push(qsTypeLabel(x.typ));
        if (x.mine && qsMineLabel(x.mine)) bits.push(qsMineLabel(x.mine));
        if (x.where && qsWhereLabel(x.where)) bits.push(qsWhereLabel(x.where));
        return bits.join(" · ");
      }
      function qsSavedHtml() {
        var saved = qsListLoad("erQsSaved");
        var recent = qsListLoad("erQsRecent");
        var html = "";
        if (saved.length) {
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;' +
            'align-items:center"><b>सहेजी खोज:</b>' +
            saved.map(function (x, i) {
              return '<span style="display:inline-flex;gap:2px">' +
                '<button type="button" class="er-sf-chip" ' +
                'data-qs-saved="' + i + '">' + esc(qsItemLabel(x)) +
                '</button><button type="button" class="er-sf-chip" ' +
                'data-qs-saved-del="' + i + '" aria-label="सहेजी खोज ' +
                'हटाएँ: ' + esc(x.q).replace(/"/g, "&quot;") +
                '" title="हटाएँ">×</button></span>';
            }).join("") + "</p>";
        }
        if (recent.length) {
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;' +
            'align-items:center"><b>हाल की खोज:</b>' +
            recent.map(function (x, i) {
              return '<button type="button" class="er-sf-chip" ' +
                'data-qs-recent="' + i + '">' + esc(qsItemLabel(x)) +
                "</button>";
            }).join("") +
            '<button type="button" class="er-sf-chip" ' +
            'data-qs-recent-clear>साफ़ करो</button></p>';
        }
        return html;
      }
      function qsPaintSaved() {
        var box = document.getElementById("er-qs-saved");
        if (box) box.innerHTML = qsSavedHtml();
      }
      function qsQlen(h) {
        return h.r[2].length +
          (h.r[3] && h.r[3] !== h.r[2] ? h.r[3].length + 3 : 0);
      }
      function qsApplyItem(x) {
        if (!x) return;
        erQsState.exam = x.exam || "cgl";
        erQsState.q = x.q;
        erQsState.sec = x.sec || "";
        erQsState.yr = x.yr || "";
        erQsState.typ = x.typ || "";
        erQsState.mine = x.mine || "";
        erQsState.where = x.where || "";
        erQsState.shown = 50;
        erQsState.seq++;
        renderQSearch();
      }
      /* सवाल के प्रकार की छँटाई (12 Dec 2026) */
      var ER_QSTYPE = 1;
      var QS_TYPES = [
        ["fig", "चित्र वाला", /चित्र|आकृति|छवि|figure|diagram/i],
        ["table", "तालिका/ग्राफ वाला",
         /तालिका|सारणी|ग्राफ|चार्ट|table|graph|chart/i],
        ["match", "मिलान वाला",
         /मिलान|सुमेलित|सही जोड़ी|match the|matching/i],
        ["stmt", "कथन-निष्कर्ष",
         /कथन|निष्कर्ष|तर्क|धारणा|statement|conclusion|argument|assumption/i],
        ["fill", "रिक्त स्थान",
         /रिक्त स्थान|_{2,}|\.{3,}|fill in the blank/i],
        ["calc", "गणना वाला",
         /प्रतिशत|औसत|अनुपात|ब्याज|लाभ|हानि|percent|average|ratio|interest|profit|loss/i],
        ["order", "क्रम वाला",
         /क्रम में लग|क्रमबद्ध|कालक्रम|arrange|chronolog/i],
        ["code", "कूट/श्रृंखला",
         /कूट|श्रृंखला|अनुक्रम|code language|number series|letter series|sequence/i],
        ["odd", "विषम/अलग",
         /विषम|odd one|odd-one|अलग है|भिन्न है/i],
        ["neg", "नहीं/गलत वाला",
         /नहीं है|नहीं हैं|गलत है|असत्य|not correct|incorrect/i]
      ];
      function qsTypeLabel(key) {
        for (var i = 0; i < QS_TYPES.length; i++)
          if (QS_TYPES[i][0] === key) return QS_TYPES[i][1];
        return "";
      }
      function qsTypesOf(h) {
        if (!h.typs) {
          var t = h.r[2] + " " + (h.r[3] || "");
          h.typs = QS_TYPES.filter(function (x) {
            return x[2].test(t);
          }).map(function (x) { return x[0]; });
        }
        return h.typs;
      }
      function qsHasType(h, key) {
        return !key || qsTypesOf(h).indexOf(key) >= 0;
      }
      /* खोज में मेरी स्थिति (12 Dec 2026) */
      var ER_QSMINE = 1;
      var QS_MINE = [
        ["wrong", "मेरे गलत"],
        ["saved", "सहेजे हुए"],
        ["skipped", "छोड़े हुए"],
        ["done", "किए हुए टेस्ट"],
        ["fresh", "बिना किए टेस्ट"]
      ];
      function qsMineLabel(key) {
        for (var i = 0; i < QS_MINE.length; i++)
          if (QS_MINE[i][0] === key) return QS_MINE[i][1];
        return "";
      }
      function qsMineMaps() {
        var bm = (typeof bmLoad === "function") ? bmLoad() : {};
        var mist = (typeof mistLoad === "function") ? mistLoad() : {};
        var latest = {};
        (attempts || []).forEach(function (a) {
          if (a && a.testId && !latest[a.testId]) latest[a.testId] = a;
        });
        return { bm: bm, mist: mist, latest: latest,
          has: Object.keys(bm).length || Object.keys(mist).length ||
            Object.keys(latest).length };
      }
      function qsMineStatus(h, maps) {
        if (!h.mst) {
          var tid = h.idx.tests[h.r[0]], qi = h.r[1];
          var att = maps.latest[tid] || null;
          h.mst = {
            wrong: !!(maps.mist[tid] && maps.mist[tid][qi] != null),
            saved: Array.isArray(maps.bm[tid]) &&
              maps.bm[tid].indexOf(qi) >= 0,
            skipped: !!(att && Array.isArray(att.answers) &&
              att.answers[qi] === -1),
            done: !!att,
            fresh: !att
          };
        }
        return h.mst;
      }
      function qsMineOk(h, key, maps) {
        return !key || !!qsMineStatus(h, maps)[key];
      }
      function qsMineBadges(h, maps) {
        var s = qsMineStatus(h, maps), out = "";
        if (s.wrong) out += " · <b>गलत किया था</b>";
        if (s.saved) out += " · <b>सहेजा हुआ</b>";
        if (s.skipped) out += " · <b>छोड़ा था</b>";
        return out;
      }
      /* खोज विकल्पों में भी (12 Dec 2026) */
      var ER_QSOPT = 1;
      /* खोज सूची पूरी + हल के शब्दों से खोज (12 Dec 2026): सभी
         परीक्षाओं की सूची है; हल का शब्द लिखने से भी सवाल मिलता
         है और result पर "हल में मिला" दिखता है। */
      var ER_QSFIX = 1;
      var QS_WHERE = [
        ["q", "सवाल में मिला"],
        ["opt", "विकल्प में मिला"],
        ["sol", "हल में मिला"]
      ];
      function qsWhereLabel(key) {
        for (var i = 0; i < QS_WHERE.length; i++)
          if (QS_WHERE[i][0] === key) return QS_WHERE[i][1];
        return "";
      }
      function qsWhereOk(h) {
        return !erQsState.where || h.where === erQsState.where;
      }
      /* खोज में समानार्थी शब्द (12 Dec 2026): Hindi शब्द से
         English वाले सवाल और English शब्द से Hindi वाले सवाल भी
         मिलते हैं; नुक़्ता/चंद्रबिंदु/देवनागरी अंक का अंतर नहीं
         रोकता। */
      var ER_QSSYN = 1;
      var QS_SYN = [
        ["संविधान", "constitution"], ["संसद", "parliament"],
        ["राष्ट्रपति", "president"], ["प्रधानमंत्री", "prime minister"],
        ["राज्यपाल", "governor"], ["न्यायालय", "court"],
        ["न्यायपालिका", "judiciary"], ["चुनाव", "election"],
        ["मतदान", "voting"], ["अनुच्छेद", "article"],
        ["मौलिक अधिकार", "fundamental rights"],
        ["नागरिकता", "citizenship"], ["पंचायत", "panchayat"],
        ["विधानसभा", "legislative assembly"],
        ["लोकसभा", "lok sabha"], ["राज्यसभा", "rajya sabha"],
        ["नदी", "river"], ["पर्वत", "mountain"], ["पठार", "plateau"],
        ["जलवायु", "climate"], ["मानसून", "monsoon"],
        ["वर्षा", "rainfall"], ["बारिश", "rain"],
        ["मिट्टी", "soil"], ["फसल", "crop"], ["सिंचाई", "irrigation"],
        ["बंदरगाह", "port"], ["राजधानी", "capital"],
        ["महाद्वीप", "continent"], ["महासागर", "ocean"],
        ["द्वीप", "island"], ["मरुस्थल", "desert"],
        ["रेगिस्तान", "desert"], ["ज्वालामुखी", "volcano"],
        ["भूकंप", "earthquake"], ["प्रकाश", "light"],
        ["संश्लेषण", "synthesis"], ["गुरुत्वाकर्षण", "gravitation"],
        ["गुरुत्व", "gravity"], ["वेग", "velocity"],
        ["त्वरण", "acceleration"], ["ऊर्जा", "energy"],
        ["विद्युत", "electricity"], ["चुंबक", "magnet"],
        ["चुम्बक", "magnet"], ["ध्वनि", "sound"], ["दर्पण", "mirror"],
        ["लेंस", "lens"], ["अम्ल", "acid"], ["क्षार", "alkali"],
        ["लवण", "salt"], ["धातु", "metal"], ["अधातु", "non-metal"],
        ["परमाणु", "atom"], ["अणु", "molecule"], ["तत्व", "element"],
        ["यौगिक", "compound"], ["कोशिका", "cell"],
        ["जीवाणु", "bacteria"], ["विषाणु", "virus"],
        ["विटामिन", "vitamin"], ["प्रोटीन", "protein"],
        ["रक्त", "blood"], ["हृदय", "heart"], ["मस्तिष्क", "brain"],
        ["पाचन", "digestion"], ["श्वसन", "respiration"],
        ["प्रजनन", "reproduction"], ["आनुवंशिक", "genetic"],
        ["पर्यावरण", "environment"], ["प्रदूषण", "pollution"],
        ["जैविक", "biological"], ["मुगल", "mughal"],
        ["स्वतंत्रता", "independence"], ["गांधी", "gandhi"],
        ["नेहरू", "nehru"], ["अकबर", "akbar"], ["अशोक", "ashoka"],
        ["मौर्य", "maurya"], ["प्रतिशत", "percentage"],
        ["लाभ", "profit"], ["हानि", "loss"], ["ब्याज", "interest"],
        ["अनुपात", "ratio"], ["औसत", "average"],
        ["त्रिभुज", "triangle"], ["वृत्त", "circle"],
        ["वर्ग", "square"], ["आयत", "rectangle"], ["कोण", "angle"],
        ["क्षेत्रफल", "area"], ["परिमाप", "perimeter"],
        ["आयतन", "volume"], ["समीकरण", "equation"],
        ["भिन्न", "fraction"], ["संख्या", "number"],
        ["अभाज्य", "prime"], ["श्रृंखला", "series"],
        ["कूट", "coding"], ["दिशा", "direction"],
        ["कंप्यूटर", "computer"], ["सॉफ्टवेयर", "software"],
        ["हार्डवेयर", "hardware"], ["इंटरनेट", "internet"],
        ["मुद्रा", "currency"], ["बजट", "budget"],
        ["मुद्रास्फीति", "inflation"], ["बेरोजगारी", "unemployment"],
        ["गरीबी", "poverty"], ["जनसंख्या", "population"],
        ["साक्षरता", "literacy"], ["रेलवे", "railway"],
        ["परीक्षा", "examination"], ["प्रश्न", "question"],
        ["उत्तर", "answer"], ["विकल्प", "option"],
        ["अध्याय", "chapter"], ["विषय", "subject"],
        ["इतिहास", "history"], ["भूगोल", "geography"],
        ["विज्ञान", "science"], ["गणित", "mathematics"],
        ["अर्थशास्त्र", "economics"], ["राजनीति", "politics"],
        ["संधि", "treaty"], ["सेना", "army"], ["नौसेना", "navy"],
        ["वायुसेना", "air force"], ["अंतरिक्ष", "space"],
        ["उपग्रह", "satellite"], ["ग्रह", "planet"],
        ["सूर्य", "solar"], ["चंद्रमा", "moon"], ["तारा", "star"],
        ["पृथ्वी", "earth"], ["तापमान", "temperature"],
        ["दबाव", "pressure"], ["घनत्व", "density"],
        ["गति", "motion"], ["दूरी", "distance"],
        ["लंबाई", "length"], ["चौड़ाई", "breadth"],
        ["ऊंचाई", "height"], ["गहराई", "depth"],
        ["द्रव्यमान", "mass"], ["तरल", "liquid"], ["ठोस", "solid"],
        ["वाष्प", "vapour"], ["बर्फ", "ice"], ["पानी", "water"],
        ["वन्यजीव", "wildlife"], ["अभयारण्य", "sanctuary"],
        ["नृत्य", "dance"], ["संगीत", "music"],
        ["त्योहार", "festival"], ["भाषा", "language"],
        ["साहित्य", "literature"], ["कवि", "poet"],
        ["लेखक", "author"], ["हिंदी", "hindi"],
        ["अंग्रेजी", "english"], ["व्याकरण", "grammar"],
        ["पर्यायवाची", "synonym"], ["विलोम", "antonym"],
        ["मुहावरा", "idiom"], ["लोकोक्ति", "proverb"],
        ["संधि विच्छेद", "sandhi"], ["समास", "samas"],
        ["उपसर्ग", "prefix"], ["प्रत्यय", "suffix"],
        ["संज्ञा", "noun"], ["सर्वनाम", "pronoun"],
        ["विशेषण", "adjective"], ["क्रिया", "verb"],
        ["कारक", "case"], ["लिंग", "gender"], ["वचन", "number"],
        ["काल", "tense"]
      ];
      function qsNorm(s) {
        return String(s || "").toLowerCase().normalize("NFC")
          .replace(/[०-९]/g, function (d) {
            return "०१२३४५६७८९".indexOf(d);
          })
          .replace(/\u093c/g, "")
          .replace(/\u0901/g, "\u0902")
          .replace(/[\u200c\u200d]/g, "");
      }
      var qsSynMap = null;
      function qsSynBuild() {
        if (qsSynMap) return qsSynMap;
        qsSynMap = {};
        QS_SYN.forEach(function (g) {
          var norm = g.map(qsNorm);
          g.forEach(function (w, i) {
            qsSynMap[norm[i]] = g;
          });
        });
        return qsSynMap;
      }
      function qsExpand(term) {
        var map = qsSynBuild();
        var t = qsNorm(term);
        var out = [t], seen = {};
        seen[t] = 1;
        function addGroup(g) {
          g.forEach(function (w) {
            var n = qsNorm(w);
            if (!seen[n]) { seen[n] = 1; out.push(n); }
          });
        }
        if (map[t]) addGroup(map[t]);
        else if (t.length >= 4) {
          Object.keys(map).forEach(function (k) {
            if (k.length >= 4 &&
                (k.indexOf(t) === 0 || t.indexOf(k) === 0))
              addGroup(map[k]);
          });
        }
        return out;
      }
      function qsSynNote(terms, termAlts) {
        var bits = [];
        terms.forEach(function (term, i) {
          var extra = termAlts[i].filter(function (a) {
            return a !== qsNorm(term);
          });
          if (extra.length)
            bits.push("<b>" + esc(term) + "</b> के साथ <b>" +
              extra.map(esc).join("</b>, <b>") + "</b>");
        });
        if (!bits.length) return "";
        return "<p>समानार्थी शब्द भी खोजे गए — " +
          bits.join(" · ") +
          " — ताकि दूसरी भाषा वाले सवाल भी मिलें।</p>";
      }
      function qsResultsHtml() {
        var all = erQsState.exam === "__all";
        var exams = customExamList().filter(function (e) {
          return all || e.key === erQsState.exam;
        });
        var totalQs = 0, loaded = 0, anyLoaded = 0;
        exams.forEach(function (e) {
          totalQs += e.qs;
          if (qsComplete(e.key)) loaded++;
          if (qsIndex(e.key)) anyLoaded++;
        });
        var terms = erQsState.q.toLowerCase().split(/\s+/)
          .filter(function (w) { return w.length >= 2; });
        var termAlts = terms.map(qsExpand);
        var hlTerms = [];
        termAlts.forEach(function (alts) {
          alts.forEach(function (a) {
            if (hlTerms.indexOf(a) < 0) hlTerms.push(a);
          });
        });
        if (!terms.length) {
          return "<p>ऊपर शब्द लिखो — " +
            (all ? "सभी परीक्षाओं के" : "इस परीक्षा के") +
            " <b class=\"num\">" + erFmt(totalQs) +
            "</b> सवालों में खोज होगी।" +
            (all ? " शब्द लिखते ही परीक्षाएँ एक-एक करके खोजी जाएँगी।" : "") +
            "</p>";
        }
        if (!anyLoaded) {
          var dk = all
            ? (erQsState.declined.__all ? "__all" : "")
            : (erQsState.declined[erQsState.exam]
                ? erQsState.exam : "");
          if (dk) {
            return "<p><b>सवाल सूची नहीं खोली गई</b> — कम डेटा " +
              "मोड में डेटा बचाया गया है।</p>" +
              '<p><button type="button" class="btn btn-primary" ' +
              'data-qs-force="' + esc(dk) +
              '">सवाल सूची खोलो</button></p>';
          }
          return "<p>सवाल सूची खुल रही है, थोड़ा इंतज़ार करो…</p>";
        }
        var hits = [], seen = {}, perExam = {};
        exams.forEach(function (e) {
          var idx = qsIndex(e.key);
          if (!idx) return;
          for (var i = 0; i < idx.rows.length; i++) {
            var r = idx.rows[i];
            if (!r._nq) {
              r._nq = qsNorm(r[2] + " " + r[3]);
              r._no = r._nq + " " + qsNorm(r[4] || "");
              r._n = r._no + " " + qsNorm(r[5] || "");
            }
            var hayQ = r._nq, hayO = r._no, hay = r._n, ok = true,
              inQ = true, inO = true;
            for (var j = 0; j < termAlts.length; j++) {
              var alts = termAlts[j], hitAny = false, hitQ = false,
                hitO = false;
              for (var k2 = 0; k2 < alts.length; k2++) {
                if (hay.indexOf(alts[k2]) >= 0) hitAny = true;
                if (hayQ.indexOf(alts[k2]) >= 0) hitQ = true;
                if (hayO.indexOf(alts[k2]) >= 0) hitO = true;
              }
              if (!hitAny) { ok = false; break; }
              if (!hitQ) inQ = false;
              if (!hitO) inO = false;
            }
            if (!ok) continue;
            var dk = r[2] + "|" + r[3];
            if (seen[dk]) continue;
            seen[dk] = 1;
            hits.push({ r: r, idx: idx, exam: e.key,
              where: inQ ? "q" : (inO ? "opt" : "sol"),
              sec: qsSecOf(idx.tests[r[0]], r[1]),
              yr: qsYrOf(idx.tests[r[0]]) });
            perExam[e.key] = (perExam[e.key] || 0) + 1;
          }
        });
        var progress = "";
        if (all && loaded < exams.length) {
          progress = "<p>अभी <b class=\"num\">" + loaded + "/" +
            exams.length + "</b> परीक्षा की पूरी सूची खोजी गई — " +
            "बाकी हिस्से खुल रहे हैं, result बढ़ता रहेगा।</p>";
        } else if (!all && exams.length &&
            !qsComplete(exams[0].key) && qsIndex(exams[0].key)) {
          var pidx = qsIndex(exams[0].key);
          progress = "<p>सूची के <b class=\"num\">" +
            (pidx.got || 1) + "/" + (pidx.parts || 1) +
            "</b> हिस्से खोजे गए — बाकी खुल रहे हैं, " +
            "result बढ़ता रहेगा।</p>";
        }
        if (!hits.length) {
          return progress + qsSynNote(terms, termAlts) +
            "<p>कोई सवाल नहीं मिला। दूसरा शब्द लिखकर देखो।</p>";
        }
        if (erQsState.sec && !hits.some(function (h) {
          return h.sec === erQsState.sec; })) erQsState.sec = "";
        if (erQsState.yr && !hits.some(function (h) {
          return String(h.yr) === erQsState.yr; })) erQsState.yr = "";
        if (erQsState.typ && !hits.some(function (h) {
          return qsHasType(h, erQsState.typ); })) erQsState.typ = "";
        var mineMaps = qsMineMaps();
        if (erQsState.where && !hits.some(function (h) {
          return h.where === erQsState.where; })) erQsState.where = "";
        var secBase = hits.filter(function (h) {
          return (!erQsState.yr || String(h.yr) === erQsState.yr) &&
            qsHasType(h, erQsState.typ) &&
            qsMineOk(h, erQsState.mine, mineMaps) && qsWhereOk(h); });
        var yrBase = hits.filter(function (h) {
          return (!erQsState.sec || h.sec === erQsState.sec) &&
            qsHasType(h, erQsState.typ) &&
            qsMineOk(h, erQsState.mine, mineMaps) && qsWhereOk(h); });
        var typBase = hits.filter(function (h) {
          return (!erQsState.sec || h.sec === erQsState.sec) &&
            (!erQsState.yr || String(h.yr) === erQsState.yr) &&
            qsMineOk(h, erQsState.mine, mineMaps) && qsWhereOk(h); });
        var mineBase = hits.filter(function (h) {
          return (!erQsState.sec || h.sec === erQsState.sec) &&
            (!erQsState.yr || String(h.yr) === erQsState.yr) &&
            qsHasType(h, erQsState.typ) && qsWhereOk(h); });
        var whereBase = hits.filter(function (h) {
          return (!erQsState.sec || h.sec === erQsState.sec) &&
            (!erQsState.yr || String(h.yr) === erQsState.yr) &&
            qsHasType(h, erQsState.typ) &&
            qsMineOk(h, erQsState.mine, mineMaps); });
        var perWhere = {};
        whereBase.forEach(function (h) {
          perWhere[h.where] = (perWhere[h.where] || 0) + 1;
        });
        var perMine = {};
        mineBase.forEach(function (h) {
          var st = qsMineStatus(h, mineMaps);
          QS_MINE.forEach(function (x) {
            if (st[x[0]]) perMine[x[0]] = (perMine[x[0]] || 0) + 1;
          });
        });
        var perTyp = {};
        typBase.forEach(function (h) {
          qsTypesOf(h).forEach(function (k) {
            perTyp[k] = (perTyp[k] || 0) + 1;
          });
        });
        var perSec = {}, secOrder = [];
        secBase.forEach(function (h) {
          if (!perSec[h.sec]) { perSec[h.sec] = 0; secOrder.push(h.sec); }
          perSec[h.sec]++;
        });
        secOrder.sort(function (a, b) { return perSec[b] - perSec[a]; });
        var perYr = {}, yrOrder = [];
        yrBase.forEach(function (h) {
          var yk = String(h.yr);
          if (!perYr[yk]) { perYr[yk] = 0; yrOrder.push(yk); }
          perYr[yk]++;
        });
        yrOrder.sort(function (a, b) { return (+b) - (+a); });
        var view = hits.filter(function (h) {
          return (!erQsState.sec || h.sec === erQsState.sec) &&
            (!erQsState.yr || String(h.yr) === erQsState.yr) &&
            qsHasType(h, erQsState.typ) &&
            qsMineOk(h, erQsState.mine, mineMaps) && qsWhereOk(h);
        });
        if (erQsState.sort === "new") {
          view.sort(function (a, b) { return (b.yr || 0) - (a.yr || 0); });
        } else if (erQsState.sort === "old") {
          view.sort(function (a, b) {
            return (a.yr || 9999) - (b.yr || 9999);
          });
        } else if (erQsState.sort === "short") {
          view.sort(function (a, b) {
            return qsQlen(a) - qsQlen(b);
          });
        } else if (erQsState.sort === "long") {
          view.sort(function (a, b) {
            return qsQlen(b) - qsQlen(a);
          });
        }
        var shown = view.slice(0, erQsState.shown || 50);
        var html = progress + qsSynNote(terms, termAlts) +
          "<p><b class=\"num\">" + erFmt(view.length) +
          "</b> सवाल मिले" +
          (erQsState.sec ? " — खंड: <b>" + esc(erQsState.sec) + "</b>" : "") +
          (erQsState.yr ? " — साल: <b class=\"num\">" +
            (erQsState.yr === "0" ? "बिना साल" : erQsState.yr) + "</b>" : "") +
          (erQsState.typ ? " — प्रकार: <b>" +
            esc(qsTypeLabel(erQsState.typ)) + "</b>" : "") +
          (erQsState.mine ? " — स्थिति: <b>" +
            esc(qsMineLabel(erQsState.mine)) + "</b>" : "") +
          (erQsState.where ? " — कहाँ मिला: <b>" +
            esc(qsWhereLabel(erQsState.where)) + "</b>" : "") +
          ((erQsState.sec || erQsState.yr || erQsState.typ ||
            erQsState.mine || erQsState.where)
            ? " (कुल <b class=\"num\">" + erFmt(hits.length) + "</b>)" : "") +
          (view.length > shown.length
            ? " — पहले <b class=\"num\">" + shown.length + "</b> दिख रहे हैं"
            : "") + "।</p>";
        erQsState.viewHits = view.map(function (h) {
          return { testId: h.idx.tests[h.r[0]], qi: h.r[1], sec: h.sec };
        });
        if (view.length >= 5) {
          var pracBtns = [10, 25, 50].filter(function (n) {
            return view.length >= n;
          });
          if (!pracBtns.length) pracBtns = [view.length];
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;' +
            'align-items:center"><b>इन सवालों से अभ्यास टेस्ट:</b>' +
            pracBtns.map(function (n) {
              return '<button type="button" class="btn btn-primary" ' +
                'data-qs-practice="' + n + '">' +
                '<span class="num">' + n + '</span> सवाल</button>';
            }).join("") +
            "<span>हर सवाल के बाद सही जवाब और हल तुरंत दिखेगा।</span></p>";
        }
        html += '<p style="display:flex;gap:6px;flex-wrap:wrap;' +
          'align-items:center"><b>क्रम:</b>' +
          [["", "सामान्य"], ["new", "नया साल पहले"],
           ["old", "पुराना साल पहले"], ["short", "छोटा सवाल पहले"],
           ["long", "लंबा सवाल पहले"]].map(function (o) {
            return '<button type="button" class="er-sf-chip' +
              ((erQsState.sort || "") === o[0] ? " active" : "") +
              '" data-qs-sort="' + o[0] + '" aria-pressed="' +
              ((erQsState.sort || "") === o[0]) + '">' + o[1] +
              "</button>";
          }).join("") +
          (qsIsSaved()
            ? '<span><b>यह खोज सहेजी हुई है ✓</b></span>'
            : '<button type="button" class="btn btn-ghost" ' +
              'data-qs-save>यह खोज सहेजो</button>') + "</p>";
        if (secOrder.length > 1 || erQsState.sec) {
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
            "<b>खंड:</b>" +
            '<button type="button" class="er-sf-chip' + (!erQsState.sec ? " active" : "") +
            '" data-qs-sec="" aria-pressed="' + (!erQsState.sec) + '">सभी खंड<small>' +
            erFmt(secBase.length) + "</small></button>" +
            secOrder.map(function (sn) {
              return '<button type="button" class="er-sf-chip' +
                (erQsState.sec === sn ? " active" : "") +
                '" data-qs-sec="' + esc(sn).replace(/"/g, "&quot;") +
                '" aria-pressed="' + (erQsState.sec === sn) + '">' +
                esc(sn) + "<small>" + erFmt(perSec[sn]) + "</small></button>";
            }).join("") + "</p>";
        }
        if (yrOrder.length > 1 || erQsState.yr) {
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
            "<b>साल:</b>" +
            '<button type="button" class="er-sf-chip' + (!erQsState.yr ? " active" : "") +
            '" data-qs-yr="" aria-pressed="' + (!erQsState.yr) + '">सभी साल<small>' +
            erFmt(yrBase.length) + "</small></button>" +
            yrOrder.map(function (yk) {
              return '<button type="button" class="er-sf-chip' +
                (erQsState.yr === yk ? " active" : "") +
                '" data-qs-yr="' + yk +
                '" aria-pressed="' + (erQsState.yr === yk) + '">' +
                (yk === "0" ? "बिना साल" : yk) +
                "<small>" + erFmt(perYr[yk]) + "</small></button>";
            }).join("") + "</p>";
        }
        var typChips = QS_TYPES.filter(function (x) {
          return perTyp[x[0]] || erQsState.typ === x[0];
        });
        if (typChips.length > 1 || erQsState.typ) {
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
            "<b>सवाल का प्रकार:</b>" +
            '<button type="button" class="er-sf-chip' +
            (!erQsState.typ ? " active" : "") +
            '" data-qs-typ="" aria-pressed="' + (!erQsState.typ) +
            '">सभी प्रकार<small>' + erFmt(typBase.length) +
            "</small></button>" +
            typChips.map(function (x) {
              return '<button type="button" class="er-sf-chip' +
                (erQsState.typ === x[0] ? " active" : "") +
                '" data-qs-typ="' + x[0] + '" aria-pressed="' +
                (erQsState.typ === x[0]) + '">' + x[1] +
                "<small>" + erFmt(perTyp[x[0]] || 0) +
                "</small></button>";
            }).join("") + "</p>";
        }
        if (mineMaps.has || erQsState.mine) {
          var mineChips = QS_MINE.filter(function (x) {
            return perMine[x[0]] || erQsState.mine === x[0];
          });
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
            "<b>मेरी स्थिति:</b>" +
            '<button type="button" class="er-sf-chip' +
            (!erQsState.mine ? " active" : "") +
            '" data-qs-mine="" aria-pressed="' + (!erQsState.mine) +
            '">सभी सवाल<small>' + erFmt(mineBase.length) +
            "</small></button>" +
            mineChips.map(function (x) {
              return '<button type="button" class="er-sf-chip' +
                (erQsState.mine === x[0] ? " active" : "") +
                '" data-qs-mine="' + x[0] + '" aria-pressed="' +
                (erQsState.mine === x[0]) + '">' + x[1] +
                "<small>" + erFmt(perMine[x[0]] || 0) +
                "</small></button>";
            }).join("") + "</p>";
        }
        if (!view.length) {
          html += "<p>इस छँटाई में कोई सवाल नहीं मिला — " +
            "ऊपर से छँटाई बदलकर देखो।</p>";
        }
        if (perWhere.opt || perWhere.sol || erQsState.where) {
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
            "<b>कहाँ मिला:</b>" +
            '<button type="button" class="er-sf-chip' +
            (!erQsState.where ? " active" : "") +
            '" data-qs-where="" aria-pressed="' + (!erQsState.where) +
            '">सभी<small>' + erFmt(whereBase.length) +
            "</small></button>" +
            QS_WHERE.filter(function (x) {
              return perWhere[x[0]] || erQsState.where === x[0];
            }).map(function (x) {
              return '<button type="button" class="er-sf-chip' +
                (erQsState.where === x[0] ? " active" : "") +
                '" data-qs-where="' + x[0] + '" aria-pressed="' +
                (erQsState.where === x[0]) + '">' + x[1] +
                "<small>" + erFmt(perWhere[x[0]] || 0) +
                "</small></button>";
            }).join("") + "</p>";
        }
        if (all) {
          var chips = Object.keys(perExam).map(function (k) {
            return esc(qsExamTitle(k)) + ": <b class=\"num\">" +
              perExam[k] + "</b>";
          }).join(" · ");
          if (chips) html += "<p>" + chips + "</p>";
        }
        html += shown.map(function (h) {
          var r = h.r, testId = h.idx.tests[r[0]];
          var cat = findCat(testId);
          var qText = qsHighlight(r[2], hlTerms);
          if (r[3] && r[3] !== r[2]) {
            qText += ' <span class="lang-slash" aria-hidden="true">/</span> ' +
              '<span lang="en">' + qsHighlight(r[3], hlTerms) + "</span>";
          }
          return '<div class="er-qs-row" style="padding:12px 0;' +
            'border-bottom:1px solid var(--line)">' +
            "<p style=\"margin:0 0 6px\">" + qText + "</p>" +
            (h.where === "opt" && r[4]
              ? "<p style=\"margin:0 0 6px\"><b>विकल्प:</b> " +
                qsHighlight(r[4], hlTerms) + "</p>" : "") +
            (h.where === "sol" && r[5]
              ? "<p style=\"margin:0 0 6px\"><b>हल के शब्द:</b> " +
                qsHighlight(r[5], hlTerms) + "</p>" : "") +
            '<p style="margin:0 0 8px">' +
            (all ? "<b>" + esc(qsExamTitle(h.exam)) + "</b> · " : "") +
            "<b>" + esc(cat ? cat.name : testId) +
            '</b> · सवाल <span class="num">' + (r[1] + 1) +
            "</span> · खंड: <b>" + esc(h.sec) + "</b>" +
            (h.yr ? " · साल: <b class=\"num\">" + h.yr + "</b>" : "") +
            qsMineBadges(h, mineMaps) +
            (h.where === "opt" ? " · <b>विकल्प में मिला</b>" : "") +
            (h.where === "sol" ? " · <b>हल में मिला</b>" : "") +
            "</p>" +
            '<span style="display:flex;gap:6px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-primary" data-qs-ans="' +
            esc(testId).replace(/"/g, "&quot;") + ":" + r[1] +
            '">जवाब देखो</button>' +
            '<button type="button" class="btn btn-ghost" data-qs-open="' +
            esc(testId).replace(/"/g, "&quot;") +
            '">टेस्ट खोलो</button></span>' +
            '<div class="er-qs-sol" hidden></div></div>';
        }).join("");
        if (view.length > shown.length) {
          html += '<p style="margin-top:14px"><button type="button" ' +
            'class="btn btn-primary" data-qs-more>और सवाल दिखाओ (' +
            erFmt(view.length - shown.length) + " बचे)</button></p>";
        }
        return html;
      }
      function qsPaintResults() {
        var box = document.getElementById("er-qs-results");
        if (box) box.innerHTML = qsResultsHtml();
      }
      function renderQSearch() {
        erSaveView({ v: "qsearch" });
        if (!erRequireLogin(function () { renderQSearch(); })) return;
        var exams = customExamList();
        if (erQsState.exam !== "__all" &&
            !exams.some(function (e) { return e.key === erQsState.exam; }) &&
            exams.length) erQsState.exam = exams[0].key;
        var totalAll = exams.reduce(function (a, e) { return a + e.qs; }, 0);
        var totalBytes = exams.reduce(function (a, e) {
          return a + qsSize(e.key);
        }, 0);
        var opts = '<option value="__all"' +
          (erQsState.exam === "__all" ? " selected" : "") +
          ">सभी परीक्षा · " + erFmt(totalAll) + " सवाल · सूची ~" +
          qsFmtSize(totalBytes) + "</option>" +
          exams.map(function (e) {
          return '<option value="' + esc(e.key) + '"' +
            (e.key === erQsState.exam ? " selected" : "") + ">" +
            esc(e.title) + " · " + erFmt(e.qs) + " सवाल" +
            (qsComplete(e.key) ? " · तैयार ✓"
              : qsIndex(e.key) ? " · सूची खुल रही है"
              : qsSize(e.key)
                ? " · सूची ~" + qsFmtSize(qsSize(e.key)) : "") +
            "</option>";
        }).join("");
        app.innerHTML =
          '<div class="wrap" style="max-width:820px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-qs-back>' +
          "← वापस जाएँ</button></p>" +
          '<section class="tb-card" aria-label="सवाल खोजो">' +
          "<h2>सवाल खोजो</h2>" +
          "<p>सभी परीक्षा या एक परीक्षा चुनो और शब्द लिखो — सभी टेस्टों के " +
          "सवालों, उनके विकल्पों और हल के शब्दों में खोज होगी। " +
          "Hindi शब्द लिखो तो " +
          "English वाले सवाल भी मिलेंगे और English शब्द से Hindi वाले भी — " +
          "जैसे संविधान / constitution। " +
          "बड़ी सूची हिस्सों में खुलती है — पहला हिस्सा आते ही " +
          "result दिखने लगता है।</p>" +
          '<p><label>परीक्षा<br><select id="er-qs-exam" ' +
          'style="max-width:100%;padding:8px">' + opts + "</select></label></p>" +
          '<div id="er-qs-dl">' + qsDlHtml() + "</div>" +
          '<p><input id="er-qs-input" type="search" value="' +
          esc(erQsState.q).replace(/"/g, "&quot;") + '" ' +
          'placeholder="शब्द लिखो — जैसे: प्रकाश संश्लेषण / photosynthesis" ' +
          'aria-label="सवाल खोजने का शब्द" ' +
          'style="width:100%;box-sizing:border-box;padding:10px"></p>' +
          '<div id="er-qs-saved">' + qsSavedHtml() + '</div>' +
          '<div id="er-qs-results"></div>' +
          "</section></div>";
        window.scrollTo(0, 0);
        qsPaintResults();
        if (erQsState.exam === "__all") {
          if (erQsState.q.trim().length >= 2) qsLoadAll();
        } else {
          qsLoad(erQsState.exam, function () { qsPaintResults(); },
          function () { qsPaintResults(); });
        }
        var sel = document.getElementById("er-qs-exam");
        if (sel) sel.addEventListener("change", function () {
          erQsState.exam = sel.value;
          erQsState.sec = "";
          erQsState.yr = "";
          erQsState.shown = 50;
          erQsState.seq++;
          delete erQsState.failed[sel.value];
          qsPaintResults();
          if (sel.value === "__all") {
            if (erQsState.q.trim().length >= 2) qsLoadAll();
          } else {
            qsLoad(sel.value, function () { qsPaintResults(); },
            function () { qsPaintResults(); });
          }
        });
        var inp = document.getElementById("er-qs-input");
        if (inp) {
          var timer = null;
          inp.addEventListener("input", function () {
            erQsState.q = inp.value;
            erQsState.sec = "";
            erQsState.yr = "";
            erQsState.shown = 50;
            clearTimeout(timer);
            timer = setTimeout(function () {
              qsPaintResults(); qsRecordSoon();
              if (erQsState.exam === "__all" &&
                  erQsState.q.trim().length >= 2) qsLoadAll();
            }, 200);
          });
          inp.focus();
        }
      }
      /* प्रश्न-पत्र PDF (11 Dec 2026): प्रश्न-पत्र / उत्तर-कुंजी /
         हल सहित — चुनी भाषा में साफ़ A4 प्रिंट पेज; प्रिंट में
         Save as PDF चुनने से PDF बन जाता है। */
      var ER_PAPERPDF = 1;
      function erPaperText(hi, en, lang, single) {
        if (!single && lang === "both" && en) return bilingualHtml(hi, en, "qp-en-inline");
        if (!single && lang === "en" && en) return esc(en);
        return esc(hi);
      }
      function erPaperHtml(t, lang, kind) {
        var letters = ["A", "B", "C", "D", "E"];
        var title = kind === "key" ? "उत्तर-कुंजी"
          : kind === "sol" ? "हल सहित प्रश्न-पत्र" : "प्रश्न-पत्र";
        var secs = getSections(t);
        var totalMarks = Math.round(t.questions.length * t.marksEach * 100) / 100;
        var body = "";
        if (kind === "key") {
          body += '<div class="key-grid">' + t.questions.map(function (q, qi) {
            var ans = (q.del || q.unv)
              ? "सभी को अंक" 
              : "(" + letters[q.a] + ") " + erPaperText(
                  (q.o || [])[q.a] || "",
                  qEnOpts(q) ? qEnOpts(q)[q.a] : "", lang,
                  t.enOnly || q.enOnlyQ || q.hiMissing);
            return '<div class="key-cell"><b>Q.' + (qi + 1) + "</b> " + ans + "</div>";
          }).join("") + "</div>";
        } else {
          body += t.questions.map(function (q, qi) {
            var head = "";
            if (secs.length > 1) {
              for (var k = 0; k < secs.length; k++) {
                if (secs[k].from === qi) {
                  head = '<h2 class="sec">' + esc(secs[k].name) +
                    " (Q." + (secs[k].from + 1) + "–" + (secs[k].to + 1) + ")</h2>";
                }
              }
            }
            var single = t.enOnly || q.enOnlyQ || q.hiMissing;
            var enOpts = qEnOpts(q);
            var opts = (q.o || []).map(function (o, oi) {
              var mark = kind === "sol" && oi === q.a && !q.del && !q.unv;
              return '<li' + (mark ? ' class="right"' : "") + ">(" +
                letters[oi] + ") " +
                erPaperText(o, enOpts ? enOpts[oi] : "", lang, single) +
                optFigHtml(q, oi, lang, letters[oi]) +
                (mark ? " ✓" : "") + "</li>";
            }).join("");
            var h = head + '<div class="q"><p class="stem"><b>Q.' + (qi + 1) +
              "</b> " + erPaperText(q.q, qEn(q), lang, single) + "</p>" +
              stemFigHtml(q, lang);

            h += '<ol class="opts">' + opts + "</ol>";
            if (kind === "sol") h += detailedSolHtml(q, false, qEnExp(q), window.erUiLangPref === "en" ? "en" : "both");
            return h + "</div>";
          }).join("");
        }
        var base = String(location.href).split("#")[0];
        return "<!DOCTYPE html><html lang=\"hi\"><head><meta charset=\"utf-8\">" +
          "<base href=\"" + esc(base).replace(/"/g, "&quot;") + "\">" +
          "<title>" + esc(t.name) + " — " + title + " — ExamRankers</title>" +
          "<style>" +
          "@page{size:A4;margin:14mm 12mm;@bottom-center{content:\"ExamRankers — पेज \" counter(page) \" / \" counter(pages);font-size:10px;color:#555}}" +
          "body{font-family:system-ui,'Noto Sans Devanagari',sans-serif;color:#111;font-size:14px;line-height:1.55;margin:0}" +
          ".bar{position:sticky;top:0;background:#0b5cad;color:#fff;padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}" +
          ".bar button{background:#fff;color:#0b5cad;border:0;border-radius:8px;padding:8px 14px;font-size:14px;font-weight:700;cursor:pointer}" +
          ".page{max-width:820px;margin:0 auto;padding:18px 14px 40px}" +
          "header{text-align:center;border-bottom:2px solid #0b5cad;padding-bottom:10px;margin-bottom:14px}" +
          "header .brand{font-size:22px;font-weight:800;color:#0b5cad}" +
          "header h1{font-size:17px;margin:4px 0}" +
          "header .meta{font-size:13px;color:#333}" +
          ".sec{background:#e8f2fb;border:1px solid #bcd8f2;border-radius:8px;padding:6px 10px;font-size:15px;break-after:avoid}" +
          ".q{padding:10px 0;border-bottom:1px solid #ddd;break-inside:avoid}" +
          ".stem{margin:0 0 6px}" +
          ".opts{list-style:none;margin:0;padding:0 0 0 18px;display:grid;grid-template-columns:1fr 1fr;gap:2px 18px}" +
          ".opts li.right{font-weight:700;color:#0a6b2d}" +
          ".note{color:#a33;margin:2px 0}" +
          ".q-fig,.opt-img{max-width:100%;height:auto;display:block;margin:6px 0}" +
          ".key-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px 14px}" +
          ".key-cell{border:1px solid #ddd;border-radius:8px;padding:6px 9px;break-inside:avoid}" +
          ".sol{margin-top:8px}.sol-ans{font-weight:700;color:#0a6b2d}.sol-head{font-weight:700;margin-top:6px}" +
          "@media print{.bar{display:none}.page{padding:0;max-width:none}}" +
          "@media (max-width:560px){.opts{grid-template-columns:1fr}}" +
          "</style></head><body>" +
          '<div class="bar"><button type="button" onclick="window.print()">प्रिंट / PDF बनाओ</button>' +
          "<span>PDF के लिए प्रिंट में Save as PDF चुनो।</span></div>" +
          '<div class="page"><header><div class="brand">ExamRankers</div>' +
          "<h1>" + esc(t.name) + " — " + title + "</h1>" +
          '<div class="meta">सवाल: ' + t.questions.length + " · अंक: " +
          totalMarks + " · समय: " + t.minutes + " मिनट · अभी 100% फ्री</div></header>" +
          body + "</div></body></html>";
      }
      function erPrintPaper(testId, lang, kind) {
        var t = getTest(testId);
        if (!t || !t.questions || !t.questions.length) return false;
        var html = erPaperHtml(t, lang || "both", kind || "paper");
        /* Link audit (12 Dec 2026): print bhi isi tab mein — alag tab nahi.
           Chhupa iframe bana kar usi se print dialog khulta hai. */
        try {
          var oldFr = document.getElementById("er-print-frame");
          if (oldFr) oldFr.remove();
          var fr = document.createElement("iframe");
          fr.id = "er-print-frame";
          fr.setAttribute("aria-hidden", "true");
          fr.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
          document.body.appendChild(fr);
          var fd = fr.contentWindow.document;
          fd.open(); fd.write(html); fd.close();
          setTimeout(function () {
            try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) {}
          }, 700);
          return true;
        } catch (e) {}
        /* iframe na bane to wahi page file ki tarah download kar do */
        var blob = new Blob([html], { type: "text/html;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "ExamRankers-" + kind + ".html";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        return true;
      }
      /* अध्ययन योजना — कमज़ोर क्षेत्र पहले (11 Dec 2026):
         असली attempts की Accuracy से योजना का क्रम तय होता है।
         सिर्फ़ अपना डेटा — दूसरों का कोई आँकड़ा नहीं। */
      var ER_PLAN2 = 1;
      function planWeakMap() {
        var map = {};
        try {
          var st = dashStats(attempts || []);
          (st.groupList || []).forEach(function (g) {
            map[g.label] = g;
          });
        } catch (e) {}
        return map;
      }
      function planGroupLabel(c) {
        var subj = customSubjectOf(c);
        if (subj) return subj + " — " + customChapterOf(c);
        var ek = examKeyOf(c.id), title = ek;
        customExamList().forEach(function (e) {
          if (e.key === ek) title = e.title;
        });
        return title;
      }
      function planWeakAcc(c, map) {
        var g = map[planGroupLabel(c)];
        return g ? g.acc : null;
      }
      function planAttemptOf(id) {
        var list = attempts || [];
        for (var i = 0; i < list.length; i++) {
          if (list[i].testId === id) return list[i];
        }
        return null;
      }
      function planFocusLabel(f) {
        if (f === "new") return "सिर्फ़ नए टेस्ट";
        if (f === "balanced") return "संतुलित";
        return "कमज़ोर क्षेत्र पहले";
      }
      function planBuild(exam, days, per, focus) {
        focus = focus || erPlanDraft.focus || "weak";
        var map = planWeakMap();
        var pool = CATEGORIES.filter(function (c) {
          return examKeyOf(c.id) === exam;
        });
        function accOf(c) {
          var a = planWeakAcc(c, map);
          return a == null ? 65 : a;
        }
        function byWeak(a, b) {
          var da = planAttemptOf(a.id) ? 1 : 0;
          var db = planAttemptOf(b.id) ? 1 : 0;
          if (da !== db) return da - db;
          if (accOf(a) !== accOf(b)) return accOf(a) - accOf(b);
          return String(a.name).localeCompare(String(b.name), "hi");
        }
        var ordered;
        if (focus === "new") {
          ordered = pool.filter(function (c) {
            return !planAttemptOf(c.id);
          }).sort(byWeak);
          if (!ordered.length) ordered = pool.slice().sort(byWeak);
        } else if (focus === "balanced") {
          var sorted = pool.slice().sort(byWeak);
          var weakPart = sorted.filter(function (c) {
            return accOf(c) < 70 && !planAttemptOf(c.id);
          });
          var restPart = sorted.filter(function (c) {
            return weakPart.indexOf(c) < 0;
          });
          ordered = [];
          while (weakPart.length || restPart.length) {
            if (weakPart.length) ordered.push(weakPart.shift());
            if (restPart.length) ordered.push(restPart.shift());
          }
        } else {
          ordered = pool.slice().sort(byWeak);
        }
        /* दोहराव के लिए: दिए गए कमज़ोर टेस्ट पहले */
        var revPool = pool.filter(function (c) {
          var r = planAttemptOf(c.id);
          return r && (r.wrong || 0) > 0;
        }).sort(function (a, b) { return accOf(a) - accOf(b); });
        var plan = [], revDays = [], idx = 0, revIdx = 0;
        var usedMain = {};
        for (var d = 0; d < days; d++) {
          if (days >= 7 && (d + 1) % 7 === 0) {
            revDays.push(d);
            var revDay = [];
            while (revIdx < revPool.length && revDay.length < 3) {
              var rc = revPool[revIdx++];
              if (!usedMain[rc.id]) revDay.push(rc.id);
            }
            plan.push(revDay);
            continue;
          }
          var day = [], used = 0;
          while (idx < ordered.length && day.length < 4) {
            var c = ordered[idx];
            var mins = c.minutes || 30;
            if (day.length && used + mins > per) break;
            day.push(c.id); usedMain[c.id] = 1; used += mins; idx++;
            if (used >= per) break;
          }
          plan.push(day);
        }
        var title = exam;
        customExamList().forEach(function (e) {
          if (e.key === exam) title = e.title;
        });
        return { exam: exam, title: title, days: days, per: per,
          focus: focus, start: planDateStr(new Date()), plan: plan,
          revDays: revDays, done: {}, diag: diagPlanData(exam) };
      }
      function planRowDone(p, id, isRev) {
        if (isRev) return !!(p.done && p.done["rev:" + id]);
        return planIsDone(p, id);
      }
      function planTestRow(p, id, isRev) {
        var c = findCat(id);
        if (!c) return "";
        var done = planRowDone(p, id, isRev);
        var q = c.__eff != null ? c.__eff : c.questions.length;
        var att = planAttemptOf(id);
        var acc = planWeakAcc(c, planWeakMap());
        var badge = "";
        if (isRev) badge = "दोहराव";
        else if (acc != null && acc < 70) {
          badge = "कमज़ोर क्षेत्र · Accuracy " + acc + "%";
        } else if (!att) badge = "नया";
        else {
          var dn = (att.correct || 0) + (att.wrong || 0);
          badge = "दिया गया" + (dn
            ? " · Accuracy " + Math.round((att.correct || 0) * 100 / dn) + "%"
            : "");
        }
        var doneKey = isRev ? "rev:" + id : id;
        return '<div class="er-plan-row" style="display:flex;flex-wrap:wrap;' +
          'gap:8px;align-items:center;justify-content:space-between;' +
          'padding:10px 0;border-bottom:1px solid var(--line)">' +
          '<div style="flex:1 1 220px;min-width:0">' +
          (done ? "✓ " : "") + "<b>" + esc(c.name) + "</b><br>" +
          '<span class="num">' + q + "</span> सवाल · " +
          '<span class="num">' + (c.minutes || 30) + "</span> मिनट · " +
          esc(badge) + (done ? " · हो गया" : "") + "</div>" +
          '<span style="display:flex;gap:6px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-primary" data-plan-start="' +
          esc(id).replace(/"/g, "&quot;") + '">शुरू करो</button>' +
          '<button type="button" class="btn btn-ghost" data-plan-done="' +
          esc(doneKey).replace(/"/g, "&quot;") + '" aria-pressed="' +
          (done ? "true" : "false") + '">' +
          (done ? "हो गया ✓" : "हो गया") + "</button></span></div>";
      }
      function planIsRevDay(p, i) {
        if (p.revDays) return p.revDays.indexOf(i) >= 0;
        return p.days >= 7 && (i + 1) % 7 === 0;
      }
      function planDayHtml(p, i, todayIdx) {
        var d = planDayDate(p.start, i);
        var isRev = planIsRevDay(p, i);
        var label = "दिन " + (i + 1) + " · " + d.getDate() + "/" +
          (d.getMonth() + 1) + (i === todayIdx ? " · आज" : "") +
          (isRev ? " · दोहराव का दिन" : "");
        var ids = p.plan[i] || [];
        var inner;
        if (isRev && !ids.length) {
          inner = "<p>दोहराव का दिन — नया टेस्ट नहीं। कमज़ोर क्षेत्र देखकर " +
            "उन्हीं का अभ्यास करो।</p>" +
            '<p><button type="button" class="btn btn-primary" data-dash-open>' +
            "मेरी प्रगति देखो</button></p>";
        } else if (!ids.length) {
          inner = "<p>इस दिन के लिए टेस्ट नहीं बचा — हल्का दिन, पुराने " +
            "टेस्ट दोहरा लो।</p>";
        } else {
          inner = (isRev
            ? "<p>दोहराव का दिन — ये टेस्ट फिर से दो, सही जवाब और हल " +
              "हर सवाल के बाद दिखेगा।</p>"
            : "") +
            ids.map(function (id) {
              return planTestRow(p, id, isRev);
            }).join("") +
            (isRev
              ? '<p><button type="button" class="btn btn-ghost" data-dash-open>' +
                "मेरी प्रगति देखो</button></p>"
              : "");
        }
        inner += planDiagRowHtml(p, i, isRev);
        return '<section class="tb-card er-plan-day" aria-label="' + label +
          '" style="margin-bottom:12px' +
          (i === todayIdx ? ";outline:2px solid var(--accent,#0e7490)" : "") +
          '"><h3 style="margin:0 0 6px">' + label + "</h3>" + inner + "</section>";
      }
      function renderPlan() {
        erSaveView({ v: "plan" });
        if (!erRequireLogin(function () { renderPlan(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        setTabs("results");
        if (!erPlanDraft.focus) erPlanDraft.focus = "weak";
        var p = planLoad();
        var body;
        if (!p) {
          var exams = customExamList();
          if (!erPlanDraft.exam && exams.length) erPlanDraft.exam = exams[0].key;
          var opts = exams.map(function (e) {
            return '<option value="' + esc(e.key).replace(/"/g, "&quot;") + '"' +
              (e.key === erPlanDraft.exam ? " selected" : "") + ">" +
              esc(e.title) + " (" + e.tests + " टेस्ट)</option>";
          }).join("");
          function chips(group, vals, cur, suffix) {
            return vals.map(function (v) {
              return '<button type="button" class="er-cat-pill' +
                (cur === v ? " active" : "") + '" data-plan-chip="' + group +
                ":" + v + '" aria-pressed="' + (cur === v ? "true" : "false") +
                '">' + v + suffix + "</button>";
            }).join("");
          }
          var focusVals = [["weak", "कमज़ोर क्षेत्र पहले"],
            ["balanced", "संतुलित"], ["new", "सिर्फ़ नए टेस्ट"]];
          var focusChips = focusVals.map(function (f) {
            return '<button type="button" class="er-cat-pill' +
              (erPlanDraft.focus === f[0] ? " active" : "") +
              '" data-plan-focus="' + f[0] + '" aria-pressed="' +
              (erPlanDraft.focus === f[0] ? "true" : "false") + '">' +
              f[1] + "</button>";
          }).join("");
          var weakList = [];
          try {
            weakList = (dashStats(attempts || []).weak || [])
              .filter(function (g) { return g.acc < 70; }).slice(0, 3);
          } catch (e) {}
          var weakNote = weakList.length
            ? "<p>तुम्हारे कमज़ोर क्षेत्र: " + weakList.map(function (g) {
                return "<b>" + esc(g.label) + "</b> (Accuracy " + g.acc + "%)";
              }).join(" · ") + " — इनके टेस्ट योजना में पहले आएँगे।</p>"
            : "<p>टेस्ट देने के बाद कमज़ोर क्षेत्र अपने आप योजना में " +
              "पहले आने लगेगा।</p>";
          weakNote += diagPlanFormNote(erPlanDraft.exam);
          body = '<section class="tb-card" aria-label="अध्ययन योजना बनाओ">' +
            "<h2>अध्ययन योजना बनाओ</h2>" +
            "<p>परीक्षा, दिन और रोज़ का समय चुनो — रोज़ का काम तय हो जाएगा। " +
            "हर सातवाँ दिन दोहराव का होगा।</p>" + weakNote +
            '<label style="display:block;margin:14px 0 6px;font-weight:700" ' +
            'for="er-plan-exam">परीक्षा</label>' +
            '<select id="er-plan-exam" style="width:100%;padding:10px;' +
            'border-radius:10px;border:1px solid var(--line);' +
            'background:var(--card,#fff);color:inherit">' + opts + "</select>" +
            '<p style="margin:16px 0 6px;font-weight:700">कितने दिन</p>' +
            '<div class="er-cat-pills" role="group" aria-label="कितने दिन">' +
            chips("days", [7, 15, 30], erPlanDraft.days, " दिन") + "</div>" +
            '<p style="margin:16px 0 6px;font-weight:700">रोज़ कितना समय</p>' +
            '<div class="er-cat-pills" role="group" aria-label="रोज़ कितना समय">' +
            chips("per", [30, 60, 120], erPlanDraft.per, " मिनट") + "</div>" +
            '<p style="margin:16px 0 6px;font-weight:700">क्रम कैसा हो</p>' +
            '<div class="er-cat-pills" role="group" aria-label="क्रम कैसा हो">' +
            focusChips + "</div>" +
            '<p style="margin-top:18px"><button type="button" ' +
            'class="btn btn-primary" data-plan-create>योजना बनाओ</button></p>' +
            "</section>";
        } else {
          var todayIdx = planTodayIdx(p);
          var total = 0, doneN = 0, missed = [];
          p.plan.forEach(function (ids, i) {
            var isRev = planIsRevDay(p, i);
            ids.forEach(function (id) {
              total++;
              if (planRowDone(p, id, isRev)) doneN++;
              else if (i < todayIdx) missed.push({ id: id, isRev: isRev });
            });
          });
          var pct = total ? Math.round(doneN * 100 / total) : 0;
          var order = [todayIdx];
          for (var i = 0; i < p.plan.length; i++) {
            if (i !== todayIdx) order.push(i);
          }
          var missedHtml = missed.length
            ? '<section class="tb-card" aria-label="पिछला बचा काम" ' +
              'style="margin-bottom:12px;outline:2px solid #b45309">' +
              "<h3 style=\"margin:0 0 6px\">पिछला बचा काम (" +
              missed.length + " टेस्ट)</h3>" +
              "<p>पहले ये पूरे करो, फिर आज का काम।</p>" +
              missed.slice(0, 8).map(function (m) {
                return planTestRow(p, m.id, m.isRev);
              }).join("") + "</section>"
            : "";
          body = '<section class="tb-card" aria-label="मेरी अध्ययन योजना" ' +
            'style="margin-bottom:16px"><h2>मेरी अध्ययन योजना</h2>' +
            "<p><b>" + esc(p.title) + "</b> · " + p.days + " दिन · रोज़ " +
            p.per + " मिनट · " + esc(planFocusLabel(p.focus)) +
            " · आज दिन " + (todayIdx + 1) + "</p>" +
            planDiagHeadNote(p) + planDiagRefreshNote(p) +
            '<div style="height:10px;border-radius:99px;background:var(--line);' +
            'overflow:hidden;margin:8px 0" role="progressbar" aria-valuenow="' +
            pct + '" aria-valuemin="0" aria-valuemax="100" ' +
            'aria-label="योजना की प्रगति ' + pct + '%">' +
            '<div style="height:100%;width:' + pct +
            '%;background:var(--accent,#0e7490);border-radius:99px"></div></div>' +
            "<p>" + doneN + " / " + total + " टेस्ट हो गए (" + pct + "%) · " +
            (total - doneN) + " टेस्ट बचे</p>" +
            '<p style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-ghost" data-plan-shift>' +
            "आज से फिर शुरू करो</button>" +
            '<button type="button" class="btn btn-ghost" data-plan-clear>' +
            "योजना बदलो</button></p></section>" + missedHtml +
            order.map(function (i) {
              return planDayHtml(p, i, todayIdx);
            }).join("");
        }
        app.innerHTML =
          '<div class="wrap" style="max-width:760px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-plan-back>' +
          "← वापस जाएँ</button></p>" + body + "</div>";
        var planExamSel = document.getElementById("er-plan-exam");
        if (planExamSel) planExamSel.addEventListener("change", function () {
          erPlanDraft.exam = planExamSel.value;
          renderPlan();
        });
        window.scrollTo(0, 0);
      }

