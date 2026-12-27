/* ExamRankers app-lazy (13 Dec 2026 speed split): bookmark/
   mistake/report/goal/drill helper aur test-start click +
   intent-prefetch handler. app.js se alag hai taaki pehla page
   halka parse ho; idle par pehle se load hota hai, usse pehle
   ka click app.js ka capture stub dobara chalata hai, aur
   progress/click chain se pehle bhi pakki load hota hai.
   Naya bookmark/mistake/goal/drill sudhaar YAHIN karo. */

function bmKey(t, i) {

return { pid: (t && t.__srcId) || (t && t.id) || "",
qi: (t && t.__origIdx) ? t.__origIdx[i] : i };
}

function bmBadgeHtml(c) { return ""; }

/* Galti Notebook (11 Dec 2026): har test ke galat sawal apne-aap
         localStorage "erMistakes" me {paperId:{qIdx:{n,gap,due,last}}}
         sahejte hain — sirf isi browser me, dusre students ka koi data
         nahi. Spaced revision: galat = kal due; sahi karne par gap
         1->2->4->8->16 din, uske baad sawal notebook se hat jata hai
         (seekha hua). Home par card + per-paper / aaj-due drill
         (retryOnly — history me nahi jati). */

function mistLoad() { return {}; }
function mistSave(m) {
erLoadProgressTools(function (ok) {
if (ok && window.mistSave !== mistSaveStub) window.mistSave(m);
});
}
var mistSaveStub = mistSave;
function recordMistakes(t, r) {
erLoadProgressTools(function (ok) {
if (ok && window.recordMistakes !== recordMistakesStub)
window.recordMistakes(t, r);
});
}
var recordMistakesStub = recordMistakes;
function mistCounts() { return { total: 0, due: 0, map: {} }; }

var ER_REPORTS = 1;
function reportsList() { return []; }
function reportsRemove(testId, qi) {
erLoadProgressTools(function (ok) {
if (ok && window.reportsRemove !== reportsRemoveStub) {
window.reportsRemove(testId, qi); renderHome();
}
});
return false;
}
var reportsRemoveStub = reportsRemove;
function reportsClearAll() {
erLoadProgressTools(function (ok) {
if (ok && window.reportsClearAll !== reportsClearAllStub) {
window.reportsClearAll(); renderHome();
}
});
}
var reportsClearAllStub = reportsClearAll;
function reportsCopyText() { return ""; }
function reportsCopy(btn) {
erLoadProgressTools(function (ok) {
if (ok && window.reportsCopy !== reportsCopyStub)
window.reportsCopy(btn);
});
}
var reportsCopyStub = reportsCopy;
function reportsOpen(testId, qi) {
erLoadProgressTools(function (ok) {
if (ok && window.reportsOpen !== reportsOpenStub)
window.reportsOpen(testId, qi);
});
return true;
}
var reportsOpenStub = reportsOpen;

function erStudyCall(name, args, stub) {
erLoadHomeStudy(function (ok) {
var fn = window[name];
if (ok && fn && fn !== stub) fn.apply(null, args);
});
}
function startMistakeDrill() { erStudyCall("startMistakeDrill", arguments, startMistakeDrill); }
function startMistakeWhyDrill() { erStudyCall("startMistakeWhyDrill", arguments, startMistakeWhyDrill); }
function mistClearPaper() { erStudyCall("mistClearPaper", arguments, mistClearPaper); }
function goalSetFromForm() { erStudyCall("goalSetFromForm", arguments, goalSetFromForm); }
function erFocusStart() { erStudyCall("erFocusStart", arguments, erFocusStart); }
function erFocusToggle() { erStudyCall("erFocusToggle", arguments, erFocusToggle); }
function erFocusReset() { }
function recordDailyDone(t, r) {
if (!t || !t.dailyKey) return;
erStudyCall("recordDailyDone", arguments, recordDailyDone);
}

function goalLoad() {
try { var g = JSON.parse(localStorage.getItem("erGoal") || "null"); return (g && typeof g === "object" && g.date) ? g : null; } catch (e) { return null; }
}
function goalSave(g) { try { if (g) localStorage.setItem("erGoal", JSON.stringify(g)); else localStorage.removeItem("erGoal"); } catch (e) {} }

var erFlash = null;
function bmClearPaper(pid) {
erLoadProgressTools(function (ok) {
if (ok && window.bmClearPaper !== bmClearPaperStub)
window.bmClearPaper(pid);
});
}
var bmClearPaperStub = bmClearPaper;
function secTestBtnHtml(examKey, secName, sec) { return ""; }
function erFlashStart(pid) {
erLoadTools(function (ok) { if (ok) erFlashStart(pid); });
}
function startBookmarkDrill(pid) {
erLoadTools(function (ok) { if (ok) startBookmarkDrill(pid); });
}
function startBookmarkDrillSection(pid, secName) {
erLoadTools(function (ok) {
if (ok) startBookmarkDrillSection(pid, secName);
});
}
function startBookmarkDrillChapter(chapterKey) {
erLoadTools(function (ok) {
if (ok) startBookmarkDrillChapter(chapterKey);
});
}
function startDailyQuiz() {
erLoadTools(function (ok) { if (ok) startDailyQuiz(); });
}

document.addEventListener("click", function (e) {
var t = e.target;
if (!t || !t.closest) return;
if (t.id === "pause-modal" || t.id === "pause-confirm-modal") { unpauseTest(); return; }
if (t.classList && t.classList.contains("modal-overlay")) { t.hidden = true; return; }
if (t.closest("[data-fullscreen-btn]")) { toggleFullScreen(); return; }
if (t.closest("#btn-resume")) { unpauseTest(); return; }
if (t.closest("#btn-pause-confirm")) { confirmPauseTest(); return; }
if (t.closest("#btn-pause-cancel")) { unpauseTest(); return; }
if (t.closest("#btn-pause-tests")) { exitPausedToTests(); return; }
if (t.closest("#btn-pause")) { pauseTest(); return; }

var actBtn = t.closest("button,a");
if (actBtn && !actBtn.hasAttribute("data-start") &&
!actBtn.hasAttribute("data-resume") &&
!actBtn.hasAttribute("data-fresh")) {
for (var ai = 0; ai < actBtn.attributes.length; ai++) {
if (actBtn.attributes[ai].name.indexOf("data-") === 0) return;
}
}
var startAnc = t.closest("[data-start],[data-resume],[data-fresh]");
if (startAnc) {
var node = t;
while (node && node !== startAnc) {
if (node.attributes) {
for (var ni = 0; ni < node.attributes.length; ni++) {
if (node.attributes[ni].name.indexOf("data-") === 0) return;
}
}
node = node.parentElement;
}
}
var sb = t.closest("[data-start]");
if (sb && !sb.disabled) { renderInstructions(sb.getAttribute("data-start")); return; }
var rb = t.closest("[data-resume]");
var fb = rb ? null : t.closest("[data-fresh]");
var btn = rb || fb;
if (!btn || btn.disabled) return;
var testId = btn.getAttribute(rb ? "data-resume" : "data-fresh");
if (erLoggedIn) enterFullScreenAuto();
var oldText = btn.textContent;
btn.disabled = true;
btn.textContent = "खुल रहा है…";
setTimeout(function () {
if (rb) resumeTest(testId); else freshStart(testId);
if (btn.isConnected) { btn.disabled = false; btn.textContent = oldText; }
}, 30);
});

var erIntentDone = {};
function erIntentOk() {
try {
var c = navigator.connection;
if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || "")))
return false;
} catch (e) {}
return true;
}
function erIntentWarm(el) {
if (!el || el.disabled || !erIntentOk()) return;
var tb = el.closest ? el.closest("[data-start],[data-resume],[data-fresh]") : null;
if (tb) {
if (typeof erLoggedIn !== "undefined" && !erLoggedIn) return;
var id = tb.getAttribute("data-start") ||
tb.getAttribute("data-resume") ||
tb.getAttribute("data-fresh");
if (!id || erIntentDone["t:" + id]) return;
erIntentDone["t:" + id] = 1;
ensureTestData(id, function () {});
erLoadTestUi(function () {});
return;
}
var tool = el.closest ? el.closest(
"[data-plan-open],[data-dash-open],[data-qs-open-page]," +
"[data-custom-open],[data-diag-open],[data-syllabus-open]," +
"[data-daily],[data-bm-flash],[data-pyq-analysis]") : null;
if (tool) {
if (typeof erLoggedIn !== "undefined" && !erLoggedIn) return;
if (erIntentDone.tools) return;
erIntentDone.tools = 1;
erLoadTools(function () {});
return;
}
var a = el.closest ? el.closest("a[href]") : null;
if (a) {
var href = a.getAttribute("href") || "";
if (!/^[a-z0-9-]+\.html(#.*)?$/i.test(href)) return;
var page = href.split("#")[0];
if (page === location.pathname.split("/").pop()) return;
if (erIntentDone["p:" + page]) return;
erIntentDone["p:" + page] = 1;
var l = document.createElement("link");
l.rel = "prefetch"; l.setAttribute("as", "document"); l.href = page;
document.head.appendChild(l);
}
}
var erIntentTimer = null, erIntentEl = null;
document.addEventListener("pointerover", function (e) {
if (e.pointerType && e.pointerType !== "mouse") return;
var el = e.target;
if (!el || !el.closest) return;
var hit = el.closest("[data-start],[data-resume],[data-fresh]," +
"[data-plan-open],[data-dash-open],[data-qs-open-page]," +
"[data-custom-open],[data-diag-open],[data-syllabus-open]," +
"[data-daily],[data-bm-flash],[data-pyq-analysis],a[href]");
if (!hit || hit === erIntentEl) return;
erIntentEl = hit;
if (erIntentTimer) clearTimeout(erIntentTimer);
erIntentTimer = setTimeout(function () {
erIntentTimer = null; erIntentWarm(hit);
}, 90);
}, { passive: true });
document.addEventListener("pointerout", function (e) {
if (erIntentEl && e.target === erIntentEl &&
!(e.relatedTarget && erIntentEl.contains(e.relatedTarget))) {
erIntentEl = null;
if (erIntentTimer) { clearTimeout(erIntentTimer); erIntentTimer = null; }
}
}, { passive: true });
document.addEventListener("focusin", function (e) {
erIntentWarm(e.target);
});

document.addEventListener("pointerdown", function (e) {
erIntentWarm(e.target);
}, { passive: true });
document.addEventListener("keydown", function (e) {
if (e.key !== "Escape") return;
var openModal = document.querySelector(".modal-overlay:not([hidden])");
if (openModal && openModal.id !== "pause-modal" && openModal.id !== "pause-confirm-modal") { openModal.hidden = true; return; }
if (session && session.paused) unpauseTest();
else if (fsOn && !fsElement()) toggleFullScreen();
});
