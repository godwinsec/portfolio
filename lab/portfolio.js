import {cases, labDay} from './cases.js'
import {run} from './engine.js'
export const author='Godwin Ifeanyi Uche'
export const brand='SOC Investigation Lab'
export const development='I designed the lab around a SOC analyst’s workflow. Each investigation starts with an alert and ends with a decision, the evidence behind it and a handoff to the next analyst.'
export const introduction='I built this independent lab to prepare for a Security Operations Center (SOC) analyst role and the Microsoft SC-200 exam. I use synthetic logs to decide when to escalate, when to verify and when to close an alert.'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const studies=[
 {
 label:'Identity',title:'A successful sign-in after three failures',decision:'Escalate',tone:'red',
 situation:'A finance employee reports using only the company VPN. Its exit IP is 192.0.2.10. A second address appears in the same account’s sign-in history.',
 query:'SigninLogs\n| where UserPrincipalName == "maya@northstar.example"\n| project TimeGenerated, IPAddress, ResultType\n| sort by TimeGenerated asc',
 signal:'08:11:24',
 observation:'Three attempts from 203.0.113.48 failed. The same address signed in successfully 68 seconds after the first failure. The earlier success came from the expected VPN.',
 interpretation:'Repeated failures could be typing mistakes. The successful sign-in from an unrecognized source conflicts with the employee’s account and changes the priority.',
 gap:'Who controlled the session and whether anyone accessed payroll documents remain unknown.',
 handoff:'Identity team · Investigate possible account compromise now. Preserve correlation IDs, review multifactor authentication and active sessions, then check mailbox audit records.',
 guide:'A result of 0 means success. Code 50126 indicates invalid credentials. The highlighted row changes the decision.'
 },
 {
 label:'Phishing',title:'A phishing message that reached two inboxes',decision:'Escalate',tone:'red',
 situation:'The mail team confirms a phishing campaign and removes the message from Nia’s mailbox. A link alert names Otto at 08:34 UTC.',
 query:'EmailEvents\n| where SenderFromAddress == "billing@papertrail.example"\n| where Subject == "Invoice update"\n| project Timestamp, RecipientEmailAddress, DeliveryAction\n| sort by Timestamp asc',
 signal:'08:30:19',
 observation:'Two copies were blocked. One reached Nia and another reached Otto at 08:30:19. Only Nia’s copy has a recorded removal.',
 interpretation:'Otto’s delivery and the later link alert justify follow-up. A subject-only search would also include unrelated internal mail.',
 gap:'Delivery does not establish a click, credential exposure or endpoint compromise.',
 handoff:'Mail security team · Locate the remaining copy and remove it under policy. Correlate click records by NetworkMessageId, account and time. Check subsequent identity activity.',
 guide:'DeliveryAction records the initial mail outcome. Confirm later removal separately.'
 },
 {
 label:'Process review',title:'A Word child process with an approved purpose',decision:'Close as expected',tone:'green',
 situation:'A rule flags Word launching a utility on fin-07. Change CHG-842 allows ledger-export.exe on this device between 09:00 and 09:15 UTC. Endpoint staff verified its binary hash.',
 query:'DeviceProcessEvents\n| where InitiatingProcessFileName =~ "winword.exe"\n| project Timestamp, DeviceName, FileName\n| sort by Timestamp asc',
 signal:'09:04:52',
 observation:'At 09:04:52 Word launched ledger-export.exe on fin-07. A different Word process on fin-02 launched a separate utility.',
 interpretation:'The verified binary, parent, device and time match the approved change. The rule detected the intended behavior accurately.',
 gap:'Authorization applies to this specific execution. Future files with the same name could be different binaries.',
 handoff:'Detection team · Record the hash check and change ticket. Close this event as expected activity. If it recurs, review a narrow exception before changing alert coverage.',
 guide:'InitiatingProcessFileName identifies the parent. FileName identifies the new process.'
 },
 {
 label:'Logon triage',title:'An administrator session with incomplete approval',decision:'Verify now',tone:'amber',
 situation:'Service account svc-ops appears on db-02 outside the normal change window. The emergency request names the host but lacks approval and a source address.',
 query:'DeviceLogonEvents\n| where AccountName == "svc-ops"\n| where ActionType == "LogonSuccess"\n| project Timestamp, DeviceName, LogonType, RemoteIP\n| sort by Timestamp asc',
 signal:'09:24:16',
 observation:'Two network logons came from 192.0.2.7. A remote interactive logon to db-02 came from 192.0.2.52 at 09:24:16.',
 interpretation:'An interactive session needs a separate explanation. The ticket matches the device but fails to establish authorization for this source.',
 gap:'The logon does not identify the human operator or prove that the session was authorized.',
 handoff:'On-call engineer · Verify the request and source immediately through the approved contact channel. Escalate on failed verification, new suspicious activity or after the fictional team’s five-minute deadline.',
 guide:'Compare logon type as well as source. A successful network logon can represent routine resource access.'
 },
 {
 label:'Threat hunt',title:'An update client outside its approved pilot',decision:'Refer for investigation',tone:'amber',
 situation:'Only lab-01 and lab-02 may run sync-agent.exe. Test whether any other device successfully contacted the update destination.',
 query:'DeviceNetworkEvents\n| where RemoteIP == "198.51.100.66"\n| where InitiatingProcessFileName == "sync-agent.exe"\n| project Timestamp, DeviceName, ActionType\n| sort by Timestamp asc',
 signal:'09:49:42',
 observation:'ops-01 connected successfully at 09:49:42. A separate event for fin-03 shows a failed attempt. Both devices sit outside the pilot.',
 interpretation:'The successful connection meets the team’s referral criteria. Keep fin-03 in the hunt as a separate lead and verify its installation history.',
 gap:'A connection alone cannot establish what data moved or whether the program was malicious.',
 handoff:'Endpoint team · Compare signatures, hashes and deployment records with pilot devices. Expand the search window and report successful and failed connections separately.',
 guide:'The query deliberately retains failed connections so that attempted and established connections can be compared.'
 },
 {
 label:'Containment',title:'A second workstation shows the same file changes',decision:'Contain and escalate',tone:'red',
 situation:'A finance user reports unreadable documents. Responders confirm the same unapproved binary hash on two workstations. Isolation is authorized for active damage in this exercise.',
 query:'DeviceFileEvents\n| where ActionType == "FileRenamed"\n| where FileName endswith ".locked"\n| project Timestamp, DeviceName, FileName, InitiatingProcessFileName\n| sort by Timestamp asc',
 signal:'10:12:18',
 observation:'The process rpt-sync.exe renamed three files on fin-11. At 10:12:18 the same pattern appeared on fin-12.',
 interpretation:'The second host expands the scope. The matching hash and reports of unreadable files justify immediate containment under the scenario’s response plan.',
 gap:'The file extension alone cannot identify a malware family. A request for isolation also needs confirmation.',
 handoff:'Incident lead · Coordinate isolation of both workstations, preserve evidence and confirm action status. Check other endpoints before restoring from a verified clean source.',
 guide:'The filename filter excludes ordinary file changes. Corroborate the process name with binary and host evidence.'
 }
]
export const badge=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 46 48" width="38" height="40" aria-hidden="true"><path fill="#2876f7" d="M23 1 43 8v14q0 15-20 25Q3 37 3 22V8Z"/><path fill="#51bcff" d="M23 1 3 8v14q0 15 20 25L9 10Z"/><path fill="#2961dc" d="M23 1 43 8v14q0 15-20 25Z"/><path fill="none" stroke="white" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.1" d="M20 16c-6-4-10 0-10 6s4 10 11 6v-6h-4m9-7v10c0 7 9 7 9 0V15"/></svg>`
export const styles=`
.folio{--pf:var(--fg,#f3f7ff);--pm:var(--muted,#a4b6ce);--pt:var(--text,#c4d1e4);--pc:var(--card,#101a2b);--pe:var(--edge,#273754);--pb:var(--blue,#78b0ff);--pd:var(--code,#09111f);font:inherit;color:var(--pf)}
.folio *{box-sizing:border-box}.folio :is(h1,h2,h3,p){margin:0}.folio :is(h1,h2,h3){line-height:1.25;letter-spacing:-.03em;font-weight:660}
.folio p{color:var(--pt);line-height:1.6;font-size:1rem}.folio .pf-hero{position:relative;overflow:hidden;border:1px solid #2d4e7a;border-radius:18px;background:radial-gradient(ellipse at top right,#1d477e,#11294a 44%,#0e1f39 85%);padding:32px 36px;color:#f5f8ff}
.folio .pf-emblem{display:none}@media screen and (min-width:980px){.folio .pf-emblem{position:absolute;right:1.5%;top:50%;transform:translateY(-50%);width:26%;aspect-ratio:300/270;display:grid;place-items:center}.folio .pf-emblem svg+svg{position:absolute;width:36%;height:auto;filter:drop-shadow(0 8px 14px #0570f877)}.folio .pf-hero p{width:70%}}
.folio .pf-tag{letter-spacing:.105em;font-weight:680;font-size:.77rem;color:#90c5ff;text-transform:uppercase;display:flex;align-items:center;gap:8px}.folio .pf-hero h1{font-size:clamp(2rem,3.7vw,2.8rem);letter-spacing:-.048em;margin:12px 0 5px}
.folio .pf-hero p{max-width:730px;color:#d4e2f7;margin-top:14px}.folio .pf-by{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:1.06rem}.folio .pf-by a{font-size:.96rem;color:#90c5ff;text-underline-offset:4px;text-decoration:underline}
.folio .pf-row,.folio .pf-head{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}.folio .pf-row{margin:27px 0 15px}
.folio h2{font-size:1.4rem}.folio .pf-note{font-size:.87rem;color:var(--pm);line-height:1.55}
.folio .pf-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 18px}.folio .pf-tabs a,.folio .pf-btn{font-size:.91rem;border:1px solid var(--pe);border-radius:9px;padding:9px 14px;font-weight:540;display:inline-flex;gap:8px;align-items:center;color:var(--pt);background:var(--pc);text-decoration:none;cursor:pointer}
.folio .pf-tabs a[aria-current],.folio .pf-btn.pf-main{background:#2164de;border-color:#488afa;color:white}
.folio .pf-tabs a:hover,.folio .pf-btn:hover{border-color:var(--pb)}
.folio .pf-head .pf-note{color:var(--pb);font-weight:590}.folio .pf-head h2{margin:6px 0 0;font-size:clamp(1.25rem,2.2vw,1.61rem)}.folio .pf-verdict{font-size:.9rem;font-weight:620;border-radius:8px;padding:6px 12px;color:var(--vt);background:color-mix(in srgb,var(--vt) 11%,transparent)}
.folio .pf-red{--vt:var(--red,#ff99a7)}.folio .pf-amber{--vt:#ffd088}.folio .pf-green{--vt:var(--green,#5cddb2)}
[data-theme=light] .folio .pf-amber{--vt:#835000}
.folio .pf-case{padding:26px;border-radius:16px;background:var(--pc);border:1px solid var(--pe);min-width:0}.folio .pf-intro{margin:13px 0 20px;max-width:940px}
.folio .pf-content{display:grid;grid-template-columns:minmax(0,1.24fr) minmax(0,1fr);gap:25px;align-items:start}
.folio .pf-left{border-radius:12px;overflow:hidden;border:1px solid var(--pe);background:var(--pd)}
.folio h3{font-size:1.04rem}.folio .pf-left h3{padding:14px 18px;border-bottom:1px solid var(--pe);font-size:.95rem}
.folio pre,.folio code{margin:0;font: .8875rem/1.65 ui-monospace,Consolas,'Liberation Mono',monospace;white-space:pre-wrap;color:var(--pb);word-break:break-word;padding:15px 18px;border-radius:0;border:0;background:none}
.folio .pf-scroller{max-width:100%;overflow:auto}.folio table{width:100%;border-collapse:collapse;font: .86rem/1.45 ui-monospace,Consolas,monospace;color:var(--pt);white-space:nowrap;text-align:left}.folio :is(th,td){padding:10px 14px;border-top:1px solid var(--pe);border-bottom:0}.folio th{font:600 .825rem/1.5 system-ui;color:var(--pm);text-align:left;background:var(--pc)}.folio tr.pf-focus td{color:var(--pf);background:color-mix(in srgb,var(--pb) 18%,transparent);font-weight:bold}.folio tr.pf-focus td:first-child{box-shadow:inset 3px 0 var(--pb)}
.folio .pf-note.pf-hint{padding:14px 18px;border-top:1px solid var(--pe)}.folio .pf-analysis p{margin:6px 0 17px}.folio .pf-analysis p:last-child{margin-bottom:0}
.folio .pf-handoff{margin-top:23px;border-top:1px solid var(--pe);padding-top:18px}.folio .pf-handoff h3{color:var(--pb);margin-bottom:6px}
.folio .pf-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.folio .pf-context{display:grid;grid-template-columns:1fr 1fr;gap:32px;padding:24px 4px 5px}
.folio .pf-context p{margin-top:8px;font-size:.93rem}.folio .pf-context a,.folio .pf-link{color:var(--pb);text-decoration:underline;text-underline-offset:3px}
.folio .pf-hero .pf-count{display:flex;gap:20px;flex-wrap:wrap;font-size:.9rem;font-weight:550;color:#aed1ff;margin-top:18px}
@media(max-width:880px){.folio .pf-content,.folio .pf-context{grid-template-columns:1fr;gap:22px}.folio .pf-case,.folio .pf-hero{padding:20px}.folio .pf-tabs{gap:7px}.folio .pf-tabs a{padding:8px 12px}}
@media(max-width:600px){.folio .pf-hero .pf-count{gap:7px 13px;font-size:.84rem}.folio .pf-case{padding:16px}.folio .pf-hero{padding:21px 17px}.folio .pf-by{gap:4px 10px}.folio .pf-tabs{display:grid;grid-template-columns:1fr 1fr}.folio .pf-tabs a{font-size:.87rem;justify-content:center}.folio pre{padding:13px;font-size:.84rem}.folio .pf-left{min-width:0}.folio :is(th,td){padding:8px}.folio .pf-head h2{margin:6px 0}.folio .pf-head{gap:7px}.folio .pf-context{padding-inline:0}.folio .pf-hero .pf-tag{font-size:.71rem}.folio .pf-hero h1{font-size:1.86rem}}
@media print{
 @page{size:A4;margin:13mm}
 body:has(.folio),.folio,.folio *{color:#132947!important;background:white!important;box-shadow:none!important;border-color:#ced9e6!important;print-color-adjust:exact}
 body:has(.folio){display:block!important;margin:0!important;font:10pt/1.34 Arial,sans-serif!important}
 body:has(.folio) :is(header,footer,.skip,#notice,.pf-tabs,.pf-actions,.pf-row,.pf-count,.pf-tools,.pf-links){display:none!important}
 main:has(.folio),.folio{margin:0 auto!important;width:100%!important;max-width:none!important}.folio .pf-hero,.folio .pf-case{border:0;padding:0 0 12pt}.folio .pf-case{padding-top:10pt;border-top:1pt solid}
 .folio .pf-hero h1{font-size:18pt}.folio .pf-hero p,.folio .pf-hero h1,.folio .pf-intro{margin:5pt 0!important}
 .folio .pf-hero p{max-width:none}.folio p,.folio .pf-note,.folio .pf-context p{font-size:9pt;line-height:1.36}.folio h2,.folio .pf-head h2{font-size:14pt}.folio .pf-content,.folio .pf-context{display:block}
 .folio .pf-by,.folio h3,.folio .pf-left h3{font-size:10pt}.folio .pf-left{margin:8pt 0}.folio pre,.folio .pf-left h3,.folio .pf-note.pf-hint{font-size:8.5pt;padding:5pt 9pt}
 .folio .pf-scroller{overflow:visible}.folio table{font-size:8pt;white-space:normal;overflow-wrap:anywhere}.folio :is(td,th){padding:3pt 7pt;font-size:8pt}.folio tr.pf-focus td{background:#e2efff!important}.folio .pf-analysis p,.folio .pf-handoff p{margin:2pt 0 6pt}
 .folio .pf-handoff{margin-top:7pt;padding-top:6pt}.folio .pf-context{border-top:1pt solid;padding:6pt 0 0}.folio .pf-context p{margin:2pt 0 5pt}.folio .pf-context h3{font-size:9pt}
}
`


function reportCard(index,standalone){
 const s=studies[index],c=cases[index],result=run(s.query)
 const rows=result.rows.map(row=>`<tr class="${row[result.cols[0]].slice(11,19)===s.signal?'pf-focus':''}">${result.cols.map((col,i)=>`<td>${esc(i===0?row[col].slice(11,19):row[col])}</td>`).join('')}</tr>`).join('')
 return `<article class="pf-case" id="study-${index}" aria-label="${s.label} case">
 <div class="pf-head"><div><div class="pf-note">${c.id} · ${c.source} · Simulated alert</div><h2>${s.title}</h2></div><span class="pf-verdict pf-${s.tone}">${s.decision}</span></div>
 <p class="pf-intro">${s.situation}</p>
 <div class="pf-content">
 <section class="pf-left"><h3>KQL evidence · ${labDay} UTC</h3>
 <pre>${esc(s.query)}</pre><div class="pf-scroller" tabindex="0" role="region" aria-label="Synthetic query results"><table><thead><tr>${result.cols.map((col,i)=>`<th>${i===0?'Time (UTC)':esc(col)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
 <p class="pf-note pf-hint">${s.guide}</p></section>
 <section class="pf-analysis"><h3>What the logs show</h3><p>${s.observation}</p>
 <h3>Why this decision</h3><p>${s.interpretation}</p>
 <h3>What remains unconfirmed</h3><p>${s.gap}</p></section></div>
 <div class="pf-handoff"><h3>Proposed analyst handoff</h3><p>${s.handoff}</p></div>
 ${standalone?'':`<div class="pf-actions"><a href="#case/${index}" class="pf-btn pf-main">Investigate this alert</a><a href="#lab/${index}/2" class="pf-btn">Test this query</a></div>`}
 </article>`
}
const hero=`<div class="pf-hero"><div class="pf-emblem" aria-hidden="true"><svg viewBox="0 0 300 270" width="100%" height="100%"><g fill="none" stroke="#69acfa" opacity=".4">
<circle cx="150" cy="135" r="112" stroke-dasharray="1 5" stroke-width="3"/><circle cx="150" cy="135" r="96"/><circle cx="150" cy="135" r="80" stroke-dasharray="70 20 2 5"/>
<path d="M0 50h50l32 32h36M0 200h46l42-42h30M300 57h-53l-40 40h-14M300 224h-60l-55-55M0 135h86m128 0h86"/></g><g fill="#8bd8ff">
<circle cx="82" cy="82" r="4"/><circle cx="88" cy="158" r="3"/><circle cx="240" cy="224" r="3"/><circle cx="247" cy="57" r="4"/><circle cx="54" cy="135" r="4"/><circle cx="246" cy="135" r="4"/></g></svg>${badge}</div><div class="pf-tag">Independent project · SC-200 preparation</div><h1>${brand}</h1>
 <div class="pf-by"><strong>${author}</strong><a href="https://www.godwin.ch/" target="_blank" rel="noopener noreferrer">godwin.ch</a></div>
 <p>${introduction}</p><div class="pf-count"><span>6 simulated cases</span><span>6 synthetic log tables</span><span>60 practice questions in the lab</span></div></div>`
const context=`<div class="pf-context"><section><h3>Investigation workflow</h3><p>${development}</p></section>
 <section><h3>Simulation scope</h3><p>All case data is fictional. The lab uses a limited local KQL interpreter. Decisions are recommendations only. No live Microsoft tenant or response actions are involved.</p></section></div>`
export function portfolio(index,standalone=false){
 const links=studies.map((s,n)=>`<a href="#${standalone?'case-':'portfolio/'}${n}" ${!standalone&&index===n?'aria-current="page"':''}>${s.label}</a>`).join('')
 return `<div class="folio">${hero}
 <div class="pf-row"><h2>Case studies</h2>${standalone?'<span class="pf-note">Select a case to review the evidence and decision.</span>':'<div class="pf-tools"><button type="button" class="pf-btn" data-do="publishfile">Download portfolio (HTML)</button></div>'}</div>
 <div class="pf-tabs" aria-label="Select a case study">${links}</div>
 ${standalone?studies.map((_,i)=>reportCard(i,true)).join(''):reportCard(index,false)}
 ${context}
 ${standalone?'':`<p class="pf-note pf-links">In each of my six case studies, I explain which log entries shaped my decision and what I would ask the next analyst to check.</p>`}
 </div>`
}
// Produce a self-contained, script-free report from the fixed case data. No storage or draft access.
export function reportHTML(){
 const targets=studies.map((_,i)=>`<span aria-hidden="true" class="land" id="case-${i}"></span>`).join('')
 const rules=studies.map((_,i)=>`#case-${i}:target~.folio #study-${i}{display:block}#case-${i}:target~.folio .pf-tabs a[href="#case-${i}"]{background:#2164de;color:white;border-color:#488afa}`).join('')
 return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${author} | ${brand}</title><meta name="author" content="${author}"><meta name="description" content="Six simulated SOC case studies by Godwin Ifeanyi Uche with KQL evidence, triage decisions and incident handoffs.">
<style>body{margin:0;background:#080e19;color:#f3f7ff;font:16px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif}main,header,footer{max-width:1160px;width:92%;margin:0 auto}header,footer{display:flex;align-items:center;gap:12px;padding:21px 0}header{font-size:1.12rem;font-weight:660}header span{color:#a5c6ff;font-size:.93rem;margin-left:auto}footer{color:#afc1d7;font-size:.9rem;margin:25px auto;border-top:1px solid #243454;flex-wrap:wrap}footer a{color:#97c3ff}main{position:relative}.land{position:absolute;top:-82px}a:focus-visible{outline:3px solid #78b0ff;outline-offset:3px}
${styles}
.folio .pf-case{display:none}main:not(:has(.land:target)) #study-0{display:block}main:not(:has(.land:target)) .pf-tabs a[href="#case-0"]{background:#2164de;color:white;border-color:#488afa}
${rules}
@media(max-width:600px){header span{display:none}}
</style></head><body>
<header>${badge} ${author}<span>Security operations portfolio</span></header>
<main>${targets}${portfolio(0,true)}</main>
<footer>Independent SOC project by ${author} <a href="https://www.godwin.ch/" rel="noopener noreferrer">godwin.ch</a></footer></body></html>`
}
