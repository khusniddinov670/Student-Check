const K="davomat_v1",KM="davomat_me";
const SUBJ=["Matematika","Ona tili","Ingliz tili","Tarix","Biologiya","Fizika","Informatika","Jismoniy tarbiya","Geografiya","Adabiyot"];
const DAYS=["Dushanba","Seshanba","Chorshanba","Payshanba","Juma","Shanba"];
const NAV=[["davomat","Davomat"],["sinf","Sinf"],["jadval","Dars jadval"],["yaratuvchi","Yaratuvchi"],["profil","Profil"]];
const ROLE={admin:"Maʼmuriyat",teacher:"Ustoz (sinf rahbari)",parent:"Ota-ona"};
const uid=()=>Math.random().toString(36).slice(2,9);
const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const dayIdx=d=>(new Date(d+"T00:00").getDay()+6)%7;
const opt=(v,sel)=>`<option ${v==sel?"selected":""}>${e(v)}</option>`;
const badge=v=>v?`<span class="tag ${v}">${{k:"Keldi",h:"Kech",y:"Yoʻq"}[v]}</span>`:`<span class="m">—</span>`;
const logo=`<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" fill="#2563eb"/><path d="M9 17.5l5.5 5.5L25 11" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function seed(){
  const sch={};
  ["5-A","5-B"].forEach(c=>{sch[c]=DAYS.map((_,d)=>Array.from({length:6},(_,i)=>SUBJ[(d*3+i+(c=="5-B"?2:0))%SUBJ.length]))});
  const p1=uid(),p2=uid();
  const st=[["Ali Valiyev","5-A",p1],["Madina Karimova","5-A",p2],["Sardor Aliyev","5-A",null],["Zilola Rahimova","5-B",null]].map(([n,c,p])=>({id:uid(),name:n,cls:c,parent:p}));
  return {classes:["5-A","5-B"],sched:sch,att:{},students:st,users:[
    {id:"u0",role:"admin",name:"Maʼmuriyat",login:"admin",pass:"admin123"},
    {id:uid(),role:"teacher",name:"Karimova Dilnoza",login:"ustoz",pass:"1234",cls:"5-A"},
    {id:p1,role:"parent",name:"Valiyev Akmal",login:"ota1",pass:"1234"},
    {id:p2,role:"parent",name:"Karimova Nigora",login:"ota2",pass:"1234"}]};
}
function load(){try{const r=localStorage.getItem(K);if(r)return JSON.parse(r)}catch(x){}return seed()}
function save(){try{localStorage.setItem(K,JSON.stringify(db))}catch(x){}}
function lset(id){try{id?localStorage.setItem(KM,id):localStorage.removeItem(KM)}catch(x){}}
let db=load(),me=null,view="davomat";
try{const id=localStorage.getItem(KM);me=db.users.find(u=>u.id==id)||null}catch(x){}
const st={date:today(),lesson:1,cls:null,edit:null,cf:null,msg:""};
const uname=id=>db.users.find(u=>u.id==id)?.name||"—";
const sub=(c,d,i)=>(db.sched[c]?.[d]||[])[i]||"";

function loginHTML(){
  return `<div class="login"><div class="card"><div class="brand" style="margin-bottom:14px">${logo}<b>Davomat</b></div>
  <p class="m">Maktab onlayn davomat tizimi. Login va parolingiz bilan kiring.</p>
  ${st.msg?`<div class="msg">${e(st.msg)}</div>`:""}
  <form data-form="login"><label>Login</label><input name="login" required autocomplete="username" autocapitalize="none">
  <label>Parol</label><input name="pass" type="password" required autocomplete="current-password">
  <button class="btn" style="width:100%">Kirish</button></form>
  <p class="m" style="font-size:13px">Birinchi kirish: admin / admin123. Kirgach parolni Profil boʻlimida almashtiring.</p></div></div>`;
}

function dav(){
  if(me.role=="parent")return parentDav();
  const cls=me.role=="teacher"?me.cls:(st.cls||db.classes[0]);
  const di=dayIdx(st.date);
  const list=db.students.filter(s=>s.cls==cls);
  const val=s=>db.att[`${st.date}|${st.lesson}|${s.id}`]||"";
  const cnt=k=>list.filter(s=>val(s)==k).length;
  const t=me.role=="teacher";
  return `<div class="card"><h2>Davomat</h2><div class="row">
  <label>Sana<br><input type="date" value="${st.date}" data-f="date"></label>
  <label>Dars<br><select data-f="lesson">${[1,2,3,4,5,6].map(i=>`<option value="${i}" ${i==st.lesson?"selected":""}>${i}-dars · ${e(sub(cls,di,i-1)||"—")}</option>`).join("")}</select></label>
  ${t?`<div><span class="tag">Sinf: ${e(cls)}</span></div>`:`<label>Sinf<br><select data-f="cls">${db.classes.map(c=>opt(c,cls)).join("")}</select></label>`}
  </div><p class="m">${DAYS[di]||"Yakshanba"} · Keldi: ${cnt("k")} · Kech: ${cnt("h")} · Yoʻq: ${cnt("y")}${t?"":" · faqat koʻrish"}</p></div>
  <div class="card tw"><table><tr><th>#</th><th>Oʻquvchi</th><th>Holat</th></tr>
  ${list.map((s,i)=>`<tr><td>${i+1}</td><td>${e(s.name)}</td><td>${t?`<div class="mk">${[["k","Keldi"],["h","Kech"],["y","Yoʻq"]].map(([k,n])=>`<button class="${k} ${val(s)==k?"on":""}" data-act="mark" data-s="${s.id}" data-v="${k}">${n}</button>`).join("")}</div>`:badge(val(s))}</td></tr>`).join("")||`<tr><td colspan="3">Bu sinfda oʻquvchi yoʻq</td></tr>`}</table></div>`;
}
function parentDav(){
  const kids=db.students.filter(s=>s.parent==me.id);
  if(!kids.length)return `<div class="card">Sizga bogʻlangan oʻquvchi yoʻq. Maʼmuriyatga murojaat qiling.</div>`;
  return kids.map(s=>{
    const rec=Object.entries(db.att).map(([k,v])=>{const [d,l,id]=k.split("|");return {d,l:+l,id,v}}).filter(x=>x.id==s.id).sort((a,b)=>b.d.localeCompare(a.d)||a.l-b.l);
    const c=k=>rec.filter(x=>x.v==k).length;
    return `<div class="card"><h2>${e(s.name)} <span class="tag">${e(s.cls)}</span></h2><p class="m">Keldi: ${c("k")} · Kech: ${c("h")} · Yoʻq: ${c("y")}</p>
    <div class="tw"><table><tr><th>Sana</th><th>Dars</th><th>Fan</th><th>Holat</th></tr>${rec.map(x=>`<tr><td>${e(x.d)}</td><td>${x.l}</td><td>${e(sub(s.cls,dayIdx(x.d),x.l-1)||"—")}</td><td>${badge(x.v)}</td></tr>`).join("")||`<tr><td colspan="4">Hozircha yozuv yoʻq</td></tr>`}</table></div></div>`;
  }).join("");
}

function delBtn(k,t,id){return `<button class="btn r s" data-act="del" data-k="${k}" data-t="${t}" data-id="${id}">${st.cf==k?"Tasdiqlang":"Oʻchirish"}</button>`}
function sinf(){
  if(me.role=="parent"){
    const kids=db.students.filter(s=>s.parent==me.id);
    return `<div class="card"><h2>Farzandlarim</h2>${kids.map(s=>`<p>${e(s.name)} <span class="tag">${e(s.cls)}</span></p>`).join("")||"Bogʻlangan oʻquvchi yoʻq."}</div>`;
  }
  if(me.role=="teacher"){
    const l=db.students.filter(s=>s.cls==me.cls);
    return `<div class="card tw"><h2>${e(me.cls)} sinf oʻquvchilari</h2><table>${l.map((s,i)=>`<tr><td>${i+1}</td><td>${e(s.name)}</td></tr>`).join("")||"<tr><td>Oʻquvchi yoʻq</td></tr>"}</table></div>`;
  }
  const cls=st.cls||db.classes[0];
  const stu=db.students.filter(s=>s.cls==cls);
  const us=db.users.filter(u=>u.role!="admin");
  const clsOpts=db.classes.map(c=>opt(c,cls)).join("");
  return `<div class="card tw"><h2>Oʻquvchilar</h2><div class="row" style="margin-bottom:10px"><label>Sinf<br><select data-f="cls">${clsOpts}</select></label></div>
  <table><tr><th>#</th><th>Oʻquvchi</th><th>Ota-ona</th><th></th></tr>${stu.map((s,i)=>`<tr><td>${i+1}</td><td>${e(s.name)}</td><td>${e(s.parent?uname(s.parent):"—")}</td><td>${delBtn("s"+s.id,"stu",s.id)}</td></tr>`).join("")||`<tr><td colspan="4">Oʻquvchi yoʻq</td></tr>`}</table></div>
  <div class="card"><h2>Oʻquvchi va ota-ona qoʻshish</h2><form data-form="stu" class="g2">
  <input name="name" placeholder="Oʻquvchi ismi" required><select name="cls">${clsOpts}</select>
  <input name="pname" placeholder="Ota-ona ismi" required><input name="plogin" placeholder="Ota-ona logini" required autocapitalize="none">
  <input name="ppass" placeholder="Ota-ona paroli" required><button class="btn">Qoʻshish</button></form>
  <p class="m" style="font-size:13px">Login oldin yaratilgan ota-onaga tegishli boʻlsa, oʻquvchi oʻsha ota-onaga bogʻlanadi.</p></div>
  <div class="card tw"><h2>Ustozlar va ota-onalar</h2><table><tr><th>Rol</th><th>Ism</th><th>Login</th><th>Parol</th><th>Sinf</th><th></th></tr>
  ${us.map(u=>st.edit==u.id?`<tr><td>${ROLE[u.role]}</td><td><input data-e="name" value="${e(u.name)}"></td><td><input data-e="login" value="${e(u.login)}"></td><td><input data-e="pass" value="${e(u.pass)}"></td><td>${u.role=="teacher"?`<select data-e="cls">${db.classes.map(c=>opt(c,u.cls)).join("")}</select>`:""}</td><td><button class="btn s" data-act="saveuser" data-id="${u.id}">Saqlash</button> <button class="btn g s" data-act="cancel">Bekor</button></td></tr>`
  :`<tr><td>${ROLE[u.role]}</td><td>${e(u.name)}</td><td>${e(u.login)}</td><td>${e(u.pass)}</td><td>${e(u.cls||"")}</td><td><button class="btn g s" data-act="edit" data-id="${u.id}">Tahrirlash</button> ${delBtn("u"+u.id,"usr",u.id)}</td></tr>`).join("")}</table></div>
  <div class="card"><h2>Ustoz (sinf rahbari) qoʻshish</h2><form data-form="tch" class="g2"><input name="name" placeholder="Ustoz ismi" required><input name="login" placeholder="Login" required autocapitalize="none"><input name="pass" placeholder="Parol" required><select name="cls">${clsOpts}</select><button class="btn">Qoʻshish</button></form></div>
  <div class="card"><h2>Yangi sinf</h2><form data-form="cls" class="row"><input name="name" placeholder="Masalan, 6-A" required><button class="btn">Qoʻshish</button></form></div>`;
}

function jad(){
  let cls;
  if(me.role=="teacher")cls=me.cls;else if(me.role=="parent")cls=db.students.find(s=>s.parent==me.id)?.cls;else cls=st.cls||db.classes[0];
  if(!cls)return `<div class="card">Jadval topilmadi.</div>`;
  const ad=me.role=="admin";
  return `<div class="card tw"><h2>Dars jadval · ${e(cls)}</h2>${ad?`<div class="row" style="margin-bottom:10px"><label>Sinf<br><select data-f="cls">${db.classes.map(c=>opt(c,cls)).join("")}</select></label></div><datalist id="sb">${SUBJ.map(s=>`<option value="${e(s)}">`).join("")}</datalist>`:""}
  <table><tr><th>Dars</th>${DAYS.map(d=>`<th>${d}</th>`).join("")}</tr>
  ${[0,1,2,3,4,5].map(i=>`<tr><td>${i+1}</td>${DAYS.map((_,d)=>`<td>${ad?`<input list="sb" value="${e(sub(cls,d,i))}" data-cell="${e(cls)}|${d}|${i}">`:e(sub(cls,d,i))||"—"}</td>`).join("")}</tr>`).join("")}</table>
  ${ad?`<p class="m" style="font-size:13px">Katakni oʻzgartiring — avtomatik saqlanadi.</p>`:""}</div>`;
}
function yar(){
  return `<div class="card"><h2>Davomat haqida</h2><p>Davomat — maktablar uchun onlayn davomat tizimi. Sinf rahbari har dars davomatini belgilaydi, ota-onalar farzandining qatnashuvini va dars jadvalini kuzatadi, maʼmuriyat esa oʻquvchilar, ota-onalar va ustozlarni boshqaradi.</p>
  <p class="m">Yaratilgan: Claude (Anthropic) yordamida.</p></div>
  <div class="card"><h2>Rollar</h2><p><b>Maʼmuriyat</b> — oʻquvchi, ota-ona va ustozlarni qoʻshadi, tahrirlaydi, oʻchiradi; jadvalni tahrirlaydi.</p><p><b>Ustoz</b> — faqat oʻz sinfining davomatini belgilaydi.</p><p><b>Ota-ona</b> — faqat koʻradi.</p></div>`;
}
function prof(){
  return `<div class="card"><h2>Profil</h2><p><b>${e(me.name)}</b></p><p class="m">${ROLE[me.role]}${me.cls?" · "+e(me.cls):""} · login: ${e(me.login)}</p><button class="btn g" data-act="logout">Chiqish</button></div>
  <div class="card"><h2>Parolni almashtirish</h2><form data-form="pw" class="g2"><input name="old" type="password" placeholder="Eski parol" required><input name="nw" type="password" placeholder="Yangi parol" required minlength="4"><button class="btn">Saqlash</button></form></div>`;
}
const V={davomat:dav,sinf,jadval:jad,yaratuvchi:yar,profil:prof};

function render(){
  const a=document.getElementById("app");
  if(!me){a.innerHTML=loginHTML();st.msg="";return}
  const msg=st.msg;st.msg="";
  a.innerHTML=`<header><div class="in"><div class="brand">${logo}<b>Davomat</b></div><nav>${NAV.map(([k,t])=>`<button class="${k==view?"on":""}" data-act="nav" data-v="${k}">${t}</button>`).join("")}</nav></div></header><main>${msg?`<div class="msg">${e(msg)}</div>`:""}${V[view]()}</main>`;
}

document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-act]");if(!b)return;
  const a=b.dataset.act,d=b.dataset;
  if(a=="nav"){view=d.v;st.cf=null;st.edit=null}
  else if(a=="mark"){if(me.role!="teacher")return;const k=`${st.date}|${st.lesson}|${d.s}`;if(db.att[k]==d.v)delete db.att[k];else db.att[k]=d.v;save()}
  else if(a=="logout"){me=null;lset(null);view="davomat"}
  else if(a=="del"){
    if(me.role!="admin")return;
    if(st.cf!=d.k){st.cf=d.k;return render()}
    st.cf=null;
    if(d.t=="stu")db.students=db.students.filter(s=>s.id!=d.id);
    else{db.users=db.users.filter(u=>u.id!=d.id);db.students.forEach(s=>{if(s.parent==d.id)s.parent=null})}
    save();
  }
  else if(a=="edit")st.edit=d.id;
  else if(a=="cancel")st.edit=null;
  else if(a=="saveuser"){
    const u=db.users.find(x=>x.id==d.id);if(!u||me.role!="admin")return;
    const v={};document.querySelectorAll("[data-e]").forEach(i=>v[i.dataset.e]=i.value.trim());
    if(!v.name||!v.login||!v.pass){st.msg="Barcha maydonlarni toʻldiring";return render()}
    if(db.users.some(x=>x.id!=u.id&&x.login==v.login)){st.msg="Bu login band";return render()}
    Object.assign(u,v);st.edit=null;save();st.msg="Saqlandi";
  }
  render();
});
document.addEventListener("change",ev=>{
  const t=ev.target;
  if(t.dataset.f){st[t.dataset.f]=t.dataset.f=="lesson"?+t.value:t.value;render()}
  else if(t.dataset.cell&&me.role=="admin"){const [c,d,i]=t.dataset.cell.split("|");db.sched[c]=db.sched[c]||DAYS.map(()=>Array(6).fill(""));db.sched[c][d][i]=t.value.trim();save()}
});
document.addEventListener("submit",ev=>{
  ev.preventDefault();
  const f=ev.target,v=Object.fromEntries(new FormData(f)),n=f.dataset.form;
  const taken=l=>db.users.some(u=>u.login==l);
  if(n=="login"){
    const u=db.users.find(u=>u.login==v.login.trim()&&u.pass==v.pass);
    if(!u){st.msg="Login yoki parol notoʻgʻri";return render()}
    me=u;lset(u.id);view="davomat";
  }else if(me&&me.role=="admin"&&n=="stu"){
    const l=v.plogin.trim();let p=db.users.find(u=>u.login==l&&u.role=="parent");
    if(!p){if(taken(l)){st.msg="Bu login band";return render()}p={id:uid(),role:"parent",name:v.pname.trim(),login:l,pass:v.ppass.trim()};db.users.push(p)}
    db.students.push({id:uid(),name:v.name.trim(),cls:v.cls,parent:p.id});save();st.msg="Oʻquvchi qoʻshildi";
  }else if(me&&me.role=="admin"&&n=="tch"){
    const l=v.login.trim();if(taken(l)){st.msg="Bu login band";return render()}
    db.users.push({id:uid(),role:"teacher",name:v.name.trim(),login:l,pass:v.pass.trim(),cls:v.cls});save();st.msg="Ustoz qoʻshildi";
  }else if(me&&me.role=="admin"&&n=="cls"){
    const c=v.name.trim().replace(/\|/g,"");
    if(c&&!db.classes.includes(c)){db.classes.push(c);db.sched[c]=DAYS.map(()=>Array(6).fill(""));save();st.msg="Sinf qoʻshildi"}
  }else if(me&&n=="pw"){
    if(v.old!=me.pass)st.msg="Eski parol notoʻgʻri";else{me.pass=v.nw;save();st.msg="Parol almashtirildi"}
  }
  render();
});
render();
