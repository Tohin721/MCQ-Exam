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
student=async()=>{await studentView();const g=await call('guard');if(g.notice&&!$('send'))$('app').querySelector('nav')?.insertAdjacentHTML('afterend',`<div class="notice">📢 ${esc(g.notice)}</div>`)};
const root=document.documentElement;
const theme=d=>{root.dataset.theme=d?'dark':'light';try{localStorage.setItem('theme',root.dataset.theme)}catch{}};
try{theme(localStorage.getItem('theme')=='dark')}catch{theme(false)}
document.body.insertAdjacentHTML('beforeend','<button id="mode" aria-label="Switch light or dark">🌓</button>');
$('mode').onclick=()=>theme(root.dataset.theme!='dark');
home();
