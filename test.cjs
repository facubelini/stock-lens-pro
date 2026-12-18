const fs=require('node:fs'), assert=require('node:assert/strict')
eval(['data','signals','engine'].map(n=>fs.readFileSync('docs/'+n+'.js','utf8')).join('\n')+`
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
eval(['data','signals','engine','guides','features'].map(n=>fs.readFileSync('docs/'+n+'.js','utf8')).join('\n')+`
assert.equal(guides.length,18)
for(let i=0;i<18;i++){
 assert(guides[i][1].length>=3)
 assert(guide(i).includes('Ejemplo'))
}
assert(usable(snapshot))
assert(!usable([snapshot[0],[],...snapshot.slice(2)]))
const a=Array(dimensions.length).fill('')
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
eval(['data','signals','engine'].map(n=>fs.readFileSync('docs/'+n+'.js','utf8')).join('\n')+`
const sample={precio:100,ema:0.01,rsi:45,rs:60}
const check=(delta={},score=70,cov=.8,late=false)=>evaluateSignal({...sample,...delta},score,cov,late).state
assert.equal(check(),0)
assert.equal(check({rsi:70}),0)
for(const delta of [{rsi:70.01},{rsi:44.99},{ema:0},{rs:59.9}])assert.equal(check(delta),1)
assert.equal(check({},69),1)
assert.equal(check({},54),2)
assert.equal(check({},70,.79),3)
assert.equal(check({rs:null}),3)
assert.equal(check({invalidData:true}),3)
assert.equal(check({},70,1,true),3)
assert(expiredBatch('invalid'))
assert(expiredBatch('2026-12-17T12:00Z',Date.parse('2026-12-18T12:01Z')))
const num=(v,n=2)=>ok(v)?v.toFixed(n):'—',esc=String,meta=snapshot[0]
Date.now=()=>Date.parse(meta.ultima_actualizacion)+60000
for(const weights of Object.values(profiles)){
 const savedRef={weights}
 globalThis.saved=savedRef
 const rows=merge(snapshot,weights)
 for(const x of rows){
 const m=modelScore(x.parts,weights,x.invalidData)
 if(ok(x.score))assert(Math.abs(sum(m.points)-x.score)<=.5000001)
 const result=classify(x)
 if(result.state===0)assert(x.score>=70&&x.ema>0&&x.rs>=60&&x.rsi>=45&&x.rsi<=70&&x.coverage>=.8)
 const report=explain(x)
 assert(report.includes(signalLabels[result.state]))
 assert(!/NaN|undefined|Infinity/.test(report))
 }
}
delete globalThis.saved
console.log('OK: señales, límites, vigencia y desglose para 392 activos × 4 perfiles')
`)
eval(['engine','filings','earnings','guidance'].map(n=>fs.readFileSync('docs/'+n+'.js','utf8')).join('\n')+`
function readLocal(){return null}
const g=guidance, snapshotDate='2026-12-18'
for(const t of Object.keys(filings)){
 const list=g.asOf(t,snapshotDate),s=g.score(list)
 assert.equal(s.n,t==='UPST'?5:8)
 assert(s.value>=0&&s.value<=100&&s.pending)
 assert(list.every(x=>!x.closed||x.plans.every(p=>p[0]<x.reported)))
 assert.equal(list.filter(x=>x.k==='ingresos'&&ok(x.cons)).length,8)
 console.log(t, s.value, s.wins, s.n, s.pending.period)
}
assert.equal(g.outcome(99,[99,101]),'Cumplió')
assert.equal(g.outcome(101,[99,101]),'Cumplió')
assert.equal(g.outcome(null,[99,101]),'Pendiente')
assert.equal(g.outcome(5,null),'Sin guía')
const fy=(d,i)=>g.asOf('UPST',d,i).find(x=>x.period==='2025FY'&&x.k==='ingresos')
assert.equal(fy('2025-08-06').r[0],1055)
assert.equal(fy('2025-11-05').r[0],1035)
assert.equal(fy('2026-02-10',true).r[0],1000)
assert.equal(fy('2026-02-09').a,null)
assert.equal(fy('2026-02-10').status,'Superó')
assert.equal(g.score(g.asOf('UPST','2025-08-06')).value,null)
const header='ticker,periodo,metrica,fecha_guia,min,max,fuente_guia,fecha_real,real,fuente_real,consenso,fuente_consenso'
const record='ABC,2025Q2,ingresos,2025-05-12,20,25,https://example.org/a,2025-08-05,21,https://example.org/b,,'
assert.equal(g.mergeCSV([header,record].join(String.fromCharCode(10))).at(-1).a,21)
for(const bad of ['2025-08-05','2025-09-01','2025-02-30'])assert.throws(()=>g.mergeCSV([header,record.replace('2025-05-12',bad)].join(String.fromCharCode(10))))
console.log('OK: guidance, fechas de corte, revisiones, consenso e importación')
`)
eval(['data','signals','engine','filings','earnings','guidance'].map(n=>fs.readFileSync('docs/'+n+'.js','utf8')).join('\n')+`
function readLocal(){return null}
const list=merge(snapshot,profiles.Equilibrado),g=guidance
g.enrich(list)
const symbols=g.symbolsFor(list)
assert(list.every(x=>symbols.includes(x.t)))
assert.equal(new Set(symbols).size,symbols.length)
assert(g.symbolsFor([...list,{t:'NEW.TEST'}]).includes('NEW.TEST'))
assert.equal(list.find(x=>x.t==='SPY').gInfo,null)
assert(g.asOf('MSTR','2026-12-18').some(x=>x.closed))
assert(!g.asOf('MSFT','2026-12-17').some(x=>x.rounded))
assert(g.asOf('MSFT','2026-12-18').some(x=>x.rounded))
assert(!g.asOf('MSFT','2026-12-18',true).some(x=>x.rounded))
for(const t of symbols){
 const sample=g.asOf(t,'2026-12-18')
 for(const x of sample){
  if(x.closed)assert(x.link.startsWith('https://')&&ok(x.a)&&x.reported<='2026-12-18')
  if(x.rounded)assert(!x.r&&x.bandSource.startsWith('https://')&&x.closed)
  if(x.plan&&x.closed)assert(x.plan[0]<x.reported)
 }
 if(g.score(sample).n<4)assert.equal(g.score(sample).value,null)
}
console.log('OK: universo general, fechas, fuentes y cobertura de ingresos')
`)
