const dimensions=[
 ['score','Score mínimo',1],['rsi','RSI mínimo',1],['rsi','RSI máximo',-1],
 ['rs','Fuerza RS mínima',1],['v','Volumen mínimo ×',1],['ema','Dist. EMA200 mín. %',1],
 ['roe','ROE mínimo %',1],['per_trailing','PER positivo máx.',-1],['profit_margin','Margen mínimo %',1],['beta','Beta máxima',-1],['gscore','Guidance Score mínimo',1],['growthG','Crecimiento guiado mín. %',1],['dropG','Caída desde máximo 52 s mín. %',1]
]
function advanced(){
 const fields=dimensions.map(([,title],i)=>'<label>'+title+'<input type=number step=any id="num'+i+'" oninput="filter()"></label>').join('')
 return '<details class="advanced"><summary>Filtros avanzados <span id="rules"></span></summary><div class="fields">'+fields+'</div></details><div class="bar"><div class=row>'+btn('Guardar filtro','storeFilter()')+btn('Recuperar filtro','restoreFilter()')+btn('Limpiar','resetFilters()','flat')+'</div><label><span><input type=checkbox id="fund" onchange="filter()"> Mostrar fundamentales</span></label></div>'
}
function limits(){return dimensions.map((_,i)=>val('num'+i))}
function matches(x,a){
 return dimensions.every(([key,,sign],i)=>a[i]===''||(ok(x[key])&&sign*(x[key]-Number(a[i]))>=0&&(key!=='per_trailing'||x[key]>0)))
}
function storeFilter(){
 saved.filter={gfilter:val('gfilter'),limits:limits(),alignment:val('alignment'),mode,industry,query:val('filter'),currency:val('currency'),fund:$('#fund').checked,order,dir}
 if(save())note('Filtro guardado en este navegador')
}
function resetFilters(){
 industry='';mode='Todas';order='score';dir=-1;explore()
}
function restoreFilter(){
 const f=saved.filter
 if(!f)return note('Primero guardá una combinación de filtros.')
 for(const [key,v] of Object.entries({gfilter:f.gfilter,alignment:f.alignment,currency:f.currency,mode:f.mode,industry:f.industry})){
  if([...$('#'+key).options].some(o=>o.value===v))$('#'+key).value=v
 }
 $('#filter').value=f.query
 $('#fund').checked=f.fund
 f.limits.forEach((v,i)=>$('#num'+i).value=v)
 $('.advanced').open=f.limits.some(v=>v!=='')
 order=f.order;dir=f.dir;filter()
}
const ratios={precio:'Precio',d:'Día',per_trailing:'PER',per_forward:'PER futuro',roe:'ROE %',profit_margin:'Margen %',beta:'Beta',score:'Señal y score'}
function columns(){const c=$('#fund')?.checked?ratios:cols;return page===1?{...c,gscore:'Guidance',growthG:'Guía interanual %'}:c}
function table(){
 const keys=Object.entries(columns())
 const header=keys.map(([k,l])=>'<th>'+(page===1?btn(l+(order===k?(dir<0?' ↓':' ↑'):''),"sortBy('"+k+"')",'flat'):l)+'</th>').join('')
 const cell=(x,k)=>k==='precio'?esc(x.moneda)+' '+num(x.precio):['week','d','ema'].includes(k)?pct(x[k]):k==='score'?badge(x):k==='v'&&ok(x.v)?num(x.v)+'×':num(x[k],k==='rsi'?1:2)
 const body=visible.map(x=>{
  let fav=saved.stars.includes(x.t)
  return '<tr><td><button class="flat '+(fav?'gold':'')+'" aria-label="Favorito '+x.t+'" aria-pressed="'+fav+'" onclick="star(\''+x.t+'\')">'+(fav?'★':'☆')+'</button>'+btn(x.t,"detail('"+x.t+"')",'flat gold')+'<small title="'+esc(x.nombre)+'">'+esc(x.nombre)+'</small></td>'+keys.map(([k])=>'<td>'+cell(x,k)+'</td>').join('')+'<td>'+chart(x.prices.slice(-30),[],true)+'</td></tr>'
 }).join('')
 $('#table').innerHTML=body?'<div class=scroll><table><thead><tr><th>Activo</th>'+header+'<th>30 ruedas</th></tr></thead><tbody>'+body+'</tbody></table></div>':'<p>No hay activos que coincidan.</p>'
}
function note(msg){
 const el=$('#toast');el.textContent=msg;el.hidden=false
 clearTimeout(note.timer);note.timer=setTimeout(()=>el.hidden=true,4500)
}
function download(name,content){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([content],{type:'application/octet-stream'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function backups(){
 return '<details class=guide><summary><b>Respaldo y traslado de datos</b></summary><p>Incluye cartera, alertas, notas, favoritos y preferencias locales. El archivo es privado y no está cifrado. Importarlo reemplaza los datos actuales de este navegador.</p><div class=row>'+btn('Descargar JSON','backup()')+'<label>Restaurar JSON<input type=file accept=".json" onchange="restore(this.files[0])"></label></div></details>'
}
function backup(){download('stock-lens-respaldo.json',JSON.stringify({version:1,settings:saved},null,2))}
function validateSettings(s){
 const ticker=t=>typeof t==='string'&&/^[A-Z0-9.-]{1,25}$/.test(t)
 const map=(o,fn)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([t,x])=>ticker(t)&&fn(x))
 const pos=x=>ok(x)&&x>0
 if(!s||!Array.isArray(s.stars)||!s.stars.every(ticker)||!Array.isArray(s.weights)||s.weights.length!==7||!s.weights.every(x=>ok(x)&&x>=0&&x<=100)||!sum(s.weights)||
 !map(s.notes,x=>typeof x==='string')||!map(s.positions,x=>x&&pos(x.cost)&&pos(x.amount))||!map(s.alerts,x=>x&&pos(x.p)&&typeof x.up==='boolean'))throw Error()
 let clean={stars:[...new Set(s.stars)],weights:s.weights,notes:s.notes,positions:s.positions,alerts:s.alerts}
 let f=s.filter
 if(f&&Array.isArray(f.limits)&&[10,dimensions.length].includes(f.limits.length)&&f.limits.every(v=>typeof v==='string'&&ok(Number(v)))&&[f.mode,f.industry,f.query,f.currency].every(v=>typeof v==='string')&&Object.hasOwn({...cols,...ratios,gscore:1,growthG:1},f.order)&&[1,-1].includes(f.dir))clean.filter=f
 return clean
}
async function restore(file){
 if(!file)return
 try{
  if(file.size>2000000)throw Error()
  const body=JSON.parse(await file.text())
  if(body.version!==1)throw Error()
  const clean=validateSettings(body.settings)
  if(!confirm('¿Reemplazar tus datos locales por '+clean.stars.length+' favoritos y '+Object.keys(clean.positions).length+' posiciones del archivo?'))return
  localStorage.setItem('lens-pro-v1',JSON.stringify(clean))
  location.reload()
 }catch{note('No se pudo importar. Verificá el JSON de Stock Lens y el espacio disponible.')}
}
function exposure(){
 const groups=Object.groupBy(rows.filter(x=>saved.positions[x.t]),x=>x.moneda)
 const missing=Object.keys(saved.positions).filter(t=>!find(t))
 return (missing.length?'<div class=notice>Sin precio en este lote · '+missing.map(esc).join(', ')+'</div>':'')+
 Object.entries(groups).map(([currency,g])=>{
 const value=x=>x.precio*saved.positions[x.t].amount
 const total=sum(g.map(value))
 return '<br><article><div class=bar><h2>Distribución · '+esc(currency)+'</h2><small>Valor a precios del lote</small></div>'+g.sort((a,b)=>value(b)-value(a)).map(x=>{
 const w=100*value(x)/total,p=saved.positions[x.t]
 return '<div class=bar>'+btn(x.t,'detail(this.textContent)','flat gold')+'<span>'+num(value(x))+' · '+num(w,1)+' %</span><span>Resultado '+num(value(x)-p.cost*p.amount)+'</span></div>'+meter(w)
 }).join('')+'</article>'
 }).join('')
}
function inspectChart(a,b,svg){
 if(!svg.startsWith('<svg'))return svg
 return '<div class="inspect" tabindex="0" role="group" aria-label="Usá las flechas para recorrer los valores" data-a="'+esc(JSON.stringify(a))+'" data-b="'+esc(JSON.stringify(b))+'">'+svg+'<output hidden></output><div class=cursor hidden></div></div>'
}
function readPoint(w,i){
 const a=JSON.parse(w.dataset.a),b=JSON.parse(w.dataset.b),cursor=w.querySelector('.cursor'),out=w.querySelector('output')
 i=Math.max(0,Math.min(a.length-1,i));w.dataset.at=i
 const x=i*100/(a.length-1)
 cursor.hidden=out.hidden=false;cursor.style.left=x+'%'
 out.textContent=(i+1)+' / '+a.length+'  ·  '+num(a[i],Math.abs(a[i])<1?5:2)+(b.length?'  /  '+num(b[i]):'')
 out.style.left=x>50?'4px':'auto';out.style.right=x>50?'auto':'4px'
}
for(const type of ['pointermove','pointerdown'])document.addEventListener(type,e=>{
 const w=e.target.closest('.inspect');if(!w)return
 const r=w.getBoundingClientRect()
 readPoint(w,Math.round((e.clientX-r.left)/r.width*(JSON.parse(w.dataset.a).length-1)))
})
document.addEventListener('keydown',e=>{
 const w=e.target.closest('.inspect');if(!w||!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault();readPoint(w,Number(w.dataset.at||0)+(e.key==='ArrowLeft'?-1:1))
})
for(const type of ['pointerout','focusout'])document.addEventListener(type,e=>{
 const w=e.target.closest('.inspect');if(!w||w.contains(e.relatedTarget))return
 for(let el of w.querySelectorAll('output,.cursor'))el.hidden=true
})
function readLocal(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function usable(d){
 if(!Array.isArray(d)||d.length!==6)return false
 const [m,l,w,u,f,z]=d
 if(!m||!z?.regimen?.capas?.amplitud?.detalle||!z.indicadores_usa||!z.vix||!z.yield_curve||!z.fear_greed_acciones||!z.fear_greed_cripto||!Array.isArray(m.tickers_invalidos)||!ok(Date.parse(m.ultima_actualizacion)))return false
 if(![l,w,u,f].every(arr=>Array.isArray(arr)&&arr.length===m.n_tickers&&new Set(arr.map(x=>x.ticker)).size===m.n_tickers))return false
 if(!l.every(x=>/^[A-Z0-9.-]+$/.test(x.ticker)&&Array.isArray(x.spark)&&x.spark.every(p=>ok(p)&&p>0)))return false
 return ['SPY','QQQ','MSTR','IBIT','NVDA'].every(t=>l.some(x=>x.ticker===t&&x.spark.length>=2))
}
function initialData(){
 const cache=readLocal('lens-market-v2')
 try{if(usable(cache)&&Date.parse(cache[0].ultima_actualizacion)>=Date.parse(snapshot[0].ultima_actualizacion)){merge(cache,profiles.Equilibrado);return cache}}catch{}
 return snapshot
}
function statusText(){
 const age=(Date.now()-Date.parse(meta.ultima_actualizacion))/36e5
 $('#status').textContent=source+' · '+new Date(meta.ultima_actualizacion).toLocaleString('es-AR',{timeZone:'America/Argentina/Buenos_Aires',dateStyle:'short',timeStyle:'short',hour12:false})+' AR · '+(age>24?'Desactualizado':'Diferido')
 $('#status').classList.toggle('gold',age>24)
}
async function update(auto=false){
 if(inFlight)return
 inFlight=true
 const button=$('#refresh')
 button.disabled=true;button.textContent='Consultando…'
 try{
 const get=async s=>{
 const res=await fetch('https://facubelini.github.io/stock-lens/data/'+s+'.json',{cache:'no-store',signal:AbortSignal.timeout(15000)})
 if(!res.ok)throw Error()
 return res.json()
 }
 const m=await get('meta')
 if(!ok(Date.parse(m.ultima_actualizacion))||Date.parse(m.ultima_actualizacion)<Date.parse(meta.ultima_actualizacion))throw Error()
 if(m.ultima_actualizacion!==meta.ultima_actualizacion){
 const [l,w,u,f,z]=await Promise.all(['listado','warren_score','medias','fundamentales','mercado_macro'].map(get))
 if(w.actualizado!==m.ultima_actualizacion||(await get('meta')).ultima_actualizacion!==m.ultima_actualizacion)throw Error()
 const next=[m,l.acciones,w.tickers,u,f,z]
 if(!usable(next))throw Error()
 merge(next,saved.weights)
 let cached=true
 try{localStorage.setItem('lens-market-v2',JSON.stringify(next))}catch{cached=false}
 if(dlg.open||(auto&&((page!==0&&!deskPages.includes(page)&&page!==1)||document.activeElement?.matches('input,select')||deskState.edited))){
 source='Hay datos nuevos';note('Actualizá cuando termines de editar para aplicar el nuevo lote.');return
 }
 data=next;init();tickers.splice(0,tickers.length,...rows.map(x=>x.t).sort())
 source='Actualizado';render()
 note(cached?'Nuevo lote aplicado':'Se actualizó esta sesión. No hay espacio para guardar el lote.')
 }else{source='Verificado';if(!auto)note('Ya tenés el último lote publicado.')}
 }catch{source='Sin verificar';if(!auto)note('No se pudo validar un lote nuevo. Conservamos los datos anteriores.')}
 finally{statusText();button.disabled=false;button.textContent='↻ Actualizar';inFlight=false;syncSeven(!auto)}
}
function technicalSummary(x){
 const position=x.high_52w>x.low_52w&&ok(x.precio)&&ok(x.low_52w)?100*(x.precio-x.low_52w)/(x.high_52w-x.low_52w):null
 return '<article><h2>Lectura técnica</h2><p>'+(!ok(x.ema)?'EMA200 sin datos':x.ema>0?'Precio por encima de la EMA200':x.ema===0?'Precio en la EMA200':'Precio por debajo de la EMA200')+' · '+(x.v>=1.5?'Volumen inusual':ok(x.v)?'Volumen inferior a 1,5×':'Volumen sin dato')+'</p>'+
 cards(tile('Dist. EMA21',pct(x.dist_ema21)),tile('Dist. EMA50',pct(x.dist_ema50)),tile('Dist. EMA150',pct(x.dist_ema150)),tile('Dist. SMA200',pct(x.dist_sma200)))+
 '<div class=bar><span>Posición en el rango de 52 semanas</span><b>'+num(position,1)+' %</b></div>'+meter(position)+
 '<div class=bar>Desde el máximo de 52 semanas '+pct(change(x.precio,x.high_52w))+'</div><div class=bar>Últimas 21 ruedas '+pct(x.month)+'</div></article><br>'
}
function rolling(a,b){
 const series=a.slice(19).map((_,i)=>stats(a.slice(i,i+20),b.slice(i,i+20)).corr)
 if(series.length<2||!series.every(ok))return '<p>Sin suficientes ventanas de 20 rendimientos con variación.</p>'
 return '<h2>Correlación móvil · 20 ruedas</h2>'+chart(series)+'<div class="bar muted"><span>Mín. '+num(Math.min(...series),3)+'</span><span>Última '+num(series.at(-1),3)+'</span><span>Máx. '+num(Math.max(...series),3)+'</span></div>'
}
function outcomes(p,trades,c){
 const hold=100*(p[trades.at(-1).exit]/p[trades[0].entry]*(1-c/100)**2-1)
 const strategy=100*(trades.reduce((capital,t)=>capital*(1+t.ret/100),1)-1)
 return '<h2>Comparación con los mismos costos y fechas de ejecución</h2>'+
 cards(tile('Estrategia',pct(strategy)),tile('Comprar y mantener',pct(hold)),tile('Diferencia',num(strategy-hold)+' pp'))+
 '<details><summary>Detalle de precios por operación</summary><div class=scroll><table><tr><th>Ruedas</th><th>Entrada</th><th>Salida</th><th>Neto</th></tr>'+
 trades.map(t=>'<tr><td>'+(t.entry+1)+' → '+(t.exit+1)+'</td><td>'+num(p[t.entry])+'</td><td>'+num(p[t.exit])+'</td><td>'+pct(t.ret)+'</td></tr>').join('')+'</table></div></details>'
}
