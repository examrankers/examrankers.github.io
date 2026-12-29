/* ExamRankers Tutor Search v2 — apna Brain index (assets/tutor-index).
   Sirf poochha subject load hota hai. Roman Hindi aur Devanagari ek roop.
   Jawab source ke saath; na mile to null (KB / pakka nahi wala rasta). */
(function(){
"use strict";
var DEV={'अ':'a','आ':'aa','इ':'i','ई':'ee','उ':'u','ऊ':'oo','ऋ':'ri','ए':'e','ऐ':'ai','ओ':'o','औ':'au','क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ng','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'ny','ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'sh','ष':'sh','स':'s','ह':'h','ा':'aa','ि':'i','ी':'ee','ु':'u','ू':'oo','ृ':'ri','े':'e','ै':'ai','ो':'o','ौ':'au','ं':'n','ँ':'n','ः':'h','्':'','़':'','ॐ':'om'};
var STOP={hai:1,hain:1,ka:1,ki:1,ke:1,mein:1,me:1,par:1,se:1,aur:1,ya:1,ko:1,ne:1,bhi:1,ye:1,yah:1,woh:1,wo:1,the:1,a:1,an:1,is:1,are:1,of:1,to:1,in:1,on:1,for:1,and:1,or:1,kya:1,what:1,who:1,when:1,where:1,why:1,how:1,batao:1,bataiye:1,kaun:1,tha:1,thi:1,the2:1,kaise:1,kab:1,kahan:1,kyun:1,kitna:1,kitne:1};
function tokens(s){
 s=String(s||"").toLowerCase().split("").map(function(c){return DEV[c]||c;}).join("").replace(/[^a-z0-9 ]+/g," ");
 var out=[];
 s.split(/\s+/).forEach(function(w){
  w=w.replace(/(aa|ee|oo)/g,function(m){return m[0];}).replace(/ph/g,"f").replace(/v/g,"w").replace(/z/g,"j");
  if(STOP[w]||w.length<=2)return;
  if(w.length>3){w=w[0]+w.slice(1).replace(/[aeiou]/g,"");w=w.replace(/(.)\1+/g,"$1");}
  if(w.length>=2)out.push(w);
 });
 return out;
}
var SUBJECTS=[
 ["polity",/समविधान|संविधान|मौलिक|अधिकार|संसद|राष्ट्रपति|अनुच्छेद|samvidhan|constitution|maulik|adhikar|fundamental|sansad|parliament|rashtrapati|president|article|anuchhed|polity|lok sabha|rajya sabha|nyayapalika|judiciary/],
 ["history",/इतिहास|मुगल|अकबर|अशोक|गांधी|आंदोलन|history|itihaas|mughal|akbar|ashok|gandhi|andolan|freedom|azadi|samrajya|empire|pracheen|ancient|medieval|1857|plassey|battle|yuddh/],
 ["geography",/भूगोल|नदी|पर्वत|जलवायु|मानसून|राजधानी|geography|bhugol|nadi|river|parvat|mountain|jalvayu|climate|mausam chakra|monsoon|bharat ka|rajya|state|capital|rajdhani|samudra|ocean|dweep/],
 ["economy",/अर्थव्यवस्था|मुद्रा|महंगाई|बजट|economy|arthvyavastha|gdp|mudra|inflation|mahangai|rbi|bank|budget|kar|tax|vyapar|trade/],
 ["science",/विज्ञान|भौतिक|रसायन|जीव|कोशिका|परमाणु|ऊर्जा|science|vigyaan|physics|chemistry|biology|bhautik|rasayan|jeev|cell|koshika|atom|parmanu|energy|urja|prakash|light|gurutva|gravity|vitamin|rog|disease/],
 ["maths",/गणित|प्रतिशत|ब्याज|त्रिकोण|क्षेत्रफल|समीकरण|maths|ganit|pratishat|percent|byaj|interest|ank|number|trikon|triangle|kshetrafal|area|aayatan|volume|samikaran|equation|bhinn|fraction|anupat|ratio/],
 ["reasoning",/reasoning|tark|series|shrinkhala|coding|direction|disha|blood relation|rakta sambandh/],
 ["computer",/computer|internet|software|hardware|cpu|keyboard|programming|file|data|network/],
 ["english",/english|grammar|verb|noun|tense|vocab|synonym|antonym|idiom|preposition/],
 ["hindi",/hindi|vyakaran|sandhi|samas|muhavara|paryayvachi|vilom|ras|chhand|alankar/]
];
function detectSubject(q){
 var s=String(q||"").toLowerCase();
 for(var i=0;i<SUBJECTS.length;i++)if(SUBJECTS[i][1].test(s))return SUBJECTS[i][0];
 return "gk";
}
function fetchGz(url){
 return fetch(url).then(function(r){
  if(!r.ok)throw new Error(r.status);
  if(typeof DecompressionStream!=="undefined"&&r.body){
   var ds=new DecompressionStream("gzip");
   return new Response(r.body.pipeThrough(ds)).json();
  }
  return r.json();
 });
}
function create(base){
 var cache={};
 function loadSubject(sub){
  if(!cache[sub])cache[sub]=fetchGz(base+sub+"/index.json.gz").catch(function(){return null;});
  return cache[sub];
 }
 function search(question,en){
  var sub=detectSubject(question), toks=tokens(question);
  if(toks.length<1)return Promise.resolve(null);
  return loadSubject(sub).then(function(ix){
   if(!ix||!ix.idx)return null;
   var score={},matched={};
   toks.forEach(function(t){
    (ix.idx[t]||[]).forEach(function(p){
     score[p[0]]=(score[p[0]]||0)+1+Math.min(p[1],3)*0.3;
     matched[p[0]]=(matched[p[0]]||0)+1;
    });
   });
   var ranked=Object.keys(score).map(function(k){return [+k,score[k],matched[k]];})
    .filter(function(x){return x[2]>=Math.min(2,toks.length);})
    .sort(function(a,b){return b[1]-a[1];}).slice(0,3);
   if(!ranked.length)return null;
   var per=ix.per||500, files={};
   ranked.forEach(function(r){files[Math.floor(r[0]/per)]=1;});
   return Promise.all(Object.keys(files).map(function(f){
    var name="chunks-"+("00"+f).slice(-3)+".json.gz";
    return fetchGz(base+sub+"/"+name).then(function(c){return [f,c];}).catch(function(){return [f,[]];});
   })).then(function(parts){
    var byFile={};parts.forEach(function(p){byFile[p[0]]=p[1];});
    var lines=ranked.map(function(r){
     var c=(byFile[Math.floor(r[0]/per)]||[])[r[0]%per];
     return c?{t:c.t,s:c.s}:null;
    }).filter(Boolean);
    if(!lines.length)return null;
    var src=lines[0].s==="site-solutions"?(en?"ExamRankers own solutions":"ExamRankers के अपने solution"):lines[0].s;
    var body=lines.map(function(l){return l.t;}).join("\n\n").slice(0,1400);
    return (en?"From my own study notes ("+sub+"):\n":"मेरी अपनी पढ़ाई की जानकारी ("+sub+") से:\n")+body+
      "\n\n"+(en?"Source: ":"Source: ")+src;
   });
  }).catch(function(){return null;});
 }
 return {search:search,detectSubject:detectSubject,tokens:tokens};
}
window.ERSearch={create:create};
})();
