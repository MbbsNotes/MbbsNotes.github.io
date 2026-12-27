/* CqBANK Blogger embed bootstrap: inject app shell into #cqbank-app if standalone shell absent. */
(function(){if(document.querySelector('#cbq'))return;
var host=document.querySelector('#cqbank-app')||document.body;
var wrap=document.createElement('div');wrap.innerHTML='<div id="cbq">\n<header class="top"><div><div class="logo">Cq<span>BANK</span></div><div class="tag">NEET PG · INI-CET · FMGE · UPSC CMS · MBBS</div></div>\n<div class="sp"></div><span id="syncBadge" class="tag"></span>\n<button class="iconbtn" id="themeBtn" aria-label="Toggle dark mode">🌙</button></header>\n<nav class="side" id="sideNav"></nav>\n<main id="app" aria-live="polite"></main>\n<footer class="mut small" style="text-align:center;padding:18px 0">CqBANK — original branding. Questions belong to their respective sources; import only material you have rights to use.</footer>\n</div>\n<nav class="bottom" id="botNav"></nav>\n<dialog id="zoomDlg"><img id="zoomImg" alt="Question image enlarged"></dialog>';
while(wrap.firstChild)host.appendChild(wrap.firstChild);})();
"use strict";
/* CqBANK single-file app. No fake questions: bank starts empty, Admin imports real files. */
const SUBJECTS=["Anatomy","Physiology","Biochemistry","Pathology","Pharmacology","Microbiology","Forensic Medicine","Community Medicine (PSM)","Medicine","Surgery","Obstetrics and Gynecology","Pediatrics","Orthopedics","Ophthalmology","ENT","Dermatology","Psychiatry","Radiology","Anesthesia"];
const ICONS={"Anatomy":"🦴","Physiology":"🫀","Biochemistry":"🧪","Pathology":"🔬","Pharmacology":"💊","Microbiology":"🦠","Forensic Medicine":"⚖️","Community Medicine (PSM)":"🌍","Medicine":"🩺","Surgery":"🩹","Obstetrics and Gynecology":"🤰","Pediatrics":"🧒","Orthopedics":"🦿","Ophthalmology":"👁️","ENT":"👂","Dermatology":"🧴","Psychiatry":"🧠","Radiology":"🩻","Anesthesia":"💉"};
const EXAMS=["NEET PG","INI-CET","FMGE","UPSC CMS","MBBS","Other"];
const DEF_FOLDERS=["Important Questions","High Yield","PYQs","Difficult Questions","Last Minute Revision","Frequently Asked","My Mistakes"];
const LS="cbqbank_v1";
const DEFAULT_BANK_URLS=["https://mbbsnotes.github.io/cqbank/data/anatomy-1.json", "https://mbbsnotes.github.io/cqbank/data/anatomy-2.json", "https://mbbsnotes.github.io/cqbank/data/anatomy-3.json", "https://mbbsnotes.github.io/cqbank/data/anatomy-4.json", "https://mbbsnotes.github.io/cqbank/data/anatomy-5.json", "https://mbbsnotes.github.io/cqbank/data/anatomy-6.json", "https://mbbsnotes.github.io/cqbank/data/physiology.json"];
const BANK_MANIFEST_URL="https://mbbsnotes.github.io/cqbank/data/manifest.json";
/* Default Firebase project (public web config — safe to embed). Students need not paste anything;
   Settings can still override it. Project cqbank-d2412, Spark free plan. */
const DEFAULT_FIREBASE_CONFIG={apiKey:"AIzaSyAldKLXoOdYMBBfyT93Yqn-idpOyRL2LcI",
authDomain:"cqbank-d2412.firebaseapp.com",projectId:"cqbank-d2412",
storageBucket:"cqbank-d2412.firebasestorage.app",messagingSenderId:"166268058827",
appId:"1:166268058827:web:b53793be4862b9bca92f4e"};
const fbConfig=()=>S.settings.firebaseConfig||DEFAULT_FIREBASE_CONFIG;
const ADMIN_EMAIL_SHA256="92b980bc8a61c364a5928b7d836a9f4bb9d5f22942c61ddb9b3f276b5094a888";
window.__cbqAdmin=false;
async function checkAdmin(email){window.__cbqAdmin=false;
try{if(email&&window.crypto&&crypto.subtle){const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(email.trim().toLowerCase()));
const hex=[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
window.__cbqAdmin=(hex===ADMIN_EMAIL_SHA256)}}catch(e){}
if(view==="settings"||view==="admin")render()}
const $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function hash(str){let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;return "q"+h.toString(36)}
const today=()=>new Date().toISOString().slice(0,10);
let S; try{S=JSON.parse(localStorage.getItem(LS))||null}catch(e){S=null}
if(!S||typeof S!=="object")S={};
S.progress=S.progress||{};S.bookmarks=S.bookmarks||{};S.folders=S.folders||DEF_FOLDERS.slice();
S.modules=S.modules||[];S.history=S.history||[];S.daily=S.daily||{};S.settings=S.settings||{};
S.settings.dailyGoal=S.settings.dailyGoal||50;S.settings.neg=S.settings.neg??0.25;
S.incorrectMeta=S.incorrectMeta||{};S.activeSession=S.activeSession||null;
S.settings.downloadedSubjects=S.settings.downloadedSubjects||{};
function save(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){toast("Storage full — export a backup from Settings.")} if(window.__cbqSync)window.__cbqSync();}
let Q=[]; /* questions in memory; persisted in IndexedDB */
let view="home", att=null, builder=null, adminOK=false, lastImport=null, searchQ="";
function toast(m){const t=document.createElement("div");t.className="toast";t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),3400)}
/* ---------- IndexedDB for questions ---------- */
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open("cbqbank_db",1);
r.onupgradeneeded=()=>r.result.createObjectStore("questions",{keyPath:"id"});
r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function loadQuestions(){try{const db=await idb();Q=await new Promise((res,rej)=>{const rq=db.transaction("questions").objectStore("questions").getAll();rq.onsuccess=()=>res(rq.result||[]);rq.onerror=()=>rej(rq.error)})}
catch(e){try{Q=JSON.parse(localStorage.getItem("cbqbank_questions")||"[]")}catch(_){Q=[]}}}
async function persistQuestions(list){try{const db=await idb();await new Promise((res,rej)=>{const tx=db.transaction("questions","readwrite"),st=tx.objectStore("questions");if(!list)st.clear();(list||Q).forEach(q=>st.put(q));tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})}
catch(e){try{localStorage.setItem("cbqbank_questions",JSON.stringify(Q))}catch(_){toast("Question bank too large for browser storage. Export JSON backup.")}}}
const pubQ=()=>Q.filter(q=>q.published!==false);
const qById=id=>Q.find(q=>q.id===id);
const prog=id=>S.progress[id]||null;
function stats(list){list=list||pubQ();let at=0,cor=0,inc=0,bm=0;
list.forEach(q=>{const p=prog(q.id);if(p&&p.attempts){at++;if(p.lastResult==="correct")cor++;else if(p.lastResult==="incorrect")inc++}
if(S.bookmarks[q.id])bm++});
return{total:list.length,attempted:at,correct:cor,incorrect:inc,unattempted:list.length-at,bookmarked:bm,
accuracy:at?Math.round(cor/at*100):0}}
function streak(){let n=0,d=new Date();if(!S.daily[today()])d.setDate(d.getDate()-1);
while(S.daily[d.toISOString().slice(0,10)]){n++;d.setDate(d.getDate()-1)}return n}

/* ---------- Lazy per-subject loading ----------
   First visit downloads ONLY the small manifest. A subject's JSON parts are
   fetched when the student opens that subject, then cached in IndexedDB.
   Existing users who already have the full bank keep it — nothing is
   re-downloaded or wiped; downloaded subjects are inferred from IndexedDB. */
let MANIFEST=null,manifestLoading=false,manifestError="";
try{MANIFEST=JSON.parse(localStorage.getItem("cbqbank_manifest")||"null")}catch(e){MANIFEST=null}
const fmtMB=b=>!b?"0 MB":(b/1048576>=10?(b/1048576).toFixed(0):(b/1048576).toFixed(1))+" MB";
const subjectMeta=s=>MANIFEST&&Array.isArray(MANIFEST.subjectMeta)?MANIFEST.subjectMeta.find(m=>m.name===s):null;
const manifestTotal=()=>MANIFEST&&MANIFEST.totalUnique?MANIFEST.totalUnique:Q.length;
const subjectTotal=s=>{const m=subjectMeta(s);const local=pubQ().filter(q=>q.subject===s).length;
return m?Math.max(m.unique,local):local};
function isDownloaded(s){const rec=S.settings.downloadedSubjects[s];
const local=Q.filter(q=>q.subject===s).length;if(!local)return false;
const m=subjectMeta(s);if(rec)return true;
return m?local>=(m.inApp||m.unique):local>0}
const downloadedList=()=>SUBJECTS.filter(isDownloaded);
const subjectBytes=s=>{const m=subjectMeta(s);return m?m.bytes||0:0};
function subjectStats(s){const ids=new Set(pubQ().filter(q=>q.subject===s).map(q=>q.id));
Object.entries(S.progress).forEach(([id,p])=>{if(p&&p.subject===s)ids.add(id)});
let at=0,cor=0,inc=0;ids.forEach(id=>{const p=prog(id);if(p&&p.attempts){at++;
if(p.lastResult==="correct")cor++;else if(p.lastResult==="incorrect")inc++}});
const bm=new Set(pubQ().filter(q=>q.subject===s&&S.bookmarks[q.id]).map(q=>q.id));
Object.entries(S.bookmarks).forEach(([id,b])=>{if(b&&b.subject===s)bm.add(id)});
const total=subjectTotal(s);
return{total,attempted:at,correct:cor,incorrect:inc,unattempted:Math.max(0,total-at),
bookmarked:bm.size,accuracy:at?Math.round(cor/at*100):0}}
function totalStats(){let at=0,cor=0,inc=0;
Object.values(S.progress).forEach(p=>{if(p&&p.attempts){at++;
if(p.lastResult==="correct")cor++;else if(p.lastResult==="incorrect")inc++}});
const total=Math.max(manifestTotal(),Q.length);
return{total,attempted:at,correct:cor,incorrect:inc,unattempted:Math.max(0,total-at),
bookmarked:Object.keys(S.bookmarks).length,accuracy:at?Math.round(cor/at*100):0}}
function refSubject(id){const q=qById(id);if(q)return q.subject;
if(S.bookmarks[id]&&S.bookmarks[id].subject)return S.bookmarks[id].subject;
if(S.progress[id]&&S.progress[id].subject)return S.progress[id].subject;
if(S.incorrectMeta[id]&&S.incorrectMeta[id].subject)return S.incorrectMeta[id].subject;
for(const h of S.history){if(h.qSubjects&&h.qSubjects[id])return h.qSubjects[id]}
if(S.activeSession&&S.activeSession.qSubjects&&S.activeSession.qSubjects[id])return S.activeSession.qSubjects[id];
return null}
function backfillRefSubjects(){let changed=false;
Q.forEach(q=>{if(S.progress[q.id]&&!S.progress[q.id].subject){S.progress[q.id].subject=q.subject;changed=true}
if(S.bookmarks[q.id]&&!S.bookmarks[q.id].subject){S.bookmarks[q.id].subject=q.subject;changed=true}
if(S.incorrectMeta[q.id]&&!S.incorrectMeta[q.id].subject){S.incorrectMeta[q.id].subject=q.subject;changed=true}});
if(changed)save()}
function inferDownloaded(){if(!MANIFEST)return;let changed=false;
SUBJECTS.forEach(s=>{if(S.settings.downloadedSubjects[s])return;
const m=subjectMeta(s),local=Q.filter(q=>q.subject===s).length;
if(m&&local>=(m.inApp||m.unique)){S.settings.downloadedSubjects[s]=
{version:MANIFEST.version,bytes:m.bytes||0,at:Date.now(),inferred:true};changed=true}});
if(changed)save();backfillRefSubjects()}
async function loadManifest(force){if(manifestLoading)return MANIFEST;
manifestLoading=true;manifestError="";
try{const r=await fetch(BANK_MANIFEST_URL,{cache:"no-cache"});if(!r.ok)throw new Error("HTTP "+r.status);
const man=await r.json();if(!man||!Array.isArray(man.subjects))throw new Error("Bad manifest");
MANIFEST=man;try{localStorage.setItem("cbqbank_manifest",JSON.stringify(man))}catch(e){}
inferDownloaded()}
catch(e){manifestError="Could not load the subject list. Check your connection and retry.";
if(!MANIFEST&&Q.length)inferDownloaded()}
manifestLoading=false;
if(["home","qbank","custom","settings","performance","revision","bookmarks","incorrect"].includes(view))render();
return MANIFEST}
function loadOverlay(title,detail,pct){let el=document.getElementById("loadOv");
if(!el){el=document.createElement("div");el.id="loadOv";el.className="loadov";document.body.appendChild(el)}
el.innerHTML=`<div class="box"><h2>⬇️ ${esc(title)}</h2><p class="mut">${esc(detail)}</p>
<div class="bar"><i style="width:${Math.min(100,Math.max(2,pct||0))}%"></i></div>
<p class="mut small">${Math.round(pct||0)}% — downloaded subjects stay saved on this device for offline practice.</p></div>`}
function hideLoadOverlay(){const el=document.getElementById("loadOv");if(el)el.remove()}
let ensureBusy=false;
async function ensureSubjects(subjects,label){subjects=[...new Set(subjects)].filter(s=>SUBJECTS.includes(s));
if(!MANIFEST)await loadManifest();
if(!MANIFEST){toast(manifestError||"Subject list unavailable.");return false}
const need=subjects.filter(s=>{const rec=S.settings.downloadedSubjects[s];
return!isDownloaded(s)||(rec&&MANIFEST.version!=null&&rec.version!=null&&rec.version<MANIFEST.version)});
if(!need.length)return true;
if(ensureBusy){toast("Download already in progress…");return false}
ensureBusy=true;
const parts=[];need.forEach(s=>{MANIFEST.subjects.filter(x=>x.name===s).forEach(x=>parts.push(x))});
const totalBytes=parts.reduce((a,x)=>a+(x.bytes||0),0)||parts.length;
let doneBytes=0,ok=true;
try{for(let i=0;i<parts.length;i++){const part=parts[i];
loadOverlay(label||("Downloading "+need.join(", ")),
`${part.name} · part ${parts.slice(0,i+1).filter(x=>x.name===part.name).length} of ${parts.filter(x=>x.name===part.name).length} · ${fmtMB(doneBytes)} / ${fmtMB(totalBytes)}`,
doneBytes/totalBytes*100);
let list=null,lastErr=null;
for(let attempt=0;attempt<2&&!list;attempt++){try{const r=await fetch(part.url);
if(!r.ok)throw new Error("HTTP "+r.status);list=normalizeBank(await r.json())}catch(e){lastErr=e}}
if(!list){ok=false;toast("Download failed for "+part.name+" — check connection and retry.");break}
mergeImported(list,"hosted",null,{silent:true});
doneBytes+=part.bytes||1;
if(!parts.slice(i+1).some(x=>x.name===part.name)){const m=subjectMeta(part.name);
S.settings.downloadedSubjects[part.name]={version:MANIFEST.version,bytes:m?m.bytes||0:0,at:Date.now()};save()}}
}catch(e){ok=false;toast("Download failed: "+e.message)}
hideLoadOverlay();ensureBusy=false;
if(ok)toast("Ready: "+need.join(", ")+" ✓");
return ok}
const ensureSubject=s=>ensureSubjects([s],"Downloading "+s);
async function downloadAllSubjects(){if(await ensureSubjects(SUBJECTS,"Downloading all subjects"))render()}
async function ensureForIds(ids){let missing=ids.filter(id=>!qById(id));
if(!missing.length)return ids;
const subs=[...new Set(missing.map(refSubject).filter(Boolean))];
if(subs.length)await ensureSubjects(subs,"Downloading "+subs.join(", "));
missing=ids.filter(id=>!qById(id));
if(missing.length){if(confirm(missing.length+" question(s) belong to subjects that are not downloaded yet. Download the full question bank ("+fmtMB(MANIFEST?MANIFEST.totalBytes||0:0)+") to open them?"))
await ensureSubjects(SUBJECTS,"Downloading all subjects")}
return ids.filter(id=>qById(id))}
async function clearDownloadedBank(){if(!confirm("Remove downloaded questions from this device? Your progress, bookmarks, notes, modules and history will be kept. Subjects can be downloaded again any time."))return;
Q=[];S.settings.downloadedSubjects={};delete S.settings.bankVersion;save();
await persistQuestions();toast("Downloaded bank cleared. Progress kept ✓");render()}
/* ---------- Navigation ---------- */
const NAV=[["home","🏠","Home"],["qbank","📚","QBank"],["custom","🧩","Custom Modules"],["bookmarks","🔖","Bookmarks"],
["incorrect","❌","Incorrect"],["revision","🔁","Revision"],["performance","📊","Performance"],["history","🕘","Test History"],["settings","⚙️","Settings"]];
function renderNav(){$("#sideNav").innerHTML=NAV.map(n=>`<button class="${view===n[0]?"on":""}" onclick="go('${n[0]}')">${n[1]} ${n[2]}</button>`).join("");
$("#botNav").innerHTML=NAV.map(n=>`<button class="${view===n[0]?"on":""}" onclick="go('${n[0]}')"><span class="ic">${n[1]}</span>${n[2].split(" ")[0]}</button>`).join("")}
function go(v){view=v;att=null;render()}
function render(){renderNav();const m={home:vHome,qbank:vQBank,custom:vCustom,bookmarks:vBookmarks,incorrect:vIncorrect,
revision:vRevision,performance:vPerformance,history:vHistory,settings:vSettings,admin:vAdmin,attempt:vAttempt,results:vResults};
(m[view]||vHome)();window.scrollTo(0,0)}
let bankLoading=false,bankLoadError="";
function emptyBank(){if(manifestLoading&&!MANIFEST)return `<div class="card empty"><div class="big">⏳</div><h2>Loading subject list…</h2><p class="mut">Only a tiny list downloads first — subjects download when you open them.</p></div>`;
if(!MANIFEST)return `<div class="card empty"><div class="big">📥</div><h2>Subject list unavailable</h2>
<p class="mut">${esc(manifestError||"Check your connection and retry.")}</p>
<button class="btn teal" onclick="loadManifest(true)">Retry</button></div>`;
return ""}
function statCards(st){return `<div class="grid g4">
${[["Attempted",st.attempted],["Total questions",st.total],["Accuracy",st.accuracy+"%"],["Correct",st.correct],
["Incorrect",st.incorrect],["Unattempted",st.unattempted],["Bookmarked",st.bookmarked],["Day streak 🔥",streak()]]
.map(x=>`<div class="card" style="margin:0"><div class="mut small">${x[0]}</div><div class="stat">${x[1]}</div></div>`).join("")}</div>`}
function weekly(){const out=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);
const k=d.toISOString().slice(0,10);out.push({d:k.slice(5),n:S.daily[k]||0})}return out}
function barChart(data,h){h=h||120;const max=Math.max(1,...data.map(d=>d.n)),w=320,bw=w/Math.max(1,data.length);
return `<svg viewBox="0 0 ${w} ${h+22}" style="width:100%;max-width:520px" role="img">`+data.map((d,i)=>{
const bh=Math.round(d.n/max*(h-14));return `<rect x="${i*bw+4}" y="${h-bh}" width="${bw-8}" height="${bh}" rx="4" fill="#0d9488"></rect>
<text x="${i*bw+bw/2}" y="${h+16}" font-size="10" text-anchor="middle" fill="currentColor">${esc(d.d)}</text>
<text x="${i*bw+bw/2}" y="${h-bh-4}" font-size="10" text-anchor="middle" fill="currentColor">${d.n}</text>`}).join("")+"</svg>"}
function vHome(){const st=totalStats(),wk=weekly(),goal=S.settings.dailyGoal,doneToday=S.daily[today()]||0;
const last=S.history[S.history.length-1];
$("#app").innerHTML=`<div class="card"><h1>Welcome to CqBANK 👋</h1>
<p class="mut">Premium QBank for NEET PG · INI-CET · FMGE · UPSC CMS · MBBS — 19 subjects, custom modules, smart revision.</p>
<div class="row"><button class="btn" onclick="go('custom')">🧩 Create Custom Module</button>
<button class="btn teal" onclick="go('revision')">🔁 Daily Revision</button>
<button class="btn ghost" onclick="go('qbank')">📚 Browse Subjects</button></div>
${S.activeSession?`<p style="margin-top:14px"><button class="btn" onclick="resumeSession()">▶ Continue last module: ${esc(S.activeSession.name)}</button></p>`:
last?`<p class="mut" style="margin-top:14px">Last module: <b>${esc(last.name)}</b> — ${last.correct}/${last.total} correct (${last.accuracy}%)</p>`:""}
</div>
${st.total?statCards(st):emptyBank()}
<div class="grid g2" style="margin-top:16px">
<div class="card"><h2>🎯 Daily goal</h2><p><b>${doneToday}</b> / ${goal} questions today</p>
<div class="bar"><i style="width:${Math.min(100,goal?doneToday/goal*100:0)}%"></i></div>
<p class="mut small">Change goal in Settings.</p></div>
<div class="card"><h2>📈 Weekly performance</h2>${barChart(wk)}</div></div>
<div class="card"><h2>Subject-wise progress</h2><p class="mut small">${downloadedList().length} of 19 subjects downloaded on this device — subjects download when you open them.</p>${SUBJECTS.map(s=>{const x=subjectStats(s);
return `<div class="row" style="justify-content:space-between"><span>${ICONS[s]} <b>${esc(s)}</b> <span class="mut small">${x.attempted}/${x.total} · ${x.accuracy}%</span></span></div>
<div class="bar" style="margin:5px 0 12px"><i style="width:${x.total?x.attempted/x.total*100:0}%"></i></div>`}).join("")}</div>
<div class="grid g2"><div class="card"><h2>🕘 Recent test history</h2>${S.history.length?S.history.slice(-5).reverse().map(h=>
`<p><b>${esc(h.name)}</b><br><span class="mut small">${new Date(h.at).toLocaleString()} · ${h.correct}/${h.total} · ${h.accuracy}%</span></p>`).join(""):'<p class="mut">No modules attempted yet.</p>'}
<button class="btn grey sm" onclick="go('history')">View all</button></div>
<div class="card"><h2>⚡ Quick revision</h2><p class="mut">Bookmarked + incorrect + weak-topic questions, ready in one tap.</p>
<button class="btn teal" onclick="quickRevision()">Start quick revision</button></div></div>
<div class="card"><h2>🔎 Search QBank</h2><p class="mut small">Search covers downloaded subjects (${downloadedList().length}/19). ${downloadedList().length<19?`<button class="btn grey sm" onclick="downloadAllSubjects()">⬇️ Download all subjects (${fmtMB(MANIFEST?MANIFEST.totalBytes||0:0)}) for full search</button>`:""}</p><div class="row"><input id="gq" placeholder="Keyword, disease, subject, topic, exam, question ID…" style="flex:1;min-width:200px" value="${esc(searchQ)}">
<button class="btn" onclick="doSearch()">Search</button></div><div id="gres"></div></div>`;
if(searchQ)doSearch(true)}
function doSearch(keep){searchQ=($("#gq")||{}).value||searchQ;const t=searchQ.trim().toLowerCase();const el=$("#gres");if(!el)return;
if(!t){el.innerHTML="";return}
const hits=pubQ().filter(q=>[q.text,q.subject,q.topic,q.subtopic,q.exam,q.id].join(" ").toLowerCase().includes(t)).slice(0,30);
el.innerHTML=hits.length?hits.map(q=>`<p><span class="pill">${esc(q.subject)}</span> ${q.topic?`<span class="pill">${esc(q.topic)}</span>`:""}
 ${esc(q.text.slice(0,160))}… <button class="btn grey sm" onclick="practiceIds(['${q.id}'],'Search practice')">Practice</button></p>`).join("")
:`<p class="mut">No matching questions in downloaded subjects.${downloadedList().length<19?" Download all subjects from Settings for full-bank search.":""}</p>`}
function quickRevision(){const ids=[...new Set([...Object.keys(S.bookmarks),
...Object.entries(S.progress).filter(([,p])=>p&&p.lastResult==="incorrect").map(([id])=>id)])];
if(!ids.length)return toast("Nothing to revise yet — bookmark or attempt questions first.");
practiceIds(shuffle(ids).slice(0,25),"Quick Revision")}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* ---------- QBank subjects ---------- */
let subjFilter="";
function vQBank(){$("#app").innerHTML=`<h1>📚 QBank — 19 Subjects</h1>
<div class="row" style="margin-bottom:14px"><input placeholder="Search subject or topic…" style="flex:1;min-width:200px"
value="${esc(subjFilter)}" oninput="subjFilter=this.value;vQBankList()"></div><div id="subjList"></div>`;vQBankList()}
function vQBankList(){const t=subjFilter.toLowerCase();
$("#subjList").innerHTML=`<div class="grid g2">`+SUBJECTS.filter(s=>{if(!t)return true;
if(s.toLowerCase().includes(t))return true;
return pubQ().some(q=>q.subject===s&&(q.topic||"").toLowerCase().includes(t))}).map(s=>{
const x=subjectStats(s),dl=isDownloaded(s);
return `<div class="card" style="margin:0"><h2>${ICONS[s]} ${esc(s)} ${dl?'<span class="pill ok">Downloaded ✓</span>':`<span class="pill">⬇️ ${fmtMB(subjectBytes(s))}</span>`}</h2>
<p class="mut small">${x.total} questions · ${x.attempted} attempted · ${x.total-x.attempted} remaining · ${x.accuracy}% accuracy</p>
<div class="bar"><i style="width:${x.total?x.attempted/x.total*100:0}%"></i></div>
<div class="row" style="margin-top:12px"><button class="btn sm" ${x.total?"":"disabled"} onclick="practiceSubject('${esc(s)}')">${dl?"▶ Start practice":"⬇️ Download & practice"}</button>
<button class="btn grey sm" onclick="exploreTopics('${esc(s)}')">Explore topics</button></div>
<div id="topics-${hash(s)}"></div></div>`}).join("")+"</div>"+emptyBank()}
async function exploreTopics(s){const el0=document.getElementById("topics-"+hash(s));
if(el0&&!isDownloaded(s))el0.innerHTML='<p class="mut small">Downloading '+esc(s)+"…</p>";
if(!await ensureSubject(s)){if(el0)el0.innerHTML='<p class="mut small">Download failed — tap Explore topics to retry.</p>';return}
const el=document.getElementById("topics-"+hash(s));if(!el)return;const topics={};
pubQ().filter(q=>q.subject===s).forEach(q=>{const t=q.topic||"General";topics[t]=(topics[t]||0)+1});
el.innerHTML=Object.keys(topics).length?Object.entries(topics).map(([t,n])=>
`<p class="row" style="justify-content:space-between"><span>${esc(t)} <span class="mut small">(${n})</span></span>
<button class="btn grey sm" onclick="practiceTopic('${esc(s)}','${esc(t).replace(/'/g,"\\'")}')">Practice</button></p>`).join("")
:'<p class="mut small">No topics found for this subject.</p>'}
async function practiceSubject(s){if(!await ensureSubject(s))return;
practiceIds(pubQ().filter(q=>q.subject===s).map(q=>q.id),s+" Practice")}
async function practiceTopic(s,t){if(!await ensureSubject(s))return;
practiceIds(pubQ().filter(q=>q.subject===s&&(q.topic||"General")===t).map(q=>q.id),s+" — "+t)}
async function practiceIds(ids,name){if(!ids.length)return toast("No questions available.");
ids=await ensureForIds(ids);
if(!ids.length)return toast("Questions could not be downloaded — check connection and retry.");
startSession({name:name||"Practice",ids:ids,mode:"practice",timer:false,duration:0,immediate:true,neg:S.settings.neg,shuffleOpts:false})}
/* ---------- Custom module builder ---------- */
const FILTERS=[["all","All questions"],["unattempted","Unattempted"],["attempted","Attempted"],["correct","Correct"],
["incorrect","Incorrect"],["bookmarked","Bookmarked"],["review","Marked for review"],["recent","Recently added"],
["clinical","Clinical scenario"],["image","Image-based"],["pyq","PYQs"]];
function newBuilder(){return{subjects:[],topics:[],filter:"all",exams:[],year:"",difficulty:"",qtype:"",
count:20,customCount:"",name:"",mode:"practice",random:true,shuffleOpts:false,timer:false,duration:30,
immediate:true,neg:S.settings.neg,topicSearch:""}}
function matching(b){let l=pubQ();
if(b.subjects.length)l=l.filter(q=>b.subjects.includes(q.subject));
if(b.topics.length)l=l.filter(q=>b.topics.includes(q.subject+"||"+(q.topic||"General")));
if(b.exams.length)l=l.filter(q=>b.exams.includes(q.exam||"Other"));
if(b.year)l=l.filter(q=>String(q.year||"")===String(b.year));
if(b.difficulty)l=l.filter(q=>(q.difficulty||"")===b.difficulty);
if(b.qtype)l=l.filter(q=>(q.type||"")===b.qtype);
const recentCut=Date.now()-30*864e5;
l=l.filter(q=>{const p=prog(q.id);switch(b.filter){
case "unattempted":return!(p&&p.attempts);case "attempted":return p&&p.attempts;
case "correct":return p&&p.lastResult==="correct";case "incorrect":return p&&p.lastResult==="incorrect";
case "bookmarked":return!!S.bookmarks[q.id];case "review":return p&&p.markedReview;
case "recent":return(q.addedAt||0)>recentCut;case "clinical":return q.type==="clinical"||q.text.length>220;
case "image":return!!(q.images&&q.images.length);case "pyq":return!!(q.exam&&q.year);
default:return true}});
return l}
function vCustom(){if(!builder)builder=newBuilder();const b=builder;
const topics={};pubQ().filter(q=>!b.subjects.length||b.subjects.includes(q.subject))
.forEach(q=>{const k=q.subject+"||"+(q.topic||"General");topics[k]=(topics[k]||0)+1});
const years=[...new Set(pubQ().map(q=>q.year).filter(Boolean))].sort();
const diffs=[...new Set(pubQ().map(q=>q.difficulty).filter(Boolean))];
const types=[...new Set(pubQ().map(q=>q.type).filter(Boolean))];
const m=matching(b);
const notDl=b.subjects.filter(s=>!isDownloaded(s));
$("#app").innerHTML=`<h1>🧩 Custom Module Builder</h1>${emptyBank()}
<div class="card"><h2>1 · Subjects</h2><div class="row"><button class="btn grey sm" onclick="bAllSubj()">Select all 19</button>
<button class="btn grey sm" onclick="builder.subjects=[];vCustom()">Clear all</button></div><p>
${SUBJECTS.map(s=>`<span class="chip ${b.subjects.includes(s)?"on":""}" onclick="bToggle('subjects','${esc(s)}')">${ICONS[s]} ${esc(s)}</span>`).join("")}</p></div>
<div class="card"><h2>2 · Topics</h2><input placeholder="Search topics…" value="${esc(b.topicSearch)}"
oninput="builder.topicSearch=this.value;vCustom()" style="width:100%"><p>
${Object.entries(topics).filter(([k])=>k.toLowerCase().includes(b.topicSearch.toLowerCase())).slice(0,200)
.map(([k,n])=>`<span class="chip ${b.topics.includes(k)?"on":""}" onclick="bToggle('topics','${esc(k).replace(/'/g,"\\'")}')">${esc(k.split("||")[1])} <small>(${n})</small></span>`).join("")
||'<span class="mut">Topics appear after a subject is downloaded.</span>'}</p>
${notDl.length?`<p class="mut small">Not downloaded yet: ${notDl.map(esc).join(", ")} — they download automatically when you create the module, or <button class="btn grey sm" onclick="ensureSubjects(builder.subjects).then(()=>vCustom())">⬇️ Download selected now</button></p>`:""}</div>
<div class="card"><h2>3 · Question filter</h2><p>${FILTERS.map(f=>
`<span class="chip ${b.filter===f[0]?"on":""}" onclick="builder.filter='${f[0]}';vCustom()">${f[1]}</span>`).join("")}</p>
<h3>Examination</h3><p>${EXAMS.map(e=>`<span class="chip ${b.exams.includes(e)?"on":""}" onclick="bToggle('exams','${e}')">${e}</span>`).join("")}</p>
<div class="grid g3">
<label class="f">Year<select ${years.length?"":"disabled"} onchange="builder.year=this.value;vCustom()">
<option value="">Any year</option>${years.map(y=>`<option ${String(b.year)===String(y)?"selected":""}>${y}</option>`).join("")}</select></label>
<label class="f">Difficulty<select ${diffs.length?"":"disabled"} onchange="builder.difficulty=this.value;vCustom()">
<option value="">Any</option>${diffs.map(y=>`<option ${b.difficulty===y?"selected":""}>${esc(y)}</option>`).join("")}</select></label>
<label class="f">Question type<select ${types.length?"":"disabled"} onchange="builder.qtype=this.value;vCustom()">
<option value="">Any</option>${types.map(y=>`<option ${b.qtype===y?"selected":""}>${esc(y)}</option>`).join("")}</select></label></div>
<p class="mut small">Year/difficulty/type filters enable only when imported questions carry that metadata.</p></div>
<div class="card"><h2>4 · Module settings</h2>
<p><b>Matching questions: ${m.length}</b>${notDl.length?' <span class="mut small">(in downloaded subjects — more will match after the selected subjects download on create)</span>':""}</p>
<p>${[5,10,15,20,25,36,50,100].map(n=>`<span class="chip ${b.count===n&&!b.customCount?"on":""}"
onclick="builder.count=${n};builder.customCount='';vCustom()">${n}</span>`).join("")}
<input type="number" min="1" placeholder="Custom" value="${esc(b.customCount)}" style="width:110px"
onchange="builder.customCount=this.value;vCustom()"></p>
<label class="f">Module name<input id="bName" value="${esc(b.name)}" placeholder="e.g. Pharmacology PYQ Sprint"></label>
<div class="grid g3">
<label class="f">Mode<select onchange="builder.mode=this.value;vCustom()">
<option value="practice" ${b.mode==="practice"?"selected":""}>Practice (answers instantly)</option>
<option value="test" ${b.mode==="test"?"selected":""}>Test (answers after submit)</option></select></label>
<label class="f">Explanation<select onchange="builder.immediate=this.value==='1'">
<option value="1" ${b.immediate?"selected":""}>Immediately</option>
<option value="0" ${!b.immediate?"selected":""}>After submission</option></select></label>
<label class="f">Negative marking (per wrong)<input type="number" step="0.25" min="0" value="${b.neg}"
onchange="builder.neg=parseFloat(this.value)||0"></label>
<label class="f">Timer<select onchange="builder.timer=this.value==='1';vCustom()">
<option value="0" ${!b.timer?"selected":""}>Off</option><option value="1" ${b.timer?"selected":""}>On</option></select></label>
<label class="f">Duration (minutes)<input type="number" min="1" value="${b.duration}" ${b.timer?"":"disabled"}
onchange="builder.duration=parseInt(this.value)||30"></label></div>
<p><label><input type="checkbox" ${b.random?"checked":""} onchange="builder.random=this.checked"> Random question order</label><br>
<label><input type="checkbox" ${b.shuffleOpts?"checked":""} onchange="builder.shuffleOpts=this.checked"> Random option order</label></p>
<div class="row"><button class="btn" onclick="createModule(true)">▶ Create &amp; Start Module</button>
<button class="btn teal" onclick="createModule(false)">💾 Save Module</button>
<button class="btn grey" onclick="builder=newBuilder();vCustom()">Reset Filters</button></div></div>
<div class="card"><h2>Saved modules</h2>${S.modules.length?S.modules.map(mod=>`
<p class="row" style="justify-content:space-between"><span><b>${esc(mod.name)}</b>
<span class="mut small">${mod.ids.length} Q · ${mod.mode}${mod.done?" · completed":""}</span></span>
<span class="row"><button class="btn sm" onclick="startSaved('${mod.id}')">${mod.done?"Reattempt":"Resume / Start"}</button>
<button class="btn grey sm" onclick="renameModule('${mod.id}')">Rename</button>
<button class="btn grey sm" onclick="dupModule('${mod.id}')">Duplicate</button>
<button class="btn red sm" onclick="delModule('${mod.id}')">Delete</button></span></p>`).join("")
:'<p class="mut">No saved modules yet.</p>'}</div>`}
function bToggle(k,v){const a=builder[k],i=a.indexOf(v);i>=0?a.splice(i,1):a.push(v);vCustom()}
function bAllSubj(){builder.subjects=SUBJECTS.slice();vCustom()}
async function createModule(start){const b=builder;b.name=($("#bName")||{}).value||b.name;
let need=b.subjects.slice();
if(!need.length&&b.topics.length)need=[...new Set(b.topics.map(k=>k.split("||")[0]))];
if(!need.length){if(downloadedList().length<19&&!confirm("No subject selected — this module uses all 19 subjects. Download the full bank ("+fmtMB(MANIFEST?MANIFEST.totalBytes||0:0)+")? Cancel to pick subjects first."))return;
need=SUBJECTS.slice()}
if(!await ensureSubjects(need,"Downloading "+need.join(", ")))return;
let ids=[...new Set(matching(b).map(q=>q.id))];
if(b.random)ids=shuffle(ids);
const want=parseInt(b.customCount)||b.count;ids=ids.slice(0,want);
if(!ids.length)return toast("No matching questions — loosen filters.");
const mod={id:uid(),name:b.name||"Custom Module",ids,subjects:need,mode:b.mode,timer:b.timer,duration:b.duration,
immediate:b.mode==="test"?false:b.immediate,neg:b.neg,shuffleOpts:b.shuffleOpts,createdAt:Date.now(),done:false};
S.modules.push(mod);save();toast("Module saved: "+mod.name);
if(start)startSession(mod);else vCustom()}
async function startSaved(id){const m=S.modules.find(x=>x.id===id);if(!m)return;
if(m.subjects&&m.subjects.length)await ensureSubjects(m.subjects);
const ids=await ensureForIds(m.ids);if(ids.length)startSession({...m,ids});
else toast("Module questions could not be downloaded.")}
function renameModule(id){const m=S.modules.find(x=>x.id===id),n=prompt("Module name",m.name);
if(n){m.name=n;save();vCustom()}}
function dupModule(id){const m=S.modules.find(x=>x.id===id);
S.modules.push({...m,id:uid(),name:m.name+" (copy)",done:false});save();vCustom()}
function delModule(id){if(confirm("Delete this saved module?")){S.modules=S.modules.filter(x=>x.id!==id);save();vCustom()}}
/* ---------- Attempt interface ---------- */
let timerInt=null;
function startSession(mod){const ids=mod.ids.filter(id=>qById(id));
if(!ids.length)return toast("Questions for this module are no longer in the bank.");
att={moduleId:mod.id||null,name:mod.name,ids,mode:mod.mode||"practice",neg:mod.neg??S.settings.neg,
immediate:mod.mode==="test"?false:mod.immediate!==false,timer:!!mod.timer,
endsAt:mod.timer?Date.now()+(mod.duration||30)*60000:null,startedAt:Date.now(),
idx:0,answers:{},visited:{},marked:{},submitted:{},optOrder:{}};
if(mod.shuffleOpts)ids.forEach(id=>{const q=qById(id);att.optOrder[id]=shuffle(q.options.map((_,i)=>i))});
att.visited[ids[0]]=true;persistSession();view="attempt";render();startTimer()}
function persistSession(){S.activeSession=att?{...att}:null;save()}
async function resumeSession(){if(!S.activeSession)return;
const ids=await ensureForIds(S.activeSession.ids);
if(!ids.length)return toast("Session questions could not be downloaded.");
att=S.activeSession;att.ids=ids;att.idx=Math.min(att.idx||0,ids.length-1);
view="attempt";render();startTimer()}
function startTimer(){clearInterval(timerInt);if(!att||!att.timer)return;
timerInt=setInterval(()=>{const el=$("#timer");if(!el||!att)return clearInterval(timerInt);
const left=att.endsAt-Date.now();if(left<=0){clearInterval(timerInt);toast("Time up — submitting.");finishModule();return}
el.textContent="⏱ "+Math.floor(left/60000)+":"+String(Math.floor(left/1000)%60).padStart(2,"0")},500)}
function curQ(){return qById(att.ids[att.idx])}
function optIdx(q){return att.optOrder[q.id]||q.options.map((_,i)=>i)}
function vAttempt(){if(!att)return go("home");const q=curQ();if(!q)return finishModule();
const chosen=att.answers[q.id],sub=att.submitted[q.id],showAns=sub&&att.immediate;
const bm=!!S.bookmarks[q.id];
$("#app").innerHTML=`<div class="row" style="justify-content:space-between"><h1 style="font-size:20px">${esc(att.name)}</h1>
<span class="row"><span class="pill">${att.mode==="test"?"TEST MODE":"PRACTICE"}</span>
${att.timer?'<b id="timer">⏱ --:--</b>':""}</span></div>
<div class="bar" style="margin-bottom:14px"><i style="width:${(att.idx+1)/att.ids.length*100}%"></i></div>
<div class="att"><div class="card"><div class="row" style="justify-content:space-between">
<span><b>Q${att.idx+1} / ${att.ids.length}</b> <span class="pill">${esc(q.subject)}</span>
${q.topic?`<span class="pill">${esc(q.topic)}</span>`:""}${q.exam?`<span class="pill">${esc(q.exam)}${q.year?" "+q.year:""}</span>`:""}</span>
<span class="row"><button class="btn grey sm" onclick="toggleBookmark('${q.id}')">${bm?"🔖 Bookmarked":"☆ Bookmark"}</button>
<button class="btn grey sm" onclick="toggleMark()">${att.marked[q.id]?"🟣 Marked":"Mark for review"}</button></span></div>
<p style="font-size:17px;line-height:1.6;white-space:pre-wrap">${esc(q.text)}</p>
${(q.images||[]).map(src=>`<p><img class="qimg" src="${esc(src)}" alt="Question image" loading="lazy" onclick="zoomImg(this.src)"></p>`).join("")}
<div>${optIdx(q).map((oi,pos)=>{const letter="ABCDE"[pos];let cls="opt";
if(chosen===oi)cls+=" sel";if(showAns&&oi===q.answer)cls+=" right";
if(showAns&&chosen===oi&&oi!==q.answer)cls+=" wrong";
return `<button class="${cls}" onclick="choose(${oi})"><b>${letter}.</b> ${esc(q.options[oi])}</button>`}).join("")}</div>
${showAns?`<details open><summary>${chosen===q.answer?"✅ Correct":"❌ Incorrect"} — Explanation</summary>
<p><b>Correct answer: ${"ABCDE"[optIdx(q).indexOf(q.answer)]}. ${esc(q.options[q.answer]??"")}</b></p>
<p style="white-space:pre-wrap;line-height:1.6">${esc(q.explanation||"No explanation in source file.")}</p>
${(q.expImages||[]).map(src=>`<p><img class="qimg" src="${esc(src)}" alt="Explanation image" loading="lazy" onclick="zoomImg(this.src)"></p>`).join("")}
</details>`:""}
<label class="f">My note<textarea rows="2" placeholder="Personal note for this question…"
onchange="setNote('${q.id}',this.value)">${esc((S.bookmarks[q.id]||{}).note||"")}</textarea></label>
<div class="row" style="margin-top:10px">
<button class="btn grey" ${att.idx===0?"disabled":""} onclick="navQ(-1)">← Previous</button>
<button class="btn" onclick="submitAnswer()" ${chosen===undefined?"disabled":""}>Submit Answer</button>
<button class="btn grey" onclick="showExp()">${att.immediate?"Show Explanation":"Explanation after submit"}</button>
<button class="btn grey" ${att.idx>=att.ids.length-1?"disabled":""} onclick="navQ(1)">Next →</button>
<button class="btn red" onclick="if(confirm('End module and see results?'))finishModule()">End Module</button></div></div>
<div class="card"><h3>Question palette</h3><div class="pal">${att.ids.map((id,i)=>{let cls="";
if(att.marked[id])cls="rev";else if(att.submitted[id]&&att.immediate)
cls=att.answers[id]===qById(id).answer?"ok":"bad";
else if(att.visited[id]||att.answers[id]!==undefined)cls="vis";
if(i===att.idx)cls+=" cur";
return `<button class="${cls}" onclick="jumpQ(${i})">${i+1}${S.bookmarks[id]?'<span class="dot"></span>':""}</button>`}).join("")}</div>
<p class="mut small">⬜ Not visited · 🟦 Visited · 🟩 Correct · 🟥 Incorrect · 🟪 Marked · 🟨 dot = bookmarked
${att.mode==="test"?"<br>Test mode: correctness hidden until submission.":""}</p></div></div>`;
startTimer()}
function zoomImg(src){$("#zoomImg").src=src;$("#zoomDlg").showModal()}
$("#zoomDlg").addEventListener("click",e=>e.currentTarget.close());
function choose(oi){att.answers[curQ().id]=oi;persistSession();vAttempt()}
function navQ(d){att.idx=Math.min(att.ids.length-1,Math.max(0,att.idx+d));
att.visited[curQ().id]=true;persistSession();vAttempt()}
function jumpQ(i){att.idx=i;att.visited[curQ().id]=true;persistSession();vAttempt()}
function toggleMark(){const id=curQ().id;att.marked[id]=!att.marked[id];
const p=S.progress[id]=S.progress[id]||{};p.markedReview=!!att.marked[id];persistSession();vAttempt()}
function showExp(){if(att.answers[curQ().id]===undefined)return toast("Select an option first.");
submitAnswer()}
function submitAnswer(){const q=curQ();if(att.answers[q.id]===undefined)return;
if(!att.submitted[q.id]){att.submitted[q.id]=true;recordAnswer(q,att.answers[q.id]===q.answer)}
persistSession();vAttempt()}
function recordAnswer(q,correct){const p=S.progress[q.id]=S.progress[q.id]||{attempts:0,correctCount:0,incorrectCount:0};
p.attempts++;if(correct){p.correctCount++;p.lastResult="correct"}else{p.incorrectCount++;p.lastResult="incorrect";
const m=S.incorrectMeta[q.id]=S.incorrectMeta[q.id]||{count:0};m.count++;m.lastAt=Date.now();m.revised=false;m.subject=q.subject}
p.lastAt=Date.now();p.subject=q.subject;S.daily[today()]=(S.daily[today()]||0)+1;save()}
function toggleBookmark(id){if(S.bookmarks[id]){if(S.bookmarks[id].note&&!confirm("Remove bookmark? Your note will be removed too."))return;
delete S.bookmarks[id]}else S.bookmarks[id]={folders:["Important Questions"],note:"",at:Date.now(),subject:(qById(id)||{}).subject||refSubject(id)||""};
save();render()}
function setNote(id,note){if(!S.bookmarks[id])S.bookmarks[id]={folders:[],note:"",at:Date.now(),subject:(qById(id)||{}).subject||""};
S.bookmarks[id].note=note;save();toast("Note saved")}
function finishModule(){clearInterval(timerInt);
att.ids.forEach(id=>{if(att.answers[id]!==undefined&&!att.submitted[id]){
att.submitted[id]=true;recordAnswer(qById(id),att.answers[id]===qById(id).answer)}});
let cor=0,inc=0;att.ids.forEach(id=>{if(att.answers[id]===undefined)return;
att.answers[id]===qById(id).answer?cor++:inc++});
const total=att.ids.length,secs=Math.round((Date.now()-att.startedAt)/1000);
const result={id:uid(),name:att.name,at:Date.now(),total,correct:cor,incorrect:inc,
unattempted:total-cor-inc,accuracy:total?Math.round(cor/total*100):0,
marks:+(cor-inc*(att.neg||0)).toFixed(2),maxMarks:total,neg:att.neg||0,seconds:secs,
ids:att.ids.slice(),answers:{...att.answers},mode:att.mode,
subjects:[...new Set(att.ids.map(id=>(qById(id)||{}).subject).filter(Boolean))],
qSubjects:Object.fromEntries(att.ids.map(id=>[id,(qById(id)||{}).subject||""]))};
S.history.push(result);
const mod=S.modules.find(m=>m.id===att.moduleId);if(mod)mod.done=true;
S.activeSession=null;save();att=null;S.lastResult=result;save();view="results";render()}
/* ---------- Results & analytics ---------- */
function donut(cor,inc,un){const t=Math.max(1,cor+inc+un),c=2*Math.PI*54;
const seg=(n,col,off)=>`<circle cx="70" cy="70" r="54" fill="none" stroke="${col}" stroke-width="20"
stroke-dasharray="${n/t*c} ${c}" stroke-dashoffset="${-off/t*c}" transform="rotate(-90 70 70)"/>`;
return `<svg viewBox="0 0 140 140" style="width:170px">${seg(cor,"#16a34a",0)}${seg(inc,"#dc2626",cor)}${seg(un,"#cbd5e1",cor+inc)}
<text x="70" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor">${Math.round(cor/t*100)}%</text></svg>`}
function breakdown(ids,answers,key){const m={};ids.forEach(id=>{const q=qById(id);if(!q){const k=key==="subject"?(refSubject(id)||"General"):"General";m[k]=m[k]||{t:0,c:0};m[k].t++;return}
const k=q[key]||"General";m[k]=m[k]||{t:0,c:0};m[k].t++;if(answers[id]===q.answer)m[k].c++});
return Object.entries(m).map(([k,v])=>({k,...v,acc:v.t?Math.round(v.c/v.t*100):0})).sort((a,b)=>b.acc-a.acc)}
function vResults(){const r=S.lastResult;if(!r)return go("home");
const subj=breakdown(r.ids,r.answers,"subject"),topic=breakdown(r.ids,r.answers,"topic");
$("#app").innerHTML=`<h1>🏁 Result — ${esc(r.name)}</h1>
<div class="card"><div class="row" style="gap:26px">${donut(r.correct,r.incorrect,r.unattempted)}
<div><p class="stat">${r.marks} / ${r.maxMarks} marks</p>
<p>✅ Correct <b>${r.correct}</b> · ❌ Incorrect <b>${r.incorrect}</b> · ⬜ Unattempted <b>${r.unattempted}</b><br>
🎯 Accuracy <b>${r.accuracy}%</b> · ⏱ Time <b>${Math.floor(r.seconds/60)}m ${r.seconds%60}s</b>
· Avg <b>${r.total?Math.round(r.seconds/r.total):0}s/question</b><br>
<span class="mut small">Negative marking: −${r.neg} per wrong answer</span></p></div></div>
<div class="row"><button class="btn" onclick="reviewResult('all')">Review All</button>
<button class="btn grey" onclick="reviewResult('incorrect')">Review Incorrect</button>
<button class="btn grey" onclick="reviewResult('unattempted')">Review Unattempted</button>
<button class="btn grey" onclick="practiceIds(S.lastResult.ids.slice(),'Reattempt: '+S.lastResult.name)">Reattempt Module</button>
<button class="btn teal" onclick="revisionFromResult()">Create Revision Module</button>
<button class="btn ghost" onclick="go('home')">Back to Dashboard</button></div></div>
<div class="grid g2"><div class="card"><h2>Subject-wise accuracy</h2>
${subj.map(s=>`<p class="row" style="justify-content:space-between"><span>${esc(s.k)}</span><b>${s.c}/${s.t} · ${s.acc}%</b></p>
<div class="bar"><i style="width:${s.acc}%"></i></div>`).join("")||'<p class="mut">—</p>'}</div>
<div class="card"><h2>Strong &amp; weak topics</h2>
<p>💪 <b>Strong:</b> ${topic.filter(t=>t.acc>=70).map(t=>esc(t.k)).join(", ")||"—"}</p>
<p>📌 <b>Weak:</b> ${topic.filter(t=>t.acc<50).map(t=>esc(t.k)).join(", ")||"—"}</p>
${topic.map(t=>`<p class="row" style="justify-content:space-between"><span>${esc(t.k)}</span><span>${t.c}/${t.t} · ${t.acc}%</span></p>`).join("")}</div></div>
<div id="reviewBox"></div>`}
function reviewResult(kind){const r=S.lastResult;
const ids=r.ids.filter(id=>{const q=qById(id);
return kind==="all"||(kind==="incorrect"&&r.answers[id]!==undefined&&q&&r.answers[id]!==q.answer)
||(kind==="unattempted"&&r.answers[id]===undefined)});
$("#reviewBox").innerHTML=`<div class="card"><h2>Review (${ids.length})</h2>`+(ids.length?ids.map(id=>{const q=qById(id);
if(!q)return `<p><span class="pill">${esc(refSubject(id)||"Subject")}</span> <span class="mut">Question not downloaded on this device.</span> <button class="btn grey sm" onclick="practiceIds(['${id}'],'Review practice')">⬇️ Download &amp; practice</button></p>`;
return `<details><summary><span class="pill">${esc(q.subject)}</span> ${esc(q.text.slice(0,130))}…</summary>
<p>${q.options.map((o,i)=>`<span class="${i===q.answer?"pill ok":r.answers[id]===i?"pill err":"pill"}">${"ABCDE"[i]}. ${esc(o)}</span>`).join("<br>")}</p>
<p style="white-space:pre-wrap">${esc(q.explanation||"No explanation in source.")}</p></details>`}).join("")
:'<p class="mut">Nothing in this category. 🎉</p>')+"</div>";
$("#reviewBox").scrollIntoView({behavior:"smooth"})}
function revisionFromResult(){const r=S.lastResult;
const ids=r.ids.filter(id=>{const q=qById(id);return!q||r.answers[id]!==q.answer});
if(!ids.length)return toast("No incorrect/unattempted questions — perfect score!");
practiceIds(ids,"Revision: "+r.name)}
function vPerformance(){const st=totalStats();
const subj=SUBJECTS.map(s=>({k:s,...subjectStats(s)})).filter(x=>x.total);
const cal=[];for(let i=27;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);
const k=d.toISOString().slice(0,10);cal.push({d:d.getDate(),n:S.daily[k]||0})}
const month={};Object.entries(S.daily).forEach(([k,n])=>{const m=k.slice(0,7);month[m]=(month[m]||0)+n});
$("#app").innerHTML=`<h1>📊 Performance</h1>${st.total?statCards(st):emptyBank()}
<div class="grid g2" style="margin-top:16px">
<div class="card"><h2>Correct vs incorrect</h2>${donut(st.correct,st.incorrect,st.unattempted)}
<p>✅ ${st.correct} · ❌ ${st.incorrect} · ⬜ ${st.unattempted}</p></div>
<div class="card"><h2>Weekly activity</h2>${barChart(weekly())}
<h3>Monthly progress</h3>${barChart(Object.entries(month).slice(-6).map(([d,n])=>({d:d.slice(2),n})))}</div></div>
<div class="card"><h2>Subject-wise accuracy</h2>${subj.length?subj.map(s=>
`<p class="row" style="justify-content:space-between"><span>${ICONS[s.k]} ${esc(s.k)}</span><b>${s.accuracy}%</b>
<span class="mut small">${s.attempted}/${s.total} attempted</span></p><div class="bar"><i style="width:${s.accuracy}%"></i></div>`).join("")
:'<p class="mut">Attempt a module to see analytics. Nothing here is fabricated.</p>'}</div>
<div class="card"><h2>Study activity (last 28 days)</h2><div class="cal">
${cal.map(c=>`<div class="${c.n?"hit":""}" title="${c.n} questions">${c.d}</div>`).join("")}</div></div>`}
function vHistory(){$("#app").innerHTML=`<h1>🕘 Test History</h1><div class="card">
${S.history.length?`<table><tr><th>Module</th><th>Date</th><th>Score</th><th>Accuracy</th><th>Time</th><th></th></tr>
${S.history.slice().reverse().map(h=>`<tr><td><b>${esc(h.name)}</b><br><span class="mut small">${h.mode}</span></td>
<td>${new Date(h.at).toLocaleString()}</td><td>${h.marks}/${h.maxMarks}</td><td>${h.accuracy}%</td>
<td>${Math.floor(h.seconds/60)}m ${h.seconds%60}s</td>
<td><button class="btn grey sm" onclick="S.lastResult=S.history.find(x=>x.id==='${h.id}');view='results';render()">Review</button></td></tr>`).join("")}</table>`
:'<p class="mut">No tests yet. Create a custom module to begin.</p>'}</div>`}
/* ---------- Bookmarks ---------- */
let bmFilter={folder:"",subject:"",q:""};
function vBookmarks(){const allIds=Object.keys(S.bookmarks);
const ids=allIds.filter(id=>qById(id));const missing=allIds.length-ids.length;
const list=ids.map(qById).filter(q=>(!bmFilter.folder||(S.bookmarks[q.id].folders||[]).includes(bmFilter.folder))
&&(!bmFilter.subject||q.subject===bmFilter.subject)
&&(!bmFilter.q||(q.text+q.topic).toLowerCase().includes(bmFilter.q.toLowerCase())));
$("#app").innerHTML=`<h1>🔖 Bookmarks (${allIds.length})</h1>
${missing?`<div class="card"><p class="mut">${missing} bookmarked question(s) are in subjects not downloaded on this device.</p>
<button class="btn teal sm" onclick="ensureForIds(Object.keys(S.bookmarks)).then(()=>vBookmarks())">⬇️ Download needed subjects</button></div>`:""}
<div class="card"><div class="row"><input placeholder="Search bookmarks…" value="${esc(bmFilter.q)}"
oninput="bmFilter.q=this.value;vBookmarks()" style="flex:1;min-width:180px">
<select onchange="bmFilter.subject=this.value;vBookmarks()"><option value="">All subjects</option>
${SUBJECTS.map(s=>`<option ${bmFilter.subject===s?"selected":""}>${esc(s)}</option>`).join("")}</select>
<button class="btn teal" ${list.length?"":"disabled"} onclick="practiceIds(${JSON.stringify(allIds)},'Bookmarks Revision')">▶ Module from these</button></div>
<p>${["",...S.folders].map(f=>`<span class="chip ${bmFilter.folder===f?"on":""}"
onclick="bmFilter.folder='${esc(f).replace(/'/g,"\\'")}';vBookmarks()">${f||"All folders"}</span>`).join("")}</p>
<div class="row"><input id="newFolder" placeholder="New folder name">
<button class="btn grey sm" onclick="addFolder()">+ Create folder</button>
${bmFilter.folder?`<button class="btn grey sm" onclick="renameFolder()">Rename “${esc(bmFilter.folder)}”</button>`:""}</div></div>
${list.length?list.map(q=>`<div class="card"><span class="pill">${esc(q.subject)}</span>
${q.topic?`<span class="pill">${esc(q.topic)}</span>`:""}<p style="white-space:pre-wrap">${esc(q.text)}</p>
<p>${S.folders.map(f=>`<span class="chip ${(S.bookmarks[q.id].folders||[]).includes(f)?"on":""}"
onclick="toggleFolder('${q.id}','${esc(f).replace(/'/g,"\\'")}')">${esc(f)}</span>`).join("")}</p>
<label class="f">My note<textarea rows="2" onchange="setNote('${q.id}',this.value)">${esc(S.bookmarks[q.id].note||"")}</textarea></label>
<div class="row"><button class="btn sm" onclick="practiceIds(['${q.id}'],'Bookmark practice')">Practice</button>
<button class="btn red sm" onclick="toggleBookmark('${q.id}')">Remove bookmark</button></div></div>`).join("")
:'<div class="card empty"><div class="big">🔖</div><p class="mut">No bookmarks here yet. Tap ☆ Bookmark on any question.</p></div>'}`}
function addFolder(){const n=$("#newFolder").value.trim();if(!n)return;
if(!S.folders.includes(n))S.folders.push(n);save();vBookmarks()}
function renameFolder(){const old=bmFilter.folder,n=prompt("Folder name",old);if(!n)return;
S.folders=S.folders.map(f=>f===old?n:f);
Object.values(S.bookmarks).forEach(b=>b.folders=(b.folders||[]).map(f=>f===old?n:f));
bmFilter.folder=n;save();vBookmarks()}
function toggleFolder(id,f){const b=S.bookmarks[id];b.folders=b.folders||[];
const i=b.folders.indexOf(f);i>=0?b.folders.splice(i,1):b.folders.push(f);save();vBookmarks()}
/* ---------- Incorrect & revision ---------- */
function incorrectList(){return pubQ().filter(q=>S.incorrectMeta[q.id]||(prog(q.id)&&prog(q.id).lastResult==="incorrect"))}
function incorrectIds(){return[...new Set([...Object.keys(S.incorrectMeta),
...Object.entries(S.progress).filter(([,p])=>p&&p.lastResult==="incorrect").map(([id])=>id)])]}
function vIncorrect(){const list=incorrectList();const allIds=incorrectIds();
const missing=allIds.length-list.length;
const bySubj={},byTopic={};list.forEach(q=>{bySubj[q.subject]=(bySubj[q.subject]||0)+1;
const t=q.topic||"General";byTopic[t]=(byTopic[t]||0)+1});
$("#app").innerHTML=`<h1>❌ Incorrect Questions (${allIds.length})</h1>
${missing?`<div class="card"><p class="mut">${missing} incorrect question(s) are in subjects not downloaded on this device.</p>
<button class="btn teal sm" onclick="ensureForIds(incorrectIds()).then(()=>vIncorrect())">⬇️ Download needed subjects</button></div>`:""}
<div class="card"><div class="row"><button class="btn" ${allIds.length?"":"disabled"}
onclick="practiceIds(${JSON.stringify(allIds)},'Mistakes Revision')">▶ Reattempt all mistakes</button>
<button class="btn teal" ${allIds.length?"":"disabled"}
onclick="practiceIds(${JSON.stringify(allIds.filter(id=>!S.incorrectMeta[id]?.mastered))},'Unmastered Mistakes')">Module: not mastered</button></div>
<p class="mut small">By subject: ${Object.entries(bySubj).map(([k,n])=>esc(k)+" ("+n+")").join(" · ")||"—"}<br>
By topic: ${Object.entries(byTopic).slice(0,15).map(([k,n])=>esc(k)+" ("+n+")").join(" · ")||"—"}</p></div>
${list.length?list.slice().sort((a,b)=>((S.incorrectMeta[b.id]||{}).lastAt||0)-((S.incorrectMeta[a.id]||{}).lastAt||0))
.map(q=>{const m=S.incorrectMeta[q.id]||{};return `<div class="card">
<span class="pill">${esc(q.subject)}</span> ${q.topic?`<span class="pill">${esc(q.topic)}</span>`:""}
${m.count>1?`<span class="pill err">Wrong ${m.count}×</span>`:""}
${m.mastered?'<span class="pill ok">Mastered</span>':m.revised?'<span class="pill warn">Revised</span>':""}
<p style="white-space:pre-wrap">${esc(q.text.slice(0,300))}</p>
<div class="row"><button class="btn sm" onclick="practiceIds(['${q.id}'],'Mistake reattempt')">Reattempt</button>
<button class="btn grey sm" onclick="markMistake('${q.id}','revised')">Mark revised</button>
<button class="btn grey sm" onclick="markMistake('${q.id}','mastered')">Mark mastered</button></div></div>`}).join("")
:'<div class="card empty"><div class="big">🎉</div><p class="mut">No incorrect questions recorded. Attempt a module first.</p></div>'}`}
function markMistake(id,k){const m=S.incorrectMeta[id]=S.incorrectMeta[id]||{count:1};m[k]=true;
if(!m.subject)m.subject=refSubject(id)||"";save();vIncorrect()}
function vRevision(){const dueIds=[...new Set([...Object.keys(S.bookmarks),...incorrectIds(),
...Object.entries(S.progress).filter(([,p])=>p&&p.lastAt&&Date.now()-p.lastAt>7*864e5).map(([id])=>id)])];
const due=dueIds.map(id=>({id}));
const weak=SUBJECTS.map(s=>({s,...subjectStats(s)}))
.filter(x=>x.attempted>=3&&x.accuracy<60).sort((a,b)=>a.accuracy-b.accuracy);
const daily=shuffle(due.map(q=>q.id)).slice(0,S.settings.dailyGoal);
$("#app").innerHTML=`<h1>🔁 Daily Revision</h1>
<div class="grid g3">${[["Due for revision",due.length],["Bookmarked",Object.keys(S.bookmarks).length],
["Incorrect pending",incorrectIds().filter(id=>!S.incorrectMeta[id]?.mastered).length],
["Today's goal",S.settings.dailyGoal],["Done today",S.daily[today()]||0],["Streak 🔥",streak()]]
.map(x=>`<div class="card" style="margin:0"><div class="mut small">${x[0]}</div><div class="stat">${x[1]}</div></div>`).join("")}</div>
<div class="card" style="margin-top:16px"><h2>Personalized daily module</h2>
<p class="mut">Bookmarked + incorrect + not revised in 7 days, up to your daily goal.</p>
<button class="btn teal" ${daily.length?"":"disabled"} onclick="practiceIds(${JSON.stringify(daily)},'Daily Revision')">▶ Start (${daily.length} questions)</button>
${daily.length?"":'<p class="mut">Nothing due — start practicing a subject first.</p>'}</div>
<div class="card"><h2>Weak subjects</h2>${weak.length?weak.map(w=>
`<p class="row" style="justify-content:space-between"><span>${ICONS[w.s]} ${esc(w.s)}</span><b>${w.accuracy}%</b>
<button class="btn grey sm" onclick="practiceSubject('${esc(w.s)}')">Practice</button></p>`).join("")
:'<p class="mut">No weak subject detected yet (needs 3+ attempts per subject).</p>'}</div>`}
/* ---------- Settings, backup, Firebase (default project cqbank-d2412) ---------- */
function download(name,text){const a=document.createElement("a");
a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));a.download=name;a.click();
setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function vSettings(){const fb=fbConfig(),fbOverride=!!S.settings.firebaseConfig;
$("#app").innerHTML=`<h1>⚙️ Settings</h1>
<div class="card"><h2>Study</h2>
<label class="f">Daily goal (questions)<input type="number" min="1" value="${S.settings.dailyGoal}"
onchange="S.settings.dailyGoal=parseInt(this.value)||50;save();toast('Saved')"></label>
<label class="f">Default negative marking<input type="number" step="0.25" min="0" value="${S.settings.neg}"
onchange="S.settings.neg=parseFloat(this.value)||0;save();toast('Saved')"></label>
<p><button class="btn grey" onclick="toggleTheme()">Toggle light / dark mode</button></p></div>
<div class="card"><h2>☁️ Login &amp; cross-device sync (Firebase)</h2>
${fb?`<p><span class="pill ok">Connected ✓</span> <span id="fbUser" class="mut">${esc(window.__cbqUser||"Not signed in")}</span></p>
<p class="mut small">Login to sync progress, bookmarks, notes, modules and history across devices. Without login everything still works locally in this browser.</p>
<div class="row"><input id="fbEmail" type="email" placeholder="Email">
<input id="fbPass" type="password" placeholder="Password">
<button class="btn sm" onclick="fbAuth('in')">Login</button>
<button class="btn grey sm" onclick="fbAuth('up')">Register</button>
<button class="btn grey sm" onclick="fbAuth('reset')">Reset password</button>
<button class="btn grey sm" onclick="fbAuth('out')">Logout</button></div>`
:`<p><span class="pill warn">Local mode</span> Add a Firebase config for login &amp; cross-device sync.
Everything works locally without it; progress stays in this browser.</p>`}
<p class="mut small">Free Spark plan is enough to start. Sync covers progress, bookmarks, notes, modules and history — not the question bank or images.</p></div>
<div class="card"><h2>💾 Backup</h2><div class="row">
<button class="btn grey" onclick="download('cqbank-progress-backup.json',JSON.stringify(S,null,1))">Export progress backup</button>
<label class="btn grey" style="display:inline-block">Import progress backup
<input type="file" accept=".json" hidden onchange="importProgress(this)"></label>
</div><p class="mut small">${manifestTotal()} questions in the full bank · ${Q.length} downloaded on this device.</p></div>
<div class="card"><h2>⬇️ Downloaded subjects (${downloadedList().length}/19)</h2>
<p class="mut small">Subjects download when you open them and stay saved for offline practice. Full bank: ${fmtMB(MANIFEST?MANIFEST.totalBytes||0:0)}.</p>
${SUBJECTS.map(s=>{const dl=isDownloaded(s);return `<p class="row" style="justify-content:space-between">
<span>${ICONS[s]} <b>${esc(s)}</b> <span class="mut small">${subjectTotal(s)} questions · ${fmtMB(subjectBytes(s))}</span></span>
${dl?'<span class="pill ok">Downloaded ✓</span>':`<button class="btn grey sm" onclick="ensureSubject('${esc(s)}').then(()=>vSettings())">⬇️ Download</button>`}</p>`}).join("")}
<div class="row" style="margin-top:12px">
<button class="btn teal" onclick="downloadAllSubjects().then(()=>vSettings())">⬇️ Download all subjects</button>
<button class="btn red" onclick="clearDownloadedBank()">Clear downloaded bank</button></div>
<p class="mut small">Clearing removes downloaded questions only — progress, bookmarks, notes, modules and history are kept.</p></div>
${window.__cbqAdmin?`<div class="card"><h2>🛠️ Admin</h2><p class="mut">Import questions, edit bank, review incomplete items.</p><button class="btn" onclick="go('admin')">Open Admin</button></div>`:""}`}
function importProgress(inp){const f=inp.files[0];if(!f)return;f.text().then(t=>{try{const d=JSON.parse(t);
if(!d||typeof d!=="object"||!d.progress)throw 0;S=d;save();toast("Progress restored.");render()}
catch(e){toast("Invalid backup file.")}})}
function saveFirebase(){try{const c=JSON.parse($("#fbCfg").value);
if(!c.apiKey||!c.projectId)throw 0;S.settings.firebaseConfig=c;save();initFirebase();toast("Firebase connecting…");if(adminOK)vAdmin();else vSettings()}
catch(e){toast("Paste a valid Firebase config JSON.")}}
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");
s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
/* Merge cloud data into local without wiping anything: union + newer-wins. */
function mergeCloud(d){if(!d)return;
const newer=(a,b)=>((b&&b.lastAt)||0)>((a&&a.lastAt)||0)?b:a;
Object.entries(d.progress||{}).forEach(([id,v])=>{S.progress[id]=newer(S.progress[id],v)});
Object.entries(d.bookmarks||{}).forEach(([id,v])=>{const l=S.bookmarks[id];
if(!l)S.bookmarks[id]=v;else S.bookmarks[id]={...newer(l,v),
folders:[...new Set([...(l.folders||[]),...(v.folders||[])])],
note:(v.note&&v.note.length>(l.note||"").length)?v.note:(l.note||"")}});
S.folders=[...new Set([...(S.folders||[]),...(d.folders||[])])];
const modIds=new Set(S.modules.map(m=>m.id));
(d.modules||[]).forEach(m=>{if(!modIds.has(m.id))S.modules.push(m)});
const histIds=new Set(S.history.map(h=>h.id));
(d.history||[]).forEach(h=>{if(!histIds.has(h.id))S.history.push(h)});
S.history.sort((a,b)=>(a.at||0)-(b.at||0));
Object.entries(d.daily||{}).forEach(([k,v])=>{S.daily[k]=Math.max(S.daily[k]||0,v||0)});
Object.entries(d.incorrectMeta||{}).forEach(([id,v])=>{const l=S.incorrectMeta[id];
S.incorrectMeta[id]=l?{...newer(l,v),count:Math.max(l.count||0,v.count||0),
revised:!!(l.revised||v.revised),mastered:!!(l.mastered||v.mastered)}:v})}
async function initFirebase(){const c=fbConfig();if(!c)return;
try{if(!window.firebase){const v="10.12.2";
await loadScript(`https://www.gstatic.com/firebasejs/${v}/firebase-app-compat.js`);
await loadScript(`https://www.gstatic.com/firebasejs/${v}/firebase-auth-compat.js`);
await loadScript(`https://www.gstatic.com/firebasejs/${v}/firebase-firestore-compat.js`)}
if(!firebase.apps.length)firebase.initializeApp(c);
firebase.auth().onAuthStateChanged(async u=>{window.__cbqUser=u?u.email:"";checkAdmin(u?u.email:"");if(!u)adminOK=false;
$("#syncBadge").textContent=u?"☁️ "+u.email:"☁️ Firebase: signed out";
if(u){try{const doc=await firebase.firestore().collection("cqbankUsers").doc(u.uid).get();
if(doc.exists){mergeCloud(doc.data());localStorage.setItem(LS,JSON.stringify(S));render();
toast("Synced from cloud ☁️");if(window.__cbqSync)window.__cbqSync()}}catch(e){console.warn(e)}}
if(view==="settings")vSettings()});
let syncT=null;window.__cbqSync=()=>{const u=firebase.auth().currentUser;if(!u)return;
clearTimeout(syncT);syncT=setTimeout(()=>{const {progress,bookmarks,folders,modules,history,daily,incorrectMeta}=S;
firebase.firestore().collection("cqbankUsers").doc(u.uid)
.set({progress,bookmarks,folders,modules,history,daily,incorrectMeta,updatedAt:Date.now()},{merge:true})
.catch(e=>console.warn(e))},3000)}}
catch(e){$("#syncBadge").textContent="Local mode (sync unavailable)";console.warn(e)}}
async function fbAuth(kind){if(!window.firebase)return toast("Firebase still loading…");
const email=($("#fbEmail")||{}).value,pass=($("#fbPass")||{}).value;
try{if(kind==="in")await firebase.auth().signInWithEmailAndPassword(email,pass);
else if(kind==="up")await firebase.auth().createUserWithEmailAndPassword(email,pass);
else if(kind==="reset"){await firebase.auth().sendPasswordResetEmail(email);toast("Reset email sent.")}
else await firebase.auth().signOut();if(kind!=="reset")toast("Done ✓")}
catch(e){toast(e.message)}}
/* ---------- Admin + import parser ---------- */
function adminUnlock(){const v=$("#pinIn").value.trim();
if(!S.settings.adminPin){if(v.length<4){toast("PIN min 4 digits");return}S.settings.adminPin=v;save();adminOK=true;vAdmin();return}
if(v===S.settings.adminPin){adminOK=true;vAdmin()}else toast("Wrong PIN")}
function vAdmin(){if(!window.__cbqAdmin){$("#app").innerHTML=`<div class="card empty"><div class="big">🔐</div><h2>Admin only</h2><p class="mut">Sign in with the admin account from Settings to access this section.</p><p><button class="btn" onclick="go('settings')">Go to Settings</button></p></div>`;return}
if(!adminOK){const hasPin=!!S.settings.adminPin;$("#app").innerHTML=`<div class="card empty">
<div class="big">🔐</div><h2>Admin</h2><p class="mut">${hasPin?"Enter Admin PIN.":"First time: set an Admin PIN (min 4 digits) for this browser."}</p>
<input id="pinIn" type="password" inputmode="numeric" placeholder="PIN">
<p><button class="btn" onclick="adminUnlock()">${hasPin?"Unlock":"Set PIN & open"}</button></p></div>`;return}
const incomplete=Q.filter(q=>q.incomplete);const fb=fbConfig(),fbOverride=!!S.settings.firebaseConfig;
$("#app").innerHTML=`<h1>🛠️ Admin — Question Bank (${Q.length} downloaded / ${manifestTotal()} total)</h1>
<p class="mut small">Admin lists show downloaded subjects only. <button class="btn grey sm" onclick="downloadAllSubjects().then(()=>vAdmin())">⬇️ Download all subjects</button></p>
<div class="card"><h2>Import questions</h2>
<p class="mut">Upload subject HTML files (multiple allowed) or a CqBank JSON bank. Existing progress is never overwritten;
duplicates are detected by question-text hash and skipped.</p>
<div class="row"><label class="btn teal" style="display:inline-block">📥 Import HTML / JSON files
<input type="file" accept=".html,.htm,.json" multiple hidden onchange="importFiles(this)"></label>
<button class="btn grey" onclick="download('cqbank-question-bank.json',JSON.stringify(Q,null,1))">Export bank JSON</button></div>
<label class="f">…or load bank JSON from URL (e.g. GitHub raw file)
<span class="row"><input id="bankUrl" placeholder="https://raw.githubusercontent.com/…" style="flex:1;min-width:220px">
<button class="btn" onclick="importFromUrl()">Load</button></span></label>
<label class="f">Default subject for files without subject info<select id="defSubject">
<option value="">Auto-detect from file</option>${SUBJECTS.map(s=>`<option>${esc(s)}</option>`).join("")}</select></label>
<div id="importReport">${lastImport?reportHtml(lastImport):""}</div></div>
<div class="card"><h2>⚠️ Incomplete questions (${incomplete.length})</h2>
${incomplete.length?incomplete.slice(0,50).map(q=>`<p><span class="pill warn">${esc((q.issues||[]).join(", "))}</span>
${esc(q.text.slice(0,120))}… <button class="btn grey sm" onclick="editQ('${q.id}')">Fix</button></p>`).join("")
:'<p class="mut">None. Questions missing answer/options/explanation will appear here.</p>'}</div>
<div class="card"><h2>Questions</h2><div class="row">
<input id="adminSearch" placeholder="Search bank…" style="flex:1;min-width:180px" oninput="adminList()">
<button class="btn" onclick="editQ('')">+ Add question manually</button></div><div id="adminList"></div></div>
<div class="card"><h2>☁️ Firebase project (admin only)</h2>
<p class="mut small">Default project is built in. Override only if migrating projects.</p>

<label class="f">Firebase config JSON (override)<textarea id="fbCfg" rows="5" placeholder='{"apiKey":"…","authDomain":"…","projectId":"…","appId":"…"}'>${fbOverride?esc(JSON.stringify(fb,null,1)):""}</textarea></label>
<div class="row"><button class="btn teal sm" onclick="saveFirebase()">Save override &amp; connect</button>
${fbOverride?'<button class="btn red sm" onclick="S.settings.firebaseConfig=null;save();location.reload()">Back to default project</button>':""}</div>
</div>
<div class="card"><h2>Admin PIN</h2><div class="row"><input id="newPin" type="password" inputmode="numeric" placeholder="New PIN (min 4 digits)">
<button class="btn grey" onclick="const v=$('#newPin').value.trim();if(v.length<4){toast('PIN min 4 digits')}else{S.settings.adminPin=v;adminOK=true;save();toast('PIN updated')}">Set PIN</button></div>
<p class="mut small">Local convenience lock only. Real protection needs Firebase Auth + security rules.</p></div>
<div id="editBox"></div>`;adminList()}
function reportHtml(r){return `<div class="card" style="background:rgba(13,148,136,.08)"><h3>Import report</h3>
<p>✅ Imported <b>${r.imported}</b> · ♻️ Duplicates skipped <b>${r.duplicates}</b> · ❌ Failed blocks <b>${r.failed}</b><br>
⚠️ Missing answer <b>${r.missingAnswer}</b> · Missing explanation <b>${r.missingExp}</b> · Missing image refs <b>${r.missingImg}</b></p>
${r.notes.length?`<p class="mut small">${r.notes.map(esc).join("<br>")}</p>`:""}</div>`}
function adminList(){const t=(($("#adminSearch")||{}).value||"").toLowerCase();
const list=Q.filter(q=>!t||(q.text+q.subject+(q.topic||"")).toLowerCase().includes(t)).slice(0,60);
$("#adminList").innerHTML=list.length?list.map(q=>`<p class="row" style="justify-content:space-between">
<span><span class="pill">${esc(q.subject)}</span> ${q.published===false?'<span class="pill warn">Unpublished</span>':""}
${esc(q.text.slice(0,110))}…</span><span class="row">
<button class="btn grey sm" onclick="editQ('${q.id}')">Edit</button>
<button class="btn grey sm" onclick="togglePub('${q.id}')">${q.published===false?"Publish":"Unpublish"}</button>
<button class="btn red sm" onclick="delQ('${q.id}')">Delete</button></span></p>`).join("")
+(Q.length>60?'<p class="mut small">Showing first 60 — search to narrow.</p>':"")
:'<p class="mut">Bank is empty. Import HTML files above.</p>'}
function togglePub(id){const q=qById(id);q.published=q.published===false?true:false;
persistQuestions();adminList()}
function delQ(id){if(confirm("Delete this question permanently? Student progress for it stays but becomes inactive.")){
Q=Q.filter(q=>q.id!==id);persistQuestions();vAdmin()}}
function editQ(id){const q=id?qById(id):{subject:SUBJECTS[0],options:["","","",""],answer:0,published:true};
$("#editBox").innerHTML=`<div class="card"><h2>${id?"Edit":"Add"} question</h2>
<label class="f">Subject<select id="eSubject">${SUBJECTS.map(s=>`<option ${q.subject===s?"selected":""}>${esc(s)}</option>`).join("")}</select></label>
<div class="grid g3"><label class="f">Topic<input id="eTopic" value="${esc(q.topic||"")}"></label>
<label class="f">Exam<select id="eExam"><option value="">—</option>${EXAMS.map(e=>`<option ${q.exam===e?"selected":""}>${e}</option>`).join("")}</select></label>
<label class="f">Year<input id="eYear" value="${esc(q.year||"")}"></label></div>
<label class="f">Question<textarea id="eText" rows="4">${esc(q.text||"")}</textarea></label>
${[0,1,2,3].map(i=>`<label class="f">Option ${"ABCD"[i]}<input id="eOpt${i}" value="${esc(q.options[i]||"")}"></label>`).join("")}
<label class="f">Correct option<select id="eAns">${[0,1,2,3].map(i=>`<option value="${i}" ${q.answer===i?"selected":""}>${"ABCD"[i]}</option>`).join("")}</select></label>
<label class="f">Explanation<textarea id="eExp" rows="4">${esc(q.explanation||"")}</textarea></label>
<div class="row"><button class="btn" onclick="saveQ('${id}')">Save question</button>
<button class="btn grey" onclick="$('#editBox').innerHTML=''">Cancel</button></div></div>`;
$("#editBox").scrollIntoView({behavior:"smooth"})}
function saveQ(id){const text=$("#eText").value.trim();
const options=[0,1,2,3].map(i=>$("#eOpt"+i).value.trim()).filter(Boolean);
if(!text||options.length<2)return toast("Question + at least 2 options required.");
const data={subject:$("#eSubject").value,topic:$("#eTopic").value.trim(),exam:$("#eExam").value,
year:$("#eYear").value.trim(),text,options,answer:Math.min(+$("#eAns").value,options.length-1),
explanation:$("#eExp").value.trim()};
if(id)Object.assign(qById(id),data,{incomplete:false,issues:[]});
else Q.push({id:hash(text),images:[],expImages:[],published:true,addedAt:Date.now(),...data});
persistQuestions();toast("Saved ✓");vAdmin()}
async function importFromUrl(){const url=$("#bankUrl").value.trim();if(!url)return;
try{const r=await fetch(url);if(!r.ok)throw new Error(r.status);
mergeImported(normalizeBank(await r.json()),"URL")}catch(e){toast("Could not load URL: "+e.message)}}
async function importFiles(inp){const files=[...inp.files];if(!files.length)return;
let all=[],report={imported:0,duplicates:0,failed:0,missingAnswer:0,missingExp:0,missingImg:0,notes:[]};
for(const f of files){const text=await f.text();
if(/\.json$/i.test(f.name)){try{all=all.concat(normalizeBank(JSON.parse(text)))}
catch(e){report.failed++;report.notes.push(f.name+": invalid JSON")}}
else{const r=parseHtmlBank(text,f.name);all=all.concat(r.questions);report.failed+=r.failed;
report.notes.push(`${f.name}: ${r.questions.length} questions parsed`)}}
mergeImported(all,null,report);inp.value=""}
function normalizeBank(d){const arr=Array.isArray(d)?d:(d.questions||[]);
return arr.map(q=>({subject:q.subject||"Medicine",topic:q.topic||"",subtopic:q.subtopic||"",
exam:q.exam||"",year:q.year||"",type:q.type||"",difficulty:q.difficulty||"",
text:String(q.text||q.question||"").trim(),
options:Array.isArray(q.options)?q.options.map(String):["A","B","C","D","E"].filter(k=>q.options&&q.options[k]!=null).map(k=>String(q.options[k])),
answer:typeof q.answer==="number"?q.answer:"ABCDE".indexOf(String(q.answer||"").toUpperCase()),
explanation:String(q.explanation||""),images:q.images||[],expImages:q.expImages||[],sourceId:q.sourceId||"",num:q.num??null,missingImages:q.missingImages||0,
published:q.published!==false})).filter(q=>q.text&&q.options.length>=2)}
function mergeImported(list,src,report,opts){opts=opts||{};report=report||{imported:0,duplicates:0,failed:0,missingAnswer:0,missingExp:0,missingImg:0,notes:[]};
const seen=new Set(Q.map(q=>hash(q.text.toLowerCase().replace(/\s+/g," "))));
const newQs=[];
list.forEach(q=>{const key=hash(q.text.toLowerCase().replace(/\s+/g," "));
if(seen.has(key)){report.duplicates++;const ex=qById(key);if(ex&&q.type==="pyq"&&ex.type!=="pyq"){ex.type="pyq";newQs.push(ex)}return}seen.add(key);
q.id=key;q.addedAt=Date.now();q.issues=[];
if(q.answer<0||q.answer>=q.options.length){q.issues.push("missing answer");report.missingAnswer++;q.answer=0}
if(!q.explanation){q.issues.push("missing explanation");report.missingExp++}
if(q.missingImages){report.missingImg+=q.missingImages;q.issues.push(q.missingImages+" missing image(s)")}
q.incomplete=q.issues.length>0;Q.push(q);newQs.push(q);report.imported++});
persistQuestions(newQs);lastImport=report;if(!opts.silent){toast(`Imported ${report.imported} questions`);vAdmin()}return report}
/* Best-effort HTML question parser: common QBank export patterns. */
function guessSubject(name,text){const hay=(name+" "+text.slice(0,400)).toLowerCase();
const alias=[["Community Medicine (PSM)",/psm|community|spm/],["Obstetrics and Gynecology",/obg|obstetric|gynae|gyne/],
["Forensic Medicine",/forensic|fmt/],["ENT",/\bent\b|otorhino/],["Anesthesia",/anaesth|anesth/]];
for(const s of SUBJECTS)if(hay.includes(s.toLowerCase().split(" (")[0]))return s;
for(const[a,r]of alias)if(r.test(hay))return a;return null}
/* Embedded-bank format: const QUESTIONS=[{id,topic,num,qid,question,options:{A..D},answer,explanation,q_images,exp_images}]
   + const IMAGES={img_0001:"data:image/..."} — parsed with JSON.parse only, file JS is never executed. */
function extractLiteral(html,name,open){const i=html.search(new RegExp("(?:const|let|var)\\s+"+name+"\\s*="));
if(i<0)return null;const j=html.indexOf(open,i);if(j<0)return null;
const close=open==="["?"]":"}";let depth=0,ins=false,esc=false;
for(let k=j;k<html.length;k++){const c=html[k];
if(ins){if(esc)esc=false;else if(c==="\\")esc=true;else if(c==='"')ins=false}
else{if(c==='"')ins=true;else if(c===open)depth++;
else if(c===close){depth--;if(depth===0){try{return JSON.parse(html.slice(j,k+1))}catch(e){return null}}}}}
return null}
function parseEmbeddedBank(html,filename){const qs=extractLiteral(html,"QUESTIONS","[");
if(!Array.isArray(qs)||!qs.length||!qs[0]||!("question" in qs[0]))return null;
const imgs=extractLiteral(html,"IMAGES","{")||{};
const titleM=html.match(/<title>([^<]*)<\/title>/i);
const defSubj=($("#defSubject")||{}).value||"";
const subject=defSubj||guessSubject(filename,titleM?titleM[1]:"")||"Medicine";
let failed=0;const questions=[];
qs.forEach(q=>{try{const opts=Array.isArray(q.options)?q.options.map(String)
:["A","B","C","D","E"].filter(k=>q.options&&q.options[k]!=null).map(k=>String(q.options[k]));
const text=String(q.question||"").trim();if(!text||opts.length<2){failed++;return}
const mapImgs=arr=>(arr||[]).map(k=>imgs[k]||null);
const qi=mapImgs(q.q_images),ei=mapImgs(q.exp_images);
questions.push({subject,topic:String(q.topic||"").replace(/^\d+[-_ ]*/,""),subtopic:"",
exam:"",year:"",type:/pyq/i.test(String(q.topic||""))?"pyq":qi.some(Boolean)?"image":(text.length>220?"clinical":""),difficulty:"",
sourceId:q.qid||String(q.id||""),text,options:opts,
answer:typeof q.answer==="number"?q.answer:"ABCDE".indexOf(String(q.answer||"").trim().toUpperCase()[0]),
explanation:String(q.explanation||""),images:qi.filter(Boolean),expImages:ei.filter(Boolean),
missingImages:qi.concat(ei).filter(x=>!x).length,published:true})}catch(e){failed++}});
return{questions,failed}}
function parseHtmlBank(html,filename){const emb=parseEmbeddedBank(html,filename);
if(emb)return emb;
const doc=new DOMParser().parseFromString(html,"text/html");
const defSubj=($("#defSubject")||{}).value||"";
const fileSubject=defSubj||guessSubject(filename,doc.body?doc.body.textContent:"");
let blocks=[...doc.querySelectorAll(".question,.qbank-question,.mcq,[data-question],.question-block,.ques")];
if(!blocks.length){ /* smallest elements containing A–D option pattern */
const cand=[...doc.querySelectorAll("div,li,section,article,td")].filter(el=>{
const t=el.textContent;return t.length>40&&/(^|\n|\s)A[\).:\-]\s/.test(t)&&/(^|\n|\s)B[\).:\-]\s/.test(t)});
blocks=cand.filter(el=>!cand.some(o=>o!==el&&el.contains(o)))}
const questions=[];let failed=0;
blocks.forEach(el=>{try{const q=parseBlock(el,fileSubject);q?questions.push(q):failed++}
catch(e){failed++}});
return{questions,failed}}
function parseBlock(el,fileSubject){
const clone=el.cloneNode(true);
clone.querySelectorAll("script,style").forEach(n=>n.remove());
const expEl=clone.querySelector(".explanation,.explain,.solution,[data-explanation]");
let explanation=expEl?expEl.textContent.trim():"";
if(expEl)expEl.remove();
const ansEl=clone.querySelector(".correct-answer,.answer,[data-answer]");
let answer=-1;
const dataAns=el.getAttribute("data-answer")||(ansEl&&ansEl.getAttribute("data-answer"));
if(dataAns)answer="ABCDE".indexOf(dataAns.trim().toUpperCase()[0]);
const images=[...el.querySelectorAll("img")].map(i=>i.getAttribute("src")).filter(Boolean);
let raw=clone.innerText||clone.textContent||"";
raw=raw.replace(/\r/g,"").replace(/[ \t]+/g," ").trim();
if(!explanation){const m=raw.match(/explanation[:\-]?\s*([\s\S]+)$/i);
if(m){explanation=m[1].trim();raw=raw.slice(0,m.index).trim()}}
const ansMatch=raw.match(/(?:correct\s*)?answer\s*[:\-]?\s*\(?([A-E])\b/i);
if(answer<0&&ansMatch)answer="ABCDE".indexOf(ansMatch[1].toUpperCase());
if(ansEl&&answer<0){const m=ansEl.textContent.match(/\b([A-E])\b/);if(m)answer="ABCDE".indexOf(m[1])}
/* options marked correct in markup */
if(answer<0){const opts=[...el.querySelectorAll("li,.option")];
const ci=opts.findIndex(o=>/correct|right-answer/.test(o.className)||/✓|✔/.test(o.textContent));
if(ci>=0&&ci<5)answer=ci}
raw=raw.replace(/(?:correct\s*)?answer\s*[:\-]?\s*\(?[A-E]\)?\.?\s*$/i,"").trim();
/* split options A. B. C. D. (E.) */
const parts=raw.split(/(?:^|\n)\s*\(?([A-E])[\).:\-]\s+/);
let text,options=[];
if(parts.length>=5){text=parts[0].trim();
for(let i=1;i<parts.length;i+=2)options.push((parts[i+1]||"").trim().replace(/\n+/g," "))}
else{const lis=[...clone.querySelectorAll("li,.option")].map(n=>n.textContent.trim()).filter(Boolean);
if(lis.length>=2){options=lis.map(o=>o.replace(/^\(?[A-E][\).:\-]\s*/,"").replace(/[✓✔]/g,"").trim());
text=raw;lis.forEach(o=>{text=text.replace(o,"")});text=text.trim()}
else return null}
options=options.filter(Boolean).slice(0,5);
text=text.replace(/^q(?:uestion)?\s*\d+\s*[.):\-]?\s*/i,"").trim();
if(!text||options.length<2)return null;
const meta=(el.getAttribute("data-subject")||"")+" "+raw.slice(0,200);
const examM=meta.match(/NEET\s?PG|INI-?CET|FMGE|UPSC\s?CMS|MBBS/i);
const yearM=meta.match(/\b(20\d{2})\b/);
return{subject:el.getAttribute("data-subject")||fileSubject||guessSubject("",meta)||"Medicine",
topic:el.getAttribute("data-topic")||(clone.querySelector(".topic")||{}).textContent?.trim()||"",
subtopic:el.getAttribute("data-subtopic")||"",
exam:el.getAttribute("data-exam")||(examM?examM[0].toUpperCase().replace(/\s+/g," ").replace("INICET","INI-CET"):""),
year:el.getAttribute("data-year")||(yearM?yearM[1]:""),
type:images.length?"image":(text.length>220?"clinical":""),
difficulty:el.getAttribute("data-difficulty")||"",
text,options,answer,explanation,images,expImages:[],published:true}}
/* ---------- Hosted bank: manifest only on first visit ---------- */
async function loadHostedBank(force){await loadManifest(force);if(force)render()}
/* ---------- Theme + init ---------- */
function toggleTheme(){document.body.classList.toggle("dark");
S.settings.theme=document.body.classList.contains("dark")?"dark":"light";save();
$("#themeBtn").textContent=document.body.classList.contains("dark")?"☀️":"🌙"}
$("#themeBtn").addEventListener("click",toggleTheme);
(async function init(){if(S.settings.theme==="dark"){document.body.classList.add("dark");$("#themeBtn").textContent="☀️"}
await loadQuestions();inferDownloaded();render();initFirebase();loadManifest(false);
$("#syncBadge").textContent="☁️ Login to sync"})();
