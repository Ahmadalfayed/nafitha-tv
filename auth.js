// نافذة — حسابات مجانية: تسجيل، تفعيل بالبريد، دخول، خروج، نسيت كلمة السر
(()=>{
const API="https://clipkat.live/nafitha-api/api";
const $=s=>document.querySelector(s);
const TK="ntoken";let user=null,started=false,pendingEmail="";
const MSG={bad_username:"اسم المستخدم من ٣ إلى ٢٠ حرف (حروف وأرقام و _ و . فقط، بدون مسافات).",bad_email:"البريد الإلكتروني غير صحيح.",bad_password:"كلمة السر لازم تكون ٨ أحرف أو أكثر.",username_taken:"اسم المستخدم مأخوذ، جرّب اسم ثاني.",email_taken:"هذا البريد مسجّل من قبل. جرّب تسجيل الدخول أو «نسيت كلمة السر».",too_many:"محاولات كثيرة. انتظر شوي وجرّب مرة ثانية.",bad_credentials:"اسم المستخدم أو كلمة السر غير صحيحة.",bad_token:"الرابط منتهي أو مستخدم من قبل. اطلب رابط جديد.",mail_failed:"ما قدرنا نرسل رسالة التفعيل. جرّب مرة ثانية بعد شوي.",net:"تعذّر الاتصال بالخادم. تأكد من الإنترنت وجرّب مرة ثانية.",bad_request:"عبّي كل الحقول."};
async function api(path,body,token){
  try{const r=await fetch(API+path,{method:body===undefined?"GET":"POST",headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:body===undefined?undefined:JSON.stringify(body)});
    const j=await r.json().catch(()=>({}));return{status:r.status,...j}}catch{return{status:0,error:"net"}}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function box(inner){document.body.classList.add("locked");const a=$("#auth");a.hidden=false;
  a.innerHTML=`<div class="acard"><div class="abrand"><img src="icon.svg" alt=""><b>نافذة</b><small>تلفزيون مباشر · مجاني بالكامل</small></div>${inner}<p class="acopy">جميع الحقوق محفوظة © 2026 وطن النهار</p></div>`}
function unlock(){$("#auth").hidden=true;document.body.classList.remove("locked");$("#who").textContent="👤 "+user.username;
  if(!started){started=true;window.startApp()}}
function msg(t,ok){const m=$("#amsg");if(m){m.textContent=t||"";m.className="amsg"+(ok?" ok":"")}}
function busy(b,on){b.disabled=on;b.dataset.t=b.dataset.t||b.textContent;b.textContent=on?"لحظة…":b.dataset.t}
const field=(id,label,type,ph,extra="")=>`<label for="${id}">${label}</label><input id="${id}" type="${type}" placeholder="${ph}" ${extra} required>`;

function showLogin(note){box(`<h1>تسجيل الدخول</h1>${note?`<p class="amsg ok">${note}</p>`:""}
<form id="f" novalidate>${field("lg","اسم المستخدم أو البريد","text","اسم المستخدم أو بريدك",'autocomplete="username" autocapitalize="none" dir="ltr"')}
${field("pw","كلمة السر","password","••••••••",'autocomplete="current-password" dir="ltr"')}
<p id="amsg" class="amsg" role="alert"></p><button id="go" class="big">دخول</button></form>
<div class="alinks"><a href="#" id="lForgot">نسيت كلمة السر؟</a><a href="#" id="lSign">ما عندك حساب؟ سجّل مجاناً</a></div>`);
  $("#lForgot").onclick=e=>{e.preventDefault();showForgot()};$("#lSign").onclick=e=>{e.preventDefault();showSignup()};
  $("#f").onsubmit=async e=>{e.preventDefault();const b=$("#go");busy(b,true);msg("");
    const r=await api("/login",{login:$("#lg").value,password:$("#pw").value});busy(b,false);
    if(r.ok){localStorage.setItem(TK,r.token);user=r.user;unlock()}
    else if(r.error==="not_activated"){pendingEmail=r.email;showCheck(r.email,true)}
    else msg(MSG[r.error]||MSG.net)}}

function showSignup(){box(`<h1>إنشاء حساب مجاني</h1><p class="asub">سجّل وفعّل بريدك وتبدأ المشاهدة. بدون أي دفع.</p>
<form id="f" novalidate>${field("su","اسم المستخدم","text","مثال: ahmad_1",'autocomplete="username" autocapitalize="none" dir="ltr" maxlength="20"')}
${field("se","البريد الإلكتروني","email","name@example.com",'autocomplete="email" dir="ltr"')}
${field("sp","كلمة السر (٨ أحرف أو أكثر)","password","••••••••",'autocomplete="new-password" dir="ltr" minlength="8"')}
<p id="amsg" class="amsg" role="alert"></p><button id="go" class="big">إنشاء الحساب</button></form>
<div class="alinks"><a href="#" id="lLogin">عندك حساب؟ سجّل دخولك</a></div>`);
  $("#lLogin").onclick=e=>{e.preventDefault();showLogin()};
  $("#f").onsubmit=async e=>{e.preventDefault();const b=$("#go");msg("");
    const u=$("#su").value.trim(),m=$("#se").value.trim(),p=$("#sp").value;
    if(p.length<8)return msg(MSG.bad_password);busy(b,true);
    const r=await api("/signup",{username:u,email:m,password:p});busy(b,false);
    if(r.ok){pendingEmail=r.email;showCheck(r.email)}else msg(MSG[r.error]||MSG.net)}}

function showCheck(email,fromLogin){box(`<div class="mail">📧</div><h1>تحقق من بريدك</h1>
<p class="asub">${fromLogin?"حسابك لسا ما انفعّل. ":""}أرسلنا رابط التفعيل إلى<br><b dir="ltr">${esc(email)}</b><br>افتح الرسالة واضغط «تفعيل الحساب» وبعدها يفتح لك الموقع. (شيّك على الرسائل غير المرغوبة لو ما وصلت)</p>
<p id="amsg" class="amsg" role="status"></p><button id="rs" class="big ghost">إعادة إرسال رسالة التفعيل</button>
<div class="alinks"><a href="#" id="lLogin">رجوع لتسجيل الدخول</a></div>`);
  $("#lLogin").onclick=e=>{e.preventDefault();showLogin()};
  $("#rs").onclick=async()=>{const b=$("#rs");busy(b,true);const r=await api("/resend",{email});busy(b,false);msg(r.ok?"أرسلنا الرسالة من جديد ✅":(MSG[r.error]||MSG.net),r.ok)}}

function showForgot(){box(`<h1>نسيت كلمة السر؟</h1><p class="asub">اكتب بريدك ونرسل لك رابط لتعيين كلمة سر جديدة.</p>
<form id="f" novalidate>${field("fe","البريد الإلكتروني","email","name@example.com",'autocomplete="email" dir="ltr"')}
<p id="amsg" class="amsg" role="status"></p><button id="go" class="big">أرسل الرابط</button></form>
<div class="alinks"><a href="#" id="lLogin">رجوع لتسجيل الدخول</a></div>`);
  $("#lLogin").onclick=e=>{e.preventDefault();showLogin()};
  $("#f").onsubmit=async e=>{e.preventDefault();const b=$("#go");busy(b,true);const r=await api("/forgot",{email:$("#fe").value.trim()});busy(b,false);
    msg(r.ok?"إذا البريد مسجّل عندنا، وصلته رسالة فيها الرابط ✅ (الرابط صالح لمدة ساعة)":(MSG[r.error]||MSG.net),r.ok)}}

function showReset(token){box(`<h1>كلمة سر جديدة</h1><form id="f" novalidate>
${field("np","كلمة السر الجديدة (٨ أحرف أو أكثر)","password","••••••••",'autocomplete="new-password" dir="ltr" minlength="8"')}
<p id="amsg" class="amsg" role="alert"></p><button id="go" class="big">حفظ كلمة السر</button></form>`);
  $("#f").onsubmit=async e=>{e.preventDefault();const p=$("#np").value;if(p.length<8)return msg(MSG.bad_password);const b=$("#go");busy(b,true);
    const r=await api("/reset",{token,password:p});busy(b,false);
    if(r.ok){history.replaceState(null,"",location.pathname);showLogin("تم تغيير كلمة السر ✅ سجّل دخولك بالكلمة الجديدة.")}else msg(MSG[r.error]||MSG.net)}}

function showBad(text){box(`<div class="mail">⚠️</div><h1>الرابط ما اشتغل</h1><p class="asub">${esc(text)}</p><button id="go" class="big">رجوع لتسجيل الدخول</button>`);
  $("#go").onclick=()=>{history.replaceState(null,"",location.pathname);showLogin()}}

window.logout=async()=>{const t=localStorage.getItem(TK);localStorage.removeItem(TK);if(t)api("/logout",{},t);location.href=location.pathname};

async function init(){
  $("#logout").onclick=window.logout;
  const q=new URLSearchParams(location.search);
  const act=q.get("activate"),rst=q.get("reset");
  if(rst){showReset(rst);return}
  if(act){box(`<div class="mail">⏳</div><h1>نفعّل حسابك…</h1>`);
    const r=await api("/activate",{token:act});
    q.delete("activate");history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:""));
    if(r.ok){localStorage.setItem(TK,r.token);user=r.user;unlock()}else showBad(MSG[r.error]||MSG.net);return}
  const t=localStorage.getItem(TK);
  if(t){box(`<div class="mail">⏳</div><h1>لحظة…</h1>`);const r=await api("/me",undefined,t);
    if(r.ok){user=r.user;unlock();return}
    if(r.status===0){box(`<div class="mail">📡</div><h1>ما فيه اتصال</h1><p class="asub">${MSG.net}</p><button id="go" class="big">إعادة المحاولة</button>`);$("#go").onclick=init;return}
    localStorage.removeItem(TK)}
  showLogin();
}
init();
})();
