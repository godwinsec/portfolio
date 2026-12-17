export const key='sc200-private-lab-v1'
export function blank(){return {lessons:[],solved:[],evidence:{},choices:{},answers:{},view:'grid',theme:'dark'}}
export function hydrate(data){
 if(!data||!data.answers||!Array.isArray(data.lessons)||!Array.isArray(data.solved))throw Error('Invalid progress file.')
 const result=blank()
 result.theme=data.theme==='light'?'light':'dark'
 result.view=data.view==='list'?'list':'grid'
 for(let t=0;t<6;t++){
  if(data.lessons.includes(t))result.lessons.push(t)
  if(data.solved.includes(t))result.solved.push(t)
  if(Number.isInteger(data.evidence?.[t])&&data.evidence[t]>=0&&data.evidence[t]<8)result.evidence[t]=data.evidence[t]
  if([0,1,2].includes(data.choices?.[t]))result.choices[t]=data.choices[t]
  for(let j=0;j<10;j++){
   const k=t+'-'+j, a=data.answers[k]
   if(a&&[a.first,a.last].every(x=>[0,1,2,3].includes(x))) result.answers[k]={first:a.first,last:a.last}
  }
 }
 return result
}
export function record(s,t,j,answer){
 const k=t+'-'+j
 s.answers[k]={first:s.answers[k]?.first??answer,last:answer}
}
export function stats(s,quizzes){
 const by=quizzes.map((set,t)=>{
  const items=set.map((q,j)=>s.answers[t+'-'+j]),n=items.filter(Boolean).length,
   correct=set.filter((q,j)=>items[j]?.first===q.answer).length,
   missed=set.map((q,j)=>items[j]&&items[j].last!==q.answer?j:-1).filter(i=>i!==-1),
   lesson=s.lessons.includes(t),solved=s.solved.includes(t),done=n+Number(lesson)+Number(solved)
  return {n,correct,missed,lesson,solved,done,pct:Math.round(100*done/12),next:items.findIndex(a=>!a)}
 })
 const sum=k=>by.reduce((s,b)=>s+b[k],0)
 const n=sum('n'),total=sum('done'),complete=by.filter(b=>b.done===12).length,correct=sum('correct')
 return {by,n,total,complete,correct,pct:Math.round(total/72*100),accuracy:n?Math.round(correct/n*100)+'%':'—',next:by.findIndex(b=>b.done<12)}
}
