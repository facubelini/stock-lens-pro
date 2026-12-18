const guidance=(()=>{
 const names={ingresos:'Ingresos',brutoGAAP:'Margen bruto GAAP',brutoAjustado:'Margen bruto no GAAP',contribucion:'Margen de contribución',margenEBITDA:'Margen EBITDA ajustado',operativo:'Resultado operativo',ebitda:'EBITDA ajustado',capex:'CAPEX con pagos de leasing',eps:'EPS GAAP',fcf:'Flujo de caja libre',margenOperativo:'Margen operativo GAAP'}
 const margin=k=>names[k].startsWith('Margen')
 const unit=k=>margin(k)?'%':k==='eps'?'USD por acción':'millones de USD'
 const range=v=>Array.isArray(v)?v:ok(v)?[v,v]:null
 const mid=r=>r?(r[0]+r[1])/2:null
 const diff=(a,b)=>ok(a)&&ok(b)&&b!==0?100*(a-b)/Math.abs(b):null
 const outcome=(a,r)=>!r?'Sin guía':!ok(a)?'Pendiente':a>r[1]?'Superó':a<r[0]?'Por debajo':'Cumplió'
 const base=[]
 for(const [t,metrics] of Object.entries(seriesG)){
  const {releases,source}=filings[t]
  for(const [k,[plans,actuals]] of Object.entries(metrics)){
   for(let i=0;i<Math.max(plans.length,actuals.length);i++){
    const [date,url]=releases[i], [reported,link,cons,eps,forecast]=releases[i+1]||[]
    const period=(2024+Math.floor((i+3)/4)+(t==='NVDA'?1:0))+'Q'+((i+3)%4+1)
    base.push({t,k,period,plans:plans[i]!=null?[[date,url,range(plans[i])]]:[],a:actuals[i],reported,link,...(k==='ingresos'?{cons,source,eps,forecast}:{})})
   }
  }
 }
 for(const [t,k,y,projections,a] of annualG){
  const i=y===2025?1:5, releases=filings[t].releases
  const plans=projections.map((x,j)=>[...releases[i+j].slice(0,2),range(x)]).filter(r=>r[2])
  const [reported,link]=releases[i+4]||[]
  base.push({t,k,period:y+'FY',plans,a,reported,link})
 }
 const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'America/Argentina/Buenos_Aires'})
 const fmt=x=>ok(x)?x.toLocaleString('es-AR',{maximumFractionDigits:3}):'—'
 const pretty=p=>p.slice(4)+' '+p.slice(0,4)
 const bounds=r=>!r?'—':r[0]===r[1]?'≈ '+fmt(r[0]):fmt(r[0])+' – '+fmt(r[1])
 const tag=v=>'<b class="'+(v==='Superó'?'up':v==='Por debajo'?'down':v==='Cumplió'?'gold':'muted')+'">'+v+'</b>'
 const ref=(url,label)=>url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>':'—'
 const tableG=(h,body)=>'<div class="scroll gtable"><table><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+body.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 const cols='ticker,periodo,metrica,fecha_guia,min,max,fuente_guia,fecha_real,real,fuente_real,consenso,fuente_consenso'
 const dateOK=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&ok(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d&&d<=today()
 const secure=u=>/^https:\/\/[^\s,"<>]+$/.test(u)&&new URL(u).protocol==='https:'
 const number=s=>/^-?\d+(\.\d+)?$/.test(s)&&ok(+s)
 function mergeCSV(raw){
  const map=new Map(combined.map(o=>[[o.t,o.period,o.k].join(),{...o,plans:[...o.plans]}]))
  const lines=raw.trim().split(/\r?\n/)
  if(!raw)return [...map.values()]
  if(lines.shift()!==cols||!lines.length||lines.length>4000)throw Error('Revisá los encabezados y el límite de 4000 filas.')
  lines.forEach((l,i)=>{
   const v=l.split(',').map(s=>s.trim()), [t,period,k,d,lo,hi,u,f,a,r,c,s]=v
   const fail=()=>{throw Error('Fila '+(i+2)+' inválida o contradictoria. Revisá fechas, período, fuentes y números.')}
   if(v.length!==12||!/^[A-Z][A-Z0-9.-]{0,13}$/.test(t)||!/^20\d\d(Q[1-4]|FY)$/.test(period)||!Object.hasOwn(names,k))fail()
   const key=[t,period,k].join(),o=map.get(key)||{t,period,k,plans:[]}
   if(!d&&!f&&!c)fail()
   if(d||lo||hi||u){
    if(!dateOK(d)||!number(lo)||!number(hi)||+lo>+hi||!secure(u))fail()
    const old=o.plans.find(p=>p[0]===d)
    if(old&&(old[1]!==u||old[2][0]!==+lo||old[2][1]!==+hi))fail()
    if(!old)o.plans.push([d,u,[+lo,+hi]])
   }
   if(f||a||r){
    if(!dateOK(f)||!secure(r)||!number(a)||o.reported&&(o.reported!==f||o.a!==+a||o.link!==r))fail()
    Object.assign(o,{reported:f,a:+a,link:r})
   }
   if(c||s){
    if(!number(c)||!secure(s)||!o.reported||ok(o.cons)&&(o.cons!==+c||o.source!==s))fail()
    Object.assign(o,{cons:+c,source:s})
   }
   o.plans.sort((a,b)=>a[0].localeCompare(b[0]))
   if(o.plans.some(p=>p[0]>=o.reported))fail()
   map.set(key,o)
  })
  return [...map.values()]
 }
 // Los rangos sin fecha exacta de emisión solo se muestran en la foto de mercado.
 const snapshotDay='2026-12-18'
 const isETF=x=>x?.industria==='ETF'
 function expand(local){
  const all=new Map(local.map(x=>[[x.t,x.period,x.k].join(),x]))
  for(const [t,{rs,guide,bands,source,symbol}] of Object.entries(earningsUniverse)){
   const benz='https://www.benzinga.com/quote/'+(symbol||t)+'/earnings-forecasts'
   const get=period=>all.get([t,period,'ingresos'].join())||{t,k:'ingresos',period,plans:[]}
   for(const [period,[reported,a,cons,eps,forecast,origin]] of Object.entries(rs)){
    const o=get(period),link=origin==='b'?benz:source
    if(o.reported||o.plans.some(p=>p[0]>=reported))continue
    all.set([t,period,o.k].join(),{...o,a,cons,eps,forecast,reported,link,source:link,band:bands[period],bandSource:source})
   }
   if(guide){
    const [period,d,lo,hi]=guide,o=get(period)
    if((!o.reported||o.reported>d)&&!o.plans.some(p=>p[0]===d)){
     all.set([t,period,o.k].join(),{...o,plans:[...o.plans,[d,benz,[lo,hi]]].sort((a,b)=>a[0].localeCompare(b[0]))})
    }
   }
  }
  return [...all.values()]
 }
 function symbolsFor(all){
  return [...new Set([...all.map(x=>x.t),...data.map(x=>x.t)])].sort()
 }
 function coverage(z,etf){
  return etf?'ETF':z?.n?'Guía con fecha y resultado':z?.rounded?'Rango histórico':z?.pending?'Guía abierta':z?.recent?'Solo resultados':'Sin historial'
 }
 function nextDate(x){
  const e=x?.proximo_earnings
  return isETF(x)||!e?.fecha?'—':esc(e.fecha)+(e.fecha_fin&&e.fecha_fin!==e.fecha?' a '+esc(e.fecha_fin):'')+(e.estimado?' · est.':'')+(e.fecha<today()?' · pasada':'')
 }
 function profile(t){
  const x=find(t)
  if(!x)return ''
  const fund=isETF(x),other=earningsUniverse[t]?.symbol
  let header='<article class="gprofile"><div class=bar><b>'+esc(t)+' · '+esc(x.nombre)+'</b><small>'+esc(x.industria)+' · '+esc(x.pais)+'</small></div>'
  if(fund){
   const holdings=(x.holdings||[]).slice(0,10)
   return header+'<p>ETF según la base general. El fondo no tiene guía corporativa de ingresos. Consultá las empresas de la cartera por separado.</p>'+(holdings.length?tableG(['Posiciones informadas','Peso'],holdings.map(h=>[find(h.ticker)?btn(esc(h.ticker),"guidance.pick(\x27"+h.ticker+"\x27)",'flat gold'):esc(h.ticker),fmt(h.peso_pct)+'%'])):'<small>Sin composición disponible.</small>')+'</article>'
  }
  return header+'<p>Próximo balance según la base general · <b>'+nextDate(x)+'</b></p><small>Datos actuales del Explorador · EPS '+fmt(x.eps)+' · Margen neto '+fmt(x.profit_margin)+'% · ROE '+fmt(x.roe)+'% · P/E futuro '+fmt(x.per_forward)+'. No forman parte de la guía.</small>'+(other?'<p>Balances del subyacente '+esc(other)+' en USD. Los importes por acción corresponden al instrumento de origen.</p>':'')+'</article>'
 }
 function directory(){
  const q=val('gQuery').trim().toLowerCase(),f=val('gCoverage'),options=[]
  for(const t of symbolsFor(rows)){
   const x=find(t),etf=isETF(x),label=coverage(x?x.gInfo:score(asOf(t)),etf)
   if(q&&!(t+' '+(x?.nombre||'')).toLowerCase().includes(q))continue
   if(f==='Con guía'&&!['Guía con fecha y resultado','Rango histórico','Guía abierta'].includes(label))continue
   if(!['Todos','Con guía'].includes(f)&&label!==f)continue
   options.push(t)
  }
  const select=$('#gTicker')
  select.innerHTML=options.map(t=>'<option value="'+esc(t)+'">'+esc(t)+' · '+esc(find(t)?.nombre||'Local')+'</option>').join('')
  select.disabled=!options.length
  $('#gFound').textContent=options.length+' activos'
  if(!options.length){$('#gt').closest('details').hidden=true;$('#gBody').textContent='No hay coincidencias con estos filtros.';$('#gExport').disabled=true;return}
  select.value=options.find(t=>t.toLowerCase()===q)||(options.includes(ticker)?ticker:options[0])
  draw(true)
 }
 const combined=base
 let raw=readLocal('lens-g1')||'',data
 try{data=expand(mergeCSV(raw))}catch{raw='';data=expand(mergeCSV(''))}
 let ticker='UPST',cut='',first=false,prices={},selected='ingresos'
 function asOf(t,date=today(),initial=false){
  return data.filter(x=>x.t===t).map(x=>{
   const plans=x.plans.filter(p=>p[0]<=date),closed=x.reported<=date
   const plan=initial?plans[0]:plans.at(-1),r=plan?.[2],a=closed?x.a:null
   const band=!initial&&!plan&&closed&&date>=snapshotDay&&x.band
   const shown=band?band.slice(0,2):r
   const uncertain=band&&Math.min(...shown.map(v=>Math.abs(a-v)))<=band[2]+(a>=1000?5:.005)
   return {...x,plans,plan,r,a,closed,shown,rounded:!!band,reported:closed?x.reported:null,link:closed?x.link:null,eps:closed?x.eps:null,forecast:closed?x.forecast:null,status:uncertain?'Indeterminado':outcome(a,shown),dev:diff(a,mid(shown)),cons:closed?x.cons:null}
  }).filter(x=>x.plan||x.closed).sort((a,b)=>b.period.localeCompare(a.period))
 }
 function score(list){
  const rev=list.filter(x=>x.k==='ingresos'), q=rev.filter(x=>x.period.includes('Q'))
  const done=q.filter(x=>x.closed&&x.r).slice(0,8),n=done.length
  const wins=done.filter(x=>x.a>=x.r[0]).length,beats=done.filter(x=>x.a>x.r[1]).length
  const misses=done.map(x=>x.dev).filter(ok)
  const margins=list.filter(x=>margin(x.k)&&x.r&&x.closed&&done.some(y=>y.period===x.period))
  const revised=rev.filter(x=>x.plans.length>1).slice(0,4)
  const revChange=x=>diff(mid(x.plans.at(-1)[2]),mid(x.plans[0][2]))
  const revisions=revised.map(revChange).filter(ok)
  const components=[
   ['Cumplimiento',30,n?100*wins/n:null],
   ['Precisión',20,misses.length?clamp(100-5*avg(misses.map(Math.abs))):null],
   ['Revisión de ingresos',20,revisions.length?avg(revisions.map(v=>clamp(50+5*v))):null],
   ['Consistencia',15,misses.length>=2?clamp(100-5*Math.sqrt(avg(misses.map(v=>(v-avg(misses))**2)))):null],
   ['Márgenes',15,margins.length?100*avg(margins.map(x=>Number(x.a>=x.r[0]))):null]]
  const weight=sum(components.filter(x=>ok(x[2])).map(x=>x[1]))
  const value=n>=4?Math.round(sum(components.map(([,w,v])=>w*(v||0)))/weight):null
  const pending=rev.filter(x=>!x.closed).sort((a,b)=>b.plan[0].localeCompare(a.plan[0]))[0]
  const prior=pending&&rev.find(x=>x.period===(+pending.period.slice(0,4)-1)+pending.period.slice(4))
  const growth=prior?diff(mid(pending.r),prior.a):null
  const recent=q.filter(x=>x.closed).slice(0,3)
  const streak=recent.length===3&&recent.every((x,i)=>x.r&&x.status==='Superó'&&(!i||(+recent[i-1].period.slice(0,4)- +x.period.slice(0,4))*4+Number(recent[i-1].period.at(-1))-Number(x.period.at(-1))===1))
  return {rounded:q.some(x=>x.rounded),sample:q.find(x=>x.shown&&x.closed),value,weight,components,n,wins,beats,pending,growth,streak,up:!!pending&&revChange(pending)>0,last:done[0],recent:recent[0]}
 }
 function enrich(rows){
  const have=new Set(data.map(x=>x.t)),date=today()
  for(const x of rows){
   const z=have.has(x.t)&&!isETF(x)?score(asOf(x.t,date)):null
   x.gscore=z?.value??null;x.growthG=z?.growth??null;x.gInfo=z
   x.dropG=x.high_52w>0&&x.precio>0?100*(1-x.precio/x.high_52w):null
  }
 }
 const filters=['Sin filtro','Con cobertura','Superó la última guía trimestral','Tres trimestres superando guía','Guía abierta revisada al alza','Superó consenso de ingresos','Por debajo de la última guía','Con guía de ingresos','Solo resultados','Sin historial','ETF']
 function match(x){
  const i=$('#gfilter')?.selectedIndex||0,z=x.gInfo
  if(i===10)return isETF(x)
  if(i===9)return !isETF(x)&&!z
  return !i||!!z&&[true,true,z.sample?.status==='Superó',z.streak,z.up,ok(z.recent?.cons)&&z.recent.a>z.recent.cons,z.sample?.status==='Por debajo',!!(z.sample||z.pending),!!z.recent&&!z.sample&&!z.pending][i]
 }
 function jump(t){
  ticker=t;cut='';selected='ingresos';first=false;dlg.close()
  if(page===16)show();else location.hash='Guidance & Earnings'
 }
 function mini(x){
  const z=x.gInfo
  return '<article class=gmini><div class=bar><b>Guidance & Earnings</b>'+btn('Ver activo →',"guidance.jump('"+x.t+"')")+'</div>'+coverage(z,isETF(x))+(ok(z?.value)?' · Score '+(ok(z.value)?fmt(z.value)+' / 100':'Sin evaluar'):'')+(z?.sample?' · '+pretty(z.sample.period)+' '+tag(z.sample.status):'')+(z?.pending?'<p>'+pretty(z.pending.period)+' · '+bounds(z.pending.r)+' M USD de ingresos proyectados</p>':'')+'</article>'
 }
 function entry(){
  return '<details class=advanced><summary>Agregar una guía, una revisión o un balance</summary><p>Guardá cada publicación con su fecha y fuente. Usá el mismo período fiscal y métrica para vincular un resultado con su guía. Los cambios quedan en este navegador.</p><form onsubmit="guidance.record(event)"><div class=fields><label>Empresa<input id=gt required maxlength=14 value="'+esc(ticker)+'"></label><label>Período fiscal<input id=gp required placeholder="2026Q4 o 2026FY"></label><label>Métrica'+opt('gk',Object.values(names),names.ingresos,'guidance.unitLabel()')+'</label><label>Tipo'+opt('gkind',['Guía o revisión','Resultado'],'','guidance.unitLabel()')+'</label><label>Publicación<input type=date required id=gd max="'+today()+'"></label><label>Fuente pública<input type=url required id=gu placeholder="https://…"></label></div><p id=gunit>Ingresos · millones de USD</p><div id=gPlan><div class=fields>'+field('Mínimo o meta puntual','glo',null,-1e12)+field('Máximo si hay rango','ghi',null,-1e12)+'</div></div><div id=gActual hidden><div class=fields>'+field('Resultado publicado','ga',null,-1e12)+field('Consenso opcional','gc',null,-1e12)+'<label>Fuente del consenso<input id=gs placeholder="https://…"></label></div></div><button class=primary>Guardar publicación</button><p role=alert id=gFormError></p></form></details>'
 }
 function unitLabel(){
  const k=Object.keys(names)[$('#gk').selectedIndex],actual=$('#gkind').selectedIndex===1
  $('#gunit').textContent=names[k]+' · '+unit(k)
  $('#gPlan').hidden=actual;$('#gActual').hidden=!actual
 }
 function record(event){
  event.preventDefault()
  const t=val('gt').trim().toUpperCase(),p=val('gp').trim().toUpperCase(),k=Object.keys(names)[$('#gk').selectedIndex],actual=$('#gkind').selectedIndex===1
  const d=val('gd'),u=val('gu'),fields=actual?['','','','',d,val('ga'),u,val('gc'),val('gs')]:[d,val('glo'),val('ghi')||val('glo'),u,'','','','','']
  try{
   const next=(raw||cols)+'\n'+[t,p,k,...fields].join(',')
   const checked=mergeCSV(next)
   localStorage.setItem('lens-g1',JSON.stringify(next));raw=next;data=expand(checked);enrich(rows)
   ticker=t;cut='';first=false;selected=k;show();note('Publicación guardada en este navegador')
  }catch(e){$('#gFormError').textContent=e.message+' Usá un período como 2026Q4, una fuente HTTPS y valores en la unidad indicada.'}
 }
 function show(){
  const symbols=symbolsFor(rows)
  const covered=rows.filter(x=>x.gInfo),funds=rows.filter(isETF).length
  const guided=covered.filter(x=>x.gInfo.sample||x.gInfo.pending).length
  if(!symbols.includes(ticker))ticker=symbols[0]
  $('#view').innerHTML='<article class=guid><div class=bar><label>Buscar por ticker o nombre<input type=search id=gQuery oninput="guidance.directory()" placeholder="MSTR, Coinbase…"></label><label>Cobertura'+opt('gCoverage',['Todos','Con guía','Solo resultados','Sin historial','ETF'],'Todos','guidance.directory()')+'</label><label>Activo'+opt('gTicker',symbols,ticker,'guidance.draw(true)')+'</label><label>Información al cierre del<input id=gDate type=date min="2024-01-01" max="'+today()+'" value="'+(cut||today())+'" onchange="guidance.draw()"></label><label>Comparar contra'+opt('gBasis',['Última guía','Primera guía'],first?'Primera guía':'Última guía','guidance.draw()')+'</label>'+btn('Ver hoy','guidance.now()','flat')+'<button id=gExport onclick="guidance.csv()">Exportar vista</button><b class=gold id=gFound></b></div><small>Base general · '+rows.length+' activos · '+guided+' con guía de ingresos · '+(covered.length-guided)+' solo resultados · '+(rows.length-covered.length-funds)+' sin historial · '+funds+' ETF. Corte al 18/12/2026 · Comunicados y consenso cargados por separado de las cotizaciones. '+(raw?'Incluye datos locales.':'')+' Sin cobertura no equivale a incumplimiento. Actualización manual de balances.</small></article><div id=gBody></div>'+
  entry()+'<details class=advanced><summary>Actualizar o ampliar la cobertura con CSV</summary><p>Importá nuevas guías, revisiones o resultados. Usá fechas AAAA-MM-DD, decimales con punto, enlaces HTTPS y períodos fiscales como 2026Q3 o 2026FY. Para una meta puntual repetí el valor en mínimo y máximo. Cada revisión lleva su propia fecha. Para cerrar una guía, dejá vacíos sus cuatro campos y completá los del resultado con el mismo ticker, período y métrica.</p><p>Millones de USD, porcentajes en puntos y EPS en USD. Métricas admitidas — '+Object.keys(names).join(', ')+'. El consenso es opcional y se carga con el resultado. No uses comas dentro de campos.</p><div class=bar>'+btn('Descargar plantilla','guidance.template()')+'<input aria-label="Importar guidance" type=file accept=".csv" onchange="guidance.add(this.files[0])">'+(raw?btn('Exportar aportes','guidance.backup()')+btn('Quitar aportes locales','guidance.clear()','flat'):'')+'</div><p>Se agregan a este navegador. Los datos publicados quedan intactos. Descargá tus aportes antes de cambiar de dispositivo.</p><p id=gError role=alert></p></details>'
  directory()
 }
 function draw(reset=false){
  if(!val('gTicker'))return
  ticker=val('gTicker');if(reset&&$('#gt'))$('#gt').value=ticker;cut=val('gDate')||today();first=$('#gBasis').selectedIndex===1
  if(cut>today()||!$('#gDate').validity.valid){$('#gBody').textContent='Elegí una fecha válida hasta hoy.';return}
  const list=asOf(ticker,cut,first),z=score(list),p=z.pending
  const keys=[...new Set(list.map(x=>x.k))].sort((a,b)=>Object.keys(names).indexOf(a)-Object.keys(names).indexOf(b))
  if(reset||!keys.includes(selected))selected=keys[0]
  const root=$('#gBody')
  const fund=isETF(find(ticker))
  $('#gExport').disabled=fund||!list.length
  $('#gt').closest('details').hidden=fund
  const intro=cut===today()||fund?profile(ticker):'<h2>'+esc(ticker)+' · '+esc(find(ticker)?.nombre)+'</h2>'
  if(fund||!list.length){root.innerHTML=intro+(fund?'':'<article><h2>Sin historial para este corte</h2><p>No hay resultados ni proyecciones cargados a esa fecha. Podés registrar una publicación abajo. El score queda sin evaluar.</p></article>');return}
  const latest=list.flatMap(x=>[x.closed?x.reported:'',...x.plans.map(p=>p[0])]).sort().at(-1)
  const last=z.sample
  const currentView=!first&&cut===today(),ranking=symbolsFor(rows).filter(t=>!isETF(find(t))).map(t=>[t,currentView&&find(t)?find(t).gInfo||{}:score(asOf(t,cut,first))]).filter(([,s])=>s.sample||s.pending).sort((a,b)=>(b[1].value??-1)-(a[1].value??-1))
  const info=earningsUniverse[ticker]
  root.innerHTML=intro+'<small>Última publicación incluida · '+latest+'</small>'+
  (info?'<p>Importes redondeados según MarketBeat o Benzinga. Los rangos sin fecha de emisión se muestran solo desde el corte del 18/12/2026 en «Última guía». Quedan fuera del score. Si el redondeo puede cambiar el resultado, figura «Indeterminado».</p>':'')+
  cards(tile('Guidance Score',(ok(z.value)?fmt(z.value)+' / 100':'Sin evaluar'),z.n<4?'Faltan trimestres':'Cobertura de pesos '+z.weight+'%'),tile('Cumplió o superó',z.n?z.wins+' / '+z.n:'—','Con guía fechada · '+z.beats+' por encima'),tile('Último comparable',last?tag(last.status):'—',last?pretty(last.period)+' · '+pct(last.dev)+' vs. centro':'Sin cierre'),tile(p?'Ingresos · '+pretty(p.period):'Próximo objetivo',p?bounds(p.r):'—',p?'M USD · '+(ok(z.growth)?pct(z.growth)+' interanual':'sin base interanual'):'Sin guía abierta'))+
  '<details class=advanced><summary>'+ (ok(z.value)?'¿Por qué da '+fmt(z.value)+'?':'¿Por qué no hay score?')+' · Ver cálculo y muestra</summary>'+tableG(['Componente','Peso base','Nota / 100','Aporte'],z.components.map(([label,w,v])=>[label,w+'%',fmt(v),ok(v)&&z.n>=4?num(w*v/z.weight,1):'—']))+'<p>Hasta ocho trimestres comparables. Se redistribuyen los pesos sin datos. Cuatro cierres como mínimo. El score es descriptivo y no mide probabilidad de suba.</p></details>'+
  '<article><div class=bar><h2>Proyección vs. balance</h2>'+opt('gMetric',keys.map(k=>names[k]),names[selected],'guidance.metric()')+'</div><div id=gHistory></div></article>'+
  '<article><h2>Revisiones de la empresa</h2><div id=gReview></div></article>'+
  '<article><h2>Expectativas de analistas · EPS</h2><small>USD por acción según el proveedor. La base puede ser ajustada. No integra el score.</small>'+epsTable(list)+'</article>'+
  '<article><h2>Reacción del precio · '+ticker+'</h2><p>Cargá cierres ajustados diarios de '+ticker+' en CSV con columnas date,close. Usamos el cierre de la fecha del anuncio como base y las siguientes 1, 5, 20 y 60 ruedas. No incluye movimientos previos al cierre ni supone que fueran operables. Usá una serie completa sin omitir ruedas.</p><input aria-label="Cierres diarios" type=file accept=".csv" onchange="guidance.prices(this.files[0])"><div id=gReturns></div></article>'+
  '<article><h2>Comparar empresas · ingresos</h2>'+tableG(['Empresa','Score','Cumplió o superó','Último comparable','Resultado','Proyección abierta','Crec. interanual'],ranking.map(([t,s])=>[btn(t,"guidance.pick('"+t+"')",'flat gold'),fmt(s.value),s.n?s.wins+' / '+s.n:'—',s.sample?pretty(s.sample.period):'—',s.sample?tag(s.sample.status):'—',s.pending?pretty(s.pending.period)+' · '+bounds(s.pending.r):'—',pct(s.growth)]))+'<small>Millones de USD. Los años fiscales pueden diferir. El Explorador usa el último corte disponible y la última guía.</small></article>'
  historyG();returnsG()
 }
 function epsTable(list){
  const a=list.filter(x=>x.closed&&ok(x.eps)&&ok(x.forecast))
  return a.length?tableG(['Trimestre','Consenso','EPS publicado','Diferencia USD','Fuente'],a.map(x=>[pretty(x.period),fmt(x.forecast),fmt(x.eps),fmt(x.eps-x.forecast),ref(x.source,new URL(x.source).hostname.replace('www.',''))])):'<p>Sin estimaciones cargadas.</p>'
 }
 function historyG(){
  const a=asOf(ticker,cut,first).filter(x=>x.k===selected),cap=selected==='capex'
  $('#gHistory').innerHTML='<p>'+names[selected]+' · '+unit(selected)+' · '+(first?'primera':'última')+' guía. '+(cap?'Para CAPEX, superar el rango implica gastar más.':'')+'</p>'+
  ['Q','FY'].map(f=>{
   const b=a.filter(x=>x.period.includes(f))
   return b.length?'<h3>'+(f==='Q'?'Trimestres':'Ejercicios completos')+'</h3>'+tableG(['Período','Guía','Real','Resultado',margin(selected)?'Δ centro (pp)':'Δ centro','Consenso','Δ consenso','Comunicado','Balance'],b.map(x=>[pretty(x.period),bounds(x.shown),fmt(x.a),tag(x.status),margin(selected)?fmt(x.r&&x.closed?x.a-mid(x.r):null):pct(x.dev),ok(x.cons)?ref(x.source,fmt(x.cons)):'—',pct(diff(x.a,x.cons)),x.plan?ref(x.plan[1],x.plan[0]):x.rounded?ref(x.bandSource,'Rango sin fecha'):'—',x.closed?ref(x.link,x.reported):'—'])):''
  }).join('')+'<small>≈ Meta aproximada comparada sin tolerancia adicional. El guion indica dato no disponible. Tocá las fechas para ver las fuentes y el consenso para consultar al proveedor.</small>'
  const rev=a.filter(x=>x.plans.length>1)
  $('#gReview').innerHTML=rev.length?tableG(['Período','Fecha','Guía','Δ anterior','Δ inicial'],rev.flatMap(x=>x.plans.map(([d,u,r],i)=>[pretty(x.period),ref(u,d),bounds(r),pct(diff(mid(r),mid(x.plans[i-1]?.[2]))),pct(diff(mid(r),mid(x.plans[0][2])))]))):'<p>Sin revisiones cargadas de esta métrica para el mismo período.</p>'
 }
 function returnsG(){
  const a=prices[ticker],root=$('#gReturns')
  if(!a){root.textContent='Sin serie de cierres disponible.';return}
  const list=asOf(ticker,cut,first).filter(x=>x.closed&&x.k==='ingresos'&&x.period.includes('Q'))
  const windows=[1,5,20,60],observations=list.map(x=>{
   const i=a.findIndex(z=>z[0]===x.reported)
   return [x,windows.map(n=>i>=0&&a[i+n]?.[0]<=cut?change(a[i+n][1],a[i][1]):null)]
  })
  root.innerHTML=tableG(['Anuncio','Guía',...windows.map(n=>n+' R')],observations.map(([x,v])=>[x.reported,tag(x.status),...v.map(pct)]).concat(['Superó','Cumplió','Por debajo'].map(k=>['Media',k,...windows.map((_,j)=>{const vs=observations.filter(([x])=>x.status===k).map(([,v])=>v[j]).filter(ok);return pct(avg(vs))+' · n='+vs.length})])))+'<small>'+'CSV local · solo esta sesión'+'. Sin cierre exacto o sin horizonte completo se muestra —.</small>'
 }
 function download(file,s){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/csv'}));a.download=file+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 return {directory,symbolsFor,coverage,record,unitLabel,show,draw,jump,mini,enrich,match,filters,asOf,score,outcome,mergeCSV,
  now(){ $('#gDate').value=today();draw() },
  pick(t){ticker=t;$('#gQuery').value='';$('#gCoverage').selectedIndex=0;directory();$('#gTicker').scrollIntoView({block:'center'})},
  metric(){selected=Object.keys(names).find(k=>names[k]===val('gMetric'));historyG()},
  async prices(file){
   if(!file)return
   const target=ticker
   try{
    const lines=(await file.text()).trim().split(/\r?\n/),head=lines.shift().toLowerCase().split(',')
    if(lines.length<2||lines.length>30000)throw Error()
    const a=lines.map(l=>{const v=l.split(',');return [v[head.indexOf('date')],+v[head.indexOf('close')]]}).sort((x,y)=>x[0].localeCompare(y[0]))
    if(a.some(([d,v],i)=>!dateOK(d)||!ok(v)||v<=0||d===a[i-1]?.[0]))throw Error()
    prices[target]=a;if(page===16&&ticker===target)returnsG()
   }catch{note('Revisá date,close, fechas ISO únicas y precios positivos.')}
  },
  csv(){download(ticker+'-'+cut,['ticker,periodo,metrica,guia,min,max,real,estado,consenso,fecha_real,fuente_guia,fuente_real,fuente_consenso',...asOf(ticker,cut,first).map(x=>[ticker,x.period,x.k,x.plan?.[0],x.shown?.[0],x.shown?.[1],x.a,x.status,x.cons,x.closed?x.reported:'',x.plan?.[1]||(x.rounded?x.bandSource:''),x.closed?x.link:'',ok(x.cons)?x.source:''].join(','))].join('\n'))},
  template(){download('plantilla-guidance',cols+'\n')},backup(){download('aportes-guidance',raw)},
  clear(){if(confirm('¿Quitar únicamente tus aportes de Guidance en este navegador?')){localStorage.removeItem('lens-g1');raw='';data=expand(mergeCSV(raw));enrich(rows);show()}},
  async add(file){
   if(!file)return
   try{
    const input=(await file.text()).trim()
    if(input.split(/\r?\n/)[0]!==cols)throw Error('Usá los encabezados de la plantilla.')
    const next=raw?raw+'\n'+input.split(/\r?\n/).slice(1).join('\n'):input
    const checked=mergeCSV(next)
    localStorage.setItem('lens-g1',JSON.stringify(next));raw=next;data=expand(checked);enrich(rows);ticker=input.split(/\r?\n/)[1]?.split(',')[0];cut='';first=false;show();note('Aportes incorporados')
   }catch(e){if($('#gError'))$('#gError').textContent=e.message}
  }
 }
})()
