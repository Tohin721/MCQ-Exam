let exams=[];
let rows=[];
const opts=k=>[...new Set(exams.map(e=>e[k]).filter(Boolean))].map(v=>`<option value="${esc(v)}">`).join('');
async function teacher(){exams=await call('t_exams');
  students=tab=='Students'?await call('t_students'):[];
  rows=tab=='Reports'?await call('report'):[];
  const g=tab=='Settings'?await call('guard'):{};
  const h=tab=='Home'?await call('t_home'):null;
  const views={
  Home:()=>dash(h),
  Settings:()=>`<h2>Exam protection</h2><label><input type="checkbox" id="gt" ${g.tabs?'checked':''}> Detect tab/app switching (auto-submit on the 3rd time)</label><label><input type="checkbox" id="gf" ${g.fullscreen?'checked':''}> Full screen exam</label><button onclick="saveGuard()">Save settings</button><p>Copy blocking is always on during exams.</p>`,
  Reports:()=>`<select onchange="byStudent(this.value)"><option value="">Choose a student</option>${[...new Set(rows.map(r=>r.student))].map(n=>`<option>${esc(n)}</option>`).join('')}</select><div id="rs"></div>
    <select onchange="byChapter(this.value)"><option value="">Or choose a chapter</option>${[...new Set(rows.map(chapterName))].map(n=>`<option>${esc(n)}</option>`).join('')}</select><div id="rc"></div>`,
  Exams:()=>exams.map(e=>`<div class="q"><b>${esc(e.title)}</b><br><small>${esc(chapterName(e))}</small><br><button onclick="tagExam(${e.id})">Set chapter</button> <button onclick="openForm(${e.id})">Edit</button> <button onclick="openForm(${e.id},1)">Copy</button> <button onclick="setExam(${e.id},${!e.is_open},${e.released})">${e.is_open?'Close exam':'Open exam'}</button>
    <button onclick="setExam(${e.id},${e.is_open},${!e.released})">${e.released?'Hide scores':'Release scores'}</button> <button onclick="results(${e.id})">Results</button> <button onclick="delExam(${e.id})">Delete</button><div id="r${e.id}"></div></div>`).join('')||'<p>No exams yet. Create one in New exam.</p>',
  'New exam':()=>`<input id="subject" list="subs" placeholder="Subject"> <input id="chapter" list="chs" placeholder="Chapter"><datalist id="subs">${opts('subject')}</datalist><datalist id="chs">${opts('chapter')}</datalist><input id="title" placeholder="Title"> Minutes <input id="min" type="number" value="25"> Lost per wrong <input id="neg" type="number" value="0" step="0.25">
    <label><input type="checkbox" id="now"> Show score right after submitting</label>
    <p>Question, 4 options, then <b>Ans: A/B/C/D</b>. Leave a blank line between questions. # starts a section heading. Write powers as 10^{-19}.</p>
    <textarea id="bulk"></textarea><button onclick="preview()">Preview</button> <button onclick="save()">Save exam</button><div id="pv"></div>`,
  Students:()=>`<h2>Add or reset a student</h2><input id="sn" placeholder="Name"> <input id="sp" placeholder="Password (6+)"> <button onclick="addStudent()">Save student</button><h2>Your students (${students.length})</h2>`+students.map(u=>`<div class="q"><b>${esc(u.name)}</b><br>Exams taken: ${u.taken}<br><button onclick="resetPass(${u.id})">Reset password</button> <button onclick="delStudent(${u.id})">Delete</button></div>`).join(''),
  Stats:()=>`<select onchange="pick(this.value)"><option value="">Choose an exam</option>${exams.map(e=>`<option value="${e.id}">${esc(e.title)}</option>`).join('')}</select><div id="st"></div>`};
  show(head(['Home','Exams','New exam','Students','Reports','Stats','Settings'])+views[tab]())}
async function pick(e){$('st').innerHTML=e?await statsHtml(+e):''}
let students=[];
function byStudent(n){$('rs').innerHTML=rows.filter(r=>r.student==n).map(r=>line(chapterName(r),r)).join('')}
function byChapter(c){const l=rows.filter(r=>chapterName(r)==c),s=l.map(sum),got=s.reduce((a,x)=>a+x.got,0),t=s.reduce((a,x)=>a+x.total,0);
  $('rc').innerHTML=l.length?`<p><b>Class average: ${t?(got/t*100).toFixed(1)+'%':'no scores yet'}</b></p>`+l.map(r=>line(r.student,r)).join(''):''}
async function resetPass(id){const u=students.find(x=>x.id==id),p=prompt(`New password for ${u.name} (6+ characters)`);
  if(p){await call('t_add_student',{n:u.name,p});alert('Password changed')}}
async function tagExam(id){const x=exams.find(e=>e.id==id),s=prompt('Subject',x.subject||'');if(s==null)return;
  const c=prompt('Chapter',x.chapter||'');if(c==null)return;await call('t_tag',{e:id,s:s.trim(),c:c.trim()});teacher()}
async function addStudent(){await call('t_add_student',{n:$('sn').value,p:$('sp').value});await teacher();alert('Student saved')}
async function delStudent(id){if(!confirm('Delete this student and all their results? This cannot be undone.'))return;
  await call('t_del_student',{i:id});await teacher();alert('Student deleted')}
async function delExam(id){if(!confirm('Delete this exam and all its results? This cannot be undone.'))return;
  await call('t_del_exam',{e:id});await teacher();alert('Exam deleted')}
function parse(){const q=[],key=[];let section='';
  for(const b of $('bulk').value.split(/\n\s*\n/)){
    let l=b.split('\n').map(x=>x.trim()).filter(Boolean);
    while(l[0]?.startsWith('#'))section+=(section?'\n':'')+l.shift().slice(1).trim();
    if(!l.length)continue;
    const m=l.pop().match(/^(?:Ans|উত্তর)\s*[:ঃ]\s*(iv|i{1,3}|[কখগঘA-D1-4])\s*[.)]?$/i);
    if(!m||l.length<5){alert(`Check question ${q.length+1}: it needs a question, 4 options and an Ans line`);return}
    const o=l.splice(-4);q.push({section,text:l.join('\n'),options:o});section='';
    const v=m[1].toLowerCase();key.push(String([['ক','খ','গ','ঘ'],['a','b','c','d'],['1','2','3','4'],['i','ii','iii','iv']].map(s=>s.indexOf(v)).find(i=>i>=0)))}
  if(!q.length)return alert('Add at least one question');
  return{questions:q,key}}
const paper=(q,k)=>q.map((x,i)=>`<div class="q">${x.section?`<h3>${fmt(x.section)}</h3>`:''}<p>${i+1}. ${fmt(x.text)}</p>${x.options.map((o,j)=>
  `<label><input type="radio" name="q${i}" value="${j}" ${k?.[i]==j?'checked':''}> ${L[j]}. ${fmt(o)}</label>`).join('')}</div>`).join('');
function preview(){const p=parse();if(p)$('pv').innerHTML=paper(p.questions,p.key)}
async function save(){const p=parse();if(!p)return;
  await call(editing?'t_update_exam':'t_save_exam',{...(editing?{e:editing}:{}),title:$('title').value||'Exam',subject:$('subject').value.trim(),chapter:$('chapter').value.trim(),minutes:+$('min').value||25,negative:+$('neg').value||0,show_now:$('now').checked,...p});tab='Exams';await teacher();alert('Exam saved')}
async function setExam(e,o,r){await call('t_set',{e,o,r});teacher()}
async function results(id){const e=exams.find(x=>x.id==id),rows=await call('t_results',{e:id}),n=e.key.length;
  $('r'+id).innerHTML=rows.map(r=>`<details><summary>${esc(r.name)}: ${r.score==null?'not submitted':`${r.score}/${n} (${(r.score/n*100).toFixed(1)}%)`}</summary>${r.answers?`<button data-n="${esc(r.name)}" onclick="retake(${id},this.dataset.n)">Allow retake</button><br>`+e.key.map((k,i)=>
  `${i+1}) ${L[r.answers[i]]||'blank'} ${r.answers[i]==k?'✓':'✗ correct: '+L[k]}`).join('<br>'):''}</details>`).join('')||'<p>No one has started yet.</p>'}


async function saveGuard(){await call('t_guard',{a:$('gt').checked,f:$('gf').checked});alert('Settings saved')}
const showResults=results;
results=async id=>{await showResults(id);const f=await call('t_flags',{e:id});
  $('r'+id).insertAdjacentHTML('beforeend','<h3>Left the exam</h3>'+(f.map(x=>`${esc(x.name)}: switched away ${x.switches}, left full screen ${x.fs_exits}`).join('<br>')||'Nothing recorded'))};
