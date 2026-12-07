import {setupFinalLab} from './final-lab.mjs';
import {starterFiles,solutionFiles,debugFiles,taskContent,fileDescriptions,STUDENT_ID,normalizeProjectFiles} from './content/projects.mjs';
import {examFiles} from './content/exam-starter.mjs';
import {setupExamReader,renderMarkdown} from './exam-reader.mjs';
import {setupTheoryExam} from './theory-exam.mjs';
import {setupLessons} from './lessons.mjs';
import {setupLearningHub, progressMarkup} from './learning-hub.mjs';
import {groups} from './engine/grader.mjs';
import {zipFiles,readZip} from './zip.mjs';
import {reviewCards} from './review.mjs';
import {setupNavigation} from './navigation.mjs';
import {setupTheme} from './theme.mjs';
import {latestPracticalResult} from './practice-progress.mjs';

const $=selector=>document.querySelector(selector),$$=selector=>[...document.querySelectorAll(selector)];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pretty=value=>typeof value==='string'?value:JSON.stringify(value,null,2);
const KEY='int161-backend-lab-v1';
const bases={guided:starterFiles,exam:examFiles,debug:debugFiles};
const names={guided:'ฝึกทีละข้อ',exam:'ฝึกทั้งชุด',debug:'ฝึกแก้บั๊ก'};
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch{return null;}}
const saved=load();
let state={mode:['guided','exam','debug'].includes(saved?.mode)?saved.mode:'guided',task:taskContent[saved?.task]?saved.task:'identity',projects:{},history:Array.isArray(saved?.history)?saved.history.slice(0,30):[],progress:saved?.progress||{}};
for(const mode of Object.keys(bases))state.projects[mode]=saved?.projects?.[mode]&&typeof saved.projects[mode]==='object'?normalizeProjectFiles(saved.projects[mode]):{...bases[mode]};
let currentFile='src/app.js',view='practice',tab='tests',busy=false,worker=null,booted=false,serial=0,pending=new Map(),logs=[],results=[],lastSummary=null,dirty=true,hints={},saveTimeout,toastTimeout,dialogCleanup;
const editor=$('#editor');
function toast(text){$('#toast').textContent=text;$('#toast').classList.remove('hidden');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('#toast').classList.add('hidden'),4200);}
function persist(){
  clearTimeout(saveTimeout);
  try{localStorage.setItem(KEY,JSON.stringify(state));$('#save-state').textContent='บันทึกอัตโนมัติในเครื่อง';}
  catch{$('#save-state').textContent='บันทึกไม่สำเร็จ กรุณาส่งออก';toast('พื้นที่บันทึกเต็ม กรุณาส่งออก ZIP เก็บงานก่อนปิดเว็บ');}
}
function saveEditor(){if(state.projects[state.mode][currentFile]!==editor.value){state.projects[state.mode][currentFile]=editor.value;dirty=true;}}
function updateLines(){const count=editor.value.split('\n').length;$('#line-numbers').textContent=Array.from({length:count},(_,i)=>i+1).join('\n');updateCursor();}
function updateCursor(){const text=editor.value.slice(0,editor.selectionStart),lines=text.split('\n');$('#cursor-position').textContent=`Ln ${lines.length}, Col ${lines.at(-1).length+1}`;}
editor.addEventListener('input',()=>{saveEditor();updateLines();$('#save-state').textContent='กำลังบันทึก…';clearTimeout(saveTimeout);saveTimeout=setTimeout(persist,350);});
editor.addEventListener('scroll',()=>{$('#line-numbers').scrollTop=editor.scrollTop;});
editor.addEventListener('keyup',updateCursor);editor.addEventListener('click',updateCursor);
editor.addEventListener('keydown',event=>{
  if(event.key==='Tab'){event.preventDefault();const {selectionStart:start,selectionEnd:end}=editor;editor.setRangeText('  ',start,end,'end');editor.dispatchEvent(new Event('input'));}
  if(event.key==='Enter'&&!event.ctrlKey&&!event.metaKey){const start=editor.selectionStart,indent=editor.value.slice(0,start).split('\n').at(-1).match(/^\s*/)[0];if(indent){event.preventDefault();editor.setRangeText('\n'+indent,start,editor.selectionEnd,'end');editor.dispatchEvent(new Event('input'));}}
});
document.addEventListener('keydown',event=>{if(view!=='practice')return;if((event.ctrlKey||event.metaKey)&&event.key==='s'){event.preventDefault();saveEditor();persist();toast('บันทึกโค้ดแล้ว');}if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();if(!busy)runCode();}});
window.addEventListener('beforeunload',()=>{saveEditor();persist();});

function openFile(path,save=true){if(save)saveEditor();if(!(path in state.projects[state.mode]))return;currentFile=path;editor.value=state.projects[state.mode][path];$('#current-file').textContent=path;$('#file-purpose').textContent=fileDescriptions[path]||'ไฟล์ JavaScript ของโปรเจกต์';updateLines();renderFiles();}
function renderFiles(){
  const files=Object.keys(state.projects[state.mode]).filter(p=>p.endsWith('.js'));
  const picker = $('#file-select');
  picker.replaceChildren(...files.map(path => new Option(path.replace('src/', ''), path)));
  picker.value = currentFile;
  picker.onchange = () => openFile(picker.value);
  $('#file-tree').innerHTML='<div class="tree-label">EXPLORER</div>'+files.map(path=>`<button title="${esc(path)}" class="${path===currentFile?'active':''}" data-file="${esc(path)}"><span>${esc(path.replace('src/',''))}</span></button>`).join('');
  $$('#file-tree [data-file]').forEach(b=>b.onclick=()=>openFile(b.dataset.file));
}
function renderNav(){
  const progress=state.progress[state.mode]||{};
  $('#task-nav').innerHTML=groups.map((g,i)=>`<button class="task-nav-item ${g.id===state.task?'active':''} ${progress[g.id]?'done':''}" data-task="${g.id}"><span class="task-number">${progress[g.id]?'✓':i+1}</span>${esc(g.label)}</button>`).join('');
  $$('#task-nav button').forEach(b=>b.onclick=()=>selectTask(b.dataset.task));
}
function selectTask(task){saveEditor();state.task=task;showView('practice');renderProblem();renderNav();openFile(taskContent[task].files[0]);persist();}
function renderProblem(){
  const task=taskContent[state.task],index=groups.findIndex(g=>g.id===state.task),hintLevel=hints[state.mode+state.task]||0;
  $('#task-position').textContent=`ข้อ ${index+1} / 6`;
  $('#problem-content').innerHTML=`<div class="task-meta"><span class="task-category">${state.mode==='debug'?'BUG FIXING':'BACKEND FUNDAMENTALS'}</span><span>◷ ${esc(task.time)}</span></div><h2>${esc(task.title)}</h2><p class="problem-intro">${esc(task.intro)}</p><div class="endpoint"><span class="http-method">${task.method}</span><code>${esc(task.endpoint)}</code></div><div class="requirements-title">สิ่งที่ต้องทำให้ได้</div><ul class="requirements">${task.requirements.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><div class="separator"></div><div class="requirements-title">ไฟล์ที่เกี่ยวข้อง</div><div class="related-files">${task.files.map(p=>`<button title="${esc(p)}" data-related="${esc(p)}">${esc(p.split('/').at(-1))}</button>`).join('')}</div>${state.mode!=='exam'?`<div class="hint-actions"><button id="hint" class="hint-button">◉ ขอคำใบ้ ${hintLevel}/3</button><button id="solution" class="solution-button">ดูเฉลยข้อนี้</button></div>${hintLevel?`<div class="hint-box">${task.hints.slice(0,hintLevel).map((h,i)=>`<p>${i+1}. ${esc(h)}</p>`).join('')}</div>`:''}`:'<div class="hint-actions"><button id="solution" class="solution-button">ดูเฉลยข้อนี้</button></div>'}<div class="task-navigation">${index?'<button id="prev-task">ข้อก่อนหน้า</button>':''}${index<5?'<button id="next-task">ข้อต่อไป</button>':''}</div>`;
  $$('[data-related]').forEach(b=>b.onclick=()=>openFile(b.dataset.related));
  if($('#hint'))$('#hint').onclick=()=>{hints[state.mode+state.task]=Math.min(3,hintLevel+1);renderProblem();};
  if($('#solution'))$('#solution').onclick=showSolution;
  if($('#prev-task'))$('#prev-task').onclick=()=>selectTask(groups[index-1].id);
  if($('#next-task'))$('#next-task').onclick=()=>selectTask(groups[index+1].id);
}
function renderMode(){
  $$('[data-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.mode===state.mode));
  const descriptions={guided:'เริ่มทีละ Endpoint · มีคำใบ้ 3 ระดับ · เก็บความคืบหน้าแยกแต่ละโหมด',exam:'โครงไฟล์จากชุดมิดเทอม · อ่านใบงานจากเมนูอ่านโจทย์และข้อกำหนด · ถ้าเคยทำโหมดนี้แล้ว เลือกเริ่มชุดนี้ใหม่เพื่อใช้ไฟล์ตั้งต้นฉบับนี้',debug:'โค้ดชุดนี้มีบั๊กที่จำลองจากงานเดิม ลองรันเทส อ่านผล แล้วไล่แก้ทีละจุด'};
  $('#mode-note').textContent=descriptions[state.mode];
  $('#check').textContent='✓ ตรวจข้อนี้';
  renderNav();renderProblem();
}
$$('[data-mode]').forEach(b=>b.onclick=()=>{if(busy)return;saveEditor();state.mode=b.dataset.mode;stopRuntime();results=[];lastSummary=null;renderMode();openFile(currentFile in state.projects[state.mode]?currentFile:'src/app.js',false);renderTests();updateOverview();persist();});
function paintTheoryNavigation(mode,running){$$('[data-theory-destination]').forEach(b=>{const active=view==='theory'&&b.dataset.theoryDestination===mode;b.classList.toggle('active',active);b.setAttribute('aria-current',active?'page':'false');b.disabled=running&&b.dataset.theoryDestination!=='exam';});}
function openTheoryDestination(mode){if(mode==='practice')theoryExam.openPractice();else if(mode==='answers')theoryExam.openAnswers();else theoryExam.openMock();showView('theory');}
$$('[data-view]').forEach(b=>b.onclick=()=>b.dataset.theoryDestination?openTheoryDestination(b.dataset.theoryDestination):showView(b.dataset.view));
function showView(next, updateHash = true) {
  const views = ['home','final-doc','final-lab','final-solutions','cheatsheet','practice','history','review','exam-doc','solutions','theory','lessons'];
  if (!views.includes(next)) next = 'home';
  if(next!=='theory'&&theoryExam.isExamRunning()){
    modal('กำลังจำลองสอบ Close Book','<p>หากออกไปอ่านเนื้อหาหรือเปิดส่วนอื่น ต้องส่งข้อสอบจำลองรอบนี้ก่อน เวลายังคงเดินอยู่</p>',[{label:'กลับไปทำต่อ'},{label:'ส่งข้อสอบและออก',primary:true,action:()=>{theoryExam.finishExam();showView(next,updateHash);}}]);return;
  }
  const changed=view!==next;view = next;
  const finalTabs={'final-doc':'doc','final-lab':'code','final-solutions':'answer'};
  const visibleView=next in finalTabs?'final-lab':next;
  for (const target of views.filter(id=>!['final-doc','final-solutions'].includes(id))) $('#' + target + '-view').classList.toggle('hidden', target !== visibleView);
  $$('[data-view]').forEach(button => {const active=button.dataset.view===next;button.classList.toggle('active',active);button.setAttribute('aria-current',active?'page':'false');});
  paintTheoryNavigation(theoryExam.mode(),theoryExam.isExamRunning());
  $('#practice-shortcuts').hidden = next !== 'practice';
  $('#final-practice-shortcuts').hidden = next !== 'final-lab';
  if(next in finalTabs){$('#final-navigation').open=true;finalLab.open(finalTabs[next]);}
  if(next==='cheatsheet')$('#final-navigation').open=true;
  $('#save-state').hidden=next!=='practice';
  $('#current-section').textContent={home:'หน้าหลัก',lessons:'อ่านเนื้อหา',theory:'ข้อสอบทฤษฎี',practice:'ฝึกปฏิบัติ',history:'ความคืบหน้า',review:'ทบทวนก่อนสอบ','exam-doc':'ใบงานมิดเทอม',solutions:'เฉลยมิดเทอม','final-doc':'โจทย์และข้อกำหนดไฟนอล','final-lab':'เขียนโค้ดไฟนอล','final-solutions':'เฉลยไฟนอล',cheatsheet:'สูตรลัดทำแล็บห้องสอบ'}[next];
  if(['practice','exam-doc','solutions'].includes(next))$('#midterm-navigation').open=true;
  if (next === 'lessons') reading.refresh();
  if (next === 'history') renderHistory();
  if (next === 'home') renderHome();
  if(changed){window.scrollTo(0,0);$('#main').focus({preventScroll:true});}
  if (updateHash && location.hash !== '#' + next) window.history.pushState(null, '', '#' + next);
}
function renderHome() {
  learningHub.render({reading:reading.progress(), theory:theoryExam.progress(), practical:finalLab.progress(),mock:theoryExam.mockProgress()});
}

function selectTab(next){tab=next;$$('[data-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.tab===next));for(const t of ['tests','request','console','database'])$('#'+t+'-pane').classList.toggle('hidden',t!==next);if(next==='database'&&booted)refreshDatabase();}
$$('[data-tab]').forEach(b=>b.onclick=()=>selectTab(b.dataset.tab));

function setBusy(value){busy=value;editor.readOnly=value;$('#midterm-stop').disabled=!value;$$('#run,#check,#check-all,#send-request,#reset,#suite,#export,[data-mode]').forEach(b=>b.disabled=value);$('#runtime-state').classList.toggle('running-pulse',value);}
function stopRuntime(){worker?.terminate();worker=null;booted=false;dirty=true;for(const p of pending.values()){clearTimeout(p.timer);p.reject(new Error('หยุดการทำงานแล้ว'));}pending.clear();$('#runtime-state').innerHTML='<span class="runtime-dot"></span>Browser practice';}
function createWorker(){
  worker=new Worker(new URL('./engine/worker.mjs',import.meta.url),{type:'module'});
  worker.onmessage=({data})=>{
    if(data.event==='log'){logs.push(data.text);renderLogs();return;}
    if(data.event==='result'){results.push(data.result);renderTests();return;}
    const p=pending.get(data.id);if(!p)return;clearTimeout(p.timer);pending.delete(data.id);if(data.ok)p.resolve(data.result);else p.reject(Object.assign(new Error(data.error.message),{stack:data.error.stack}));
  };
  worker.onerror=event=>{const error=new Error(event.message||'โหลด Worker ไม่สำเร็จ กรุณาเปิดเว็บผ่าน HTTP/HTTPS');for(const p of pending.values()){clearTimeout(p.timer);p.reject(error);}pending.clear();worker?.terminate();worker=null;booted=false;};
}
function call(action,args={}){return new Promise((resolve,reject)=>{const id=++serial;const timer=setTimeout(()=>{pending.delete(id);reject(new Error('โค้ดใช้เวลานานเกิน 12 วินาที ตรวจว่ามี loop ที่ไม่จบหรือไม่'));stopRuntime();},12000);pending.set(id,{resolve,reject,timer});worker.postMessage({id,action,...args});});}
async function boot(){saveEditor();if(booted&&!dirty)return;stopRuntime();logs=[];renderLogs();createWorker();await call('boot',{files:state.projects[state.mode]});booted=true;dirty=false;$('#runtime-state').innerHTML='<span class="runtime-dot"></span>รันแล้ว · ข้อมูลฝึกพร้อม';}
async function runCode(){setBusy(true);selectTab('console');try{await boot();toast('รันแล้ว ลองเรียก API หรือตรวจเทสได้เลย');}catch(error){reportError(error);}finally{setBusy(false);}}
function reportError(error){logs.push('ERROR: '+error.message);renderLogs();selectTab('console');toast(error.message);}
function renderLogs(){$('#console-output').textContent=logs.length?logs.join('\n'):'Console พร้อมแสดงผลเมื่อรันโค้ด';$('#log-count').textContent=logs.length;}
async function checkTests(group){
  if(busy)return;setBusy(true);selectTab('tests');results=[];lastSummary=null;renderTests(true);
  try{
    await boot();const suite=$('#suite').value;
    lastSummary=await call('grade',{options:{suite,group,studentId:STUDENT_ID}});
    const summary=lastSummary;
    const done={...(state.progress[state.mode]||{})};
    for(const g of groups){const matching=summary.results.filter(r=>r.group===g.id);if(matching.length)done[g.id]=matching.every(r=>r.passed);}
    state.progress[state.mode]=done;
    const entry={time:Date.now(),mode:state.mode,suite,group,passed:summary.passed,total:summary.total,score:summary.score,maxScore:summary.maxScore};
    state.history.unshift(entry);state.history=state.history.slice(0,30);persist();renderNav();renderTests();updateOverview();
    toast(summary.passed===summary.total?'ผ่านทุกเทสในชุดที่เลือกแล้ว!':`ผ่าน ${summary.passed}/${summary.total} เทส ลองเปิดดูรายละเอียดข้อที่ยังไม่ผ่าน`);
  }catch(error){reportError(error);$('#tests-pane').innerHTML=`<div class="empty-state"><strong>ยังตรวจคำตอบไม่ได้</strong><p>${esc(error.message)}</p><p>แก้ปัญหาการรันก่อน แล้วกดตรวจอีกครั้ง</p></div>`;}
  finally{setBusy(false);}
}
$('#run').onclick=runCode;
$('#check').onclick=()=>checkTests(state.task);
$('#check-all').onclick=()=>checkTests('all');
$('#midterm-stop').onclick=stopRuntime;
function renderTests(loading=false){
  $('#test-count').textContent=results.length;
  if(!results.length){$('#tests-pane').innerHTML=`<div class="empty-state"><span class="empty-icon">${loading?'…':'✓'}</span><strong>${loading?'กำลังรันโค้ดและตรวจ Request…':'เขียนโค้ด แล้วลองตรวจข้อแรก'}</strong><p>${loading?'เทสจะตรวจจาก Response ที่ได้จากโค้ดของคุณ':'เลือกเกณฑ์ตัวตรวจมิดเทอมเดิม หรือชุดตรวจครบตามข้อกำหนดได้'}</p></div>`;return;}
  const passed=results.filter(r=>r.passed).length,max=results.reduce((n,r)=>n+r.points,0),score=results.reduce((n,r)=>n+(r.passed?r.points:0),0);
  $('#tests-pane').innerHTML=`<div class="test-summary"><span class="score-badge">${passed} / ${results.length}</span><span>เทสที่ผ่าน${max?` · ${score}/${max} คะแนน`:''}</span><span class="summary-note">${results[0].suite==='original'?'เกณฑ์ตัวตรวจเดิม · ทั้งชุดรวม 110 คะแนน คิดเต็ม 100':'เกณฑ์ตามข้อกำหนด · แสดงแยกจากคะแนนตัวตรวจเดิม'}</span></div>`+results.map((r,i)=>`<details class="test-row ${r.status}"><summary><span class="test-status">${r.passed?'✓':r.status==='blocked'?'!':'×'}</span><span class="test-name">${esc(r.name)}</span><span class="test-points">${r.points?(r.passed?r.points:0)+'/'+r.points:r.passed?'ผ่าน':r.status==='blocked'?'ติดขั้นก่อน':'ยังไม่ผ่าน'}</span></summary><div class="test-details">${r.passed?'<p>ผลการทดสอบตรงตามเกณฑ์ของเคสนี้</p>':`<p>${esc(r.message)}</p>${r.expected!==undefined?`<div class="diagnostic"><div>คาดหวัง<pre>${esc(pretty(r.expected))}</pre></div><div>ได้จริง<pre>${esc(pretty(r.actual)??'undefined')}</pre></div></div>`:''}${state.mode!=='exam'?`<p>คำใบ้: ${esc(r.hint)}</p><button data-error-file="${esc(r.file)}">เปิด ${esc(r.file.split('/').at(-1))}</button>`:''}`}${r.request?`<pre>${esc(r.request.method+' '+r.request.url)}${r.response?'\nHTTP '+r.response.status+'\n'+esc(r.response.text.slice(0,5000)):''}</pre>`:''}</div></details>`).join('');
  $$('[data-error-file]').forEach(b=>b.onclick=()=>{openFile(b.dataset.errorFile);$('#workspace').scrollIntoView({behavior:'smooth'});});
}
function updateOverview(){const recent=latestPracticalResult(state.history,state.mode);$('#overview-passed').textContent=recent?`${recent.passed} / 11`:'— / 11';$('#overview-mode').textContent='เทสเดิมล่าสุด · '+names[state.mode];}

$('#send-request').onclick=async()=>{
  if(busy)return;const method=$('#request-method').value,url=$('#request-url').value.trim();
  if(!url.startsWith('/api/')){toast('ใช้ path ที่เริ่มด้วย /api/68130500000/');return;}
  let body;try{if(!['GET','DELETE'].includes(method)&&$('#request-body').value.trim())body=JSON.parse($('#request-body').value);}catch{toast('Request Body ไม่ใช่ JSON ที่ถูกต้อง');return;}
  setBusy(true);try{await boot();const r=await call('request',{request:{method,url,body,headers:{'content-type':'application/json'}}});$('#response-status').textContent='HTTP '+r.status;try{$('#response-body').textContent=JSON.stringify(JSON.parse(r.text),null,2);}catch{$('#response-body').textContent=r.text||'(ไม่มี Response Body)';}selectTab('request');}catch(error){reportError(error);}finally{setBusy(false);}
};
$('#request-body').value=JSON.stringify({country_code:'T99',name:'My Practice Country',continent:'Asia',region:'Southeast Asia',surface_area:50000,population:1500000,head_of_state:'Practice Governor'},null,2);
async function refreshDatabase(){if(busy)return;try{if(!booted){$('#database-content').textContent='กดรันโค้ดก่อนดูข้อมูลฝึก';return;}const data=await call('snapshot');$('#database-content').innerHTML=`<table><thead><tr><th>ID</th><th>Code</th><th>Country</th><th>Continent</th><th>Population</th><th>Cities</th></tr></thead><tbody>${data.countries.map(c=>`<tr><td>${c.id}</td><td>${esc(c.country_code)}</td><td>${esc(c.name)}</td><td>${esc(c.continent)}</td><td>${Number(c.population).toLocaleString('en-US')}</td><td>${data.cities.filter(city=>city.country_id===c.id).length}</td></tr>`).join('')}</tbody></table>`;}catch(error){toast(error.message);}}
$('#refresh-db').onclick=refreshDatabase;

function modal(title,content,actions=[]){dialogCleanup?.();$('#dialog-title').textContent=title;$('#dialog-content').innerHTML=content;$('#dialog-actions').replaceChildren();for(const a of actions){const b=document.createElement('button');b.className='button '+(a.primary?'primary':'secondary');b.textContent=a.label;b.onclick=()=>{if(a.close!==false)$('#dialog').close();a.action?.();};$('#dialog-actions').append(b);}if(!$('#dialog').open)$('#dialog').showModal();}
$('#dialog-close').onclick=()=>$('#dialog').close();$('#dialog').addEventListener('click',event=>{if(event.target===$('#dialog')){const r=$('#dialog').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)$('#dialog').close();}});
function showSolution(){
  const files=taskContent[state.task].files;
  modal('เฉลยอ้างอิง — '+taskContent[state.task].title,`<p>ลองอ่านแล้วกลับไปเขียนเองก่อน คุณสามารถเลือกดูทีละไฟล์ด้านล่างได้ การเปิดดูยังไม่เปลี่ยนโค้ดของคุณ</p><select id="solution-file" aria-label="ไฟล์เฉลย">${files.map(p=>`<option value="${esc(p)}">${esc(p)}</option>`).join('')}</select><pre id="solution-code">${esc(solutionFiles[files[0]])}</pre>`,[{label:'กลับไปลองเอง'},{label:'ใช้เฉลยไฟล์ที่ดูอยู่',primary:true,action:()=>{const path=$('#solution-file').value;saveEditor();state.projects[state.mode][path]=solutionFiles[path];dirty=true;openFile(path,false);persist();toast('แทนเฉพาะไฟล์ที่เลือกแล้ว ไฟล์อื่นยังเป็นโค้ดของคุณ');}}]);
  $('#solution-file').onchange=()=>$('#solution-code').textContent=solutionFiles[$('#solution-file').value];
}
$('#reset').onclick=()=>modal('เริ่มชุด '+names[state.mode]+' ใหม่?',`<p>โค้ดในโหมดนี้จะกลับเป็นไฟล์เริ่มต้น ส่วนโหมดอื่นและประวัติยังอยู่ หากต้องการเก็บโค้ดปัจจุบัน ให้ส่งออก ZIP ก่อน</p>`,[{label:'ยกเลิก'},{label:'เริ่มใหม่',primary:true,action:()=>{stopRuntime();state.projects[state.mode]={...bases[state.mode]};state.progress[state.mode]={};editor.value=state.projects[state.mode][currentFile]||'';openFile(currentFile);results=[];lastSummary=null;renderTests();renderNav();persist();toast('เริ่มโหมดนี้ใหม่แล้ว');}}]);
function help(event) {
 const menu=$('#menu-drawer');if(menu.open)menu.close();
 modal('วิธีใช้ — เตรียมสอบ INT161',`<div class="usage-guide">
 <section><h3>เริ่มใช้งานใน 4 ขั้น</h3><ol><li><strong>อ่านเนื้อหา:</strong> เริ่มจากบทหลักไฟนอล ค้นหาเรื่องที่ติด ดูตัวอย่าง แล้วกดทำเครื่องหมายว่าอ่านแล้ว พื้นฐานเสริมกับแพทเทิร์นมิดเทอมอยู่ท้ายชุด</li><li><strong>ฝึกทฤษฎี:</strong> เมนูซ้ายแยกฝึกตอบทีละข้อ / จำลองสอบ / อ่านเฉลยครบ 55 ข้อ เลือก TH/ENG ได้ ตอบผิดแล้วกดอ่านเรื่องที่เกี่ยวข้องหรือทบทวนเฉพาะข้อที่เคยผิด</li><li><strong>ลงมือทำปฏิบัติ:</strong> อ่านโจทย์ก่อน เลือกข้อจากเมนูซ้าย แก้ไฟล์ที่เกี่ยวข้อง กดรัน → ตรวจข้อนี้ → ตรวจทั้งชุด เปิดผลที่ไม่ผ่านดู Expected/Actual และใช้คำใบ้หรืออ่านเฉลยได้</li><li><strong>เช็กสิ่งที่ต้องทบทวน:</strong> เปิด “ผลการฝึกในเครื่องนี้” ดูเรื่องที่อ่าน คะแนนทฤษฎี ผลจำลองสอบ และผลตรวจไฟนอลรายข้อ แล้วกดกลับไปฝึกข้อนั้นต่อ</li></ol></section>
 <section><h3>ทฤษฎี 3 วิธีใช้</h3><table><tr><th>โหมด</th><th>เหมาะกับ</th><th>เฉลย</th></tr><tr><td>ฝึกตอบทีละข้อ</td><td>ฝึกคิดและเช็กความเข้าใจ</td><td>กดตรวจแล้วเห็นทันที</td></tr><tr><td>อ่านเฉลยครบ 55 ข้อ</td><td>อ่านโจทย์พร้อมคำตอบและเหตุผล</td><td>แสดงทันที ไม่เพิ่มคะแนน</td></tr><tr><td>จำลองสอบ 60 นาที</td><td>ซ้อม Close Book และบริหารเวลา</td><td>เห็นหลังส่งหรือหมดเวลา</td></tr></table><p>คะแนนครั้งแรกแยกจากผลแก้ถูกหลังทบทวน เวลาจำลองสอบทฤษฎีเดินต่อแม้รีเฟรชหรือปิดหน้า ส่งแล้วแก้รอบนั้นไม่ได้ ระหว่างสอบปุ่มเปิดเฉลยและฝึกโหมดอื่นจะปิดไว้</p></section>
 <section><h3>ปฏิบัติไฟนอลและมิดเทอมใช้แบบเดียวกัน</h3><p>ทั้งสองชุดมีเมนูอ่านโจทย์ / เขียนโค้ดและตรวจเทส / ดูเฉลย ระหว่างทำกด “อ่านโจทย์และข้อกำหนด” เพื่อเปิดอ่านบนเว็บ ปิดหรือกด Esc แล้วเขียนต่อได้ ไม่ต้องดาวน์โหลด ผลตรวจอยู่ในกรอบเดียวกัน ใช้ปุ่มรัน ตรวจข้อนี้ ตรวจทั้งชุด หรือหยุดการรันเมื่อต้องการแก้โค้ด</p><p>ไฟนอลจำลองรูปแบบมิดเทอมให้เติม 8 ไฟล์: app, Route, Schema, Validation Middleware, Service, Repository, DTO Mapper และ Error Handler เริ่มเชื่อม app.js ก่อน แล้วทำ 6 ข้อ มี 31 เทส / 100 คะแนนฝึก ผลรายข้อเก็บแยกกันและรวมในหน้าความคืบหน้า เมื่อโค้ดเปลี่ยนจะแจ้งว่าต้องตรวจใหม่ PUT/DELETE มีข้อมูลทดสอบแยกจาก POST ใบโจทย์จัดเป็นคำชี้แจง / Schema / โครงสร้างไฟล์ / Response / Endpoint พร้อม Input, Status และตัวอย่างเหมือนรูปแบบมิดเทอม แต่เป็นเนื้อหาไฟนอล มิดเทอมมีฝึกทีละข้อ / ฝึกทั้งชุด / ฝึกแก้บั๊ก และเลือกตัวตรวจเดิมหรือเกณฑ์ตามข้อกำหนดได้ ไม่มีตัวจับเวลาปฏิบัติมิดเทอมแล้ว</p><p>ในโจทย์ปฏิบัติแต่ละข้อกด “ดูเฉลยข้อนี้” ได้เลย ไฟนอลเปิดคำอธิบายและเฉพาะไฟล์ที่เกี่ยวข้อง เลือกดูครบทั้งโปรเจกต์ได้ แล้วกดกลับไปทำโจทย์ โค้ดที่เขียนไว้ยังอยู่ มิดเทอมเปิดเฉลยรายข้อในหน้าต่างเดียวกัน</p><p>ปุ่มดาวน์โหลดโค้ด ZIP / เฉลย ZIP / ใบโจทย์ .md อยู่บนสุดเฉพาะหน้าอ่านโจทย์ของแต่ละชุด เปิดส่วนดาวน์โหลดก่อนแล้วเลือกไฟล์ ปุ่มเหล่านี้กดแล้วดาวน์โหลดทันที ส่วนอ่านโจทย์และเฉลยบนเว็บใช้ได้โดยไม่ดาวน์โหลด</p><p>ต้องการเก็บงานหรือย้ายเครื่องให้ดาวน์โหลดโค้ด ZIP แล้วใช้ “นำเข้าโค้ดไฟนอลจาก ZIP” หรือ “นำเข้าโค้ดมิดเทอมจาก ZIP” ในหน้าอ่านโจทย์ของชุดเดียวกัน ZIP สำรองโค้ด ไม่รวมคะแนนทฤษฎีหรือความคืบหน้าการอ่าน การนำเข้าโค้ดไฟนอลจะเริ่มผลตรวจใหม่ รองรับ ZIP รุ่นเดิม 3 ไฟล์โดยย้ายไปโครงใหม่และเก็บต้นฉบับไว้ใน previous-work ใน ZIP เมื่อตัวฝึกอัปเดต ให้ตรวจการเชื่อม Route กับ Error Handler และตรวจเทสใหม่</p></section>
 <section><h3>ใช้งานบนมือถือและ iPad</h3><p>ปุ่มก่อนหน้า/ถัดไปอยู่คู่กัน ส่วนปุ่มทำทฤษฎีและไปฝึกปฏิบัติอยู่กลุ่มถัดลงมา ปุ่มรันโค้ด ตรวจเทส และแท็บผลลัพธ์จัดเป็นแถวขนาดสม่ำเสมอ แตะได้ง่ายทั้งแนวตั้งและแนวนอน บนจอกว้างไม่เกิน 1100px เมนูหลักจะเปิดเป็นแผงด้านข้าง กด ☰ เพื่อเปิด เลือกหน้าหรือข้อฝึกแล้วแผงจะปิดให้อัตโนมัติ และกด × เพื่อปิดได้ทุกเมื่อ</p></section><section><h3>ธีมและการบันทึก</h3><p>แถบเมนูใช้พื้นขาวอมฟ้าในธีมสว่าง พร้อมหัวข้อแยกกลุ่มและแถบสีบอกหน้าที่เลือก ธีมมืดจะเปลี่ยนแถบเมนูและเนื้อหาไปด้วยกัน</p><p>พื้นที่โค้ด ตัวอย่าง เฉลย Console และ JSON ใช้คู่สีตามธีมเดียวกัน: โหมดสว่างเป็นพื้นอ่อนตัวอักษรเข้ม โหมดมืดเป็นพื้นเข้มตัวอักษรอ่อน รวมเลขบรรทัดและข้อความขณะกำลังรัน ฟอนต์โค้ดมีฟอนต์สำรองภาษาไทยสำหรับคอมเมนต์ ช่องเลือกไฟล์มิดเทอมแสดงบนจอใหญ่ด้วย</p><p>🌙 เปลี่ยนเป็นโหมดมืด · ☀️ เปลี่ยนเป็นโหมดสว่าง ปุ่มอีโมจิอยู่ด้านบนทุกหน้า ธีมจำค่าที่เลือกได้ กดซ่อนเมนูเพื่อเพิ่มพื้นที่อ่าน/เขียน บนมือถือเปิดเมนูเพื่อเลือกข้อแล้วเมนูจะปิดให้อัตโนมัติ</p><p>ข้อมูลเก็บเฉพาะเบราว์เซอร์และโปรไฟล์นี้ ไม่ซิงก์ข้ามเครื่อง คนที่เปิดลิงก์จากเครื่องตนเองจะมีข้อมูลแยกกัน หากเว็บแจ้งบันทึกโค้ดไม่ได้ ให้ดาวน์โหลด ZIP เก็บไว้ก่อนปิดหน้า</p></section>
 <details class="usage-details"><summary>หัวข้อสอบและขอบเขตชุดฝึก</summary><p>ตามประกาศ: MCQ 55 ข้อ Single Choose / 60 นาที / Close Book ครอบคลุม Prisma Pagination/Filtering/Relations, Authentication/Authorization และ Input Validation ปฏิบัติเน้น Prisma, Validation และ Exception Handler มี Project Template ให้ แต่ยังไม่ระบุเวลา/คะแนนย่อย/Domain จริง</p><p>ข้อสอบและน้ำหนักในเว็บเป็นชุดฝึกที่ออกแบบจากหัวข้อกับไฟล์เรียน ไม่ใช่ข้อสอบจริง เว็บรัน JavaScript และ Zod จริงผ่าน Express/Prisma/MySQL2 Simulator ตามชุดฝึก หากต้องการรัน Node/Prisma/MySQL จริงให้ใช้ ZIP, Node 24 และ Docker Desktop รัน npm run ready แล้วเปิดอีก Terminal รัน npm test วิธีเต็มอยู่ใน RUN-LOCALLY.md วันสอบยึด Template และคำสั่งของอาจารย์</p></details></div>`,[{label:'อ่านเนื้อหา',action:()=>showView('lessons')},{label:'ฝึกทฤษฎี',action:()=>openTheoryDestination('practice')},{label:'อ่านโจทย์ไฟนอล',primary:true,action:()=>showView('final-doc')}]);
 if(event?.currentTarget?.id === 'runtime-help'){
   const scope = $('#dialog .usage-details');
   scope.open = true;
   scope.scrollIntoView({block:'start'});
 } else {
   $('#dialog').scrollTop = 0;
 }
}

$('#help').onclick = help;
$('#help-top').onclick = help;
$('#runtime-help').onclick = help;

function renderHistory() {
  const read=reading.progress(),theory=theoryExam.progress(),practical=finalLab.progress(),mock=theoryExam.mockProgress();
  $('#clear-history').hidden=!state.history.length;
  const finalMarkup=practical?`<p>ตรวจโค้ดปัจจุบันแล้ว ${practical.checkedTasks}/6 ข้อ · ผ่าน ${practical.passed}/${practical.total} เทส · ได้ ${practical.score}/${practical.maxScore} คะแนนจากข้อที่ตรวจ</p>${practical.staleTasks?'<p class="usage-note">มี '+practical.staleTasks+' ข้อที่ผลตรวจเป็นของโค้ดเวอร์ชันก่อน กดตรวจใหม่เพื่ออัปเดต</p>':''}<div class="final-progress-grid">${practical.tasks.map(t=>`<article><h3>${esc(t.title)}</h3><p>${t.stale?'โค้ดเปลี่ยน · ต้องตรวจใหม่':t.fresh?'ผ่าน '+t.summary.passed+'/'+t.summary.total+' เทส · '+t.summary.score+'/'+t.points+' คะแนนฝึก':'ยังไม่ตรวจ'}</p><button class="button secondary" data-progress-final="${t.id}">ทำข้อนี้ต่อ</button></article>`).join('')}</div>`:'<p class="muted">ยังไม่มีผลตรวจไฟนอล เลือกอ่านโจทย์แล้วเริ่มทำทีละข้อได้เลย</p>';
  const recent=state.history.length?'<div class="history-list">'+state.history.map(r=>`<div class="history-item"><span class="test-status">${r.passed===r.total?'✓':'◷'}</span><div><strong>${esc(names[r.mode])} · ${r.group==='all'?'ตรวจทุกข้อ':esc(taskContent[r.group]?.title||r.group)}</strong><div class="history-meta">${new Date(r.time).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'})} · ${r.suite==='original'?'เกณฑ์มิดเทอมเดิม':'เกณฑ์ตามข้อกำหนด'}</div></div><span class="history-score">${r.passed}/${r.total}</span></div>`).join('')+'</div>':'<p class="muted">ยังไม่มีประวัติตรวจมิดเทอม</p>';
  $('#history-content').innerHTML=progressMarkup(read,theory)+`<p class="local-results-note">อ่านล่าสุด · ${esc(read.last)}</p><div class="hub-links"><button id="progress-reading" class="button secondary">อ่านต่อ</button><button id="progress-theory" class="button secondary">ฝึกทฤษฎีต่อ</button>${theory.wrong?'<button id="progress-wrong" class="button secondary">ทบทวนข้อที่เคยผิด</button>':''}</div><section class="progress-section"><h2>จำลองสอบทฤษฎีล่าสุด</h2><p>${mock.status==='submitted'?'ได้ '+mock.correct+'/55 คะแนน · ตอบ '+mock.answered+'/55 ข้อ':mock.status==='running'?'กำลังจำลองสอบ':'ยังไม่ได้เริ่มจำลองสอบ 60 นาที'}</p><button id="progress-mock" class="button secondary">${mock.status==='submitted'?'ดูผลจำลองสอบ':'เปิดจำลองสอบ'}</button></section><section class="progress-section"><h2>ปฏิบัติไฟนอล · ผลของโค้ดที่เขียน</h2>${finalMarkup}<div class="hub-links"><button id="progress-final-doc" class="button secondary">อ่านโจทย์ไฟนอล</button><button id="progress-final-code" class="button primary">เขียนโค้ดและตรวจเทส</button></div></section><details class="practice-history"><summary>ประวัติมิดเทอมเดิม · ${state.history.length} ครั้งล่าสุด</summary>${recent}</details>`;
  $('#progress-reading').onclick=()=>showView('lessons');$('#progress-theory').onclick=()=>openTheoryDestination('practice');
  if($('#progress-wrong'))$('#progress-wrong').onclick=()=>{theoryExam.reviewWrong();showView('theory');};
  $('#progress-mock').onclick=()=>openTheoryDestination('exam');
  $('#progress-final-doc').onclick=()=>showView('final-doc');$('#progress-final-code').onclick=()=>showView('final-lab');
  $$('[data-progress-final]').forEach(b=>b.onclick=()=>finalLab.openTask(b.dataset.progressFinal));
}

$('#clear-history').onclick=()=>modal('ล้างประวัติตรวจมิดเทอมในเครื่องนี้?',`<p>ล้างเฉพาะประวัติผลตรวจ โค้ดที่เขียนไว้ยังอยู่</p>`,[{label:'ยกเลิก'},{label:'ล้างประวัติ',primary:true,action:()=>{state.history=[];persist();renderHistory();updateOverview();}}]);
const reviewMarkup=cards=>'<div class="review-grid">'+cards.map(c=>`<article class="review-card"><div class="review-label">${esc(c.tag)}</div><h3>${esc(c.title)}</h3>${c.body}<button class="text-button" data-review-chapter="${c.chapter}">อ่านบทเต็ม</button></article>`).join('')+'</div>';
const coreReview=['prisma','filtering','jwt','validation','errors'];
$('#review-content').innerHTML='<p class="usage-note">ไฟนอล: MCQ 55 ข้อ 60 นาที Close Book · เฉลี่ยประมาณ 65 วินาทีต่อข้อ แผนฝึกแนะนำ: รอบแรก 45 นาที / ทบทวน 12 นาที / ตรวจส่ง 3 นาที ส่วนเวลาปฏิบัติยังไม่ระบุ</p>'+reviewMarkup(reviewCards.filter(c=>coreReview.includes(c.chapter)))+'<details class="hub-scope"><summary>พื้นฐานเสริมและมิดเทอมเดิม</summary>'+reviewMarkup(reviewCards.filter(c=>!coreReview.includes(c.chapter)))+'</details>';


$$('[data-review-chapter]').forEach(button => button.onclick = () => { showView('lessons'); reading.openChapter(button.dataset.reviewChapter); });

function download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$('#export').onclick=async()=>{
  saveEditor();persist();setBusy(true);
  try{
    const files={...state.projects[state.mode]};
    for(const path of ['database/init.sql','practice/package.json','practice/package-lock.json','practice/compose.yaml','practice/.env.example','practice/README.md','practice/tests/test-runner.mjs','practice/tests/midterm-original.mjs','src/engine/grader.mjs','docs/MIDTERM_EXAM.md']){
      const r=await fetch(new URL('../'+path,import.meta.url));if(!r.ok)throw new Error('โหลดไฟล์สำหรับส่งออกไม่สำเร็จ: '+path);
      const name=path==='practice/README.md'?'RUN-LOCALLY.md':path==='docs/MIDTERM_EXAM.md'?'README.md':path.startsWith('practice/')?path.slice(9):path==='src/engine/grader.mjs'?'tests/grader.mjs':path;files[name]=await r.text();
    }
    files['lab-workspace.json']=JSON.stringify({version:1,mode:state.mode,files:state.projects[state.mode]},null,2);
    download(zipFiles(files),`int161-${state.mode}-${new Date().toISOString().slice(0,10)}.zip`);toast('ส่งออกโปรเจกต์พร้อมตัวตรวจและฐานข้อมูลแล้ว');
  }catch(error){toast(error.message);}finally{setBusy(false);}
};
function importProject(){
  const input=document.createElement('input');input.type='file';input.accept='.zip,.json';
  input.onchange=async()=>{const file=input.files?.[0];if(!file)return;if(file.size>6_000_000){toast('ไฟล์ต้องไม่เกิน 6 MB');return;}
    try{const raw=file.name.endsWith('.json')?JSON.parse(await file.text()):await readZip(await file.arrayBuffer());let files;
      if(raw.files)files=raw.files;
      else if(raw['lab-workspace.json'])files=JSON.parse(raw['lab-workspace.json']).files;
      else{files={};for(const [path,content]of Object.entries(raw)){const start=path.indexOf('src/');if(start>=0&&path.endsWith('.js'))files[path.slice(start)]=content;}}
      files = normalizeProjectFiles(files || {});
      if(typeof files['src/app.js']!=='string')throw new Error('ต้องมีไฟล์ src/app.js ในโปรเจกต์');
      for(const [path,content]of Object.entries(files))if((!path.startsWith('src/') && path!=='student.json')||path.includes('..')||typeof content!=='string'||content.length>200000)throw new Error('โครงสร้างไฟล์ที่นำเข้าไม่ถูกต้อง');
      modal('นำเข้าโปรเจกต์ในโหมดนี้?',`<p>จะนำเข้า ${Object.keys(files).length} ไฟล์แทนโค้ดในโหมด ${esc(names[state.mode])} เทสใช้รหัสฝึก 68130500000 หากโปรเจกต์ใช้รหัสอื่นต้องแก้ prefix ให้ตรง</p>`,[{label:'ยกเลิก'},{label:'นำเข้า',primary:true,action:()=>{stopRuntime();state.projects[state.mode]=files;state.progress[state.mode]={};currentFile='src/app.js';editor.value=files[currentFile];openFile(currentFile);persist();renderNav();showView('practice');toast('นำเข้าโปรเจกต์แล้ว');}}]);
    }catch(error){toast('นำเข้าไม่ได้: '+error.message);}
  };input.click();
}

editor.value=state.projects[state.mode][currentFile];renderMode();openFile(currentFile);updateOverview();
setupTheme();
setupNavigation();
setupExamReader();
fetch(new URL('../docs/FINAL_LAB_CHEATSHEET.md',import.meta.url)).then(r=>{if(!r.ok)throw new Error();return r.text();}).then(s=>{$('#cheatsheet-document').innerHTML=renderMarkdown(s);}).catch(()=>{$('#cheatsheet-document').textContent='โหลด Cheat Sheet ไม่สำเร็จ ลองรีเฟรชหรือกดปุ่มดาวน์โหลดด้านบน';});
$('#midterm-import').onclick=importProject;
$('#midterm-resume').onclick=()=>showView('practice');
const theoryExam = setupTheoryExam(modal, (id,topicId) => {
  showView('lessons');
  reading.openChapter(id,topicId);
},{onModeChange:paintTheoryNavigation});
const reading = setupLessons(id => {
  showView('theory');
  theoryExam.openTopic(id);
}, () => showView('practice'), {openFinalPractice:()=>showView('final-lab'),getTheoryReturn:theoryExam.readingReturn,returnToTheory:()=>{theoryExam.resumeFromReading();showView('theory');}});
const finalLab=setupFinalLab(modal,{onNavigate:tab=>showView({doc:'final-doc',code:'final-lab',answer:'final-solutions'}[tab])});
const learningHub = setupLearningHub(showView, () => {
  showView('theory');
  theoryExam.reviewWrong();
},()=>{showView('lessons');reading.openChapter('prisma');},()=>openTheoryDestination('exam'),()=>openTheoryDestination('answers'),()=>openTheoryDestination('practice'));
$('.brand').addEventListener('click', event => { event.preventDefault(); showView('home'); });
showView(theoryExam.isExamRunning()?'theory':location.hash.slice(1) || 'home', false);
window.addEventListener('hashchange', () => {
  const target = location.hash.slice(1);
  if (target !== 'main' && target !== 'workspace') showView(target || 'home', false);
});
