import {run} from './engine.js'
export function records(pack, prefix){
  const [table,...fields]=pack
  const events=fields.pop()
  return [table,events.map(([time,...values],i)=>Object.fromEntries([
    ['EventId',prefix+(i+1)],['TimeGenerated','2026-12-10T'+time+':00Z'],...fields.map((field,n)=>[field,values[n]])
  ]))]
}
export function dataset(c){
  return Object.fromEntries([records(c.first,'A'),records(c.second,'B')])
}
// The final task exercises the technique that resolves the operational question.
const specificTasks = {
 S01:['Which mailbox actions occurred after the successful sign-in? Return EventId, TimeGenerated and Action for that session after 08:09 UTC, earliest first.', 'MailAudit | where Session == "s24" and TimeGenerated > datetime(2026-12-10T08:09:00Z) | project EventId, TimeGenerated, Action | sort by TimeGenerated asc',true],
 S02:['Scope exposure. Return the distinct recipients of message m47 whose delivery outcome was Delivered.', 'Mail | where Message == "m47" and Delivery == "Delivered" | distinct Recipient'],
 S03:['Reconstruct the external connection. Return EventId, TimeGenerated and Destination for allowed connections from the suspicious process instance.', 'Connections | where Instance == "p55" and Outcome == "Allowed" | project EventId, TimeGenerated, Destination'],
 S05:['Find other requests where the proxy allowed transfer. Return Request and Transfer for allowed proxy records, including benign traffic, to support follow-up.', 'Proxy | where Decision == "Allowed" | project Request, Transfer'],
 S07:['Check freshness. Return the single most recent heartbeat event for PAY-2 with EventId and TimeGenerated only.', 'Heartbeat | where Host == "PAY-2" | sort by TimeGenerated desc | take 1 | project EventId, TimeGenerated'],
 S08:['Identify file activity on FIN-8 after isolation was requested at 12:03 UTC. Return EventId, TimeGenerated and Activity.', 'FileAudit | where Device == "FIN-8" and TimeGenerated > datetime(2026-12-10T12:03:00Z) | project EventId, TimeGenerated, Activity'],
 S09:['Scope the hunt. Return distinct Device values for peers connecting to patch.example.', 'NetHunt | where Domain == "patch.example" | distinct Device'],
 S12:['Build the handover timeline for P-9. Return TimeGenerated and Event, newest first so the incoming analyst sees the latest impact.', 'Timeline | where CaseRef == "P-9" | project TimeGenerated, Event | sort by TimeGenerated desc',true]
}
export function tasks(c){
  const [a,entity,link,detail]=c.first
  const [b,ref]=c.second
  const field=c.firstKey||entity
  const tally=c.id==='S09'?entity:detail
  const steps = [
    {table:a, question:'Scope the alert. Return the matching event rows for '+field+' “'+c.filter+'”. Keep EventId and TimeGenerated in the output.', tip:'Use where to filter the relevant column. Preserve the row identifiers so you can cite the events.',query:a+' | where '+field+' == "'+c.filter+'"'},
    {table:b, question:'Corroborate the lead. Choose the relevant '+link+' from the first source, then return its matching records from '+b+'. Keep EventId and TimeGenerated.',tip:'Read the alert and compare the rows in source one. Match the key you want to verify to '+ref+' in the second source.',query:b+' | where '+ref+' == "'+c.pivot+'"'},
    {table:a,question:'Measure the scope. For the original filtered population, group by '+tally+' and count events in each group. Name the count Hits.',tip:'First narrow the rows, then use summarize Hits = count() by a column. Check every group before deciding.',query:a+' | where '+field+' == "'+c.filter+'" | summarize Hits = count() by '+tally}
  ]
  if(specificTasks[c.id]){
    const [question,query,ordered=false]=specificTasks[c.id]
    steps[2]={question,query,ordered,table:query.split(' | ')[0],tip:'Read the required output columns and row order before writing. Use the field guide for operator examples.'}
  }
  return steps
}
export function evaluate(c,step,code){
  const task=tasks(c)[step],data=dataset(c),actual=run(code,data),expected=run(task.query,data)
  const cols=step===2?expected.cols:['EventId','TimeGenerated']
  const keys=r=>{const values=r.rows.map(row=>JSON.stringify(cols.map(k=>row[k])));return task.ordered?values:values.sort()}
  const ok=actual.table===task.table&&cols.every(k=>actual.cols.includes(k))&&JSON.stringify(keys(actual))===JSON.stringify(keys(expected))
  return {actual,ok}
}
export const fresh=()=>({queries:['','',''],checks:[false,false,false],pins:[],decision:null,notes:['','','',''],submitted:false})
export function requiredPins(c,s){
  const primary=c.id==='S09'?['A1','A2','A3']:['A'+(c.signal[0]+1)]
  return primary.some(id=>s.pins.includes(id))&&s.pins.includes('B'+(c.signal[1]+1))
}
export function complete(c,s){
  return s.checks.every(Boolean)&&requiredPins(c,s)&&s.decision===c.best&&s.notes.every(n=>n.trim().length>=12)
}
