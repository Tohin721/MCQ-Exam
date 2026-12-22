async function student(){const list=await call('s_exams');
  const rep=tab=='Profile'?await call('report'):[];
  const done=list.filter(e=>e.done), seen=done.filter(e=>e.score!=null), pct=e=>+(e.score/e.total*100).toFixed(1);
  const avg=seen.length?(seen.reduce((a,e)=>a+pct(e),0)/seen.length).toFixed(1)+'%':'–';
  const card=e=>`<div class="q"><b>${esc(e.title)}</b><br>${e.done?(e.score==null?'Submitted. Score not released yet.':`Score ${e.score}/${e.total} (${pct(e)}%)${bar(pct(e))}<button onclick="mine(${e.id})">Question stats</button><div id="s${e.id}"></div>`):e.open?`<button onclick="start(${e.id})">Start exam</button>`:'Closed'}</div>`;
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
  $('send').onclick=()=>confirm('Submit now? You cannot change answers after this.')&&send();
  const clock=()=>{const s=Math.max(0,Math.ceil((end-Date.now())/1000));$('timer').textContent=`Time left ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;if(!s){clearInterval(tick);send()}};
  tick=setInterval(clock,1000);clock()}
home();
