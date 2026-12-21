# Builds src/web.html (Supabase version for Vercel) from src/app.html (claude.ai version).
import re,sys,os
D=os.path.dirname(os.path.abspath(__file__))
s=open(D+'/app.html').read()
def rep(a,b,count=1):
    global s
    n=s.count(a)
    assert n==count, (n,a[:80])
    s=s.replace(a,b)
def cut(start,end,new):
    global s
    i=s.index(start);j=s.index(end,i)
    s=s[:i]+new+s[j:]

# ---- head: supabase client + config
rep('<style>','<script src="supabase.js"></script>\n<script src="config.js"></script>\n<script src="qrcode.js"></script>\n<style>')

# ---- login card: real email/password (as in the Stitch design)
INP='w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary text-body-md'
card=f'''<section class="bg-light-surface border border-light-outline-variant rounded-xl p-8 flex flex-col gap-6">
          <div class="flex flex-col gap-1">
            <h2 class="font-headline text-headline-md text-light-on-surface" id="gTitle">כניסה לחשבון</h2>
            <p class="font-body text-body-md text-light-on-surface-variant" id="gSub">התחברו כדי לצפות במסמכים ובאחריות של הבית</p>
          </div>
          <div id="qrBox" class="hidden lg:flex items-center gap-5 p-4 rounded-lg bg-light-primary-soft">
            <div id="qrImg" class="shrink-0 w-[148px] h-[148px] rounded-md bg-white p-1.5 grid place-items-center text-light-outline"><span class="material-symbols-outlined text-[32px] animate-pulse" aria-hidden="true">qr_code_2</span></div>
            <div class="flex flex-col gap-1.5">
              <p class="font-label text-label-lg text-light-on-primary-soft">כניסה מהירה עם הטלפון</p>
              <ol class="list-decimal pr-4 flex flex-col gap-0.5 font-body text-label-md text-light-on-surface-variant"><li>פותחים את המצלמה בטלפון</li><li>סורקים את הקוד</li><li>מאשרים בזיהוי פנים</li></ol>
              <p id="qrState" class="font-body text-label-sm text-light-on-surface-variant" aria-live="polite"></p>
            </div>
          </div>
          <button type="button" id="faceBtn" class="lg:hidden w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-md bg-light-primary-soft text-light-on-primary-soft hover:bg-light-secondary-container transition-colors duration-state-change">
            <span class="material-symbols-outlined text-[22px]" aria-hidden="true">qr_code_scanner</span>
            <span class="font-label text-label-lg">כניסה עם זיהוי פנים</span>
          </button>
          <button type="button" id="googleBtn" class="w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change">
            <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            <span class="font-label text-label-lg">המשך עם Google</span>
          </button>
          <div class="flex items-center gap-3"><div class="h-px flex-1 bg-light-outline-variant"></div><span class="font-body text-label-sm text-light-outline">או באמצעות אימייל</span><div class="h-px flex-1 bg-light-outline-variant"></div></div>
          <form id="loginForm" class="flex flex-col gap-4" novalidate>
            <label id="nameWrap" class="flex flex-col gap-1.5" hidden><span class="font-label text-label-lg text-light-on-surface">שם מלא</span><input id="gFull" type="text" autocomplete="name" placeholder="איך לקרוא לכם?" class="{INP}"></label>
            <label class="flex flex-col gap-1.5"><span class="font-label text-label-lg text-light-on-surface">כתובת אימייל</span><input id="gEmail" type="email" autocomplete="email" placeholder="name@example.com" class="{INP}"></label>
            <label class="flex flex-col gap-1.5" id="passWrap"><div class="flex items-center justify-between"><span class="font-label text-label-lg text-light-on-surface">סיסמה</span><button type="button" id="forgotBtn" class="font-label text-label-md text-light-primary hover:underline">שכחתי סיסמה?</button></div><input id="gPass" type="password" autocomplete="current-password" placeholder="הזינו סיסמה" class="{INP}"></label>
            <p id="gErr" role="alert" class="font-label text-label-md text-light-error min-h-[16px]"></p>
            <button type="submit" id="enterBtn" class="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60"><span class="font-label text-label-lg" id="enterTxt">כניסה ל-DocuHome</span></button>
            <p class="font-body text-body-md text-light-on-surface-variant text-center"><span id="swTxt">אין לכם חשבון?</span> <button type="button" id="swBtn" class="font-label text-label-lg text-light-primary hover:underline">הרשמה</button></p>
          </form>
        </section>'''
cut('<section class="bg-light-surface border border-light-outline-variant rounded-xl p-8 flex flex-col gap-6">','</div>\n      <div class="lg:col-span-7',card+'\n      ')

# ---- files: signed URLs from Supabase Storage
rep('const fileUrl=f=>f.data||("/_blob/"+encodeURIComponent(f.id));','let urls={};\nconst fileUrl=f=>f.path?(urls[f.path]||""):(f.data||"");')
rep('const aiOn=()=>!!(sample&&aiLim&&aiLim.images);','const aiOn=()=>window.DOCUHOME_CONFIG.ai!==false; // AI scan runs in the Supabase Edge Function "scan" (Gemini)')
rep('aiLim.images.maxCount||4','3',2)
rep('const AIERR={','const AIERR={not_setup:"סריקת ה-AI עוד לא הופעלה בשרת. אפשר למלא את הפרטים ידנית.",no_key:"סריקת ה-AI עוד לא הופעלה בשרת (חסר מפתח Gemini). אפשר למלא את הפרטים ידנית.",bad_key:"מפתח ה-Gemini לא תקין. אפשר למלא את הפרטים ידנית.",no_model:"מודל ה-AI לא זמין כרגע. אפשר למלא את הפרטים ידנית.",not_signed_in:"צריך להתחבר מחדש כדי לסרוק.",')
rep('rate_limited:"יותר מדי בקשות כרגע. נסו שוב בעוד כמה דקות."','rate_limited:"מכסת הסריקות החינמית נגמרה כרגע. מלאו את הפרטים ידנית או נסו שוב מאוחר יותר (המכסה מתחדשת כל יום)."')

# ---- storage layer
cut('/* ---------- storage ---------- */','/* ---------- nav ---------- */',r'''/* ---------- storage (Supabase) ---------- */
const SB=window.supabase.createClient(window.DOCUHOME_CONFIG.url,window.DOCUHOME_CONFIG.key,{auth:{flowType:"pkce",persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,experimental:{passkey:true}}});
let me=null;
function loadLocal(){}
async function signAll(list){const paths=[...new Set(list.flatMap(i=>(i.files||[]).map(f=>f.path)).filter(p=>p&&!urls[p]))];if(!paths.length)return;const{data}=await SB.storage.from("docs").createSignedUrls(paths,60*60*24);(data||[]).forEach(d=>{if(d.signedUrl&&d.path)urls[d.path]=d.signedUrl})}
async function loadAll(){
 const[a,b]=await Promise.all([SB.from("items").select("id,data"),SB.from("settings").select("data").maybeSingle()]);
 if(a.error)throw a.error;
 items=(a.data||[]).map(r=>({...r.data,id:r.id}));settings=(b.data&&b.data.data)||{};
 try{await signAll(items)}catch(e){}
 lastSync=new Date();
}
async function persist(it){
 it.updated=Date.now();const data=JSON.parse(JSON.stringify(it));delete data.id;
 const{error}=await SB.from("items").upsert({id:it.id,data,updated_at:new Date().toISOString()});
 if(error)throw error;
 const i=items.findIndex(x=>x.id===it.id);if(i>=0)items[i]=it;else items.push(it);
 lastSync=new Date();try{await signAll([it])}catch(e){}render();
}
async function removeItem(id){
 const it=items.find(x=>x.id===id);
 const{error}=await SB.from("items").delete().eq("id",id);if(error)throw error;
 const paths=(it&&it.files||[]).map(f=>f.path).filter(Boolean);if(paths.length)SB.storage.from("docs").remove(paths).catch(()=>{});
 items=items.filter(x=>x.id!==id);render();
}
async function saveSettings(){const{error}=await SB.from("settings").upsert({user_id:uid,data:JSON.parse(JSON.stringify(settings)),updated_at:new Date().toISOString()});if(error)throw error;render()}
const newId=()=>"i"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

''')

# ---- uploads: compress images (~200KB) and store in the private bucket
old_up=s[s.index('async function upload(fs){'):s.index('async function analyze(')]
s=s.replace(old_up,r'''async function upload(fs){
 const out=[];
 for(const f of fs){
  try{
   const im=f.type.startsWith("image/"),pdf=f.type==="application/pdf";
   if(!im&&!pdf){toast("אפשר להעלות רק תמונות או PDF");continue}
   let blob=f,type=f.type;
   if(im){blob=await shrink(f,1600,.72);if(blob.size>260e3)blob=await shrink(f,1200,.6);type="image/jpeg"}
   else if(f.size>8e6){toast("קובץ ה-PDF גדול מדי (עד 8MB)");continue}
   const path=uid+"/"+Date.now().toString(36)+Math.random().toString(36).slice(2,7)+(im?".jpg":".pdf");
   const{error}=await SB.storage.from("docs").upload(path,blob,{contentType:type,upsert:false});
   if(error)throw error;
   const{data}=await SB.storage.from("docs").createSignedUrl(path,60*60*24);if(data&&data.signedUrl)urls[path]=data.signedUrl;
   let aiBlob=null;
   if(aiOn()){try{aiBlob=im?await shrink(f,2000,.85):await pdfToImage(f)}catch(e){}}
   out.push({entry:{path,name:f.name,type,size:blob.size},aiBlob});
  }catch(e){toast("לא הצלחתי להעלות את "+f.name+(e&&e.message?": "+e.message:""))}
 }
 return out;
}
''')

# ---- AI agent: send the images to the "scan" Edge Function
old_an=s[s.index('async function analyze('):s.index('const AIERR=')]
s=s.replace(old_an,r'''async function analyze(blobs,known){
 const images=[];for(const b of blobs){const d=await toData(b);images.push({mime:d.slice(5,d.indexOf(";")),data:d.slice(d.indexOf(",")+1)})}
 aiCtl=new AbortController();
 try{
  const{data,error}=await SB.functions.invoke("scan",{body:{images,known,today:ymd(today())},signal:aiCtl.signal});
  if(aiCtl.signal.aborted)throw{code:"cancelled"};
  if(error){let code="";try{code=(await error.context.json()).error||""}catch(e){}
   const st=error.context&&error.context.status;if(!code&&(st===404||error.name==="FunctionsFetchError"||error.name==="FunctionsRelayError"))code="not_setup";throw{code}}
  return data&&data.result;
 }finally{aiCtl=null}
}
''')

# ---- scan page note
rep('סריקת ה-AI זמינה רק כשהאתר פתוח דרך claude.ai. אפשר להעלות את הקבלה ולמלא את הפרטים ידנית.','סריקת AI אוטומטית תחובר בשלב הבא. בינתיים העלו את הקבלה ומלאו את הפרטים ידנית, והקבלה תישמר עם המוצר.')

# ---- settings: password change instead of PIN
i=s.index(' const sec2=`<form id="pinForm"');j=s.index('\n',i)
s=s[:i]+''' const sec2=`<form id="pwForm" class="flex flex-col gap-4"><div class="grid grid-cols-1 md:grid-cols-2 gap-4"><label class="flex flex-col gap-1.5"><span class="${LBL}">סיסמה חדשה (לפחות 8 תווים)</span><input name="p1" type="password" autocomplete="new-password" class="${INP}"></label><label class="flex flex-col gap-1.5"><span class="${LBL}">שוב, לאימות</span><input name="p2" type="password" autocomplete="new-password" class="${INP}"></label></div><p id="pinErr" class="font-label text-label-md text-light-error"></p><div><button class="${BTN1}"><span class="font-label text-label-lg">עדכון סיסמה</span></button></div></form>`;'''+s[j:]
rep('sec("lock","קוד כניסה אישי","",sec2)','sec("lock","סיסמה","",sec2)+sec("face","כניסה עם זיהוי פנים",settings.faceOnly?"זיהוי פנים פעיל: אפשר להיכנס בסריקת QR בטלפון, וגם עם מייל וסיסמה כרגיל.":"מגדירים פעם אחת, ומאז אפשר להיכנס גם בסריקת QR בטלפון ואישור בזיהוי פנים, בלי להקליד סיסמה.",settings.faceOnly?`<div class="flex flex-wrap items-center gap-3"><span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container">${ic("verified_user",15)}<span class="font-label text-label-md">זיהוי פנים פעיל</span></span><button type="button" data-act="addpasskey" class="${BTN2}">${ic("add",18)}<span class="font-label text-label-lg">הוספת טלפון נוסף</span></button></div>`:`<ol class="list-decimal pr-5 flex flex-col gap-1 font-body text-body-md text-light-on-surface-variant"><li>לוחצים על הכפתור למטה.</li><li>בחלון שנפתח בוחרים <strong>טלפון או טאבלט</strong> (iPhone, iPad או Android).</li><li>סורקים את ה-QR במצלמה של הטלפון ומאשרים בזיהוי פנים. הטלפון שומר את המפתח.</li></ol><div><button type="button" data-act="addpasskey" class="${BTN1}">${ic("add",20)}<span class="font-label text-label-lg">הגדרת זיהוי פנים</span></button></div>`)')
rep('const p=settings.profile||{};const nm=p.name||meName||"";','const p={email:me&&me.email,...(settings.profile||{})};const nm=p.name||meName||"";')
i=s.index(' else if(f.id==="pinForm")');j=s.index('\n',i)
s=s[:i]+''' else if(f.id==="pwForm"){e.preventDefault();const a=f.p1.value,b=f.p2.value;if(a.length<8){$("#pinErr").textContent="הסיסמה צריכה להיות לפחות 8 תווים";return}if(a!==b){$("#pinErr").textContent="הסיסמאות לא זהות";return}const{error}=await SB.auth.updateUser({password:a});if(error){$("#pinErr").textContent=authErr(error)}else{f.reset();$("#pinErr").textContent="";toast("הסיסמה עודכנה")}}'''+s[j:]
rep(''' else if(a==="rmdoc"){const n=+t.dataset.n;$("#dlg").close();await patchItem(c=>{c.files.splice(n,1)});toast("המסמך הוסר")}''',''' else if(a==="rmdoc"){const n=+t.dataset.n;$("#dlg").close();const f=curItem().files[n];await patchItem(c=>{c.files.splice(n,1)});if(f&&f.path)SB.storage.from("docs").remove([f.path]).catch(()=>{});toast("המסמך הוסר")}''')
rep(''' else if(a==="pinoff")''',''' else if(a==="addpasskey"){setupFace()}
 else if(a==="pinoff")''')
rep(''' if(a==="logout"){$("#app").hidden=true;$("#gate").hidden=false;$("#pinIn").value="";updateGate();window.scrollTo(0,0)}''',''' if(a==="logout"){await SB.auth.signOut();showGate()}''')
rep('$("#uMail").textContent=p.email||(uid?"מחובר דרך Claude":"שמירה בדפדפן")','$("#uMail").textContent=(me&&me.email)||p.email||""')

# ---- login gate + start
cut('/* ---------- login gate ---------- */','</script>',r'''/* ---------- login (Supabase Auth) ---------- */
let gmode="login",loginVia=/[?&]code=/.test(location.search)?"link":null;
/* ---------- QR login (like WhatsApp Web): the computer shows a QR, the phone approves with Face ID ---------- */
const QR_IN=(location.hash.match(/^#qr=([A-Za-z0-9_-]{20,})$/)||[])[1]||null;
const CAP_IN=(location.hash.match(/^#cap=([A-Za-z0-9_-]{20,})$/)||[])[1]||null;
if(QR_IN||CAP_IN)history.replaceState(null,"",location.pathname);
const rnd=()=>{const b=crypto.getRandomValues(new Uint8Array(24));return btoa(String.fromCharCode(...b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
let qrCode=null,qrPoll=null,qrTimer=null,qrMade=0,qrBusy=false;
const wide=()=>matchMedia("(min-width:1024px)").matches;
async function qrNew(){
 if(QR_IN||!wide()||$("#gate").hidden)return;
 const code=rnd(),poll=rnd();
 const{error}=await SB.rpc("qr_start",{p_code:code,p_poll:poll});
 if(error){$("#qrImg").innerHTML='<span class="material-symbols-outlined text-[32px]" aria-hidden="true">qr_code_2</span>';$("#qrState").textContent="הכניסה עם QR עוד לא הופעלה במסד הנתונים";qrCode=null;return}
 qrCode=code;qrPoll=poll;qrMade=Date.now();
 const q=qrcode(0,"M");q.addData(location.origin+location.pathname+"#qr="+code);q.make();
 $("#qrImg").innerHTML=q.createSvgTag({cellSize:4,margin:1,scalable:true});
 $("#qrImg svg").setAttribute("aria-label","קוד QR לכניסה עם הטלפון");
 $("#qrState").textContent="";
}
async function qrTick(){
 if(QR_IN||$("#gate").hidden||document.hidden||!wide()||qrBusy)return;
 if(!qrCode||Date.now()-qrMade>150000){qrBusy=true;try{await qrNew()}finally{qrBusy=false}return}
 const{data}=await SB.rpc("qr_take",{p_code:qrCode,p_poll:qrPoll});
 if(data){qrCode=null;$("#qrState").textContent="אושר בטלפון, נכנסים…";loginVia="qr";
  const{error}=await SB.auth.refreshSession({refresh_token:data});
  if(error){gMsg("הכניסה מהטלפון נכשלה. נסו לסרוק שוב");$("#qrState").textContent=""}}
}
function qrStart(){if(!qrTimer)qrTimer=setInterval(qrTick,2000);qrTick()}
/* ---------- add a document: from the computer, or take a photo with the phone (QR) ---------- */
let capDirect=false,capTimer=null;
document.addEventListener("click",e=>{
 const lab=e.target.closest&&e.target.closest("label"),inp=lab&&lab.querySelector("input[type=file][data-up]");
 if(!inp||capDirect||!wide()||!uid)return;
 e.preventDefault();e.stopPropagation();capChoose(inp);
},true);
function capChoose(inp){
 const opt=(id,icon,t,sub)=>`<button type="button" id="${id}" class="flex-1 flex flex-col items-center gap-3 p-6 rounded-lg border border-light-outline-variant bg-light-surface hover:border-light-primary hover:bg-light-primary-soft transition-colors duration-state-change"><span class="w-14 h-14 rounded-full bg-light-primary-soft text-light-on-primary-soft flex items-center justify-center">${ic(icon,26)}</span><span class="font-title text-title-md text-light-on-surface">${t}</span><span class="font-body text-label-md text-light-on-surface-variant">${sub}</span></button>`;
 dialog("איך להוסיף את המסמך?",`<div class="flex gap-4 min-w-[480px]">${opt("capPc","upload_file","העלאה מהמחשב","תמונה או PDF ששמורים במחשב")}${opt("capPhone","photo_camera","צילום בטלפון","סורקים קוד, מצלמים, והתמונה עולה לכאן לבד")}</div>`,"");
 $("#capPc").onclick=()=>{$("#dlg").close();capDirect=true;try{inp.click()}finally{capDirect=false}};
 $("#capPhone").onclick=()=>capPhoneShow(inp.dataset.up);
}
async function capPhoneShow(where){
 $("#dlg h2").textContent="צילום בטלפון";
 $("#dlg .p-6").innerHTML=`<div class="flex flex-col items-center gap-4 text-center min-w-[420px]"><div id="capQr" class="w-[200px] h-[200px] grid place-items-center bg-white rounded-md p-2 border border-light-outline-variant text-light-outline">${ic("qr_code_2",32)}</div><ol class="list-decimal pr-5 text-right flex flex-col gap-1 font-body text-body-md text-light-on-surface-variant"><li>סורקים את הקוד עם המצלמה של הטלפון</li><li>מצלמים את המסמך</li><li>התמונה מופיעה כאן לבד וה-AI ממלא את הפרטים</li></ol><p id="capState" class="font-label text-label-md text-light-primary" aria-live="polite">ממתין לתמונה מהטלפון…</p></div>`;
 const code=rnd(),poll=rnd();
 const{error}=await SB.rpc("cap_start",{p_code:code,p_poll:poll});
 if(error){$("#capState").textContent="הצילום מהטלפון עוד לא הופעל במסד הנתונים";$("#capState").classList.replace("text-light-primary","text-light-error");return}
 const q=qrcode(0,"M");q.addData(location.origin+location.pathname+"#cap="+code);q.make();
 $("#capQr").innerHTML=q.createSvgTag({cellSize:4,margin:1,scalable:true});
 const t0=Date.now();clearInterval(capTimer);
 capTimer=setInterval(async()=>{
  if(!$("#dlg").open||Date.now()-t0>15*60e3){clearInterval(capTimer);return}
  const{data}=await SB.rpc("cap_take",{p_code:code,p_poll:poll});
  if(!data||!data.length)return;
  clearInterval(capTimer);$("#dlg").close();
  const files=data.map((p,i)=>{const bin=atob(p.data),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);return new File([u],"צילום-מהטלפון-"+(i+1)+".jpg",{type:p.mime})});
  toast("התמונה מהטלפון התקבלה");handleUpload(where,where==="scan"?files.slice(0,1):files);
 },2000);
}
/* phone side: camera page opened from the QR */
function capPhone(code){
 $("#gate").hidden=true;$("#app").hidden=true;
 document.body.insertAdjacentHTML("afterbegin",`<div id="capPage" class="min-h-screen bg-light-background text-light-on-background flex items-center justify-center p-5"><section class="w-full max-w-sm bg-light-surface border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5 text-center">
  <span class="material-symbols-outlined text-[48px] text-light-primary mx-auto" aria-hidden="true">receipt_long</span>
  <div class="flex flex-col gap-1"><h1 class="font-headline text-headline-md text-light-on-surface">צילום מסמך ל-DocuHome</h1><p id="capSub" class="font-body text-body-md text-light-on-surface-variant">מצלמים את הקבלה, והיא עולה ישר למחשב</p></div>
  <label class="w-full inline-flex items-center justify-center gap-2 px-5 py-4 rounded-md bg-light-primary text-light-on-primary cursor-pointer"><input id="capFile" type="file" accept="image/*" capture="environment" class="sr-only"><span class="material-symbols-outlined text-[24px]" aria-hidden="true">photo_camera</span><span id="capBtn" class="font-label text-label-lg">צילום המסמך</span></label>
  <p class="font-body text-label-sm text-light-on-surface-variant">טיפ: מניחים את הקבלה על משטח כהה, באור טוב, ומצלמים מלמעלה.</p>
  <p id="capMsg" role="alert" class="font-label text-label-md text-light-primary min-h-[16px]"></p>
 </section></div>`);
 const msg=(t,ok)=>{const e=$("#capMsg");e.textContent=t;e.classList.toggle("text-light-error",!ok);e.classList.toggle("text-light-primary",!!ok)};
 $("#capFile").addEventListener("change",async e=>{
  const f=e.target.files[0];e.target.value="";if(!f)return;
  msg("שולח למחשב…",true);
  try{
   let b=await shrink(f,1800,.82);if(b.size>1.2e6)b=await shrink(f,1400,.7);
   const d=await toData(b);
   const{data,error}=await SB.rpc("cap_send",{p_code:code,p_mime:"image/jpeg",p_data:d.slice(d.indexOf(",")+1)});
   if(error||!data){msg("הקוד פג תוקף. במחשב לוחצים שוב על \"צילום בטלפון\" וסורקים מחדש");return}
   msg("נשלח למחשב ✓ אפשר להסתכל על המסך",true);$("#capBtn").textContent="צילום מסמך נוסף";$("#capSub").textContent="רוצים להוסיף עוד מסמך? במחשב לוחצים שוב על צילום בטלפון.";
  }catch(x){msg("לא הצלחתי לשלוח את התמונה. נסו שוב")}
 });
}
/* phone side: opened from the QR */
function qrPhone(code){
 $("#gate").hidden=true;$("#app").hidden=true;
 document.body.insertAdjacentHTML("afterbegin",`<div id="qrApprove" class="min-h-screen bg-light-background text-light-on-background flex items-center justify-center p-5"><section class="w-full max-w-sm bg-light-surface border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5 text-center">
  <span class="material-symbols-outlined text-[48px] text-light-primary mx-auto" aria-hidden="true">computer</span>
  <div class="flex flex-col gap-1"><h1 class="font-headline text-headline-md text-light-on-surface">כניסה ל-DocuHome במחשב</h1><p class="font-body text-body-md text-light-on-surface-variant">מאשרים כאן, והמחשב נכנס לחשבון שלכם</p></div>
  <button type="button" id="qaFace" class="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary"><span class="material-symbols-outlined text-[22px]" aria-hidden="true">face</span><span class="font-label text-label-lg">אישור עם זיהוי פנים</span></button>
  <details class="text-right"><summary class="font-label text-label-md text-light-primary cursor-pointer text-center">עוד לא הגדרתם זיהוי פנים? אישור עם אימייל וסיסמה</summary>
   <form id="qaForm" class="flex flex-col gap-3 mt-3"><input id="qaEmail" type="email" autocomplete="email" placeholder="אימייל" class="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md"><input id="qaPass" type="password" autocomplete="current-password" placeholder="סיסמה" class="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md"><button type="submit" class="w-full px-5 py-3 rounded-md border border-light-outline-variant font-label text-label-lg text-light-on-surface">אישור</button></form></details>
  <p id="qaMsg" role="alert" class="font-label text-label-md text-light-error min-h-[16px]"></p>
 </section></div>`);
 const C=window.supabase.createClient(window.DOCUHOME_CONFIG.url,window.DOCUHOME_CONFIG.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:"dh-qr",experimental:{passkey:true}}});
 const msg=(t,ok)=>{const e=$("#qaMsg");e.textContent=t;e.classList.toggle("text-light-error",!ok);e.classList.toggle("text-light-primary",!!ok)};
 async function approve(session,viaPw){
  const{data,error}=await C.rpc("qr_approve",{p_code:code,p_refresh:session.refresh_token});
  if(error||!data){msg("הקוד פג תוקף. רעננו את דף הכניסה במחשב וסרקו שוב");return}
  const box=$("#qrApprove section");
  box.innerHTML=`<span class="material-symbols-outlined text-[56px] text-light-primary mx-auto" aria-hidden="true">check_circle</span><h1 class="font-headline text-headline-md text-light-on-surface">המחשב נכנס לחשבון ✓</h1><p class="font-body text-body-md text-light-on-surface-variant">אפשר לסגור את הדף הזה.</p>`+(viaPw&&window.PublicKeyCredential?`<button type="button" id="qaReg" class="w-full px-5 py-3 rounded-md bg-light-primary-soft text-light-on-primary-soft font-label text-label-lg">להגדיר זיהוי פנים בטלפון הזה לפעם הבאה</button><p id="qaMsg" class="font-label text-label-md min-h-[16px]"></p>`:"");
  const rb=$("#qaReg");if(rb)rb.onclick=async()=>{const{error}=await C.auth.registerPasskey();if(error){msg(pkErr(error));return}rb.remove();msg("זיהוי פנים הוגדר. בפעם הבאה רק סורקים ומאשרים",true)};
 }
 $("#qaFace").onclick=async()=>{
  if(!window.PublicKeyCredential){msg("הדפדפן בטלפון לא תומך בזיהוי פנים. אשרו עם אימייל וסיסמה");return}
  msg("");const{data,error}=await C.auth.signInWithPasskey();
  if(error||!data||!data.session){msg(error?pkErr(error):"האישור נכשל. נסו שוב");return}
  approve(data.session,false);
 };
 $("#qaForm").addEventListener("submit",async e=>{e.preventDefault();
  const{data,error}=await C.auth.signInWithPassword({email:$("#qaEmail").value.trim(),password:$("#qaPass").value});
  if(error){msg(authErr(error));return}approve(data.session,true);
 });
}
function authErr(e){const m=String(e&&e.message||"");
 if(/Invalid login credentials/i.test(m))return"האימייל או הסיסמה לא נכונים";
 if(/Email not confirmed/i.test(m))return"צריך לאשר את כתובת האימייל. בדקו את תיבת הדואר (גם בספאם)";
 if(/already registered|already been registered/i.test(m))return"כבר יש חשבון עם האימייל הזה. נסו להתחבר";
 if(/Password should be at least|weak/i.test(m))return"הסיסמה קצרה מדי. לפחות 8 תווים";
 if(/rate limit|too many/i.test(m))return"יותר מדי ניסיונות. נסו שוב בעוד כמה דקות";
 if(/valid email|invalid format/i.test(m))return"כתובת האימייל לא תקינה";
 return m||"משהו השתבש. נסו שוב";}
function setMode(m){gmode=m;const su=m==="signup";
 $("#gTitle").textContent=su?"יצירת חשבון":"כניסה לחשבון";
 $("#gSub").textContent=su?"נרשמים פעם אחת, והמסמכים נשמרים בענן":"התחברו כדי לצפות במסמכים ובאחריות של הבית";
 $("#nameWrap").hidden=!su;$("#forgotBtn").hidden=su;
 $("#gPass").autocomplete=su?"new-password":"current-password";$("#gPass").placeholder=su?"לפחות 8 תווים":"הזינו סיסמה";
 $("#enterTxt").textContent=su?"יצירת חשבון":"כניסה ל-DocuHome";
 $("#swTxt").textContent=su?"כבר יש לכם חשבון?":"אין לכם חשבון?";$("#swBtn").textContent=su?"כניסה":"הרשמה";
 $("#gErr").textContent="";$("#gErr").classList.replace("text-light-primary","text-light-error");}
function gMsg(t,ok){const e=$("#gErr");e.textContent=t;e.classList.toggle("text-light-primary",!!ok);e.classList.toggle("text-light-error",!ok)}
function updateGate(){}
function showGate(){if(QR_IN||CAP_IN)return;items=[];settings={};uid=null;me=null;urls={};$("#app").hidden=true;$("#gate").hidden=false;$("#gPass").value="";window.scrollTo(0,0);qrCode=null;qrStart()}
async function startSession(session){
 me=session.user;uid=me.id;meName=(me.user_metadata&&me.user_metadata.full_name)||"";
 $("#enterBtn").disabled=true;gMsg("טוען את המסמכים שלך…",true);
 try{await loadAll()}catch(e){gMsg("לא הצלחתי לטעון את הנתונים: "+(e.message||""));$("#enterBtn").disabled=false;return}
 if(meName&&!(settings.profile&&settings.profile.name)){settings.profile={...(settings.profile||{}),name:meName,email:me.email};saveSettings().catch(()=>{})}
 $("#enterBtn").disabled=false;gMsg("");
 $("#gate").hidden=true;$("#app").hidden=false;setRoute();
 if(loginVia==="password"&&!settings.faceOnly&&!(settings.faceLater>Date.now())&&window.PublicKeyCredential)setTimeout(offerFace,700);
 loginVia=null;
}
function offerFace(){
 dialog("רוצים להיכנס מעכשיו עם זיהוי פנים?",`<p class="font-body text-body-lg">במקום סיסמה: בכל כניסה יופיע במחשב קוד QR, סורקים אותו בטלפון ומאשרים בזיהוי פנים.</p><ol class="list-decimal pr-5 flex flex-col gap-1 font-body text-body-md text-light-on-surface-variant"><li>לוחצים "כן, בואו נגדיר".</li><li>בחלון שנפתח בוחרים <strong>טלפון או טאבלט</strong>.</li><li>סורקים את ה-QR בטלפון ומאשרים בזיהוי פנים.</li></ol><p class="font-body text-label-md text-light-on-surface-variant">הסיסמה ממשיכה לעבוד, זו פשוט עוד דרך מהירה להיכנס.</p>`,"כן, בואו נגדיר",()=>setupFace());
 $("#dlg").addEventListener("close",()=>{if($("#dlg").returnValue!=="ok"){settings.faceLater=Date.now()+3*864e5;saveSettings().catch(()=>{})}},{once:true});
}
async function setupFace(){
 if(!window.PublicKeyCredential){toast("הדפדפן הזה לא תומך בזיהוי פנים");return}
 toast("בחלון שנפתח בחרו בטלפון וסרקו את ה-QR");
 const{error}=await SB.auth.registerPasskey();
 if(error){toast(pkErr(error));return}
 settings.faceOnly=true;delete settings.faceLater;
 try{await saveSettings()}catch(e){}
 dialog("זיהוי הפנים הוגדר ✓",`<p class="font-body text-body-lg">מעכשיו אפשר להיכנס עם <strong>כניסה עם זיהוי פנים בטלפון</strong>.</p><p class="font-body text-body-md text-light-on-surface-variant">הכניסה עם מייל וסיסמה ממשיכה לעבוד כרגיל.</p>`,"");
}
$("#swBtn").onclick=()=>setMode(gmode==="login"?"signup":"login");
$("#quickEnter").onclick=()=>{setMode("login");$("#gEmail").focus()};
function pkErr(e){const m=String(e&&e.message||"");
 if(/NotAllowed|not allowed|timed out|cancel|abort/i.test(m))return"הכניסה בוטלה או שעבר הזמן. נסו שוב";
 if(/not support|WebAuthn/i.test(m))return"הדפדפן הזה לא תומך בכניסה עם זיהוי פנים. נסו Chrome, Safari או Edge מעודכנים";
 if(/disabled|not enabled/i.test(m))return"הכניסה עם זיהוי פנים עוד לא הופעלה ב-Supabase";
 if(/not found|no passkey|credential/i.test(m))return"לא מצאתי זיהוי פנים שמור לחשבון. היכנסו עם סיסמה והוסיפו אותו בהגדרות";
 return authErr(e)}
$("#faceBtn").onclick=async()=>{
 if(!window.PublicKeyCredential){gMsg("הדפדפן הזה לא תומך בכניסה עם זיהוי פנים");return}
 gMsg("בחלון שנפתח בחרו בטלפון, סרקו את ה-QR ואשרו בזיהוי פנים",true);
 loginVia="passkey";const{error}=await SB.auth.signInWithPasskey();
 if(error)gMsg(pkErr(error));
};
$("#googleBtn").onclick=()=>gMsg("כניסה עם Google תתווסף בהמשך. בינתיים התחברו עם אימייל וסיסמה.");
$("#forgotBtn").onclick=async()=>{const em=$("#gEmail").value.trim();if(!em){gMsg("כתבו קודם את כתובת האימייל");$("#gEmail").focus();return}
 const{error}=await SB.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});gMsg(error?authErr(error):"שלחנו לך אימייל עם קישור לאיפוס הסיסמה",!error)};
$("#loginForm").addEventListener("submit",async e=>{
 e.preventDefault();const em=$("#gEmail").value.trim(),pw=$("#gPass").value;
 if(!em||!pw){gMsg("מלאו אימייל וסיסמה");return}
 $("#enterBtn").disabled=true;gMsg("");
 if(gmode==="signup"){
  if(pw.length<8){gMsg("הסיסמה צריכה להיות לפחות 8 תווים");$("#enterBtn").disabled=false;return}
  loginVia="password";const{data,error}=await SB.auth.signUp({email:em,password:pw,options:{data:{full_name:$("#gFull").value.trim()},emailRedirectTo:location.origin+location.pathname}});
  $("#enterBtn").disabled=false;
  if(error){gMsg(authErr(error));return}
  if(data.session)return; // onAuthStateChange takes over
  gMsg("כמעט סיימנו! שלחנו לך אימייל אישור. לחצו על הקישור שבו וחזרו לכאן.",true);setMode("login");gMsg("שלחנו לך אימייל אישור. לחצו על הקישור שבו ואז התחברו.",true);
 }else{
  loginVia="password";const{error}=await SB.auth.signInWithPassword({email:em,password:pw});
  $("#enterBtn").disabled=false;if(error)gMsg(authErr(error));
 }
});
let started=null;
if(QR_IN)qrPhone(QR_IN);else if(CAP_IN)capPhone(CAP_IN);else qrStart();
SB.auth.onAuthStateChange((ev,session)=>{
 if(QR_IN||CAP_IN)return;
 // always start at the login screen: a session left from an earlier visit is closed on this device
 if(ev==="INITIAL_SESSION"&&session&&!/[?&]code=/.test(location.search)){setTimeout(()=>SB.auth.signOut({scope:"local"}),0);return}
 if(ev==="PASSWORD_RECOVERY"){setTimeout(()=>dialog("בחירת סיסמה חדשה",`<label class="flex flex-col gap-1.5"><span class="${LBL}">סיסמה חדשה (לפחות 8 תווים)</span><input name="np" type="password" autocomplete="new-password" class="${INP}"></label>`,"שמירה",async d=>{const v=d.querySelector("[name=np]").value;if(v.length<8){toast("לפחות 8 תווים");return}const{error}=await SB.auth.updateUser({password:v});toast(error?authErr(error):"הסיסמה עודכנה")}),0)}
 if(session&&session.user&&started!==session.user.id){started=session.user.id;setTimeout(()=>startSession(session),0)}
 if(ev==="SIGNED_OUT"){started=null;showGate()}
});
}
''')
open(D+'/web.html','w').write(s)
print("ok",len(s))
