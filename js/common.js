const db=supabase.createClient(URL_,KEY), L=['ক','খ','গ','ঘ'];
let me=JSON.parse(sessionStorage.getItem('me')||'null'), tick;
const $=i=>document.getElementById(i);
const show=h=>{const m=$('app');m.classList.remove('in');m.innerHTML=h;void m.offsetWidth;m.classList.add('in')};
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const fmt=s=>esc(s).replace(/\^\{(.*?)\}/g,'<sup>$1</sup>').replace(/_\{(.*?)\}/g,'<sub>$1</sub>').replace(/\n/g,'<br>');
let tab='Exams';
const bar=p=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%"></i></div>`;
window.alert=m=>{$('toast')?.remove();const d=document.createElement('div');d.id='toast';d.textContent=m;document.body.append(d);setTimeout(()=>d.remove(),3500)};
function go(t){tab=t;home()}
async function statsHtml(e){const s=await call('stats',{e});
  return `<div class="tiles"><div><b>${s.students}</b>submitted</div><div><b>${s.average??0}%</b>average score</div></div>`+
  s.questions.map((q,i)=>`<div class="q">${i+1}. ${fmt(q.text)}${q.mine==null?'':q.mine?' ✅':' ❌'}${bar(q.pct)}<small>${q.pct}% answered correctly</small></div>`).join('')}
async function call(fn,args={}){const{data,error}=await db.rpc(fn,fn=='login'?args:{t:me.token,...args});
  if(error){alert(error.message);if(/log in/.test(error.message))logout();throw error}return data}
function logout(){clearInterval(tick);sessionStorage.clear();me=null;tab='Exams';$('app').onchange=null;home()}
const head=tabs=>`<p>${esc(me.name)} <button onclick="logout()">Log out</button></p><nav>${tabs.map(t=>`<button class="${t==tab?'on':''}" onclick="go('${t}')">${t}</button>`).join('')}</nav>`;
function home(){
  if(!me)return show(`<h1>Exam login</h1><input id="n" placeholder="Name"> <input id="p" type="password" placeholder="Password"> <button onclick="login()">Log in</button>`);
  me.role=='teacher'?teacher():student()}
async function login(){me=await call('login',{n:$('n').value.trim(),p:$('p').value});sessionStorage.setItem('me',JSON.stringify(me));home()}


// Chapter reports: total marks obtained / total possible, missed exams left out
const chapterName=r=>`${r.subject||'No subject'} → ${r.chapter||'No chapter'}`;
function sum(r){const s=r.exams.filter(e=>e.score!=null),got=s.reduce((a,e)=>a+ +e.score,0),total=s.reduce((a,e)=>a+e.n,0);
  return{got,total,pct:total?+(got/total*100).toFixed(1):null,taken:r.exams.filter(e=>e.done).length,of:r.exams.length}}
const line=(title,r)=>{const s=sum(r);return `<div class="q"><b>${esc(title)}</b>: ${s.pct==null?'no score yet':`${s.pct}% (${s.got}/${s.total})`}<br><small>${s.taken} of ${s.of} exams taken</small>${bar(s.pct||0)}
  <details><summary>Each exam</summary>${r.exams.map(e=>`${esc(e.title)}: ${e.score!=null?`${e.score}/${e.n}`:e.done?'not released':'not taken'}`).join('<br>')}</details></div>`};
