const ok=Number.isFinite, sum=a=>a.reduce((s,v)=>s+v,0), avg=a=>a.length?sum(a)/a.length:null, median=a=>{let b=[...a].sort((x,y)=>x-y);return b.length?avg([b[Math.floor(b.length/2)],b[Math.floor((b.length-1)/2)]]):null}
const above=x=>ok(x.ema)&&x.ema>0, clamp=x=>Math.max(0,Math.min(100,x)), change=(a,b)=>ok(a)&&b>0?100*(a/b-1):null
const factors=['Tendencia','Momentum','Fuerza relativa','ROE','Valuación','Volumen alcista','Régimen']
const profiles={Equilibrado:[20,15,15,20,10,10,10],Momentum:[25,20,30,0,0,20,5],Valor:[5,5,5,35,40,0,10],Técnico:[35,25,25,0,0,15,0]}
function merge([meta,list,w,m,f,macro],weights){
 const index=a=>new Map(a.map(x=>[x.ticker,x])),W=index(w),M=index(m),F=index(f)
 return list.map(x=>{
 const t=x.ticker,r=W.get(t),u=M.get(t),z=F.get(t)
 if(!u||!z||!r)throw Error('Datos incompletos')
 const ema=r.pilares?.tendencia?.dist_ema200_pct,rs=r.rs_score,v=x.vol_ratio,d=x.var_pct
 const parts=[ok(ema)?clamp(50+ema*2):null,ok(x.rsi)?clamp(100-2*Math.abs(60-x.rsi)):null,rs,ok(z.roe)?clamp(50+z.roe*2):null,z.per_trailing>0?clamp(110-2*z.per_trailing):null,ok(v)&&ok(d)?clamp(50+25*Math.sign(d)*v):null,macro.regimen.score]
 const used=weights.map((n,i)=>ok(parts[i])?n:0),coverage=sum(used)/sum(weights)
 return {...x,...u,...z,t,ema,rs,v,d,parts,coverage,score:coverage>=.6&&!x.stale&&!u.stale&&!z.stale?Math.round(sum(used.map((n,i)=>n*(parts[i]||0)))/sum(used)):null,prices:x.spark||[],week:change(x.spark.at(-1),x.spark.at(-6)),month:change(x.spark.at(-1),x.spark.at(-22))}
 })
}
function returns(a){return a.slice(1).map((p,i)=>p/a[i]-1)}
function stats(a,b){
 let x=a.map(v=>v-avg(a)),y=b.map(v=>v-avg(b)),xy=sum(x.map((v,i)=>v*y[i])),xx=sum(x.map(v=>v*v)),yy=sum(y.map(v=>v*v))
 return {corr:xx&&yy?xy/Math.sqrt(xx*yy):null,beta:yy?xy/yy:null}
}
function test(p,limit,hold,cost,trend=false,start=15){
 let trades=[],equity=[100],peak=100,dd=0
 for(let i=15;i+hold+1<p.length;i++){
 if(i<start||trend&&(i<49||p[i]<=avg(p.slice(i-49,i+1))))continue
 let r=returns(p.slice(i-14,i+1)),gain=sum(r.filter(v=>v>0)),loss=-sum(r.filter(v=>v<0))
 if(!gain&&!loss||100*gain/(gain+loss)>limit)continue
 const entry=i+1,exit=entry+hold,capital=equity.at(-1)
 for(let j=entry;j<=exit;j++){
 let val=capital*p[j]/p[entry]*(1-cost/100)**(j===exit?2:1)
 peak=Math.max(val,peak);dd=Math.min(dd,change(val,peak));equity.push(val)
 }
 trades.push({entry,exit,ret:change(equity.at(-1),capital)});i=exit-1
 }
 return {trades,equity,dd}
}
