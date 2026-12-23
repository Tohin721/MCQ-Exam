const db=supabase.createClient(URL_,KEY), L=['ক','খ','গ','ঘ'];
let me=JSON.parse(sessionStorage.getItem('me')||'null'), tick;
const $=i=>document.getElementById(i);
const show=h=>{const m=$('app');m.classList.remove('in');m.innerHTML=h;document.body.classList.toggle('app',h.includes('<nav>'));void m.offsetWidth;m.classList.add('in')};
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const fmt=s=>esc(s).replace(/\^\{(.*?)\}/g,'<sup>$1</sup>').replace(/_\{(.*?)\}/g,'<sub>$1</sub>').replace(/\n/g,'<br>');
let tab='Home';
const ICON={Home:'M3 11l9-8 9 8M5 10v11h14V10',Exams:'M8 4H5v17h14V4h-3M8 3h8v3H8zM9 12h6M9 16h6','New exam':'M12 5v14M5 12h14',Students:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-8 14-8 14 0M17 4a4 4 0 0 1 0 7M18 15c3 0 4 3 4 6',Reports:'M5 21V10M12 21V3M19 21v-7',Stats:'M3 17l6-6 4 4 8-9',Settings:'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6',Profile:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-8 16-8 16 0'};
const icon=t=>`<svg viewBox="0 0 24 24"><path d="${ICON[t]}"/></svg>`;
const bar=p=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%"></i></div>`;
window.alert=m=>{$('toast')?.remove();const d=document.createElement('div');d.id='toast';d.textContent=m;document.body.append(d);setTimeout(()=>d.remove(),3500)};
function go(t){tab=t;home()}
async function statsHtml(e){const s=await call('stats',{e});
  return `<div class="tiles"><div><b>${s.students}</b>submitted</div><div><b>${s.average??0}%</b>average score</div></div>`+
  s.questions.map((q,i)=>`<div class="q">${i+1}. ${fmt(q.text)}${q.mine==null?'':q.mine?' ✅':' ❌'}${bar(q.pct)}<small>${q.pct}% answered correctly</small></div>`).join('')}
async function call(fn,args={}){const{data,error}=await db.rpc(fn,fn=='login'?args:{t:me.token,...args});
  if(error){alert(error.message);if(/log in/.test(error.message))logout();throw error}return data}
function logout(){clearInterval(tick);sessionStorage.clear();me=null;tab='Home';$('app').onchange=null;home()}
const head=tabs=>`<p>${esc(me.name)} <button onclick="logout()">Log out</button></p><nav>${tabs.map(t=>`<button class="${t==tab?'on':''}" onclick="go('${t}')">${icon(t)}<span>${t}</span></button>`).join('')}<div class="deco">${BOOKS}</div></nav>`;
const BOOKS='<svg viewBox="0 0 160 120" aria-hidden="true"><g fill="var(--brand2)"><path d="M105 70C98 40 110 18 130 8c6 26-4 46-25 62zM103 72C100 50 84 36 66 34c3 22 16 34 37 38z"/><rect x="22" y="72" width="112" height="20" rx="6"/></g><rect x="34" y="94" width="112" height="20" rx="6" fill="var(--brand)"/><path d="M40 82h88M52 104h88" stroke="var(--card)" stroke-width="5"/></svg>';
const ART='<svg viewBox="0 0 320 260" aria-hidden="true"><ellipse cx="160" cy="232" rx="150" ry="20" fill="var(--pick)"/><g transform="rotate(-9 150 120)"><rect x="80" y="30" width="140" height="180" rx="16" fill="var(--brand2)"/><rect x="92" y="46" width="116" height="152" rx="8" fill="var(--card)"/><rect x="125" y="20" width="50" height="22" rx="8" fill="var(--brand)"/><g fill="var(--pick)"><rect x="132" y="78" width="60" height="8" rx="4"/><rect x="132" y="118" width="60" height="8" rx="4"/><rect x="132" y="158" width="44" height="8" rx="4"/></g><g fill="none" stroke="var(--brand)" stroke-width="6" stroke-linecap="round"><path d="M104 80l7 7 13-14M104 120l7 7 13-14"/></g></g><rect x="30" y="196" width="112" height="18" rx="6" fill="var(--brand)"/><rect x="40" y="214" width="112" height="18" rx="6" fill="var(--brand2)"/><circle cx="240" cy="180" r="46" fill="var(--card)" stroke="var(--brand)" stroke-width="10"/><path d="M240 155v27l18 9M240 134v-12" fill="none" stroke="var(--brand)" stroke-width="7" stroke-linecap="round"/><g fill="var(--brand2)"><path d="M40 60l5 13 13 5-13 5-5 13-5-13-13-5 13-5zM285 70l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/><path d="M292 232c-6-40 4-62 22-74 4 30-2 54-22 74zM290 232c-2-28-16-44-34-48 2 26 14 42 34 48z"/></g><path d="M48 205h86M58 223h86" stroke="var(--card)" stroke-width="4"/></svg>';
function home(){
  if(!me)return show(`<div class="login">${ART}<div class="card" onkeydown="if(event.key=='Enter')login()"><h1>Exam login</h1><p>Enter your details to start the exam</p><input id="n" placeholder="👤  Name"><input id="p" type="password" placeholder="🔒  Password"><button onclick="login()">Log in →</button></div></div><div class="feats">${[["⏱️","Timed exams","Practise under real exam time"],["✅","Auto marking","Scores as soon as your teacher allows"],["📈","Track progress","See every chapter improve"]].map(f=>`<div class="q"><i>${f[0]}</i><b>${f[1]}</b><small>${f[2]}</small></div>`).join("")}</div>`);
  me.role=='teacher'?teacher():student()}
async function login(){me=await call('login',{n:$('n').value.trim(),p:$('p').value});sessionStorage.setItem('me',JSON.stringify(me));home()}


// Chapter reports: total marks obtained / total possible, missed exams left out
const chapterName=r=>`${r.subject||'No subject'} → ${r.chapter||'No chapter'}`;
function sum(r){const s=r.exams.filter(e=>e.score!=null),got=s.reduce((a,e)=>a+ +e.score,0),total=s.reduce((a,e)=>a+e.n,0);
  return{got,total,pct:total?+(got/total*100).toFixed(1):null,taken:r.exams.filter(e=>e.done).length,of:r.exams.length}}
const line=(title,r)=>{const s=sum(r);return `<div class="q"><b>${esc(title)}</b>: ${s.pct==null?'no score yet':`${s.pct}% (${s.got}/${s.total})`}<br><small>${s.taken} of ${s.of} exams taken</small>${bar(s.pct||0)}
  <details><summary>Each exam</summary>${r.exams.map(e=>`${esc(e.title)}: ${e.score!=null?`${e.score}/${e.n}`:e.done?'not released':'not taken'}`).join('<br>')}</details></div>`};
