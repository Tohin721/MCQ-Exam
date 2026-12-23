async function student(){const list=await call('s_exams');
  const rep=tab=='Profile'?await call('report'):[];
  const done=list.filter(e=>e.done), seen=done.filter(e=>e.score!=null), pct=e=>+(e.score/e.total*100).toFixed(1);
  const avg=seen.length?(seen.reduce((a,e)=>a+pct(e),0)/seen.length).toFixed(1)+'%':'–';
  const card=e=>`<div class="q"><b>${esc(e.title)}</b><br>${e.done?(e.score==null?'Submitted. Score not released yet.':`Score ${e.score}/${e.total} (${pct(e)}%)${bar(pct(e))}<button onclick="mine(${e.id})">Question stats</button> <button onclick="review(${e.id})">Review mistakes</button><div id="s${e.id}"></div>`):e.open?`<button onclick="start(${e.id})">Start exam</button>`:'Closed'}</div>`;
  show(head(['Exams','Profile'])+(tab=='Profile'
    ?`<div class="tiles"><div><b>${done.length}</b>exams taken</div><div><b>${avg}</b>average</div></div>`+(done.map(card).join('')||'<p>You have not taken an exam yet.</p>')+'<h2>By chapter</h2>'+rep.map(r=>line(chapterName(r),r)).join('')+`<h2>Change password</h2><input id="op" type="password" placeholder="Current password"> <input id="np" type="password" placeholder="New password (6+)"> <button onclick="changePass()">Change password</button>`
    :list.filter(e=>!e.done).map(card).join('')||'<p>No new exam right now. See your scores in Profile.</p>'))}
async function changePass(){await call('change_password',{o:$('op').value,n:$('np').value});$('op').value=$('np').value='';alert('Password changed')}
async function mine(e){$('s'+e).innerHTML=await statsHtml(e)}
async function start(e){const x=await call('s_start',{e}),store=`a${e}-${me.name}`,ans=JSON.parse(localStorage.getItem(store)||'{}'),end=Date.now()+x.left*1000;
  show(`<div id="timer"></div><h2>${esc(x.title)}</h2>${paper(x.questions,ans)}<button id="send">Submit answers</button>`);
  $('app').onchange=v=>{if(v.target.type=='radio'){ans[v.target.name.slice(1)]=v.target.value;localStorage.setItem(store,JSON.stringify(ans))}};
  let busy=false;
  const send=async()=>{if(busy)return;busy=true;
    try{await call('s_submit',{e,ans});clearInterval(tick);$('app').onchange=null;localStorage.removeItem(store);tab='Profile';student()}catch{busy=false}};
  window.submitNow=send;
  $('send').onclick=v=>{const b=v.target;if(b.dataset.sure)return send();b.dataset.sure=1;b.textContent='Tap again to submit';setTimeout(()=>{delete b.dataset.sure;b.textContent='Submit answers'},4000)};
  const clock=()=>{const s=Math.max(0,Math.ceil((end-Date.now())/1000));$('timer').textContent=`Time left ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;if(!s){clearInterval(tick);send()}};
  tick=setInterval(clock,1000);clock()}

// Exam protection
let rules=null,away=false,wasFull=false,currentExam=0;
const inExam=()=>!!$('send');
const beginExam=start;
start=async e=>{
  if(rules?.fullscreen!==false)document.documentElement.requestFullscreen?.().then(()=>wasFull=true).catch(()=>{});
  rules=await call('guard');
  if(!rules.fullscreen)leaveFull();
  currentExam=e;away=false;await beginExam(e);document.body.classList.add('exam');
  if(rules.tabs)alert('Do not leave this page. The 3rd time submits your exam.');
  if(rules.fullscreen&&!document.fullscreenElement)fullButton()};
function leaveFull(){wasFull=false;if(document.fullscreenElement)document.exitFullscreen()}
function fullButton(){if(!document.documentElement.requestFullscreen||$('fs'))return;
  $('timer').insertAdjacentHTML('afterend','<button id="fs">Return to full screen</button>');
  $('fs').onclick=()=>document.documentElement.requestFullscreen().then(()=>{wasFull=true;$('fs').remove()})}
async function left(){if(!inExam()||!rules?.tabs||away)return;away=true;
  const n=await call('flag',{e:currentExam,k:'tab'});
  if(n>=3){alert('Exam submitted: you left the page 3 times');window.submitNow()}else alert(`Warning ${n} of 3: do not leave the exam`)}
document.addEventListener('visibilitychange',()=>document.hidden?left():away=false);
addEventListener('blur',left);addEventListener('focus',()=>away=false);
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&wasFull&&inExam()){wasFull=false;call('flag',{e:currentExam,k:'full'});alert('You left full screen. This was recorded.');fullButton()}});
for(const t of ['copy','cut','contextmenu','selectstart','dragstart'])document.addEventListener(t,v=>{if(inExam())v.preventDefault()});
new MutationObserver(()=>{if(!inExam()&&document.body.classList.contains('exam')){document.body.classList.remove('exam');leaveFull()}}).observe($('app'),{childList:true});
