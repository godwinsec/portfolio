import {tables,shiftEnd} from './cases.js'
// A deliberately small, read-only teaching interpreter. It never evaluates input as JavaScript.
function segments(code,sep){
 let quote='',start=0,out=[]
 for(let i=0;i<code.length;i++){
  const c=code[i]
  if(quote){if(c===quote)quote='';continue}
  if(c==='"'||c==="'"){quote=c;continue}
  if(code.slice(i,i+sep.length)===sep){out.push(code.slice(start,i).trim());i+=sep.length-1;start=i+1}
 }
 if(quote)throw Error('Close the quotation mark around your value.')
 return out.concat(code.slice(start).trim())
}
export function run(code, sources = tables, clock = shiftEnd){
 if(code.length>4000)throw Error('Shorten the query to 4,000 characters or fewer.')
 const [table,...ops]=segments(code.trim().replace(/;$/,''),'|')
 if(!Object.hasOwn(sources,table))throw Error('Start with an available table name. Check its spelling and capitalization.')
 let rows=sources[table].slice(), cols=Object.keys(rows[0]), numeric=new Set()
 function key(col){
  if(!cols.includes(col))throw Error('Unknown column “'+col+'”. Available here — '+cols.join(', ')+'.')
  return col
 }
 function fields(str){
  const names=str.split(',').map(s=>key(s.trim()))
  if(names.length!==new Set(names).size)throw Error('Use each field only once in the column list.')
  return names
 }
 const select=(r,names)=>Object.fromEntries(names.map(n=>[n,r[n]]))
 for(const op of ops){
  const [,keyword='',arg='']=op.match(/^(\S+)(?:\s+([\s\S]*))?$/)||[]
  if(keyword==='where'){
   const checks=segments(arg.replace(/\n/g,' '),' and ').map(test=>{
    const m=test.match(/^(\w+)\s*(==|!=|=~|!~|>=|<=|>|<|\bcontains\b|\bstartswith\b|\bendswith\b|\bhas\b)\s*(.+)$/)
    if(!m)throw Error('Use a simple filter such as where ResultType == "0". Separate conditions with and or another | where.')
    let [,name,cmp,literal]=m; key(name)
    const time=name==='Timestamp'||name==='TimeGenerated', ago=literal.match(/^ago\((\d+)([smhd])\)$/),dt=literal.match(/^datetime\(([\d:.TZ-]+)\)$/)
    let value
    if(time){
     let d=ago?Date.parse(clock)-Number(ago[1])*({s:1000,m:60000,h:3600000,d:86400000})[ago[2]]:dt?Date.parse(dt[1].includes('T')&&!dt[1].endsWith('Z')?dt[1]+'Z':dt[1]):NaN
     if(!Number.isFinite(d)||Math.abs(d)>8.64e15)throw Error('For time comparisons, use ago(1h) or datetime(2026-11-12T08:00:00Z).')
     value=d
    }else if(numeric.has(name)){
     if(!/^\d+$/.test(literal))throw Error('Use an unquoted whole number to compare a count.')
     value=Number(literal)
    }else{
     if(!/^(?:"[^"]*"|'[^']*')$/.test(literal))throw Error('Put text values in quotes, including ResultType codes. This editor supports one comparison per condition.')
     value=literal.slice(1,-1)
    }
    if(typeof value==='number'&&!['==','!=','>','<','>=','<='].includes(cmp))throw Error('Use an equality or ordering comparison for dates and counts.')
    if(typeof value==='string'&&['>','<','>=','<='].includes(cmp))throw Error('This editor supports ordering comparisons for dates and counts only.')
    return r=>{
     const a=time?Date.parse(r[name]):r[name],b=value
     switch(cmp){
      case '==':return a===b
      case '!=':return a!==b
      case '>':return a>b
      case '<':return a<b
      case '>=':return a>=b
      case '<=':return a<=b
      case '=~':return a.toLowerCase()===b.toLowerCase()
      case '!~':return a.toLowerCase()!==b.toLowerCase()
      case 'contains':return a.toLowerCase().includes(b.toLowerCase())
      case 'startswith':return a.toLowerCase().startsWith(b.toLowerCase())
      case 'endswith':return a.toLowerCase().endsWith(b.toLowerCase())
      case 'has':return a.toLowerCase().split(/[^a-z0-9]+/).includes(b.toLowerCase())
     }
    }
   })
   rows=rows.filter(r=>checks.every(check=>check(r)))
  }else if(keyword==='project'||keyword==='distinct'){
   cols=fields(arg);rows=rows.map(r=>select(r,cols))
   if(keyword==='distinct')rows=[...new Map(rows.map(r=>[JSON.stringify(r),r])).values()]
  }else if(keyword==='summarize'){
   const m=arg.match(/^(?:(\w+)\s*=\s*)?count\(\s*\)(?:\s+by\s+(.+))?$/)
   if(!m)throw Error('Use summarize Events = count() by ColumnName. This editor supports only count() in summarize.')
   const name=m[1]||'count_',by=m[2]?fields(m[2]):[],groups=new Map()
   if(by.includes(name)||['Timestamp','TimeGenerated','__proto__','constructor','prototype'].includes(name))throw Error('Choose a different count label such as Hits.')
   if(!by.length)groups.set('{}',{[name]:0})
   for(const r of rows){
    const obj=select(r,by),k=JSON.stringify(obj)
    if(!groups.has(k))groups.set(k,{...obj,[name]:0})
    groups.get(k)[name]++
   }
   rows=[...groups.values()];cols=[...by,name];numeric=new Set([...by.filter(k=>numeric.has(k)),name])
  }else if(keyword==='count'&&!arg){
   rows=[{Count:rows.length}];cols=['Count'];numeric=new Set(cols)
  }else if(keyword==='sort'||keyword==='order'){
   const m=arg.match(/^by\s+(\w+)(?:\s+(asc|desc))?$/)
   if(!m)throw Error('Use sort by ColumnName desc or sort by ColumnName asc.')
   const name=key(m[1]),dir=m[2]==='asc'?1:-1
   rows.sort((a,b)=>a[name]===b[name]?0:a[name]>b[name]?dir:-dir)
  }else if(keyword==='take'||keyword==='limit'){
   if(!/^\d+$/.test(arg))throw Error('Add a whole number after take, for example take 5.')
   rows=rows.slice(0,Number(arg))
  }else throw Error('Unsupported step “'+(keyword||'empty pipe')+'”. Open the syntax guide to see which operators this practice editor accepts.')
 }
 return {cols,rows,table}
}
