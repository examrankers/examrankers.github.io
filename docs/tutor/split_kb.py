#!/usr/bin/env python3
"""ExamRankers tutor KB ko subject/topic shard mein todo.

Input: monolith tutor-kb.js (window.ER_KB concat array) YA entries JSON.
Output dir mein:
  tutor-kb.js          chhoti core file (pehle 8 Ram/RAM entry + manifest)
  tutor-kb/<subject>-<topic>-<n>.js   shard, har ek ~120 entry
  tutor-kb/idx-<bucket>.js            phrase index, pehle akshar ke hisaab se

Shard format: ER_KB_SHARD("history-ancient-0",[[origId,"keys|...","hi","en"],...])
Index format: ER_KB_IDX("a",{"phrase":[[entryId,shardIdx],...],...})

Future batch: naye topic entries JSON mein jodkar poora split dobara chalao
(monolith wapas mat banao). Entries preserve hote hain, origId order same.
"""
import json, os, re, sys, gzip

CORE_N = 8
SHARD_SIZE = 120

# subject -> [(topic, [keyword...]), ...]  keyword keys+answer mein dhoondha jata hai
RULES = [
 ("maths", [
   ("percentage", ["percentage","pratishat","प्रतिशत","percent"]),
   ("profit-loss", ["profit","loss","labh","hani","लाभ","हानि","discount","chhoot","छूट"]),
   ("interest", ["interest","byaj","ब्याज","compound","simple interest","chakravriddhi"]),
   ("ratio", ["ratio","anupat","अनुपात","proportion","samanupat"]),
   ("average", ["average","ausat","औसत","mean","median","mode","madhyika"]),
   ("speed-time", ["speed","chaal","चाल","train","distance","doori","दूरी","boat","stream","naav"]),
   ("time-work", ["time and work","samay aur kaam","कार्य","efficiency","pipe","cistern","tank"]),
   ("algebra", ["algebra","beejganit","बीजगणित","equation","samikaran","समीकरण","polynomial","quadratic"]),
   ("geometry", ["geometry","jyamiti","ज्यामिति","triangle","tribhuj","त्रिभुज","circle","vritt","वृत्त","angle","kon","कोण","quadrilateral","chaturbhuj"]),
   ("trigonometry", ["trigonometry","trikonmiti","त्रिकोणमिति","sin ","cos ","tan ","sine","cosine"]),
   ("mensuration", ["mensuration","kshetrafal","क्षेत्रफल","volume","aayatan","आयतन","perimeter","parimap","surface area"]),
   ("number", ["number system","sankhya","संख्या","prime","abhajya","अभाज्य","hcf","lcm","mahattam","laghuttam","divisibility","vibhajyata","fraction","bhinn","भिन्न","decimal","dashamlav","surd","indices","ghatank"]),
   ("arithmetic", ["mixture","mishran","मिश्रण","alligation","partnership","sajhedari","ages","aayu","आयु","series","shreni","श्रेणी","ap ","gp ","progression"]),
 ]),
 ("reasoning", [
   ("series", ["series","shrinkhala","श्रृंखला","number series","letter series"]),
   ("coding", ["coding","decoding","code language","sanket"]),
   ("blood-relation", ["blood relation","rakt sambandh","रक्त संबंध","family tree"]),
   ("direction", ["direction","disha","दिशा","north","south","east","west","uttar","dakshin","poorab","pashchim"]),
   ("seating", ["seating","baithak","बैठक","arrangement","vyavastha","puzzle"]),
   ("syllogism", ["syllogism","nyay","kathan","statement","conclusion","nishkarsh"]),
   ("analogy", ["analogy","sadrishya","सादृश्य","similarity"]),
   ("classification", ["classification","vargikaran","वर्गीकरण","odd one","alag"]),
   ("dice-cube", ["dice","pasa","पासा","cube","ghan","घन"]),
   ("mirror-water", ["mirror","darpan","दर्पण","water image","pratibimb"]),
   ("calendar-clock", ["calendar","calender","clock","ghadi","घड़ी","day","din","vaar"]),
   ("inequality", ["inequality","asamanta","असमानता","order","ranking","kram"]),
   ("venn", ["venn","diagram","aakriti","आकृति"]),
 ]),
 ("history", [
   ("ancient", ["ancient","prachin","प्राचीन","indus","sindhu","सिंधु","vedic","vaidik","maurya","मौर्य","gupta","गुप्त","ashoka","अशोक","harappa","mohenjo","buddh","jain","mahajanapada","sangam","chola","satavahana","kushana","kanishka","harsha","हर्ष","pala","pratihara","rashtrakuta","chalukya","pallava","vijayanagara","bahmani"]),
   ("medieval", ["medieval","madhyakaal","मध्यकाल","sultanate","sultan","सल्तनत","mughal","मुग़ल","मुगल","akbar","अकबर","babur","humayun","jahangir","shah jahan","aurangzeb","shivaji","शिवाजी","maratha","मराठा","rajput","delhi sultanate","khilji","tughlaq","lodi","sher shah","bhakti","sufi","saint","sant "]),
   ("modern", ["modern india","adhunik","आधुनिक","british","angrez","अंग्रेज़","east india","plassey","buxar","revolt","vidroh","विद्रोह","1857","freedom","swatantrata","स्वतंत्रता","gandhi","गांधी","nehru","नेहरू","congress","कांग्रेस","partition","vibhajan","विभाजन","independence","azadi","आज़ादी","non cooperation","civil disobedience","quit india","bharat chhodo","swadeshi","partition of bengal","jallianwala","जलियांवाला","dandi","khilafat","home rule","satyagraha","सत्याग्रह","ambedkar","अंबेडकर","subhas","bose","bhagat singh","भगत सिंह","tilak","तिलक","gokhale","naoroji","vivekananda","विवेकानंद","raja ram mohan","dayananda","phule","periyar"]),
   ("world", ["world war","vishwa yuddh","विश्व युद्ध","french revolution","russian revolution","industrial revolution","renaissance","cold war","united nations","sanyukt rashtra"]),
   ("culture-art", ["temple","mandir","मंदिर","architecture","vastukala","painting","chitra","dance","nritya","नृत्य","music","sangeet","संगीत","literature","sahitya","साहित्य","book","author","lekhak","लेखक","poet","kavi","कवि","festival","tyohar","त्योहार","heritage","dharohar"]),
 ]),
 ("geography", [
   ("rivers", ["river","nadi","नदी","ganga","गंगा","yamuna","brahmaputra","godavari","krishna","kaveri","narmada","tapi","mahanadi","sindhu","dam","bandh","बांध","lake","jheel","झील","waterfall","jharna"]),
   ("mountains", ["mountain","parvat","पर्वत","himalaya","हिमालय","peak","choti","चोटी","pass","darra","दर्रा","plateau","pathar","पठार","plain","maidan","मैदान","desert","registan","रेगिस्तान","island","dweep","द्वीप","coast","tat","तट","peninsula","prayadweep"]),
   ("climate", ["climate","jalvayu","जलवायु","monsoon","mansoon","मानसून","rainfall","varsha","वर्षा","season","mausam","मौसम","temperature","tapman","तापमान","wind","hawa","हवा","cyclone","chakravat","चक्रवात","el nino","la nina"]),
   ("soil-agriculture", ["soil","mitti","मिट्टी","agriculture","krishi","कृषि","crop","fasal","फ़सल","kharif","rabi","irrigation","sinchai","सिंचाई","fertilizer","urvarak"]),
   ("minerals-industry", ["mineral","khanij","खनिज","coal","koyla","कोयला","iron","loha","लोहा","petroleum","tel ","industry","udyog","उद्योग","steel","ispat","power plant","bijli ghar","port","bandargah","बंदरगाह"]),
   ("india-general", ["india","bharat","भारत","state","rajya","राज्य","capital","rajdhani","राजधानी","district","jila","ज़िला","population","jansankhya","जनसंख्या","census","janganana","जनगणना","area","kshetra","क्षेत्र","border","seema","सीमा","neighbour","padosi"]),
   ("world", ["world","vishwa","विश्व","country","desh","देश","continent","mahadweep","महाद्वीप","ocean","mahasagar","महासागर","sea","sagar","सागर","strait","jal-sandhi","canal","nahar","नहर","latitude","akshansh","अक्षांश","longitude","deshantar","देशांतर","equator","bhoomadhya","tropic","kark","makar"]),
   ("environment", ["environment","paryavaran","पर्यावरण","pollution","pradushan","प्रदूषण","forest","van","वन","wildlife","vanyajeev","national park","rashtriya udyan","biosphere","climate change","global warming","ozone","biodiversity","jaiv vividhta"]),
 ]),
 ("polity", [
   ("constitution", ["constitution","samvidhan","संविधान","preamble","prastavna","प्रस्तावना","article","anuchhed","अनुच्छेद","amendment","sanshodhan","संशोधन","schedule","anusuchi","अनुसूची","constituent assembly","samvidhan sabha"]),
   ("rights", ["fundamental right","maulik adhikar","मौलिक अधिकार","directive principle","nirdeshak","duty","kartavya","कर्तव्य","writ","yachika","right to","adhikar","अधिकार"]),
   ("parliament", ["parliament","sansad","संसद","lok sabha","लोक सभा","rajya sabha","राज्य सभा","speaker","adhyaksh","bill","vidheyak","विधेयक","session","satra","सत्र","committee","samiti","समिति"]),
   ("president-govt", ["president","rashtrapati","राष्ट्रपति","prime minister","pradhan mantri","प्रधानमंत्री","vice president","up-rashtrapati","governor","rajyapal","राज्यपाल","chief minister","mukhya mantri","मुख्यमंत्री","cabinet","mantrimandal","मंत्रिमंडल","council of ministers"]),
   ("judiciary", ["judiciary","nyaypalika","न्यायपालिका","supreme court","sarvochch nyayalaya","सर्वोच्च न्यायालय","high court","uchch nyayalaya","chief justice","mukhya nyayadhish","judge","nyayadhish"]),
   ("election", ["election","chunav","चुनाव","election commission","chunav aayog","voting","matdan","मतदान","voter","matdata","मतदाता","party","dal","दल","defection","dal-badal"]),
   ("local-body", ["panchayat","पंचायत","municipal","nagar palika","नगर पालिका","local body","sthaniya","73rd","74th","gram sabha","sarpanch"]),
   ("bodies", ["commission","aayog","आयोग","cag","niti aayog","upsc","ssc","railway board","finance commission","vitt aayog","human rights","manav adhikar","lokpal","cbi","ed ","vigilance"]),
   ("federal", ["federal","sanghiya","संघीय","centre-state","kendra-rajya","union list","state list","concurrent","samvarti","emergency","aapatkaal","आपातकाल","president rule","rashtrapati shasan"]),
 ]),
 ("economy", [
   ("banking", ["bank","बैंक","rbi","reserve bank","repo","reverse repo","crr","slr","npa","loan","rin","ऋण","credit","saakh","साख","monetary policy","maudrik"]),
   ("gdp-growth", ["gdp","gnp","growth","vriddhi","वृद्धि","national income","rashtriya aay","per capita","prati vyakti","inflation","mudrasphiti","मुद्रास्फीति","deflation","price index","moolya suchkank","wpi","cpi"]),
   ("budget-tax", ["budget","bajat","बजट","tax","kar","कर","gst","income tax","aay kar","fiscal","rajkoshiya","राजकोषीय","deficit","ghata","घाटा","subsidy","anudaan"]),
   ("poverty-employment", ["poverty","garibi","गरीबी","unemployment","berozgari","बेरोज़गारी","employment","rozgar","रोज़गार","scheme","yojana","योजना","mgnrega","jan dhan","pm ","pradhan mantri yojana"]),
   ("market-trade", ["market","bazaar","बाज़ार","share","stock","sensex","nifty","sebi","trade","vyapar","व्यापार","export","niryaat","निर्यात","import","aayaat","आयात","wto","imf","world bank","vishwa bank","currency","mudra","मुद्रा","rupee","rupaya","रुपया","dollar"]),
   ("sectors", ["sector","kshetra","primary","prathmik","secondary","dwitiya","tertiary","seva kshetra","industry","udyog","msme","startup","make in india","atmanirbhar"]),
 ]),
 ("physics", [
   ("motion", ["motion","gati","गति","velocity","veg","वेग","acceleration","tvaran","त्वरण","force","bal","बल","newton","न्यूटन","friction","gharshan","घर्षण","momentum","sanveg","संवेग","gravity","gurutva","गुरुत्व","gravitation","projectile","circular motion","work","kaarya","energy","urja","ऊर्जा","power","shakti","शक्ति"]),
   ("light", ["light","prakash","प्रकाश","mirror","darpan","दर्पण","lens","lens","refraction","apvartan","अपवर्तन","reflection","paravartan","परावर्तन","prism","spectrum","varn","वर्ण","rainbow","indradhanush"]),
   ("sound", ["sound","dhwani","ध्वनि","frequency","aavritti","आवृत्ति","wavelength","tarang","तरंग","echo","pratidhwani","ultrasound","decibel","vibration","kampan"]),
   ("electricity", ["electric","vidyut","विद्युत","current","dhaara","धारा","voltage","volt","resistance","pratirodh","प्रतिरोध","ohm","circuit","paripath","परिपथ","battery","cell","magnet","chumbak","चुंबक","electromagnetic","generator","motor","transformer","fuse","earthing"]),
   ("heat", ["heat","ushma","ऊष्मा","temperature","tapman","तापमान","thermometer","celsius","fahrenheit","kelvin","expansion","prasaar","conduction","convection","radiation","vikiran"]),
   ("units-measurement", ["unit","ikaai","इकाई","si unit","measurement","maap","माप","mass","dravyaman","द्रव्यमान","weight","bhaar","भार","density","ghanatva","घनत्व","pressure","daab","दाब","scalar","vector","sadish","adish"]),
   ("modern", ["atom","parmanu","परमाणु","nucleus","nabhik","electron","proton","neutron","radioactiv","vikiran","x-ray","laser","semiconductor","ardhchalak","relativity","quantum"]),
 ]),
 ("chemistry", [
   ("elements-periodic", ["element","tattva","तत्व","periodic","aavart","आवर्त","atomic number","parmanu sankhya","atomic mass","symbol","sanket","metal","dhaatu","धातु","non-metal","adhaatu","alloy","mishra dhaatu","ore","ayask"]),
   ("compounds-acid-base", ["acid","aml","अम्ल","base","kshar","क्षार","ph ","salt","lavan","लवण","compound","yaugik","यौगिक","molecule","anu","अणु","formula","sutra","सूत्र","chemical","rasayanik","रासायनिक","reaction","abhikriya","अभिक्रिया","oxidation","upchayan","reduction","apchayan","catalyst","utprerak"]),
   ("gases-water", ["gas","gais","oxygen","hydrogen","carbon","co2","nitrogen","water","paani","पानी","h2o","hard water","soft water","air","vayu","वायु","atmosphere","vayumandal"]),
   ("organic", ["organic","karbanik","कार्बनिक","hydrocarbon","methane","ethane","alcohol","alkohol","petroleum","fuel","indhan","ईंधन","coal","koyla","plastic","polymer","bahulak","soap","sabun","detergent","fertilizer","urvarak","pesticide"]),
   ("everyday", ["rust","jang","जंग","corrosion","sanksaran","baking soda","washing soda","bleaching","plaster","cement","glass","kaanach","काँच","fibre","resha","रेशा","nylon","rayon","paint","dye","rang"]),
 ]),
 ("biology", [
   ("cell", ["cell","koshika","कोशिका","mitochondria","dna","rna","chromosome","gunsutra","गुणसूत्र","gene","jeen","nucleus","kendrak","ribosome","chloroplast","tissue","ootak","ऊतक"]),
   ("human-body", ["body","shareer","शरीर","sharir","blood","rakt","रक्त","heart","hriday","हृदय","brain","mastishk","मस्तिष्क","lung","fefd","फेफड़","kidney","gurda","गुर्दा","liver","yakrit","यकृत","bone","haddi","हड्डी","muscle","manspeshi","मांसपेशी","nerve","tantrika","hormone","enzyme","vitamin","protein","carbohydrate","fat","vasa","digestion","paachan","पाचन","respiration","shwasan","श्वसन","circulation","parisanchran","excretion","utsarjan","reproduction","prajanan","प्रजनन"]),
   ("plant", ["plant","paudha","पौधा","photosynthesis","prakash sanshleshan","प्रकाश संश्लेषण","leaf","patti","पत्ती","root","jad","जड़","stem","tana","तना","flower","phool","फूल","seed","beej","बीज","pollination","paragan","परागण","transpiration","vashpotsarjan"]),
   ("disease-health", ["disease","rog","रोग","bimari","बीमारी","virus","vishanu","विषाणु","bacteria","jeevanu","जीवाणु","infection","sankraman","संक्रमण","vaccine","teeka","टीका","immunity","pratiraksha","प्रतिरक्षा","malaria","dengue","tb ","tuberculosis","cancer","diabetes","madhumeh","मधुमेह","aids","hiv","covid","polio","cholera","haiza"]),
   ("evolution-classification", ["evolution","vikaas","विकास","darwin","species","prajaati","प्रजाति","classification","vargikaran","animal","jantu","जंतु","mammal","stanpayi","स्तनपायी","bird","pakshi","पक्षी","fish","machli","मछली","insect","keet","कीट","microorganism","sukshmajeev"]),
   ("nutrition-food", ["nutrition","poshan","पोषण","food","bhojan","भोजन","diet","aahar","आहार","mineral","khanij","calcium","iron","iodine","deficiency","kami","कमी"]),
 ]),
 ("english", [
   ("grammar-tense", ["tense","present","past","future","verb","kriya","subject verb","agreement"]),
   ("voice-narration", ["voice","active","passive","narration","direct speech","indirect","reported speech"]),
   ("parts-of-speech", ["noun","pronoun","adjective","adverb","preposition","conjunction","interjection","article","determiner"]),
   ("vocabulary", ["synonym","antonym","meaning","shabdarth","one word","idiom","muhavra","phrase","vocabulary","spelling","homophone"]),
   ("sentence", ["sentence","vakya","clause","error","correction","fill in","blank","cloze","comprehension","passage","para jumble","rearrange"]),
 ]),
 ("hindi", [
   ("vyakaran", ["sangya","संज्ञा","sarvnaam","सर्वनाम","visheshan","विशेषण","kriya","क्रिया","kaal","काल","ling","लिंग","vachan","वचन","karak","कारक","sandhi","संधि","samaas","समास","upsarg","उपसर्ग","pratyay","प्रत्यय","vyaakaran","व्याकरण"]),
   ("shabd", ["paryayvachi","पर्यायवाची","vilom","विलोम","muhavra","मुहावरा","lokokti","लोकोक्ति","shabd","शब्द","tatsam","tadbhav","deshaj","videshi","anekarthi","ekarthi"]),
   ("sahitya", ["ras","रस","chhand","छंद","alankar","अलंकार","kavi","कवि","lekhak","लेखक","sahitya","साहित्य","bhakti kaal","reeti kaal","aadhunik kaal","premchand","प्रेमचंद","tulsidas","kabir","कबीर","surdas","nirala","pant","mahadevi"]),
   ("varn-bhasha", ["varn","वर्ण","swar","स्वर","vyanjan","व्यंजन","bhasha","भाषा","lipi","लिपि","devanagari","देवनागरी","hindi diwas","rajbhasha","राजभाषा"]),
 ]),
 ("computer", [
   ("basics", ["computer","कंप्यूटर","hardware","software","cpu","ram","rom","memory","storage","input","output","device","monitor","keyboard","mouse","printer"]),
   ("internet", ["internet","इंटरनेट","website","web","email","ईमेल","browser","search engine","google","online","network","server","cloud","wifi","wi-fi","url","http","domain"]),
   ("ms-office", ["excel","word","powerpoint","ms office","spreadsheet","shortcut","ctrl","function key"]),
   ("programming", ["programming","program","code","coding","python","java","c++","html","language","bhasha","binary","बाइनरी","bit","byte","algorithm"]),
   ("security", ["cyber","security","suraksha","सुरक्षा","virus","malware","password","पासवर्ड","hacking","phishing","firewall","antivirus"]),
   ("data-file", ["file","folder","data","डेटा","database","operating system","windows","linux","android","app","application"]),
 ]),
 ("bihar", [
   ("bihar-general", ["bihar","बिहार","patna","पटना","gaya","nalanda","नालंदा","vaishali","वैशाली","mithila","मिथिला","magadh","मगध","bhojpuri","भोजपुरी","maithili","मैथिली","magahi","champaran","चंपारण","sonepur","rajgir","bodh gaya","बोध गया"]),
 ]),
 ("sports-awards", [
   ("sports", ["sport","khel","खेल","cricket","क्रिकेट","football","hockey","हॉकी","olympic","ओलंपिक","asian games","commonwealth","world cup","ipl","tennis","badminton","kabaddi","wrestling","kushti","कुश्ती","boxing","athletics","player","khiladi","खिलाड़ी","stadium","trophy","cup "]),
   ("awards", ["award","puraskar","पुरस्कार","bharat ratna","भारत रत्न","padma","nobel","नोबेल","oscar","national film","sahitya akademi","jnanpith","ज्ञानपीठ","arjuna","dronacharya","khel ratna"]),
 ]),
 ("culture-religion", [
   ("religion", ["ram","राम","sita","सीता","krishna","कृष्ण","mahabharata","महाभारत","ramayana","रामायण","gita","गीता","veda","वेद","upanishad","उपनिषद","purana","पुराण","buddha","बुद्ध","mahavir","महावीर","guru nanak","गुरु नानक","islam","muslim","christian","sikh","सिख","jain","जैन","hindu","हिंदू","temple","mandir","मंदिर","mosque","masjid","मस्जिद","church","gurudwara"]),
   ("festival", ["festival","tyohar","त्योहार","diwali","दीवाली","holi","होली","eid","ईद","christmas","क्रिसमस","chhath","छठ","durga puja","navratri","नवरात्रि","raksha bandhan","janmashtami","जन्माष्टमी"]),
 ]),
 ("exam", [
   ("exam-info", ["exam","pariksha","परीक्षा","ssc","railway","rrb","bpsc","upsc","banking","ibps","defence","nda","cds","afcat","police","tet","ctet","syllabus","pathyakram","पाठ्यक्रम","cutoff","cut off","result","parinaam","परिणाम","admit card","form","application","vacancy","bharti","भर्ती","taiyari","तैयारी","preparation","mock","pyq","previous year"]),
 ]),
]

def classify(entry):
    keys = entry[0].lower()
    ans = (entry[1] or "")[:400].lower()
    text = keys + " " + ans
    best = None; best_score = 0
    for subj, topics in RULES:
        for topic, kws in topics:
            score = 0
            for kw in kws:
                if kw in keys: score += 3
                elif kw in text: score += 1
            if score > best_score:
                best_score = score; best = (subj, topic)
    if best and best_score >= 3:
        return best
    return ("general", "general")

def bucket_of(phrase):
    c = phrase[0] if phrase else "?"
    if "a" <= c <= "z": return c
    if c.isdigit(): return "0"
    if "\u0900" <= c <= "\u097f": return "hi1" if ord(c) < 0x92a else "hi2"
    return "x"

def load_entries(path):
    if path.endswith(".json"):
        return json.load(open(path, encoding="utf8"))
    src = open(path, encoding="utf8").read()
    m = re.search(r"concat\((\[.*\])\)\s*;?\s*$", src, re.S)
    if not m:
        m = re.search(r"window\.ER_KB\s*=\s*(\[.*\])\s*;?\s*$", src, re.S)
    if not m:
        raise SystemExit("entries nahi mile: " + path)
    return json.loads(m.group(1))

def js_str(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":"))

def split(entries, outdir, version):
    os.makedirs(os.path.join(outdir, "tutor-kb"), exist_ok=True)
    core = entries[:CORE_N]
    rest = entries[CORE_N:]
    groups = {}
    for i, e in enumerate(rest):
        subj, topic = classify(e)
        groups.setdefault((subj, topic), []).append((CORE_N + i, e))
    shards = []          # (name, [(origId, entry), ...])
    entry_shard = {}     # origId -> shard idx
    for (subj, topic) in sorted(groups):
        items = groups[(subj, topic)]
        for n in range(0, len(items), SHARD_SIZE):
            chunk = items[n:n + SHARD_SIZE]
            name = f"{subj}-{topic}-{n // SHARD_SIZE}"
            idx = len(shards)
            shards.append((name, chunk))
            for orig_id, _ in chunk:
                entry_shard[orig_id] = idx
    # shard files
    shard_sizes = []
    for name, chunk in shards:
        data = [[oid, e[0], e[1], e[2] if len(e) > 2 else ""] for oid, e in chunk]
        body = f'ER_KB_SHARD("{name}",{js_str(data)});\n'
        p = os.path.join(outdir, "tutor-kb", name + ".js")
        open(p, "w", encoding="utf8").write(body)
        shard_sizes.append((name, len(chunk), len(body.encode("utf8")),
                            len(gzip.compress(body.encode("utf8"), 9))))
    # phrase index buckets
    buckets = {}
    seen = set()
    for i, e in enumerate(entries):
        if i < CORE_N:
            continue
        for raw in str(e[0]).split("|"):
            phrase = " ".join(raw.strip().lower().split())
            if len(phrase) < 3:
                continue
            key = (phrase, i)
            if key in seen:
                continue
            seen.add(key)
            buckets.setdefault(bucket_of(phrase), {}).setdefault(phrase, []).append(
                [i, entry_shard[i]])
    idx_sizes = []
    for b in sorted(buckets):
        body = f'ER_KB_IDX("{b}",{js_str(buckets[b])});\n'
        p = os.path.join(outdir, "tutor-kb", f"idx-{b}.js")
        open(p, "w", encoding="utf8").write(body)
        idx_sizes.append((b, len(buckets[b]), len(body.encode("utf8")),
                          len(gzip.compress(body.encode("utf8"), 9))))
    # core + manifest (tutor-kb.js ki jagah)
    manifest = {"v": version, "count": len(entries),
                "shards": [n for n, _ in shards]}
    core_body = (
        "/* ExamRankers AI Tutor knowledge bank v%d — Amarjit ka banaya apna tutor.\n"
        "   YE MONOLITH NAHI HAI: ye sirf chhoti core file hai (Ram/RAM %d entry + manifest).\n"
        "   Baaki %d entry subject/topic shard mein hain: assets/tutor-kb/<subject>-<topic>-<n>.js\n"
        "   Phrase index: assets/tutor-kb/idx-<bucket>.js. Naye topic jodne ke liye\n"
        "   docs/tutor/SPLIT.md dekho — poori file dobara mat banao, shard mein jodo. */\n"
        "window.ER_KB_CORE=%s;\nwindow.ER_KB_MANIFEST=%s;\n"
        % (version, CORE_N, len(entries) - CORE_N, js_str(core), js_str(manifest)))
    open(os.path.join(outdir, "tutor-kb.js"), "w", encoding="utf8").write(core_body)
    return {
        "entries": len(entries), "core": CORE_N,
        "subjects": len(set(s for s, _ in groups)),
        "topics": len(groups), "shards": shard_sizes,
        "index_buckets": idx_sizes,
        "core_bytes": len(core_body.encode("utf8")),
        "core_gzip": len(gzip.compress(core_body.encode("utf8"), 9)),
        "general_entries": len(groups.get(("general", "general"), [])),
    }

if __name__ == "__main__":
    src, outdir, version = sys.argv[1], sys.argv[2], int(sys.argv[3])
    entries = load_entries(src)
    stats = split(entries, outdir, version)
    print(json.dumps(stats, ensure_ascii=False, indent=1))
