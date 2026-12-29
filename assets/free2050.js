/* ExamRankers free 2050 pack v995 (29 Dec 2026)
   Weak daily set card + Listen + small adaptive practice level.
   No server, no paid AI. Existing Daily Quiz / Mistake / Offline reused. */
(function(){
"use strict";
function $(s,r){return (r||document).querySelector(s)}
function txt(n){return n?(n.innerText||n.textContent||"").replace(/\s+/g," ").trim():""}
function mistakes(){try{var m=JSON.parse(localStorage.getItem("erMistakes")||"{}"),c=0;Object.keys(m).forEach(function(k){c+=Object.keys(m[k]||{}).length});return c}catch(e){return 0}}
function weakName(){try{if(window.erStreakWeak){var h={};erStreakWeak.SUBJECTS.forEach(function(s){try{h[s[0]]=JSON.parse(localStorage.getItem(s[0])||"[]")}catch(e){h[s[0]]=[]}});var w=erStreakWeak.weakTopics(h);if(w.length)return w[0].name+" ("+w[0].pct+"%)"}}catch(e){}return ""}
function clickText(re){var b=[].slice.call(document.querySelectorAll("button,a"));for(var i=0;i<b.length;i++){if(re.test(txt(b[i]))&&b[i].offsetParent!==null){b[i].click();return true}}return false}
function homeCard(){
 var hash=(location.hash||"").replace(/^#/,"");
 if(hash&&hash!=="home"&&hash!=="/")return;
 var app=document.getElementById("app");if(!app)return;
 var sig=mistakes()+"|"+weakName();
 var card=document.getElementById("er-weak-daily-card");
 if(card&&card.getAttribute("data-sig")===sig)return;
 if(!card){card=document.createElement("section");card.id="er-weak-daily-card";
  card.setAttribute("style","margin:14px 0;padding:16px;border:1.5px solid var(--line,#d7dee8);border-radius:16px;background:var(--surface,#fff)");}
 card.setAttribute("data-sig",sig);card.innerHTML="";
 var h=document.createElement("h2");h.textContent="Today's Weak Set";h.setAttribute("style","margin:0 0 6px;font-size:18px");card.appendChild(h);
 var p=document.createElement("p");p.setAttribute("style","margin:0 0 10px;opacity:.85");
 var w=weakName(),m=mistakes();
 p.textContent=(w?"Weak first: "+w+". ":"")+(m?m+" mistake questions saved. ":"")+"Daily 10-20 questions, mistake practice and offline test.";
 card.appendChild(p);
 [["Mistake Practice",function(){if(!clickText(/Mistake Practice|गलती.*अभ्यास|Mistakes/))location.hash="#/study"}],
  ["Daily Quiz",function(){var d=document.getElementById("er-daily-quiz")||$("[id*='daily']");if(d){d.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(function(){clickText(/Daily Quiz|शुरू/)},400)}else clickText(/Daily Quiz/)}],
  ["Offline Tests",function(){location.hash="#/offline"}],
  ["Adaptive Practice",function(){location.hash="#practice-centre"}]
 ].forEach(function(it){var b=document.createElement("button");b.type="button";b.textContent=it[0];
  b.setAttribute("style","margin:0 8px 8px 0;padding:10px 14px;border-radius:999px;border:1.5px solid var(--line,#d7dee8);background:var(--surface,#fff);font-weight:700;cursor:pointer");
  b.onclick=it[1];card.appendChild(b)});
 if(!card.parentNode){var s=document.getElementById("er-streak-card");
  if(s&&s.parentNode)s.parentNode.insertBefore(card,s.nextSibling);
  else{var hero=app.querySelector(".er-hero");if(hero&&hero.parentNode)hero.parentNode.insertBefore(card,hero.nextSibling);else app.insertBefore(card,app.firstChild)}}
}
/* Listen: question sunana, phone ki apni voice */
var speaking=false;
function speak(t){
 if(!("speechSynthesis" in window)){alert("Listen is not supported on this phone browser.");return}
 if(speaking){speechSynthesis.cancel();speaking=false;return}
 speechSynthesis.cancel();
 var u=new SpeechSynthesisUtterance(t.slice(0,900));
 u.lang=/[\u0900-\u097F]/.test(t)?"hi-IN":"en-IN";u.rate=.95;
 u.onend=u.onerror=function(){speaking=false};
 speaking=true;speechSynthesis.speak(u);
}
function listenBtn(){
 if(!/(#\/(test|solutions)|#practice-centre)/.test(location.hash||""))return;
 if(document.getElementById("er-listen-btn"))return;
 var q=$(".q-area,.er-stem,[class*='question'],main")||document.getElementById("app");
 if(!q)return;
 var b=document.createElement("button");b.id="er-listen-btn";b.type="button";b.textContent="🔊 Listen";
 b.setAttribute("style","position:fixed;right:14px;bottom:86px;z-index:9999;padding:10px 14px;border-radius:999px;border:0;background:#f5821f;color:#fff;font-weight:800;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer");
 b.onclick=function(){var el=$(".q-area,.er-stem,[class*='question']")||q;speak(txt(el))};
 document.body.appendChild(b);
}
/* Adaptive practice level: sahi par hard, galat par easy (sirf practice screen) */
var level=+(localStorage.getItem("erAdaptiveLevel")||1);var lastSig=""; /*0 easy 1 medium 2 hard*/
function adaptive(){
 if(!/#practice-centre/.test(location.hash||""))return;
 var bar=document.getElementById("er-adaptive-bar");
 if(!bar){bar=document.createElement("div");bar.id="er-adaptive-bar";
  bar.setAttribute("style","position:fixed;left:14px;bottom:86px;z-index:9999;padding:8px 12px;border-radius:999px;background:#141f4d;color:#fff;font-weight:700;font-size:13px");
  document.body.appendChild(bar)}
 bar.textContent="Adaptive: "+["Easy","Medium","Hard"][level];
}
document.addEventListener("click",function(e){
 if(!/#practice-centre/.test(location.hash||""))return;
 var t=txt(e.target.closest?e.target.closest("button,li,div"):e.target);
 setTimeout(function(){
  var body=txt(document.getElementById("app"));var sig=body.slice(0,300);if(sig===lastSig)return;lastSig=sig;
  if(/Correct|सही उत्तर|✓/.test(body)&&level<2){level++}
  else if(/Wrong|गलत|✗/.test(body)&&level>0){level--}
  else return;
  try{localStorage.setItem("erAdaptiveLevel",level)}catch(x){}
  adaptive();
 },350);
},true);
function tick(){try{homeCard();listenBtn();adaptive();
 if(!/(#\/(test|solutions)|#practice-centre)/.test(location.hash||"")){var b=document.getElementById("er-listen-btn");if(b)b.remove()}
 if(!/#practice-centre/.test(location.hash||"")){var a=document.getElementById("er-adaptive-bar");if(a)a.remove()}
}catch(e){}}
window.addEventListener("hashchange",function(){if(speaking&&window.speechSynthesis)speechSynthesis.cancel();speaking=false;setTimeout(tick,400)});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",tick);else tick();
setInterval(tick,1200);
})();
