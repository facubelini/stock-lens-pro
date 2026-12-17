# Stock Lens Pro

Aplicación estática independiente de análisis de mercado en español. Abrí docs/index.html o ejecutá python -m http.server 8080 --directory docs. Para GitHub Pages, seleccioná la rama main y el directorio /docs.

## Datos

La copia inicial procede de facubelini/stock-lens, rama datos, publicación del 17/12/2026 12:52 AR. Actualizar consulta los JSON publicados en GitHub Pages desde el navegador. Depende de la disponibilidad del origen y su política CORS. La carga posterior a una recarga empieza con la copia incluida. La consulta cripto opcional usa Binance. No incluye credenciales ni sincronización de cartera.

## Cálculos

El modelo y los filtros están en docs/engine.js. La condición sobre EMA200 exige una docsancia finita estrictamente positiva. El puntaje heurístico requiere al menos 60% de cobertura de pesos. El backtest opera al cierre posterior a la señal y carga costos de ambos lados. El RSI simple de rendimientos de la prueba difiere del RSI publicado en el listado. Los gráficos históricos usan cierres por posición, sin garantía de calendario común. No son cotizaciones en vivo. Las alertas se evalúan dentro de la aplicación. Los datos de cartera se guardan en localStorage, sin cifrado ni respaldo remoto.

## Validación

Ejecutá node test.cjs con Node 22 o posterior. Las aserciones de recuento corresponden a la captura incluida. El importador acepta date,close,high,low,volume,shares con fechas ISO y acciones en circulación opcionales. Las series quedan en memoria.

Uso informativo. Verificá derechos de redocsribución antes de comercializar datos de terceros.
