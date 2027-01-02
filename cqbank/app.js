/* CqBANK Blogger embed bootstrap: inject app shell into #cqbank-app if standalone shell absent. */
(function(){if(document.querySelector('#cbq'))return;
var host=document.querySelector('#cqbank-app')||document.body;
var wrap=document.createElement('div');wrap.innerHTML='<div id="cbq">\n<header class="top"><div><div class="logo">Tonystark <span>Qbank</span></div><div class="tag">NEET PG · INI-CET · FMGE · UPSC CMS · MBBS</div></div>\n<div class="sp"></div><span id="syncBadge" class="tag"></span><span id="authNav"></span>\n<button class="iconbtn" id="themeBtn" aria-label="Toggle dark mode">🌙</button></header>\n<nav class="side" id="sideNav"></nav>\n<main id="app" aria-live="polite"></main>\n<footer class="mut small" style="text-align:center;padding:18px 0">Tonystark Qbank — original branding. Questions belong to their respective sources; import only material you have rights to use.<br><a href="#" onclick="go(\'about\');return false">About</a> · <a href="#" onclick="go(\'contact\');return false">Contact</a> · <a href="#" onclick="go(\'disclaimer\');return false">Disclaimer</a> · <a href="#" onclick="go(\'terms\');return false">Terms</a> · <a href="#" onclick="go(\'privacy\');return false">Privacy</a></footer>\n</div>\n<nav class="bottom" id="botNav"></nav>\n<dialog id="zoomDlg"><img id="zoomImg" alt="Question image enlarged"></dialog>';
while(wrap.firstChild)host.appendChild(wrap.firstChild);})();
"use strict";
/* CqBANK single-file app. No fake questions: bank starts empty, Admin imports real files. */
const SUBJECTS=["Anatomy", "Anesthesia", "Biochemistry", "Cardiovascular System", "Community Medicine (PSM)", "Dermatology", "ENT", "Endocrine", "Forensic Medicine", "GI & Hepatobiliary System", "General Pathology", "General Pharmacology", "General Physiology", "Hematology", "Immunology", "Microbiology", "Neurology", "Obstetrics and Gynecology", "Ophthalmology", "Orthopedics", "Pediatrics", "Psychiatry", "Radiology", "Renal & Electrolytes", "Respiratory System", "Rheumatology", "Surgery", "Grand Tests", "Mini Tests"];
const ICONS={"Anatomy": "🦴", "Anesthesia": "💉", "Biochemistry": "🧪", "Cardiovascular System": "❤️", "Community Medicine (PSM)": "🌍", "Dermatology": "🧴", "ENT": "👂", "Endocrine": "🦋", "Forensic Medicine": "⚖️", "GI & Hepatobiliary System": "🫃", "General Pathology": "🔬", "General Pharmacology": "💊", "General Physiology": "🫀", "Hematology": "🩸", "Immunology": "🛡️", "Microbiology": "🦠", "Neurology": "🧠", "Obstetrics and Gynecology": "🤰", "Ophthalmology": "👁️", "Orthopedics": "🦿", "Pediatrics": "🧒", "Psychiatry": "🧠", "Radiology": "🩻", "Renal & Electrolytes": "🫘", "Respiratory System": "🫁", "Rheumatology": "🦵", "Surgery": "🩹", "Grand Tests": "🏆", "Mini Tests": "⚡"};
const EXAMS=["NEET PG","INI-CET","FMGE","UPSC CMS","MBBS","Other"];
const DEF_FOLDERS=["Important Questions","High Yield","PYQs","Difficult Questions","Last Minute Revision","Frequently Asked","My Mistakes"];
const QUIZ_PAUSED=false;
let LS="cbqbank_v1";
const lsKeyFor=uid=>uid?"cbqbank_v1_"+uid:"cbqbank_v1_guest";
const DEFAULT_BANK_URLS=[];const BANK_GEN="cqcore2026";
const BANK_MANIFEST_URL="https://mbbsnotes.github.io/cqbank/data/cqcore/manifest.json";
/* Firestore-gated bank data (28 Dec 2026): chunks live in qbankData docs,
   readable only by signed-in users (rules). Public URL is a temporary
   fallback until migration is verified, then public files are deleted. */
async function fsBankDoc(id){const db=(window.firebase&&firebase.apps&&firebase.apps.length)?firebase.firestore():null;
if(!db)throw new Error("Firebase not ready");
const d=await db.collection("qbankData").doc(id).get();
if(!d.exists)throw new Error("Missing bank chunk "+id);
return JSON.parse(d.data().data)}
async function fetchPartData(part){if(part.chunks&&part.chunks.length){let out=[];
for(const id of part.chunks){const list=await fsBankDoc(id);out=out.concat(list)}return out}
const r=await fetch(part.url);if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}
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
/* Resume system (28 Dec 2026): in-progress attempts are keyed per
   section+mode+test (name/module + ids hash) and kept in a sessions map,
   so reopening a test resumes it and different tests never overwrite
   each other. Restart is explicit only. */
const sessKey=(sec,mode,name,ids,mid)=>sec+"|"+(mode||"practice")+"|"+hash((mid||name||"")+"|"+(ids||[]).join(","));
const sessDone=s=>s&&s.answers?Object.keys(s.answers).length:0;
const sessRecent=map=>Object.values(map||{}).filter(x=>x&&x.ids&&x.ids.length).sort((a,b)=>(b.updatedAt||b.startedAt||0)-(a.updatedAt||a.startedAt||0));
function pruneSessions(map,keepKey){sessRecent(map).slice(30).forEach(x=>{if(x.key!==keepKey)delete map[x.key]})}
function applySessionDone(map,done){Object.entries(done||{}).forEach(([k,t])=>{if(map[k]&&(map[k].updatedAt||map[k].startedAt||0)<=t)delete map[k]})}
let S; try{S=JSON.parse(localStorage.getItem(LS))||null}catch(e){S=null}
function normalizeS(){if(!S||typeof S!=="object")S={};
S.progress=S.progress||{};S.bookmarks=S.bookmarks||{};S.folders=S.folders||DEF_FOLDERS.slice();
S.modules=S.modules||[];S.history=S.history||[];S.daily=S.daily||{};S.settings=S.settings||{};
S.settings.dailyGoal=S.settings.dailyGoal||50;S.settings.neg=S.settings.neg??0.25;
S.incorrectMeta=S.incorrectMeta||{};S.activeSession=S.activeSession||null;S.sessions=S.sessions||{};S.sessionDone=S.sessionDone||{};S.resets=S.resets||{};
S.settings.downloadedSubjects=S.settings.downloadedSubjects||{};
S.quiz=S.quiz||{};S.quiz.results=S.quiz.results||{};S.quiz.active=S.quiz.active||null;
if(S.quiz.notify===undefined)S.quiz.notify=true;S.quiz.displayName=S.quiz.displayName||"";
S.msqbank=S.msqbank||{progress:{},bookmarks:{},history:[],active:null,reports:{},overrides:{},deleted:{},downloaded:{}};
["progress","bookmarks","reports","overrides","deleted","downloaded"].forEach(k=>S.msqbank[k]=S.msqbank[k]||{});
S.msqbank.history=S.msqbank.history||[];S.msqbank.sessions=S.msqbank.sessions||{};S.msqbank.sessionDone=S.msqbank.sessionDone||{};
if(S.settings.bankGen!==BANK_GEN){S.progress={};S.bookmarks={};S.modules=[];S.history=[];S.daily={};S.incorrectMeta={};S.activeSession=null;S.sessions={};S.sessionDone={};S.settings.downloadedSubjects={};S.settings.bankGen=BANK_GEN}
if(S.activeSession&&S.activeSession.ids){const a=S.activeSession;a.key=a.key||sessKey("cq",a.mode,a.name,a.ids,a.moduleId);a.updatedAt=a.updatedAt||a.startedAt||Date.now();if(!S.sessions[a.key]||a.updatedAt>(S.sessions[a.key].updatedAt||0))S.sessions[a.key]=a;S.activeSession=S.sessions[a.key]}
applySessionDone(S.sessions,S.sessionDone);
if(!S.activeSession||!S.sessions[S.activeSession.key])S.activeSession=sessRecent(S.sessions)[0]||null;
if(S.msqbank.active&&S.msqbank.active.ids){const a=S.msqbank.active;a.key=a.key||sessKey("ms",a.mode,a.name,a.ids);a.updatedAt=a.updatedAt||a.startedAt||Date.now();if(!S.msqbank.sessions[a.key]||a.updatedAt>(S.msqbank.sessions[a.key].updatedAt||0))S.msqbank.sessions[a.key]=a;S.msqbank.active=S.msqbank.sessions[a.key]}
applySessionDone(S.msqbank.sessions,S.msqbank.sessionDone);
if(!S.msqbank.active||!S.msqbank.sessions[S.msqbank.active.key])S.msqbank.active=sessRecent(S.msqbank.sessions)[0]||null}
normalizeS();
/* Shared-device isolation: each account has its own localStorage slot.
   Legacy single-slot data is adopted only when it provably belongs to the
   signing-in account (stored owner/profile uid match); otherwise the new
   account starts clean locally and cloud merge restores its own data. */
function switchAccountState(uid){uid=uid||null;
try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}
const key=lsKeyFor(uid);let next=null;
try{next=JSON.parse(localStorage.getItem(key))||null}catch(e){next=null}
if(!next&&uid){let legacy=null;try{legacy=JSON.parse(localStorage.getItem("cbqbank_v1"))||null}catch(e){}
if(legacy&&(legacy._ownerUid===uid||(legacy.profile&&legacy.profile.uid===uid)))next=legacy}
S=next&&typeof next==="object"?next:{};LS=key;S._ownerUid=uid;normalizeS();
if(!uid)S.profile=null;
try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}
att=null;try{msAtt=null}catch(e){}}
function save(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){toast("Storage full — export a backup from Settings.")} if(window.__cbqSync)window.__cbqSync();}
let Q=[]; /* questions in memory; persisted in IndexedDB */
let view="home", att=null, builder=null, adminOK=false, lastImport=null, searchQ="";
function keepFocus(id,fn){const el=document.getElementById(id);const st=el?el.selectionStart:null,en=el?el.selectionEnd:null;fn();const n=document.getElementById(id);if(n){n.focus();try{n.setSelectionRange(st,en)}catch(e){}}}
function toast(m){const t=document.createElement("div");t.className="toast";t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),3400)}
/* ---------- IndexedDB for questions ---------- */
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open("cbqbank_db_v4",1);
r.onupgradeneeded=()=>r.result.createObjectStore("questions",{keyPath:"id"});
r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function loadQuestions(){try{const db=await idb();Q=await new Promise((res,rej)=>{const rq=db.transaction("questions").objectStore("questions").getAll();rq.onsuccess=()=>res(rq.result||[]);rq.onerror=()=>rej(rq.error)})}
catch(e){Q=[]}}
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
try{MANIFEST=JSON.parse(localStorage.getItem("cbqbank_manifest_v5")||"null");if(MANIFEST&&MANIFEST.bankGen!==BANK_GEN)MANIFEST=null}catch(e){MANIFEST=null}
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
async function loadManifest(force){if(!canLoadShared())return MANIFEST;if(manifestLoading)return MANIFEST;
manifestLoading=true;manifestError="";
try{let man=null;try{man=await fsBankDoc("cq_manifest")}catch(e){man=null}
if(!man||!Array.isArray(man.subjects)||man.bankGen!==BANK_GEN){const r=await fetch(BANK_MANIFEST_URL,{cache:"no-cache"});
if(!r.ok)throw new Error("HTTP "+r.status);man=await r.json()}
if(!man||!Array.isArray(man.subjects)||man.bankGen!==BANK_GEN)throw new Error("Bad manifest");
MANIFEST=man;try{localStorage.setItem("cbqbank_manifest_v5",JSON.stringify(man))}catch(e){}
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
async function ensureSubjects(subjects,label){if(!canLoadShared()){toast(needsPhone()?"Add your mobile number to open the QBank 📱":"Please login to open the QBank 🔐");if(needsPhone())go("qbank");return false}subjects=[...new Set(subjects)].filter(s=>SUBJECTS.includes(s));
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
for(let attempt=0;attempt<2&&!list;attempt++){try{list=normalizeBank(await fetchPartData(part))}catch(e){lastErr=e}}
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
async function downloadAllSubjects(){if(!canAccessQbank())return go("qbank");if(await ensureSubjects(SUBJECTS,"Downloading all subjects"))render()}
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
const NAV=[["home","🏠","Home"],["live","🏆","Live Quiz"],["qbank","📚","CQBank"],["msqbank","🩺","MSqbank"],["custom","🧩","Custom Modules"],["bookmarks","🔖","Bookmarks"],
["incorrect","❌","Incorrect"],["revision","🔁","Revision"],["performance","📊","Performance"],["history","🕘","Test History"],["settings","⚙️","Settings"]];
function renderNav(){const nav=QUIZ_PAUSED?NAV.filter(n=>n[0]!=="live"):NAV;$("#sideNav").innerHTML=nav.map(n=>`<button class="${view===n[0]?"on":""}" onclick="go('${n[0]}')">${n[1]} ${n[2]}</button>`).join("");
$("#botNav").innerHTML=nav.map(n=>`<button class="${view===n[0]?"on":""}" onclick="go('${n[0]}')"><span class="ic">${n[1]}</span>${n[2].split(" ")[0]}</button>`).join("")}
/* Login gate (28 Dec 2026): QBank sections open only after registration/login.
   Homepage/cards stay visible; question data is not fetched before auth. */
let authReady=false,pendingView=null,profileReady=false;
const GATED_VIEWS=["qbank","msqbank","pyq","qbsection","custom","bookmarks","incorrect","revision","performance","history","attempt","results","msAttempt","msResults","admin","dashboard","profile"];
function isAuthed(){try{return !!(window.firebase&&firebase.apps&&firebase.apps.length&&firebase.auth().currentUser)}catch(e){return false}}
const QBANK_VIEWS=["qbank","msqbank","pyq","qbsection","custom","bookmarks","incorrect","revision","performance","history","attempt","results","msAttempt","msResults"];
function needsPhone(){return isAuthed()&&profileReady&&!window.__cbqAdmin&&!normalizeMobile(S.profile&&S.profile.mobile)}
function canAccessQbank(){return isAuthed()&&!needsPhone()}
/* Shared-module guest access (2 Jan 2027): a valid invite code/link opens
   ONLY that module attempt for everyone, free, no login/mobile. The flag is
   set only after a shared payload is fetched/decoded; whole QBank stays gated. */
let guestShareAccess=false;
function canLoadShared(){return canAccessQbank()||guestShareAccess}
function guestViewAllowed(v){return guestShareAccess&&(v==="attempt"||v==="results")}
function vPhoneGate(){$("#app").innerHTML=`<div class="authwrap"><div class="card">
<div class="big" style="text-align:center">📱</div><h1>Add your mobile number</h1>
<p class="mut">Email + mobile number are compulsory for Tonystark Qbank registration — for account authenticity and future exam-update notifications. Add your 10-digit Indian mobile number to open the QBank.</p>
<p class="mut small">Signed in as <b>${esc(window.__cbqUser||"")}</b></p>
${authErrBox("phErr")}
<label class="f">Mobile Number *<input id="phMobile" type="tel" inputmode="numeric" maxlength="13" placeholder="10-digit mobile number" autocomplete="tel"></label>
<p><button class="btn" style="width:100%" onclick="savePhoneGate()">Save & Open QBank</button></p>
<p class="mut" style="text-align:center"><a href="#" onclick="fbLogout();return false">Logout</a></p>
</div></div>`}
async function savePhoneGate(){const mobile=normalizeMobile(($("#phMobile")||{}).value);
if(!mobile)return showAuthErr("phErr","Enter a valid 10-digit Indian mobile number.");
const u=fbUser();if(!u)return go("login");
S.profile={...(S.profile||{}),mobile,uid:u.uid,email:u.email||""};window.__cbqProfile=S.profile;save();
const db=fsDb();if(db){try{await db.collection("userProfiles").doc(u.uid).set({mobile,lastActiveAt:Date.now()},{merge:true})}catch(e){console.warn(e)}}
toast("Mobile number saved ✓");
if(!Q.length){await loadQuestions();inferDownloaded()}loadManifest(false);
const pv=pendingView;pendingView=null;go(pv&&QBANK_VIEWS.includes(pv)?pv:"dashboard")}
function vGate(){$("#app").innerHTML=`<div class="card empty"><div class="big">🔐</div><h1>Login to open QBank</h1>
<p class="mut">Please login or create a free account to access CQBank, MSqbank and all QBank sections.</p>
<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" onclick="go('login')">Login</button>
<button class="btn teal" onclick="go('signup')">Create Account</button></div>
<p style="margin-top:12px">${googleBtn("Continue with Google")}</p>
<p class="mut small">Free registration · Your progress syncs across devices</p></div>`}
function go(v){if(typeof msTimer!=="undefined"&&msTimer)clearInterval(msTimer);if(lbUnsub){lbUnsub();lbUnsub=null}
if(GATED_VIEWS.includes(v)&&!isAuthed()&&!guestViewAllowed(v)){pendingView=v;view="gate";att=null;render();return}
if(QBANK_VIEWS.includes(v)&&needsPhone()&&!guestViewAllowed(v)){pendingView=v;view="phonegate";att=null;render();return}
if(GATED_VIEWS.includes(v))pendingView=null;
view=v;att=null;render()}
function render(){document.title="Tonystark Qbank — Medical QBank for NEET PG, INI-CET, FMGE, UPSC CMS";renderNav();renderAuthNav();const m={home:vHome,qbank:vQBank,custom:vCustom,bookmarks:vBookmarks,incorrect:vIncorrect,
revision:vRevision,performance:vPerformance,history:vHistory,settings:vSettings,admin:vAdmin,attempt:vAttempt,results:vResults,live:vLive,lobby:vLobby,quizAttempt:vQuizAttempt,quizResult:vQuizResult,
qbsection:vQbSection,pyq:vPyq,msqbank:vMsqbank,msAttempt:vMsAttempt,msResults:vMsResults,login:vLogin,signup:vSignup,dashboard:vDashboard,profile:vProfile,terms:vTerms,privacy:vPrivacy,about:vAbout,contact:vContact,disclaimer:vDisclaimer,gate:vGate,phonegate:vPhoneGate};
if(GATED_VIEWS.includes(view)&&!isAuthed()&&!guestViewAllowed(view)){pendingView=view;vGate()}else if(QBANK_VIEWS.includes(view)&&needsPhone()&&!guestViewAllowed(view)){pendingView=view;vPhoneGate()}else (m[view]||vHome)();window.scrollTo(0,0)}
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
/* Tonystark Qbank sections registry — each section independent, ready for
   future HTML imports (own data/progress namespace per section id). */
const QBANKS=[
{id:"cqbank",name:"CQBank",icon:"📚",status:()=>{const t=totalStats().total;return t?t.toLocaleString()+" questions · 325 tests":"23,689 questions · 325 tests"},open:()=>go("qbank")},
{id:"msqbank",name:"MSqbank",icon:"🩺",status:()=> (typeof MS_MAN!=="undefined"&&MS_MAN)?MS_MAN.total.toLocaleString()+" questions · "+MS_MAN.tests+" tests":"4,068 questions · 203 tests",open:()=>go("msqbank")},
{id:"pyq",name:"PYQ Qbank",icon:"🎯",status:()=>"4,293 PYQs · 27 sections",open:()=>go("pyq")},
...["A","B","C","D","E","F","G","H","I","J"].map(L=>({id:L.toLowerCase()+"qbank",name:L+" Qbank",icon:"🧠",empty:true,status:()=>"Coming Soon"}))];
let curQbank=null;
function openQbank(id){const q=QBANKS.find(x=>x.id===id);if(!q)return;
if(q.open)return q.open();curQbank=q;go("qbsection")} 
function qbankCardsHtml(){return `<h2 style="margin:4px 0 12px">📂 QBank Sections</h2><div class="qbgrid">`+
QBANKS.map(q=>`<div class="qbcard" role="button" tabindex="0" aria-label="Open ${q.name}" onclick="openQbank('${q.id}')" onkeydown="if(event.key==='Enter')openQbank('${q.id}')">
<div class="qic">${q.icon}</div><h3>${q.name}</h3><div class="qst">${q.status()}</div>
<button class="btn sm ${q.empty?"grey":""}" onclick="event.stopPropagation();openQbank('${q.id}')">${q.empty?"Coming Soon":"Open QBank →"}</button></div>`).join("")+"</div>"}
function vQbSection(){const q=curQbank||QBANKS.find(x=>x.empty);
$("#app").innerHTML=`<div class="card empty"><div class="big">${q.icon}</div><h1>${q.name}</h1>
<p><span class="pill warn">Coming Soon</span></p>
<p class="mut">Question bank coming soon.</p>
<p class="mut small">This section is empty for now and ready for a future question bank import.</p>
<div class="row" style="justify-content:center;margin-top:14px"><button class="btn grey" onclick="go('home')">← Back to Home</button></div></div>`}

/* ---------- PYQ Qbank (29 Dec 2026) ----------
   Separate homepage section with ONLY previous-year questions separated from
   CQBank: topic exactly "Pyqs" or "<number> Pyqs" (not "All Qbank Qs
   Excluding Pyqs"). Reuses CQBank lazy per-section data + attempt/resume/
   bookmark/progress machinery — no duplicated question files, same question
   identity, so progress/bookmarks are shared with CQBank. Counts below are
   unique by normalized question text within each section (4,454 entries ->
   4,293 subject-wise unique; 4,280 unique across all sections). */
const PYQ_COUNTS={"Anatomy":172,"Anesthesia":80,"Biochemistry":208,"Cardiovascular System":150,"Community Medicine (PSM)":371,"Dermatology":163,"ENT":146,"Endocrine":117,"Forensic Medicine":161,"GI & Hepatobiliary System":89,"General Pathology":47,"General Pharmacology":54,"General Physiology":31,"Hematology":125,"Immunology":24,"Microbiology":329,"Neurology":127,"Obstetrics and Gynecology":489,"Ophthalmology":125,"Orthopedics":121,"Pediatrics":204,"Psychiatry":108,"Radiology":122,"Renal & Electrolytes":98,"Respiratory System":100,"Rheumatology":55,"Surgery":477};
const PYQ_TOTAL=Object.values(PYQ_COUNTS).reduce((a,b)=>a+b,0);
function isPyqTopic(t){return /^(\d+\s+)?Pyqs$/i.test(String(t||"").trim())}
function pyqQuestions(subject){const seen=new Set(),out=[];
pubQ().filter(q=>q.subject===subject&&isPyqTopic(q.topic)).forEach(q=>{
const k=String(q.text||"").trim().toLowerCase().replace(/\s+/g," ");
if(!seen.has(k)){seen.add(k);out.push(q)}});return out}
function pyqCustom(){builder=newBuilder();builder.filter="pyq";builder.name="PYQ Custom Module";go("custom")}
/* ---------- Reset attempted questions (per bank) ----------
   CQBank and PYQ Qbank share one progress store, so resetting either
   resets both (confirm text says so). MSqbank is independent.
   Bookmarks are kept. S.resets timestamps are synced and mergeCloud
   ignores pre-reset cloud entries, so a reset cannot be undone by
   signing in on another device with old data. */
function resetBtnHtml(bank,label,attempted,note){return `<div class="card"><h2>↩️ Reset attempted questions</h2>
<p class="mut" style="margin:0">${attempted} attempted question${attempted===1?"":"s"} in ${label}. ${note} Bookmarks will be kept.</p>
<div class="row" style="margin-top:12px"><button class="btn red" onclick="resetAttempted('${bank}')">Reset attempted questions</button></div></div>`}
function resetAttempted(bank){const now=Date.now();S.resets=S.resets||{};
if(bank==="ms"){if(!confirm("Reset MSqbank attempted questions?\n\nAll MSqbank attempted questions, progress, Continue sessions and test history will be cleared and attempted counts will become 0. Bookmarks will be kept. CQBank and PYQ Qbank will not change.\n\nThis cannot be undone."))return;
S.resets.ms=now;S.msqbank.progress={};S.msqbank.sessions={};S.msqbank.sessionDone={};S.msqbank.active=null;S.msqbank.history=[];msAtt=null;clearInterval(msTimer);
save();toast("MSqbank attempted questions reset ✓");render();return}
const isPyq=bank==="pyq";
if(!confirm(isPyq?"Reset PYQ Qbank attempted questions?\n\nPYQ progress is shared with CQBank, so all CQBank and PYQ attempted questions, progress, incorrect list, Continue sessions and test history will be cleared and attempted counts will become 0. Bookmarks will be kept. MSqbank will not change.\n\nThis cannot be undone."
:"Reset CQBank attempted questions?\n\nAll CQBank attempted questions, progress, incorrect list, Continue sessions and test history will be cleared and attempted counts will become 0. PYQ Qbank progress is shared with CQBank, so PYQ attempted counts will also become 0. Bookmarks will be kept. MSqbank will not change.\n\nThis cannot be undone."))return;
S.resets.cq=now;S.progress={};S.incorrectMeta={};S.sessions={};S.sessionDone={};S.activeSession=null;S.history=[];S.lastResult=null;att=null;
(S.modules||[]).forEach(m=>{m.done=false});
save();toast((isPyq?"PYQ Qbank":"CQBank")+" attempted questions reset ✓");render()}
function vPyq(){const secs=Object.keys(PYQ_COUNTS);
$("#app").innerHTML=`<h1>🎯 PYQ Qbank — ${PYQ_TOTAL.toLocaleString()} Previous Year Questions</h1>
<div class="card"><p class="mut" style="margin:0">Subject-wise PYQs separated from CQBank — ${secs.length} sections. Practice with instant explanations or take a timed Exam. Progress &amp; bookmarks are shared with CQBank.</p>
<div class="row" style="margin-top:12px"><button class="btn" onclick="pyqCustom()">🧩 Create PYQ Custom Module</button>
<button class="btn grey" onclick="go('home')">← Back to Home</button></div></div>
${resetBtnHtml("pyq","PYQ Qbank (shared with CQBank)",totalStats().attempted,"PYQ progress is shared with CQBank, so resetting here also resets CQBank attempted questions.")}
${cqContinueHtml()}
<div class="grid g2">`+secs.map(s=>{const pp=cqSessionFor("PYQ — "+s,"practice"),ee=cqSessionFor("PYQ — "+s+" (Exam)","test"),dl=isDownloaded(s);
return `<div class="card" style="margin:0"><h2>${ICONS[s]||"📚"} ${esc(s)} ${dl?'<span class="pill ok">Downloaded ✓</span>':`<span class="pill">⬇️ ${fmtMB(subjectBytes(s))}</span>`}</h2>
<p class="mut small">${PYQ_COUNTS[s]} PYQs</p>
<div class="row" style="margin-top:12px">${pp?`<button class="btn sm" onclick="practicePyq('${esc(s)}')">▶ Continue (${sessDone(pp)}/${pp.ids.length} attempted)</button><button class="btn grey sm" onclick="restartSession('${pp.key}')">Restart</button>`:`<button class="btn sm" onclick="practicePyq('${esc(s)}')">${dl?"▶ Practice PYQs":"⬇️ Download & practice"}</button>`}
${ee?`<button class="btn sm" onclick="examPyq('${esc(s)}')">▶ Continue Exam (${sessDone(ee)}/${ee.ids.length})</button><button class="btn grey sm" onclick="restartSession('${ee.key}')">Restart</button>`:`<button class="btn grey sm" onclick="examPyq('${esc(s)}')">Exam</button>`}</div></div>`}).join("")+"</div>"}
async function practicePyq(s){if(!await ensureSubject(s))return;
const ids=pyqQuestions(s).map(q=>q.id);
if(!ids.length)return toast("No PYQs found for "+s+".");
practiceIds(ids,"PYQ — "+s)}
async function examPyq(s){if(!await ensureSubject(s))return;
const ids=pyqQuestions(s).map(q=>q.id);
if(!ids.length)return toast("No PYQs found for "+s+".");
startSession({name:"PYQ — "+s+" (Exam)",ids,mode:"test",timer:true,duration:Math.max(5,Math.round(ids.length*1.2)),immediate:false,neg:S.settings.neg,shuffleOpts:false})}
function vHome(){const st=totalStats(),wk=weekly(),goal=S.settings.dailyGoal,doneToday=S.daily[today()]||0;
const last=S.history[S.history.length-1];
$("#app").innerHTML=`${QUIZ_PAUSED?"":`<div id="liveBanner"><div class="card livebanner topquiz"><div class="row" style="justify-content:space-between">
<span><span class="pill">🏆 DAILY LIVE QUIZ · 10 PM</span>
<h2 style="margin:8px 0 2px">Daily Live Quiz — Roz Raat 10:00 PM</h2>
<p class="mut" style="margin:2px 0">20 Questions · 20 Minutes · +4 / −1 · NEET-PG · INI-CET · FMGE<br>Leaderboard ke saath live compete karo!</p></span>
<button class="btn" onclick="go('live')">🏆 Open Live Quiz</button></div></div></div>`}
<div class="card"><h1>Welcome to Tonystark Qbank 👋</h1>
<p class="mut">Premium QBank for NEET PG · INI-CET · FMGE · UPSC CMS · MBBS — ${SUBJECTS.length} sections, 325 tests, custom modules, smart revision.</p>
<div class="row"><button class="btn" onclick="go('custom')">🧩 Create Custom Module</button>
<button class="btn teal" onclick="go('revision')">🔁 Daily Revision</button>
<button class="btn ghost" onclick="go('qbank')">📚 Browse Subjects</button></div>
${S.activeSession&&isAuthed()?`<p style="margin-top:14px"><button class="btn" onclick="resumeSession()">▶ Continue last module: ${esc(S.activeSession.name)} (${sessDone(S.activeSession)}/${S.activeSession.ids.length} attempted)</button></p>`:
last?`<p class="mut" style="margin-top:14px">Last module: <b>${esc(last.name)}</b> — ${last.correct}/${last.total} correct (${last.accuracy}%)</p>`:""}
</div>
<div class="card"><h2>🔗 Join a shared module — Free</h2>
<p class="mut small">Friend ne invite code bheja hai? Code daalo aur bina login, bina registration same module attempt karo. Result isi device par save hoga.</p>
<div class="row"><input id="joinCodeHome" placeholder="Invite code or paste link" style="flex:1;min-width:180px;text-transform:uppercase">
<input id="guestNameHome" placeholder="Your name (optional)" style="flex:1;min-width:140px" value="${esc(localStorage.getItem("cbq_guest_name")||"")}">
<button class="btn teal" onclick="joinSharedModule(null,'home')">▶ Join & Attempt Free</button></div></div>
${qbankCardsHtml()}
<div class="card ms-hero"><div class="ms-logo">MS<span>qbank</span></div><p style="margin:6px 0 0;opacity:.92">Independent question bank inside Tonystark Qbank — separate tests, progress & analytics.</p><div class="row" style="margin-top:12px"><button class="btn ms-white" onclick="go('msqbank')">Open MSqbank →</button></div></div>
${isAuthed()?(st.total?statCards(st):emptyBank()):`<div class="card empty"><div class="big">🔐</div><h2>Login to start practicing</h2><p class="mut">Create a free account to open CQBank, MSqbank and all QBank sections.</p><div class="row" style="justify-content:center"><button class="btn" onclick="go('login')">Login</button><button class="btn teal" onclick="go('signup')">Create Account</button></div></div>`}
<div class="grid g2" style="margin-top:16px">
<div class="card"><h2>🎯 Daily goal</h2><p><b>${doneToday}</b> / ${goal} questions today</p>
<div class="bar"><i style="width:${Math.min(100,goal?doneToday/goal*100:0)}%"></i></div>
<p class="mut small">Change goal in Settings.</p></div>
<div class="card"><h2>📈 Weekly performance</h2>${barChart(wk)}</div></div>
<div class="card"><h2>Subject-wise progress</h2><p class="mut small">${downloadedList().length} of ${SUBJECTS.length} sections downloaded on this device — subjects download when you open them.</p>${SUBJECTS.map(s=>{const x=subjectStats(s);
return `<div class="row" style="justify-content:space-between"><span>${ICONS[s]} <b>${esc(s)}</b> <span class="mut small">${x.attempted}/${x.total} · ${x.accuracy}%</span></span></div>
<div class="bar" style="margin:5px 0 12px"><i style="width:${x.total?x.attempted/x.total*100:0}%"></i></div>`}).join("")}</div>
<div class="grid g2"><div class="card"><h2>🕘 Recent test history</h2>${S.history.length?S.history.slice(-5).reverse().map(h=>
`<p><b>${esc(h.name)}</b><br><span class="mut small">${new Date(h.at).toLocaleString()} · ${h.correct}/${h.total} · ${h.accuracy}%</span></p>`).join(""):'<p class="mut">No modules attempted yet.</p>'}
<button class="btn grey sm" onclick="go('history')">View all</button></div>
<div class="card"><h2>⚡ Quick revision</h2><p class="mut">Bookmarked + incorrect + weak-topic questions, ready in one tap.</p>
<button class="btn teal" onclick="quickRevision()">Start quick revision</button></div></div>
<div class="card"><h2>🔎 Search QBank</h2><p class="mut small">Search covers downloaded subjects (${downloadedList().length}/${SUBJECTS.length}). </p><div class="row"><input id="gq" placeholder="Keyword, disease, subject, topic, exam, question ID…" style="flex:1;min-width:200px" value="${esc(searchQ)}">
<button class="btn" onclick="doSearch()">Search</button></div><div id="gres"></div></div>`;
if(searchQ)doSearch(true);loadQuizIndex().then(()=>{const b=$("#liveBanner");if(b&&view==="home"){const qh=quizBannerHtml();if(qh)b.innerHTML=qh;startCountdowns()}})}
function doSearch(keep){if(!canAccessQbank()){const e0=$("#gres");if(e0)e0.innerHTML='<p class="mut">🔐 <a href="#" onclick="go(\'login\');return false">Login</a> to search the QBank.</p>';return}searchQ=($("#gq")||{}).value||searchQ;const t=searchQ.trim().toLowerCase();const el=$("#gres");if(!el)return;
if(!t){el.innerHTML="";return}
const hits=pubQ().filter(q=>[q.text,q.subject,q.topic,q.subtopic,q.exam,q.id].join(" ").toLowerCase().includes(t)).slice(0,30);
el.innerHTML=hits.length?hits.map(q=>`<p><span class="pill">${esc(q.subject)}</span> ${q.topic?`<span class="pill">${esc(q.topic)}</span>`:""}
 ${esc(q.text.slice(0,160))}… <button class="btn grey sm" onclick="practiceIds(['${q.id}'],'Search practice')">Practice</button></p>`).join("")
:`<p class="mut">No matching questions in downloaded subjects.${downloadedList().length<SUBJECTS.length?" Download all subjects from Settings for full-bank search.":""}</p>`}
function quickRevision(){if(!canAccessQbank())return go("revision");const ids=[...new Set([...Object.keys(S.bookmarks),
...Object.entries(S.progress).filter(([,p])=>p&&p.lastResult==="incorrect").map(([id])=>id)])];
if(!ids.length)return toast("Nothing to revise yet — bookmark or attempt questions first.");
practiceIds(shuffle(ids).slice(0,25),"Quick Revision")}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* ---------- QBank subjects ---------- */
let subjFilter="";
function cqSessionFor(name,mode){return sessRecent(S.sessions).find(x=>!x.moduleId&&x.name===name&&(x.mode||"practice")===(mode||"practice"))||null}
function cqContinueHtml(){const list=sessRecent(S.sessions).slice(0,5);if(!list.length)return"";
return `<div class="card"><h2>▶ Continue where you left</h2>${list.map(x=>`<p class="row" style="justify-content:space-between"><span><b>${esc(x.name)}</b> <span class="mut small">${sessDone(x)}/${x.ids.length} attempted · ${x.mode==="test"?"Exam":"Practice"}</span></span><span class="row"><button class="btn sm" onclick="resumeSession('${x.key}')">Continue</button><button class="btn grey sm" onclick="restartSession('${x.key}')">Restart</button></span></p>`).join("")}</div>`}
function moduleBtnHtml(mod){const x=sessRecent(S.sessions).find(y=>y.moduleId===mod.id&&(y.ids||[]).join(",")===(mod.ids||[]).join(","));
return x?`<button class="btn sm" onclick="resumeSession('${x.key}')">▶ Continue (${sessDone(x)}/${x.ids.length})</button><button class="btn grey sm" onclick="restartSession('${x.key}')">Restart</button>`
:`<button class="btn sm" onclick="startSaved('${mod.id}')">${mod.done?"Reattempt":"Resume / Start"}</button>`}
function vQBank(){$("#app").innerHTML=`<h1>📚 CQBank — ${SUBJECTS.length} Sections · 325 Tests</h1>${resetBtnHtml("cq","CQBank",totalStats().attempted,"PYQ Qbank progress is shared with CQBank, so PYQ attempted counts will also become 0.")}${cqContinueHtml()}
<div class="row" style="margin-bottom:14px"><input placeholder="Search subject or topic…" style="flex:1;min-width:200px"
value="${esc(subjFilter)}" oninput="subjFilter=this.value;vQBankList()"></div><div id="subjList"></div>`;vQBankList()}
function vQBankList(){const t=subjFilter.toLowerCase();
$("#subjList").innerHTML=`<div class="grid g2">`+SUBJECTS.filter(s=>{if(!t)return true;
if(s.toLowerCase().includes(t))return true;
return pubQ().some(q=>q.subject===s&&(q.topic||"").toLowerCase().includes(t))}).map(s=>{
const x=subjectStats(s),dl=isDownloaded(s),ps=cqSessionFor(s+" Practice","practice");
return `<div class="card" style="margin:0"><h2>${ICONS[s]} ${esc(s)} ${dl?'<span class="pill ok">Downloaded ✓</span>':`<span class="pill">⬇️ ${fmtMB(subjectBytes(s))}</span>`}</h2>
<p class="mut small">${x.total} questions · ${x.attempted} attempted · ${x.total-x.attempted} remaining · ${x.accuracy}% accuracy</p>
<div class="bar"><i style="width:${x.total?x.attempted/x.total*100:0}%"></i></div>
<div class="row" style="margin-top:12px">${ps?`<button class="btn sm" onclick="practiceSubject('${esc(s)}')">▶ Continue (${sessDone(ps)}/${ps.ids.length} attempted)</button><button class="btn grey sm" onclick="restartSession('${ps.key}')">Restart</button>`:`<button class="btn sm" ${x.total?"":"disabled"} onclick="practiceSubject('${esc(s)}')">${dl?"▶ Start practice":"⬇️ Download & practice"}</button>`}
<button class="btn grey sm" onclick="exploreTopics('${esc(s)}')">Explore tests</button></div>
<div id="topics-${hash(s)}"></div></div>`}).join("")+"</div>"+emptyBank()}
async function exploreTopics(s){const el0=document.getElementById("topics-"+hash(s));
if(el0&&!isDownloaded(s))el0.innerHTML='<p class="mut small">Downloading '+esc(s)+"…</p>";
if(!await ensureSubject(s)){if(el0)el0.innerHTML='<p class="mut small">Download failed — tap Explore topics to retry.</p>';return}
const el=document.getElementById("topics-"+hash(s));if(!el)return;const topics={};
pubQ().filter(q=>q.subject===s).forEach(q=>{const t=q.topic||"General";topics[t]=(topics[t]||0)+1});
el.innerHTML=Object.keys(topics).length?Object.entries(topics).map(([t,n])=>{const pp=cqSessionFor(s+" — "+t,"practice"),ee=cqSessionFor(s+" — "+t+" (Exam)","test");
return `<p class="row" style="justify-content:space-between"><span>${esc(t)} <span class="mut small">(${n})</span></span>
<span class="row">${pp?`<button class="btn sm" onclick="practiceTopic('${esc(s)}','${esc(t).replace(/'/g,"\\'")}')">▶ Continue (${sessDone(pp)}/${pp.ids.length})</button><button class="btn grey sm" onclick="restartSession('${pp.key}')">Restart</button>`:`<button class="btn grey sm" onclick="practiceTopic('${esc(s)}','${esc(t).replace(/'/g,"\\'")}')">Practice</button>`} ${ee?`<button class="btn sm" onclick="examTopic('${esc(s)}','${esc(t).replace(/'/g,"\\'")}')">▶ Continue Exam (${sessDone(ee)}/${ee.ids.length})</button><button class="btn grey sm" onclick="restartSession('${ee.key}')">Restart</button>`:`<button class="btn sm" onclick="examTopic('${esc(s)}','${esc(t).replace(/'/g,"\\'")}')">Exam</button>`}</span></p>`}).join("")
:'<p class="mut small">No topics found for this subject.</p>'}
async function practiceSubject(s){if(!await ensureSubject(s))return;
practiceIds(pubQ().filter(q=>q.subject===s).map(q=>q.id),s+" Practice")}
async function practiceTopic(s,t){if(!await ensureSubject(s))return;
practiceIds(pubQ().filter(q=>q.subject===s&&(q.topic||"General")===t).map(q=>q.id),s+" — "+t)}
async function examTopic(s,t){if(!await ensureSubject(s))return;
const ids=pubQ().filter(q=>q.subject===s&&(q.topic||"General")===t).map(q=>q.id);
if(!ids.length)return toast("No questions in this test.");
startSession({name:s+" — "+t+" (Exam)",ids,mode:"test",timer:true,duration:Math.max(5,Math.round(ids.length*1.2)),immediate:false,neg:S.settings.neg,shuffleOpts:false})}
async function practiceIds(ids,name){if(!canAccessQbank())return go("qbank");if(!ids.length)return toast("No questions available.");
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
case "image":return!!(q.images&&q.images.length);case "pyq":return isPyqTopic(q.topic);
default:return true}});
if(b.filter==="pyq"){const seen=new Set();l=l.filter(q=>{const k=String(q.text||"").trim().toLowerCase().replace(/\s+/g," ");if(seen.has(k))return false;seen.add(k);return true})}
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
<div class="card"><h2>🔗 Join a shared module</h2>
<p class="mut small">Friend ne custom module share kiya hai? Uska invite code ya link yahan daalo — same questions, same order me attempt hoga.</p>
<div class="row"><input id="joinCode" placeholder="Invite code (e.g. AB3K9XYZ) or paste link" style="flex:1;min-width:200px" onkeydown="if(event.key==='Enter')joinSharedModule()">
<button class="btn teal" onclick="joinSharedModule()">▶ Join & Attempt</button></div></div>
<div class="card"><h2>1 · Subjects</h2><div class="row"><button class="btn grey sm" onclick="bAllSubj()">Select all</button>
<button class="btn grey sm" onclick="builder.subjects=[];vCustom()">Clear all</button></div><p>
${SUBJECTS.map(s=>`<span class="chip ${b.subjects.includes(s)?"on":""}" onclick="bToggle('subjects','${esc(s)}')">${ICONS[s]} ${esc(s)}</span>`).join("")}</p></div>
<div class="card"><h2>2 · Topics</h2><input id="topicSearch" placeholder="Search topics…" value="${esc(b.topicSearch)}"
oninput="builder.topicSearch=this.value;keepFocus('topicSearch',vCustom)" style="width:100%"><p>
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
<span class="mut small">${mod.ids.length} Q · ${mod.mode}${mod.done?" · completed":""}${mod.shareCode?" · 🔗 "+esc(mod.shareCode):""}${mod.sharedFrom?" · shared by "+esc(mod.sharedFrom):""}</span></span>
<span class="row">${moduleBtnHtml(mod)}
<button class="btn teal sm" onclick="shareModule('${mod.id}')">🔗 Share / Invite</button>
<button class="btn grey sm" onclick="renameModule('${mod.id}')">Rename</button>
<button class="btn grey sm" onclick="dupModule('${mod.id}')">Duplicate</button>
<button class="btn red sm" onclick="delModule('${mod.id}')">Delete</button></span></p>`).join("")
:"<p class=\"mut\">No saved modules yet.</p>"}</div>`;checkPendingShare()}
function bToggle(k,v){const a=builder[k],i=a.indexOf(v);i>=0?a.splice(i,1):a.push(v);vCustom()}
function bAllSubj(){builder.subjects=SUBJECTS.slice();vCustom()}
async function createModule(start){const b=builder;b.name=($("#bName")||{}).value||b.name;
let need=b.subjects.slice();
if(!need.length&&b.topics.length)need=[...new Set(b.topics.map(k=>k.split("||")[0]))];
if(!need.length){if(downloadedList().length<19&&!confirm("No subject selected — this module uses all sections. Download the full bank ("+fmtMB(MANIFEST?MANIFEST.totalBytes||0:0)+")? Cancel to pick subjects first."))return;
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
/* ---------- Custom module sharing via invite code (2 Jan 2027) ----------
   Share stores ONLY question refs + settings (never question text) in
   Firestore quizRegistrations/{code} (public read, own-uid create/update
   under the already-published rules; quizId is a distinct marker so Live
   Quiz queries are unaffected), or sharedModules/{code} once its rules are
   published. The share link is ALWAYS the short ?module=CODE form: the code
   is saved and read back verified before the link is shown, with retries;
   on failure an error + Retry is shown, never a long ?moduledata= link.
   Old ?moduledata= links still decode for joining (back-compat only).
   Joining is FREE for everyone (2 Jan 2027): guest code/link attempt needs no login/mobile; logged-in users also save it to Saved modules. */
let pendingShare=null,shareJoining=false;
const SHARE_ALPHABET="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function newShareCode(){let c="";const a=new Uint8Array(8);
if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(a);else for(let i=0;i<8;i++)a[i]=Math.floor(Math.random()*256);
for(let i=0;i<8;i++)c+=SHARE_ALPHABET[a[i]%SHARE_ALPHABET.length];return c}
function sharePayload(mod,code){const u=fbUser();return{type:"sharedModule",v:1,code:code,
quizId:code,uid:u?u.uid:"",creatorName:(S.profile&&S.profile.name)||window.__cbqName||"A friend",
name:String(mod.name||"Custom Module").slice(0,120),ids:(mod.ids||[]).slice(0,5000),
subjects:(mod.subjects||[]).filter(x=>SUBJECTS.includes(x)),mode:mod.mode==="test"?"test":"practice",
timer:!!mod.timer,duration:Math.min(600,Math.max(1,parseInt(mod.duration)||30)),
immediate:mod.mode==="test"?false:mod.immediate!==false,
neg:Math.min(4,Math.max(0,isNaN(parseFloat(mod.neg))?0.25:parseFloat(mod.neg))),shuffleOpts:!!mod.shuffleOpts,
bankGen:BANK_GEN,createdAt:Date.now()}}
function shareLink(code){return "https://tonystarkqbank.blogspot.com/?module="+code}
function encodeShareData(payload){const slim={n:payload.name,i:payload.ids,s:payload.subjects,m:payload.mode,
t:payload.timer?1:0,d:payload.duration,im:payload.immediate?1:0,neg:payload.neg,so:payload.shuffleOpts?1:0,c:payload.creatorName};
return btoa(unescape(encodeURIComponent(JSON.stringify(slim)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function decodeShareData(tok){const b=tok.replace(/-/g,"+").replace(/_/g,"/");
const slim=JSON.parse(decodeURIComponent(escape(atob(b))));
return{name:slim.n,ids:slim.i,subjects:slim.s,mode:slim.m,timer:!!slim.t,duration:slim.d,
immediate:!!slim.im,neg:slim.neg,shuffleOpts:!!slim.so,creatorName:slim.c}}
let lastShareError="";
function withTimeout(promise,ms,label){return Promise.race([promise,new Promise((_,rej)=>setTimeout(()=>rej(new Error((label||"Request")+" timed out")),ms))])}
function fsRestValue(v){if(typeof v==="boolean")return{booleanValue:v};if(Number.isInteger(v))return{integerValue:String(v)};
if(typeof v==="number")return{doubleValue:v};if(Array.isArray(v))return{arrayValue:{values:v.map(fsRestValue)}};
return{stringValue:String(v??"")}}
async function storeShareViaRest(payload){
/* Direct Firestore REST save: bypasses the SDK websocket, which can hang
   silently on some mobile/Blogger browsers and left "Creating link…" stuck
   forever with no error (2 Jan 2027 bug). Verified by unauthenticated
   read-back, exactly like a guest join. */
const u=fbUser();if(!u)throw new Error("Not signed in");
const token=await withTimeout(u.getIdToken(),8000,"Sign-in check");
const proj=(fbConfig()||{}).projectId||"cqbank-d2412";
const docId=payload.code+"_"+payload.uid;
const url="https://firestore.googleapis.com/v1/projects/"+proj+"/databases/(default)/documents/quizRegistrations/"+encodeURIComponent(docId);
const fields={};Object.keys(payload).forEach(k=>fields[k]=fsRestValue(payload[k]));
const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),12000);
try{const r=await fetch(url,{method:"PATCH",signal:ctl.signal,
headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},
body:JSON.stringify({fields})});
if(!r.ok)throw new Error("Cloud save failed (HTTP "+r.status+")");
const back=await fetch(url,{signal:ctl.signal});
if(!back.ok)throw new Error("Link verify failed (HTTP "+back.status+")");
const d=await back.json();const ids=d&&d.fields&&d.fields.ids&&d.fields.ids.arrayValue&&d.fields.ids.arrayValue.values;
if(!ids||ids.length!==payload.ids.length)throw new Error("Link verify failed — please retry");
return{code:payload.code,coll:"quizRegistrations"}}
finally{clearTimeout(timer)}}
async function storeShareCode(mod){
/* Save the 8-char code server-side and verify by reading it back, so the
   short ?module=CODE link always works (incl. guest join). REST first
   (no SDK hang), SDK as fallback, every step time-boxed; retries with a
   fresh code on collision; returns {code,coll} or null with
   lastShareError set. Never falls back to a long ?moduledata= link. */
lastShareError="";
await waitForFirebase(12000);
const db=fsDb();if(!db||!fbUser()){lastShareError="Firebase/sign-in not ready — reopen the app, login again, then Share.";return null}
let code=mod.shareCode||newShareCode();
for(let attempt=0;attempt<3;attempt++){
const payload=sharePayload(mod,code);
try{return await storeShareViaRest(payload)}
catch(e){lastShareError=(e&&e.message)||String(e);console.warn("share rest",e)}
let collision=false;
for(const coll of["quizRegistrations","sharedModules"]){
try{const ref=db.collection(coll).doc(coll==="quizRegistrations"?code+"_"+payload.uid:code);
let ex=null;try{ex=await withTimeout(ref.get(),8000,"Cloud check")}catch(e){}
if(coll==="quizRegistrations"&&!(ex&&ex.exists)){try{const q=await withTimeout(db.collection(coll).where("code","==",code).limit(1).get(),8000,"Cloud check");
if(!q.empty&&q.docs[0].data().uid!==payload.uid){collision=true;break}}catch(e){}}
if(ex&&ex.exists&&ex.data()&&ex.data().uid&&ex.data().uid!==payload.uid){collision=true;break}
await withTimeout(ref.set(payload),10000,"Cloud save");
const back=await withTimeout(ref.get(),8000,"Link verify");
if(back.exists&&back.data()&&back.data().type==="sharedModule"&&(back.data().ids||[]).length===payload.ids.length)
return{code:code,coll:coll};
}catch(e){lastShareError=(e&&e.message)||String(e);console.warn("share",coll,e)}}
if(collision){code=newShareCode();continue}
await new Promise(r=>setTimeout(r,700*(attempt+1)))}
return null}
async function shareModule(id){const mod=S.modules.find(x=>x.id===id);if(!mod)return;
if(!canAccessQbank()){toast(needsPhone()?"Add your mobile number first, then Share 📱":"Please login first, then Share 🔐");return go("custom")}
if(!(mod.ids||[]).length)return toast("This module has no questions to share.");
toast("Creating short invite link…");
const stored=await storeShareCode(mod);
if(!stored){showShareError(mod);return}
mod.shareCode=stored.code;mod.shareStore=stored.coll;save();
const link=shareLink(stored.code);
showShareBox(mod,stored.code,link,true);
if(view==="custom")vCustom(),showShareBox(mod,stored.code,link,true)}
function showShareError(mod){let el=document.getElementById("shareOv");
if(el)el.remove();el=document.createElement("div");el.id="shareOv";el.className="loadov";
el.innerHTML=`<div class="box" style="max-width:520px;text-align:left">
<h2>🔗 Share / Invite</h2>
<p class="mut small"><b>${esc(mod.name)}</b> ka short invite link abhi nahi ban paya — cloud save fail hua (connection check karo). Koi lamba link nahi diya gaya hai.${lastShareError?`<br><small>Reason: ${esc(lastShareError)}</small>`:""}</p>
<div class="row" style="margin-top:12px">
<button class="btn teal sm" onclick="shareModule('${mod.id}')">↻ Retry</button>
<button class="btn grey sm" onclick="document.getElementById('shareOv').remove()">Close</button></div>
</div>`;document.body.appendChild(el)}
function showShareBox(mod,code,link,stored){let el=document.getElementById("shareOv");
if(el)el.remove();el=document.createElement("div");el.id="shareOv";el.className="loadov";
const wa="https://wa.me/?text="+encodeURIComponent("🧩 Attempt my Tonystark Qbank custom module \""+mod.name+"\" ("+mod.ids.length+" questions)\nInvite code: "+code+"\nJoin here: "+link);
el.innerHTML=`<div class="box" style="max-width:520px;text-align:left">
<h2>🔗 Share / Invite</h2>
<p class="mut small"><b>${esc(mod.name)}</b> · ${mod.ids.length} questions · ${mod.mode==="test"?"Test":"Practice"}${mod.timer?" · ⏱ "+(mod.duration||30)+" min":""}<br>
Friend ko code ya link bhejo. <b>Bina login/registration, bilkul free</b> same module attempt hoga.</p>
<p style="text-align:center;font-size:30px;font-weight:800;letter-spacing:3px;margin:10px 0">${esc(code)}</p>
<label class="f">Invite link<input id="shareLinkInp" readonly value="${esc(link)}" onclick="this.select()"></label>
<div class="row" style="margin-top:12px">
<button class="btn sm" onclick="copyShareText('${esc(code)}','Code copied ✓')">📋 Copy Code</button>
<button class="btn teal sm" onclick="copyShareText(document.getElementById('shareLinkInp').value,'Link copied ✓')">📋 Copy Link</button>
<a class="btn sm" style="background:#25d366;text-decoration:none" target="_blank" rel="noopener" href="${esc(wa)}">💬 WhatsApp</a>
<button class="btn grey sm" onclick="document.getElementById('shareOv').remove()">Close</button></div>
</div>`;document.body.appendChild(el)}
async function copyShareText(t,msg){try{await navigator.clipboard.writeText(t);toast(msg)}
catch(e){const i=document.createElement("input");i.value=t;document.body.appendChild(i);i.select();
try{document.execCommand("copy");toast(msg)}catch(_){toast("Copy failed — long-press to copy.")}i.remove()}}
function parseShareInput(raw){raw=String(raw||"").trim();if(!raw)return null;
try{const u=new URL(raw);const md=u.searchParams.get("moduledata");if(md)return{data:md};
const mc=u.searchParams.get("module");if(mc)return{code:mc.trim().toUpperCase()}}catch(e){}
const m=raw.match(/moduledata=([A-Za-z0-9\-_]+)/);if(m)return{data:m[1]};
const c=raw.toUpperCase().replace(/[^A-Z0-9]/g,"");
if(/^[A-Z0-9]{6,12}$/.test(c))return{code:c};
if(raw.length>40)return{data:raw};return null}
async function fetchSharedModule(code){const db=fsDb();if(!db)throw new Error("Firebase not connected");
for(const coll of["sharedModules","quizRegistrations"]){
try{const d=await db.collection(coll).doc(code).get();
if(d.exists&&d.data()&&d.data().type==="sharedModule")return d.data()}catch(e){console.warn("join",coll,e)}}
try{const q=await db.collection("quizRegistrations").where("code","==",code).limit(1).get();
if(!q.empty&&q.docs[0].data().type==="sharedModule")return q.docs[0].data()}catch(e){console.warn("join query",e)}
return null}
async function waitForFirebase(ms){const t0=Date.now();
while(Date.now()-t0<(ms||9000)){if(fsDb()&&authReady)return true;
await new Promise(r=>setTimeout(r,250))}return !!fsDb()}
async function joinSharedModule(raw,src){if(shareJoining)return;
if(raw==null)raw=(($(src==="home"?"#joinCodeHome":"#joinCode")||{}).value||"");
const parsed=parseShareInput(raw);
if(!parsed)return toast("Enter a valid invite code or link.");
shareJoining=true;toast("Joining shared module…");
try{let p=null;
if(parsed.data){try{p=decodeShareData(parsed.data)}catch(e){toast("That invite link looks damaged.");return}}
else{await waitForFirebase();
p=await fetchSharedModule(parsed.code);
if(!p){toast("Invite code not found: "+parsed.code+" — check the code and try again.");return}}
const ids=[...new Set((p.ids||[]).filter(x=>typeof x==="string"))].slice(0,5000);
if(!ids.length)return toast("Shared module has no questions.");
const base={name:String(p.name||"Shared Module").slice(0,120),ids:ids,
subjects:(p.subjects||[]).filter(x=>SUBJECTS.includes(x)),
mode:p.mode==="test"?"test":"practice",timer:!!p.timer,
duration:Math.min(600,Math.max(1,parseInt(p.duration)||30)),
immediate:p.mode==="test"?false:p.immediate!==false,
neg:Math.min(4,Math.max(0,isNaN(parseFloat(p.neg))?0.25:parseFloat(p.neg))),shuffleOpts:!!p.shuffleOpts,
shareCode:parsed.code||null,sharedFrom:String(p.creatorName||"A friend").slice(0,60)};
if(canAccessQbank()){
let mod=S.modules.find(x=>parsed.code&&x.shareCode===parsed.code&&(x.ids||[]).join(",")===ids.join(","));
if(!mod){mod={id:uid(),...base,createdAt:Date.now(),done:false};S.modules.push(mod);save()}
toast("Joined: "+mod.name+" ("+ids.length+" Q) ✓");
await startSaved(mod.id);
if(view==="custom")toast("Module saved in your Saved modules ✓");
}else{
/* Guest: free attempt, no login/mobile. Only this module opens. */
const gn=(($("#guestNameHome")||{}).value||localStorage.getItem("cbq_guest_name")||"").trim().slice(0,60);
if(gn)try{localStorage.setItem("cbq_guest_name",gn)}catch(e){}
guestShareAccess=true;
if(base.subjects.length)await ensureSubjects(base.subjects,"Downloading module questions");
const ready=await ensureForIds(ids);
if(!ready.length){toast("Module questions could not be downloaded — check connection and try again.");return}
toast("Joined free: "+base.name+" ("+ready.length+" Q) ✓");
startSession({id:"shared-"+(parsed.code||"link"),...base,ids:ready,guestShared:true,guestName:gn});
}}
catch(e){console.warn(e);toast("Could not join — check connection and try again.")}
finally{shareJoining=false}}
function checkPendingShare(){if(pendingShare!=null){
const raw=pendingShare;pendingShare=null;setTimeout(()=>joinSharedModule(raw),300)}}
function guestReattempt(){const r=S.lastResult;if(!r)return;
guestShareAccess=true;
startSession({id:"shared-reattempt",name:r.name,ids:r.ids.slice(),mode:r.mode||"practice",
timer:false,duration:30,immediate:r.mode!=="test",neg:r.neg||0,shuffleOpts:false,
guestShared:true,guestName:r.guestName||""},{restart:true})}
/* ---------- Attempt interface ---------- */
let timerInt=null;
function findCqSession(mod,ids){S.sessions=S.sessions||{};
const key=sessKey("cq",mod.mode,mod.name,ids,mod.id);
if(S.sessions[key])return S.sessions[key];
/* Exact identity only: same module id AND same question set. A different
   module that merely shares the name must never resume this session. */
const idSet=(ids||[]).join(",");
return sessRecent(S.sessions).find(x=>mod.id&&x.moduleId===mod.id&&(x.ids||[]).join(",")===idSet)||null}
function startSession(mod,opts){opts=opts||{};const ids=mod.ids.filter(id=>qById(id));
if(!ids.length)return toast("Questions for this module are no longer in the bank.");
const existing=opts.restart?null:findCqSession(mod,ids);
if(existing&&(sessDone(existing)>0||(existing.idx||0)>0)){
att={...existing};att.ids=existing.ids.filter(id=>qById(id));if(!att.ids.length)att.ids=ids;
att.answers=att.answers||{};att.visited=att.visited||{};att.marked=att.marked||{};
att.submitted=att.submitted||{};att.optOrder=att.optOrder||{};
att.idx=Math.min(att.idx||0,att.ids.length-1);att.visited[att.ids[att.idx]]=true;
persistSession();view="attempt";render();startTimer();checkSessionExpiry();return}
if(existing)delete S.sessions[existing.key];
att={key:sessKey("cq",mod.mode,mod.name,ids,mod.id),moduleId:mod.id||null,name:mod.name,ids,
guestShared:!!mod.guestShared,guestName:mod.guestName||"",shareCode:mod.shareCode||null,
mode:mod.mode||"practice",neg:mod.neg??S.settings.neg,
immediate:mod.mode==="test"?false:mod.immediate!==false,timer:!!mod.timer,
durationMin:mod.duration||30,shuffleOpts:!!mod.shuffleOpts,
endsAt:mod.timer?Date.now()+(mod.duration||30)*60000:null,startedAt:Date.now(),updatedAt:Date.now(),
idx:0,answers:{},visited:{},marked:{},submitted:{},optOrder:{}};
if(mod.shuffleOpts)ids.forEach(id=>{const q=qById(id);att.optOrder[id]=shuffle(q.options.map((_,i)=>i))});
att.visited[ids[0]]=true;persistSession();view="attempt";render();startTimer()}
function persistSession(){if(!att){save();return}S.sessions=S.sessions||{};
att.key=att.key||sessKey("cq",att.mode,att.name,att.ids,att.moduleId);att.updatedAt=Date.now();
S.sessions[att.key]={...att};S.activeSession=S.sessions[att.key];
pruneSessions(S.sessions,att.key);save()}
function checkSessionExpiry(){if(att&&att.timer&&att.endsAt&&att.endsAt<=Date.now()){
clearInterval(timerInt);toast("Exam time over — submitting your saved attempt.");finishModule()}}
async function resumeSession(key){if(!canAccessQbank())return go("qbank");S.sessions=S.sessions||{};
const target=(key&&S.sessions[key])||S.activeSession;if(!target)return;
const ids=await ensureForIds(target.ids);
if(!ids.length)return toast("Session questions could not be downloaded.");
att={...target};att.ids=ids;att.answers=att.answers||{};att.visited=att.visited||{};
att.marked=att.marked||{};att.submitted=att.submitted||{};att.optOrder=att.optOrder||{};
att.key=att.key||sessKey("cq",att.mode,att.name,att.ids,att.moduleId);
att.idx=Math.min(att.idx||0,ids.length-1);att.visited[ids[att.idx]]=true;
persistSession();view="attempt";render();startTimer();checkSessionExpiry()}
async function restartSession(key){S.sessions=S.sessions||{};const t=S.sessions[key];if(!t)return;
if(!confirm("Restart \""+t.name+"\" from the beginning? Your saved attempt for this test will be cleared."))return;
delete S.sessions[key];
if(S.activeSession&&S.activeSession.key===key)S.activeSession=sessRecent(S.sessions)[0]||null;
save();const ids=await ensureForIds(t.ids);
if(!ids.length)return toast("Questions could not be downloaded — check connection and retry.");
startSession({id:t.moduleId||null,name:t.name,ids,mode:t.mode,timer:t.timer,
duration:t.durationMin||(t.endsAt&&t.startedAt?Math.max(1,Math.round((t.endsAt-t.startedAt)/60000)):30),
immediate:t.immediate,neg:t.neg,shuffleOpts:t.shuffleOpts},{restart:true})}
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
<span class="row">${att.guestShared?'<span class="pill ok">Free guest attempt</span>':`<button class="btn grey sm" id="bmBtn" onclick="toggleBookmark('${q.id}')">${bm?"🔖 Bookmarked":"☆ Bookmark"}</button>`}
<button class="btn grey sm" id="markBtn" onclick="toggleMark()">${att.marked[q.id]?"🟣 Marked":"Mark for review"}</button></span></div>
<p style="font-size:17px;line-height:1.6;white-space:pre-wrap">${esc(q.text)}</p>
${(q.images||[]).map(src=>`<p><img class="qimg" src="${esc(src)}" alt="Question image" loading="lazy" onclick="zoomImg(this.src)"></p>`).join("")}
<div id="optBox">${optIdx(q).map((oi,pos)=>{const letter="ABCDE"[pos];let cls="opt";
if(chosen===oi)cls+=" sel";if(showAns&&oi===q.answer)cls+=" right";
if(showAns&&chosen===oi&&oi!==q.answer)cls+=" wrong";
return `<button class="${cls}" data-oi="${oi}" onclick="choose(${oi})"><b>${letter}.</b> ${esc(q.options[oi])}</button>`}).join("")}</div>
<div id="expBox">${showAns?`<details open><summary>${chosen===q.answer?"✅ Correct":"❌ Incorrect"} — Explanation</summary>
<p><b>Correct answer: ${"ABCDE"[optIdx(q).indexOf(q.answer)]}. ${esc(q.options[q.answer]??"")}</b></p>
<p style="white-space:pre-wrap;line-height:1.6">${esc(q.explanation||"No explanation in source file.")}</p>
${(q.expImages||[]).map(src=>`<p><img class="qimg" src="${esc(src)}" alt="Explanation image" loading="lazy" onclick="zoomImg(this.src)"></p>`).join("")}
</details>`:""}</div>
${att.guestShared?"":`<label class="f">My note<textarea rows="2" placeholder="Personal note for this question…"
onchange="setNote('${q.id}',this.value)">${esc((S.bookmarks[q.id]||{}).note||"")}</textarea></label>`}
<div class="row" style="margin-top:10px">
<button class="btn grey" ${att.idx===0?"disabled":""} onclick="navQ(-1)">← Previous</button>
<button class="btn" id="submitBtn" onclick="submitAnswer()" ${chosen===undefined?"disabled":""}>Submit Answer</button>
<button class="btn grey" onclick="showExp()">${att.immediate?"Show Explanation":"Explanation after submit"}</button>
<button class="btn grey" ${att.idx>=att.ids.length-1?"disabled":""} onclick="navQ(1)">Next →</button>
<button class="btn red" onclick="if(confirm('End module and see results?'))finishModule()">End Module</button></div></div>
<div class="card"><h3>Question palette</h3><div class="pal">${att.ids.map((id,i)=>{let cls="";
if(att.marked[id])cls="rev";else if(att.submitted[id]&&att.immediate)
cls=att.answers[id]===qById(id).answer?"ok":"bad";
else if(att.visited[id]||att.answers[id]!==undefined)cls="vis";
if(i===att.idx)cls+=" cur";
return `<button class="${cls}" data-pal="${i}" onclick="jumpQ(${i})">${i+1}${S.bookmarks[id]?'<span class="dot"></span>':""}</button>`}).join("")}</div>
<p class="mut small">⬜ Not visited · 🟦 Visited · 🟩 Correct · 🟥 Incorrect · 🟪 Marked · 🟨 dot = bookmarked
${att.mode==="test"?"<br>Test mode: correctness hidden until submission.":""}</p></div></div>`;
startTimer()}
function zoomImg(src){$("#zoomImg").src=src;$("#zoomDlg").showModal()}
$("#zoomDlg").addEventListener("click",e=>e.currentTarget.close());
function paintAttempt(){const q=curQ(),chosen=att.answers[q.id],showAns=att.submitted[q.id]&&att.immediate;
document.querySelectorAll("#optBox .opt").forEach(b=>{const oi=+b.dataset.oi;let cls="opt";
if(chosen===oi)cls+=" sel";if(showAns&&oi===q.answer)cls+=" right";
if(showAns&&chosen===oi&&oi!==q.answer)cls+=" wrong";b.className=cls});
const sb=$("#submitBtn");if(sb)sb.disabled=chosen===undefined;
const pal=document.querySelector(`[data-pal="${att.idx}"]`);
if(pal){let cls="";if(att.marked[q.id])cls="rev";
else if(att.submitted[q.id]&&att.immediate)cls=chosen===q.answer?"ok":"bad";
else if(att.visited[q.id]||chosen!==undefined)cls="vis";pal.className=cls+" cur"}}
function choose(oi){const q=curQ();
/* Locked after submit in practice: a stray tap during scroll must not flip Correct to Incorrect. */
if(att.submitted[q.id]&&att.immediate)return;
att.answers[q.id]=oi;persistSession();paintAttempt()}
function navQ(d){att.idx=Math.min(att.ids.length-1,Math.max(0,att.idx+d));
att.visited[curQ().id]=true;persistSession();vAttempt()}
function jumpQ(i){att.idx=i;att.visited[curQ().id]=true;persistSession();vAttempt()}
function toggleMark(){const id=curQ().id;att.marked[id]=!att.marked[id];
const p=S.progress[id]=S.progress[id]||{};p.markedReview=!!att.marked[id];persistSession();
const b=$("#markBtn");if(b)b.textContent=att.marked[id]?"🟣 Marked":"Mark for review";paintAttempt()}
function showExp(){if(att.answers[curQ().id]===undefined)return toast("Select an option first.");
submitAnswer()}
function submitAnswer(){const q=curQ();if(att.answers[q.id]===undefined)return;
if(!att.submitted[q.id]){att.submitted[q.id]=true;recordAnswer(q,att.answers[q.id]===q.answer)}
persistSession();
if(att.immediate){const chosen=att.answers[q.id],box=$("#expBox");
if(box&&!box.innerHTML)box.innerHTML=`<details open><summary>${chosen===q.answer?"✅ Correct":"❌ Incorrect"} — Explanation</summary>
<p><b>Correct answer: ${"ABCDE"[optIdx(q).indexOf(q.answer)]}. ${esc(q.options[q.answer]??"")}</b></p>
<p style="white-space:pre-wrap;line-height:1.6">${esc(q.explanation||"No explanation in source file.")}</p>
${(q.expImages||[]).map(src=>`<p><img class="qimg" src="${esc(src)}" alt="Explanation image" loading="lazy" onclick="zoomImg(this.src)"></p>`).join("")}
</details>`;
paintAttempt()}else vAttempt()}
function recordAnswer(q,correct){const p=S.progress[q.id]=S.progress[q.id]||{attempts:0,correctCount:0,incorrectCount:0};
p.attempts++;if(correct){p.correctCount++;p.lastResult="correct"}else{p.incorrectCount++;p.lastResult="incorrect";
const m=S.incorrectMeta[q.id]=S.incorrectMeta[q.id]||{count:0};m.count++;m.lastAt=Date.now();m.revised=false;m.subject=q.subject}
p.lastAt=Date.now();p.subject=q.subject;S.daily[today()]=(S.daily[today()]||0)+1;save()}
function toggleBookmark(id){if(S.bookmarks[id]){if(S.bookmarks[id].note&&!confirm("Remove bookmark? Your note will be removed too."))return;
delete S.bookmarks[id]}else S.bookmarks[id]={folders:["Important Questions"],note:"",at:Date.now(),subject:(qById(id)||{}).subject||refSubject(id)||""};
save();if(view==="attempt"){const b=$("#bmBtn");if(b)b.textContent=S.bookmarks[id]?"🔖 Bookmarked":"☆ Bookmark"}else render()}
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
qSubjects:Object.fromEntries(att.ids.map(id=>[id,(qById(id)||{}).subject||""])),guestShared:!!att.guestShared,guestName:att.guestName||""};
S.history.push(result);
const mod=S.modules.find(m=>m.id===att.moduleId);if(mod)mod.done=true;
S.sessions=S.sessions||{};S.sessionDone=S.sessionDone||{};
if(att.key){delete S.sessions[att.key];S.sessionDone[att.key]=Date.now()}
if(!S.activeSession||S.activeSession.key===att.key)S.activeSession=sessRecent(S.sessions)[0]||null;
att=null;S.lastResult=result;save();view="results";render()}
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
${r.guestShared?`<span class="pill ok">Free guest attempt — result saved on this device${r.guestName?" · "+esc(r.guestName):""}</span>
<button class="btn" onclick="guestReattempt()">Reattempt Module</button>`:
`<button class="btn grey" onclick="practiceIds(S.lastResult.ids.slice(),'Reattempt: '+S.lastResult.name)">Reattempt Module</button>
<button class="btn teal" onclick="revisionFromResult()">Create Revision Module</button>`}
<button class="btn ghost" onclick="go('home')">${r.guestShared?"Back to Home":"Back to Dashboard"}</button></div></div>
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
${S.history.length?`<table class="resp-table"><tr><th>Module</th><th>Date</th><th>Score</th><th>Accuracy</th><th>Time</th><th></th></tr>
${S.history.slice().reverse().map(h=>`<tr><td class="rt-name"><b>${esc(h.name)}</b><br><span class="mut small">${h.mode}</span></td>
<td data-label="Date">${new Date(h.at).toLocaleString()}</td><td data-label="Score">${h.marks}/${h.maxMarks}</td><td data-label="Accuracy">${h.accuracy}%</td>
<td data-label="Time">${Math.floor(h.seconds/60)}m ${h.seconds%60}s</td>
<td class="rt-action"><button class="btn grey sm" onclick="S.lastResult=S.history.find(x=>x.id==='${h.id}');view='results';render()">Review</button></td></tr>`).join("")}</table>`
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
<div class="card"><div class="row"><input id="bmSearch" placeholder="Search bookmarks…" value="${esc(bmFilter.q)}"
oninput="bmFilter.q=this.value;keepFocus('bmSearch',vBookmarks)" style="flex:1;min-width:180px">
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
${window.__cbqUser?`<div class="row">${avatarHtml(40)}
<span><b>${esc(profileName())}</b><br><span class="mut small">${esc(window.__cbqUser)}</span></span></div>
<p class="row" style="margin-top:12px"><button class="btn sm" onclick="go('dashboard')">👤 My Dashboard</button>
<button class="btn grey sm" onclick="go('profile')">⚙️ My Profile</button>
<button class="btn grey sm" onclick="fbLogout()">Logout</button></p>`
:`<p>${googleBtn("Continue with Google")}</p>
<div class="row"><button class="btn sm" onclick="go('login')">Login</button>
<button class="btn teal sm" onclick="go('signup')">Create Account</button></div>`}`
:`<p><span class="pill warn">Local mode</span> Add a Firebase config for login &amp; cross-device sync.
Everything works locally without it; progress stays in this browser.</p>`}
<p class="mut small">Free Spark plan is enough to start. Sync covers progress, bookmarks, notes, modules and history — not the question bank or images.</p></div>
${QUIZ_PAUSED?"":`<div class="card"><h2>🏆 Live Quiz</h2>
<label class="f">Leaderboard display name<input value="${esc(S.quiz.displayName||"")}" placeholder="Your name for leaderboards"
onchange="S.quiz.displayName=this.value.trim();save();toast('Saved')"></label>
<p><label><input type="checkbox" ${S.quiz.notify?"checked":""} onchange="S.quiz.notify=this.checked;save();toast('Saved')">
 In-app quiz notifications (starting soon / live / results)</label></p>
<p class="mut small">Notifications show inside the app only — no push notifications on the free plan.</p></div>`}
<div class="card"><h2>💾 Backup</h2><div class="row">
<button class="btn grey" onclick="download('cqbank-progress-backup.json',JSON.stringify(S,null,1))">Export progress backup</button>
<label class="btn grey" style="display:inline-block">Import progress backup
<input type="file" accept=".json" hidden onchange="importProgress(this)"></label>
</div><p class="mut small">${manifestTotal()} questions in the full bank · ${Q.length} downloaded on this device.</p></div>
<div class="card"><h2>⬇️ Downloaded subjects (${downloadedList().length}/${SUBJECTS.length})</h2>
<p class="mut small">Subjects download when you open them and stay saved for offline practice. Full bank: ${fmtMB(MANIFEST?MANIFEST.totalBytes||0:0)}.</p>
${SUBJECTS.map(s=>{const dl=isDownloaded(s);return `<p class="row" style="justify-content:space-between">
<span>${ICONS[s]} <b>${esc(s)}</b> <span class="mut small">${subjectTotal(s)} questions · ${fmtMB(subjectBytes(s))}</span></span>
${dl?'<span class="pill ok">Downloaded ✓</span>':`<button class="btn grey sm" onclick="ensureSubject('${esc(s)}').then(()=>vSettings())">⬇️ Download</button>`}</p>`}).join("")}
<div class="row" style="margin-top:12px">
<button class="btn red" onclick="clearDownloadedBank()">Clear downloaded bank</button></div>
<p class="mut small">Clearing removes downloaded questions only — progress, bookmarks, notes, modules and history are kept.</p></div>
${window.__cbqAdmin?`<div class="card"><h2>🛠️ Admin</h2><p class="mut">Import questions, edit bank, review incomplete items.</p><button class="btn" onclick="go('admin')">Open Admin</button></div>`:""}`}
function importProgress(inp){const f=inp.files[0];if(!f)return;f.text().then(t=>{try{const d=JSON.parse(t);
if(!d||typeof d!=="object"||!d.progress)throw 0;const owner=S._ownerUid;S=d;S._ownerUid=owner;normalizeS();save();toast("Progress restored.");render()}
catch(e){toast("Invalid backup file.")}})}
function saveFirebase(){try{const c=JSON.parse($("#fbCfg").value);
if(!c.apiKey||!c.projectId)throw 0;S.settings.firebaseConfig=c;save();initFirebase();toast("Firebase connecting…");if(adminOK)vAdmin();else vSettings()}
catch(e){toast("Paste a valid Firebase config JSON.")}}
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");
s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
/* Merge cloud data into local without wiping anything: union + newer-wins. */
function mergeCloud(d){if(!d)return;const sameBank=d.bankGen===BANK_GEN;
const newer=(a,b)=>((b&&b.lastAt)||0)>((a&&a.lastAt)||0)?b:a;
const newerSess=(a,b)=>((b&&(b.updatedAt||b.startedAt))||0)>((a&&(a.updatedAt||a.startedAt))||0)?b:a;
/* Reset guard: newest reset timestamp per bank wins; pre-reset
   progress/sessions/history/incorrect entries never merge back. */
S.resets=S.resets||{};const dResets=d.resets||{};
const cqReset=Math.max(S.resets.cq||0,dResets.cq||0),msReset=Math.max(S.resets.ms||0,dResets.ms||0);
if(cqReset>(S.resets.cq||0)){Object.keys(S.progress).forEach(id=>{if(((S.progress[id]||{}).lastAt||0)<=cqReset)delete S.progress[id]});
Object.keys(S.incorrectMeta).forEach(id=>{if(((S.incorrectMeta[id]||{}).lastAt||0)<=cqReset)delete S.incorrectMeta[id]});
Object.keys(S.sessions||{}).forEach(k=>{const x=S.sessions[k];if(((x&&(x.updatedAt||x.startedAt))||0)<=cqReset)delete S.sessions[k]});
S.history=S.history.filter(h=>(h.at||0)>cqReset);if(S.activeSession&&((S.activeSession.updatedAt||S.activeSession.startedAt)||0)<=cqReset)S.activeSession=null}
if(msReset>(S.resets.ms||0)&&S.msqbank){Object.keys(S.msqbank.progress||{}).forEach(id=>{if(((S.msqbank.progress[id]||{}).lastAt||0)<=msReset)delete S.msqbank.progress[id]});
Object.keys(S.msqbank.sessions||{}).forEach(k=>{const x=S.msqbank.sessions[k];if(((x&&(x.updatedAt||x.startedAt))||0)<=msReset)delete S.msqbank.sessions[k]});
S.msqbank.history=(S.msqbank.history||[]).filter(h=>(h.at||0)>msReset);
if(S.msqbank.active&&((S.msqbank.active.updatedAt||S.msqbank.active.startedAt)||0)<=msReset)S.msqbank.active=null}
S.resets={cq:cqReset,ms:msReset};
if(sameBank){
Object.entries(d.progress||{}).forEach(([id,v])=>{if(((v&&v.lastAt)||0)>cqReset)S.progress[id]=newer(S.progress[id],v)});
Object.entries(d.bookmarks||{}).forEach(([id,v])=>{const l=S.bookmarks[id];
if(!l)S.bookmarks[id]=v;else S.bookmarks[id]={...newer(l,v),
folders:[...new Set([...(l.folders||[]),...(v.folders||[])])],
note:(v.note&&v.note.length>(l.note||"").length)?v.note:(l.note||"")}});
S.folders=[...new Set([...(S.folders||[]),...(d.folders||[])])];
const modIds=new Set(S.modules.map(m=>m.id));
(d.modules||[]).forEach(m=>{if(!modIds.has(m.id))S.modules.push(m)});
const histIds=new Set(S.history.map(h=>h.id));
(d.history||[]).forEach(h=>{if(!histIds.has(h.id)&&(h.at||0)>cqReset)S.history.push(h)});
S.history.sort((a,b)=>(a.at||0)-(b.at||0));
Object.entries(d.daily||{}).forEach(([k,v])=>{S.daily[k]=Math.max(S.daily[k]||0,v||0)});
S.sessions=S.sessions||{};S.sessionDone=S.sessionDone||{};
if(S.activeSession&&S.activeSession.ids){const a=S.activeSession;a.key=a.key||sessKey("cq",a.mode,a.name,a.ids,a.moduleId);S.sessions[a.key]=newerSess(S.sessions[a.key],a)}
Object.entries(d.sessions||{}).forEach(([k,v])=>{if(v&&v.ids&&((v.updatedAt||v.startedAt)||0)>cqReset)S.sessions[k]=newerSess(S.sessions[k],v)});
if(d.activeSession&&d.activeSession.ids&&((d.activeSession.updatedAt||d.activeSession.startedAt)||0)>cqReset){const a=d.activeSession;a.key=a.key||sessKey("cq",a.mode,a.name,a.ids,a.moduleId);S.sessions[a.key]=newerSess(S.sessions[a.key],a)}
Object.entries(d.sessionDone||{}).forEach(([k,t])=>{S.sessionDone[k]=Math.max(S.sessionDone[k]||0,t||0)});
applySessionDone(S.sessions,S.sessionDone);
S.activeSession=sessRecent(S.sessions)[0]||null;
}if(d.msqbank){S.msqbank=S.msqbank||{progress:{},bookmarks:{},history:[],active:null,reports:{},overrides:{},deleted:{},downloaded:{}};
Object.entries(d.msqbank.progress||{}).forEach(([id,v])=>{if(((v&&v.lastAt)||0)>msReset)S.msqbank.progress[id]=newer(S.msqbank.progress[id],v)});
Object.entries(d.msqbank.bookmarks||{}).forEach(([id,v])=>{if(!S.msqbank.bookmarks[id])S.msqbank.bookmarks[id]=v});
const mh=new Set(S.msqbank.history.map(h=>h.id));(d.msqbank.history||[]).forEach(h=>{if(!mh.has(h.id)&&(h.at||0)>msReset)S.msqbank.history.push(h)});
S.msqbank.history.sort((a,b)=>(a.at||0)-(b.at||0));
S.msqbank.sessions=S.msqbank.sessions||{};S.msqbank.sessionDone=S.msqbank.sessionDone||{};
if(S.msqbank.active&&S.msqbank.active.ids){const a=S.msqbank.active;a.key=a.key||sessKey("ms",a.mode,a.name,a.ids);S.msqbank.sessions[a.key]=newerSess(S.msqbank.sessions[a.key],a)}
Object.entries(d.msqbank.sessions||{}).forEach(([k,v])=>{if(v&&v.ids&&((v.updatedAt||v.startedAt)||0)>msReset)S.msqbank.sessions[k]=newerSess(S.msqbank.sessions[k],v)});
if(d.msqbank.active&&d.msqbank.active.ids&&((d.msqbank.active.updatedAt||d.msqbank.active.startedAt)||0)>msReset){const a=d.msqbank.active;a.key=a.key||sessKey("ms",a.mode,a.name,a.ids);S.msqbank.sessions[a.key]=newerSess(S.msqbank.sessions[a.key],a)}
Object.entries(d.msqbank.sessionDone||{}).forEach(([k,t])=>{S.msqbank.sessionDone[k]=Math.max(S.msqbank.sessionDone[k]||0,t||0)});
applySessionDone(S.msqbank.sessions,S.msqbank.sessionDone);
S.msqbank.active=sessRecent(S.msqbank.sessions)[0]||null}
if(sameBank)Object.entries(d.incorrectMeta||{}).forEach(([id,v])=>{if(((v&&v.lastAt)||0)<=cqReset)return;const l=S.incorrectMeta[id];
S.incorrectMeta[id]=l?{...newer(l,v),count:Math.max(l.count||0,v.count||0),
revised:!!(l.revised||v.revised),mastered:!!(l.mastered||v.mastered)}:v})}
let syncT=null,syncWarned=false;
function buildSyncPayload(){const {progress,bookmarks,folders,modules,history,daily,incorrectMeta,msqbank,sessions,activeSession,sessionDone,resets}=S;
let payload={progress,bookmarks,folders,modules,history,daily,incorrectMeta,msqbank,sessions:sessions||{},activeSession:activeSession||null,sessionDone:sessionDone||{},resets:resets||{},bankGen:BANK_GEN,updatedAt:Date.now()};
const size=()=>new Blob([JSON.stringify(payload)]).size;let trimmed=false;
/* Firestore doc limit is 1 MiB: trim oldest/bulkiest sync-only data instead
   of failing silently. Local data is never trimmed. */
if(size()>950000){trimmed=true;payload={...payload,activeSession:null,
history:(history||[]).slice(-100),
sessions:Object.fromEntries(sessRecent(sessions).slice(0,10).map(x=>[x.key,x]))}}
if(size()>950000){payload={...payload,history:(payload.history||[]).slice(-30),
sessions:Object.fromEntries(sessRecent(payload.sessions).slice(0,3).map(x=>[x.key,x])),
msqbank:msqbank?{...msqbank,history:(msqbank.history||[]).slice(-30),active:null,
sessions:Object.fromEntries(sessRecent(msqbank.sessions).slice(0,3).map(x=>[x.key,x]))}:msqbank}}
return{payload,trimmed,bytes:size()}}
async function initFirebase(){const c=fbConfig();if(!c)return;
try{if(!window.firebase){const v="10.12.2";
await loadScript(`https://www.gstatic.com/firebasejs/${v}/firebase-app-compat.js`);
await loadScript(`https://www.gstatic.com/firebasejs/${v}/firebase-auth-compat.js`);
await loadScript(`https://www.gstatic.com/firebasejs/${v}/firebase-firestore-compat.js`)}
if(!firebase.apps.length)firebase.initializeApp(c);
try{const rr=await firebase.auth().getRedirectResult();
if(rr&&rr.user)toast("Welcome ✓")}catch(e){handleAuthErr(e)}
firebase.auth().onAuthStateChanged(async u=>{authReady=true;switchAccountState(u?u.uid:null);window.__cbqUser=u?u.email:"";profileReady=false;
window.__cbqName=u?(u.displayName||""):"";await checkAdmin(u?u.email:"");if(!u)adminOK=false;
if(u){await ensureProfile(u);profileReady=true;
if(needsPhone()&&!(guestShareAccess&&att&&att.guestShared)){Q=[];MS_Q={};MS_LOADED={};att=null;msAtt=null;
if(QBANK_VIEWS.includes(pendingView||view)||["login","signup","gate"].includes(view)){if(QBANK_VIEWS.includes(view))pendingView=view;view="phonegate";render()}else if(view==="home")render()}
else{if(!Q.length){await loadQuestions();inferDownloaded()}loadManifest(false);
if(pendingView){const pv=pendingView;pendingView=null;setTimeout(()=>go(pv),0)}
else if(view==="home"||view==="phonegate"||view==="gate")render()}}
else if(!(guestShareAccess&&att&&att.guestShared)){Q=[];MS_Q={};MS_LOADED={};att=null;msAtt=null;if(GATED_VIEWS.includes(view)||view==="home")render()}
if(u&&u.displayName){S.quiz=S.quiz||{};if(!S.quiz.displayName){S.quiz.displayName=u.displayName;save()}}
$("#syncBadge").textContent=u?"☁️ Synced":"☁️ Signed out";
if(u){try{const doc=await firebase.firestore().collection("cqbankUsers").doc(u.uid).get();
if(doc.exists&&S._ownerUid===u.uid){mergeCloud(doc.data());localStorage.setItem(LS,JSON.stringify(S));render();
toast("Synced from cloud ☁️");if(window.__cbqSync)window.__cbqSync()}}catch(e){console.warn(e)}}
if(!u){S.profile=null;window.__cbqProfile=null}
renderAuthNav();
loadQuizConfig();if(["settings","dashboard","profile","login","signup"].includes(view))render();
if(view==="live"||view==="lobby")render()});
let syncT=null,syncWarned=false;
window.__cbqSync=()=>{const u=firebase.auth().currentUser;if(!u||S._ownerUid!==u.uid)return;
const uid=u.uid;clearTimeout(syncT);syncT=setTimeout(()=>{
const cur=firebase.auth().currentUser;
if(!cur||cur.uid!==uid||S._ownerUid!==uid)return;
const {payload,trimmed,bytes}=buildSyncPayload();
if(bytes>1048000){$("#syncBadge").textContent="⚠️ Sync too large";
if(!syncWarned){syncWarned=true;toast("Cloud sync paused: progress data is too large for one sync document. Export a backup from Settings — local progress is safe.")}
return}
firebase.firestore().collection("cqbankUsers").doc(uid).set(payload,{merge:true})
.then(()=>{$("#syncBadge").textContent="☁️ Synced";
if(trimmed&&!syncWarned){syncWarned=true;toast("Synced (older history trimmed in cloud copy only — local data kept).")}})
.catch(e=>{console.warn(e);$("#syncBadge").textContent="⚠️ Sync failed";
if(!syncWarned){syncWarned=true;toast("Cloud sync failed — local progress is safe on this device. Check connection and reopen the app.")}})},3000)}}
catch(e){$("#syncBadge").textContent="Local mode (sync unavailable)";console.warn(e)}}
async function fbAuth(kind){if(!window.firebase)return toast("Firebase still loading…");
const email=($("#fbEmail")||{}).value,pass=($("#fbPass")||{}).value;
try{if(kind==="in")await firebase.auth().signInWithEmailAndPassword(email,pass);
else if(kind==="up")await firebase.auth().createUserWithEmailAndPassword(email,pass);
else if(kind==="reset"){await firebase.auth().sendPasswordResetEmail(email);toast("Reset email sent.")}
else await firebase.auth().signOut();if(kind!=="reset")toast("Done ✓")}
catch(e){handleAuthErr(e)}}
/* Google sign-in (free on Spark plan; provider enabled in Firebase Console).
   Popup first, redirect fallback for popup-blocked/mobile browsers.
   Same onAuthStateChanged merge/sync flow as email login afterwards. */
function googleBtn(label){return `<button class="btn google" onclick="fbGoogle()">
<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>
${esc(label||"Continue with Google")}</button>`}
function handleAuthErr(e){const c=(e&&e.code)||"";
if(c==="auth/account-exists-with-different-credential"&&view!=="settings"&&view!=="login")go("login");
toast(authErrText(e))}
async function fbGoogle(){if(!window.firebase||!firebase.apps.length)return toast("Firebase still loading…");
const provider=new firebase.auth.GoogleAuthProvider();
provider.setCustomParameters({prompt:"select_account"});
try{await firebase.auth().signInWithPopup(provider);toast("Welcome ✓");
if(view==="login"||view==="signup")go(pendingView||"dashboard")}
catch(e){const code=(e&&e.code)||"";
if(["auth/popup-blocked","auth/popup-closed-by-user","auth/cancelled-popup-request",
"auth/operation-not-supported-in-this-environment","auth/web-storage-unsupported"].includes(code)){
try{toast("Opening Google sign-in…");await firebase.auth().signInWithRedirect(provider)}
catch(e2){handleAuthErr(e2)}return}
handleAuthErr(e)}}
/* ---------- Accounts: signup / login / profile (Firebase Auth + userProfiles) ----------
   Free Spark plan: Firebase handles password hashing, sessions, reset-link expiry
   and login rate limiting. Profile docs live in Firestore userProfiles/{uid};
   data isolation is enforced by security rules (own doc only, admin read-all).
   Deactivation is an app-level disabled flag checked on login — a hard
   server-side block would need the paid Admin SDK / Cloud Functions. */
const TARGET_EXAMS=["NEET PG","INI-CET","FMGE","UPSC CMS","USMLE","MBBS University Exams"];
S.profile=S.profile||null;
function validEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e||"").trim())}
function normalizeMobile(m){let d=String(m||"").replace(/[\s()-]/g,"");
if(d.startsWith("+91"))d=d.slice(3);else if(/^91\d{10}$/.test(d))d=d.slice(2);
else if(/^0\d{10}$/.test(d))d=d.slice(1);
return /^[6-9]\d{9}$/.test(d)?"+91"+d:""}
function validMobile(m){return !!normalizeMobile(m)}
function pwStrength(pw){pw=String(pw||"");let s=0;
if(pw.length>=8)s++;if(pw.length>=12)s++;
if(/[a-z]/.test(pw)&&/[A-Z]/.test(pw))s++;
if(/\d/.test(pw))s++;if(/[^A-Za-z0-9]/.test(pw))s++;
const labels=["Too weak","Weak","Okay","Good","Strong","Excellent"];
return{score:s,label:labels[s],pct:s*20}}
function validateSignup(d){const errs=[];
if(!String(d.name||"").trim())errs.push("Full name is required.");
if(!validEmail(d.email))errs.push("Enter a valid email address.");
if(!validMobile(d.mobile))errs.push("Mobile number is compulsory — enter a valid 10-digit Indian mobile number.");
if(String(d.password||"").length<8)errs.push("Password must be at least 8 characters.");
if(d.password!==d.confirm)errs.push("Passwords do not match.");
if(!d.terms)errs.push("Please accept the Terms & Privacy Policy.");
return errs}
function mergeProfile(existing,authInfo,extra){const now=Date.now();
const base=existing||{name:"",email:"",mobile:"",targetExam:"",prepYear:"",
photoURL:"",createdAt:authInfo.createdAt||now,disabled:false};
const out={...base};
out.email=authInfo.email||out.email||"";
out.emailVerified=!!authInfo.emailVerified;
out.provider=authInfo.provider||out.provider||"password";
if(authInfo.photoURL)out.photoURL=authInfo.photoURL;
if(!out.name&&authInfo.name)out.name=authInfo.name;
if(extra){["name","mobile","targetExam","prepYear"].forEach(k=>{
if(extra[k]!==undefined&&extra[k]!=="")out[k]=extra[k]})}
if(out.mobile)out.mobile=normalizeMobile(out.mobile)||out.mobile;
out.lastActiveAt=now;return out}
const isDisabledProfile=p=>!!(p&&p.disabled===true);
function profileName(){const p=S.profile||{};
return p.name||window.__cbqName||(window.__cbqUser?window.__cbqUser.split("@")[0]:"Student")}
function avatarHtml(size){const p=S.profile||{};const u=fbUser();
const photo=p.photoURL||(u&&u.photoURL)||"";const name=profileName();
const initials=name.trim().split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase()||"S";
if(photo)return `<img src="${esc(photo)}" alt="" referrerpolicy="no-referrer"
style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;vertical-align:middle">`;
return `<span class="avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size*0.42)}px">${esc(initials)}</span>`}
function renderAuthNav(){const el=document.getElementById("authNav");if(!el)return;
if(window.__cbqUser){el.innerHTML=`<span class="ddwrap">
<button class="iconbtn" onclick="toggleUserMenu(event)" aria-label="Account menu">${avatarHtml(26)} <span class="ddname">${esc(profileName())}</span> ▾</button>
<span id="userMenu" class="dropdown" style="display:none">
<button onclick="go('dashboard')">👤 My Dashboard</button>
<button onclick="go('bookmarks')">🔖 My Bookmarks</button>
<button onclick="go('history')">🕘 My Tests</button>
<button onclick="go('performance')">📊 My Analytics</button>
<button onclick="go('profile')">⚙️ My Profile</button>
<button onclick="fbLogout()">🚪 Logout</button></span></span>`}
else el.innerHTML=`<button class="iconbtn" onclick="go('login')">Login</button>
<button class="iconbtn" onclick="go('signup')" style="background:var(--teal);border-color:var(--teal);font-weight:700">Create Account</button>`}
function toggleUserMenu(e){e.stopPropagation();const m=document.getElementById("userMenu");if(!m)return;
if(m.style.display!=="none"){m.style.display="none";return}
m.style.display="block";
/* Clamp inside viewport: header wraps on mobile so the avatar button can sit
   at the left edge, where right:0 anchoring pushed the menu off-screen. */
const btn=e.currentTarget.getBoundingClientRect(),mw=m.offsetWidth,vw=document.documentElement.clientWidth;
const left=Math.max(8,Math.min(btn.right-mw,vw-mw-8));
m.style.position="fixed";m.style.left=left+"px";m.style.right="auto";m.style.top=(btn.bottom+8)+"px"}
document.addEventListener("click",()=>{const m=document.getElementById("userMenu");
if(m)m.style.display="none"});
window.addEventListener("resize",()=>{const m=document.getElementById("userMenu");
if(m)m.style.display="none"});
async function fbLogout(){try{if(window.firebase)await firebase.auth().signOut()}catch(e){}
toast("Logged out. See you soon 👋");go("home")}
function pwField(id,label,ph,oninput){return `<label class="f">${label}
<span class="pwrow"><input id="${id}" type="password" placeholder="${ph||""}" autocomplete="${id==="liPass"?"current-password":"new-password"}"
${oninput?`oninput="${oninput}"`:""} style="flex:1">
<button type="button" class="btn grey sm" onclick="togglePw('${id}',this)">Show</button></span></label>`}
function togglePw(id,btn){const i=document.getElementById(id);if(!i)return;
i.type=i.type==="password"?"text":"password";btn.textContent=i.type==="password"?"Show":"Hide"}
function authErrBox(id){return `<p id="${id}" class="errtext" style="display:none"></p>`}
function showAuthErr(id,msg){const el=document.getElementById(id);
if(el){el.textContent=msg;el.style.display="block"}toast(msg)}
function vSignup(){if(window.__cbqUser)return go("dashboard");
$("#app").innerHTML=`<div class="authwrap"><div class="card">
<h1>🎓 Create your Tonystark Qbank account</h1>
<p class="mut">Free forever. Sync progress, bookmarks and live-quiz ranking across devices.</p>
${authErrBox("suErr")}
<label class="f">Full Name *<input id="suName" placeholder="Your full name" autocomplete="name"></label>
<label class="f">Email Address *<input id="suEmail" type="email" placeholder="you@example.com" autocomplete="email"></label>
<label class="f">Mobile Number *<input id="suMobile" type="tel" inputmode="numeric" maxlength="13" placeholder="10-digit mobile number" autocomplete="tel"><span class="mut small">Compulsory — for account authenticity & future exam-update notifications.</span></label>
${pwField("suPass","Password * (min 8 characters)","","pwMeter()")}
<div class="bar" style="margin:2px 0 4px"><i id="pwBar" style="width:0%"></i></div>
<p class="mut small" id="pwLabel" style="margin:0 0 6px">Password strength</p>
${pwField("suPass2","Confirm Password *")}
<p><label><input type="checkbox" id="suTerms"> I accept the
<a href="#" onclick="go('terms');return false">Terms of Use</a> and
<a href="#" onclick="go('privacy');return false">Privacy Policy</a> *</label></p>
<p><button class="btn" style="width:100%" onclick="doSignup()">Create Account</button></p>
<p style="text-align:center">${googleBtn("Continue with Google")}</p>
<p class="mut" style="text-align:center">Already have an account?
<a href="#" onclick="go('login');return false">Login</a></p>
</div></div>`}
function pwMeter(){const s=pwStrength(($("#suPass")||{}).value||"");
const b=$("#pwBar"),l=$("#pwLabel");if(b)b.style.width=s.pct+"%";
if(l)l.textContent="Password strength: "+s.label}
async function doSignup(){if(!window.firebase||!firebase.apps.length)return toast("Firebase still loading…");
const d={name:$("#suName").value.trim(),email:$("#suEmail").value.trim(),
mobile:normalizeMobile($("#suMobile").value),password:$("#suPass").value,
confirm:$("#suPass2").value,terms:$("#suTerms").checked};
const errs=validateSignup(d);if(errs.length)return showAuthErr("suErr",errs[0]);
try{await firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL);
window.__pendingSignupMobile=d.mobile;
const cred=await firebase.auth().createUserWithEmailAndPassword(d.email,d.password);
try{await cred.user.updateProfile({displayName:d.name})}catch(e){}
try{await cred.user.sendEmailVerification()}catch(e){}
await ensureProfile(cred.user,{name:d.name,mobile:d.mobile});window.__pendingSignupMobile="";profileReady=true;
toast("Account created ✓ Verification email sent — please check your inbox.");
go(pendingView||"dashboard")}
catch(e){showAuthErr("suErr",authErrText(e))}}
function vLogin(){if(window.__cbqUser)return go("dashboard");
$("#app").innerHTML=`<div class="authwrap"><div class="card">
<h1>👋 Welcome back</h1><p class="mut">Login to continue your preparation.</p>
${authErrBox("liErr")}
<label class="f">Email Address<input id="liEmail" type="email" placeholder="you@example.com" autocomplete="email"></label>
${pwField("liPass","Password")}
<p class="row" style="justify-content:space-between">
<label><input type="checkbox" id="liRemember" checked> Remember me</label>
<a href="#" onclick="doForgot();return false">Forgot password?</a></p>
<p><button class="btn" style="width:100%" onclick="doLogin()">Login</button></p>
<p style="text-align:center">${googleBtn("Continue with Google")}</p>
<p class="mut" style="text-align:center">New to Tonystark Qbank?
<a href="#" onclick="go('signup');return false">Create new account</a></p>
</div></div>`}
async function doLogin(){if(!window.firebase||!firebase.apps.length)return toast("Firebase still loading…");
const email=$("#liEmail").value.trim(),pass=$("#liPass").value;
if(!validEmail(email))return showAuthErr("liErr","Enter a valid email address.");
if(!pass)return showAuthErr("liErr","Enter your password.");
try{const P=firebase.auth.Auth.Persistence;
await firebase.auth().setPersistence($("#liRemember").checked?P.LOCAL:P.SESSION);
await firebase.auth().signInWithEmailAndPassword(email,pass);
toast("Welcome back ✓");go(pendingView||"dashboard")}
catch(e){showAuthErr("liErr",authErrText(e))}}
async function doForgot(){if(!window.firebase||!firebase.apps.length)return toast("Firebase still loading…");
let email=(($("#liEmail")||{}).value||"").trim();
if(!validEmail(email))email=(prompt("Enter your registered email for the reset link:")||"").trim();
if(!validEmail(email))return toast("Enter a valid email address.");
try{await firebase.auth().sendPasswordResetEmail(email);
toast("Password reset link sent to "+email+" (link expires automatically).")}
catch(e){toast(authErrText(e))}}
function authErrText(e){const c=(e&&e.code)||"";
const map={"auth/email-already-in-use":"This email is already registered. Please login instead.",
"auth/invalid-email":"That email address looks invalid.",
"auth/weak-password":"Password is too weak — use at least 8 characters.",
"auth/user-not-found":"No account found with this email. Create an account first.",
"auth/wrong-password":"Wrong password. Try again or use Forgot password.",
"auth/invalid-credential":"Wrong email or password. Try again or use Forgot password.",
"auth/too-many-requests":"Too many attempts. Please wait a few minutes and try again.",
"auth/network-request-failed":"Network problem — check your connection and retry.",
"auth/requires-recent-login":"For security, please login again and retry.",
"auth/account-exists-with-different-credential":"This email already has a password account. Login with email + password first.",
"auth/operation-not-allowed":"This login method is being enabled — use email login for now.",
"auth/unauthorized-domain":"This domain is not authorised for sign-in yet."};
return map[c]||(e&&e.message)||"Something went wrong. Try again."}
async function ensureProfile(u,extra){if(!u)return null;
if(!extra&&window.__pendingSignupMobile)extra={mobile:window.__pendingSignupMobile};
const provider=(u.providerData&&u.providerData[0]&&u.providerData[0].providerId)||"password";
const authInfo={email:u.email||"",name:u.displayName||"",photoURL:u.photoURL||"",
emailVerified:!!u.emailVerified,provider,
createdAt:u.metadata&&u.metadata.creationTime?Date.parse(u.metadata.creationTime):Date.now()};
let existing=null;const db=fsDb();
if(db){try{const doc=await db.collection("userProfiles").doc(u.uid).get();
if(doc.exists)existing=doc.data()}catch(e){console.warn("profile read",e)}}
if(!existing&&S.profile&&S.profile.uid===u.uid)existing=S.profile;
const prof=mergeProfile(existing,authInfo,extra);prof.uid=u.uid;
S.profile=prof;window.__cbqProfile=prof;
if(prof.name){S.quiz=S.quiz||{};if(!S.quiz.displayName)S.quiz.displayName=prof.name}
save();
if(db){try{await db.collection("userProfiles").doc(u.uid).set(prof,{merge:true})}
catch(e){console.warn("profile write (rules may be pending)",e)}}
if(isDisabledProfile(prof)&&!window.__cbqAdmin){
toast("⛔ This account has been deactivated by the admin. Contact support if this is a mistake.");
try{await firebase.auth().signOut()}catch(e){}
go("login");return null}
renderAuthNav();return prof}
function vTerms(){$("#app").innerHTML=`<div class="card"><h1>Terms of Use — Tonystark Qbank</h1>
<p class="mut small">Simple, honest terms for students using Tonystark Qbank.</p>
<p>1. Tonystark Qbank is a practice QBank for medical entrance preparation (NEET PG, INI-CET, FMGE, UPSC CMS, MBBS). It is a study aid, not a substitute for standard textbooks or clinical judgement.</p>
<p>2. Your account is for your personal use. One scored attempt per student per live quiz; do not share accounts to gain unfair ranking advantage.</p>
<p>3. Questions belong to their respective sources. Do not copy, resell or redistribute the question bank.</p>
<p>4. The admin may deactivate accounts that abuse the platform (fake attempts, scraping, harassment).</p>
<p>5. The service is provided free and "as is"; features and schedules may change. We try to keep quizzes and sync running, but cannot guarantee uninterrupted service.</p>
<p><button class="btn grey" onclick="go('signup')">← Back to signup</button></p></div>`}
function vPrivacy(){$("#app").innerHTML=`<div class="card"><h1>Privacy Policy — Tonystark Qbank</h1>
<p class="mut small">What we store, and what we never do.</p>
<p><b>Stored:</b> your name, email, mobile number (compulsory at registration, used for account authenticity and future exam-update notifications), target exam and preparation year (profile), plus your study progress, bookmarks, modules, test and live-quiz results — so they sync across your devices.</p>
<p><b>Passwords</b> are handled by Firebase Authentication with secure hashing. We never see or store your password, and admins can never view it.</p>
<p><b>Leaderboards</b> show your display name, score and accuracy to other students. Nothing else from your profile is public.</p>
<p><b>Cookies &amp; ads:</b> this site uses browser local storage to save your progress. If advertising (such as Google AdSense) is enabled, Google and its partners may use cookies to serve ads based on your visits to this and other websites. You can opt out of personalised advertising at <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">Google Ads Settings</a> and learn more at <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">Google's advertising policies</a>.</p>
<p><b>Never:</b> we do not sell your data or share your email/mobile with anyone.</p>
<p><b>Delete:</b> you can delete your account any time from My Profile — your profile and cloud progress are removed.</p>
<p><button class="btn grey" onclick="go('signup')">← Back to signup</button></p></div>`}

function vAbout(){$("#app").innerHTML=`<div class="card"><h1>About — Tonystark Qbank</h1>
<p>Tonystark Qbank is a free medical question bank for NEET PG, INI-CET, FMGE, UPSC CMS and MBBS students. It offers subject-wise practice questions, previous-year questions, custom modules, timed exam mode, bookmarks, test history and performance tracking so students can revise systematically and identify weak topics.</p>
<p>The platform is run as an independent student study aid. It is not affiliated with NMC, MCC, AIIMS, NBEMS, NTA or any coaching institute, and it is not a substitute for standard textbooks or clinical judgement.</p>
<p><button class="btn grey" onclick="go('home')">← Home</button></p></div>`}
function vContact(){$("#app").innerHTML=`<div class="card"><h1>Contact — Tonystark Qbank</h1>
<p>For account help, content correction, or copyright concerns, contact the admin on Telegram: <a href="https://t.me/grgadminbot" target="_blank" rel="noopener">Contact Admin</a>.</p>
<p>If you believe any content on this site infringes your rights, please send the page link and proof of ownership through the contact above and it will be reviewed and removed if required.</p>
<p><button class="btn grey" onclick="go('home')">← Home</button></p></div>`}
function vDisclaimer(){$("#app").innerHTML=`<div class="card"><h1>Disclaimer — Tonystark Qbank</h1>
<p>All questions, explanations and study material on Tonystark Qbank are provided for educational practice only. While we try to keep content accurate, errors can occur; always verify important facts from standard textbooks and official sources before relying on them.</p>
<p>Exam names such as NEET PG, INI-CET, FMGE and UPSC CMS are used only to describe the exams this practice material is meant for. This site is not affiliated with or endorsed by NMC, MCC, AIIMS, NBEMS, NTA, or any examination authority.</p>
<p>Nothing on this site is medical advice for any individual patient.</p>
<p><button class="btn grey" onclick="go('home')">← Home</button></p></div>`}
function weakTopics(limit){const m={};
pubQ().forEach(q=>{const p=prog(q.id);if(!p||!p.attempts)return;
const k=q.topic||"General";m[k]=m[k]||{t:0,c:0,subject:q.subject};m[k].t++;
if(p.lastResult==="correct")m[k].c++});
return Object.entries(m).filter(([,v])=>v.t>=3)
.map(([k,v])=>({k,...v,acc:Math.round(v.c/v.t*100)}))
.sort((a,b)=>a.acc-b.acc).slice(0,limit||6)}
function vDashboard(){const u=fbUser();const st=totalStats();
const recent=Object.entries(S.progress).filter(([,p])=>p&&p.attempts)
.sort((a,b)=>((b[1].lastAt)||0)-((a[1].lastAt)||0)).slice(0,8);
const quizHist=Object.values(S.quiz.results||{})
.sort((a,b)=>(b.submittedAt||0)-(a.submittedAt||0)).slice(0,6);
const weak=weakTopics(6);
const subj=SUBJECTS.map(s=>({k:s,...subjectStats(s)})).filter(x=>x.attempted>0)
.sort((a,b)=>a.accuracy-b.accuracy);
$("#app").innerHTML=`<div class="card"><div class="row" style="gap:16px">
${avatarHtml(64)}<div><h1 style="margin:0">${esc(profileName())}</h1>
<p class="mut" style="margin:4px 0">${esc(window.__cbqUser||"Not signed in — progress is saved only in this browser")}
${S.profile&&S.profile.targetExam?` · 🎯 ${esc(S.profile.targetExam)}${S.profile.prepYear?" "+esc(S.profile.prepYear):""}`:""}
<br>🔥 ${streak()} day streak · 🔖 ${Object.keys(S.bookmarks).length} bookmarks</p></div>
<div class="sp"></div>
${u?`<div class="row"><button class="btn grey sm" onclick="go('profile')">⚙️ My Profile</button>
<button class="btn grey sm" onclick="fbLogout()">Logout</button></div>`
:`<div class="row"><button class="btn sm" onclick="go('login')">Login</button>
<button class="btn teal sm" onclick="go('signup')">Create Account</button></div>`}
</div><p style="margin-top:14px">
${S.activeSession?`<button class="btn" onclick="resumeSession()">▶ Continue Practice: ${esc(S.activeSession.name)} (${sessDone(S.activeSession)}/${S.activeSession.ids.length} attempted)</button>`
:`<button class="btn" onclick="go('qbank')">▶ Continue Practice</button>`}
${QUIZ_PAUSED?"":'<button class="btn teal" onclick="go(\'live\')">🏆 Live Quiz</button>'}
<button class="btn ghost" onclick="go('custom')">🧩 Custom Module</button></p></div>
${st.total?statCards(st):emptyBank()}
<div class="grid g2" style="margin-top:16px">
<div class="card"><h2>🕘 Recently attempted</h2>
${recent.length?recent.map(([id,p])=>{const q=qById(id);
return `<p>${p.lastResult==="correct"?"✅":"❌"} <b>${esc(p.subject||(q&&q.subject)||"")}</b>
<span class="mut small">${q?esc(q.text.slice(0,90))+"…":"(subject not downloaded)"}
· ${p.lastAt?new Date(p.lastAt).toLocaleDateString():""}</span></p>`}).join("")
:'<p class="mut">No questions attempted yet.</p>'}</div>
${QUIZ_PAUSED?"":`<div class="card"><h2>🏆 Live quiz history</h2>
${quizHist.length?quizHist.map(r=>`<p><b>${esc(r.title)}</b><br>
<span class="mut small">${r.score}/${r.maxScore} marks · ${r.accuracy}% accuracy ·
${new Date(r.submittedAt).toLocaleString()}</span>
<button class="btn grey sm" onclick="viewQuizResult('${r.quizId}')">Result</button></p>`).join("")
:'<p class="mut">No live quizzes attempted yet. Daily quiz at 8 PM IST!</p>'}
<button class="btn grey sm" onclick="go('live')">Open Live Quiz</button></div>`}</div>
<div class="grid g2">
<div class="card"><h2>📚 My custom modules (${S.modules.length})</h2>
${S.modules.length?S.modules.slice(-6).reverse().map(m=>`<p><b>${esc(m.name)}</b>
<span class="mut small">${(m.ids||[]).length} questions</span>
<button class="btn grey sm" onclick="startSaved('${m.id}')">Start</button>
<button class="btn teal sm" onclick="shareModule('${m.id}')">🔗 Share</button></p>`).join("")
:'<p class="mut">No saved modules yet.</p>'}
<button class="btn grey sm" onclick="go('custom')">Create module</button></div>
<div class="card"><h2>⚠️ Weak topics</h2>
${weak.length?weak.map(w=>`<p class="row" style="justify-content:space-between">
<span>${esc(w.k)} <span class="mut small">(${esc(w.subject)})</span></span><b>${w.acc}%</b></p>
<div class="bar"><i style="width:${w.acc}%"></i></div>`).join("")
:'<p class="mut">Attempt more questions (downloaded subjects) to detect weak topics.</p>'}</div></div>
<div class="card"><h2>📊 Subject-wise performance</h2>
${subj.length?subj.map(s=>`<p class="row" style="justify-content:space-between">
<span>${ICONS[s.k]} ${esc(s.k)}</span><b>${s.accuracy}%</b>
<span class="mut small">${s.attempted}/${s.total} attempted</span></p>
<div class="bar" style="margin:5px 0 12px"><i style="width:${s.accuracy}%"></i></div>`).join("")
:'<p class="mut">No subject attempted yet.</p>'}
<button class="btn grey sm" onclick="go('performance')">Full analytics</button></div>`}
function vProfile(){const u=fbUser();
if(!u){$("#app").innerHTML=`<div class="card empty"><div class="big">👤</div>
<h2>Login to view your profile</h2>
<p><button class="btn" onclick="go('login')">Login</button>
<button class="btn teal" onclick="go('signup')">Create Account</button></p></div>`;return}
const p=S.profile||{name:u.displayName||"",email:u.email||"",mobile:"",
targetExam:"",prepYear:"",photoURL:u.photoURL||"",emailVerified:u.emailVerified};
const years=[];const cy=new Date().getFullYear();
for(let y=cy;y<=cy+5;y++)years.push(y);
$("#app").innerHTML=`<div class="authwrap" style="max-width:640px"><div class="card">
<div class="row" style="gap:16px">${avatarHtml(72)}
<div><h1 style="margin:0">${esc(p.name||profileName())}</h1>
<p class="mut" style="margin:4px 0">${esc(u.email||"")}
${u.emailVerified?'<span class="pill ok">Email verified ✓</span>'
:'<span class="pill warn">Email not verified</span>'}</p>
<p class="mut small" style="margin:0">Profile photo comes from your Google account
(photo upload needs paid storage, so it is not offered). Without Google, your initials are shown.</p></div></div>
${authErrBox("pfErr")}
<label class="f">Full Name<input id="pfName" value="${esc(p.name||"")}"></label>
<label class="f">Email Address<input value="${esc(u.email||"")}" disabled>
<span class="mut small">Email is your login ID and cannot be changed here.</span></label>
<label class="f">Mobile Number *
<input id="pfMobile" type="tel" inputmode="numeric" maxlength="13" value="${esc(p.mobile||"")}" placeholder="10-digit mobile number">
<span class="mut small">Compulsory — for account authenticity & future exam-update notifications.</span></label>
<div class="grid g2">
<label class="f">Target Examination<select id="pfExam">
<option value="">Select…</option>
${TARGET_EXAMS.map(x=>`<option ${p.targetExam===x?"selected":""}>${esc(x)}</option>`).join("")}
</select></label>
<label class="f">Preparation Year<select id="pfYear">
<option value="">Select…</option>
${years.map(y=>`<option ${String(p.prepYear)===String(y)?"selected":""}>${y}</option>`).join("")}
</select></label></div>
<p><button class="btn" onclick="saveProfile()">Save Profile</button></p>
<hr style="border:0;border-top:1px solid var(--line);margin:18px 0">
<h2>Account</h2>
${u.emailVerified?"":`<p><button class="btn grey sm" onclick="resendVerify()">Resend verification email</button></p>`}
<p><button class="btn grey sm" onclick="changePassword()">Change password</button>
<button class="btn grey sm" onclick="fbLogout()">Logout</button></p>
<p><button class="btn red sm" onclick="deleteAccount()">Delete my account</button></p>
<p class="mut small">Deleting removes your profile and cloud progress permanently.
Data saved only in this browser stays until you clear it.</p>
</div></div>`}
async function saveProfile(){const u=fbUser();if(!u)return toast("Login first.");
const name=$("#pfName").value.trim(),mobile=normalizeMobile($("#pfMobile").value);
if(!name)return showAuthErr("pfErr","Full name is required.");
if(!mobile)return showAuthErr("pfErr","Mobile number is compulsory — enter a valid 10-digit Indian mobile number.");
const extra={name,mobile,targetExam:$("#pfExam").value,prepYear:$("#pfYear").value};
try{await u.updateProfile({displayName:name})}catch(e){}
S.profile={...(S.profile||{}),...extra,uid:u.uid,email:u.email};
window.__cbqName=name;S.quiz.displayName=name;save();renderAuthNav();
const db=fsDb();let synced=false;
if(db){try{await db.collection("userProfiles").doc(u.uid)
.set({...S.profile,lastActiveAt:Date.now()},{merge:true});synced=true}
catch(e){console.warn(e)}}
toast(synced?"Profile saved ✓":"Profile saved on this device (cloud sync pending).");
vProfile()}
async function resendVerify(){const u=fbUser();if(!u)return;
try{await u.sendEmailVerification();toast("Verification email sent ✓ Check your inbox.")}
catch(e){toast(authErrText(e))}}
async function reauth(u){const providers=(u.providerData||[]).map(p=>p.providerId);
if(providers.includes("password")){
const pw=prompt("Enter your current password to confirm:");
if(!pw)throw{ code:"auth/cancelled"};
const cred=firebase.auth.EmailAuthProvider.credential(u.email,pw);
await u.reauthenticateWithCredential(cred)}
else{const provider=new firebase.auth.GoogleAuthProvider();
await u.reauthenticateWithPopup(provider)}}
async function changePassword(){const u=fbUser();if(!u)return;
const providers=(u.providerData||[]).map(p=>p.providerId);
if(!providers.includes("password")){
if(confirm("You login with Google, so there is no Tonystark Qbank password. Send a password-set email to "+u.email+" instead?"))
doForgotEmail(u.email);return}
const np=prompt("New password (min 8 characters):");
if(np===null)return;
if(np.length<8)return toast("Password must be at least 8 characters.");
try{await reauth(u);await u.updatePassword(np);toast("Password changed ✓")}
catch(e){if(e.code!=="auth/cancelled")toast(authErrText(e))}}
async function doForgotEmail(email){try{
await firebase.auth().sendPasswordResetEmail(email);
toast("Password reset link sent to "+email)}catch(e){toast(authErrText(e))}}
async function deleteAccount(){const u=fbUser();if(!u)return;
if(!confirm("Delete your Tonystark Qbank account permanently? Profile and cloud progress will be removed. This cannot be undone."))return;
if(!confirm("Are you completely sure? Your leaderboard identity and synced progress will be deleted."))return;
try{await reauth(u);const db=fsDb();
if(db){try{await db.collection("userProfiles").doc(u.uid).delete()}catch(e){}
try{await db.collection("cqbankUsers").doc(u.uid).delete()}catch(e){}}
await u.delete();S.profile=null;save();
toast("Account deleted. Take care, doctor 👋");go("home")}
catch(e){if(e.code!=="auth/cancelled")toast(authErrText(e))}}
/* ---------- Admin: registered users ---------- */
let adminUsers=null,adminUserQ="";
async function loadAdminUsers(){const db=fsDb();if(!db)return toast("Firebase not connected.");
try{const snap=await db.collection("userProfiles").get();
adminUsers=snap.docs.map(d=>({uid:d.id,...d.data()}))
.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));vAdmin()}
catch(e){toast("Could not load users ("+(e.code||e.message)+"). Firestore rules for userProfiles may not be published yet.")}}
async function toggleUserDisabled(uidVal,disable){
if(!confirm((disable?"Deactivate":"Activate")+" this account?"))return;
const db=fsDb();try{await db.collection("userProfiles").doc(uidVal)
.update({disabled:!!disable});
const x=(adminUsers||[]).find(u=>u.uid===uidVal);if(x)x.disabled=!!disable;
toast(disable?"Account deactivated":"Account activated");vAdmin()}
catch(e){toast("Failed ("+(e.code||e.message)+")")}}
function csvCell(v){return '"'+String(v==null?"":v).replace(/"/g,'""')+'"'}
function adminUsersCsv(list){const head=["Name","Email","Phone","Target Exam","Prep Year","Joined","Last Active","Email Verified","Provider","Status","UID"];
const lines=[head.join(",")];
(list||[]).forEach(u=>lines.push([u.name||"",u.email||"",u.mobile||"",u.targetExam||"",u.prepYear||"",
u.createdAt?new Date(u.createdAt).toISOString():"",u.lastActiveAt?new Date(u.lastActiveAt).toISOString():"",
u.emailVerified?"Yes":"No",u.provider||"",u.disabled?"Deactivated":"Active",u.uid||""].map(csvCell).join(",")));
return lines.join("\n")}
function exportAdminUsersCsv(){if(!adminUsers||!adminUsers.length)return toast("Load registered users first.");
const blob=new Blob(["\ufeff"+adminUsersCsv(adminUsers)],{type:"text/csv;charset=utf-8"});
const a=document.createElement("a");a.href=URL.createObjectURL(blob);
a.download="tonystark-qbank-users-"+new Date().toISOString().slice(0,10)+".csv";
document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
toast("CSV exported ✓ "+adminUsers.length+" users")}
async function copyAdminContacts(){if(!adminUsers||!adminUsers.length)return toast("Load registered users first.");
const text=adminUsers.map(u=>[u.name||"",u.email||"",u.mobile||""].join("\t")).join("\n");
try{await navigator.clipboard.writeText(text);toast("Copied ✓ name, email & phone of "+adminUsers.length+" users")}
catch(e){const t=document.createElement("textarea");t.value=text;document.body.appendChild(t);
t.select();try{document.execCommand("copy");toast("Copied ✓")}catch(e2){toast("Copy failed — use CSV export")}t.remove()}}
function usersAdminHtml(){const list=adminUsers;
let statsHtml="";
if(list){const now=Date.now();
const active7=list.filter(u=>(u.lastActiveAt||0)>now-7*864e5).length;
const active30=list.filter(u=>(u.lastActiveAt||0)>now-30*864e5).length;
const verified=list.filter(u=>u.emailVerified).length;
const withPhone=list.filter(u=>normalizeMobile(u.mobile)).length;
const byDay={};list.forEach(u=>{if(u.createdAt){
const k=new Date(u.createdAt).toISOString().slice(0,10);byDay[k]=(byDay[k]||0)+1}});
const days=Object.entries(byDay).sort().slice(-14);
statsHtml=`<div class="grid g4">
${[["Total registered",list.length],["With mobile number",withPhone],
["Active (7 days)",active7],["Email verified",verified]]
.map(x=>`<div class="card" style="margin:0"><div class="mut small">${x[0]}</div>
<div class="stat">${x[1]}</div></div>`).join("")}</div>
<p class="mut small">Registrations by day (last 14 days with signups):
${days.map(([d,n])=>esc(d)+": "+n).join(" · ")||"—"}</p>`}
const q=adminUserQ.toLowerCase();
const rows=list?list.filter(u=>!q||(u.name||"").toLowerCase().includes(q)
||(u.email||"").toLowerCase().includes(q)||(u.mobile||"").includes(q)
||(u.targetExam||"").toLowerCase().includes(q)).slice(0,200):[];
return `<div class="card"><h2>👥 Registered Users</h2>
<p class="mut small">Full registration details for authenticity & future update notifications.
Passwords are never visible — Firebase stores only secure hashes.
Deactivation blocks the student at next login (app-level check).</p>
<p><button class="btn teal sm" onclick="loadAdminUsers()">${list?"↻ Refresh users":"Load registered users"}</button>
${list&&list.length?`<button class="btn sm" onclick="exportAdminUsersCsv()">⬇ Export CSV (all users)</button>
<button class="btn grey sm" onclick="copyAdminContacts()">📋 Copy name/email/phone</button>`:""}</p>
${statsHtml}
${list?`<p><input id="adminUserSearch" placeholder="Search by name, email, phone or target exam…" value="${esc(adminUserQ)}"
oninput="adminUserQ=this.value;keepFocus('adminUserSearch',vAdmin)" style="width:100%;max-width:420px"></p>
${rows.length?`<div class="admin-users-wrap"><table class="admin-users-table">
<tr><th>Name</th><th>Email</th><th>Phone</th><th>Target exam</th><th>Joined</th><th>Last active</th><th>Verified</th><th>Status</th><th></th></tr>
${rows.map(u=>`<tr><td class="au-name" data-label="Name"><b>${esc(u.name||"—")}</b></td>
<td data-label="Email">${esc(u.email||"—")}</td>
<td data-label="Phone">${u.mobile?esc(u.mobile):'<span class="pill warn">Missing</span>'}</td>
<td data-label="Target exam">${esc(u.targetExam||"—")}${u.prepYear?" "+esc(u.prepYear):""}</td>
<td data-label="Joined">${u.createdAt?new Date(u.createdAt).toLocaleDateString("en-IN"):"—"}</td>
<td data-label="Last active">${u.lastActiveAt?new Date(u.lastActiveAt).toLocaleDateString("en-IN"):"—"}</td>
<td data-label="Verified">${u.emailVerified?'<span class="pill ok">Yes</span>':'<span class="pill warn">No</span>'}</td>
<td data-label="Status">${u.disabled?'<span class="pill err">Deactivated</span>':'<span class="pill ok">Active</span>'}</td>
<td class="au-action"><button class="btn ${u.disabled?"teal":"red"} sm"
onclick="toggleUserDisabled('${u.uid}',${!u.disabled})">${u.disabled?"Activate":"Deactivate"}</button></td></tr>`).join("")}
</table></div>${list.length>200?'<p class="mut small">Showing first 200 — search to narrow. CSV exports all users.</p>':""}`
:'<p class="mut">No users match.</p>'}`:""}</div>`}

/* ---------- Live Quiz (CqBANK) ----------
   Pre-generated packs hosted as JSON (data/quizzes/, see tools/generate_quizzes.py).
   Daily 20Q 22:00 IST · Subject 20Q 18:00 IST rotating · Weekly 100Q Sun 20:00 IST.
   Scoring is client-side (free Spark plan has no Cloud Functions): answers are
   never shown in the UI before the quiz ends, but a technical user could inspect
   the pack file — see README. Leaderboard/results live in Firestore quizResults. */
const QUIZ_INDEX_URL="https://mbbsnotes.github.io/cqbank/data/quizzes/index.json";
let QUIZ_INDEX=null,quizIndexErr="",quizCfg={autoEnabled:true,cancelled:[],overrides:{}};
let lobbyMeta=null,LQ=null,lbUnsub=null,lbRows={},cdInt=null,quizTab="all";
S.quiz=S.quiz||{};S.quiz.results=S.quiz.results||{};S.quiz.active=S.quiz.active||null;
if(S.quiz.notify===undefined)S.quiz.notify=true;
S.quiz.displayName=S.quiz.displayName||"";
const fsDb=()=>{try{return window.firebase&&firebase.apps&&firebase.apps.length?firebase.firestore():null}catch(e){return null}};
const fbUser=()=>{try{return window.firebase&&firebase.apps&&firebase.apps.length?firebase.auth().currentUser:null}catch(e){return null}};
const myName=()=>S.quiz.displayName||(S.profile&&S.profile.name)||window.__cbqName||(window.__cbqUser?window.__cbqUser.split("@")[0]:"Student");
function fmtIST(iso){try{return new Date(iso).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",
weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit",hour12:true})+" IST"}catch(e){return iso}}
function cdText(ms){if(ms<=0)return"now";const s=Math.floor(ms/1000),d=Math.floor(s/86400),
h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),ss=s%60;
return d?d+"d "+h+"h":h?h+"h "+m+"m":m?m+"m "+ss+"s":ss+"s"}
function applyQuizCfg(list){return list.map(m=>{const o=(quizCfg.overrides||{})[m.quizId]||{};
const x={...m,...o};if(o.durationMin)x.endAt=new Date(Date.parse(x.startAt)+o.durationMin*60000).toISOString();
x.cancelled=(quizCfg.cancelled||[]).includes(m.quizId);return x})}
function quizState(m){if(m.cancelled)return"cancelled";const now=Date.now();
if(now<Date.parse(m.startAt))return"upcoming";
if(now<Date.parse(m.endAt))return"live";return"ended"}
function allQuizzes(){return QUIZ_INDEX?applyQuizCfg(QUIZ_INDEX.quizzes):[]}
async function loadQuizIndex(){if(QUIZ_PAUSED)return null;if(QUIZ_INDEX)return QUIZ_INDEX;
try{const r=await fetch(QUIZ_INDEX_URL,{cache:"no-cache"});if(!r.ok)throw new Error("HTTP "+r.status);
QUIZ_INDEX=await r.json();quizIndexErr=""}catch(e){quizIndexErr="Live Quiz schedule could not load. Check connection and retry."}
loadQuizConfig();return QUIZ_INDEX}
async function loadQuizConfig(){const db=fsDb();if(!db)return;
try{const d=await db.collection("quizConfig").doc("main").get();
if(d.exists){quizCfg={autoEnabled:true,cancelled:[],overrides:{},...d.data()};if(QUIZ_PAUSED)quizCfg.autoEnabled=false;
if(view==="live"||view==="home")render()}}catch(e){/* rules may not be published yet; defaults apply */}}
async function saveQuizConfig(){const db=fsDb();if(!db)return toast("Firebase not connected.");
try{await db.collection("quizConfig").doc("main").set(quizCfg);toast("Quiz settings saved ✓")}
catch(e){toast("Could not save — Firestore rules for quizConfig may not be published yet.")}}
function nextQuiz(){if(QUIZ_PAUSED)return null;const now=Date.now();
return allQuizzes().filter(m=>!m.cancelled&&Date.parse(m.endAt)>now)
.sort((a,b)=>Date.parse(a.startAt)-Date.parse(b.startAt))[0]||null}
function quizBannerHtml(){const m=nextQuiz();if(!m)return"";
const st=quizState(m);
return `<div class="card livebanner topquiz"><div class="row" style="justify-content:space-between">
<span><span class="pill">${st==="live"?"🔴 LIVE NOW":"🏆 DAILY LIVE QUIZ · 10 PM"}</span>
<h2 style="margin:8px 0 2px">${esc(m.title)} — ${esc(m.subject)}</h2>
<p class="mut" style="margin:2px 0">${m.count} Questions · ${m.durationMin} Minutes · +${m.posMarks} / −${m.negMarks} · Daily Medical Quiz roz raat 10:00 PM<br>
${st==="live"?"Ends in <b data-cd=\""+m.endAt+"\">"+cdText(Date.parse(m.endAt)-Date.now())+"</b>"
:"Starts "+fmtIST(m.startAt)+" · in <b data-cd=\""+m.startAt+"\">"+cdText(Date.parse(m.startAt)-Date.now())+"</b>"}</p></span>
<button class="btn" onclick="openLobby('${m.quizId}')">${st==="live"?"🔴 Join Live Quiz":"🏆 View Lobby"}</button></div></div>`}
function startCountdowns(){clearInterval(cdInt);
cdInt=setInterval(()=>{let crossed=false;
document.querySelectorAll("[data-cd]").forEach(el=>{const t=Date.parse(el.dataset.cd)-Date.now();
el.textContent=cdText(t);if(t<=0&&t>-2000)crossed=true});
if(crossed&&(view==="live"||view==="lobby"||view==="home"))render()},1000)}
function quizCard(m){const st=quizState(m),mine=S.quiz.results[m.quizId];
const badge=m.cancelled?'<span class="pill err">Cancelled</span>'
:st==="live"?'<span class="pill err">🔴 LIVE</span>'
:st==="upcoming"?'<span class="pill ok">Upcoming</span>':'<span class="pill">Ended</span>';
return `<div class="card" style="margin:0"><div class="row" style="justify-content:space-between">
<b>${m.type==="weekly"?"🏆":m.type==="daily"?"📅":"📘"} ${esc(m.title)}</b>${badge}</div>
<p class="mut small">${esc(m.subject)} · ${m.count}Q · ${m.durationMin} min · ${m.totalMarks||m.count*m.posMarks} marks · +${m.posMarks}/−${m.negMarks}<br>
${fmtIST(m.startAt)}${st==="upcoming"?` · starts in <b data-cd="${m.startAt}">${cdText(Date.parse(m.startAt)-Date.now())}</b>`:""}
${st==="live"?` · ends in <b data-cd="${m.endAt}">${cdText(Date.parse(m.endAt)-Date.now())}</b>`:""}
${mine?`<br>✅ Your score: <b>${mine.score}/${mine.maxScore}</b> · ${mine.accuracy}% accuracy`:""}</p>
<div class="row"><button class="btn sm" onclick="openLobby('${m.quizId}')">${st==="live"?"Join":"Lobby"}</button>
<button class="btn grey sm" onclick="showLeaderboard('${m.quizId}')">Leaderboard</button>
${mine?`<button class="btn grey sm" onclick="viewQuizResult('${m.quizId}')">My Result</button>`:""}
${st==="ended"&&!mine?`<button class="btn grey sm" onclick="reviewEndedQuiz('${m.quizId}')">Review Qs</button>`:""}
</div></div>`}
function quizNotifs(){if(QUIZ_PAUSED||!S.quiz.notify)return[];const out=[],now=Date.now();
allQuizzes().forEach(m=>{if(m.cancelled)return;const st=quizState(m),t=Date.parse(m.startAt)-now;
if(st==="live")out.push("🔴 "+m.title+" ("+m.subject+") is LIVE now — ends in "+cdText(Date.parse(m.endAt)-now));
else if(t>0&&t<=15*60000)out.push("⏰ "+m.title+" starts in "+cdText(t));
else if(t>0&&t<=3600000)out.push("📣 "+m.title+" starts in "+cdText(t)+" ("+fmtIST(m.startAt)+")");
else if(m.type==="weekly"&&t>0&&t<=48*3600000)out.push("🏆 Weekly Mega Quiz "+fmtIST(m.startAt)+" — 100Q, all sections")});
Object.values(S.quiz.results).forEach(r=>{if(r&&r.quizId)out.push("🏁 Result available: "+r.title+" — "+r.score+"/"+r.maxScore+" marks")});
return[...new Set(out)].slice(0,6)}
async function vLive(){if(QUIZ_PAUSED){$("#app").innerHTML=`<h1>🏆 Live Quiz</h1><div class="card empty"><div class="big">⏸️</div><p class="mut">Live Quiz abhi paused hai. Jald hi dobara start hoga.</p></div>`;return}$("#app").innerHTML=`<h1>🏆 Live Quiz</h1><div class="card empty"><div class="big">⏳</div><p class="mut">Loading schedule…</p></div>`;
await loadQuizIndex();if(view!=="live")return;
if(!QUIZ_INDEX){$("#app").innerHTML=`<h1>🏆 Live Quiz</h1><div class="card empty"><div class="big">📥</div>
<p class="mut">${esc(quizIndexErr)}</p><button class="btn teal" onclick="QUIZ_INDEX=null;vLive()">Retry</button></div>`;return}
const all=allQuizzes(),now=Date.now();
const live=all.filter(m=>quizState(m)==="live");
const upcoming=all.filter(m=>quizState(m)==="upcoming").sort((a,b)=>Date.parse(a.startAt)-Date.parse(b.startAt));
const past=all.filter(m=>quizState(m)==="ended").sort((a,b)=>Date.parse(b.startAt)-Date.parse(a.startAt));
const myRes=Object.values(S.quiz.results).sort((a,b)=>(b.submittedAt||0)-(a.submittedAt||0));
const notifs=quizNotifs();
const sec=(title,list,empty)=>`<div class="card"><h2>${title}</h2>${list.length?
`<div class="grid g2">${list.map(quizCard).join("")}</div>`:`<p class="mut">${empty}</p>`}</div>`;
$("#app").innerHTML=`<h1>🏆 Live Quiz</h1>
<p class="mut">Subject Quiz daily 6:00 PM IST · Daily Medical Quiz 10:00 PM IST · Weekly Mega Quiz Sunday 8:00 PM IST.
Guest bhi bina login attempt kar sakte hain — result is device par save hoga. Leaderboard sync ke liye login best hai. One scored attempt per quiz.</p>
${fbUser()?"":`<p>${googleBtn("Continue with Google")} <button class="btn grey" onclick="go('settings')">Email Login / Register</button></p>`}
${quizCfg.autoEnabled===false?'<div class="card"><span class="pill warn">Automatic quizzes are paused by admin</span></div>':""}
${notifs.length?`<div class="card"><h2>🔔 Notifications</h2>${notifs.map(n=>`<p>${esc(n)}</p>`).join("")}
<p class="mut small">In-app notifications only (no push). Toggle in Settings.</p></div>`:""}
<div class="row" style="margin-bottom:14px">${[["all","All"],["daily","Daily"],["weekly","Weekly"],["subject","Subject"],["mine","My Results"]]
.map(t=>`<span class="chip ${quizTab===t[0]?"on":""}" onclick="quizTab='${t[0]}';vLive()">${t[1]}</span>`).join("")}
<span class="chip" onclick="joinPrivatePrompt()">🔑 Join private quiz (code)</span></div>
${quizTab==="mine"?`<div class="card"><h2>📋 My Quiz Results</h2>${myRes.length?myRes.map(r=>
`<p class="row" style="justify-content:space-between"><span><b>${esc(r.title)}</b> <span class="mut small">${esc(r.subject||"")} · ${new Date(r.submittedAt).toLocaleString("en-IN")}</span></span>
<span><b>${r.score}/${r.maxScore}</b> · ${r.accuracy}% <button class="btn grey sm" onclick="viewQuizResult('${r.quizId}')">Result</button>
<button class="btn grey sm" onclick="showLeaderboard('${r.quizId}')">Leaderboard</button></span></p>`).join("")
:'<p class="mut">No live quiz attempted yet.</p>'}</div>`
:`
${sec("🔴 Live Now",live.filter(m=>quizTab==="all"||m.type===quizTab),"No quiz is live right now.")}
${sec("⏳ Upcoming Quizzes",upcoming.filter(m=>quizTab==="all"||m.type===quizTab).slice(0,12),"No upcoming quizzes scheduled.")}
${quizTab==="all"?sec("📅 Daily Medical Quiz",upcoming.filter(m=>m.type==="daily").slice(0,3),""):''}
${quizTab==="all"?sec("🏆 Weekly Mega Quiz",upcoming.filter(m=>m.type==="weekly").slice(0,2),""):''}
${sec("🕘 Previous Quizzes",past.filter(m=>quizTab==="all"||m.type===quizTab).slice(0,10),"No completed quizzes yet.")}
<div class="card"><h2>🥇 Global Leaderboard</h2><p class="mut small">Pick a quiz to see rankings. Your rank is highlighted.</p>
<div class="row"><select id="lbSel">${[...live,...past.slice(0,10),...upcoming.slice(0,5)]
.map(m=>`<option value="${m.quizId}">${esc(m.title)} · ${esc(m.subject)} · ${fmtIST(m.startAt)}</option>`).join("")}</select>
<button class="btn sm" onclick="showLeaderboard($('#lbSel').value)">Show</button></div>
<div id="lbBox" style="margin-top:12px"></div></div>
<div class="card"><h2>🎖️ My Ranking</h2><div id="myRank">${myRes.length?
myRes.slice(0,5).map(r=>`<p>${esc(r.title)}: <b>${r.score}/${r.maxScore}</b> — <button class="btn grey sm" onclick="showLeaderboard('${r.quizId}')">Check rank</button></p>`).join("")
:'<p class="mut">Attempt a live quiz to get ranked.</p>'}</div></div>`}`;
startCountdowns()}
function openLobby(quizId){const m=allQuizzes().find(x=>x.quizId===quizId);
if(m){lobbyMeta=m;view="lobby";render()}else toast("Quiz not found.")}
async function participantCount(quizId){const db=fsDb();if(!db)return null;
try{const [a,b]=await Promise.all([db.collection("quizRegistrations").where("quizId","==",quizId).get(),
db.collection("quizResults").where("quizId","==",quizId).get()]);
const uids=new Set();a.forEach(d=>uids.add(d.data().uid));b.forEach(d=>uids.add(d.data().uid));
return uids.size}catch(e){return null}}
function vLobby(){const m=lobbyMeta;if(!m)return go("live");
const st=quizState(m),mine=S.quiz.results[m.quizId],u=fbUser();
$("#app").innerHTML=`<button class="btn grey sm" onclick="go('live')">← Live Quiz</button>
<div class="card livebanner" style="margin-top:12px">
<span class="pill ${st==="live"?"err":"ok"}">${st==="live"?"🔴 LIVE":st==="upcoming"?"⏳ UPCOMING":st==="cancelled"?"Cancelled":"Ended"}</span>
<h1>${esc(m.title)}</h1><p class="mut">${esc(m.description||"")}</p>
<table>
<tr><td>Subject</td><td><b>${esc(m.subject)}</b></td></tr>
<tr><td>Questions</td><td><b>${m.count}</b></td></tr>
<tr><td>Duration</td><td><b>${m.durationMin} minutes</b></td></tr>
<tr><td>Total marks</td><td><b>${m.totalMarks||m.count*m.posMarks}</b> (+${m.posMarks} correct / −${m.negMarks} incorrect / 0 unattempted)</td></tr>
<tr><td>Starts</td><td><b>${fmtIST(m.startAt)}</b></td></tr>
<tr><td>Ends</td><td><b>${fmtIST(m.endAt)}</b> (same deadline for everyone; late joiners get remaining time only)</td></tr>
<tr><td>Participants</td><td><b id="pcount">…</b></td></tr></table>
${st==="upcoming"?`<p class="stat" style="text-align:center">Starts in <span data-cd="${m.startAt}">${cdText(Date.parse(m.startAt)-Date.now())}</span></p>`:""}
${st==="live"?`<p class="stat" style="text-align:center">Ends in <span data-cd="${m.endAt}">${cdText(Date.parse(m.endAt)-Date.now())}</span></p>`:""}
<div class="row" style="justify-content:center;margin-top:10px">
${mine?`<button class="btn" onclick="viewQuizResult('${m.quizId}')">✅ View My Result (${mine.score}/${mine.maxScore})</button>`
:st==="live"?(u?`<button class="btn teal" onclick="joinQuiz()">▶ Join Quiz</button>`
:`<button class="btn teal" onclick="joinQuiz()">▶ Join as Guest (No Login)</button>
${googleBtn("Continue with Google")} <button class="btn grey" onclick="go('settings')">Email Login</button>`)
:st==="upcoming"?`<button class="btn" disabled>Join opens at start time</button>`
:st==="ended"?`<button class="btn grey" onclick="reviewEndedQuiz('${m.quizId}')">Review Questions &amp; Explanations</button>`:""}
<button class="btn grey" onclick="showLeaderboard('${m.quizId}')">🥇 Leaderboard</button></div>
<p class="mut small" style="text-align:center">One scored attempt per student. Answers &amp; explanations unlock after the quiz ends.</p>
<div id="lbBox"></div></div>`;
participantCount(m.quizId).then(n=>{const el=$("#pcount");
if(el)el.textContent=n===null?"— (login/rules pending)":n});
startCountdowns()}
async function fetchPack(m){if(m.refs){ /* private quiz: resolve refs via subject download */
const subs=[...new Set(m.refs.map(r=>r.subject))];
if(!await ensureSubjects(subs,"Downloading quiz subjects"))throw new Error("Subject download failed");
const qs=m.refs.map(r=>qById(r.id)).filter(Boolean);
if(qs.length<m.refs.length)toast((m.refs.length-qs.length)+" question(s) could not be loaded.");
return{...m,questions:qs}}
const r=await fetch(m.packUrl);if(!r.ok)throw new Error("Pack HTTP "+r.status);
return r.json()}
async function joinQuiz(){const m=lobbyMeta,u=fbUser();
if(!m)return;if(!u){const gn=prompt("Your name for the result (optional) — blank bhi chalega:",S.quiz.displayName||"");
if(gn===null)return;S.quiz.displayName=gn.trim().slice(0,40);save()}
if(quizState(m)!=="live")return toast("Quiz is not live.");
if(quizCfg.autoEnabled===false&&!m.privateCode)return toast("Automatic quizzes are paused by admin.");
if(S.quiz.results[m.quizId])return viewQuizResult(m.quizId);
const db=fsDb();
try{if(db&&u){const done=await db.collection("quizResults").doc(m.quizId+"_"+u.uid).get();
if(done.exists){toast("You already submitted this quiz — one scored attempt only.");
return showLeaderboard(m.quizId)}
if(m.limit){const n=await participantCount(m.quizId);
const reg=await db.collection("quizRegistrations").doc(m.quizId+"_"+u.uid).get();
if(!reg.exists&&n!==null&&n>=m.limit)return toast("Participant limit reached ("+m.limit+").")}
await db.collection("quizRegistrations").doc(m.quizId+"_"+u.uid)
.set({quizId:m.quizId,uid:u.uid,displayName:myName(),joinedAt:Date.now()},{merge:true})}}
catch(e){console.warn(e)}
let pack;try{loadOverlay("Loading quiz","Fetching questions…",40);pack=await fetchPack(m);hideLoadOverlay()}
catch(e){hideLoadOverlay();return toast("Could not load quiz: "+e.message)}
const saved=S.quiz.active&&S.quiz.active.quizId===m.quizId?S.quiz.active:null;
LQ={meta:m,questions:pack.questions,idx:saved?Math.min(saved.idx||0,pack.questions.length-1):0,
answers:saved?saved.answers||{}:{},marked:saved?saved.marked||{}:{},visited:{},
joinedAt:saved?saved.joinedAt||Date.now():Date.now()};
LQ.visited[LQ.questions[LQ.idx].id]=true;
persistQuizActive();view="quizAttempt";render()}
function persistQuizActive(){if(!LQ)return;
S.quiz.active={quizId:LQ.meta.quizId,answers:LQ.answers,marked:LQ.marked,idx:LQ.idx,joinedAt:LQ.joinedAt};save()}
let quizTimerInt=null;
function vQuizAttempt(){if(!LQ)return go("live");const m=LQ.meta;
if(Date.now()>=Date.parse(m.endAt))return finishQuiz(true);
const q=LQ.questions[LQ.idx],chosen=LQ.answers[q.id];
const attempted=Object.keys(LQ.answers).length;
$("#app").innerHTML=`<div class="quizbar"><b>🔴 ${esc(m.title)}</b>
<span class="pill">${esc(m.subject)}</span><span class="sp"></span>
<span>Attempted <b>${attempted}</b> · Remaining <b>${LQ.questions.length-attempted}</b></span>
<b id="qtimer">⏱ --:--</b></div>
<div class="att"><div class="card">
<div class="row" style="justify-content:space-between"><span><b>Q${LQ.idx+1} / ${LQ.questions.length}</b>
<span class="pill">${esc(q.subject)}</span>${q.topic?`<span class="pill">${esc(q.topic)}</span>`:""}</span>
<button class="btn grey sm" onclick="lqMark()">${LQ.marked[q.id]?"🟣 Marked":"Mark for review"}</button></div>
<p style="font-size:17px;line-height:1.6;white-space:pre-wrap">${esc(q.text)}</p>
${(q.images||[]).map(src=>`<p><img class="qimg" src="${esc(src)}" alt="Question image" loading="lazy" onclick="zoomImg(this.src)"></p>`).join("")}
<div>${q.options.map((o,i)=>`<button class="opt ${chosen===i?"sel":""}" onclick="lqChoose(${i})"><b>${"ABCDE"[i]}.</b> ${esc(o)}</button>`).join("")}</div>
<div class="row" style="margin-top:10px">
<button class="btn grey" ${LQ.idx===0?"disabled":""} onclick="lqNav(-1)">← Previous</button>
<button class="btn grey" onclick="lqClear()">Clear response</button>
<button class="btn grey" ${LQ.idx>=LQ.questions.length-1?"disabled":""} onclick="lqNav(1)">Next →</button>
<span class="sp"></span>
<button class="btn red" onclick="lqSubmit()">Submit Quiz</button></div>
<p class="mut small">Answers auto-save on this device. Correct answers unlock after ${fmtIST(m.endAt)}.</p></div>
<details class="card" open><summary>Question palette (${attempted}/${LQ.questions.length} attempted)</summary>
<div class="pal" style="margin-top:10px">${LQ.questions.map((x,i)=>{let cls="";
if(LQ.marked[x.id])cls="rev";else if(LQ.answers[x.id]!==undefined)cls="ok";
else if(LQ.visited[x.id])cls="vis";if(i===LQ.idx)cls+=" cur";
return `<button class="${cls}" onclick="lqJump(${i})">${i+1}</button>`}).join("")}</div>
<p class="mut small">⬜ Not visited · 🟦 Visited · 🟩 Answered · 🟪 Marked for review</p></details></div>`;
clearInterval(quizTimerInt);
const tick=()=>{const el=$("#qtimer");if(!el||!LQ)return clearInterval(quizTimerInt);
const left=Date.parse(m.endAt)-Date.now();
if(left<=0){clearInterval(quizTimerInt);toast("Time up — auto-submitting.");finishQuiz(true);return}
el.textContent="⏱ "+Math.floor(left/60000)+":"+String(Math.floor(left/1000)%60).padStart(2,"0")};
tick();quizTimerInt=setInterval(tick,500)}
function lqChoose(i){LQ.answers[LQ.questions[LQ.idx].id]=i;persistQuizActive();vQuizAttempt()}
function lqClear(){delete LQ.answers[LQ.questions[LQ.idx].id];persistQuizActive();vQuizAttempt()}
function lqMark(){const id=LQ.questions[LQ.idx].id;LQ.marked[id]=!LQ.marked[id];persistQuizActive();vQuizAttempt()}
function lqNav(d){LQ.idx=Math.min(LQ.questions.length-1,Math.max(0,LQ.idx+d));
LQ.visited[LQ.questions[LQ.idx].id]=true;persistQuizActive();vQuizAttempt()}
function lqJump(i){LQ.idx=i;LQ.visited[LQ.questions[i].id]=true;persistQuizActive();vQuizAttempt()}
function lqSubmit(){const a=Object.keys(LQ.answers).length,t=LQ.questions.length;
if(confirm(`Submit quiz? Attempted ${a}/${t}. One scored attempt only — this cannot be changed.`))finishQuiz(false)}
function computeQuizScore(questions,answers,pos,neg){let cor=0,inc=0;
questions.forEach(q=>{if(answers[q.id]===undefined)return;
answers[q.id]===q.answer?cor++:inc++});
return{correct:cor,incorrect:inc,unattempted:questions.length-cor-inc,
score:cor*pos-inc*neg,maxScore:questions.length*pos,
accuracy:questions.length?Math.round(cor/questions.length*100):0}}
async function finishQuiz(auto){if(!LQ)return;clearInterval(quizTimerInt);
const m=LQ.meta,qs=LQ.questions;
const sc=computeQuizScore(qs,LQ.answers,m.posMarks,m.negMarks);
const bySubj={},byTopic={};
qs.forEach(q=>{[["subject",bySubj],["topic",byTopic]].forEach(([k,map])=>{
const key=q[k]||"General";map[key]=map[key]||{t:0,c:0};map[key].t++;
if(LQ.answers[q.id]===q.answer)map[key].c++})});
const result={quizId:m.quizId,title:m.title,subject:m.subject,type:m.type,
...sc,total:qs.length,posMarks:m.posMarks,negMarks:m.negMarks,
timeTakenSec:Math.max(0,Math.round((Math.min(Date.now(),Date.parse(m.endAt))-LQ.joinedAt)/1000)),
submittedAt:Date.now(),autoSubmitted:!!auto,answers:{...LQ.answers},
ids:qs.map(q=>q.id),qSubjects:Object.fromEntries(qs.map(q=>[q.id,q.subject])),
subjectBreakdown:bySubj,topicBreakdown:byTopic,synced:false,guest:!fbUser(),displayName:myName()};
S.quiz.results[m.quizId]=result;S.quiz.active=null;
/* integrate with QBank: questions into bank, progress/incorrect/daily recorded once */
if(fbUser()){const fresh=qs.filter(q=>!qById(q.id)).map(q=>({...q,published:true}));
if(fresh.length){Q.push(...fresh);persistQuestions(fresh)}
qs.forEach(q=>{if(LQ.answers[q.id]!==undefined)recordAnswer(q,LQ.answers[q.id]===q.answer)})}
save();const doneMeta=m;LQ=null;
await syncQuizResult(result);
lobbyMeta=doneMeta;viewQuizResult(m.quizId);
toast(auto?"⏰ Auto-submitted. Result ready!":"✅ Submitted. Result ready!")}
async function syncQuizResult(r){const db=fsDb(),u=fbUser();if(!db||!u)return false;
try{await db.collection("quizResults").doc(r.quizId+"_"+u.uid).set({
uid:u.uid,displayName:myName(),quizId:r.quizId,title:r.title,subject:r.subject,
score:r.score,maxScore:r.maxScore,correct:r.correct,incorrect:r.incorrect,
unattempted:r.unattempted,accuracy:r.accuracy,timeTakenSec:r.timeTakenSec,
submittedAt:r.submittedAt,subjectBreakdown:r.subjectBreakdown});
r.synced=true;save();return true}catch(e){console.warn(e);
try{const d=await db.collection("quizResults").doc(r.quizId+"_"+u.uid).get();
if(d.exists){r.synced=true;save();return true}}catch(_){}
return false}}
function viewQuizResult(quizId){const r=S.quiz.results[quizId];
if(!r)return toast("No result for this quiz yet.");
const m=allQuizzes().find(x=>x.quizId===quizId)||lobbyMeta||{quizId,title:r.title,subject:r.subject,endAt:new Date(0).toISOString()};
lobbyMeta=m;view="quizResult";render()}
function vQuizResult(){const m=lobbyMeta;const r=m&&S.quiz.results[m.quizId];
if(!r)return go("live");
const ended=Date.now()>=Date.parse(m.endAt);
const subj=Object.entries(r.subjectBreakdown||{}).map(([k,v])=>({k,...v,acc:v.t?Math.round(v.c/v.t*100):0}));
const topic=Object.entries(r.topicBreakdown||{}).map(([k,v])=>({k,...v,acc:v.t?Math.round(v.c/v.t*100):0}))
.sort((a,b)=>a.acc-b.acc);
$("#app").innerHTML=`<button class="btn grey sm" onclick="go('live')">← Live Quiz</button>
<h1 style="margin-top:10px">🏁 ${esc(r.title)} — Result</h1>
<div class="card"><div class="row" style="gap:26px">${donut(r.correct,r.incorrect,r.unattempted)}
<div><p class="stat">${r.score} / ${r.maxScore} marks</p>
<p>✅ Correct <b>${r.correct}</b> · ❌ Incorrect <b>${r.incorrect}</b> · ⬜ Unattempted <b>${r.unattempted}</b><br>
🎯 Accuracy <b>${r.accuracy}%</b> · ⏱ Time <b>${Math.floor(r.timeTakenSec/60)}m ${r.timeTakenSec%60}s</b>
${r.autoSubmitted?" · auto-submitted":""}<br>
<span id="myRankLine" class="mut">Rank: loading leaderboard…</span><br>
${r.synced?'<span class="pill ok">Leaderboard synced ✓</span>'
:r.guest&&!fbUser()?'<span class="pill warn">Guest result — saved on this device</span>'
:'<span class="pill warn">Not synced to leaderboard yet</span> <button class="btn grey sm" onclick="syncQuizResult(S.quiz.results[\''+r.quizId+'\']).then(ok=>{toast(ok?\'Synced ✓\':\'Sync failed — rules may not be published yet\');vQuizResult()})">Retry sync</button>'}</p></div></div>
<div class="row">
${ended?`<button class="btn" onclick="quizReview('${r.quizId}','all')">Review Questions</button>
<button class="btn grey" onclick="quizReview('${r.quizId}','incorrect')">Review Incorrect</button>
${fbUser()?`<button class="btn grey" onclick="bookmarkQuizIncorrect('${r.quizId}')">🔖 Bookmark Incorrect</button>
<button class="btn teal" onclick="moduleFromQuizIncorrect('${r.quizId}')">🧩 Custom Module from Incorrect</button>`:""}`
:`<span class="pill warn">Explanations unlock after quiz ends (${fmtIST(m.endAt)})</span>`}
<button class="btn grey" onclick="showLeaderboard('${r.quizId}')">🥇 Leaderboard</button>
<button class="btn ghost" onclick="downloadQuizResult('${r.quizId}')">⬇️ Download Result</button></div>
<div id="lbBox" style="margin-top:12px"></div></div>
<div class="grid g2"><div class="card"><h2>Subject-wise performance</h2>
${subj.map(s=>`<p class="row" style="justify-content:space-between"><span>${esc(s.k)}</span><b>${s.c}/${s.t} · ${s.acc}%</b></p>
<div class="bar"><i style="width:${s.acc}%"></i></div>`).join("")||'<p class="mut">—</p>'}</div>
<div class="card"><h2>Topic-wise · weak topics</h2>
<p>📌 <b>Weak:</b> ${topic.filter(t=>t.acc<50).map(t=>esc(t.k)).join(", ")||"None 🎉"}</p>
${topic.map(t=>`<p class="row" style="justify-content:space-between"><span>${esc(t.k)}</span><span>${t.c}/${t.t} · ${t.acc}%</span></p>`).join("")}</div></div>
<div id="reviewBox"></div>`;
showLeaderboard(r.quizId,true)}
async function ensureQuizQuestions(quizId){const r=S.quiz.results[quizId];
const m=allQuizzes().find(x=>x.quizId===quizId)||lobbyMeta;
if(r&&r.ids.every(id=>qById(id)))return r.ids.map(qById);
if(!m)return[];
const pack=await fetchPack(m);
const fresh=pack.questions.filter(q=>!qById(q.id)).map(q=>({...q,published:true}));
if(fresh.length){Q.push(...fresh);persistQuestions(fresh)}
return pack.questions}
async function quizReview(quizId,kind){const r=S.quiz.results[quizId];if(!r)return;
let qs;try{qs=await ensureQuizQuestions(quizId)}catch(e){return toast("Could not load questions: "+e.message)}
const list=qs.filter(q=>kind==="all"||(kind==="incorrect"&&r.answers[q.id]!==undefined&&r.answers[q.id]!==q.answer));
$("#reviewBox").innerHTML=`<div class="card"><h2>Review (${list.length})</h2>`+(list.length?list.map(q=>
`<details><summary><span class="pill">${esc(q.subject)}</span> ${esc(q.text.slice(0,130))}…</summary>
<p style="white-space:pre-wrap">${esc(q.text)}</p>
${(q.images||[]).map(src=>`<p><img class="qimg" src="${esc(src)}" loading="lazy" onclick="zoomImg(this.src)"></p>`).join("")}
<p>${q.options.map((o,i)=>`<span class="${i===q.answer?"pill ok":r.answers[q.id]===i?"pill err":"pill"}">${"ABCDE"[i]}. ${esc(o)}</span>`).join("<br>")}</p>
<p style="white-space:pre-wrap">${esc(q.explanation||"No explanation in source.")}</p>
${(q.expImages||[]).map(src=>`<p><img class="qimg" src="${esc(src)}" loading="lazy" onclick="zoomImg(this.src)"></p>`).join("")}
<p><button class="btn grey sm" onclick="toggleBookmark('${q.id}')">${S.bookmarks[q.id]?"🔖 Bookmarked":"☆ Bookmark"}</button></p>
</details>`).join(""):'<p class="mut">Nothing here. 🎉</p>')+"</div>";
$("#reviewBox").scrollIntoView({behavior:"smooth"})}
async function reviewEndedQuiz(quizId){const m=allQuizzes().find(x=>x.quizId===quizId);
if(!m)return;if(Date.now()<Date.parse(m.endAt))return toast("Review unlocks after the quiz ends.");
lobbyMeta=m;view="lobby";render();
let qs;try{qs=await ensureQuizQuestions(quizId)}catch(e){return toast(e.message)}
const box=document.createElement("div");box.id="reviewBox";$("#app").appendChild(box);
const r=S.quiz.results[quizId];
box.innerHTML=`<div class="card"><h2>Questions &amp; explanations (${qs.length})</h2>`+qs.map(q=>
`<details><summary><span class="pill">${esc(q.subject)}</span> ${esc(q.text.slice(0,130))}…</summary>
<p style="white-space:pre-wrap">${esc(q.text)}</p>
<p>${q.options.map((o,i)=>`<span class="${i===q.answer?"pill ok":"pill"}">${"ABCDE"[i]}. ${esc(o)}</span>`).join("<br>")}</p>
<p style="white-space:pre-wrap">${esc(q.explanation||"No explanation in source.")}</p></details>`).join("")+"</div>";
box.scrollIntoView({behavior:"smooth"})}
function quizIncorrectIds(r){return r.ids.filter(id=>{const q=qById(id);
return r.answers[id]!==undefined&&(!q||r.answers[id]!==q.answer)})}
async function bookmarkQuizIncorrect(quizId){const r=S.quiz.results[quizId];
await ensureQuizQuestions(quizId);const ids=quizIncorrectIds(r);
ids.forEach(id=>{if(!S.bookmarks[id])S.bookmarks[id]={folders:["My Mistakes"],note:"",
at:Date.now(),subject:(qById(id)||{}).subject||r.qSubjects[id]||""}});
save();toast(ids.length+" incorrect question(s) bookmarked 🔖")}
async function moduleFromQuizIncorrect(quizId){const r=S.quiz.results[quizId];
await ensureQuizQuestions(quizId);const ids=quizIncorrectIds(r);
if(!ids.length)return toast("No incorrect questions — perfect score! 🎉");
const mod={id:uid(),name:"Live Quiz Revision: "+r.title,ids,
subjects:[...new Set(ids.map(id=>(qById(id)||{}).subject).filter(Boolean))],
mode:"practice",timer:false,duration:30,neg:0.25,shuffle:false,shuffleOpts:false,
createdAt:Date.now(),done:false};
S.modules.push(mod);save();toast("Custom module created 🧩");startSaved(mod.id)}
function downloadQuizResult(quizId){const r=S.quiz.results[quizId];if(!r)return;
const lines=[`CqBANK Live Quiz Result`,`${r.title} (${r.subject})`,
`Score: ${r.score}/${r.maxScore}  Accuracy: ${r.accuracy}%`,
`Correct: ${r.correct}  Incorrect: ${r.incorrect}  Unattempted: ${r.unattempted}`,
`Time: ${Math.floor(r.timeTakenSec/60)}m ${r.timeTakenSec%60}s`,
`Submitted: ${new Date(r.submittedAt).toLocaleString("en-IN")}`,"",
"Subject-wise:",...Object.entries(r.subjectBreakdown||{}).map(([k,v])=>`${k}: ${v.c}/${v.t}`)];
const a=document.createElement("a");
a.href=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/plain"}));
a.download="cqbank-"+quizId+"-result.txt";a.click();
setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function sortLeaderboard(rows){return rows.slice().sort((a,b)=>
b.score-a.score||b.accuracy-a.accuracy||a.timeTakenSec-b.timeTakenSec||a.submittedAt-b.submittedAt)}
function leaderboardHtml(quizId,rows){const u=fbUser();
if(!rows.length)return`<p class="mut">No submissions yet. Be the first on the leaderboard!</p>`;
const medal=i=>i===0?"🥇":i===1?"🥈":i===2?"🥉":(i+1);
return `<table class="resp-table"><tr><th>Rank</th><th>Student</th><th>Score</th><th>Accuracy</th><th>✅/❌</th><th>Time</th></tr>
${rows.map((r,i)=>`<tr class="${u&&r.uid===u.uid?"myrow":""} lb${i<3?i+1:""}">
<td data-label="Rank"><b>${medal(i)}</b></td>
<td class="rt-name"><span class="avatar">${esc((r.displayName||"S").slice(0,1).toUpperCase())}</span> ${esc(r.displayName||"Student")}${u&&r.uid===u.uid?" (You)":""}</td>
<td data-label="Score"><span><b>${r.score}</b>/${r.maxScore||""}</span></td><td data-label="Accuracy">${r.accuracy}%</td>
<td data-label="✅/❌">${r.correct}/${r.incorrect}</td><td data-label="Time">${Math.floor(r.timeTakenSec/60)}m ${r.timeTakenSec%60}s</td></tr>`).join("")}
</table><p class="mut small">Tie-break: score → accuracy → faster time → earlier submission. Updates in real time.</p>`}
function showLeaderboard(quizId,quiet){let box=$("#lbBox");
if(!box){const m=allQuizzes().find(x=>x.quizId===quizId);if(m){lobbyMeta=m;view="lobby";render();box=$("#lbBox")}}
if(!box)return;
const m=allQuizzes().find(x=>x.quizId===quizId);
box.innerHTML=`<h3>🥇 Leaderboard — ${esc(m?m.title+" · "+m.subject:quizId)}</h3><p class="mut">Loading…</p>`;
const db=fsDb();
if(!db){box.innerHTML+=`<p class="mut">Leaderboard needs Firebase connection.</p>`;return}
if(lbUnsub){lbUnsub();lbUnsub=null}
lbUnsub=db.collection("quizResults").where("quizId","==",quizId).onSnapshot(snap=>{
const rows=sortLeaderboard(snap.docs.map(d=>d.data()));lbRows[quizId]=rows;
const b=$("#lbBox");if(b)b.innerHTML=`<h3>🥇 Leaderboard — ${esc(m?m.title+" · "+m.subject:quizId)} (${rows.length} participants)</h3>`
+leaderboardHtml(quizId,rows);
const u=fbUser(),rankLine=$("#myRankLine");
if(rankLine&&!u){rankLine.innerHTML="Guest attempt — result is device par hai, leaderboard ranking login users ke liye sync hoti hai."}else if(rankLine&&u){const i=rows.findIndex(r=>r.uid===u.uid);
rankLine.innerHTML=i>=0?`Rank: <b>#${i+1}</b> of ${rows.length} · Percentile: <b>${rows.length>1?Math.round((rows.length-1-i)/(rows.length-1)*100):100}%</b>`
:"Rank: not on leaderboard yet (sync pending)"}
},err=>{const b=$("#lbBox");if(b)b.innerHTML+=
`<p class="mut">Leaderboard unavailable right now (${esc(err.code||"error")}). Firestore rules for quizResults may not be published yet — your local result is safe.</p>`})}
/* ---------- Private quizzes ---------- */
async function sha256Hex(s){const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));
return[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("")}
function joinPrivatePrompt(){const code=prompt("Enter private quiz code:");if(code)openPrivateQuiz(code.trim().toUpperCase())}
async function openPrivateQuiz(code){const db=fsDb();
if(!db)return toast("Firebase not connected.");
try{const d=await db.collection("quizPacks").doc(code).get();
if(!d.exists)return toast("Private quiz not found: "+code);
const p=d.data();
if(p.passwordHash){const pw=prompt("This private quiz needs a password:");
if(!pw||await sha256Hex(pw)!==p.passwordHash)return toast("Wrong password.")}
lobbyMeta={quizId:p.quizId||("private-"+code),title:p.title,type:"private",
subject:p.subject,description:p.description||"Private quiz",
startAt:p.startAt,endAt:p.endAt,durationMin:p.durationMin,count:p.refs.length,
posMarks:p.posMarks||4,negMarks:p.negMarks??1,totalMarks:p.refs.length*(p.posMarks||4),
refs:p.refs,limit:p.limit||0,privateCode:code};
view="lobby";render()}
catch(e){toast("Could not open private quiz ("+(e.code||e.message)+"). Rules for quizPacks may not be published yet.")}}
async function createPrivateQuiz(){const db=fsDb();if(!db)return toast("Firebase not connected.");
const title=$("#pqTitle").value.trim()||"Private Live Quiz";
const subject=$("#pqSubject").value,count=Math.min(100,Math.max(1,parseInt($("#pqCount").value)||20));
const duration=Math.min(300,Math.max(1,parseInt($("#pqDur").value)||20));
const startVal=$("#pqStart").value;if(!startVal)return toast("Pick a start date & time.");
const startAt=new Date(startVal).toISOString();
const endAt=new Date(Date.parse(startAt)+duration*60000).toISOString();
const password=$("#pqPass").value,limit=parseInt($("#pqLimit").value)||0;
let subs=subject==="Mixed Subjects"?downloadedList():[subject];
if(subject==="Mixed Subjects"&&subs.length<3){
if(!confirm("Mixed private quiz uses downloaded subjects (currently "+subs.length+"). Download all sections (full bank) to create it?"))return;
subs=SUBJECTS}
if(!await ensureSubjects(subs,"Downloading "+subject))return;
let pool=pubQ().filter(q=>subs.includes(q.subject)&&q.answer>=0&&q.answer<q.options.length);
pool.sort((a,b)=>((b.explanation?1:0)-(a.explanation?1:0))||Math.random()-0.5);
const picked=shuffle(pool.slice(0,Math.max(count*3,count))).slice(0,count);
if(picked.length<count)return toast("Only "+picked.length+" validated questions available.");
const code=Array.from({length:6},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random()*32)]).join("");
const doc={quizId:"private-"+code,title,subject,description:"Private quiz — share the code/link with your students.",
startAt,endAt,durationMin:duration,posMarks:4,negMarks:1,limit,
refs:picked.map(q=>({id:q.id,subject:q.subject})),
passwordHash:password?await sha256Hex(password):"",createdAt:Date.now(),active:true};
try{await db.collection("quizPacks").doc(code).set(doc);
const link=location.origin+location.pathname+"?quiz="+code;
$("#pqOut").innerHTML=`<p>✅ Private quiz created. Code: <b>${code}</b><br>
Link: <a href="${esc(link)}">${esc(link)}</a><br>
<span class="mut small">${count} questions · ${duration} min · starts ${fmtIST(startAt)}${limit?" · limit "+limit:""}${password?" · password protected":""}</span></p>`;
toast("Private quiz created ✓")}
catch(e){toast("Could not create ("+(e.code||e.message)+"). Firestore rules for quizPacks may not be published yet.")}}
async function exportQuizResults(){const db=fsDb();if(!db)return toast("Firebase not connected.");
const quizId=$("#expQuiz").value;if(!quizId)return;
try{const snap=await db.collection("quizResults").where("quizId","==",quizId).get();
const rows=sortLeaderboard(snap.docs.map(d=>d.data()));
const csv=["rank,displayName,uid,score,maxScore,correct,incorrect,unattempted,accuracy,timeTakenSec,submittedAt",
...rows.map((r,i)=>[i+1,JSON.stringify(r.displayName||""),r.uid,r.score,r.maxScore,r.correct,
r.incorrect,r.unattempted,r.accuracy,r.timeTakenSec,new Date(r.submittedAt).toISOString()].join(","))].join("\n");
const a=document.createElement("a");
a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
a.download="cqbank-"+quizId+"-results.csv";a.click();
setTimeout(()=>URL.revokeObjectURL(a.href),2000);
toast(rows.length+" result(s) exported")}
catch(e){toast("Export failed ("+(e.code||e.message)+")")}}
async function adminToggleAuto(on){quizCfg.autoEnabled=on;await saveQuizConfig();vAdmin()}
async function adminCancelQuiz(quizId,cancel){quizCfg.cancelled=quizCfg.cancelled||[];
quizCfg.cancelled=cancel?[...new Set([...quizCfg.cancelled,quizId])]
:quizCfg.cancelled.filter(x=>x!==quizId);
await saveQuizConfig();vAdmin()}
async function adminEditQuiz(quizId){const m=allQuizzes().find(x=>x.quizId===quizId);if(!m)return;
const title=prompt("Quiz title:",m.title);if(title===null)return;
const start=prompt("Start (ISO, e.g. 2026-12-27T20:00:00+05:30):",m.startAt);if(start===null)return;
const dur=prompt("Duration minutes:",m.durationMin);if(dur===null)return;
quizCfg.overrides=quizCfg.overrides||{};
quizCfg.overrides[quizId]={title:title||m.title,startAt:start||m.startAt,
durationMin:parseInt(dur)||m.durationMin};
await saveQuizConfig();vAdmin()}
function liveAdminHtml(){const up=allQuizzes().filter(m=>Date.parse(m.endAt)>Date.now())
.sort((a,b)=>Date.parse(a.startAt)-Date.parse(b.startAt)).slice(0,14);
return `<div class="card"><h2>🏆 Live Quiz Admin</h2>
<p class="mut small">Automatic schedule: Subject 6 PM · Daily 8 PM · Weekly Mega Sunday 8 PM (IST).
Packs are pre-generated (tools/generate_quizzes.py) — regenerate before they run out.</p>
<p><label><input type="checkbox" ${quizCfg.autoEnabled!==false?"checked":""}
onchange="adminToggleAuto(this.checked)"> Automatic quizzes ON</label></p>
<h3>Upcoming schedule</h3>
${up.length?up.map(m=>`<p class="row" style="justify-content:space-between">
<span>${m.cancelled?'<span class="pill err">Cancelled</span>':""} <b>${esc(m.title)}</b>
<span class="mut small">${esc(m.subject)} · ${fmtIST(m.startAt)} · ${m.count}Q/${m.durationMin}min</span></span>
<span class="row"><button class="btn grey sm" onclick="adminEditQuiz('${m.quizId}')">Edit</button>
<button class="btn ${m.cancelled?"teal":"red"} sm" onclick="adminCancelQuiz('${m.quizId}',${!m.cancelled})">${m.cancelled?"Restore":"Cancel"}</button></span></p>`).join("")
:'<p class="mut">Schedule loading… open Live Quiz once, then return.</p>'}
<h3>Create private quiz</h3>
<label class="f">Title<input id="pqTitle" placeholder="e.g. Sunday Revision Battle"></label>
<div class="grid g3">
<label class="f">Subject<select id="pqSubject"><option>Mixed Subjects</option>
${SUBJECTS.map(s=>`<option>${esc(s)}</option>`).join("")}</select></label>
<label class="f">Questions<input id="pqCount" type="number" value="20" min="1" max="100"></label>
<label class="f">Duration (min)<input id="pqDur" type="number" value="20" min="1" max="300"></label></div>
<div class="grid g3">
<label class="f">Start date &amp; time<input id="pqStart" type="datetime-local"></label>
<label class="f">Password (optional)<input id="pqPass" type="text" placeholder="Leave blank for none"></label>
<label class="f">Participant limit (0 = none)<input id="pqLimit" type="number" value="0" min="0"></label></div>
<p><button class="btn teal" onclick="createPrivateQuiz()">Create private quiz</button></p>
<div id="pqOut"></div>
<h3>Export results (CSV)</h3>
<div class="row"><select id="expQuiz">${allQuizzes().slice().sort((a,b)=>Date.parse(b.startAt)-Date.parse(a.startAt)).slice(0,30)
.map(m=>`<option value="${m.quizId}">${esc(m.title)} · ${esc(m.subject)} · ${fmtIST(m.startAt)}</option>`).join("")}</select>
<button class="btn grey" onclick="exportQuizResults()">Export CSV</button></div>
<p class="mut small">Leaderboard moderation: results are one doc per student per quiz in Firestore
(quizResults) — delete a doc in Firebase Console to remove a participant.</p></div>`}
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
<div class="card"><h2>🔒 Download protection — Firestore bank</h2>
<p class="mut small">One-time: copies CQBank + MSqbank chunks into Firestore <b>qbankData</b> (signed-in users only, per security rules). Run AFTER publishing the updated Firestore rules. Public data files are deleted only after this verifies.</p>
<p><button class="btn teal" onclick="migrateBankToFirestore()">⬆️ Migrate bank to Firestore</button></p>
<p class="mut small" id="migStatus"></p></div>
${usersAdminHtml()}
${liveAdminHtml()}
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
function chunkList(list){const chunks=[];let cur=[],size=2;
for(const q of list){const n=JSON.stringify(q).length+1;
if(cur.length&&size+n>600000){chunks.push(cur);cur=[];size=2}cur.push(q);size+=n}
if(cur.length)chunks.push(cur);return chunks}
async function migrateBankToFirestore(){if(!window.__cbqAdmin)return toast("Admin only");
const db=fsDb();if(!db)return toast("Firebase not ready");
if(!confirm("Copy CQBank + MSqbank into Firestore qbankData? Rules must already allow admin write."))return;
const st=document.getElementById("migStatus");const say=m=>{if(st)st.textContent=m};
try{let docs=0;
const cqMan=await (await fetch(BANK_MANIFEST_URL,{cache:"no-cache"})).json();
const newCq={...cqMan,subjects:[]};
for(const part of cqMan.subjects){say("CQBank: "+part.name+"…");
const raw=await (await fetch(part.url)).json();const list=Array.isArray(raw)?raw:(raw.questions||[]);
const file=part.url.split("/").pop().replace(".json","");
const chunks=chunkList(list),ids=[];
for(let i=0;i<chunks.length;i++){const id="cq_"+file+"_"+i;ids.push(id);
await db.collection("qbankData").doc(id).set({data:JSON.stringify(chunks[i])});docs++}
newCq.subjects.push({name:part.name,count:part.count,bytes:part.bytes,chunks:ids})}
await db.collection("qbankData").doc("cq_manifest").set({data:JSON.stringify(newCq)});docs++;
const msMan=await (await fetch(MS_MANIFEST_URL,{cache:"no-cache"})).json();
const newMs={...msMan,parts:[]};
for(const part of msMan.parts){say("MSqbank: "+part.category+"…");
const list=await (await fetch(part.url)).json();
const file=(part.file||part.url.split("/").pop()).replace(".json","");
const chunks=chunkList(list),ids=[];
for(let i=0;i<chunks.length;i++){const id="ms_"+file+"_"+i;ids.push(id);
await db.collection("qbankData").doc(id).set({data:JSON.stringify(chunks[i])});docs++}
newMs.parts.push({category:part.category,file:part.file,count:part.count,bytes:part.bytes,chunks:ids})}
await db.collection("qbankData").doc("ms_manifest").set({data:JSON.stringify(newMs)});docs++;
const vCq=await fsBankDoc("cq_manifest"),vMs=await fsBankDoc("ms_manifest");
const cqTotal=vCq.subjects.reduce((a,x)=>a+x.count,0),msTotal=vMs.parts.reduce((a,x)=>a+x.count,0);
say("✅ Migrated "+docs+" docs. CQBank "+cqTotal+" questions / "+vCq.subjects.length+" parts · MSqbank "+msTotal+" questions / "+vMs.parts.length+" parts. Public files can now be deleted.");
toast("Firestore migration verified ✓")}catch(e){console.error(e);
say("❌ Migration failed: "+(e.message||e)+" — publish updated Firestore rules first, then retry. Nothing deleted.");toast("Migration failed — see Admin status")}}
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
const seen=new Set(Q.map(q=>q.id));
const newQs=[];
list.forEach(q=>{const key=q.sourceId||hash(q.subject+"|"+(q.topic||"")+"|"+q.text.toLowerCase().replace(/\s+/g," "));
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

/* ================= MSqbank (independent section inside CqBank) =================
   Separate data (data/msqbank/), separate progress namespace S.msqbank,
   separate IndexedDB. Existing CqBank bank/progress untouched. */
const MS_MANIFEST_URL="https://mbbsnotes.github.io/cqbank/data/msqbank/manifest.json";
S.msqbank=S.msqbank||{progress:{},bookmarks:{},history:[],active:null,reports:{},overrides:{},deleted:{},downloaded:{}};
["progress","bookmarks","reports","overrides","deleted","downloaded"].forEach(k=>S.msqbank[k]=S.msqbank[k]||{});
S.msqbank.history=S.msqbank.history||[];
S.msqbank.sessions=S.msqbank.sessions||{};S.msqbank.sessionDone=S.msqbank.sessionDone||{};
if(S.msqbank.active&&S.msqbank.active.ids){const a=S.msqbank.active;a.key=a.key||sessKey("ms",a.mode,a.name,a.ids);a.updatedAt=a.updatedAt||a.startedAt||Date.now();if(!S.msqbank.sessions[a.key]||a.updatedAt>(S.msqbank.sessions[a.key].updatedAt||0))S.msqbank.sessions[a.key]=a;S.msqbank.active=S.msqbank.sessions[a.key]}
applySessionDone(S.msqbank.sessions,S.msqbank.sessionDone);
if(!S.msqbank.active||!S.msqbank.sessions[S.msqbank.active.key])S.msqbank.active=sessRecent(S.msqbank.sessions)[0]||null;
let MS_MAN=null,MS_Q={},MS_LOADED={},msTab="dash",msAtt=null,msTimer=null,msCustomSel={subjects:new Set(),cats:new Set(),tests:new Set(),filter:"all",count:20,mode:"practice",timerMin:0};
try{MS_MAN=JSON.parse(localStorage.getItem("msqbank_manifest_v2")||"null")}catch(e){}
function msSave(){save()}
function msSanitize(h){const d=document.createElement("div");d.innerHTML=String(h||"");
d.querySelectorAll("script,style,iframe,object,embed,link,meta,form").forEach(e=>e.remove());
d.querySelectorAll("*").forEach(e=>{[...e.attributes].forEach(a=>{const n=a.name.toLowerCase();
if(n.startsWith("on")||((n==="href"||n==="src")&&/^\s*javascript:/i.test(a.value)))e.removeAttribute(a.name)})});
return d.innerHTML}
async function msLoadManifest(){if(!canAccessQbank())return null;if(MS_MAN&&MS_MAN._fresh)return MS_MAN;
try{try{MS_MAN=await fsBankDoc("ms_manifest")}catch(e){MS_MAN=null}
if(!MS_MAN||!Array.isArray(MS_MAN.parts)){const r=await fetch(MS_MANIFEST_URL,{cache:"no-cache"});if(!r.ok)throw 0;MS_MAN=await r.json()}MS_MAN._fresh=1;
try{localStorage.setItem("msqbank_manifest_v2",JSON.stringify(MS_MAN))}catch(e){}}catch(e){}
return MS_MAN}
function msIdb(){return new Promise((res,rej)=>{const r=indexedDB.open("msqbank_db",1);
r.onupgradeneeded=()=>r.result.createObjectStore("questions",{keyPath:"id"});
r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function msCacheLoad(){try{const db=await msIdb();const all=await new Promise((res,rej)=>{
const rq=db.transaction("questions").objectStore("questions").getAll();
rq.onsuccess=()=>res(rq.result||[]);rq.onerror=()=>rej(rq.error)});
all.forEach(q=>{MS_Q[q.id]=q;MS_LOADED[q.category]=1})}catch(e){}}
async function msCachePut(list){try{const db=await msIdb();await new Promise((res,rej)=>{
const tx=db.transaction("questions","readwrite"),st=tx.objectStore("questions");
list.forEach(q=>st.put(q));tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})}catch(e){}}
async function msEnsureCats(cats,label){if(!canAccessQbank()){toast(needsPhone()?"Add your mobile number to open the QBank 📱":"Please login to open the QBank 🔐");if(needsPhone())go("msqbank");return false}await msLoadManifest();if(!MS_MAN){toast("MSqbank list unavailable — check connection.");return false}
const need=cats.filter(c=>!MS_LOADED[c]);if(!need.length)return true;
const parts=MS_MAN.parts.filter(p=>need.includes(p.category));
const tot=parts.reduce((a,p)=>a+p.bytes,0)||1;let done=0;
for(const p of parts){loadOverlay(label||"Downloading MSqbank",p.category+" · "+fmtMB(done)+" / "+fmtMB(tot),done/tot*100);
let list=null;for(let a=0;a<2&&!list;a++){try{list=await fetchPartData(p)}catch(e){}}
if(!list){hideLoadOverlay();toast("Download failed — retry.");return false}
list.forEach(q=>MS_Q[q.id]=q);await msCachePut(list);done+=p.bytes;
if(!parts.slice(parts.indexOf(p)+1).some(x=>x.category===p.category)){MS_LOADED[p.category]=1;
S.msqbank.downloaded[p.category]=Date.now();msSave()}}
hideLoadOverlay();return true}
const msAllCats=()=>MS_MAN?MS_MAN.categories.map(c=>c.name):[];
async function msEnsureAll(){return msEnsureCats(msAllCats(),"Downloading MSqbank")}
function msApplyOverrides(q){const o=S.msqbank.overrides[q.id];return o?{...q,...o}:q}
const msList=()=>Object.values(MS_Q).filter(q=>!S.msqbank.deleted[q.id]).map(msApplyOverrides);
function msStats(){const total=MS_MAN?MS_MAN.total:Object.keys(MS_Q).length;let at=0,cor=0,inc=0;
Object.values(S.msqbank.progress).forEach(p=>{if(p&&p.attempts){at++;if(p.lastResult==="correct")cor++;else if(p.lastResult==="incorrect")inc++}});
return{total,attempted:at,correct:cor,incorrect:inc,unattempted:Math.max(0,total-at),
accuracy:at?Math.round(cor/at*100):0,completion:total?Math.round(at/total*100):0,
bookmarked:Object.keys(S.msqbank.bookmarks).length}}
function msSubjectStats(name,total){let at=0,cor=0;
Object.values(S.msqbank.progress).forEach(p=>{if(p&&p.subject===name&&p.attempts){at++;if(p.lastResult==="correct")cor++}});
return{total,attempted:at,accuracy:at?Math.round(cor/at*100):0}}
function msWeakTopics(){const m={};Object.values(S.msqbank.progress).forEach(p=>{if(!p||!p.attempts)return;
const k=p.topic||p.subject||"General";m[k]=m[k]||{topic:k,at:0,cor:0};m[k].at++;if(p.lastResult==="correct")m[k].cor++});
return Object.values(m).filter(x=>x.at>=3).map(x=>({...x,acc:Math.round(x.cor/x.at*100)}))
.sort((a,b)=>a.acc-b.acc).slice(0,8)}
function msSessionFor(name,mode){return sessRecent(S.msqbank.sessions).find(x=>x.name===name&&(x.mode||"practice")===(mode||"practice"))||null}
function msContinueHtml(){const list=sessRecent(S.msqbank.sessions).slice(0,5);if(!list.length)return"";
return `<div class="card"><h2>▶ Continue where you left</h2>${list.map(x=>`<p class="row" style="justify-content:space-between"><span><b>${esc(x.name)}</b> <span class="mut small">${sessDone(x)}/${x.ids.length} attempted · ${x.mode==="exam"?"Exam":"Practice"}</span></span><span class="row"><button class="btn sm" onclick="msResume('${x.key}')">Continue</button><button class="btn grey sm" onclick="msRestart('${x.key}')">Restart</button></span></p>`).join("")}</div>`}
function msHero(){const st=msStats();return `<div class="card ms-hero"><div class="ms-logo">MS<span>qbank</span></div>
<p style="margin:6px 0 0;opacity:.92">Independent question bank inside Tonystark Qbank — ${MS_MAN?MS_MAN.total.toLocaleString():"…"} questions · ${MS_MAN?MS_MAN.tests:"…"} tests · own progress, bookmarks & analytics.</p>
<div class="row" style="margin-top:14px">
<button class="btn ms-white" onclick="msStartPractice()">▶ Start Practice</button>
${S.msqbank.active?`<button class="btn teal" onclick="msResume()">↩ Continue: ${esc(S.msqbank.active.name)} (${sessDone(S.msqbank.active)}/${S.msqbank.active.ids.length})</button>`:""}
<button class="btn ghost ms-ghostw" onclick="msTab='custom';vMsqbank()">🧩 Custom Module</button>
<button class="btn ghost ms-ghostw" onclick="msRevision('bookmarked')">🔖 Bookmarked (${st.bookmarked})</button>
<button class="btn ghost ms-ghostw" onclick="msRevision('incorrect')">❌ Incorrect (${st.incorrect})</button>
<button class="btn ghost ms-ghostw" onclick="msTab='analytics';vMsqbank()">📊 Analytics</button>
<button class="btn ghost ms-ghostw" onclick="msTab='history';vMsqbank()">🕘 Test History</button></div></div>`}
function msTabs(){return `<div class="row" style="margin-bottom:14px">${[["dash","🏠 Dashboard"],["subjects","📚 Subjects"],["tests","📝 Tests"],["custom","🧩 Custom Module"],["analytics","📊 Analytics"],["history","🕘 History"]]
.map(t=>`<button class="chip ${msTab===t[0]?"on":""}" onclick="msTab='${t[0]}';vMsqbank()">${t[1]}</button>`).join("")}</div>`}
async function vMsqbank(){const app=$("#app");app.innerHTML=`<h1>🩺 MSqbank</h1><div class="card empty"><div class="big">⏳</div><p class="mut">Loading MSqbank…</p></div>`;
await msLoadManifest();await msCacheLoad();if(view!=="msqbank")return;
if(!MS_MAN){app.innerHTML=`<h1>🩺 MSqbank</h1><div class="card empty"><div class="big">📥</div><h2>MSqbank unavailable</h2><p class="mut">Check your connection and retry.</p><button class="btn" onclick="vMsqbank()">Retry</button></div>`;return}
const st=msStats();let body="";
if(msTab==="dash"){const weak=msWeakTopics();
body=`<div class="grid g4">${[["Total questions",st.total.toLocaleString()],["Subjects",MS_MAN.subjects.length],["Tests / Topics",MS_MAN.tests],
["Attempted",st.attempted],["Correct",st.correct],["Incorrect",st.incorrect],["Accuracy",st.accuracy+"%"],["Completion",st.completion+"%"]]
.map(x=>`<div class="card" style="margin:0"><div class="mut small">${x[0]}</div><div class="stat">${x[1]}</div></div>`).join("")}</div>
<div class="grid g2" style="margin-top:16px"><div class="card"><h2>📈 Subject-wise performance</h2>
${MS_MAN.subjects.map(s=>{const x=msSubjectStats(s.name,s.count);return `<div class="row" style="justify-content:space-between"><span>${ICONS[s.name]||"🩺"} <b>${esc(s.name)}</b> <span class="mut small">${x.attempted}/${x.total} · ${x.accuracy}%</span></span></div><div class="bar" style="margin:5px 0 12px"><i style="width:${x.total?x.attempted/x.total*100:0}%"></i></div>`}).join("")}</div>
<div><div class="card"><h2>🎯 Weak topics</h2>${weak.length?weak.map(w=>`<p><b>${esc(w.topic)}</b> <span class="mut small">${w.cor}/${w.at} · ${w.acc}%</span></p>`).join(""):'<p class="mut">Attempt at least 3 questions in a topic to see weak areas.</p>'}</div>
<div class="card"><h2>🕘 Recent activity</h2>${S.msqbank.history.length?S.msqbank.history.slice(-5).reverse().map(h=>`<p><b>${esc(h.name)}</b><br><span class="mut small">${new Date(h.at).toLocaleString()} · ${h.correct}/${h.total} · ${h.accuracy}%</span></p>`).join(""):'<p class="mut">No MSqbank activity yet.</p>'}</div></div></div>`}
else if(msTab==="subjects"){body=`<div class="grid g2">${MS_MAN.subjects.map(s=>{const x=msSubjectStats(s.name,s.count),ps=msSessionFor("MSqbank · "+s.name,"practice");
return `<div class="card" style="margin:0"><h2>${ICONS[s.name]||"🩺"} ${esc(s.name)}</h2>
<p class="mut small">${s.count} questions · ${x.attempted} attempted · ${x.accuracy}% accuracy</p>
<div class="bar"><i style="width:${s.count?x.attempted/s.count*100:0}%"></i></div>
<div class="row" style="margin-top:12px">${ps?`<button class="btn sm" onclick="msSubjectPractice('${esc(s.name)}')">▶ Continue (${sessDone(ps)}/${ps.ids.length} attempted)</button><button class="btn grey sm" onclick="msRestart('${ps.key}')">Restart</button>`:`<button class="btn sm" onclick="msSubjectPractice('${esc(s.name)}')">▶ Start Practice</button>`}
<button class="btn grey sm" onclick="msTab='custom';msCustomSel.subjects=new Set(['${esc(s.name)}']);vMsqbank()">🧩 Custom Module</button></div></div>`}).join("")}</div>
<p class="mut small">Subject is shown only where the source test clearly names it; other tests are under “Mixed / General” and keep their original test organisation in the Tests tab. Radiology has no subject-labelled test in the source.</p>`}
else if(msTab==="tests"){body=MS_MAN.categories.map(c=>`<div class="card"><h2>${esc(c.name)}</h2>
<p class="mut small">${c.tests} tests · ${c.count} questions ${MS_LOADED[c.name]?'<span class="pill ok">Downloaded ✓</span>':""}</p>
${MS_MAN.testMeta.filter(t=>t.category===c.name).map(t=>{const pp=msSessionFor("MSqbank · "+t.title,"practice"),ee=msSessionFor("MSqbank · "+t.title,"exam");
return `<p class="row" style="justify-content:space-between"><span><b>${esc(t.title)}</b> <span class="mut small">${t.count} Q${t.duration?" · "+t.duration+" min":""} · ${esc(t.subject)}</span></span>
<span class="row">${pp?`<button class="btn sm" onclick="msTestPractice('${esc(t.id)}','practice')">▶ Continue (${sessDone(pp)}/${pp.ids.length})</button><button class="btn grey sm" onclick="msRestart('${pp.key}')">Restart</button>`:`<button class="btn sm" onclick="msTestPractice('${esc(t.id)}','practice')">Practice</button>`}
${ee?`<button class="btn sm" onclick="msTestPractice('${esc(t.id)}','exam')">▶ Continue Exam (${sessDone(ee)}/${ee.ids.length})</button><button class="btn grey sm" onclick="msRestart('${ee.key}')">Restart</button>`:`<button class="btn grey sm" onclick="msTestPractice('${esc(t.id)}','exam')">Exam</button>`}</span></p>`}).join("")}</div>`).join("")}
else if(msTab==="custom"){body=msCustomHtml()}
else if(msTab==="analytics"){const weak=msWeakTopics();
body=`<div class="grid g4">${[["Attempted",st.attempted],["Accuracy",st.accuracy+"%"],["Correct",st.correct],["Incorrect",st.incorrect],["Completion",st.completion+"%"],["Bookmarked",st.bookmarked],["Tests done",S.msqbank.history.length],["Unattempted",st.unattempted]]
.map(x=>`<div class="card" style="margin:0"><div class="mut small">${x[0]}</div><div class="stat">${x[1]}</div></div>`).join("")}</div>
<div class="card" style="margin-top:16px"><h2>Subject-wise performance</h2>
${MS_MAN.subjects.map(s=>{const x=msSubjectStats(s.name,s.count);return `<p class="row" style="justify-content:space-between"><span>${ICONS[s.name]||"🩺"} <b>${esc(s.name)}</b></span><span class="mut small">${x.attempted}/${x.total} · ${x.accuracy}%</span></p><div class="bar" style="margin:4px 0 10px"><i style="width:${x.total?x.attempted/x.total*100:0}%"></i></div>`}).join("")}</div>
<div class="card"><h2>🎯 Weak topics</h2>${weak.length?weak.map(w=>`<p><b>${esc(w.topic)}</b> <span class="mut small">${w.acc}% (${w.cor}/${w.at})</span></p>`).join(""):'<p class="mut">Not enough attempts yet.</p>'}</div>`}
else if(msTab==="history"){body=`<div class="card"><h2>🕘 MSqbank Test History</h2>
${S.msqbank.history.length?S.msqbank.history.slice().reverse().map(h=>`<p><b>${esc(h.name)}</b> <span class="pill">${esc(h.mode)}</span><br><span class="mut small">${new Date(h.at).toLocaleString()} · ${h.correct} correct · ${h.incorrect} incorrect · ${h.unattempted} unattempted · ${h.accuracy}%</span></p>`).join(""):'<p class="mut">No tests completed yet.</p>'}</div>`}
app.innerHTML=`<h1>🩺 MSqbank</h1>${msHero()}${resetBtnHtml("ms","MSqbank",st.attempted,"CQBank and PYQ Qbank will not change.")}${msTabs()}${msContinueHtml()}${body}${msAdminHtml()}`;window.scrollTo(0,0)}
function msCustomHtml(){const sel=msCustomSel;
const chip=(set,val,label)=>`<span class="chip ${set.has(val)?"on":""}" onclick="msToggleSel('${set===sel.subjects?"subjects":set===sel.cats?"cats":"tests"}','${esc(val)}')">${esc(label||val)}</span>`;
return `<div class="card"><h2>🧩 MSqbank Custom Module</h2>
<h3>Subjects</h3><div>${MS_MAN.subjects.map(s=>chip(sel.subjects,s.name,s.name+" ("+s.count+")")).join("")}</div>
<h3 style="margin-top:14px">Categories</h3><div>${MS_MAN.categories.map(c=>chip(sel.cats,c.name,c.name+" ("+c.count+")")).join("")}</div>
<h3 style="margin-top:14px">Tests / Topics</h3><div style="max-height:220px;overflow:auto">${MS_MAN.testMeta.map(t=>chip(sel.tests,t.id,t.title+" ("+t.count+")")).join("")}</div>
<div class="grid g3" style="margin-top:14px">
<label class="f">Questions<select id="msCount">${[5,10,15,20,25,40,50,100].map(n=>`<option ${sel.count===n?"selected":""}>${n}</option>`).join("")}</select></label>
<label class="f">Filter<select id="msFilter">${[["all","All questions"],["unattempted","Unattempted"],["incorrect","Incorrect"],["bookmarked","Bookmarked"],["attempted","Previously attempted"]].map(f=>`<option value="${f[0]}" ${sel.filter===f[0]?"selected":""}>${f[1]}</option>`).join("")}</select></label>
<label class="f">Mode<select id="msMode"><option value="practice" ${sel.mode==="practice"?"selected":""}>Practice (instant answers)</option><option value="exam" ${sel.mode==="exam"?"selected":""}>Exam (timed, answers at end)</option></select></label>
<label class="f">Timer (minutes, 0 = none)<input id="msTimerMin" type="number" min="0" max="300" value="${sel.timerMin}"></label></div>
<p class="mut small">Exam year / difficulty filters are not shown — the source data does not carry those fields.</p>
<div class="row"><button class="btn" onclick="msGenerateCustom()">Generate & Start Module</button>
<button class="btn grey" onclick="msCustomSel={subjects:new Set(),cats:new Set(),tests:new Set(),filter:'all',count:20,mode:'practice',timerMin:0};vMsqbank()">Clear</button></div>
<p id="msMatch" class="mut small"></p></div>`}
function msToggleSel(kind,val){const set=msCustomSel[kind];set.has(val)?set.delete(val):set.add(val);vMsqbank()}
async function msGenerateCustom(){const sel=msCustomSel;
sel.count=+($("#msCount")||{}).value||20;sel.filter=($("#msFilter")||{}).value||"all";
sel.mode=($("#msMode")||{}).value||"practice";sel.timerMin=+($("#msTimerMin")||{}).value||0;
const cats=sel.cats.size?[...sel.cats]:msAllCats();
if(!await msEnsureCats(cats))return;
let pool=msList().filter(q=>(!sel.subjects.size||sel.subjects.has(q.subject))&&
(!sel.cats.size||sel.cats.has(q.category))&&(!sel.tests.size||sel.tests.has(q.testId)));
pool=pool.filter(q=>{const p=S.msqbank.progress[q.id];
if(sel.filter==="unattempted")return!(p&&p.attempts);
if(sel.filter==="attempted")return p&&p.attempts;
if(sel.filter==="incorrect")return p&&p.lastResult==="incorrect";
if(sel.filter==="bookmarked")return!!S.msqbank.bookmarks[q.id];return true});
if(!pool.length)return toast("No matching MSqbank questions. Change filters.");
const ids=shuffle(pool).slice(0,sel.count).map(q=>q.id);
msBegin(ids,"MSqbank Custom Module",sel.mode,sel.timerMin*60)}
async function msStartPractice(){if(!await msEnsureAll())return;
const pool=msList().filter(q=>!(S.msqbank.progress[q.id]&&S.msqbank.progress[q.id].attempts));
msBegin(shuffle(pool.length?pool:msList()).slice(0,20).map(q=>q.id),"MSqbank Practice","practice",0)}
async function msSubjectPractice(name){await msLoadManifest();
const cats=[...new Set(MS_MAN.testMeta.filter(t=>t.subject===name).map(t=>t.category))];
if(name==="Mixed / General"||!cats.length){if(!await msEnsureAll())return}
else if(!await msEnsureCats(cats))return;
const pool=msList().filter(q=>q.subject===name);
if(!pool.length)return toast("No questions found for "+name);
msBegin(shuffle(pool).slice(0,Math.min(40,pool.length)).map(q=>q.id),"MSqbank · "+name,"practice",0)}
async function msTestPractice(testId,mode){await msLoadManifest();
const t=MS_MAN.testMeta.find(x=>x.id===testId);if(!t)return;
if(!await msEnsureCats([t.category]))return;
const ids=msList().filter(q=>q.testId===testId).map(q=>q.id);
if(!ids.length)return toast("Test questions unavailable.");
msBegin(ids,"MSqbank · "+t.title,mode,mode==="exam"?(t.duration||0)*60:0)}
async function msRevision(kind){if(!await msEnsureAll())return;
let ids=kind==="bookmarked"?Object.keys(S.msqbank.bookmarks)
:Object.entries(S.msqbank.progress).filter(([,p])=>p&&p.lastResult==="incorrect").map(([id])=>id);
ids=ids.filter(id=>MS_Q[id]&&!S.msqbank.deleted[id]);
if(!ids.length)return toast(kind==="bookmarked"?"No bookmarked MSqbank questions yet.":"No incorrect MSqbank questions yet.");
msBegin(shuffle(ids).slice(0,40),"MSqbank Revision · "+kind,"practice",0)}
function findMsSession(ids,name,mode){S.msqbank.sessions=S.msqbank.sessions||{};
const key=sessKey("ms",mode,name,ids);
if(S.msqbank.sessions[key])return S.msqbank.sessions[key];
const idSet=(ids||[]).join(",");
return sessRecent(S.msqbank.sessions).find(x=>(x.mode||"practice")===(mode||"practice")&&(x.ids||[]).join(",")===idSet)||null}
function msBegin(ids,name,mode,secs,opts){opts=opts||{};
const existing=opts.restart?null:findMsSession(ids,name,mode);
if(existing&&(sessDone(existing)>0||(existing.idx||0)>0)){
msAtt={...existing};msAtt.answers=msAtt.answers||{};msAtt.submitted=msAtt.submitted||{};
msAtt.marked=msAtt.marked||{};msAtt.visited=msAtt.visited||{};
msAtt.idx=Math.min(msAtt.idx||0,msAtt.ids.length-1);msAtt.visited[msAtt.ids[msAtt.idx]]=true;
msPersistActive();view="msAttempt";render();msCheckExpiry();return}
if(existing)delete S.msqbank.sessions[existing.key];
msAtt={key:sessKey("ms",mode,name,ids),ids,idx:0,answers:{},submitted:{},marked:{},visited:{},
name,mode,secs:secs||0,startedAt:Date.now(),deadline:secs?Date.now()+secs*1000:0,
elapsedBase:0,updatedAt:Date.now()};
if(ids[0])msAtt.visited[ids[0]]=true;
msPersistActive();view="msAttempt";render()}
function msCheckExpiry(){if(msAtt&&msAtt.deadline&&msAtt.deadline<=Date.now()){
clearInterval(msTimer);toast("Exam time over — submitting your saved attempt.");msFinish(true)}}
async function msResume(key){S.msqbank.sessions=S.msqbank.sessions||{};
const a=(key&&S.msqbank.sessions[key])||S.msqbank.active;
if(!a)return toast("Nothing to resume.");
if(!await msEnsureAll())return;
msAtt={...a};msAtt.answers=msAtt.answers||{};msAtt.submitted=msAtt.submitted||{};
msAtt.marked=msAtt.marked||{};msAtt.visited=msAtt.visited||{};
msAtt.key=msAtt.key||sessKey("ms",msAtt.mode,msAtt.name,msAtt.ids);
msAtt.idx=Math.min(msAtt.idx||0,msAtt.ids.length-1);msAtt.visited[msAtt.ids[msAtt.idx]]=true;
msPersistActive();view="msAttempt";render();msCheckExpiry()}
async function msRestart(key){S.msqbank.sessions=S.msqbank.sessions||{};
const t=S.msqbank.sessions[key];if(!t)return;
if(!confirm("Restart \""+t.name+"\" from the beginning? Your saved attempt for this test will be cleared."))return;
delete S.msqbank.sessions[key];
if(S.msqbank.active&&S.msqbank.active.key===key)S.msqbank.active=sessRecent(S.msqbank.sessions)[0]||null;
msSave();if(!await msEnsureAll())return;
const ids=t.ids.filter(id=>MS_Q[id]&&!S.msqbank.deleted[id]);
if(!ids.length)return toast("Test questions unavailable.");
msBegin(ids,t.name,t.mode,t.secs||(t.deadline&&t.startedAt?Math.max(0,Math.round((t.deadline-t.startedAt)/1000)):0),{restart:true})}
function msCur(){return msApplyOverrides(MS_Q[msAtt.ids[msAtt.idx]])}
function msFmtTime(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
function vMsAttempt(){if(!msAtt){view="msqbank";return vMsqbank()}
const q=msCur();if(!q){$("#app").innerHTML=`<div class="card empty"><p>Question unavailable.</p><button class="btn" onclick="go('msqbank')">Back to MSqbank</button></div>`;return}
const sel=msAtt.answers[q.id],sub=msAtt.submitted[q.id],exam=msAtt.mode==="exam";
const answered=Object.keys(msAtt.answers).length;
const imgs=(q.qImages||[]).map(u=>`<img class="qimg" src="${esc(u)}" alt="Question image" loading="lazy" onclick="zoomImg(this.src)">`).join("");
const eimgs=sub&&!exam?(q.eImages||[]).map(u=>`<img class="qimg" src="${esc(u)}" alt="Explanation image" loading="lazy" onclick="zoomImg(this.src)">`).join(""):"";
$("#app").innerHTML=`<div class="quizbar"><b>${esc(msAtt.name)}</b><span class="pill">${exam?"Exam":"Practice"}</span>
<span>Q ${msAtt.idx+1}/${msAtt.ids.length}</span><span id="msClock">⏱ ${msFmtTime(msAtt.deadline?(msAtt.deadline-Date.now())/1000:(Date.now()-msAtt.startedAt)/1000)}</span>
<span class="sp"></span><button class="btn grey sm" onclick="msExit()">Save & Exit</button>
<button class="btn teal sm" onclick="msFinish()">${exam?"Submit Exam":"Finish"}</button></div>
<div class="bar" style="margin-bottom:14px"><i style="width:${answered/msAtt.ids.length*100}%"></i></div>
<div class="att"><div class="card"><div class="row"><span class="pill">${esc(q.subject)}</span><span class="pill">${esc(q.topic)}</span>
${S.msqbank.bookmarks[q.id]?'<span class="pill warn">🔖 Bookmarked</span>':""}${msAtt.marked[q.id]?'<span class="pill warn">🚩 Marked</span>':""}</div>
<div style="font-size:17px;line-height:1.55;margin-top:12px">${q.raw?msSanitize(q.raw):esc(q.text)}</div>${imgs}
<div id="msOptBox">${q.options.map(o=>{let cls="opt";if(sel===o.label)cls+=" sel";
if(sub&&!exam&&o.label===q.answer)cls+=" right";if(sub&&!exam&&sel===o.label&&sel!==q.answer)cls+=" wrong";
return `<button class="${cls}" data-label="${o.label}" ${sub&&!exam?"disabled":""} onclick="msSelect('${o.label}')"><b>${o.label}.</b> ${esc(o.text)}</button>`}).join("")}</div>
<div id="msExpBox">${sub&&!exam?`<div class="card" style="background:rgba(13,148,136,.08)"><h3>${sel===q.answer?"✅ Correct":"❌ Incorrect"} — Correct answer: ${esc(q.answer)}</h3>
<div>${msSanitize(q.explanation)||'<p class="mut">No explanation in source.</p>'}</div>${eimgs}</div>`:""}</div>
<div class="row" style="margin-top:14px">
<button class="btn grey" ${msAtt.idx===0?"disabled":""} onclick="msNav(-1)">← Previous</button>
<span id="msSubmitWrap">${!exam&&!sub?`<button class="btn" onclick="msSubmit()">Submit Answer</button>`:""}</span>
<button class="btn grey" ${msAtt.idx>=msAtt.ids.length-1?"disabled":""} onclick="msNav(1)">Next →</button>
<button class="btn ghost" onclick="msBookmark()">${S.msqbank.bookmarks[q.id]?"🔖 Bookmarked":"🔖 Bookmark"}</button>
<button class="btn ghost" onclick="msMark()">${msAtt.marked[q.id]?"🚩 Marked":"🚩 Mark for Review"}</button>
<button class="btn ghost" onclick="msReport()">⚠️ Report</button></div></div>
<div class="card"><h3>Question Palette</h3><div class="pal">${msAtt.ids.map((id,i)=>{let cls="";
if(msAtt.marked[id])cls="rev";else if(msAtt.submitted[id]&&!exam)cls=msAtt.answers[id]===MS_Q[id].answer?"ok":"bad";
else if(msAtt.answers[id])cls="vis";if(i===msAtt.idx)cls+=" cur";
return `<button class="${cls}" data-mspal="${i}" onclick="msGoto(${i})">${i+1}${S.msqbank.bookmarks[id]?'<span class="dot"></span>':""}</button>`}).join("")}</div>
<p class="mut small">${answered} answered · ${msAtt.ids.length-answered} remaining</p></div></div>`;
clearInterval(msTimer);msTimer=setInterval(()=>{const el=document.getElementById("msClock");
if(!el||view!=="msAttempt"){clearInterval(msTimer);return}
if(msAtt.deadline){const left=(msAtt.deadline-Date.now())/1000;el.textContent="⏱ "+msFmtTime(left);
if(left<=0){clearInterval(msTimer);toast("Time up — submitting.");msFinish(true)}}
else el.textContent="⏱ "+msFmtTime((Date.now()-msAtt.startedAt)/1000)},1000)}
function msPersistActive(){if(!msAtt)return;S.msqbank.sessions=S.msqbank.sessions||{};
msAtt.key=msAtt.key||sessKey("ms",msAtt.mode,msAtt.name,msAtt.ids);msAtt.updatedAt=Date.now();
S.msqbank.sessions[msAtt.key]={...msAtt};S.msqbank.active=S.msqbank.sessions[msAtt.key];
pruneSessions(S.msqbank.sessions,msAtt.key);msSave()}
function msPaint(){const q=msCur(),sel=msAtt.answers[q.id],sub=msAtt.submitted[q.id],exam=msAtt.mode==="exam";
document.querySelectorAll("#msOptBox .opt").forEach(b=>{const l=b.dataset.label;let cls="opt";
if(sel===l)cls+=" sel";if(sub&&!exam&&l===q.answer)cls+=" right";
if(sub&&!exam&&sel===l&&sel!==q.answer)cls+=" wrong";b.className=cls;b.disabled=!!(sub&&!exam)});
const pal=document.querySelector(`[data-mspal="${msAtt.idx}"]`);
if(pal){let cls="";if(msAtt.marked[q.id])cls="rev";
else if(sub&&!exam)cls=sel===q.answer?"ok":"bad";
else if(sel)cls="vis";pal.className=cls+" cur"}}
function msSelect(l){const q=msCur();if(msAtt.submitted[q.id]&&msAtt.mode!=="exam")return;
msAtt.answers[q.id]=l;msPersistActive();msPaint()}
function msRecord(q,sel){const p=S.msqbank.progress[q.id]||{attempts:0,correct:0,incorrect:0};
p.attempts++;const ok=sel===q.answer;if(ok)p.correct++;else p.incorrect++;
p.lastResult=ok?"correct":"incorrect";p.lastAt=Date.now();p.subject=q.subject;p.topic=q.topic;p.category=q.category;
S.msqbank.progress[q.id]=p}
function msSubmit(){const q=msCur();const sel=msAtt.answers[q.id];
if(!sel)return toast("Select an option first.");
if(!msAtt.submitted[q.id]){msAtt.submitted[q.id]=1;msRecord(q,sel)}
msPersistActive();const box=$("#msExpBox");
if(box&&!box.innerHTML){const eimgs=(q.eImages||[]).map(u=>`<img class="qimg" src="${esc(u)}" alt="Explanation image" loading="lazy" onclick="zoomImg(this.src)">`).join("");
box.innerHTML=`<div class="card" style="background:rgba(13,148,136,.08)"><h3>${sel===q.answer?"✅ Correct":"❌ Incorrect"} — Correct answer: ${esc(q.answer)}</h3>
<div>${msSanitize(q.explanation)||'<p class="mut">No explanation in source.</p>'}</div>${eimgs}</div>`}
const sw=$("#msSubmitWrap");if(sw)sw.innerHTML="";msPaint()}
function msNav(d){msAtt.idx=Math.min(msAtt.ids.length-1,Math.max(0,msAtt.idx+d));msAtt.visited=msAtt.visited||{};msAtt.visited[msAtt.ids[msAtt.idx]]=true;msPersistActive();vMsAttempt();window.scrollTo(0,0)}
function msGoto(i){msAtt.idx=i;msAtt.visited=msAtt.visited||{};msAtt.visited[msAtt.ids[msAtt.idx]]=true;msPersistActive();vMsAttempt();window.scrollTo(0,0)}
function msBookmark(){const q=msCur();
if(S.msqbank.bookmarks[q.id])delete S.msqbank.bookmarks[q.id];
else S.msqbank.bookmarks[q.id]={at:Date.now(),subject:q.subject,topic:q.topic};
msSave();vMsAttempt()}
function msMark(){const q=msCur();msAtt.marked[q.id]=!msAtt.marked[q.id];msPersistActive();msPaint()}
function msReport(){const q=msCur();const why=prompt("Report this question — what is wrong? (saved for admin review)");
if(why===null)return;S.msqbank.reports[q.id]={why,at:Date.now(),topic:q.topic};msSave();toast("Report saved ✓")}
function msExit(){msPersistActive();clearInterval(msTimer);view="msqbank";msTab="dash";render()}
function msFinish(auto){if(!msAtt)return;clearInterval(msTimer);
let cor=0,inc=0;msAtt.ids.forEach(id=>{const q=MS_Q[id];if(!q)return;const sel=msAtt.answers[id];
if(sel){if(msAtt.mode==="exam"&&!msAtt.submitted[id]){msAtt.submitted[id]=1;msRecord(q,sel)}
if(sel===q.answer)cor++;else inc++}});
const total=msAtt.ids.length,un=total-cor-inc;
const rec={id:uid(),name:msAtt.name,mode:msAtt.mode,at:Date.now(),total,correct:cor,incorrect:inc,
unattempted:un,accuracy:(cor+inc)?Math.round(cor/(cor+inc)*100):0,ids:msAtt.ids.slice(),
answers:{...msAtt.answers}};
S.msqbank.history.push(rec);S.msqbank.sessions=S.msqbank.sessions||{};S.msqbank.sessionDone=S.msqbank.sessionDone||{};
if(msAtt.key){delete S.msqbank.sessions[msAtt.key];S.msqbank.sessionDone[msAtt.key]=Date.now()}
S.msqbank.active=sessRecent(S.msqbank.sessions)[0]||null;msSave();
window.__msLastResult=rec;msAtt=null;view="msResults";render()}
function vMsResults(){const r=window.__msLastResult;
if(!r){view="msqbank";return vMsqbank()}
$("#app").innerHTML=`<h1>📊 MSqbank Result</h1><div class="card"><h2>${esc(r.name)}</h2>
<div class="grid g4">${[["Score",r.correct+"/"+r.total],["Accuracy",r.accuracy+"%"],["Correct",r.correct],["Incorrect",r.incorrect],["Unattempted",r.unattempted]]
.map(x=>`<div class="card" style="margin:0"><div class="mut small">${x[0]}</div><div class="stat">${x[1]}</div></div>`).join("")}</div>
<div class="row" style="margin-top:14px"><button class="btn" onclick="go('msqbank')">Back to MSqbank</button>
<button class="btn grey" onclick="msTab='history';go('msqbank')">Test History</button></div></div>
<div class="card"><h2>Review</h2>${r.ids.map((id,i)=>{const q=MS_Q[id];if(!q)return"";
const sel=r.answers[id];return `<details><summary>Q${i+1} · ${sel?(sel===q.answer?"✅ Correct":"❌ Incorrect"):"⏭ Unattempted"} · ${esc(q.topic)}</summary>
<div style="margin-top:8px">${q.raw?msSanitize(q.raw):esc(q.text)}
${(q.qImages||[]).map(u=>`<img class="qimg" src="${esc(u)}" loading="lazy" onclick="zoomImg(this.src)">`).join("")}
${q.options.map(o=>`<p class="${o.label===q.answer?"pill ok":sel===o.label?"pill err":""}"><b>${o.label}.</b> ${esc(o.text)}${o.label===q.answer?" ✓":""}${sel===o.label?" (your answer)":""}</p>`).join("")}
<div>${msSanitize(q.explanation)}</div>
${(q.eImages||[]).map(u=>`<img class="qimg" src="${esc(u)}" loading="lazy" onclick="zoomImg(this.src)">`).join("")}</div></details>`}).join("")}</div>`}
function msAdminHtml(){if(!(window.__cbqAdmin&&adminOK)||!MS_MAN)return"";
const reps=Object.entries(S.msqbank.reports);
return `<div class="card"><h2>🛠️ Admin · MSqbank</h2>
<p class="mut small">Imported ${MS_MAN.total} questions · ${MS_MAN.unique} unique · ${MS_MAN.duplicates} duplicate entries kept with original test mapping · ${MS_MAN.tests} tests · ${MS_MAN.subjects.length} subject groups · missing explanations ${MS_MAN.missingExplanation} · answer-only explanations ${MS_MAN.minimalExplanation} · question images ${MS_MAN.questionImages} · explanation images ${MS_MAN.explanationImages}.</p>
<p class="mut small">Validation: every question has 4 options and exactly 1 correct answer in source. Editing/deletion below are local overrides on this device (hosted bank is static on free hosting); re-run tools/convert_msqbank.py and push data to change the hosted bank for everyone. Future HTML imports: convert with the same tool, push new parts + manifest.</p>
<p><b>Reports (${reps.length}):</b> ${reps.length?reps.map(([id,r])=>esc(r.topic)+": "+esc(r.why)).join(" · "):"none"}</p>
<div class="row"><input id="msAdminQid" placeholder="Question ID (ms_…)" style="flex:1;min-width:200px">
<button class="btn grey sm" onclick="msAdminEdit()">Edit explanation (local)</button>
<button class="btn red sm" onclick="msAdminDelete()">Delete (local)</button>
<button class="btn grey sm" onclick="S.msqbank.overrides={};S.msqbank.deleted={};msSave();toast('Local overrides cleared');vMsqbank()">Clear overrides</button></div></div>`}
async function msAdminEdit(){const id=($("#msAdminQid")||{}).value.trim();if(!id)return toast("Enter question ID.");
if(!await msEnsureAll())return;const q=MS_Q[id];if(!q)return toast("Question not found.");
const v=prompt("Explanation (HTML allowed):",q.explanation||"");if(v===null)return;
S.msqbank.overrides[id]={...(S.msqbank.overrides[id]||{}),explanation:v};msSave();toast("Saved local override ✓")}
function msAdminDelete(){const id=($("#msAdminQid")||{}).value.trim();if(!id)return toast("Enter question ID.");
if(!confirm("Hide this MSqbank question on this device?"))return;
S.msqbank.deleted[id]=1;msSave();toast("Deleted locally ✓");vMsqbank()}

/* ---------- Theme + init ---------- */
function toggleTheme(){document.body.classList.toggle("dark");
S.settings.theme=document.body.classList.contains("dark")?"dark":"light";save();
$("#themeBtn").textContent=document.body.classList.contains("dark")?"☀️":"🌙"}
$("#themeBtn").addEventListener("click",toggleTheme);
(async function init(){if(S.settings.theme==="dark"){document.body.classList.add("dark");$("#themeBtn").textContent="☀️"}
render();initFirebase();loadQuizIndex();
try{const sp=new URLSearchParams(location.search);const qc=sp.get("quiz");
if(qc)setTimeout(()=>openPrivateQuiz(qc.trim().toUpperCase()),800);
const mc=sp.get("module"),md=sp.get("moduledata");
if(mc||md){pendingShare=md?("moduledata="+md):mc.trim().toUpperCase();
setTimeout(()=>checkPendingShare(),600)}}catch(e){}
$("#syncBadge").textContent="☁️ Login to sync"})();
