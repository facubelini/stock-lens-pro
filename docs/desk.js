// Standalone views share one immutable market batch and the original voting code.
const deskPages=[13,14,15]
const verdicts=['COMPRA','CERCA','NEUTRAL','EXTENDIDO','VENTA']
const labelsSuper=['Compra fuerte','Compra','Neutral','Evitar','Sin datos']
const sourceNames=['screener','rotacion','senales','scanner_setups','figuras','warren_score','super_historial','backtest_screener','backtest_super']
const originalWeights=()=>Object.fromEntries(Original.FUENTES.map(f=>[f.clave,f.peso]))
const deskState={batch:null,byTicker:new Map(),selected:[],loading:null,error:false,list:[],prefs:{weights:originalWeights(),market:true}}
function readPrefs(){
 const p=readLocal('lens-seven-v1')
 if(p&&Original.FUENTES.every(f=>ok(p.weights?.[f.clave])&&p.weights[f.clave]>=0&&p.weights[f.clave]<=5))deskState.prefs=p
}
function aligned(b,stamp){
 return b?.stamp===stamp&&['rotacion','senales','figuras','warren_score'].every(k=>b[k]?.actualizado===stamp)&&
 Array.isArray(b.screener)&&Array.isArray(b.scanner_setups)&&Array.isArray(b.rotacion.acciones)&&Array.isArray(b.figuras.figuras)&&Array.isArray(b.warren_score.tickers)
}
function combineViews(universe,b,regime,prefs){
 const adjustment=Original.ajusteMercado(regime)
 const input={listadoRows:universe,screenerRows:b.screener,warrenRows:b.warren_score.tickers,rotacion:b.rotacion,
 senales:b.senales,scannerRows:b.scanner_setups,figuras:b.figuras.figuras,pesos:prefs.weights,ajuste:prefs.market?adjustment.ajuste:0}
 const index=arr=>new Map(arr.map(x=>[x.ticker,x]))
 const seven=index(Original.armarSuperScreener(input)),tech=index(b.screener),rotation=index(b.rotacion.acciones),warren=index(b.warren_score.tickers)
 return new Map(universe.map(x=>{
  const t=x.t,s=seven.get(t),r=tech.get(t),w=warren.get(t),q=rotation.get(t)
  const history=b.super_historial?.tickers?.[t]?.p??[]
  const tf=Original.TIMEFRAMES.map(f=>r?.[f.key]?.verdict||'—')
  const stale=!!(x.invalidData||r?.stale||w?.stale)
  const pro=classify(x).state===0,superBuy=['Compra','Compra fuerte'].includes(s.etiqueta),daily=tf[0]==='COMPRA'
  const sales=tf.filter(z=>z==='VENTA').length
  const valid=!stale&&!expiredBatch(b.stamp)&&classify(x).state!==3&&s.etiqueta!=='Sin datos'&&tf.every(z=>verdicts.includes(z))
  const state=!valid?'Sin evaluar':sales&&(pro||superBuy||daily)?'Conflicto':sales?'Venta técnica':pro&&superBuy&&daily?'Triple coincidencia':pro&&superBuy?'Pro y Super':pro||superBuy||daily?'Parcial':'Sin compra'
  return [t,{t,x,s,r,w,q,tf,history,stale,valid,pro,superBuy,daily,sales,state,conv:r?Original.prioridadScreener(r):null,
   delta:history.length>1&&history.slice(-2).every(ok)?history.at(-1)-history.at(-2):null}]
 }))
}
function refreshSeven(){
 const b=deskState.batch
 if(!aligned(b,meta.ultima_actualizacion)){deskState.byTicker.clear();return}
 deskState.byTicker=combineViews(rows,b,macro.regimen,deskState.prefs)
}
function publishDesk(b){
 deskState.batch=b;refreshSeven();deskState.error=false
 if(deskPages.includes(page))showDesk()
 if(page===1&&$('#alignment')){ $('#alignment').disabled=false;filter() }
 if(dlg.open&&$('#extraReport'))$('#extraReport').innerHTML=voteReport(current)
}
async function syncSeven(force=false){
 const stamp=meta.ultima_actualizacion
 if(!force&&deskState.batch?.stamp===stamp){refreshSeven();return}
 if(deskState.loading===stamp)return
 deskState.loading=stamp;deskState.error=false
 if(!force){
  const cached=readLocal('lens-seven-data')
  if(aligned(cached,stamp)){
   try{publishDesk(cached);deskState.loading=null;return}catch{}
  }
 }
 const get=async name=>{
  const res=await fetch('https://facubelini.github.io/stock-lens/data/'+name+'.json',{cache:'no-store',signal:AbortSignal.timeout(18000)})
  if(!res.ok)throw Error(name)
  return res.json()
 }
 try{
  const parts=await Promise.all(sourceNames.map((k,i)=>i<6?get(k):get(k).catch(()=>null)))
  const b={stamp,...Object.fromEntries(sourceNames.map((k,i)=>[k,parts[i]]))}
  if(stamp!==meta.ultima_actualizacion)return
  if(!aligned(b,stamp)||(await get('meta')).ultima_actualizacion!==stamp)throw Error('Lote distinto')
  if(b.super_historial?.actualizado!==stamp)b.super_historial=null
  if(stamp!==meta.ultima_actualizacion)return
  publishDesk(b)
  try{localStorage.setItem('lens-seven-data',JSON.stringify(b))}catch{}
 }catch{
  if(stamp===meta.ultima_actualizacion){
   deskState.error=true
   if(deskPages.includes(page))showDesk()
   if(page===1&&$('#alignment'))$('#alignment').title='Sin lote sincronizado. Usá Actualizar.'
   if(dlg.open&&$('#extraReport'))$('#extraReport').innerHTML=voteReport(current)
  }
 }finally{if(deskState.loading===stamp)deskState.loading=null}
}
document.addEventListener('input',e=>{if(e.target.closest('#view'))deskState.edited=true})
window.addEventListener('hashchange',()=>deskState.edited=false)
function ensureDesk(){
 if(!deskState.byTicker.size&&!inFlight&&!deskState.loading)syncSeven()
}
function sevTone(v){
 if(['Compra fuerte','Compra','COMPRA','Triple coincidencia','Pro y Super','liderando'].includes(v))return 'bull'
 if(['VENTA','Evitar','Conflicto','Venta técnica','rezagando','Sin compra'].includes(v))return 'bear'
 if(['Parcial','EXTENDIDO','CERCA','En vigilancia','recuperando'].includes(v))return 'wait'
 return 'unknown'
}
const label7=v=>'<span class="tag7 '+sevTone(v)+'">'+esc(v)+'</span>'
const deskButton=(t,txt,cls='flat gold')=>btn(txt,"detail('"+t+"')",cls)
function modeReason(o){
 if(o.state==='Sin evaluar')return 'Faltan datos, cobertura o vigencia. No se calcula el acuerdo.'
 if(o.sales)return 'Venta en '+Original.TIMEFRAMES.filter((_,i)=>o.tf[i]==='VENTA').map(f=>f.label.toLowerCase()).join(' y ')+'. Revisá el motivo antes de interpretar una entrada.'
 if(o.state==='Triple coincidencia')return 'Pro y Super dan compra, el diario confirma un retroceso y no hay ventas en los otros plazos.'
 return [!o.pro?'Pro · '+reason(classify(o.x)):'',!o.superBuy?'Super · '+o.s.etiqueta+' ('+num(o.s.puntaje,1)+')':'',!o.daily?'Diario · '+o.tf[0]:''].filter(Boolean).join(' / ')
}
function voteReport(t){
 const o=deskState.byTicker.get(t)
 if(!o)return '<p>'+(deskState.error?'Fuentes originales sin sincronizar. Volvé a actualizar.':'Cargando el análisis original…')+'</p>'
 const {s,r,w,q}=o
 const weights=deskState.prefs.weights
 const total=sum(Original.FUENTES.map(f=>s.votos[f.clave]?weights[f.clave]:0))
 const detail=Original.FUENTES.map(f=>{
  const item=s.votos[f.clave],weight=weights[f.clave]
  const effect=item&&total?50*weight*item.voto/total:null
  return '<tr><td>'+esc(f.label)+'</td><td>'+esc(item?.detalle||'Sin voto')+'</td><td>'+num(weight,2)+'</td><td class="'+(effect>0?'up':effect<0?'down':'')+'">'+(effect>0?'+':'')+num(effect,2)+'</td></tr>'
 }).join('')
 const events=eventsOf(r)
 return '<article class="votes"><div class=bar><h2>Comparación de señales</h2>'+label7(o.state)+'</div><p>'+esc(modeReason(o))+'</p>'+
 '<div class="modelRow"><div>Pro · '+esc(profileName())+'<br>'+label7(signalLabels[classify(o.x).state])+' '+num(o.x.score,0)+'</div><div>Super Screener<br>'+label7(s.etiqueta)+' '+num(s.puntaje,1)+'</div><div>Warren Score<br><b>'+num(w?.total_score,1)+'</b> · '+esc(w?.stage?.label||'—')+'</div></div>'+
 '<h3>Qué detectó el screener técnico</h3>'+Original.TIMEFRAMES.map(({key,label},i)=>'<div class=tfLine><div>'+label+' '+label7(o.tf[i])+'</div><span>'+esc(r?.[key]?.motivo||'Sin datos')+'</span></div>').join('')+
 (events.length?'<p>'+events.map(esc).join(' · ')+'</p>':'')+
 '<details open><summary>Super Screener · '+s.aFavor+' a favor y '+s.enContra+' en contra de '+s.opinan+' fuentes</summary><div class=scroll><table><tr><th>Fuente</th><th>Lectura</th><th>Peso</th><th>± pts</th></tr>'+detail+'</table></div><p>Base de 50 puntos más los aportes ponderados. Los votos entre −0,5 y +0,5 sin incluir los extremos no cuentan como coincidencias. El motor original cuenta fuentes con datos incluso si ajustás su peso a cero.</p></details>'+
 (ok(o.x.ema)&&o.x.ema<=0?'<p class=notice>Precio bajo o en la EMA200. El Super original verifica los topes del Warren Score. Pro comprueba la distancia directamente.</p>':'')+
 '<p>Rotación · '+esc(q?.cuadrante||'—')+' · RS anterior '+num(q?.rs_score_semana_ant,1)+' → actual '+num(q?.rs_score,1)+'</p>'+
 (o.history.length>1?'<details><summary>Historial de Super con pesos originales</summary><div class=scroll><table>'+o.history.map((v,i)=>'<tr><td>'+esc(deskState.batch.super_historial.fechas[i])+'</td><td>'+num(v,1)+'</td></tr>').reverse().join('')+'</table></div></details>':'')+'</article>'
}
function eventsOf(r){
 return [['divergencia_rsi','Divergencia RSI'],['divergencia_ad','Acumulación/distribución'],['cruce_medias','Cruce de medias'],['cruce_corto','Cruce corto']].flatMap(([k,l])=>{
 const e=r?.[k]
 return e?[l+' · '+e.tipo+' · hace '+e.hace_ruedas+' ruedas']:[]
 })
}
const deskLabels=['Triple coincidencia','Pro y Super','Parcial','Conflicto','Venta técnica','Sin compra','Sin evaluar']
function sevenControls(){
 const p=deskState.prefs
 return '<details class=advanced><summary>Pesos de las siete fuentes y régimen de mercado</summary><div class=fields>'+Original.FUENTES.map(f=>field(esc(f.label),'mix'+f.clave,p.weights[f.clave])).join('')+'</div><div class=bar><label><span><input id=marketMix type=checkbox '+(p.market?'checked':'')+'> Ajustar umbrales al régimen</span></label>'+btn('Restablecer originales','setMix(true)')+btn('Aplicar pesos','setMix(false)','primary')+'</div><p>Pesos de 0 a 5. Se guardan en este navegador, separados de los del perfil Pro.</p></details>'
}
function setMix(reset){
 let w=originalWeights()
 if(!reset)for(const f of Original.FUENTES){
  const key='mix'+f.clave
  if(!val(key)||n(key)<0||n(key)>5)return note('Cada peso debe estar entre 0 y 5.')
  w[f.clave]=n(key)
 }
 if(!sum(Object.values(w)))return note('Al menos un peso debe ser positivo.')
 deskState.prefs={weights:w,market:reset||$('#marketMix').checked}
 try{localStorage.setItem('lens-seven-v1',JSON.stringify(deskState.prefs))}catch{note('Configuración temporal.')}
 refreshSeven();showDesk()
}
function evidence(b){
 const test=b.backtest_screener,superTest=b.backtest_super
 if(!test?.stats?.COMPRA)return ''
 return '<details class="guide evidence"><summary>Resultados históricos · técnico diario y Super</summary><p>Prueba del '+esc(test.actualizado.slice(0,10))+' · '+test.n_tickers_evaluados+' activos en USD. Se toma el primer día de cada racha. Entrada en la apertura siguiente. La base toma muestras cada N ruedas.</p><div class=scroll><table><tr><th>Grupo</th><th>5 ruedas</th><th>10 ruedas</th><th>20 ruedas</th></tr>'+
 ['BASELINE','COMPRA','CERCA','EXTENDIDO','NEUTRAL','VENTA'].map(k=>'<tr><td>'+(k==='BASELINE'?'Base sin filtro':k)+'</td>'+[5,10,20].map(h=>{
 const z=test.stats[k]?.[h]
 return '<td>'+pct(z?.retorno_prom)+'<small>'+num(z?.hit_rate,1)+' % acierto · '+num(z?.n,0)+' casos</small></td>'
 }).join('')+'</tr>').join('')+'</table></div><p>Los retornos son del subyacente. En VENTA, acierto significa que bajó. Hay sesgo de supervivencia y no se incluyen costos. El resultado del técnico no valida a Pro ni al consenso.</p>'+
 (superTest?.resultados?'<h3>Super · '+num(superTest.dias_historial,0)+' jornadas registradas</h3>'+[5,10,20].map(h=>{
 const g=superTest.resultados[h]?.grupos||{}
 return '<p>'+h+' ruedas · '+['Compra','Compra fuerte'].map(k=>k+' '+(g[k]?.n?num(g[k].media)+' % medio en '+g[k].n+' casos':'sin operaciones completas')).join(' · ')+'</p>'
 }).join(''):'')+'</details>'
}
function showDesk(){
 const st=deskState, root=$('#view')
 if(!st.byTicker.size){
  root.innerHTML='<article><h2>'+(st.error?'No hay un lote sincronizado':'Sincronizando señales…')+'</h2><p>Se comprueba que los datos originales correspondan a la misma actualización que Pro.</p>'+(st.error?btn('Reintentar','update(false)','primary'):'')+'</article>'
  if(!st.error)ensureDesk();return
 }
 const a=Original.ajusteMercado(macro.regimen),delta=st.prefs.market?a.ajuste:0
 const seven=page===13, tech=page===14
 const all=[...st.byTicker.values()]
 const presets=seven?['Compra fuerte','Compra','Neutral','Evitar']:tech?['COMPRA','CERCA','EXTENDIDO','VENTA']:['Triple coincidencia','Pro y Super','Parcial','Conflicto']
 const headline=seven?'Régimen '+esc(a.nivel)+' · Compra ≥ '+(62+delta)+' · Compra fuerte ≥ '+(75+delta):tech?'Señales diarias · elegí una categoría para filtrar':'Acuerdo entre Pro, Super y el técnico diario'
 const switches=presets.map((k,i)=>{
  const count=all.filter(o=>seven?o.s.etiqueta===k:tech?o.tf[0]===k:o.state===k).length
  return '<button class="'+sevTone(k)+'" onclick="deskQuick('+i+')">'+k+'<b>'+count+' →</b></button>'
 }).join('')
 const sel=(k,l,v)=>'<label>'+l+opt(k,v,v[0],'drawDesk()')+'</label>'
 const custom=Original.FUENTES.some(f=>st.prefs.weights[f.clave]!==f.peso)||!st.prefs.market
 root.innerHTML='<div class=bar><h2>'+headline+'</h2><small>Super · '+(custom?'pesos o ajuste personalizados':'configuración original')+'</small></div>'+
 (expiredBatch(st.batch.stamp)?'<p class=notice>Histórico de más de 24 h. Las etiquetas originales corresponden al lote publicado. El consenso está desactivado.</p>':'')+
 '<div class=signalSummary>'+switches+'</div>'+(seven?sevenControls():'')+
 '<article><div class="deskFilters"><label>Activo<input id=deskSearch type=search placeholder="Ticker o empresa" oninput="drawDesk()"></label>'+
 (seven?sel('superMode','Super',['Todas',...labelsSuper])+sel('minVotes','Mín. a favor',[0,1,2,3,4,5,6,7]):tech?Original.TIMEFRAMES.map(({key,label})=>sel(key,label,['Todas',...verdicts])).join(''):sel('consensus','Coincidencia',['Todas',...deskLabels])+sel('proMode','Pro',['Todas',...signalLabels]))+
 sel('quad','Rotación',['Todas','liderando','recuperando','debilitando','rezagando'])+
 sel('deskSort','Ordenar por',seven?['Super','Pro','A favor','Cambio Super','RS','Ticker']:tech?['Convicción','Pro','Super','RS','Ticker']:['Coincidencia','Super','Pro','RS','Ticker'])+
 '</div><div class="bar deskOpts">'+[['fav7','Favoritos'],['above7','Sobre EMA200'],['noSale','Sin venta en D/S/M'],['events7','Con cruce o divergencia']].map(([id,label])=>'<label><span><input id="'+id+'" type=checkbox onchange="drawDesk()"> '+label+'</span></label>').join('')+
 btn('Limpiar','showDesk()','flat')+btn('Exportar CSV','deskCsv()')+'</div><div class=bar><b id=deskCount></b><small>Seleccioná el ticker para ver los motivos</small></div><div id=deskCompare></div><div id=deskRows class=scroll></div></article><br>'+evidence(st.batch)
 drawDesk()
}
function deskQuick(i){
 showDesk()
 if(page===14)$('#diario').selectedIndex=[1,2,4,5][i]
 else $(page===13?'#superMode':'#consensus').selectedIndex=i+1
 drawDesk();$('#deskCount').scrollIntoView({block:'center'})
}
function drawDesk(){
 const q=val('deskSearch').trim().toLowerCase(),order=val('deskSort')
 const matchesField=(id,v)=>!$('#'+id)||!$('#'+id).selectedIndex||val(id)===v
 let list=[...deskState.byTicker.values()].filter(o=>
 (!q||(o.t+' '+o.x.nombre).toLowerCase().includes(q))&&matchesField('quad',o.q?.cuadrante)&&
 matchesField('superMode',o.s.etiqueta)&&matchesField('consensus',o.state)&&matchesField('proMode',signalLabels[classify(o.x).state])&&
 (!$('#minVotes')||o.s.aFavor>=n('minVotes'))&&Original.TIMEFRAMES.every(({key},i)=>matchesField(key,o.tf[i]))&&
 (!$('#fav7').checked||saved.stars.includes(o.t))&&(!$('#above7').checked||above(o.x))&&
 (!$('#noSale').checked||(!o.sales&&!o.tf.includes('—')))&&(!$('#events7').checked||eventsOf(o.r).length))
 const key=o=>({'Super':o.s.puntaje,'Pro':o.x.score,'A favor':o.s.aFavor,'Cambio Super':o.delta,'RS':o.x.rs,'Convicción':o.conv,'Coincidencia':-deskLabels.indexOf(o.state)})[order]??-Infinity
 list.sort((a,b)=>order==='Ticker'?a.t.localeCompare(b.t):key(b)-key(a)||b.s.puntaje-a.s.puntaje||a.t.localeCompare(b.t))
 deskState.list=list
 $('#deskCount').textContent=list.length+' de '+deskState.byTicker.size+' activos'
 const header=page===13?['Super','A favor','En contra','Δ orig.','Warren','Rotación','Pro']:page===14?['Diario','Semanal','Mensual','Convicción','RSI D','Eventos','Super']:['Acuerdo','Pro','Super','Diario','Semanal','Mensual','EMA200']
 const body=list.map(o=>{
  const {s,t,x,w}=o,frames=o.tf.map(label7),pro=badge(x),sup=deskButton(t,num(s.puntaje,1)+' · '+esc(s.etiqueta),'decision '+sevTone(s.etiqueta))
  const cells=page===13?[sup,s.aFavor+' / '+s.opinan,s.enContra,num(o.delta,1),num(w?.total_score,1),label7(o.q?.cuadrante||'—'),pro]:page===14?[...frames,num(o.conv,2),num(o.r?.diario?.rsi,1),eventsOf(o.r).length,sup]:[label7(o.state),pro,sup,...frames,pct(x.ema)]
  return '<tr><td><input aria-label="Comparar '+t+'" type=checkbox '+(deskState.selected.includes(t)?'checked':'')+' onchange="toggleCompare(this,\''+t+'\')">'+deskButton(t,t)+(o.stale?' ⚠':'')+'<small>'+esc(x.nombre)+'</small></td>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>'
 }).join('')
 $('#deskRows').innerHTML=list.length?'<table><thead><tr><th>Activo</th>'+header.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table>':'<p>Sin coincidencias. Probá quitar un filtro.</p>'
 compareDesk()
}
function toggleCompare(box,t){
 const a=deskState.selected
 if(box.checked&&a.length>=4){box.checked=false;return note('Podés comparar hasta cuatro activos.')}
 deskState.selected=box.checked?[...a,t]:a.filter(x=>x!==t)
 compareDesk()
}
function compareDesk(){
 const list=deskState.selected.map(t=>deskState.byTicker.get(t)).filter(Boolean)
 $('#deskCompare').innerHTML=list.length?'<div class=bar><h3>Selección · '+list.length+' / 4</h3>'+btn('Vaciar selección','deskState.selected=[];drawDesk()')+'</div><div class="modelRow">'+list.map(o=>'<div>'+deskButton(o.t,o.t)+' '+label7(o.state)+'<p>Pro '+num(o.x.score,0)+' · Super '+num(o.s.puntaje,1)+'</p><small>'+esc(modeReason(o))+'</small></div>').join('')+'</div>':'<p>Marcá hasta 4 activos para contrastar sus señales.</p>'
}
function deskCsv(){
 const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"'
 download('stock-lens-senales.csv','\uFEFF'+[['Lote','Ticker','Pro','Estado Pro','Super','Estado Super','A favor','Opinan','Diario','Semanal','Mensual','Acuerdo','Motivo','Warren','Rotación','Eventos'],...deskState.list.map(o=>[meta.ultima_actualizacion,o.t,o.x.score,signalLabels[classify(o.x).state],o.s.puntaje,o.s.etiqueta,o.s.aFavor,o.s.opinan,...o.tf,o.state,modeReason(o),o.w?.total_score,o.q?.cuadrante,eventsOf(o.r).join(' / ')])].map(r=>r.map(quote).join(';')).join('\r\n'))
}
function deskFilter(x){
 const el=$('#alignment')
 if(!el||!el.selectedIndex)return true
 const o=deskState.byTicker.get(x.t)
 return !!o&&[true,o.superBuy,o.daily,o.valid&&o.pro&&o.superBuy&&!o.sales,o.state==='Triple coincidencia',o.state==='Conflicto',o.sales>0,o.tf.includes('CERCA'),eventsOf(o.r).length>0][el.selectedIndex]
}
