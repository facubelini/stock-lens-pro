// The score ranks stocks. The same entry rules are applied to every profile.
const signalLabels=['Compra','En vigilancia','Sin compra','Sin evaluar']
const signalColors=['bull','wait','bear','unknown']
const signalRule='Compra exige un score redondeado de 70 o más, precio sobre EMA200, fuerza relativa (RS) de al menos 60 y RSI entre 45 y 70 inclusive. Se requiere un 80 % de cobertura y datos vigentes. Con 55 puntos o más y alguna condición pendiente, queda en vigilancia. Por debajo de 55 queda sin compra.'
function modelScore(parts,weights,stale){
 const used=weights.map((w,i)=>ok(parts[i])?w:0)
 const total=sum(used),coverage=total/(sum(weights)||1)
 const normalized=used.map(w=>total?w/total:0)
 const points=normalized.map((w,i)=>w?parts[i]*w:0)
 const score=coverage>=.6&&!stale?Math.round(sum(used.map((w,i)=>w?parts[i]*w:0))/total):null
 return {score,coverage,normalized,points}
}
function evaluateSignal(x,score,coverage,expired){
 const checks=[
  [score>=70,'Score',score,'≥ 70'],
  [above(x),'Precio vs. EMA200',x.ema,'> 0 %'],
  [x.rs>=60,'Fuerza RS',x.rs,'≥ 60'],
  [x.rsi>=45&&x.rsi<=70,'RSI 14',x.rsi,'45 a 70']
 ]
 const issues=[]
 if(expired)issues.push('Lote con más de 24 h o fecha inválida')
 if(x.invalidData)issues.push('El proveedor marcó datos atrasados')
 if(coverage<.8)issues.push('Cobertura inferior al 80 %')
 if(!ok(x.precio)||x.precio<=0)issues.push('Falta un precio válido')
 for(const [,name,v] of checks)if(!ok(v))issues.push('Sin dato de '+name)
 const failed=checks.filter(c=>!c[0])
 const state=issues.length?3:!failed.length?0:score>=55?1:2
 return {state,checks,issues,failed}
}
function expiredBatch(date,now=Date.now()){
 const age=now-Date.parse(date)
 return !ok(age)||age>86400000||age< -300000
}
function classify(x){return evaluateSignal(x,x.score,x.coverage,expiredBatch(meta.ultima_actualizacion))}
function profileName(){
 return Object.keys(profiles).find(k=>profiles[k].every((v,i)=>v===saved.weights[i]))||'Personalizado'
}
function reason(s){
 if(s.state===3)return s.issues.join(' · ')
 return (s.state===0?s.checks:s.failed).map(([,l,v,rule],i)=>{
  const suffix=l==='Precio vs. EMA200'?' %':''
  return l+' '+num(v,l==='Score'?0:2)+suffix+' ('+rule+')'
 }).join(' · ')
}
function badge(x){
 const s=classify(x)
 return '<button class="decision '+signalColors[s.state]+'" title="'+esc(reason(s))+'" aria-label="Explicar '+x.t+' · '+signalLabels[s.state]+'" onclick="detail(\''+x.t+'\')">'+signalLabels[s.state]+' · '+num(x.score,0)+'</button>'
}
function signalSummary(){
 const counts=[0,0,0,0]
 rows.forEach(x=>counts[classify(x).state]++)
 return '<div class="bar"><h2>Señales del modelo</h2><a href="#Configurar score">Perfil '+profileName()+' · Ajustar →</a></div><div class="signalSummary">'+counts.map((n,i)=>'<button class="'+signalColors[i]+'" onclick="openSignals('+i+')">'+signalLabels[i]+'<b>'+n+' →</b></button>').join('')+'</div><p>Seleccioná un grupo y abrí el resultado de un activo para ver los motivos. Señales orientativas sobre datos diferidos.</p>'
}
function openSignals(i){
 mode=signalLabels[i];industry='';order='score';dir=-1;go(1)
}
function explain(x){
 const s=classify(x),model=modelScore(x.parts,saved.weights,x.invalidData)
 const checks=s.checks.map(([pass,label,v,goal],i)=>{
 const available=ok(v),state=available?(pass?'bull':'bear'):'unknown'
 return '<div class="check '+state+'"><span>'+(available?(pass?'✓':'×'):'—')+' '+label+'</span><b>'+num(v,i===0?0:2)+(i===1&&available?' %':'')+'</b><small>Objetivo '+goal+'</small></div>'
 }).join('')
 const targets=[]
 if(ok(x.score)&&x.score<70)targets.push('Sumar '+(70-x.score)+' puntos al score para llegar a 70.')
 if(ok(x.ema)&&!above(x)){
 const level=x.ema> -100&&x.precio>0?x.precio/(1+x.ema/100):null
 targets.push('Superar la EMA200'+(level?' (hoy cerca de '+esc(x.moneda)+' '+num(level)+', estimación con la media fija)':'')+'.')
 }
 if(ok(x.rs)&&x.rs<60)targets.push('Elevar la fuerza relativa de '+num(x.rs,1)+' a 60 o más.')
 if(ok(x.rsi)&&(x.rsi<45||x.rsi>70))targets.push((x.rsi<45?'Recuperar 45':'Volver a 70 o menos')+' en el RSI y quedar dentro de 45–70.')
 const raw=[num(x.ema)+' % de distancia', 'RSI '+num(x.rsi,1)+' · óptimo del modelo 60','Percentil '+num(x.rs,1),num(x.roe)+' % sobre patrimonio','PER '+num(x.per_trailing),num(x.v)+'× · variación '+num(x.d)+' %',num(x.parts[6],1)+' / 100 del mercado']
 const effects=x.parts.map((v,i)=>({i,v,delta:(v-50)*model.normalized[i]}))
 const ranked=effects.filter(e=>model.normalized[e.i]>0).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))
 const drivers=sign=>{
 const list=ranked.filter(e=>sign*e.delta>=.05).slice(0,2)
 return list.length?list.map(({i,delta})=>'<li>'+factors[i]+' · '+raw[i]+' <b>'+(delta>0?'+':'')+num(delta,1)+' pts</b></li>').join(''):'<li>Sin efecto relevante.</li>'
 }
 const breakdown=effects.map(({v,i,delta})=>{
 const active=model.normalized[i]>0
 return '<tr><td>'+factors[i]+'<small>'+(!ok(v)?i===4?'PER ausente o no positivo':'Sin dato':raw[i])+'</small></td><td>'+num(v,1)+'</td><td>'+num(model.normalized[i]*100,1)+' %</td><td>'+(!saved.weights[i]?'Inactivo':active?num(model.points[i],2):'Excluido')+'</td><td class="'+(active&&delta>0?'up':active&&delta<0?'down':'')+'">'+(active?(delta>0?'+':'')+num(delta,2):'—')+'</td></tr>'
 }).join('')
 const alternatives=Object.entries(profiles).map(([name,weights])=>{
 const m=modelScore(x.parts,weights,x.invalidData),v=evaluateSignal(x,m.score,m.coverage,expiredBatch(meta.ultima_actualizacion))
 return '<tr><td>'+name+'</td><td>'+num(m.score,0)+'</td><td>'+num(m.coverage*100,0)+' %</td><td class="'+signalColors[v.state]+'">'+signalLabels[v.state]+'</td></tr>'
 }).join('')
 const headline=['Cumple las cuatro condiciones de compra.','Todavía no da compra. Hay condiciones pendientes.','El puntaje queda por debajo del mínimo de vigilancia.','Faltan datos válidos para decidir.'][s.state]
 const risks=[]
 if(x.parts[6]<40&&ok(x.parts[6]))risks.push('Régimen de mercado débil ('+num(x.parts[6],1)+'/100).')
 if(x.ema>25)risks.push('El precio supera la EMA200 en más del 25 %. El factor de tendencia ya alcanzó su máximo.')
 if(x.v<1&&ok(x.v))risks.push('Volumen inferior al promedio de 20 ruedas.')
 if(x.coverage<1)risks.push('Los pesos de los factores ausentes se redistribuyeron entre los disponibles.')
 if(!ok(x.parts[4])&&saved.weights[4])risks.push('No se pudo puntuar la valuación por PER.')
 return '<article class="report"><div class=bar><b class="verdict '+signalColors[s.state]+'">'+signalLabels[s.state]+' · '+num(x.score,0)+'/100</b><small>'+profileName()+' · Cobertura '+num(x.coverage*100,1)+' %</small></div><h2>'+headline+'</h2>'+
 (s.issues.length?'<p class=notice>'+s.issues.join(' · ')+'</p>':'')+
 '<div class=checks>'+checks+'</div>'+
 (s.state===3?'<p>Revisá Calidad de datos y la fecha del lote antes de interpretar el puntaje.</p>':targets.length?'<h3>Qué falta para dar compra</h3><ul>'+targets.map(t=>'<li>'+t+'</li>').join('')+'</ul>':'<p>La señal se pierde si deja de cumplirse cualquiera de los objetivos o si los datos pierden vigencia.</p>')+
 (ok(x.score)?'<div class=drivers><div><h3 class=up>A favor</h3><ul>'+drivers(1)+'</ul></div><div><h3 class=down>En contra</h3><ul>'+drivers(-1)+'</ul></div></div><p>Los efectos se miden desde una base neutral de 50 puntos. Se muestran los dos mayores por lado.</p>':'')+
 (risks.length?'<p class=notice><b>A vigilar</b> · '+risks.join(' ')+' Estas observaciones no agregan filtros.</p>':'')+
 '<details><summary>Cómo se forma el score · 7 factores</summary><div class=scroll><table><tr><th>Factor</th><th>Nota /100</th><th>Peso efectivo</th><th>Aporte</th><th>Vs. 50</th></tr>'+breakdown+'</table></div><p>El aporte es la nota multiplicada por el peso efectivo. '+(ok(x.score)?'La suma sin redondear es '+num(sum(model.points),2)+' y se redondea a '+x.score+'.':'No hay un total válido.')+' Cada efecto compara el aporte con el que tendría una nota de 50. Las reglas de entrada siguen activas aunque un factor pese cero.</p></details>'+
 '<details><summary>Comparar los cuatro perfiles</summary><div class=scroll><table><tr><th>Perfil</th><th>Score</th><th>Cobertura</th><th>Resultado</th></tr>'+alternatives+'</table></div><p>Cambian los pesos y se mantienen los requisitos técnicos. Podés cambiar el perfil en Configurar score.</p></details>'+
 '<small>Modelo heurístico sin validación predictiva. El score no expresa una probabilidad de ganancia. Lote del '+esc(meta.ultima_actualizacion.slice(0,16).replace('T',' '))+' AR.</small></article>'
}
