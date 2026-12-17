const fs=require('node:fs'), assert=require('node:assert/strict')
eval(['data','engine'].map(n=>fs.readFileSync('docs/'+n+'.js','utf8')).join('\n')+`
const rows=merge(snapshot,profiles.Equilibrado)
assert.equal(rows.length,392)
assert.equal(rows.filter(above).length,107)
assert.equal(above(rows.find(r=>r.t==='MSTR')),false)
for(const ema of [0,null,undefined,-1,NaN])assert.equal(above({ema}),false)
assert(rows.every(x=>x.score===null||x.score>=0&&x.score<=100))
assert.equal(stats([1,2,3],[1,2,3]).corr,1)
assert.equal(stats([1,1],[1,1]).corr,null)
const r=test(Array.from({length:70},(_,i)=>100+i),100,5,.2)
assert.equal(r.trades[0].entry,16)
assert.equal(r.trades[0].exit,21)
assert(r.trades.every((x,i)=>!i||x.entry>r.trades[i-1].exit))
assert(Math.abs(r.equity[6]-100*121/116*.998**2)<1e-9)
console.log('OK: cobertura, EMA, score, correlación, entrada, salida, costos y solapamiento')
`)
const document={addEventListener(){}}
eval(['data','engine','guides','features'].map(n=>fs.readFileSync('docs/'+n+'.js','utf8')).join('\n')+`
assert.equal(guides.length,14)
for(let i=0;i<14;i++){
 assert(guides[i][1].length>=3)
 assert(guide(i).includes('Ejemplo'))
}
assert(usable(snapshot))
assert(!usable([snapshot[0],[],...snapshot.slice(2)]))
const a=Array(10).fill('')
a[0]='60';a[6]='10'
assert(matches({score:60,roe:10},a))
assert(!matches({score:70,roe:null},a))
assert(!matches({score:59,roe:100},a))
const user={alerts:{},positions:{MSTR:{amount:1,cost:40}},weights:profiles.Equilibrado,stars:['MSTR'],notes:{}}
assert.deepEqual(validateSettings(JSON.parse(JSON.stringify(user))),user)
assert.throws(()=>validateSettings({...user,weights:[0]}))
assert.throws(()=>validateSettings({...user,positions:{X:{amount:0,cost:1}}}))
const num=v=>v.toFixed(2),pct=num,cards=(...v)=>v.join(' '),tile=(t,v)=>v,chart=s=>s.length
assert(outcomes([100,110],[{entry:0,exit:1,ret:10}],0).includes('0.00 pp'))
assert(rolling(Array.from({length:30},(_,i)=>i),Array.from({length:30},(_,i)=>-i)).includes('-1.00'))
console.log('OK: guías, lotes, filtros, respaldo, referencia de costos y correlación móvil')
`)
