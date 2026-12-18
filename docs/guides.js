// Each guide follows the same reading order as its screen.
const guides = [
['Leé el mercado de un vistazo', [
['Referencias','SPY sigue al S&P 500, QQQ al Nasdaq-100 e IBIT ofrece exposición a bitcoin. Se muestran sus precios en USD. El VIX mide volatilidad implícita del S&P 500 a 30 días. El CCL es la referencia en pesos por dólar de Data912.'],
['Gráfico y períodos','Elegí un símbolo y una ventana de 21 a 180 ruedas (sesiones bursátiles). El porcentaje compara el último cierre de la serie con el primero visible. Mové el cursor o tocá el gráfico para consultar cada punto.'],
['Amplitud y régimen','El anillo muestra qué parte del universo sube, baja o queda sin cambio o dato. Sobre EMA200 cuenta precios por encima de su media exponencial de 200 ruedas. Volumen inusual significa al menos 1,5 veces la media de 20 ruedas. El régimen combina índices, participación y sentimiento.'],
['Radar y mapa','Cambiá el criterio para ver hasta ocho activos. Abrí una ficha con el ticker o marcá la estrella. Las industrias líderes tienen al menos tres observaciones válidas. Los datos se actualizan por tandas y pueden tener demora.']
],'Si SPY sube pero solo el 30 % de los activos acompaña, la suba es poco generalizada. Revisá Industrias para encontrar dónde se concentra.'],
['Armá un filtro de acciones',[
['Universo','Combiná búsqueda, condición, industria y moneda. Los límites avanzados se cumplen simultáneamente e incluyen el valor exacto. Un dato ausente queda afuera si lo exigís. Guardá la combinación para reutilizarla en este navegador.'],
['Columnas técnicas','Día es la variación publicada. 5 R compara el último cierre con el de cinco ruedas atrás. El RSI de 14 períodos mide impulso entre 0 y 100. Dist. EMA200 = 100 × (precio / EMA200 − 1). Vol. rel. divide volumen por su promedio de 20 ruedas.'],
['Fundamentales','PER divide precio por beneficio por acción. ROE y margen expresan rentabilidad sobre patrimonio y ventas. Beta aproxima la sensibilidad al mercado. Compará múltiplos entre empresas del mismo sector. Un PER negativo requiere revisar las pérdidas.'],
['Ranking y exportación','Hacé clic en un encabezado para invertir el orden. El score usa tus pesos. La estrella guarda favoritos y el ticker abre su ficha. El CSV descarga todas las filas filtradas en el orden actual.']
],'Elegí Sobre EMA200, RSI máximo 50 y volumen mínimo 1,5. Vas a encontrar retrocesos potenciales dentro de tendencias más largas. Un resultado vacío es válido.'],
['Compará industrias sin perder de vista la muestra',[
['Métrica','Elegí variación diaria, de 5 o 21 ruedas, RSI o distancia a EMA200. Cada tarjeta se ordena por el promedio simple de los activos con dato válido. Verde indica un valor por encima de cero o de 50 para RSI.'],
['Promedio, mediana y ponderación','El promedio da igual peso a cada activo. La mediana es el centro de los valores ordenados. El promedio ponderado da más influencia a las empresas de mayor capitalización en USD disponible.'],
['Participación','En alza mide el porcentaje con valor positivo en la métrica elegida. Activá grupos pequeños para ver también industrias de uno o dos integrantes. Tocá una tarjeta para inspeccionar sus componentes.']
],'Si tres empresas rinden +12 %, 0 % y −3 %, la media da +3 % y la mediana 0 %. Solo una de las tres subió.'],
['Simulá un CEDEAR en pesos',[
['Datos de entrada','Elegí la acción en USD. El ratio indica cuántos certificados equivalen a una acción. Usá el CCL que quieras evaluar, la cantidad de certificados y tu precio promedio de compra (PPC) por certificado en ARS.'],
['Valor teórico','Multiplicamos el objetivo en USD por el CCL y dividimos por el ratio. El resultado de la posición es la diferencia respecto de tu PPC multiplicada por la cantidad. Sin PPC solo calculamos el valor bruto.'],
['Matriz y cotización local','Las filas cambian el subyacente y las columnas el tipo de cambio. La tabla inferior carga los datos locales disponibles. CCL implícito = precio local × ratio / precio en USD. Revisá volumen, ratio vigente y hora de referencia. Se excluyen comisiones, impuestos y spread.']
],'Con USD 100, CCL de $1.500 y ratio 10, el valor teórico es $15.000 por CEDEAR. Si la acción sube 10 % y el CCL baja 10 %, el valor cae 1 %.'],
['Medí cómo se mueven dos activos',[
['Base 100','Elegí dos símbolos y una ventana de rendimientos. Las dos series arrancan en 100 para comparar cambios porcentuales aunque sus precios sean distintos. Se exige la misma moneda y fecha de volumen.'],
['Correlación y beta','La correlación de Pearson compara rendimientos simples entre −1 y 1. Beta divide la covarianza por la varianza del segundo activo. Invertir el orden puede cambiar la beta. Si no hay variación suficiente se muestra una raya.'],
['Z del ratio','Ubica la relación entre ambos precios respecto de su media en desvíos estándar. Un valor cercano a +2 muestra una relación alta para esa ventana. Puede mantenerse alta.'],
['Correlación móvil','Cada punto resume los últimos 20 rendimientos consecutivos. Compará los extremos con el último valor para detectar si la relación cambió dentro de la ventana.'],
['Desfase','En +2 se enfrenta el retorno del primer activo con el del segundo dos ruedas después. En −2 ocurre lo inverso. El emparejamiento usa posiciones desde el final, sin fechas individuales. Feriados o huecos pueden distorsionar el resultado.']
],'Probá MSTR e IBIT y compará 30 con 90 ruedas. Si la relación cambia mucho, evitá proyectar un desfase fijo. IBIT es un ETF con horario bursátil.'],
['Probá una estrategia con datos históricos',[
['Señal','El RSI de esta prueba usa las ganancias y pérdidas de 14 rendimientos simples, sin suavizado. Puede diferir del RSI publicado en la ficha. Se activa al quedar igual o por debajo del límite. Sobre SMA50 exige superar el promedio de 50 cierres.'],
['Ejecución','La entrada ocurre al cierre siguiente. Se invierte todo el capital disponible y se vende después del plazo indicado. El costo porcentual se descuenta en cada lado. Se omiten señales mientras hay una posición abierta y operaciones sin salida completa.'],
['Resultados','Retorno neto acumula operaciones. Aciertos cuenta las positivas. Drawdown mide la peor caída desde un pico del capital. Profit factor divide la suma de retornos positivos por el valor absoluto de los negativos. Sin pérdidas queda indefinido. La mediana reduce el efecto de valores extremos.'],
['Comparación de estrategias','Comprar y mantener usa el mismo capital, los mismos costos por lado y el mismo primer y último cierre de ejecución que la estrategia. La diferencia está en puntos porcentuales. El detalle de operaciones muestra importes por unidad antes de los costos.'],
['Validación','Reservá el último tercio para probar parámetros definidos de antemano. El historial publicado tiene hasta 180 cierres. La curva omite días en efectivo. El resultado depende de la muestra, dividendos y ajustes de la fuente.']
],'Probá RSI 45, 10 ruedas y 0,1 % por lado. Si entrás y salís al mismo precio, el retorno es aproximadamente −0,20 %. Revisá cuántas operaciones sustentan el resultado.'],
['Interpretá el contexto macroeconómico',[
['Régimen y VIX','El régimen de Stock Lens resume tendencia de índices, amplitud y sentimiento en una escala de 0 a 100. El VIX expresa volatilidad implícita anualizada. Un nivel alto describe mayor incertidumbre sobre el recorrido.'],
['Economía de EE. UU.','La tasa Fed indica el nivel de referencia monetaria. El IPC interanual mide el cambio de precios en doce meses y el desempleo la proporción de la fuerza laboral sin empleo que busca trabajo. Tienen calendarios de publicación distintos.'],
['Sentimiento y curva','Las barras de sentimiento van de miedo a codicia. La amplitud en USD mide cuántos activos superan la media simple de 200 ruedas. La curva resta la tasa a tres meses de la tasa a diez años. Un resultado negativo indica inversión.'],
['Balances','Abrí una empresa para revisar sus ratios antes de la presentación de resultados. Las fechas pueden cambiar y el calendario empieza en la fecha del lote publicado.']
],'Una tasa a diez años de 4,5 % y una a tres meses de 4 % dan una pendiente de +0,5 puntos porcentuales.'],
['Controlá tus posiciones por moneda',[
['Registrar o editar','Seleccioná el ticker y cargá la cantidad total y el costo promedio unitario en la moneda indicada. Guardar reemplaza la posición de ese símbolo. Para sumar compras recalculá primero el promedio.'],
['Resultados y concentración','Valor actual = cantidad × último precio. Invertido = cantidad × PPC. Resultado porcentual = 100 × (valor / invertido − 1). Cada peso de cartera usa el total de la misma moneda.'],
['Alcance y respaldo','Las posiciones reflejan ganancias o pérdidas sin realizar. No se suman dividendos, ventas anteriores, comisiones ni impuestos. El respaldo incluye tus datos personales de seguimiento. Guardalo en un lugar privado.']
],'Si tenías 10 acciones a USD 20 y sumaste 5 a USD 26, ingresá 15 unidades a USD 22.'],
['Organizá tus favoritos, notas y alertas',[
['Qué aparece','Usá la estrella en cualquier tabla o abrí una ficha para agregar una nota o un umbral. Un activo sigue visible mientras tenga alguno de estos tres elementos.'],
['Cuándo se activa','Precio ≥ se cumple al alcanzar o superar el objetivo. Precio ≤ incluye valores iguales o menores. La comparación usa la moneda del activo y el último precio cargado. Se muestra el estado actual, aunque el cruce haya ocurrido antes.'],
['Cambios y privacidad','Guardá el umbral vacío para borrar una alerta. Los avisos se ven dentro de la aplicación con los datos cargados. No se envían correos ni mensajes. Los respaldos JSON permiten trasladar preferencias entre navegadores.']
],'Para vigilar una caída hasta 50, elegí Precio ≤ e ingresá 50. Con un precio de 49,90 aparecerá como activada.'],
['Personalizá el ranking',[
['Perfiles','Equilibrado combina siete dimensiones. Momentum prioriza fuerza relativa y volumen. Valor enfatiza ROE y PER. Técnico se concentra en precio, fuerza e impulso. Elegí un perfil y ajustá los controles antes de guardar.'],
['Factores','Tendencia usa la distancia a EMA200. Momentum premia RSI cercano a 60. Fuerza relativa usa el percentil RS de la fuente. ROE mide rentabilidad patrimonial y valuación usa PER positivo. El volumen toma el signo de la variación. El régimen es común al mercado.'],
['Cobertura','El modelo limita cada factor a 0–100 y divide la suma ponderada por los pesos disponibles. Exige al menos 60 % de cobertura y descarta datos marcados como atrasados. Consultá la fórmula y la contribución en cada ficha.']
],'Pesos de 30 y 70 con valores de 80 y 50 dan 59 puntos. El puntaje ordena activos según tus preferencias y carece de calibración probabilística.'],
['Comprobá la vigencia de los datos',[
['Origen','La aplicación arranca con la copia incluida o la última versión válida guardada y consulta la publicación de Stock Lens. Actualizar busca el último lote. La hora se muestra en Buenos Aires.'],
['Cobertura','Activos cuenta registros del listado. Sin datos enumera símbolos rechazados por la fuente. Sin EMA200 indica falta del indicador. Sobre EMA200 cuenta solo distancias numéricas estrictamente positivas, independientemente del score.'],
['Si falla la consulta','Se conserva la última versión válida. Verificá la fecha antes de comparar activos. Los fines de semana puede haber más de 24 horas sin un nuevo lote. Un símbolo inválido puede requerir corregir el ticker o revisar la fuente.']
],'Una distancia de 0 % significa que el precio coincide con la media. El filtro Sobre EMA200 lo excluye, al igual que un dato ausente.'],
['Analizá tus propias series',[
['Formato de archivo','Descargá la plantilla. Cargá un activo por archivo, con al menos 21 filas, fecha AAAA-MM-DD, cierre, máximo, mínimo y volumen. Las acciones en circulación son opcionales. Separá por comas y usá punto decimal. Los datos quedan en memoria.'],
['Flujo y volumen','OBV suma volumen en cierres alcistas, lo resta en bajistas y mantiene el valor si empatan. CMF de 20 ruedas pondera dónde cerró el precio dentro del rango diario según el volumen. Un cierre cerca del máximo aporta un valor positivo.'],
['Acciones y ciclos','La variación de acciones compara el primer y último valor válido. Emisiones, recompras y splits pueden alterarla. El retorno anual usa cierres de diciembre consecutivos y clasifica por año electoral de EE. UU. Revisá los huecos y cuántos años integran cada grupo.']
],'Una fila válida sería 2025-01-02,100,104,98,25000,1000000. Los datos de volumen por sí solos no identifican a quienes operaron.'],
['Consultá el mercado cripto',[
['Par y proveedor','Elegí una moneda y consultá Binance. Cada precio expresa cuántos USDT vale una unidad. Se solicitan velas diarias y se descarta la que todavía está abierta.'],
['Períodos','El último cierre está fechado en UTC. La variación de un día compara las dos últimas velas cerradas y la de 30 días compara con treinta cierres atrás. La serie incluye fines de semana.'],
['Disponibilidad','La consulta depende de la conexión y la disponibilidad regional del proveedor. Si falla, podés analizar una descarga propia en Históricos CSV. Las métricas cripto se consultan por separado del lote bursátil.']
],'Un cierre de 110 USDT frente a 100 USDT del día anterior representa +10 %. El precio actual durante la sesión puede ser distinto.'],
['Cómo leer la ficha',[
['Precio y gráfico','La variación diaria proviene de la fuente. El gráfico recorre los últimos cierres disponibles. El RSI evalúa impulso, la fuerza relativa compara desempeño y el volumen relativo compara actividad con la media de 20 ruedas.'],
['Score y cobertura','Cada barra muestra un factor antes de ponderarlo. La cobertura indica qué fracción de los pesos cuenta con datos. Una raya significa que falta la métrica o que el cálculo no aplica.'],
['Ratios y estacionalidad','PER usa beneficios pasados, PER futuro usa estimaciones y PEG incorpora crecimiento. ROE mide beneficio sobre patrimonio y margen sobre ventas. Beta describe sensibilidad al mercado. La estacionalidad agrupa retornos por mes e informa el tamaño de la muestra.'],
['Lectura técnica','Las distancias indican cuánto separa al precio de cada media. El rango anual ubica el precio entre mínimo y máximo de 52 semanas. La caída desde el máximo y el retorno a 21 ruedas usan referencias distintas.'],
['Seguimiento','Usá la estrella para guardar el activo o definí un precio y una nota. Guardar conserva ambos en este navegador.']
],'Si el volumen relativo marca 2×, se negoció el doble del volumen promedio de las últimas 20 ruedas.']
]
for(const i of [0,1,8,9,13])guides[i][1].push(['Señal del modelo',signalRule+' Abrí la ficha para ver qué impulsa y qué frena el score. Los datos marcados como atrasados o con más de 24 horas quedan sin evaluar.'])
function guide(index) {
 const [title,items,example]=guides[index]
 return '<details class="guide"><summary><span class="guideIcon">?</span><b>Cómo funciona</b><span class="guideTopic">'+title+'</span></summary><div class="lessons">'+items.map(([label,body],i)=>'<div><h3><span>0'+(i+1)+'</span> '+label+'</h3><p>'+body+'</p></div>').join('')+'</div><div class="example"><b>Ejemplo</b> '+example+'</div></details>'
}

guides.push(
['Entendé el Super Screener original',[
 ['Siete votos','El técnico, Warren, rotación, señales, setups, figuras y el score original del listado votan entre −1 y +1. Se parte de 50 y se suma 50 veces el promedio ponderado de votos disponibles. Este cálculo es independiente del score Pro.'],
 ['Umbrales','Se requieren al menos tres fuentes con opinión. Compra empieza en 62 y Compra fuerte en 75. Un régimen mixto sube ambos cortes 4 puntos y uno defensivo los sube 8. Neutral empieza en 42. Evitar no ordena vender.'],
 ['Filtros y pesos','Elegí un mínimo de votos a favor, rotación, favoritos o precio sobre EMA200. Cambiá los pesos de 0 a 5 o recuperá los originales. Las preferencias se guardan por separado. La estrella se cambia desde la ficha.'],
 ['Lectura de la tabla','Δ orig. compara las últimas dos fechas del historial con los pesos originales. Un guion indica que no hay dos observaciones. El filtro sobre EMA200 usa la distancia real y no altera el voto Warren heredado. Abrí el ticker para auditar los aportes.']
],'Un promedio ponderado de 0,4 da 70 puntos. Con régimen mixto supera el mínimo de compra de 66, pero no alcanza los 79 de compra fuerte.'],
['Leé los tres plazos del original',[
 ['Señales','Compra identifica confluencia alcista y retroceso a una referencia. Cerca indica aproximación y Extendido indica distancia excesiva. Venta señala confluencia bajista en ese plazo. Neutral indica que no se cumple un patrón definido.'],
 ['Convicción','Compra suma 4, Cerca 2,5, Extendido 0,5, Neutral 0 y Venta resta 3. El diario pesa 0,8, el semanal 1,1 y el mensual 1,1. La tabla se ordena inicialmente por la suma ponderada.'],
 ['Filtros y eventos','Combiná las tres ventanas o elegí una tarjeta diaria. Eventos cuenta divergencias de RSI, acumulación o distribución y cruces publicados. El ticker muestra hace cuántas ruedas aparecieron y el motivo técnico de cada plazo.'],
 ['Evidencia','Desplegá los resultados históricos debajo de la tabla. Compará con la base sin filtro en el mismo horizonte. Las señales no son órdenes ni tienen rentabilidad garantizada.']
],'Una compra diaria y una venta semanal con mensual neutral dan 3,2 menos 3,3, es decir −0,1 de convicción.'],
['Detectá coincidencias y señales opuestas',[
 ['Triple coincidencia','Pro, Super y el técnico diario dan compra sin venta en los otros plazos. Pro y Super agrupa los casos en que esos dos coinciden y el diario no confirma. Son fuentes relacionadas y pueden compartir errores.'],
 ['Señales divididas','Conflicto combina compra de Pro, Super o diario con venta técnica en cualquier plazo. Venta técnica indica que existe una venta sin esas compras. Parcial agrupa el resto de compras sin consenso. Sin compra no equivale a vender.'],
 ['Controles de calidad','Sin evaluar toma prioridad si falta un plazo, hay datos atrasados, la cobertura Pro no alcanza o el Super carece de fuentes suficientes. Las etiquetas de cada motor se conservan para poder auditarlo.'],
 ['Comparación','Marcá hasta cuatro tickers. La selección permanece al cambiar de filtro. Abrí la ficha para ver cifras, motivos, votación, historial, rotación y lectura técnica por plazo. El CSV exporta las filas filtradas.']
],'Un Super de 80 junto a una compra Pro y un diario neutral aparece en Pro y Super si no hay ventas. Si el semanal marca venta, pasa a Conflicto.'])
guides[1][1].push(['Cruzar con el original','Combiná el filtro de coincidencias con tus límites técnicos y fundamentales. Se habilita al sincronizar el mismo lote de mercado. La pestaña Consenso explica las discrepancias.'])
guides[13][1].push(['Lectura original','Arriba del diagnóstico Pro se muestran los tres plazos, el consenso y los votos del Super. Las señales que usan una referencia diferente pueden discrepar aunque los datos de partida sean los mismos.'])

guides.push(['Compará lo prometido con lo publicado',[
 ['Períodos fiscales','Elegí una empresa, una fecha de corte y una métrica. Q indica trimestre y FY ejercicio completo. NVIDIA usa su propio año fiscal. Las revisiones de un mismo período se conservan por fecha. El corte se aplica al final del día y oculta balances posteriores.'],
 ['Rangos y desvíos','Dentro del rango, incluidos los límites, se considera cumplido. Arriba o abajo indica la dirección. Para metas aproximadas usamos el número publicado sin banda adicional. El desvío es la diferencia sobre el valor absoluto del punto medio. En márgenes se muestran puntos porcentuales.'],
 ['Score de ingresos','Cumplimiento y márgenes cuentan qué porcentaje alcanzó al menos el piso. Precisión y consistencia parten de 100 y restan 5 puntos por cada punto de error absoluto medio o de desviación estándar poblacional de los desvíos. Cada revisión puntúa 50 más 5 por punto de cambio entre la guía inicial y final de hasta cuatro períodos revisados. Las notas se acotan entre 0 y 100.'],
 ['Comparabilidad','Los márgenes son GAAP, ajustados o de contribución según la empresa. La cobertura de pesos varía. La racha mide los tres últimos trimestres consecutivos publicados. La tasa interanual usa el centro de la guía de ingresos abierta y el real del mismo período fiscal anterior.'],
 ['Consenso y precios','Investing.com informa las estimaciones históricas al publicar resultados. Se muestran al conocerse el balance. Pueden estar redondeadas. La reacción con cierres importados es descriptiva y no constituye una simulación de una estrategia.']
],'Si la compañía proyecta entre 95 y 105 y reporta 103, cumplió con un desvío de +3% frente al centro. Si el mercado esperaba 108, quedó por debajo del consenso.'])
