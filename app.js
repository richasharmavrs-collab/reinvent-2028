'use strict';
const $=id=>document.getElementById(id), $$=s=>[...document.querySelectorAll(s)];
const KEY='reinvent2028', GOAL='2028-07-03', criteria=['Genuine intellectual curiosity','Commercial opportunity','Ability to build expertise','Independent income potential','Compatibility with family and work'], weights=[25,25,20,20,10];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const today=()=>{let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&s>='1900-01-01'&&s<='2100-12-31'&&!isNaN(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const shift=(s,n)=>{let d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const diff=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000);
const dateLabel=s=>new Date(s+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const num=n=>Number(n).toLocaleString();
const pct=(n,d)=>d?Math.round(100*n/d):0;
const range=(a,b)=>validDate(a)&&validDate(b)&&a<=b?Array.from({length:diff(b,a)+1},(_,i)=>shift(a,i)):[];
const habitKeys=['exercise','walk','read'];
const habitNames=['15-min exercise','15-min walk','20-page reading'];
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const fresh=()=>({version:2,startDate:today(),habitStart:today(),days:{},habits:{},books:{},reading:{},reviews:{},scores:[[],[],[]],chosenNiche:'',decisionNotes:'',legacy:{}});
function migrate(x){
 if(!obj(x))throw Error('Invalid backup');
 if(x.version!==undefined&&x.version!==1&&x.version!==2)throw Error('Unsupported backup version');
 let d={...fresh(),...x};d.startDate=validDate(d.startDate)?d.startDate:today();d.habitStart=validDate(d.habitStart)?d.habitStart:today();
 for(let k of ['days','habits','books','reading','reviews','legacy'])if(!obj(d[k]))throw Error('Invalid '+k+' records');
 if(!Array.isArray(d.scores))throw Error('Invalid scores');
 for(let [key,r] of Object.entries(d.days)){if(!/^\d+$/.test(key)||+key<1||+key>60||!obj(r)||!obj(r.checks||{}))throw Error('Invalid day record');r.checks=r.checks||{};r.closed=!!r.closed;}
 for(let [key,h] of Object.entries(d.habits)){if(!validDate(key)||!obj(h))throw Error('Invalid habit record');}
 for(let [id,b] of Object.entries(d.books)){if(!obj(b)||typeof b.title!=='string'||!b.title.trim())throw Error('Invalid book record');}
 for(let [key,r] of Object.entries(d.reading)){if(!validDate(key)||!obj(r))throw Error('Invalid reading record');for(let [id,p] of Object.entries(r))if(!Object.hasOwn(d.books,id)||!Number.isInteger(p)||p<0||p>10000)throw Error('Invalid reading pages');}
 if(x.version!==2){
  let old={days:{},reviews:{},scores:null}; let changed=0;
  for(let i=1;i<=60;i++){
   let r=d.days[i],previous=PLAN.oldTasks[i-1],next=PLAN.dailyTasks[i-1];if(!r||JSON.stringify(previous)===JSON.stringify(next))continue;
   if(Object.values(r.checks).some(Boolean)||r.closed){
    old.days[i]={tasks:previous,checks:{...r.checks},closed:r.closed};changed++;
   }
   let checks={};next.forEach((t,j)=>{let k=previous.indexOf(t);if(k>=0&&r.checks[k]===true)checks[j]=true;});
   r.checks=checks;
   if(!next.every((_,j)=>checks[j]))r.closed=false;
  }
  if(d.reviews[3]&&Object.values(d.reviews[3]).some(x=>String(x).trim())){old.reviews[3]=d.reviews[3];delete d.reviews[3];}
  if(d.scores[2]&&Object.values(d.scores[2]).some(x=>x!==''&&x!=null)){old.scores=d.scores[2];d.scores[2]=[];}
  if(changed||Object.keys(old.reviews).length||old.scores)d.legacy.v1=old;
 }
 d.version=2;return d;
}
let data, active='today', recoveryMode=false;
try{let raw=localStorage.getItem(KEY);data=raw?migrate(JSON.parse(raw)):fresh();}
catch(err){data=fresh();recoveryMode=true;$('notice').hidden=false;$('notice').textContent='Saved records could not be read. Please import a valid backup before logging new activity.';}
function save(){if(recoveryMode){notice('Original data was unreadable and has not been overwritten. Export your current session or import a valid backup to resume local saving.');return false;}try{localStorage.setItem(KEY,JSON.stringify(data));return true;}catch(e){notice('Local save failed. Export a backup now; changes may not survive a refresh.');return false;}}
function notice(s){$('notice').textContent=s;$('notice').hidden=false;}
const calendarDay=()=>diff(today(),data.startDate)+1;
let currentDay=clamp(calendarDay(),1,60),habitDate=today(),readDate=today(),journalDay=currentDay,reviewMonth=today().slice(0,7),readYear=+today().slice(0,4);
const rec=n=>data.days[n]||{checks:{},notes:'',closed:false};
const editRec=n=>data.days[n]||(data.days[n]={checks:{},notes:'',closed:false});
const weekFor=n=>Math.min(7,Math.floor((n-1)/7));
const taskCount=n=>PLAN.dailyTasks[n-1].reduce((a,_,i)=>a+(rec(n).checks[i]===true?1:0),0);
const totalTasks=(a=1,b=60)=>a<=b?PLAN.dailyTasks.slice(a-1,b).reduce((s,t)=>s+t.length,0):0;
const doneTasks=(a=1,b=60)=>a<=b?Array.from({length:b-a+1},(_,i)=>taskCount(a+i)).reduce((s,n)=>s+n,0):0;
const closedCount=(a=1,b=60)=>a<=b?Array.from({length:b-a+1},(_,i)=>!!rec(a+i).closed).filter(Boolean).length:0;
const forDay=n=>shift(data.startDate,n-1);
const readTotal=s=>Object.values(data.reading[s]||{}).reduce((a,p)=>a+Number(p||0),0);
const doneHabit=(s,k)=>k==='read'?!!data.habits[s]?.read||readTotal(s)>=20:!!data.habits[s]?.[k];
const habitCount=s=>habitKeys.filter(k=>doneHabit(s,k)).length;
const earliestHabit=()=>data.habitStart;
const trackableDate=s=>validDate(s)&&s<=today();
function habitStats(a,b){
 const dates=range(a>earliestHabit()?a:earliestHabit(),b<today()?b:today());
 const counts=habitKeys.map(k=>dates.filter(s=>doneHabit(s,k)).length);
 return {dates,counts,full:dates.filter(s=>habitCount(s)===3).length,fitness:dates.filter(s=>doneHabit(s,'exercise')&&doneHabit(s,'walk')).length,min:15*(counts[0]+counts[1]),pages:dates.reduce((n,s)=>n+readTotal(s),0)};
}
const bar=(n,d)=>'<div class="progress" role="progressbar" aria-valuenow="'+clamp(pct(n,d),0,100)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+clamp(pct(n,d),0,100)+'%"></i></div>';
const metric=(v,t)=>'<div class="metric"><strong>'+esc(v)+'</strong><span>'+esc(t)+'</span></div>';
const list=a=>'<ul class="insightlist">'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
function renderHero(){
 let cd=calendarDay(),l=diff(GOAL,today());
 $('goalCountdown').textContent=l>0?num(l)+' days to go':l===0?'Goal day has arrived':'Your reinvention continues';
 $('todayLabel').textContent=dateLabel(today())+' · '+(cd<1?'Sprint has not started':cd>60?'60-day sprint period ended':'Sprint day '+cd+' of 60');
 $('sprintLabel').textContent=cd>60?'BEYOND SPRINT':'PHASE 1';
 $('heroClosed').textContent=closedCount()+'/60';$('heroTasks').textContent=pct(doneTasks(),totalTasks())+'%';$('heroHabits').textContent=habitCount(today())+'/3';$('heroBar').style.width=pct(closedCount(),60)+'%';
}
function activate(tab){
 active=tab;$$('.tabs button').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false')});$$('.panel').forEach(p=>p.classList.toggle('active',p.id===tab));
 renderHero();if(tab==='today')renderToday();if(tab==='insights')renderInsights();if(tab==='habits')renderHabits();if(tab==='reading')renderReading();if(tab==='journal')renderJournal();if(tab==='weekly')renderWeekly();if(tab==='scorecard')renderScores();if(tab==='settings')renderSettings();
}
function habitMarkup(s){
 return habitKeys.map((k,i)=>{let checked=doneHabit(s,k),auto=k==='read'&&readTotal(s)>=20;return '<label class="task '+(checked?'done':'')+'"><input type="checkbox" data-habit="'+k+'" '+(checked?'checked ':'')+(auto?'disabled ':'')+'><span class="tasktext">'+esc(habitNames[i])+(auto?'<small>✓ '+readTotal(s)+' pages logged</small>':k==='read'&&readTotal(s)?'<small>'+readTotal(s)+' pages logged</small>':'')+'</span></label>';}).join('');
}
function bindHabits(container,date){
 container.innerHTML=habitMarkup(date);
 container.querySelectorAll('input').forEach(el=>el.onchange=()=>{if(!trackableDate(date))return;let h=data.habits[date]||(data.habits[date]={});h[el.dataset.habit]=el.checked;save();renderHero();if(active==='today')renderToday();if(active==='habits')renderHabits();if(active==='reading')renderReading();});
}
function renderToday(){
 const r=rec(currentDay),w=weekFor(currentDay),tasks=PLAN.dailyTasks[currentDay-1];
 $('weekLabel').textContent='WEEK '+(w+1)+' · '+PLAN.weeks[w][0].toUpperCase();
 $('dayTitle').textContent=PLAN.weeks[w][1];$('dayIntro').textContent=PLAN.weeks[w][2];
 $('dayStatus').textContent=r.closed?'CLOSED':currentDay<calendarDay()?'PAST · OPEN':'OPEN';$('dayStatus').className='badge '+(r.closed?'good':currentDay<calendarDay()?'warn':'');
 $('selectedDate').textContent='Day '+currentDay+' · '+dateLabel(forDay(currentDay));
 $('daySelect').innerHTML=PLAN.dailyTasks.map((_,i)=>'<option value="'+(i+1)+'" '+(i+1===currentDay?'selected':'')+'>Day '+(i+1)+(rec(i+1).closed?' · ✓':'')+'</option>').join('');
 $('prevDay').disabled=currentDay===1;$('nextDay').disabled=currentDay===60;
 $('dayCount').textContent=taskCount(currentDay)+'/'+tasks.length;
 $('tasks').innerHTML=tasks.map((t,i)=>'<label class="task '+(r.checks[i]?'done':'')+'"><input type="checkbox" data-task="'+i+'" '+(r.checks[i]?'checked ':'')+(r.closed?'disabled':'')+'><span class="tasktext">'+esc(t)+'</span></label>').join('');
 $('tasks').querySelectorAll('input').forEach(e=>e.onchange=()=>{editRec(currentDay).checks[e.dataset.task]=e.checked;save();renderHero();renderToday();});
 $('closeDay').disabled=r.closed;$('reopenDay').disabled=!r.closed;
 $('closeHint').textContent=r.closed?'Career day closed. Reopen to change it.':'You may close an incomplete day; unfinished tasks remain visible in Insights.';
 for(let k of ['notes','wins','blockers','adjustment']){let el=$(k==='notes'?'dayNotes':k);el.value=r[k]||'';el.disabled=r.closed;}
 $('todayHabitDate').textContent=dateLabel(today());bindHabits($('todayHabits'),today());
}
$('daySelect').onchange=e=>{currentDay=+e.target.value;renderToday();};$('prevDay').onclick=()=>{currentDay=clamp(currentDay-1,1,60);renderToday();};$('nextDay').onclick=()=>{currentDay=clamp(currentDay+1,1,60);renderToday();};$('jumpToday').onclick=()=>{currentDay=clamp(calendarDay(),1,60);renderToday();};
for(let k of ['notes','wins','blockers','adjustment'])$(k==='notes'?'dayNotes':k).oninput=e=>{editRec(currentDay)[k]=e.target.value;save();};
$('closeDay').onclick=()=>{if(taskCount(currentDay)<PLAN.dailyTasks[currentDay-1].length&&!confirm('Close this day with incomplete career tasks? They will still appear in your progress summary.'))return;let r=editRec(currentDay);r.closed=true;r.closedAt=today();save();renderHero();renderToday();};
$('reopenDay').onclick=()=>{editRec(currentDay).closed=false;save();renderHero();renderToday();};
$('openTodayReading').onclick=()=>{readDate=today();activate('reading');};
function renderInsights(){
 let due=clamp(calendarDay(),0,60),past=clamp(calendarDay()-1,0,60),dueTasks=totalTasks(1,due),dueDone=doneTasks(1,due),pastOpen=[],unfinished=[];
 for(let i=1;i<=past;i++){if(!rec(i).closed)pastOpen.push(i);if(taskCount(i)<PLAN.dailyTasks[i-1].length)unfinished.push(i);}
 $('insightAsOf').textContent='Updated '+dateLabel(today())+' · based on what you have recorded so far';
 $('insightMetrics').innerHTML=metric(closedCount()+'/60','Career days closed')+metric(dueTasks?pct(dueDone,dueTasks)+'%':'—','Tasks due completed')+metric(unfinished.length,'Past days with unfinished tasks')+metric(doneTasks()+'/'+totalTasks(),'All sprint tasks completed')+metric(pastOpen.length,'Past days not closed')+metric(Object.values(data.reviews).filter(r=>Object.values(r).some(x=>String(x).trim())).length+'/8','Weekly reviews started');
 let working=[],attention=[],next=[];
 let recent=habitStats(shift(today(),-6),today()),prior=habitStats(shift(today(),-13),shift(today(),-7));
 if(dueDone)working.push(dueDone+' of '+dueTasks+' career tasks due so far are complete.');
 if(recent.full)working.push('All three personal goals were recorded on '+recent.full+' of '+recent.dates.length+' eligible days in the last 7 days.');
 recent.counts.forEach((n,i)=>{if(n&&recent.dates.length&&pct(n,recent.dates.length)>=70)working.push(habitNames[i]+' is your consistent habit: '+n+'/'+recent.dates.length+' recent days.');});
 if(prior.dates.length===7&&recent.dates.length===7){let r=recent.counts.reduce((a,b)=>a+b,0),p=prior.counts.reduce((a,b)=>a+b,0);if(r>p)working.push('You recorded '+(r-p)+' more habit completions than in the previous 7 days.');else if(r<p)attention.push('You recorded '+(p-r)+' fewer habit completions than in the previous 7 days.');}
 if(unfinished.length){attention.push(unfinished.length+' past career day(s) still have unchecked tasks; oldest is Day '+unfinished[0]+'.');next.push('Revisit Day '+unfinished[0]+' and either complete the missing work or note why you are deferring it.');}
 if(pastOpen.length)attention.push(pastOpen.length+' past career day(s) remain open.');
 if(recent.dates.length){let weakest=recent.counts.indexOf(Math.min(...recent.counts));if(recent.counts[weakest]<recent.dates.length){attention.push(habitNames[weakest]+': '+(recent.dates.length-recent.counts[weakest])+' recent eligible days not marked complete (not necessarily missed).');next.push('Review the timing or routine for '+habitNames[weakest].toLowerCase()+'.');}}
 if(due&&calendarDay()<=60&&taskCount(due)<PLAN.dailyTasks[due-1].length)next.push('Open Day '+due+' and choose the next achievable career task.');
 if(!working.length)working.push('No completed activity recorded yet. Your first checkmark will start the summary.');
 if(!attention.length)attention.push('No overdue gaps detected in the recorded activity.');
 if(!next.length)next.push('Keep logging consistently and use your next weekly review to reflect.');
 $('working').innerHTML=list(working);$('notWorking').innerHTML=list(attention);$('nextSteps').innerHTML=list(next);
 $('weekProgress').innerHTML=PLAN.weeks.map((w,i)=>{let a=i*7+1,b=i===7?60:a+6;let n=doneTasks(a,b),t=totalTasks(a,b);return '<div class="entry"><div class="row"><div><b>Week '+(i+1)+' · '+esc(w[0])+'</b><div class="small muted">'+closedCount(a,b)+'/'+(b-a+1)+' days closed</div></div><b>'+n+'/'+t+'</b></div>'+bar(n,t)+'</div>';}).join('');
 let reflections=Object.keys(data.days).map(Number).filter(n=>rec(n).wins||rec(n).blockers||rec(n).adjustment).sort((a,b)=>b-a).slice(0,5);
 $('reflectionDigest').innerHTML=reflections.length?reflections.map(n=>'<div class="reflection"><b>Day '+n+' · '+esc(dateLabel(forDay(n)))+'</b>'+[['wins','Worked'],['blockers','Blocker'],['adjustment','Next']].filter(([k])=>rec(n)[k]).map(([k,label])=>'<div class="pre small"><b>'+label+':</b> '+esc(rec(n)[k])+'</div>').join('')+'</div>').join(''):'<p class="muted">No reflections recorded yet. Use the daily What worked / What didn’t work fields.</p>';
 $('insightHabits').innerHTML=habitProgress(recent);
 $('insightReading').innerHTML=readingReview(+today().slice(0,4),false);
}
$('refreshInsights').onclick=()=>{renderHero();renderInsights();};
function habitProgress(s){return habitNames.map((n,i)=>'<div class="entry"><div class="row"><span>'+esc(n)+'</span><b>'+s.counts[i]+'/'+s.dates.length+' days</b></div>'+bar(s.counts[i],s.dates.length)+'</div>').join('')+'<p class="small muted">Both fitness goals: '+s.fitness+'/'+s.dates.length+' days · '+num(s.min)+' routine minutes recorded</p>';}
function recentMonths(){
 const base=today().slice(0,7)+'-01';
 let items=[];
 for(let i=11;i>=0;i--){let dt=new Date(base+'T00:00:00Z');dt.setUTCMonth(dt.getUTCMonth()-i);let a=dt.toISOString().slice(0,10);dt.setUTCMonth(dt.getUTCMonth()+1);let b=shift(dt.toISOString().slice(0,10),-1),s=habitStats(a,b);if(!s.dates.length)continue;items.push('<div class="entry"><div class="row"><b>'+esc(new Date(a+'T12:00:00').toLocaleDateString(undefined,{month:'short',year:'numeric'}))+'</b><span class="small muted">'+s.dates.length+' tracking days</span></div><div class="small muted">Exercise '+s.counts[0]+' · Walk '+s.counts[1]+' · Reading '+s.counts[2]+' · '+num(s.pages)+' pages</div>'+bar(s.counts.reduce((x,y)=>x+y,0),s.dates.length*3)+'</div>');}
 return items.join('')||'<p class="muted">No tracking months yet.</p>';
}
function renderHabits(){
 $('habitDate').value=habitDate;$('habitDate').max=today();bindHabits($('habitChecks'),habitDate);
 $('habitMonth').value=reviewMonth;$('habitMonth').max=today().slice(0,7);
 let a=reviewMonth+'-01',last=shift(shift(a,32).slice(0,7)+'-01',-1),s=habitStats(a,last);
 $('monthPeriod').textContent=s.dates.length?s.dates.length+' elapsed tracking days · '+dateLabel(s.dates[0])+' – '+dateLabel(s.dates.at(-1)):'No eligible tracking days in this month.';
 $('monthMetrics').innerHTML=s.counts.map((n,i)=>metric(n+'/'+s.dates.length,habitNames[i])).join('')+metric(s.fitness,'Both fitness goals')+metric(num(s.min),'Routine minutes')+metric(num(s.pages),'Pages logged');
 const offset=new Date(a+'T00:00:00Z').getUTCDay();
 $('calendar').innerHTML='<div class="calendar">'+['S','M','T','W','T','F','S'].map(n=>'<div class="weekday">'+n+'</div>').join('')+'<div></div>'.repeat(offset)+range(a,last).map(d=>{let eligible=d>=earliestHabit()&&d<=today();return '<button class="calday '+(d===habitDate?'selected ':'')+(habitCount(d)===3?'all':'')+'" data-cal="'+d+'" '+(!eligible?'disabled':'')+' aria-label="'+d+', '+habitCount(d)+' of 3 goals complete"><b>'+Number(d.slice(-2))+'</b><span class="dots">'+habitKeys.map((k,i)=>'<span class="dot '+(doneHabit(d,k)?'on':'')+'">'+['E','W','R'][i]+'</span>').join('')+'</span></button>';}).join('')+'</div>';
 $$('[data-cal]').forEach(b=>b.onclick=()=>{habitDate=b.dataset.cal;renderHabits();$('habitDate').scrollIntoView({block:'center'});});
 let long=habitStats(earliestHabit(),today());
 $('longHabits').innerHTML='<p class="small muted">Since '+esc(dateLabel(earliestHabit()))+' · '+long.dates.length+' tracking days</p>'+habitProgress(long)+'<div class="metricgrid">'+metric(long.full,'All three goals days')+metric(long.fitness,'30-minute routine days')+metric(num(long.pages),'Actual pages logged')+'</div><h3 class="sectiongap">Last 12 months</h3>'+recentMonths();
}
$('habitDate').onchange=e=>{if(trackableDate(e.target.value)){habitDate=e.target.value;reviewMonth=habitDate.slice(0,7);renderHabits();}};$('habitToday').onclick=()=>{habitDate=today();reviewMonth=today().slice(0,7);renderHabits();};$('habitMonth').onchange=e=>{if(/^\d{4}-\d{2}$/.test(e.target.value)&&validDate(e.target.value+'-01')&&e.target.value<=today().slice(0,7)){reviewMonth=e.target.value;renderHabits();}};$('habitReading').onclick=()=>{readDate=habitDate;activate('reading');};
function logForBook(id,year=null){return Object.entries(data.reading).reduce((n,[d,r])=>n+(!year||d.startsWith(String(year))?Number(r[id]||0):0),0);}
const bookPosition=(id,b)=>Number(b.start||0)+logForBook(id);
function readingReview(year,full){
 const yearStart=year+'-01-01',yearEnd=year+'-12-31';
 let s=habitStats(yearStart,yearEnd),entries=Object.entries(data.books).map(([id,b])=>({id,b,p:logForBook(id,year)})).filter(x=>x.p>0||x.b.completedOn?.startsWith(String(year)));
 let pages=entries.reduce((n,x)=>n+x.p,0),complete=entries.filter(x=>x.b.completedOn?.startsWith(String(year))).length;
 let html='<div class="metricgrid">'+metric(num(pages),'Pages logged in '+year)+metric(complete,'Books marked finished')+metric(s.counts[2]+'/'+s.dates.length,'20-page goal days')+'</div>';
 if(full)html+=entries.length?entries.sort((a,b)=>b.p-a.p).map(({id,b,p})=>'<div class="entry"><b>'+esc(b.title)+'</b><div class="row"><span>'+num(p)+' pages this year</span><span class="badge '+(b.completedOn?'good':'')+'">'+(b.completedOn?(b.completedOn.startsWith(String(year))?'Finished this year':'Finished later/earlier'):'In progress')+'</span></div><div class="small muted">'+num(bookPosition(id,b))+(b.total?' / '+num(b.total):'')+' pages overall'+(b.completedOn?' · finished '+esc(dateLabel(b.completedOn)):'')+'</div></div>').join(''):'<p class="muted">No book entries in this year yet.</p>';
 return html;
}
function renderReading(){
 $('readDate').value=readDate;$('readDate').max=today();
 let books=Object.entries(data.books),previous=$('readBook').value;
 $('readBook').innerHTML='<option value="">Choose a book</option>'+books.map(([id,b])=>'<option value="'+esc(id)+'">'+esc(b.title)+(b.completedOn?' · finished':'')+'</option>').join('');
 if(Object.hasOwn(data.books,previous))$('readBook').value=previous;
 else if(books.length===1)$('readBook').value=books[0][0];
 const dayPages=readTotal(readDate);$('readingGoal').innerHTML='<div class="row sectiongap"><b>'+dayPages+' / 20 pages logged</b><span class="badge '+(doneHabit(readDate,'read')?'good':'')+'">'+(doneHabit(readDate,'read')?'Goal complete':'Goal open')+'</span></div>'+bar(dayPages,20);
 let b=$('readBook').value;
 $('readPages').value=b?(data.reading[readDate]?.[b]??''):'';
 $('saveReading').disabled=!b;$('removeReading').disabled=!b||!(data.reading[readDate]?.[b]>0);
 let entries=Object.entries(data.reading[readDate]||{}).filter(([id,p])=>p>0&&data.books[id]);
 $('dayReadingEntries').innerHTML=entries.length?entries.map(([id,p])=>'<div class="entry row"><span>'+esc(data.books[id].title)+'</span><b>'+p+' pages</b></div>').join(''):'<p class="muted small">No book pages logged for this date.</p>';
 $('bookList').innerHTML=books.length?books.map(([id,b])=>{let p=bookPosition(id,b);return '<div class="entry"><div class="row"><div><div class="booktitle">'+esc(b.title)+'</div><div class="tagline">'+esc(b.author||'')+'</div></div><span class="badge '+(b.completedOn?'good':'')+'">'+(b.completedOn?'Finished':'Reading')+'</span></div><p>'+num(p)+(b.total?' / '+num(b.total):'')+' pages overall · '+num(logForBook(id))+' logged in app</p>'+(b.total?bar(p,b.total):'')+(b.completedOn?'<p class="small muted">Finished '+esc(dateLabel(b.completedOn))+'</p>':'')+'<div class="actions"><button class="btn light smallbtn" data-finish="'+esc(id)+'">'+(b.completedOn?'Reopen book':'Mark finished · '+dateLabel(readDate))+'</button></div><details class="sectiongap"><summary class="small">Edit book details</summary><form data-editbook="'+esc(id)+'"><label>Title<input name="title" required maxlength="180" value="'+esc(b.title)+'"></label><label>Author<input name="author" maxlength="120" value="'+esc(b.author||'')+'"></label><div class="twocol"><label>Total pages<input name="total" type="number" min="1" max="100000" value="'+esc(b.total||'')+'"></label><label>Starting pages<input name="start" type="number" min="0" max="100000" value="'+esc(b.start||0)+'"></label></div><button class="btn light smallbtn" type="submit">Save details</button></form></details></div>';}).join(''):'<p class="muted">Add your first book above to start your library.</p>';
 $$('[data-finish]').forEach(el=>el.onclick=()=>{let b=data.books[el.dataset.finish];if(b.completedOn){delete b.completedOn;}else{if(b.total&&bookPosition(el.dataset.finish,b)<b.total&&!confirm('Fewer pages are logged than this book’s total. Mark the book finished anyway?'))return;b.completedOn=readDate;}save();renderReading();});
 $$('[data-editbook]').forEach(f=>f.onsubmit=e=>{e.preventDefault();let fd=new FormData(f),b=data.books[f.dataset.editbook],title=String(fd.get('title')).trim(),total=Number(fd.get('total'))||null,start=Number(fd.get('start'))||0;if(!title||total&&start>total){notice('Enter a title and starting pages no greater than total pages.');return;}Object.assign(b,{title,author:String(fd.get('author')).trim(),total,start});save();renderReading();});
 let currentYear=+today().slice(0,4),years=[...new Set([currentYear,readYear,...Object.keys(data.reading).map(d=>+d.slice(0,4)),...books.filter(([,b])=>b.completedOn).map(([,b])=>+b.completedOn.slice(0,4))])].sort((a,b)=>b-a);
 $('readYear').innerHTML=years.map(y=>'<option '+(y===readYear?'selected':'')+'>'+y+'</option>').join('');$('yearReading').innerHTML=readingReview(readYear,true);
}
$('readDate').onchange=e=>{if(trackableDate(e.target.value)){readDate=e.target.value;renderReading();}};$('readingToday').onclick=()=>{readDate=today();renderReading();};$('readBook').onchange=()=>renderReading();
$('saveReading').onclick=()=>{let id=$('readBook').value,p=Number($('readPages').value);if(!Object.hasOwn(data.books,id)||$('readPages').value===''||!Number.isInteger(p)||p<0||p>10000||!trackableDate(readDate)){notice('Choose a book and enter a valid whole number of pages.');return;}let logs=data.reading[readDate]||(data.reading[readDate]={});if(p===0)delete logs[id];else logs[id]=p;save();renderHero();renderReading();};
$('removeReading').onclick=()=>{let id=$('readBook').value;if(data.reading[readDate])delete data.reading[readDate][id];save();renderHero();renderReading();};
$('bookForm').onsubmit=e=>{e.preventDefault();let title=$('bookTitle').value.trim(),total=Number($('bookTotal').value)||null,start=Number($('bookStart').value)||0;if(!title||total&&start>total){notice('Enter a title and starting pages no greater than total pages.');return;}let id=globalThis.crypto?.randomUUID?.()||'b'+Date.now()+Math.random().toString(36).slice(2);data.books[id]={title,author:$('bookAuthor').value.trim(),total,start,addedOn:today()};save();$('bookForm').reset();renderReading();$('readBook').value=id;renderReading();};
$('readYear').onchange=e=>{readYear=+e.target.value;renderReading();};
function renderJournal(){
 $('journalSelect').innerHTML=PLAN.dailyTasks.map((_,i)=>'<option value="'+(i+1)+'" '+(i+1===journalDay?'selected':'')+'>Day '+(i+1)+(rec(i+1).closed?' · Closed':'')+'</option>').join('');
 let r=rec(journalDay),old=data.legacy.v1?.days?.[journalDay];$('journalEntry').innerHTML='<p><span class="badge '+(r.closed?'good':'')+'">'+(r.closed?'Closed':'Open')+'</span> '+taskCount(journalDay)+'/'+PLAN.dailyTasks[journalDay-1].length+' career tasks checked</p>'+[['notes','Notes'],['wins','Worked'],['blockers','Blockers'],['adjustment','Next adjustment']].map(([k,label])=>'<h3>'+label+'</h3><p class="pre">'+esc(r[k]||'Not recorded')+'</p>').join('')+(old?'<details><summary>Earlier v1 checklist (archived)</summary>'+old.tasks.map((t,i)=>'<p> '+(old.checks[i]?'✓':'○')+' '+esc(t)+'</p>').join('')+'</details>':'')+'<button class="btn light" id="openJournalDay">Open day</button>';
 $('openJournalDay').onclick=()=>{currentDay=journalDay;activate('today');};
}
$('journalSelect').onchange=e=>{journalDay=+e.target.value;renderJournal();};
function renderWeekly(){
 $('weeklyList').innerHTML=PLAN.weeks.map((w,i)=>{let a=i*7+1,b=i===7?60:a+6,r=data.reviews[i]||{};return '<details class="weekrow" '+(i===weekFor(clamp(calendarDay(),1,60))?'open':'')+'><summary>Week '+(i+1)+' · '+esc(w[0])+'</summary><p class="small muted">Days '+a+'–'+b+' · '+closedCount(a,b)+'/'+(b-a+1)+' closed · '+doneTasks(a,b)+'/'+totalTasks(a,b)+' tasks</p>'+PLAN.weeklyPrompts[i].map((q,j)=>'<label>'+esc(q)+'<textarea data-review="'+i+'-'+j+'" class="short">'+esc(r[j]||'')+'</textarea></label>').join('')+'<p class="small muted">Autosaved</p></details>';}).join('');
 $$('[data-review]').forEach(el=>el.oninput=()=>{let [w,j]=el.dataset.review.split('-');(data.reviews[w]||(data.reviews[w]={}))[j]=el.value;save();});
}
function renderScores(){
 $('scorecards').innerHTML=PLAN.niches.map((n,i)=>{let scores=data.scores[i]||[],rated=criteria.filter((_,j)=>Number(scores[j])>=1&&Number(scores[j])<=10).length,score=rated===5?criteria.reduce((sum,_,j)=>sum+Number(scores[j])*weights[j]/100,0).toFixed(1):'—';return '<div class="weekrow"><h3>'+esc(n)+'</h3>'+criteria.map((c,j)=>'<div class="score"><label for="score-'+i+'-'+j+'">'+esc(c)+' ('+weights[j]+'%)</label><select id="score-'+i+'-'+j+'" data-score="'+i+'-'+j+'"><option value="">—</option>'+Array.from({length:10},(_,k)=>'<option value="'+(k+1)+'" '+(+scores[j]===k+1?'selected':'')+'>'+(k+1)+'</option>').join('')+'</select></div>').join('')+'<div class="row"><b>Weighted score</b><b>'+score+'/10</b></div><p class="small muted">'+rated+'/5 rated</p></div>';}).join('');
 $$('[data-score]').forEach(el=>el.onchange=()=>{let [i,j]=el.dataset.score.split('-');(data.scores[i]||(data.scores[i]=[]))[j]=el.value===''?'':+el.value;save();renderScores();});
 $('chosenNiche').innerHTML='<option value="">Not chosen</option>'+PLAN.niches.map((n,i)=>'<option value="'+i+'" '+(String(data.chosenNiche)===String(i)?'selected':'')+'>'+esc(n)+'</option>').join('');$('decisionNotes').value=data.decisionNotes||'';
}
$('chosenNiche').onchange=e=>{data.chosenNiche=e.target.value;save();};$('decisionNotes').oninput=e=>{data.decisionNotes=e.target.value;save();};
function renderSettings(){
 $('startDate').value=data.startDate;$('habitStart').value=data.habitStart;$('habitStart').max=today();
 let l=data.legacy.v1;$('legacyInfo').innerHTML=l?'<details class="weekrow"><summary>Archived v1 decisions & reviews</summary><p class="small muted">Changed checklists were reopened. Original notes were retained; archived tasks are visible in Journal. The old third niche score and review are kept in backups.</p>'+(l.scores?'<p>Old business intelligence ratings: '+esc(JSON.stringify(l.scores))+'</p>':'')+(l.reviews?.[3]?Object.entries(l.reviews[3]).map(([i,v])=>'<p class="pre">'+esc(PLAN.oldWeeklyPrompts[3][i])+': '+esc(v)+'</p>').join(''):'')+'</details>':'';
}
$('saveStart').onclick=()=>{let a=$('startDate').value,b=$('habitStart').value;if(!validDate(a)||!trackableDate(b)){notice('Enter valid start dates. Personal tracking must start today or earlier.');return;}data.startDate=a;data.habitStart=b;currentDay=clamp(calendarDay(),1,60);save();renderHero();notice('Start dates saved.');renderSettings();};
function download(name,content,type){let blob=new Blob([content],{type}),a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('exportData').onclick=()=>download('reinvent-2028-backup-'+today()+'.json',JSON.stringify(data,null,2),'application/json');
$('importBtn').onclick=()=>$('importFile').click();
$('importFile').onchange=async e=>{let f=e.target.files[0];e.target.value='';if(!f)return;try{let imported=migrate(JSON.parse(await f.text()));if(!confirm('Replace your current local records with this backup?'))return;data=imported;recoveryMode=false;save();currentDay=clamp(calendarDay(),1,60);habitDate=readDate=today();notice('Backup imported.');activate('today');}catch(err){notice('Backup could not be imported: '+err.message);}};
const csvCell=x=>'"'+String(x??'').replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"';
$('exportCsv').onclick=()=>{let rows=[['Date','Exercise 15 min','Walk 15 min','Reading goal','Pages logged','Book title','Pages for book','Book completion date']];let dates=[...new Set([...range(earliestHabit(),today()),...Object.keys(data.reading),...Object.keys(data.habits)])].sort();for(let date of dates){let entries=Object.entries(data.reading[date]||{});let common=[date,...habitKeys.map(k=>doneHabit(date,k)?'Done':'Not recorded'),readTotal(date)];if(entries.length)entries.forEach(([id,p])=>rows.push([...common,data.books[id]?.title||'',p,data.books[id]?.completedOn||'']));else rows.push([...common,'','','']);}download('reinvent-habits-reading-'+today()+'.csv','\ufeff'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8');};
$('resetApp').onclick=()=>{if(!confirm('Permanently delete all local career, fitness and reading records? Export a backup first.'))return;data=fresh();recoveryMode=false;currentDay=1;habitDate=readDate=today();reviewMonth=today().slice(0,7);readYear=+today().slice(0,4);save();notice('Local tracker reset.');activate('today');};
$$('.tabs button').forEach(b=>b.onclick=()=>activate(b.dataset.tab));$$('[data-go]').forEach(b=>b.onclick=()=>activate(b.dataset.go));
let lastDate=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(today()!==lastDate){lastDate=today();currentDay=clamp(calendarDay(),1,60);habitDate=readDate=today();reviewMonth=today().slice(0,7);readYear=+today().slice(0,4);}activate(active);}});
addEventListener('pageshow',()=>{renderHero();if(active==='insights')renderInsights();});
save();if(data.legacy.v1)notice('Updated to v2: notes and unchanged checkmarks were preserved. Earlier checks for changed tasks are archived in Journal; older third-niche scores/review are archived in Settings.');
activate('today');
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Offline registration failed',e)));
