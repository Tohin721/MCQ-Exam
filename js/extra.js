// Editing, retakes, review, notices, downloads, bulk add, theme
let editing=null;
const goTab=go; go=t=>{editing=null;goTab(t)};
async function openForm(id,copy){const x=exams.find(e=>e.id==id);tab='New exam';editing=copy?null:id;await teacher();
  for(const [f,v] of [['subject',x.subject],['chapter',x.chapter],['title',x.title+(copy?' (copy)':'')],['min',x.minutes],['neg',x.negative]])$(f).value=v||(f=='neg'?0:'');
  $('now').checked=x.show_now;
  $('bulk').value=x.questions.map((q,i)=>[...(q.section?q.section.split('\n').map(s=>'# '+s):[]),q.text,...q.options,'Ans: '+L[x.key[i]]].join('\n')).join('\n\n')}
async function retake(e,n){if(!confirm(`Delete ${n}'s attempt so they can retake it?`))return;await call('t_retake',{e,n});await results(e);alert('Retake allowed. Keep the exam open.')}
async function review(e){const r=await call('review',{e});
  const wrong=r.questions.map((q,i)=>({q,i})).filter(({i})=>r.answers[i]!=r.key[i]);
  $('s'+e).innerHTML=wrong.map(({q,i})=>`<div class="q">${i+1}. ${fmt(q.text)}<br>Your answer: ${r.answers[i]!=null?fmt(q.options[r.answers[i]]):'blank'}<details><summary>Show correct answer</summary>${fmt(q.options[r.key[i]])}</details></div>`).join('')||'<p>No mistakes. All correct.</p>'}
async function download(){const rows=await call('report');
  const cell=v=>`"${String(v??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`;
  const out=[['Student','Subject','Chapter','Exam','Score','Total']];
  for(const r of rows)for(const x of r.exams)out.push([r.student,r.subject,r.chapter,x.title,x.done?x.score:'not taken',x.n]);
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+out.map(l=>l.map(cell).join(',')).join('\n')],{type:'text/csv'}));a.download='results.csv';a.click()}
async function saveNotice(){await call('t_notice',{n:$('nt').value.trim()});alert('Notice saved')}
async function bulkAdd(){let n=0;for(const l of $('bs').value.split('\n')){const [name,pass]=l.split(',').map(x=>x.trim());if(name&&pass){await call('t_add_student',{n:name,p:pass});n++}}
  await teacher();alert(`${n} students saved`)}
const teacherView=teacher;
teacher=async()=>{await teacherView();const add=h=>$('app').insertAdjacentHTML('beforeend',h);
  if(tab=='Reports')add('<button onclick="download()">Download all results (CSV)</button>');
  if(tab=='Students')add('<h2>Add many at once</h2><textarea id="bs" placeholder="One per line: name, password"></textarea><button onclick="bulkAdd()">Add all</button>');
  if(tab=='Settings'){const g=await call('guard');add(`<h2>Notice for students</h2><input id="nt" value="${esc(g.notice||'')}" placeholder="Physics exam Friday 8 pm"> <button onclick="saveNotice()">Save notice</button>`)}
  if(editing)add('<p><b>Editing a saved exam.</b> Changing the answer key re-marks submitted papers.</p>')};
const studentView=student;
student=async()=>{if(tab=='Home')tab='Exams';await studentView();const g=await call('guard');if(g.notice&&!$('send'))$('app').querySelector('nav')?.insertAdjacentHTML('afterend',`<div class="notice">📢 ${esc(g.notice)}</div>`)};
const root=document.documentElement, COLORS=['lavender','ocean','mint','peach'];
const pref=(k,v)=>{try{if(v!==undefined)localStorage.setItem(k,v);return localStorage.getItem(k)}catch{}};
root.dataset.theme=pref('theme')||'light';root.dataset.color=pref('color')||'lavender';
document.body.insertAdjacentHTML('beforeend',`<div id="look">${COLORS.map(c=>`<i data-c="${c}" title="${c}"></i>`).join('')}<button id="mode" aria-label="Night mode">🌙</button></div>`);
$('look').onclick=v=>{const c=v.target.dataset.c;if(c)pref('color',root.dataset.color=c);else if(v.target.id=='mode')pref('theme',root.dataset.theme=root.dataset.theme=='dark'?'light':'dark')};
document.head.insertAdjacentHTML('beforeend',`<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(document.querySelector('header svg').outerHTML.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"').replace(/var\(--brand2?\)/g,'#7c5ce6'))}">`);
// Option labels chosen in Settings
const SETS={abc:['A','B','C','D'],num:['1','2','3','4'],roman:['i','ii','iii','iv']};
const plainHome=home;
home=async()=>{if(me){const g=await call('guard');L.splice(0,4,...(SETS[g.labels]||SETS.abc))}plainHome()};
const withExtras=teacher;
teacher=async()=>{await withExtras();if(tab!='Settings')return;const g=await call('guard');
  $('app').insertAdjacentHTML('beforeend',`<h2>Option labels</h2><select onchange="setLabels(this.value)">${Object.entries(SETS).map(([k,v])=>`<option value="${k}" ${k==g.labels?'selected':''}>${v.join(', ')}</option>`).join('')}</select>`)};
async function setLabels(l){await call('t_labels',{l});L.splice(0,4,...SETS[l]);alert('Option labels saved')}
// Dashboard
function chart(d){const max=Math.max(1,...d.map(x=>x.n)),pt=d.map((x,i)=>`${20+i*60},${110-x.n/max*90}`);
  return `<svg class="chart" viewBox="0 0 400 140"><polyline points="${pt.join(' ')}" pathLength="1"/>${d.map((x,i)=>`<circle cx="${20+i*60}" cy="${110-x.n/max*90}" r="4"/><text x="${20+i*60}" y="132">${x.d} · ${x.n}</text>`).join('')}</svg>`}
function dash(h){const next=exams.filter(e=>new Date(e.exam_date)>new Date()).sort((a,b)=>new Date(a.exam_date)-new Date(b.exam_date))[0];
  const stat=(i,v,l)=>`<div class="stat">${icon(i)}<div><b>${v}</b>${l}</div></div>`;
  return `<div class="hero">Welcome back,<b>Teacher 👋</b>Let’s make another exam great!</div>
  <div class="stats">${stat('Exams',exams.length,'Total exams')}${stat('Students',h.students,'Total students')}${stat('Reports',h.avg==null?'–':h.avg+'%','Average score')}${stat('Stats',h.top==null?'–':h.top+'%','Top score')}</div>
  <div class="q"><h2>Quick actions</h2><div class="quick">${[['New exam','Create exam'],['Students','Add students'],['Reports','View reports'],['Settings','Settings']].map(([t,l])=>`<button onclick="go('${t}')">${icon(t)}${l} →</button>`).join('')}</div></div>
  <div class="cols"><div class="q"><h2>Recent exams</h2>${exams.slice(0,4).map(e=>`<div class="row"><span><b>${esc(e.title)}</b><small>${e.key.length} questions · ${new Date(e.created).toLocaleDateString()}</small></span><button onclick="setExam(${e.id},${!e.is_open},${e.released})">${e.is_open?'Close':'▶ Open'}</button></div>`).join('')||'No exams yet.'}</div>
  <div class="q"><h2>Upcoming exam</h2>${next?`<b>${esc(next.title)}</b><br>${new Date(next.exam_date).toLocaleString()}`:'Nothing scheduled.'}<select id="de">${exams.map(e=>`<option value="${e.id}">${esc(e.title)}</option>`).join('')}</select><input id="dd" type="datetime-local"><button onclick="setDate()">Set date</button></div></div>
  <div class="q"><h2>Submissions, last 7 days</h2>${chart(h.days)}</div>`}
async function setDate(){if(!$('dd').value||!$('de').value)return alert('Choose an exam and a date');await call('t_date',{e:+$('de').value,d:new Date($('dd').value).toISOString()});await teacher();alert('Date saved')}
// Background art and student screens
document.body.insertAdjacentHTML('afterbegin',`<svg id="bg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="var(--brand2)"><path opacity=".22" d="M0 0H520C430 90 330 40 250 140S80 230 0 300Z"/><path opacity=".2" d="M1440 0V420C1300 390 1330 260 1190 220S1090 60 1010 0Z"/><path opacity=".22" d="M0 650C220 560 390 760 650 720S1080 560 1440 640V900H0Z"/><path opacity=".3" d="M0 780C260 700 480 880 800 820S1200 720 1440 780V900H0Z"/><rect opacity=".25" x="110" y="420" width="70" height="70" rx="12"/><circle opacity=".25" cx="1340" cy="560" r="55"/></g><g stroke="var(--brand)" opacity=".1" fill="none"><path d="M0 700H1440M0 750H1440M0 815H1440M720 620L-200 900M720 620L180 900M720 620L540 900M720 620L900 900M720 620L1260 900M720 620L1640 900"/></g></svg>`);
const dashView=dash;
dash=h=>dashView(h)+`<div class="cols"><div class="q tip"><i>📅</i><div><h2>Plan ahead</h2>Set exam dates so your next exam shows on this page.</div></div><div class="q tip"><i>💡</i><div><h2>Quick tip</h2>Check the exam settings and preview questions before opening an exam.</div></div></div>`;
const studentBase=student;
student=async()=>{await studentBase();const nav=$('app').querySelector('nav');if(!nav)return;
  const list=await call('s_exams'),done=list.filter(e=>e.done),seen=done.filter(e=>e.score!=null),p=seen.map(e=>Math.round(e.score/e.total*100));
  const stat=(i,v,l)=>`<div class="stat">${icon(i)}<div><b>${v}</b>${l}</div></div>`;
  nav.insertAdjacentHTML('afterend',`<div class="hero">Welcome back,<b>${esc(me.name)} 👋</b>One exam at a time. You are doing well to show up.</div><div class="stats">${stat('Exams',list.filter(e=>!e.done&&e.open).length,'Ready to take')}${stat('Profile',done.length,'Taken')}${stat('Reports',p.length?Math.round(p.reduce((a,b)=>a+b,0)/p.length)+'%':'–','Average')}${stat('Stats',p.length?Math.max(...p)+'%':'–','Best')}</div>`);
  $('app').insertAdjacentHTML('beforeend',tab=='Profile'&&p.length?`<div class="q"><h2>Your progress (%)</h2>${chart(p.slice(0,7).reverse().map((n,i)=>({d:'#'+(i+1),n})))}</div>`:`<div class="q tip"><i>💡</i><div><h2>Before you start</h2>Check your internet, charge your device and stay on the exam page.</div></div>`)};
const startBase=start;
start=async e=>{await startBase(e);if(!$('timer'))return;const count=()=>{const t=document.querySelectorAll('#app .q').length,a=document.querySelectorAll('#app input:checked').length;
  if($('prog'))$('prog').innerHTML=`<small>${a} of ${t} answered</small>${bar(a/t*100)}`};
  $('timer').insertAdjacentHTML('afterend','<div id="prog"></div>');count();$('app').addEventListener('change',count)};
home();
