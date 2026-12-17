function historical(){
 $('#view').innerHTML='<article><h2>Acumulación, dilución y ciclos</h2><p>Subí un CSV de un solo activo, con fechas ISO, decimales con punto y precios ajustados por splits. El análisis se ejecuta en tu navegador. Las acciones en circulación son opcionales.</p><div class=bar><input aria-label="Importar CSV" type=file accept=".csv" onchange="readHistory(this.files[0])"><a download="plantilla.csv" href="data:text/csv,date,close,high,low,volume,shares%0A">Descargar encabezados CSV ↓</a></div><div id=hist></div></article>'
}
async function readHistory(file){
 if(!file)return
 try{
 const lines=(await file.text()).trim().split(/\r?\n/),names=lines.shift().trim().toLowerCase().split(',')
 if(names.slice(0,5).join(',')!=='date,close,high,low,volume'||lines.length>30000)throw Error()
 let a=lines.map(l=>{let [date,...r]=l.split(','),[p,h,lo,v,s]=r.map(Number);if(!/^\d{4}-\d\d-\d\d$/.test(date)||new Date(date).toISOString().slice(0,10)!==date||![p,h,lo,v].every(ok)||lo<=0||p<lo||p>h||v<0)throw Error();return {date,p,h,lo,v,s}}).sort((a,b)=>a.date.localeCompare(b.date))
 if(a.length<21||new Set(a.map(x=>x.date)).size!==a.length)throw Error()
 let obv=[0];a.slice(1).forEach((x,i)=>obv.push(obv.at(-1)+Math.sign(x.p-a[i].p)*x.v))
 let b=a.slice(-20),cmf=sum(b.map(x=>x.h>x.lo?x.v*(2*x.p-x.h-x.lo)/(x.h-x.lo):0))/sum(b.map(x=>x.v)),sh=a.filter(x=>x.s>0)
 let years=Object.groupBy(a,x=>x.date.slice(0,4)),cycles=[[],[],[],[]]
 for(let [y,g] of Object.entries(years)){let prev=years[+y-1];if(prev&&prev.at(-1).date.slice(5,7)==='12'&&g[0].date.slice(5,7)==='01'&&g.at(-1).date.slice(5,7)==='12')cycles[y%4].push(change(g.at(-1).p,prev.at(-1).p))}
 $('#hist').innerHTML='<h2>'+a[0].date+' → '+a.at(-1).date+'</h2>'+cards(tile('CMF 20',num(cmf,3)),tile('Cambio OBV 20',num(obv.at(-1)-obv.at(-21),0)),tile('Acciones en circulación',sh.length>1?pct(change(sh.at(-1).s,sh[0].s)):'—'))+'<h2>OBV · volumen acumulado según dirección del cierre</h2>'+chart(obv.slice(-500))+'<p>Un cambio de acciones refleja variación neta. El volumen no identifica a compradores institucionales.</p>'+(sh.length>1?'<h2>Acciones en circulación</h2>'+chart(sh.map(x=>x.s)):'')+'<h2>Retorno anual medio por ciclo de EE. UU.</h2>'+cards(...cycles.map((g,i)=>tile(['Elección','Postelectoral','Midterms','Preelectoral'][i],pct(avg(g)),g.length+' años')))+'<p>Se exige diciembre previo, enero y diciembre del año. Revisá huecos en el historial.</p>'
 }catch{$('#hist').textContent='Revisá los encabezados, las fechas, los precios y el volumen. Se requieren entre 21 y 30.000 filas con fechas únicas.'}
}
function cryptoPanel(){
 $('#view').innerHTML='<article><h2>Mercado cripto · USDT</h2><p>Consultá el historial diario de Binance en una conexión compatible. Si el proveedor no responde, podés usar el módulo de históricos CSV.</p><div class=row>'+opt('coin',['BTC','ETH','SOL','SUI','SEI','BNB','XRP'],'BTC','coinData()')+btn('Consultar cierres','coinData()','primary')+'</div><div id=coinData></div></article>'
}
async function coinData(){
 let t=val('coin'),el=$('#coinData');el.textContent='Consultando…'
 try{let res=await fetch('https://api.binance.com/api/v3/klines?symbol='+t+'USDT&interval=1d&limit=181',{signal:AbortSignal.timeout(9000)})
 if(!res.ok)throw Error()
 let a=(await res.json()).filter(x=>x[6]<Date.now()).slice(-180),p=a.map(x=>+x[4])
 if(p.length<31||!p.every(ok))throw Error()
 if(val('coin')!==t)return
 el.innerHTML=cards(tile(t+' / USDT',num(p.at(-1),4),new Date(a.at(-1)[6]).toISOString().slice(0,10)+' UTC'),tile('24 h',pct(change(p.at(-1),p.at(-2)))),tile('30 días',pct(change(p.at(-1),p.at(-31)))))+chart(p)
 }catch{el.innerHTML='<p>Fuente no disponible. <a href="#Históricos CSV">Importá tu serie →</a></p>'}
}
