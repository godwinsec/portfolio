import {author,brand,portfolio,studies,styles,reportHTML,development,introduction} from './portfolio.js'
import {icon as I} from './icons.js'
import {topics,domains,guide,learn} from './topics.js'
import {quizzes} from './questions.js'
import {cases,labDay} from './cases.js'
import {run} from './engine.js'
import {blank,key,hydrate,record,stats} from './state.js'

const $=(q,el=document)=>el.querySelector(q),$$=(q,el=document)=>[...el.querySelectorAll(q)]
const main=$('main'),modal=$('dialog'),header=$('header')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const action=(name,text,cls='btn',attrs='')=>`<button type="button" class="${cls}" data-do="${name}" ${attrs}>${text}</button>`
const link=(to,title,cls='btn')=>`<a href="#${to}" class="${cls}">${title}</a>`
const tool=(name,title,ico,cls='iconbtn')=>action(name,I(ico,20),cls,`title="${title}" aria-label="${title}"`)
const ext=(url,text)=>`<a class="ext" href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`
const meter=(p)=>`<div class="meter" role="progressbar" aria-label="Completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}"><span style="width:${p}%"></span></div>`
const tile=(name,color,size=25)=>`<span class="tile" style="--accent:${color}">${I(name,size)}</span>`
const marker=(n,size)=>tile(topics[n].icon,topics[n].color,size)
const tabIcon=(done,defaultIcon)=>done?I('done',18):I(defaultIcon,18)
const add=(list,k)=>{if(!list.includes(k))list.push(k)}
const alpha='ABCD'
const projectStyle=document.createElement('style')
projectStyle.textContent=styles
document.head.append(projectStyle)
function samples(i){
 return [...cases[i].samples,['Portfolio evidence',studies[i].query,studies[i].guide]]
}
function downloadPortfolio(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([reportHTML()],{type:'text/html;charset=utf-8'}))
 a.download='Godwin-Uche-SOC-Portfolio.html'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
let state=blank(),storeOK=true
try{const saved=localStorage.getItem(key);if(saved)state=hydrate(JSON.parse(saved))}catch{storeOK=false}
let S,route,t,j,mode,noticeTimer
const drafts={}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));storeOK=true}catch{storeOK=false;notify('Storage unavailable. Export progress before closing.')}
 S=stats(state,quizzes)
}
function notify(msg){
 $('#notice').textContent=msg;$('#notice').classList.add('show');clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>$('#notice').classList.remove('show'),3500)
}
function go(to){
 if(location.hash==='#'+to)render(true)
 else location.hash=to
}
function headerBar(){
 document.documentElement.dataset.theme=state.theme
 const nav=[['home','Dashboard','dashboard'],['cases','Investigations','scan'],['quiz','Practice quiz','checklist'],['lab','KQL lab','terminal'],['progress','Progress','progress'],['portfolio','Portfolio','layers']]
 const active=({case:'cases',topic:'home',test:'quiz',score:'quiz'})[route]||route
 header.innerHTML=`<div class="wrap navwrap"><a href="#home" class="brand"><img src="mark.svg" alt="" width="36" height="38">Godwin Uche</a>
 <nav id="navigation" aria-label="Main"><a href="index.html">Shift desk</a>${nav.map(([id,text,ico])=>`<a href="#${id}" ${active===id?'aria-current="page"':''}>${I(ico,18)}${text}</a>`).join('')}</nav>
 <div class="tools">${tool('theme',state.theme==='dark'?'Use light theme':'Use dark theme',state.theme==='dark'?'sun':'moon')}<span class="divide"></span>
 ${action('profile','GU','avatar','title="Godwin Ifeanyi Uche · Project profile" aria-label="Godwin Ifeanyi Uche · Project profile"')}${action('menu',I('menu',23),'iconbtn hamburger','aria-expanded="false" aria-controls="navigation" aria-label="Toggle navigation"')}</div></div>`
}
function footer(){
 $('footer').innerHTML=`<div class="wrap foot"><span>${I('lock',15)} Private lab · Synthetic data</span><span><a href="#portfolio" class="inline">Godwin Ifeanyi Uche · Independent SOC project</a></span>${action('about','About this lab','textbtn')}</div>`
}
function summary(){
 const nums=[['layers','#609dff',S.complete,6,'Topics completed'],['checklist','#ac8cff',S.n,60,'Questions answered'],['scan','#3fd5c6',state.solved.length,6,'Investigations solved'],['target','#ffb359',S.accuracy,'','Quiz accuracy']]
 return `<div class="panel stats">${nums.map(([ico,color,n,total,label],index)=>`<div class="stat">${tile(ico,color,23)}<div><strong>${n}${total?`<small> / ${total}</small>`:''}</strong><span class="statlabel">${label}</span><span class="compactlabel">${["Topics","Questions","Cases solved","Quiz accuracy"][index]}</span></div></div>`).join('')}</div>`
}
function home(){
 const nextTopic=S.by[S.next]
 const start=!nextTopic?'progress':!nextTopic.lesson?'topic/'+S.next:!nextTopic.solved?'case/'+S.next:'test/'+S.next+'/'+nextTopic.next
 return `<section class="hero"><div class="heroArt"></div><div class="heroCopy"><div class="eyebrow">${I('cap',20)} MICROSOFT SC-200 PREPARATION</div>
 <h1>${brand}</h1>
 <div class="byline">Developed by <a href="#portfolio">${author}</a></div>
 <p>My independent project for practising alert triage, KQL analysis and incident response in a simulated Security Operations Center.</p>
 <div class="actions">${link(start,I(S.next<0?'progress':'play',17)+(S.next<0?'View progress':S.total?'Continue learning':'Start learning'),'btn primary')}${link('portfolio',I('layers',18)+'View portfolio','btn secondary')}${action('objectives','Exam objectives','textbtn objectives')}</div></div></section>
 ${summary()}
 <section aria-label="Learning path"><div class="sectionbar"><h2>Learning path</h2><div class="switch" role="group" aria-label="Learning path layout">
 ${['grid','list'].map((v,i)=>action(v,I(i?'list':'dashboard',17),'iconbtn',`aria-label="${i?'List':'Grid'} view" title="${i?'List':'Grid'} view" aria-pressed="${state.view===v}"`)).join('')}</div></div>
 <div class="topics ${state.view}">${topics.map((a,i)=>{
 const b=S.by[i]
 return `<a class="panel topic" href="#topic/${i}" style="--accent:${a.color}">
 <div class="topicHead">${marker(i,26)}<h3>${a.title}</h3>${b.pct===100?I('done'):''}</div>
 <p>${a.desc}</p>
 <div class="meta"><span>${I('quiz',16)}10 questions</span><span>${I('scan',16)}1 investigation</span></div>
 <div class="completion">${meter(b.pct)}<span>${b.pct}%</span></div></a>`}).join('')}</div></section>`
}
const heading=(title,sub,pre='')=>`<div class="heading">${pre}<h1>${title}</h1><p>${sub}</p></div>`
const crumb=(to,title,here)=>`<div class="crumb">${link(to,title,'inline')}<span>/</span>${here}</div>`
const choiceSelect=(id,options,v)=>`<span class="select"><select id="${id}" aria-label="${id==='topicSelect'?'Select a topic':'Select an example'}">${options.map((val,i)=>`<option value="${i}" ${v===i?'selected':''}>${val}</option>`).join('')}</select></span>`
function topic(){
 const a=topics[t],b=S.by[t],c=cases[t]
 return `${crumb('home','Learning path',a.title)}
 <div class="between"><div class="casehead">${marker(t,28)}<h1>${a.title}</h1></div>${choiceSelect('topicSelect',topics.map(a=>a.title),t)}</div>
 <div class="columns"><section class="panel pad lesson"><h2>Key concepts</h2><p class="lead">${a.goal}</p>
 ${a.lesson.map(([title,body])=>`<h3>${title}</h3><p>${body}</p>`).join('')}
 <div class="callout"><b>${I('info',18)} Analyst tip</b>${a.tip}</div>
 <div class="actions">${b.lesson?link('case/'+t,I('scan')+'Open investigation','btn primary'):action('read',I('check')+'Finish lesson and investigate','btn primary')}</div>
 </section>
 <aside class="stack">
 <section class="panel pad"><div class="between"><h3>Topic progress</h3><strong>${b.pct}%</strong></div>${meter(b.pct)}
 <div class="tasks">${action('lesson',tabIcon(b.lesson,'book')+'Key concepts<span>'+(b.lesson?'Done':'Read')+'</span>','task')}
 ${link('case/'+t,tabIcon(b.solved,'scan')+'Investigation<span>'+(b.solved?'Solved':'1 case')+'</span>','task')}
 ${link('test/'+t+'/'+Math.max(b.next,0),tabIcon(b.n===10,'quiz')+'Practice quiz<span>'+b.n+'/10</span>','task')}</div>
 ${!b.lesson?action('mark',I('check',17)+'Mark lesson complete','btn full'):b.done===12&&t<5?link('topic/'+(t+1),'Next topic','btn primary full'):''}</section>
 <section class="panel pad"><div class="mini">SIMULATED ALERT</div><h3>${c.title}</h3><p>${c.alert}</p>${link('case/'+t,I('scan',18)+(b.solved?'Review case':'Investigate alert'),'btn full')}</section>
 <section class="panel pad"><h3>Sample KQL</h3><p>${c.samples[0][0]}</p><pre>${esc(c.samples[0][1])}</pre>${link('lab/'+t,I('terminal')+'Try in KQL lab','btn full')}</section>
 <section class="panel pad resources"><h3>Microsoft Learn</h3>${a.refs.map(([label,path])=>ext(learn+path,label)).join('')}${action('objectives','Exam objectives','textbtn')}</section>
 </aside></div>`
}
function investigations(){
 return heading('Investigations','Inspect synthetic logs, select the strongest evidence and decide whether to escalate. Each alert is fictional.')+
 `<div class="cases stack">${cases.map((c,i)=>`<a href="#case/${i}" class="panel caseRow">${marker(i)}<div class="grow"><div class="meta">${c.id} · ${topics[i].title}</div><h3>${c.title}</h3></div><span class="severity ${c.severity}">${c.severity}</span><span class="rowStatus">${S.by[i].solved?I('done',17)+'Solved':state.evidence[i]!==undefined?'In progress':'Investigate'}</span></a>`).join('')}</div>`
}
function table(cols,rows,selectable=false){
 return `<div class="scroll ${selectable?'events':'output'}" tabindex="0" aria-label="${selectable?'Evidence table':'Query results'}"><table><thead><tr>${selectable?'<th>Pick</th>':''}${cols.map(k=>`<th>${esc(k)}</th>`).join('')}</tr></thead>
 <tbody>${rows.map((r,i)=>`<tr ${selectable?`data-row="${i}" class="${state.evidence[t]===i?'picked':''}"`:''}>${selectable?`<td><input type="radio" name="evidence" aria-label="Select event at ${r[0]}" value="${i}" ${state.evidence[t]===i?'checked':''}></td>`:''}${r.map((v,x)=>`<td data-field="${esc(cols[x])}">${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>
 ${!rows.length?'<p class="empty">No matches. Check the value, filters and time range.</p>':''}</div>`
}
function investigation(){
 const c=cases[t]
 return `${crumb('cases','Investigations',c.id)}
 <div class="casehead"><h1>${c.title}</h1><span class="severity ${c.severity}">${c.severity}</span></div>
 <p class="muted">${c.source} · ${c.entity} · <span class="blue">Simulated alert</span></p>
 <div class="brief"><section class="panel pad"><h3>Alert summary</h3><p>${c.alert}</p></section>
 <section class="panel pad"><h3>Analyst notes</h3><p>${c.context}</p></section></div>
 <section class="panel pad investigation"><div class="between"><h2>Investigate the logs</h2>${link('lab/'+t,I('terminal',17)+'Open in KQL lab','btn small')}</div>
 <p class="lead">${c.task}</p>
 <div class="between filters"><div><b>${c.table}</b><span class="sub">Synthetic events · ${labDay} UTC</span></div>
 <label class="filter">${I('search',17)}<input type="search" placeholder="Filter events" aria-label="Filter events" id="filter"></label></div>
 ${table(c.fields,c.events,true)}<div id="filterEmpty" class="empty" hidden>No matching events. Try a different value.</div>
 <details class="hint"><summary>Show investigation hint</summary><p>${c.hint}</p></details>
 <div id="evidence" aria-live="polite">${evidence()}</div></section>
 <section class="panel pad decision"><h2>Escalation decision</h2><div id="decision" aria-live="polite">${decide()}</div></section>
 <div class="actions">${link('topic/'+t,I('book')+'Review lesson','textbtn')}${link('cases','All investigations','textbtn')}</div>`
}
function feedback(ok,title,body){
 return `<div class="feedback ${ok?'good':'bad'}"><b>${I(ok?'done':'alert',20)} ${title}</b><div>${body}</div></div>`
}
function evidence(){
 const c=cases[t],ev=state.evidence[t]
 if(ev===undefined)return ''
 return ev===c.key?feedback(true,'Evidence confirmed',c.proof):feedback(false,'Check this event again',c.hint+' Select another row.')
}
function decide(){
 const c=cases[t],selected=state.choices[t],ok=selected===c.best,ready=state.evidence[t]===c.key
 if(!ready)return '<p>Identify the relevant log entry above to unlock the decision.</p>'
 return `<p>What would you do next? Select one action for immediate feedback.</p>
 <div class="options">${c.decisions.map(([label],i)=>action('decide-'+i,`<span>${alpha[i]}</span>${label}`,'option '+(selected===i?(ok?'right':'wrong'):''),ok?'disabled':'')).join('')}</div>
 ${selected!==undefined?feedback(ok,ok?'Case solved':'Reconsider your decision',c.decisions[selected][1]+(ok?`<p><strong>Next steps</strong><br>${c.next}</p>`:' Try another action.')):''}
 ${ok?`<div class="actions">${link(S.by[t].n===10?'score/'+t:'test/'+t+'/'+S.by[t].next,I('checklist',18)+(S.by[t].n===10?'Quiz results':'Practice this topic'),'btn primary')}${link('portfolio/'+t,I('layers',17)+'View case study')}${action('replay',I('repeat',17)+'Replay case')}</div>`:''}`
}

function quizList(){
 return heading('Practice quiz','Choose a topic for ten original questions. Select an answer to see the explanation immediately.')+
 `<div class="stack cases">${topics.map((a,i)=>{
 const b=S.by[i]
 return `<section class="panel caseRow">${marker(i)}<div class="grow"><h3>${a.title}</h3><span class="sub">${b.n} of 10 answered ${b.n?'· '+b.correct+' correct on first try':''}</span></div><div class="actions">
 ${b.missed.length?link('test/'+i+'/'+b.missed[0]+'/retry','Retry missed ('+b.missed.length+')','btn small'):''}
 ${link(b.n===10?'score/'+i:'test/'+i+'/'+b.next,b.n===10?'Review results':b.n?'Continue quiz':'Start quiz','btn small primary')}</div></section>`}).join('')}</div>`
}
function question(){
 const q=quizzes[t][j],a=state.answers[t+'-'+j],retry=mode==='retry'||mode==='redo',answered=a&&!retry,ok=answered&&q.answer===a.last,b=S.by[t],next=b.next
 const nextPath=next<0?'score/'+t:'test/'+t+'/'+next
 return `<div class="narrow">${crumb('quiz','Practice quiz',topics[t].title)}
 <section class="panel pad quiz">
 <div class="between"><span class="mini">${retry?'PRACTICE AGAIN':'QUESTION '+(j+1)+' OF 10'}</span><span class="muted">${b.n}/10 answered</span></div>
 <div class="qnums">${quizzes[t].map((q,i)=>{
 const prev=state.answers[t+'-'+i]
 return link('test/'+t+'/'+i,i+1,`qnum ${i===j?'current':''} ${prev?(prev.last===q.answer?'yes':'no'):''}`)
 }).join('')}</div>
 <h1>${esc(q.prompt)}</h1>
 <div class="options">${q.options.map((opt,i)=>action('answer-'+i,`<span>${alpha[i]}</span><div>${esc(opt)}</div>${answered&&i===q.answer?I('check'):answered&&a.last===i?I('close'):''}`,'option '+(answered?(q.answer===i?'right':i===a.last?'wrong':''):''),answered?'disabled':'')).join('')}</div>
 <div aria-live="polite">${answered?feedback(ok,ok?'Correct':'Best answer · '+alpha[q.answer],esc(q.why)):''}</div>
 <div class="actions">
 ${answered?link(nextPath,next<0?'Quiz results':'Next unanswered','btn primary'):''}
 ${answered&&b.missed.length&&b.missed[0]!==j?link('test/'+t+'/'+b.missed[0]+'/retry','Retry missed ('+b.missed.length+')'):''}
 ${answered?link('test/'+t+'/'+j+'/redo',I('repeat',16)+'Try again','textbtn'):link('topic/'+t,I('book',17)+'Review lesson','textbtn')}
 </div></section><p class="note">Your first answer counts toward quiz accuracy. Retrying updates your review list and keeps the first score.</p></div>`
}
function score(){
 const b=S.by[t]
 return `<div class="narrow">${crumb('quiz','Practice quiz',topics[t].title)}
 <section class="panel pad"><div class="mini">${topics[t].title} · QUIZ RESULTS</div>
 <h1 class="result">${b.correct} of ${b.n} correct on the first try</h1>
 <p>${b.missed.length?b.missed.length+' still to review.':'All attempted questions are correct on your latest try.'} Select a question below for the explanation.</p>
 <div class="actions">${b.missed.length?link('test/'+t+'/'+b.missed[0]+'/retry','Retry missed','btn primary'):''}
 ${b.n<10?link('test/'+t+'/'+b.next,'Continue quiz','btn primary'):''}
 ${!b.lesson||!b.solved?link('topic/'+t,'Finish topic'):t<5?link('topic/'+(t+1),'Next topic','btn primary'):link('progress','View progress')}
 </div></section>
 <div class="panel review">${quizzes[t].map((q,i)=>{
 const a=state.answers[t+'-'+i]
 return link('test/'+t+'/'+i,`<span class="${!a?'':a.last===q.answer?'green':'red'}">${I(!a?'circle':a.last===q.answer?'done':'alert',19)}</span><div>${esc(q.prompt)}<span class="sub">${!a?'Unanswered':a.first===q.answer?'First try correct':'First try incorrect'}${a?' · Latest '+(a.last===q.answer?'correct':'incorrect'):''}</span></div>`,'reviewItem')
 }).join('')}</div></div>`
}
function lab(){
 const c=cases[t],si=j,sample=samples(t)[si],draft=drafts[t+'-'+si]??sample[1]
 return heading('KQL lab','Run editable Kusto examples against synthetic data. This local simulator supports a small subset of KQL.')+
 `<div class="panel pad editor">
 <div class="between"><div class="casehead">${marker(t)}<h2>${c.table}</h2></div><div class="actions">${choiceSelect('topicSelect',topics.map(a=>a.title),t)}${choiceSelect('sampleSelect',samples(t).map(s=>s[0]),si)}</div></div>
 <p class="lead">${sample[2]}</p>
 <div class="codebox"><div class="between"><span>${I('terminal',17)} QUERY EDITOR</span><div class="actions">${tool('restore','Restore sample','repeat')}${tool('copy','Copy query','copy')}</div></div>
 <textarea id="query" aria-label="KQL query" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="4000" rows="6">${esc(draft)}</textarea></div>
 <div class="between querybar"><div class="actions">${action('run',I('play',16)+'Run query','btn primary')}${action('syntax',I('book',17)+'Syntax guide','btn')}</div><span class="muted">Simulated clock · 12 Nov 2026, 11:00 UTC</span></div>
 <div id="results" aria-live="polite"></div>
 <details class="hint"><summary>Source rows and available columns</summary><p>Each table contains a small extract of the real schema. All records are fictional and dated ${labDay} UTC.</p>
 ${cases.map(a=>`<details><summary>${a.table} · ${a.events.length} rows</summary>${table(a.fields,a.events)}</details>`).join('')}</details>
 </div><div class="actions">${link('case/'+t,I('scan')+'Investigate this case','btn')}${link('topic/'+t,I('book',18)+'Topic lesson','textbtn')}</div>`
}
function query(){
 const result=$('#results'),v=$('#query').value
 try{
  const r=run(v)
  result.innerHTML=`<div class="between"><h3>Results</h3><span class="muted">${r.table} · ${r.rows.length} ${r.rows.length===1?'row':'rows'}</span></div>${table(r.cols,r.rows.map(row=>r.cols.map(k=>row[k])))}`
 }catch(e){result.innerHTML=feedback(false,'Check your query',esc(e.message))}
}

function progress(){
 return heading('Your progress','A completed topic includes the lesson, one solved investigation and ten answered questions.')+summary()+
 `<section class="panel pad overall"><div class="between"><h2>Learning path</h2><b>${S.pct}% complete</b></div>${meter(S.pct)}
 <p class="note">${S.total} of 72 activities complete · ${S.correct} of ${S.n} correct on the first try. Retries keep your original score.</p>
 ${topics.map((a,i)=>{
 const b=S.by[i]
 return `<div class="progRow">${marker(i)}<div class="grow">${link('topic/'+i,a.title,'inline strong')}<span class="sub">${b.lesson?'Lesson complete':'Lesson open'} · ${b.solved?'Case solved':'Case open'} · ${b.n}/10 answered</span></div>
 <span class="rowStatus">${b.pct}% complete</span>
 <div class="actions">${b.missed.length?link('test/'+i+'/'+b.missed[0]+'/retry','Retry '+b.missed.length+' missed','btn small'):''}${link(b.n===10?'score/'+i:'topic/'+i,b.n===10?'Quiz results':'Open topic','btn small')}</div></div>`
 }).join('')}</section>
 <section class="panel pad overall"><h3>Manage progress</h3><p>${storageText()}</p><div class="actions">${manage()}</div></section>`
}
function storageText(){return storeOK?'Your progress is saved in this browser on this device. Export a backup before clearing site data or moving to another browser.':'Browser storage is unavailable. Export your progress before closing this tab.'}
function manage(){return action('export','Export progress')+action('import','Import backup')+action('reset','Reset progress','textbtn red')}
function dialog(title,body){
 modal.innerHTML=`<div class="between"><h2 id="modalTitle">${title}</h2>${tool('close','Close dialog','close')}</div>${body}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function objectives(){
 dialog('SC-200 exam objectives',`<p>Microsoft’s English study guide lists these domains for the exam from 21 October 2026. Select a topic to practice it.</p>
 ${domains.map(([title,weight,explain,ids])=>`<section class="domain"><div class="between"><h3>${title}</h3><strong class="blue">${weight}</strong></div><p>${explain}</p><div class="actions">${ids.map(n=>link('topic/'+n,topics[n].title,'textbtn')).join('')}</div></section>`).join('')}
 <p>Each of the six topics has ten original questions. This study plan covers selected objectives. The quiz score uses equal weighting and does not predict a Microsoft exam score.</p>${ext(guide,'View the official SC-200 study guide')}`)
}
function syntax(){
 dialog('KQL syntax guide',`<p>Start with a table name from the source list. Separate steps with a pipe (|). Use exact capitalization for names. This practice editor works on one table at a time.</p>
 <pre>SigninLogs
| where ResultType != "0"
| summarize Hits = count() by IPAddress
| where Hits >= 2
| sort by Hits desc
| take 5</pre>
 <p><b>Filter rows</b> with where. Try == or != for text in quotes. Use =~ or !~ to ignore case. Use contains, startswith, endswith or has for simple text searches. Here, has uses basic alphanumeric terms. Chain filters with and.</p>
 <p><b>Compare times</b> with &gt;, &lt;, &gt;= or &lt;= and ago(1h), ago(30m), ago(1d) or datetime(2026-11-12T08:00:00Z). The clock is fixed at 11:00 UTC on 12 November 2026.</p>
 <p><b>Shape results</b> with project, distinct, count, summarize count() by, sort by and take. Separate columns with commas. Only one sort field is supported.</p>
 <p>Joins, bin(), let, or, regular expressions and other full KQL features are outside this simulator. Its results cannot change a real system.</p>${ext(learn+'kusto/query/','Microsoft KQL reference')}`)
}
function about(){
 dialog('About this lab',`<div class="casehead profile"><img src="mark.svg" alt="" width="46" height="48"><div><h3>${author}</h3><span class="sub">Project owner · SOC Investigation Lab</span></div></div>
 <p>${introduction}</p>
 <h3>How the lab works</h3><p>${development} The lab combines six fictional investigations, an editable KQL simulator and 60 original practice questions.</p>
 <h3>What the simulations cover</h3><p>The exercises model analyst decisions using synthetic logs. The local editor supports a subset of KQL. It makes no Microsoft API calls. Selecting an action never changes a real account or device.</p>
 <p>Microsoft Sentinel and Defender use different interfaces, permissions and workflows. This is an independent learning project. The questions are unofficial and my SC-200 preparation is ongoing.</p>
 <div class="actions">${link('portfolio','View portfolio','btn primary')}${action('objectives','Exam objectives')}</div>`)
}

function render(top=false){
 const hash=location.hash.slice(1).split('/')
 route=hash[0]||'home'; t=/^[0-5]$/.test(hash[1])?+hash[1]:0; j=/^\d$/.test(hash[2])?+hash[2]:0;mode=hash[3]
 if(route==='lab'&&j>2)j=0
 const views={home,portfolio:()=>portfolio(t),topic,cases:investigations,case:investigation,quiz:quizList,test:question,score,lab,progress}
 if(!Object.hasOwn(views,route))route='home'
 if(modal.open)modal.close()
 S=stats(state,quizzes)
 headerBar();footer()
 main.className='wrap page page-'+route
 main.innerHTML=(storeOK?'':'<p class="callout">Browser storage unavailable. Export your progress before leaving.</p>')+views[route]()
 if(route==='lab')query()
 document.title=(route==='home'?'Dashboard':route==='test'?topics[t].title+' quiz':$('h1').textContent)+' · '+brand+' | '+author
 if(top){window.scrollTo(0,0);main.focus({preventScroll:true})}
}
function pin(i){
 if(state.evidence[t]!==i)delete state.choices[t]
 state.evidence[t]=i;save()
 $$('[data-row]').forEach((r,n)=>{r.classList.toggle('picked',n===i);$('input',r).checked=n===i})
 $('#evidence').innerHTML=evidence()
 $('#decision').innerHTML=decide()
 $('#evidence').scrollIntoView({block:'nearest'})
}
function backup(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({version:'sc200-v1',data:state})],{type:'application/json'}))
 a.download='SC-200-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
let pending
function loadBackup(){
 const input=document.createElement('input');input.type='file';input.accept='.json,application/json'
 input.onchange=async()=>{
  if(!input.files.length)return
  try{
   const file=input.files[0];if(file.size>100000)throw Error()
   const data=JSON.parse(await file.text())
   if(data.version!=='sc200-v1')throw Error()
   pending=hydrate(data.data)
   dialog('Replace saved progress?',`<p>This backup includes ${stats(pending,quizzes).n} answered questions and ${pending.solved.length} solved cases. Importing it replaces the progress saved here.</p><div class="actions">${action('close','Cancel')}${action('replace','Import backup','btn primary')}</div>`)
  }catch{dialog('Unable to import','<p>Select a JSON backup exported from this practice site. Your progress has not changed.</p>'+action('import','Select another file'))}
 }
 input.click()
}
document.addEventListener('click',async e=>{
 const row=e.target.closest('[data-row]'),a=e.target.closest('a')
 if(row){pin(+row.dataset.row);return}
 if(a?.hash==='#main'){e.preventDefault();main.focus();return}
 if(a?.hash&&a.hash===location.hash){e.preventDefault();header.classList.remove('expanded');render(true);return}
 if(a?.hash&&modal.open)modal.close()
 const button=e.target.closest('[data-do]')
 if(!button||button.disabled)return
 const [name,n]=button.dataset.do.split('-'),v=Number(n)
 switch(name){
  case 'theme':state.theme=state.theme==='light'?'dark':'light';save();headerBar();break
  case 'menu':button.setAttribute('aria-expanded',String(header.classList.toggle('expanded')));break
  case 'grid':case 'list':state.view=name;save();render();break
  case 'objectives':objectives();break
  case 'about':about();break
  case 'publishfile':downloadPortfolio();break
  case 'close':modal.close();break
  case 'profile':dialog('Project profile',`<div class="casehead profile"><img src="mark.svg" alt="" width="46" height="48"><div><h3>${author}</h3><span class="sub">Independent SOC project · SC-200 in progress</span></div></div>
   <p>I’m preparing for a SOC analyst role by working through simulated identity, email and endpoint incidents. My portfolio shows how each decision follows from the evidence.</p>
   <div class="actions">${link('portfolio','View portfolio','btn primary')}${ext('https://www.godwin.ch/','godwin.ch')}${action('about','About this lab','textbtn')}</div>
   <div class="profile-save"><h3>Private study progress</h3><p>${storageText()}</p>${link('progress','Manage progress','btn')}</div>`);break
  case 'read':case 'mark':add(state.lessons,t);save();if(name==='read')go('case/'+t);else{render();notify('Lesson complete')}break
  case 'lesson':$('.lesson').scrollIntoView({block:'start'});break
  case 'decide':
   state.choices[t]=v;if(v===cases[t].best)add(state.solved,t)
   save();$('#decision').innerHTML=decide();$('#decision .feedback').scrollIntoView({block:'nearest'});break
  case 'replay':delete state.choices[t];delete state.evidence[t];save();render();$('.investigation').scrollIntoView();break
  case 'answer':
   record(state,t,j,v);save()
   history.replaceState(null,'','#test/'+t+'/'+j)
   render();$('.feedback').scrollIntoView({block:'nearest'});break
  case 'syntax':syntax();break
  case 'run':query();$('#results').scrollIntoView({block:'nearest'});break
  case 'restore':delete drafts[t+'-'+j];$('#query').value=samples(t)[j][1];query();notify('Sample restored');break
  case 'copy':
   try{await navigator.clipboard.writeText($('#query').value);notify('Query copied')}
   catch{$('#query').select();notify('Query selected. Use the copy shortcut.')}break
  case 'export':backup();break
  case 'import':loadBackup();break
  case 'replace':if(pending){state=pending;pending=null;save();render();notify('Backup imported')}break
  case 'reset':dialog('Reset all progress?',`<p>This removes your lesson, investigation and quiz history in this browser. Export a backup first if you want to keep it.</p><div class="actions">${action('close','Cancel')}${action('clear','Reset progress','btn danger')}</div>`);break
  case 'clear':state={...blank(),theme:state.theme,view:state.view};save();render(true);notify('Progress reset');break
 }
})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.id==='topicSelect')go(route+'/'+el.value)
 if(el.id==='sampleSelect')go('lab/'+t+'/'+el.value)
 if(el.name==='evidence'&&state.evidence[t]!==+el.value)pin(+el.value)
})
document.addEventListener('input',e=>{
 if(e.target.id==='filter'){
  let hits=0
  $$('[data-row]').forEach(r=>{r.hidden=!r.textContent.toLowerCase().includes(e.target.value.toLowerCase().trim());if(!r.hidden)hits++})
  $('#filterEmpty').hidden=!!hits
 }
 if(e.target.id==='query'){
  drafts[t+'-'+j]=e.target.value
  $('#results').innerHTML='<p class="muted">Query changed. Run it to refresh the results.</p>'
 }
})
document.addEventListener('keydown',e=>{
 if(e.target.id==='query'&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();query()}
 if(e.key==='Escape'){header.classList.remove('expanded');$('.hamburger').setAttribute('aria-expanded','false')}
})
window.addEventListener('hashchange',()=>{header.classList.remove('expanded');render(true)})
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){try{state=hydrate(JSON.parse(e.newValue));render()}catch{}}})
render()
