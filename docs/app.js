const $=s=>document.querySelector(s),app=$('#app'),dlg=$('dialog'),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const num=(v,n=2)=>ok(v)?v.toLocaleString('es-AR',{maximumFractionDigits:n,minimumFractionDigits:n}):'—',pct=v=>ok(v)?'<span class="'+(v<0?'down':'up')+'">'+(v>0?'+':'')+num(v)+'%</span>':'—',tile=(l,v,s='')=>'<div class="tile"><span class="muted">'+l+'</span><b>'+v+'</b><small>'+s+'</small></div>',cards=(...a)=>'<div class="cards">'+a.join('')+'</div>',btn=(s,fn,c='')=>'<button class="'+c+'" onclick="'+fn+'">'+s+'</button>',opt=(id,a,v,fn='')=>'<select aria-label="'+id+'" id="'+id+'" onchange="'+fn+'">'+a.map(t=>'<option '+(t==v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>',field=(title,id,val,min=0)=>'<label>'+title+'<input type=number step=any min="'+min+'" id="'+id+'" value="'+(val??'')+'"></label>',val=id=>$('#'+id).value,n=id=>Number(val(id)),meter=(v,c='var(--a)')=>'<div class=meter><div style="width:'+clamp(v||0)+'%;background:'+c+'"></div></div>'
let data=initialData(),rows,meta,macro,visible=[],focusTicker='SPY',period=90,mode='Todas',industry='',order='score',dir=-1,page,source=data===snapshot?'Copia inicial':'Guardado',inFlight=false
const saved=readLocal('lens-pro-v1')||{}
function save(){
 try{localStorage.setItem('lens-pro-v1',JSON.stringify(saved));return true}
 catch{note('Cambios en memoria. Descargá un respaldo antes de salir.');return false}
}
saved.stars??=[];saved.weights??=profiles.Equilibrado;saved.positions??={};saved.alerts??={};saved.notes??={}
function init(){rows=merge(data,saved.weights);meta=data[0];macro=data[5];guidance.enrich(rows);refreshSeven()}
init()
const find=t=>rows.find(x=>x.t===t), tickers=rows.map(x=>x.t).sort(),active=x=>saved.alerts[x.t]&&ok(x.precio)&&(saved.alerts[x.t].up?x.precio>=saved.alerts[x.t].p:x.precio<=saved.alerts[x.t].p)
const pages=['Resumen','Explorador','Industrias','CEDEARs','Comparador','Backtesting','Macroeconomía','Mi cartera','Seguimiento','Configurar score','Calidad de datos','Históricos CSV','Criptomonedas','Super Screener','Screener técnico','Consenso','Guidance & Earnings']
const paths=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0','M4 19V9h4v10zM10 19V4h4v15zM16 19v-7h4v7z','M3 6h18v12H3zM10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0','M3 7h17l-4-4M21 17H4l4 4','M3 3v18h18M6 15l5-6 4 3 6-8','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18','M3 7h18v13H3zM9 7V4h6v3M3 12h18','M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z','M3 6h18M3 12h18M3 18h18M8 4v4M16 10v4M10 16v4','M12 3l8 3v7q0 5-8 9-8-4-8-9V6zM8 12l3 3 5-6']
function render(){
 try{page=Math.max(0,pages.indexOf(decodeURIComponent(location.hash.slice(1))))}catch{page=0}
 $('nav').innerHTML=[0,1,13,14,15,16,2,3,4,5,6,7,8,9,10,11,12].map(i=>({0:'MERCADO',4:'ANÁLISIS',7:'PERSONAL',11:'OTRAS FUENTES',9:'SISTEMA'}[i]?'<small>'+({0:'MERCADO',4:'ANÁLISIS',7:'PERSONAL',11:'OTRAS FUENTES',9:'SISTEMA'}[i])+'</small>':'')+'<a href="#'+pages[i]+'" class="'+(i===page?'on':'')+'"><svg viewBox="0 0 24 24"><path d="'+(paths[i]||paths[5])+'"/></svg>'+pages[i]+'</a>').join('')
 $('aside').classList.remove('open')
 statusText()
 app.innerHTML='<div class=bar><h1>'+(page?pages[page]:'Resumen de mercado')+'</h1><a href="#Seguimiento">☆ '+saved.stars.length+' favoritos · '+rows.filter(active).length+' alertas activadas</a></div>'+guide(page>=13?page+1:page)+'<div id=view></div>'
 document.title=pages[page]+' · Stock Lens Pro'
 ;[home,explore,sectors,cedears,compare,backtest,economy,portfolio,watch,settings,quality,historical,cryptoPanel,showDesk,showDesk,showDesk,guidance.show ][page]()

 if(page===9)$('#view').insertAdjacentHTML('beforeend',backups())
 if(page===10)$('#view').insertAdjacentHTML('afterbegin','<p>El panel consulta la fuente al abrir y cada 15 minutos mientras está visible. Si hay un lote nuevo durante una edición, aplicalo con Actualizar.</p>')
}
function go(i){if(i===page)render();else location.hash=pages[i]}
window.onhashchange=()=>{dlg.close();render();scrollTo(0,0)}
$('nav').onclick=()=>$('aside').classList.remove('open');$('#menu').onclick=()=>$('aside').classList.toggle('open')
const chart=(a,b=[],mini=false)=>mini?line(a,b,true):inspectChart(a,b,line(a,b,false))
const line=(a,b=[],mini=false)=>{
 if(a.length<2||!a.every(ok))return 'Historial insuficiente'
 const all=a.concat(b),lo=Math.min(...all),hi=Math.max(...all),w=mini?88:600,h=mini?32:180,c=mini?(a.at(-1)>=a[0]?'#49d5a3':'#ff7984'):'#ffc25b'
 const pts=v=>v.map((p,i)=>[i*w/(v.length-1),h-3-(p-lo)/(hi-lo||1)*(h-6)].join(',')).join(' ')
 return '<svg role="img" aria-label="Evolución de '+num(a[0])+' a '+num(a.at(-1))+'" class="'+(mini?'mini':'chart')+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none">'+(mini?'':'<defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#ffb438" stop-opacity=".24"/><stop offset="1" stop-color="#ffb438" stop-opacity=".01"/></linearGradient></defs>'+[4,46,90,134,176].map(y=>'<path d="M0 '+y+'h600" stroke="#303845" stroke-dasharray="4 4"/>').join('')+'<polygon points="0,180 '+pts(a)+' 600,180" fill="url(#fill)"/>')+'<polyline points="'+pts(a)+'" fill="none" stroke="'+c+'" stroke-width="2" vector-effect="non-scaling-stroke"/>'+(b.length?'<polyline points="'+pts(b)+'" fill="none" stroke="#82adff" stroke-width="2"/>':'')+'</svg>'
}
function home(){
 const ups=rows.filter(x=>x.d>0).length,downs=rows.filter(x=>x.d<0).length,ratio=ups/rows.length*100
 $('#view').innerHTML=cards(...['SPY','QQQ','IBIT'].map(t=>{let x=find(t);return tile(t+' · USD',num(x.precio),pct(x.d)+' hoy')}),tile('VIX',num(macro.vix.valor),pct(macro.vix.cambio_pct)),tile('CCL · ARS',num(meta.ccl_data912),'Referencia Data912'))+
 '<div class=split><article id=chart></article><article><div class=bar><h2>Amplitud de mercado</h2><a href="#Industrias">↗</a></div><div class=ring style="background:conic-gradient(var(--g) '+ratio+'%,var(--r) '+ratio+'% '+(ups+downs)*100/rows.length+'%,#485466 0)"><div><b class=big>'+num(ratio,1)+'%</b><small>en alza</small></div></div><div class=bar><span class=up>↗ '+ups+' suben</span><span class=down>↘ '+downs+' bajan</span><small>'+rows.length+' activos</small></div><div class=bar>Sobre EMA200 <b>'+rows.filter(above).length+'</b></div><div class=bar>Volumen ≥ 1,5× <b>'+rows.filter(x=>x.v>=1.5).length+'</b></div><a href="#Macroeconomía">Régimen · '+num(macro.regimen.score,1)+' / 100 →</a></article></div>'+
 '<article><div class="bar launch"><a href="#Super Screener">Super Screener ↗</a><a href="#Screener técnico">Técnico D / S / M ↗</a><a href="#Consenso">Consenso ↗</a></div>'+signalSummary()+'<div class=bar><h2>Radar de oportunidades</h2>'+opt('radar',['Mayor score','Mayores subas','Mayores bajas','Volumen inusual','Sobre EMA200'],'Mayor score','radar()')+'<a href="#Explorador">Ver todos →</a></div><div id=table></div></article><br><article><div class=bar><h2>Industrias líderes · mínimo 3 activos</h2><a href="#Industrias">Ver mapa →</a></div>'+heat('d',3,12)+'</article>';plot();radar()
}
function plot(){
 let x=find(focusTicker),a=x.prices.slice(-period)
 $('#chart').innerHTML='<div class=bar>'+opt('focus',['SPY','QQQ','IBIT','MSTR','NVDA'],focusTicker,'focusTicker=this.value;plot()')+'<div class=row>'+[21,63,90,180].map(k=>btn(k+' R','period='+k+';plot()',period===k?'on':'flat')).join('')+'</div></div><div class=row><b class=big>USD '+num(x.precio)+'</b>'+pct(change(a.at(-1),a[0]))+'<small>en '+a.length+' ruedas</small></div>'+chart(a)+'<div class="bar muted"><small>Mín. '+num(Math.min(...a))+'</small><small>'+esc(x.nombre)+'</small><small>Máx. '+num(Math.max(...a))+'</small></div>'
}
function radar(){let i=$('#radar').selectedIndex;visible=rows.filter(x=>i===4?above(x):i===3?x.v>=1.5:i===0?ok(x.score):ok(x.d)).sort((a,b)=>i===1?b.d-a.d:i===2?a.d-b.d:i===3?b.v-a.v:b.score-a.score).slice(0,8);table()}
const cols={precio:'Precio',d:'Día',week:'5 R',rsi:'RSI 14',ema:'Dist. EMA200',v:'Vol. rel.',score:'Señal y score'}
function star(t){saved.stars=saved.stars.includes(t)?saved.stars.filter(s=>s!==t):saved.stars.concat(t);save();if(deskPages.includes(page)&&$('#deskRows'))drawDesk();else if(page===8)watch();else if(page===1)filter();else if($('#table'))table();$('#app>.bar a').textContent='☆ '+saved.stars.length+' favoritos · '+rows.filter(active).length+' alertas activadas'}
function sortBy(k){dir=k===order?-dir:-1;order=k;filter()}
function explore(){
 $('#view').innerHTML='<article><div class=bar><input placeholder="Filtrar ticker o nombre" id=filter oninput="filter()">'+opt('mode',['Todas','Sobre EMA200','Volumen ≥ 1,5×','RSI < 35','Caída ≥ 30% y ROE positivo','Favoritos',...signalLabels],mode,'filter()')+opt('industry',['Todas las industrias',...new Set(rows.map(x=>x.industria).sort())],industry,'filter()')+opt('currency',['Todas las monedas','USD','ARS','BRL'],'','filter()')+btn('Exportar CSV','csv()','primary')+'</div><div class=bar><label>Cruzar con el original'+opt('alignment',['Todos los activos','Super en compra','Compra diaria','Pro y Super sin venta','Triple coincidencia','Conflicto','Venta en algún plazo','Cerca en algún plazo','Cruce o divergencia'],'','filter()')+'</label><a href="#Consenso">Comparar señales →</a><label>Guidance de ingresos'+opt('gfilter',guidance.filters,'','filter()')+'</label><a href="#Guidance &amp; Earnings">Ver balances →</a></div>'+advanced()+'<div class=bar><span id=count></span><a href="#Configurar score">Ajustar score →</a></div><div id=table></div></article>';$('#alignment').disabled=!deskState.byTicker.size;filter();ensureDesk()
}
function filter(){
 const a=limits()
 $('#rules').textContent=a.some(v=>v!=='')?' · '+a.filter(v=>v!=='').length+' condiciones':''
 if(!Object.hasOwn(columns(),order)){order='score';dir=-1}
 mode=val('mode');industry=val('industry');visible=rows.filter(x=>guidance.match(x)&&deskFilter(x)&&matches(x,a)&&(!$('#industry').selectedIndex||industry===x.industria)&&(!$('#currency').selectedIndex||x.moneda===val('currency'))&&(x.t+' '+x.nombre).toLowerCase().includes(val('filter').toLowerCase())&&($('#mode').selectedIndex>=6?classify(x).state===$('#mode').selectedIndex-6:[true,above(x),x.v>=1.5,ok(x.rsi)&&x.rsi<35,x.high_52w>0&&x.precio>0&&x.precio<=.7*x.high_52w&&x.roe>0,saved.stars.includes(x.t)][ $('#mode').selectedIndex])).sort((a,b)=>!ok(a[order])?1:!ok(b[order])?-1:dir*(a[order]-b[order]));$('#count').textContent=visible.length+' de '+rows.length+' activos';table()}
function csv(){let a=document.createElement('a');a.download='stock-lens.csv';a.href=URL.createObjectURL(new Blob([['Ticker;Moneda;Señal;Motivos;'+Object.values(columns()).join(';'),...visible.map(x=>[x.t,x.moneda,signalLabels[classify(x).state],reason(classify(x)),...Object.keys(columns()).map(k=>x[k])].join(';'))].join('\n')]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

function heat(k,min=1,max=500){
 let groups=Object.groupBy(rows,x=>x.industria)
 return '<div class=map>'+Object.entries(groups).map(([s,g])=>{
 let a=g.map(x=>x[k]).filter(ok),w=g.filter(x=>ok(x[k])&&x.market_cap_usd>0)
 return {s,a,m:avg(a),weighted:w.length?sum(w.map(x=>x[k]*x.market_cap_usd))/sum(w.map(x=>x.market_cap_usd)):null}
 }).filter(x=>x.a.length>=min).sort((a,b)=>b.m-a.m).slice(0,max).map(({s,a,m,weighted})=>'<button data-name="'+esc(s)+'" onclick="industry=this.dataset.name;mode=\'Todas\';go(1)" style="background:rgba('+(m>=(k==='rsi'?50:0)?'24,157,119':'199,64,85')+','+Math.min(.65,.14+Math.abs(m-(k==='rsi'?50:0))*.046)+')">'+esc(s)+'<small>'+a.length+' activos '+(a.length<3?'· muestra chica':'')+'</small><b>'+num(m)+(k==='rsi'?'':'%')+'</b>'+(page===2?'<small>Mediana '+num(median(a))+'<br>Pond. por cap. '+num(weighted)+(k!=='rsi'?'<br>En alza '+num(100*a.filter(v=>v>0).length/a.length,0)+'%':'')+'</small>':'')+'</button>').join('')+'</div>'
}
function sectors(){$('#view').innerHTML='<div class=bar>'+opt('metric',['Día','5 ruedas','21 ruedas','RSI','Distancia EMA200'],'','paint()')+'<label><span><input id=small type=checkbox onchange="paint()"> Incluir grupos de 1 o 2 activos</span></label></div><p>Promedio simple. La ponderación usa solo capitalizaciones disponibles en USD. Seleccioná una industria para ver sus activos.</p><div id=heat></div>';paint()}
function paint(){$('#heat').innerHTML=heat(['d','week','month','rsi','ema'][$('#metric').selectedIndex],$('#small').checked?1:3)}
let current
function detail(t){
 current=t;let x=find(t),a=saved.alerts[t]
 dlg.innerHTML='<div class=bar><h1>'+t+' · '+esc(x.nombre)+'</h1>'+btn('Cerrar ×','dlg.close()')+'</div><p>'+esc(x.industria)+' · '+esc(x.pais)+'</p>'+guide(13)+'<div class=bar><span class=big>'+esc(x.moneda)+' '+num(x.precio)+' '+pct(x.d)+'</span>'+btn(saved.stars.includes(t)?'★ Quitar de favoritos':'☆ Seguir','star(current);detail(current)')+'</div>'+guidance.mini(x)+'<div id=extraReport>'+voteReport(t)+'</div>'+explain(x)+chart(x.prices)+'<small>Últimas '+x.prices.length+' ruedas · Mín. '+num(Math.min(...x.prices))+' · Máx. '+num(Math.max(...x.prices))+'</small>'+cards(tile('RSI 14',num(x.rsi)),tile('Dist. EMA200',pct(x.ema)),tile('Fuerza relativa',num(x.rs)),tile('Volumen relativo',num(x.v)+'×'))+
 '<div class=grid><article><h2>Score · '+num(x.score,0)+' / 100</h2><p>Cobertura de pesos '+num(x.coverage*100,0)+'%</p>'+factors.map((l,i)=>l+' · '+num(x.parts[i],1)+meter(x.parts[i])).join('')+'</article><article><h2>Fundamentales</h2><br>'+Object.entries({'PER':x.per_trailing,'PER futuro':x.per_forward,'PEG':x.peg,'ROE %':x.roe,'Margen %':x.profit_margin,'Beta':x.beta,'Máximo 52 sem.':x.high_52w,'Mínimo 52 sem.':x.low_52w}).map(([l,v])=>'<div class=bar>'+l+'<b>'+num(v)+'</b></div>').join('')+'Balance previsto · '+esc(x.proximo_earnings?.fecha||'—')+'</article></div><details><summary>Estacionalidad mensual</summary>'+(x.estacionalidad||[]).map(e=>'<div class=bar>Mes '+e.mes+' · '+e.n+' años '+pct(e.retorno_prom)+'</div>').join('')+'</details><br><div class=row>'+opt('side',['Precio ≥','Precio ≤'],a&&!a.up?'Precio ≤':'Precio ≥')+field('Alerta en '+esc(x.moneda),'target',a?.p)+'<label>Nota personal<input id=note value="'+esc(saved.notes[t])+'"></label>'+btn('Guardar','record()','primary')+'</div><p>Alertas locales al actualizar el panel. Dejá el umbral vacío para eliminarlo.</p>'
 dlg.querySelector('.grid').insertAdjacentHTML('afterend',technicalSummary(x))
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0;ensureDesk()
}
function record(){if($('#target').validity.badInput||val('target')&&n('target')<=0)return alert('Ingresá un precio positivo');saved.notes[current]=val('note');if(n('target'))saved.alerts[current]={p:n('target'),up:!$('#side').selectedIndex};else delete saved.alerts[current];save();dlg.close()
 if(page===8)watch()
 $('#app>.bar a').textContent='☆ '+saved.stars.length+' favoritos · '+rows.filter(active).length+' alertas activadas'}
function watch(){
 visible=rows.filter(x=>saved.stars.includes(x.t)||saved.alerts[x.t]||saved.notes[x.t])
 $('#view').innerHTML='<article><p>Usá la estrella o abrí una ficha para guardar una alerta o nota en este navegador.</p><div id=table></div><br>'+visible.map(x=>{let a=saved.alerts[x.t];return '<div class=bar>'+x.t+' · '+esc(saved.notes[x.t])+(a?'<span class="'+(active(x)?'gold':'muted')+'">'+(active(x)?'Activada':'Pendiente')+(a.up?' ≥ ':' ≤ ')+num(a.p)+'</span>':'')+'</div>'}).join('')+'<a href="#Explorador">Explorar activos →</a></article>'+backups();table()
}
function cedears(){
 const local=rows.filter(x=>x.cedear_precio>0)
 $('#view').innerHTML='<article><h2>Simulador de escenarios</h2><p>Precio teórico en pesos = subyacente en USD × CCL ÷ cantidad de CEDEARs por acción. Verificá el ratio antes de usarlo.</p><div class=row>'+opt('base',rows.filter(x=>x.moneda==='USD').map(x=>x.t).sort(),'MSTR','fillLocal()')+field('Precio objetivo USD','usd',0)+field('CCL objetivo','ccl',meta.ccl_data912)+field('Ratio','ratio','')+field('Cantidad','qty',100)+field('PPC en ARS','ppc','')+'</div><br>'+btn('Calcular escenarios','simulate()','primary')+'<div id=scenarios></div></article><br><article><h2>'+local.length+' precios locales disponibles</h2><p>La cobertura depende de la fuente. Elegí un ticker para cargar sus datos.</p><div class=scroll><table><tr><th>CEDEAR</th><th>ARS</th><th>Ratio</th><th>Volumen</th><th>CCL implícito</th></tr>'+local.map(x=>'<tr><td>'+btn(x.t,"document.getElementById('base').value=this.textContent;fillLocal()")+'</td><td>'+num(x.cedear_precio)+'</td><td>'+num(x.cedear_ratio)+'</td><td>'+num(x.cedear_volumen,0)+'</td><td>'+num(x.cedear_ccl_implicito)+'</td></tr>').join('')+'</table></div></article>';fillLocal()
 for(const id of ['usd','ccl','ratio','qty','ppc'])$('#'+id).oninput=()=>$('#scenarios').replaceChildren()
}
function fillLocal(){let x=find(val('base'));$('#usd').value=x.precio;$('#ratio').value=x.cedear_ratio||'';$('#ppc').value='';$('#scenarios').innerHTML=x.cedear_ratio?'':'<p>Ingresá el ratio manualmente. No hay dato local confirmado.</p>'}
function simulate(){
 let [p,c,r,q,b]=['usd','ccl','ratio','qty','ppc'].map(n),v=p*c/r
 $('#scenarios').innerHTML=Math.min(p,c,r,q)<=0||b<0?'<p>Completá los valores positivos.</p>':cards(tile('Precio ARS',num(v)),tile('Posición ARS',num(v*q)),tile('Resultado ARS',b?num((v-b)*q):'—',b?pct(change(v,b)):''))+'<p>Valor de la posición en ARS, sin costos ni impuestos</p><div class=scroll><table><tr><th>USD / CCL</th>'+[.9,1,1.1].map(k=>'<th>'+num(c*k)+'</th>').join('')+'</tr>'+[.8,.9,1,1.1,1.2].map(k=>'<tr><td>'+num(p*k)+'</td>'+[.9,1,1.1].map(j=>'<td>'+num(v*q*k*j)+'</td>').join('')+'</tr>').join('')+'</table></div>'
}
function compare(){
 $('#view').innerHTML='<article><div class=bar><div class=row>'+opt('a',tickers,'MSTR','pair()')+' vs. '+opt('b',tickers,'IBIT','pair()')+'</div>'+opt('window',[30,60,90,179],90,'pair()')+'</div><div id=pair></div><p>Series en base 100. Se emparejan las últimas observaciones por posición porque faltan fechas individuales. Usá el mismo calendario bursátil. IBIT es un ETF y puede diferir de BTC. La correlación exploratoria no demuestra causalidad.</p></article>';pair()
}
function pair(){
 let a=find(val('a')),b=find(val('b')),k=Math.min(n('window')+1,a.prices.length,b.prices.length)
 if(k<12||a.moneda!==b.moneda||!a.vol_fecha||a.vol_fecha!==b.vol_fecha)return $('#pair').innerHTML='<p>Elegí activos de igual moneda, fecha de volumen e historial suficiente.</p>'
 let [x,y]=[a,b].map(r=>r.prices.slice(-k).map(p=>p*100/r.prices.at(-k))),u=returns(x),v=returns(y),s=stats(u,v),rat=x.map((p,i)=>p/y[i]),sd=Math.sqrt(avg(rat.map(z=>(z-avg(rat))**2)))
 $('#pair').innerHTML='<div class=bar><b class=gold>'+a.t+' '+num(x.at(-1))+'</b><b style="color:#82adff">'+b.t+' '+num(y.at(-1))+'</b></div>'+chart(x,y)+cards(tile('Correlación',num(s.corr)),tile('Beta de '+a.t,num(s.beta)),tile('Z del ratio',num((rat.at(-1)-avg(rat))/sd)),tile('Rendimientos',k-1))+rolling(u,v)+'<h2>Correlación con desfase</h2><p>Valores positivos en la columna de ruedas desplazan '+b.t+' hacia el futuro respecto de '+a.t+'.</p>'+Array.from({length:11},(_,i)=>i-5).map(d=>{let r=stats(u.slice(Math.max(0,-d),u.length-Math.max(0,d)),v.slice(Math.max(0,d),v.length+Math.min(0,d))).corr;return '<div class=row><span style="width:80px">'+d+(Math.abs(d)===1?' rueda':' ruedas')+'</span><div style="flex:1">'+meter(Math.abs(r)*100,r<0?'var(--r)':'var(--g)')+'</div>'+num(r,3)+'</div>'}).join('')
}
function backtest(){
 $('#view').innerHTML='<article><h2>Prueba histórica · retroceso por RSI</h2><p>Señal al cierre con RSI simple de 14 rendimientos. Entrada al cierre siguiente, salida tras el plazo elegido, sin operaciones simultáneas.</p><div class=row>'+opt('asset',tickers,'SPY')+field('RSI máximo','limit',45)+field('Ruedas en posición','hold',10,1)+field('Costo por lado (%)','cost',.1)+opt('segment',['Toda la serie','Último tercio'],'')+'<label><span><input type=checkbox id=trend> Sobre SMA50</span></label>'+btn('Ejecutar prueba','run()','primary')+'</div><div id=run></div><p>Hasta 180 cierres publicados, sin fechas individuales. El gráfico omite días en efectivo. Dividendos y ajustes dependen de la fuente. Prueba exploratoria, sensible a muestras pequeñas y selección del universo actual.</p></article>';run()
}
function run(){
 let p=find(val('asset')).prices,h=n('hold'),c=n('cost'),l=n('limit'),start=$('#segment').selectedIndex?Math.floor(p.length*2/3):15,out=$('#run')
 if(!val('cost')||!Number.isInteger(h)||h<1||c<0||c>=100||l<0||l>100||!val('limit'))return out.innerHTML='<p>Revisá los parámetros.</p>'
 let {equity,trades,dd}=test(p,l,h,c,$('#trend').checked,start),r=trades.map(t=>t.ret),g=r.filter(x=>x>0),loss=-sum(r.filter(x=>x<0))
 out.innerHTML=r.length?(r.length<10?'<div class=notice>Muestra chica · menos de 10 operaciones completas.</div>':'')+cards(tile('Retorno neto',pct(equity.at(-1)-100)),tile('Aciertos',num(100*g.length/r.length,1)+'%',r.length+' operaciones'),tile('Drawdown',pct(dd)),tile('Profit factor',num(sum(g)/loss)))+chart(equity)+outcomes(p,trades,c)+'<p>Capital inicial 100 · Media '+pct(avg(r))+' · Mediana '+pct(median(r))+'</p>':'<p>Sin operaciones completas con esos parámetros.</p>'
}
function economy(){
 let m=macro,i=m.indicadores_usa
 $('#view').innerHTML=cards(tile('Régimen',num(m.regimen.score,1)+'/100'),tile('VIX',num(m.vix.valor)),tile('Tasa Fed',num(i.fed_funds)+'%'),tile('IPC interanual',num(i.cpi_yoy)+'%'),tile('Desempleo',num(i.desempleo)+'%'))+'<article><h2>Contexto de mercado</h2><p>Indicadores de EE. UU. · IPC del '+esc(i.cpi_actualizado)+'</p>'+Object.entries({'Sentimiento de acciones':m.fear_greed_acciones.valor,'Sentimiento cripto':m.fear_greed_cripto.valor,'Porcentaje sobre SMA200 en USD':m.regimen.capas.amplitud.detalle.pct_sobre_sma200}).map(([l,v])=>l+' · '+num(v,1)+' / 100'+meter(v)).join('')+'Curva a 10 años menos 3 meses · '+num(m.yield_curve.spread)+' pp</article><br><article><h2>Próximos balances · fechas orientativas</h2><br>'+rows.filter(x=>x.proximo_earnings?.fecha>=meta.ultima_actualizacion.slice(0,10)).sort((a,b)=>a.proximo_earnings.fecha.localeCompare(b.proximo_earnings.fecha)).slice(0,20).map(x=>'<div class=bar>'+btn(x.t,'detail(this.textContent)')+esc(x.proximo_earnings.fecha)+'</div>').join('')+'</article>'
}
function portfolio(){
 let a=rows.filter(x=>saved.positions[x.t])
 $('#view').innerHTML='<article><h2>Posiciones por moneda</h2><p>Ingresá la cantidad total y el precio promedio en la moneda del activo. Guardar reemplaza la posición de ese ticker. Datos locales en este navegador.</p><div class=row>'+opt('symbol',tickers,'MSTR','loadPosition()')+field('Cantidad','amount','')+field('Precio promedio','average','')+btn('Guardar posición','position()','primary')+'</div><p id=unit></p></article>'+Object.entries(Object.groupBy(a,x=>x.moneda)).map(([u,g])=>{let cost=sum(g.map(x=>saved.positions[x.t].cost*saved.positions[x.t].amount)),total=sum(g.map(x=>x.precio*saved.positions[x.t].amount));return cards(tile('Valor '+u,num(total)),tile('Invertido '+u,num(cost)),tile('Resultado',pct(change(total,cost))))+'<article>'+g.map(x=>'<div class=bar>'+btn(x.t,"document.getElementById('symbol').value=this.textContent;loadPosition()")+saved.positions[x.t].amount+' × '+num(x.precio)+pct(change(x.precio,saved.positions[x.t].cost))+btn('Quitar',"removePosition(this.parentElement.firstChild.textContent)")+'</div>').join('')+'</article>'}).join('');loadPosition();$('#view').insertAdjacentHTML('beforeend',exposure()+backups())
}
function loadPosition(){let x=find(val('symbol')),p=saved.positions[x.t];$('#unit').textContent=esc(x.moneda)+' · Último precio '+num(x.precio);$('#amount').value=p?.amount||'';$('#average').value=p?.cost||''}
function position(){if(n('amount')<=0||n('average')<=0)return alert('Completá ambos valores positivos');saved.positions[val('symbol')]={amount:n('amount'),cost:n('average')};save();portfolio()}
function removePosition(t){if(confirm('¿Quitar '+t+' de esta cartera?')){delete saved.positions[t];save();portfolio()}}
function settings(){
 $('#view').innerHTML='<article><h2>Reglas de entrada · '+profileName()+'</h2><p>'+signalRule+'</p><p>Los umbrales son criterios de diseño de esta versión. No fueron optimizados mediante el backtest de RSI. Los pesos ajustan el score, pero se mantienen los requisitos de entrada.</p><h2>Pesos del modelo</h2><p>Los pesos se normalizan automáticamente. Si falta más del 40% del peso o hay datos marcados como atrasados, el activo queda sin score.</p><div class=row>'+Object.keys(profiles).map(s=>btn(s,'preset(this.textContent)')).join('')+'</div><br>'+factors.map((l,i)=>'<div class=bar><label for=w'+i+'>'+l+'</label><input type=range min=0 max=100 id=w'+i+' value="'+saved.weights[i]+'" oninput="this.nextSibling.value=this.value"><output>'+saved.weights[i]+'</output></div>').join('')+btn('Guardar y ver ranking','weights()','primary')+'<br><br><details><summary>Cómo se calcula</summary><p>Cada factor se limita a 0–100. Tendencia = 50 + 2 × distancia porcentual a EMA200. Momentum = 100 − 2 × distancia absoluta del RSI a 60. Fuerza relativa = RS de Stock Lens. ROE = 50 + 2 × ROE porcentual. Valuación = 110 − 2 × PER positivo. Volumen = 50 + 25 × signo de la variación × volumen relativo. Régimen = índice general del mercado. Modelo heurístico sin calibración predictiva.</p></details></article>'
}
function preset(s){profiles[s].forEach((v,i)=>{let e=$('#w'+i);e.value=v;e.nextSibling.value=v})}
function weights(){let w=factors.map((_,i)=>n('w'+i));if(!sum(w))return alert('Elegí al menos un peso positivo');saved.weights=w;save();init();mode='Todas';industry='';order='score';dir=-1;go(1)}
function quality(){
 $('#view').innerHTML=cards(tile('Activos',rows.length),tile('Sin datos',meta.tickers_invalidos.length),tile('Sin EMA200',rows.filter(x=>!ok(x.ema)).length),tile('Sobre EMA200',rows.filter(above).length))+'<article><h2>Símbolos pendientes de revisión</h2><p>La fuente no distingue entre cambio de ticker, baja y falla temporal. Se excluyen de los rankings.</p>'+meta.tickers_invalidos.map(t=>'<span class=badge>'+esc(t)+'</span> ').join('')+'<br><br><h2>Última publicación</h2><p>'+esc(meta.ultima_actualizacion)+' · '+meta.n_frescos+' registros frescos según el proveedor. El botón de actualización consulta la publicación de Stock Lens. Si no hay conexión, se conserva la última carga válida.</p><a href="https://facubelini.github.io/stock-lens/" target=_blank rel=noopener>Fuente original ↗</a></article>'
}
const search=$('#q')
search.oninput=()=>{let s=search.value.trim().toUpperCase();$('#results').innerHTML=s?rows.filter(x=>(x.t+' '+x.nombre).toUpperCase().includes(s)).sort((a,b)=>Number(b.t===s)-Number(a.t===s)).slice(0,7).map(x=>btn(x.t+' · '+esc(x.nombre),"detail(this.textContent.split(' ')[0]);clearSearch()")).join('')||'Sin coincidencias':''}
function clearSearch(){search.value='';$('#results').innerHTML=''}
document.onclick=e=>{if(!e.target.closest('#search'))clearSearch();if(!e.target.closest('aside,#menu'))$('aside').classList.remove('open')}
document.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dlg.close();search.focus()}if(e.key==='Escape'){clearSearch();$('aside').classList.remove('open')};if(e.key==='Enter'&&document.activeElement===search)$('#results button')?.click()}
readPrefs();$('#refresh').onclick=()=>update(false);update(true);render()
setInterval(()=>{if(document.visibilityState==='visible')update(true)},900000)


