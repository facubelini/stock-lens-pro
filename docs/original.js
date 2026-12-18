// Adaptado de facubelini/stock-lens · src/lib/{screenerEstilos,score,figuras,candidatos,superScreener}.js
const Original=(()=>{
// Constantes compartidas entre la pestaña Screener y la vista de detalle de
// ticker, para que ambas pinten los veredictos exactamente igual.
const TIMEFRAMES = [
  { key: 'diario', label: 'Diario' },
  { key: 'semanal', label: 'Semanal' },
  { key: 'mensual', label: 'Mensual' },
]

const ESTILO_VERDICT = {
  COMPRA: { bg: 'rgba(34, 197, 94, 0.22)', color: '#7ee2a8', label: 'COMPRA' },
  CERCA: { bg: 'rgba(56, 189, 248, 0.18)', color: '#7dd3fc', label: 'CERCA' },
  EXTENDIDO: { bg: 'rgba(245, 165, 36, 0.18)', color: '#fbbf62', label: 'EXTENDIDO' },
  NEUTRAL: { bg: 'rgba(148, 163, 184, 0.12)', color: '#9aa7b5', label: 'NEUTRAL' },
  VENTA: { bg: 'rgba(239, 68, 68, 0.2)', color: '#ff9d9d', label: 'VENTA' },
}

function tieneSenal(dato) {
  const v = dato?.verdict
  return v === 'COMPRA' || v === 'CERCA'
}

// Prioridad para ordenar: favorece COMPRA/CERCA, penaliza VENTA. El diario
// pesa un poco menos que semanal/mensual (una senal de mas largo plazo es
// mas relevante para "esta para comprar" que un rebote de un dia).
const PESO_VERDICT = { COMPRA: 4, CERCA: 2.5, EXTENDIDO: 0.5, NEUTRAL: 0, VENTA: -3 }
const PESO_TF = { diario: 0.8, semanal: 1.1, mensual: 1.1 }

function prioridadScreener(fila) {
  return TIMEFRAMES.reduce((acc, { key }) => {
    const v = fila[key]?.verdict
    return acc + (v ? (PESO_VERDICT[v] ?? 0) * PESO_TF[key] : 0)
  }, 0)
}

// Mismo calculo que prioridadScreener, pero devolviendo cada termino
// (peso del veredicto × peso de la temporalidad) para mostrarlo en la UI.
function desgloseConviccion(fila) {
  const terminos = TIMEFRAMES.map(({ key, label }) => {
    const v = fila?.[key]?.verdict ?? null
    const pv = v ? (PESO_VERDICT[v] ?? 0) : 0
    return { key, label, verdict: v, pesoVerdict: pv, pesoTf: PESO_TF[key], aporte: pv * PESO_TF[key] }
  })
  return { terminos, total: terminos.reduce((a, t) => a + t.aporte, 0) }
}

// Hay señal alcista "de verdad" si al menos una temporalidad da COMPRA o
// CERCA (EXTENDIDO solo no alcanza: es alcista pero sin punto de entrada).
function tieneSenalAlcista(fila) {
  return TIMEFRAMES.some(({ key }) => tieneSenal(fila?.[key]))
}

function tieneSenalVenta(fila) {
  return TIMEFRAMES.some(({ key }) => fila?.[key]?.verdict === 'VENTA')
}

// Score compuesto 0-100 (ORIENTATIVO, no es recomendación de inversión).
// Combina tres dimensiones cuando hay datos:
//   - Tendencia (40%): precio respecto a sus medias largas (sobre la media = alcista).
//   - Momentum (30%): RSI; mejor en zona sana (~55), penaliza extremos.
//   - Valuación (30%): PER y PEG bajos suman.
// Si falta alguna dimensión, se reparte el peso entre las disponibles.
// Cada parte trae `calculo` (texto con los números reales) para mostrar en la
// UI la fórmula aplicada, no solo el resultado.

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x))
}

const f1 = (v) => (Math.round(v * 10) / 10).toLocaleString('es-AR')

const CORTES_SCORE = { favorable: 66, neutral: 40 }

function calcularScore(d) {
  const partes = []

  if (d.dist_sma200 != null || d.dist_ema50 != null) {
    const s200 = d.dist_sma200 ?? 0
    const e50 = d.dist_ema50 ?? 0
    const c200 = clamp(s200, -30, 30)
    const c50 = clamp(e50, -20, 20)
    const bruto = c200 + c50 // rango -50..50
    const v = clamp(((bruto + 50) / 100) * 100, 0, 100)
    partes.push({
      k: 'Tendencia',
      v,
      w: 0.4,
      calculo:
        `dist. SMA200 ${f1(s200)}% (tope ±30 → ${f1(c200)}) + dist. EMA50 ${f1(e50)}% (tope ±20 → ${f1(c50)})` +
        ` = ${f1(bruto)}; (${f1(bruto)} + 50) → ${f1(v)}/100` +
        (d.dist_sma200 == null || d.dist_ema50 == null ? ' (la media faltante cuenta como 0)' : ''),
    })
  }

  if (d.rsi != null) {
    // Centro saludable levemente alcista en ~55; penaliza alejarse.
    const v = clamp(100 - Math.abs(d.rsi - 55) * 2.2, 0, 100)
    partes.push({
      k: 'Momentum',
      v,
      w: 0.3,
      calculo: `100 − |RSI ${f1(d.rsi)} − 55| × 2,2 = ${f1(v)}`,
    })
  }

  const vals = []
  const textos = []
  if (d.per_trailing != null && d.per_trailing > 0) {
    const v = clamp(100 - (d.per_trailing - 10) * 3, 0, 100)
    vals.push(v)
    textos.push(`PER: 100 − (${f1(d.per_trailing)} − 10) × 3 = ${f1(v)}`)
  }
  if (d.peg != null && d.peg > 0) {
    const v = clamp(100 - (d.peg - 1) * 50, 0, 100)
    vals.push(v)
    textos.push(`PEG: 100 − (${f1(d.peg)} − 1) × 50 = ${f1(v)}`)
  }
  if (vals.length) {
    const v = vals.reduce((a, b) => a + b, 0) / vals.length
    partes.push({
      k: 'Valuación',
      v,
      w: 0.3,
      calculo: `${textos.join(' · ')}${vals.length > 1 ? ` → promedio ${f1(v)}` : ''} (PER/PEG ≤ 0 no cuentan)`,
    })
  }

  if (!partes.length) return null
  const wsum = partes.reduce((a, p) => a + p.w, 0)
  const score = Math.round(partes.reduce((a, p) => a + p.v * p.w, 0) / wsum)
  return {
    score,
    // peso efectivo = peso nominal re-normalizado entre las partes disponibles
    partes: partes.map((p) => ({ ...p, v: Math.round(p.v), wEfectivo: p.w / wsum })),
  }
}

function nivelScore(score) {
  if (score == null) return { txt: 'N/D', color: '#7d8b9c' }
  if (score >= CORTES_SCORE.favorable) return { txt: 'Favorable', color: '#22c55e' }
  if (score >= CORTES_SCORE.neutral) return { txt: 'Neutral', color: '#f5a524' }
  return { txt: 'Flojo', color: '#ef4444' }
}

// Datos compartidos de la pagina Figuras Chartistas (pages/FigurasChartistas.jsx).
// Los calculos viven en scripts/pipeline/figuras.py (fg_ciclo / figuras_ticker /
// construir_figuras); aca solo se formatean/etiquetan para la UI.

const TIPOS_FIGURAS = [
  { tipo: 'doble_techo', nombre: 'Doble Techo', emoji: '⛰️', bajista: true },
  { tipo: 'doble_piso', nombre: 'Doble Piso', emoji: '🏔️', bajista: false },
  { tipo: 'hch', nombre: 'Hombro-Cabeza-Hombro', emoji: '👤', bajista: true },
  { tipo: 'hch_invertido', nombre: 'HCH Invertido', emoji: '🙃', bajista: false },
]
const NOMBRE_TIPO = Object.fromEntries(TIPOS_FIGURAS.map((t) => [t.tipo, t.nombre]))
const BAJISTA_TIPO = Object.fromEntries(TIPOS_FIGURAS.map((t) => [t.tipo, t.bajista]))

// Estados del ciclo de vida (fg_ciclo), en orden de "madurez", con su color
// (misma paleta que ESTADOS_VCP de src/lib/senales.js).
const ESTADOS_FIGURAS = [
  { estado: 'Formándose', color: '#7d8b9c' },
  { estado: 'Recién rompió', color: '#4ade80' },
  { estado: 'Rompió y confirmó', color: '#16a34a' },
  { estado: 'Rompió sin confirmar', color: '#fbbf24' },
  { estado: 'Falló antes de romper', color: '#f97316' },
  { estado: 'Rompió y falló', color: '#ef4444' },
]
const COLOR_ESTADO_FIGURA = Object.fromEntries(ESTADOS_FIGURAS.map((e) => [e.estado, e.color]))

function plural(n, uno, varios) {
  return `${n} ${n === 1 ? uno : varios}`
}

// Ruedas desde un swing/ruptura: 0 = hoy.
function fmtHace(hace) {
  if (hace == null) return '—'
  return hace === 0 ? 'hoy' : plural(hace, 'rueda', 'ruedas')
}

const VCP_ESTADOS_GATILLO = new Set(['Armado', 'Recién rompió', 'Rompió y confirmó'])
// Super Screener Consolidado: junta el veredicto de cada screener del sitio en
// UN solo puntaje por ticker. No calcula indicadores nuevos: cada fuente ya
// publicada vota por separado y los votos se promedian con un peso.
//
// Cada fuente devuelve un voto entre -1 y +1 (o null si no tiene datos de ese
// ticker, y entonces NO cuenta ni a favor ni en contra):
//    +1  compra · +0.5 cerca/parcial · 0 neutral · -1 venta/en contra
//
// Puntaje (0-100) = 50 + 50 × (Σ peso × voto) / (Σ peso de las fuentes con dato)
// Coincidencias = cuántas fuentes dan compra (voto ≥ 0.5) sobre las que opinan.






const FUENTES = [
  { clave: 'screener', label: 'Screener técnico', peso: 1.5, ruta: '/screener' },
  { clave: 'warren', label: 'Warren Score', peso: 1.5, ruta: '/warren-score' },
  { clave: 'rotacion', label: 'Rotación (RRG)', peso: 1, ruta: '/rotacion' },
  { clave: 'senales', label: 'Señales (VCP/EMA200/RSI sem.)', peso: 1.25, ruta: '/senales' },
  { clave: 'scanner', label: 'Scanner de setups', peso: 1, ruta: '/scanner' },
  { clave: 'figuras', label: 'Figuras chartistas', peso: 0.75, ruta: '/figuras-chartistas' },
  { clave: 'score', label: 'Score del listado', peso: 1, ruta: '/' },
]

const CORTES_SUPER = { fuerte: 75, compra: 62, neutral: 42 }

// ajuste: puntos que se suman a los cortes de Compra / Compra fuerte (el de
// Neutral no se toca). Lo calcula ajusteMercado() según el régimen de mercado.
function etiquetaPuntaje(p, ajuste = 0) {
  if (p == null) return 'Sin datos'
  if (p >= CORTES_SUPER.fuerte + ajuste) return 'Compra fuerte'
  if (p >= CORTES_SUPER.compra + ajuste) return 'Compra'
  if (p >= CORTES_SUPER.neutral) return 'Neutral'
  return 'Evitar'
}

// Contexto de mercado: el Régimen de Mercado del pipeline (mercado_macro.json
// → regimen.score) endurece los cortes de compra cuando el mercado está débil.
// Un "Compra" en mercado bajista vale menos que en uno alcista.
//   ≥ 60% del máximo  favorable → sin ajuste
//   40-59%            mixto     → +4 puntos a los cortes de Compra
//   < 40%             defensivo → +8 puntos
function ajusteMercado(regimen) {
  const max = regimen?.max || 100
  const score = regimen?.score
  if (score == null) return { ajuste: 0, nivel: null, score: null, max }
  const pct = (score / max) * 100
  if (pct >= 60) return { ajuste: 0, nivel: 'favorable', score, max }
  if (pct >= 40) return { ajuste: 4, nivel: 'mixto', score, max }
  return { ajuste: 8, nivel: 'defensivo', score, max }
}

// Pesos efectivos: los del usuario (si movió alguno) sobre los de fábrica.
function pesosEfectivos(pesos) {
  return Object.fromEntries(FUENTES.map((f) => [f.clave, Number.isFinite(pesos?.[f.clave]) ? pesos[f.clave] : f.peso]))
}

function porTicker(arr) {
  const m = new Map()
  for (const r of arr ?? []) if (r?.ticker && !m.has(r.ticker)) m.set(r.ticker, r)
  return m
}

// --- Un voto por fuente. Devuelven { voto, detalle } o null ---------------

function votoScreener(fila) {
  if (!fila) return null
  const pr = prioridadScreener(fila)
  // Máximo teórico: 3 temporalidades en COMPRA; mínimo: 3 en VENTA.
  const max = PESO_VERDICT.COMPRA * TIMEFRAMES.reduce((a, t) => a + PESO_TF[t.key], 0)
  const min = PESO_VERDICT.VENTA * TIMEFRAMES.reduce((a, t) => a + PESO_TF[t.key], 0)
  const voto = pr >= 0 ? Math.min(1, pr / (max * 0.6)) : Math.max(-1, pr / Math.abs(min * 0.6))
  const resumen = TIMEFRAMES.map(({ key, label }) => `${label[0]}:${fila[key]?.verdict ?? '—'}`).join(' ')
  return { voto, detalle: resumen, ok: TIMEFRAMES.some(({ key }) => tieneSenal(fila[key])) }
}

function votoWarren(w) {
  if (!w || !w.datos_suficientes || w.total_score == null) return null
  const s = w.total_score
  let voto = s >= 70 ? 1 : s >= 55 ? 0.5 : s >= 40 ? 0 : -1
  const gateFalla = (w.caps ?? []).some((c) => c === 'gate_ema200' || c === 'sin_52w')
  if (gateFalla) voto = Math.min(voto, -0.5)
  return { voto, detalle: `${Math.round(s * 10) / 10}/100${w.stage?.label ? ` · ${w.stage.label}` : ''}${gateFalla ? ' · bajo EMA200' : ''}` }
}

const CUAD = { liderando: 1, recuperando: 0.25, debilitando: -0.5, rezagando: -1 }
function votoRotacion(r, recienALideres, aceleracion) {
  if (!r) return null
  let voto = CUAD[r.cuadrante] ?? 0
  const extra = recienALideres?.has(r.ticker) || aceleracion?.has(r.ticker)
  if (extra) voto = Math.min(1, voto + 0.5)
  return { voto, detalle: `${r.cuadrante ?? '—'}${r.rs_score != null ? ` · RS ${Math.round(r.rs_score)}` : ''}${extra ? ' · acelerando' : ''}` }
}

function votoSenales(ticker, ctx) {
  const gat = []
  const vcp = ctx.vcpPorTicker.get(ticker)
  if (vcp && VCP_ESTADOS_GATILLO.has(vcp.estado)) gat.push('VCP')
  const e = ctx.senales.ema200 ?? {}
  const hay = (lista, max) => (lista ?? []).some((r) => r.ticker === ticker && r.hace <= max)
  if (hay(e.diario?.rebote, 10) || hay(e.diario?.cruce, 10)) gat.push('EMA200 d')
  if (hay(e.semanal?.rebote, 4) || hay(e.semanal?.cruce, 4)) gat.push('EMA200 s')
  if ((ctx.senales.rsi_semanal?.alcista ?? []).some((r) => r.ticker === ticker)) gat.push('RSI sem.')
  // Sin gatillo hoy esta fuente NO opina (antes votaba 0 y diluía el puntaje):
  // que un ticker no tenga una señal puntual no es un voto en contra.
  if (!gat.length) return null
  return { voto: Math.min(1, 0.5 + 0.25 * (gat.length - 1) + (gat.length === 1 ? 0 : 0.25)), detalle: gat.join(' + ') }
}

function votoScanner(fila) {
  if (!fila) return null
  const g = fila.status_global
  const mapa = { BUY_BOTH: 1, BUY_CORTO: 0.75, BUY_LARGO: 0.75, NEAR_BOTH: 0.5, NEAR_CORTO: 0.25, NEAR_LARGO: 0.25, OK: 0 }
  if (!(g in mapa)) return null
  return { voto: mapa[g], detalle: g.replace('_', ' ') }
}

function votoFiguras(lista) {
  if (!lista?.length) return null
  let mejor = null
  for (const f of lista) {
    const bajista = BAJISTA_TIPO[f.tipo]
    let v = 0
    if (f.estado === 'Recién rompió' || f.estado === 'Rompió y confirmó') v = 1
    else if (f.estado === 'Formándose') v = 0.25
    else if (f.estado === 'Rompió sin confirmar') v = 0.4
    else v = 0 // falló: sin información útil
    if (bajista) v = -v
    if (!mejor || Math.abs(v) > Math.abs(mejor.v)) mejor = { v, f }
  }
  if (!mejor) return null
  return { voto: mejor.v, detalle: `${NOMBRE_TIPO[mejor.f.tipo] ?? mejor.f.tipo} · ${mejor.f.estado}` }
}

function votoScoreListado(fila) {
  if (!fila) return null
  const r = calcularScore(fila)
  if (r?.score == null) return null
  const s = r.score
  const voto = s >= CORTES_SCORE.favorable ? 1 : s >= 55 ? 0.5 : s >= CORTES_SCORE.neutral ? 0 : -1
  return { voto, detalle: `${Math.round(s)}/100` }
}

/**
 * Arma una fila por ticker con el voto de cada fuente y el puntaje final.
 * Recibe los datos ya parseados de cada JSON (los que falten se ignoran).
 */
function armarSuperScreener({
  listadoRows = [],
  screenerRows = [],
  warrenRows = [],
  rotacion = {},
  senales = {},
  scannerRows = [],
  figuras = [],
  pesos = null, // { clave: peso } — pisa los pesos de fábrica de FUENTES
  ajuste = 0, // ver ajusteMercado()
} = {}) {
  const peso = pesosEfectivos(pesos)
  const screenerPorTicker = porTicker(screenerRows)
  const warrenPorTicker = porTicker(warrenRows)
  const rotPorTicker = porTicker(rotacion.acciones)
  const recien = new Set((rotacion.recien_a_lideres ?? []).map((x) => (typeof x === 'string' ? x : x?.ticker)))
  const acel = new Set((rotacion.aceleracion_inusual ?? []).map((x) => (typeof x === 'string' ? x : x?.ticker)))
  const scannerPorTicker = porTicker(scannerRows)
  const ctxSen = { vcpPorTicker: porTicker(senales.vcp), senales: { ema200: {}, rsi_semanal: {}, ...senales } }
  const figPorTicker = new Map()
  for (const f of figuras ?? []) {
    if (!figPorTicker.has(f.ticker)) figPorTicker.set(f.ticker, [])
    figPorTicker.get(f.ticker).push(f)
  }

  const universo = new Map()
  for (const r of listadoRows) universo.set(r.ticker, r)
  for (const r of screenerRows) if (!universo.has(r.ticker)) universo.set(r.ticker, r)

  const filas = []
  for (const [ticker, base] of universo) {
    const votos = {
      screener: votoScreener(screenerPorTicker.get(ticker)),
      warren: votoWarren(warrenPorTicker.get(ticker)),
      rotacion: votoRotacion(rotPorTicker.get(ticker), recien, acel),
      senales: screenerPorTicker.has(ticker) || warrenPorTicker.has(ticker) ? votoSenales(ticker, ctxSen) : null,
      scanner: votoScanner(scannerPorTicker.get(ticker)),
      figuras: votoFiguras(figPorTicker.get(ticker)),
      score: votoScoreListado(base),
    }
    let suma = 0
    let sumaPesos = 0
    let aFavor = 0
    let opinan = 0
    let enContra = 0
    for (const f of FUENTES) {
      const v = votos[f.clave]
      if (!v) continue
      suma += peso[f.clave] * v.voto
      sumaPesos += peso[f.clave]
      opinan++
      if (v.voto >= 0.5) aFavor++
      if (v.voto <= -0.5) enContra++
    }
    const puntaje = sumaPesos > 0 ? Math.round((50 + (50 * suma) / sumaPesos) * 10) / 10 : null
    filas.push({
      ticker,
      nombre: base.nombre ?? screenerPorTicker.get(ticker)?.nombre,
      industria: base.industria ?? screenerPorTicker.get(ticker)?.industria,
      pais: base.pais,
      votos,
      puntaje,
      aFavor,
      enContra,
      opinan,
      etiqueta: etiquetaPuntaje(opinan >= 3 ? puntaje : null, ajuste),
    })
  }
  filas.sort((a, b) => (b.puntaje ?? -1) - (a.puntaje ?? -1) || b.aFavor - a.aFavor)
  return filas
}

return {FUENTES,armarSuperScreener,ajusteMercado,prioridadScreener,TIMEFRAMES}
})()
