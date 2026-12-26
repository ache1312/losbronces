# Observatorio Los Bronces · Metodología

Corte del 26 de diciembre de 2026. Para revisar las indicaciones vigentes visita [Reporte Mapocho](https://www.gob.cl/reportemapocho/).

## Qué contiene la base

| Componente | Cobertura y alcance |
|---|---|
| DGA | 2.554 renglones originales en 29 informes, con 8 de derrame, 2 de seguimiento y 19 regulares. Última fecha de muestreo del índice seleccionado, 17 dic. Índice generado el 23 dic, recuperado nuevamente el 26. |
| DGA conciliada | 2.503 filas. 93 pares de informe y número de muestra agrupan 90 ocasiones por punto, fecha y hora. Son agrupaciones analíticas, sin afirmar identidad física. El Gobierno informa 14 campañas al 25 dic. Falta una correspondencia campaña–informe. |
| CEA | 1.190 entradas en 17 puntos del 19 al 23 dic. Planillas del titular presentadas ante la SMA, expediente 536, anexo 2. Se mantienen separadas de la DGA y del operador sanitario. |
| ANAM | 49 entradas en siete controles de canales del 22 y 23 dic, tabla de ACHIPIA. En Esperanza Bajo, el 23 a las 05:43 el canal estaba seco según la minuta. |
| Maipo | 34 entradas del muestreo del 20 dic. Tres lugares de río y un pozo de agua potable rural antes del tratamiento. Resultados por laboratorio y parámetros de terreno en cuadro común. |
| San Enrique | Autocontrol de Aguas Andinas en captación, del 23 al 30 nov. 176 horarios, 170 lecturas de Mn disuelto y seis vacíos de Mn. Con pH, conductividad y turbiedad se obtienen 704 celdas, incluidas las vacías. |
| San Enrique · gráfico del Gobierno | 32 etiquetas en una tabla aparte. 28 máximos del 25 nov al 22 dic y cuatro lecturas puntuales del 23 al 26 dic. |
| Red potable | 153 máximos diarios publicados para tres metales del 1 nov al 21 dic. La tabla completa de agregados incluye recuentos, cloro y turbiedad. Los recuentos diarios suman 556 muestras. |
| Históricos | 71.681 filas seleccionadas por código BNA de 29 estaciones del archivo [Calidad de aguas del MOP](https://mapas2.mop.gob.cl/calidad_agua_historico.zip), desde el 4 jun 1966 al 22 dic 2025. La amplitud temporal varía por parámetro y sitio. |
| Otras matrices | Minuta 14 de ACHIPIA, con resúmenes de suelo y tejido, estimaciones del modelo y reservas sobre la base de expresión. Pendientes sedimentos y biota acuática a nivel de muestra. |

**Las 4.633 filas de 2026 no representan 4.633 muestras.** Incluyen 3.686 filas con valor numérico, 775 censuradas, 49 valores en el piso de representación de la red, 79 marcas originales y 44 celdas vacías. La columna `tipo` separa resultados, autocontrol y máximos diarios. La clasificación `medido` indica que la fuente publica una cifra. El origen y el tipo permiten reconocer un agregado.

## Decisiones científicas

- Para 412/26 y 412-A/26 se compararon 63 pares del 10 dic, con coincidencia de punto, hora, código y unidad. Los 51 pares con igual valor o límite se vincularon en una fila con doble respaldo. Las otras 12 diferencias se conservan como versiones de una ocasión. No se agregaron ni promediaron. Ver `Cruces_DGA_412.csv`.
- La captación de San Enrique se evalúa como agua cruda. El criterio operativo informado exige mantenerse bajo 0,6 mg/L. El tiempo exigido y la fracción del gráfico no se explicitan. Se informa el criterio en texto. Para comprobar una maniobra hacen falta registros de operación.
- El cobre total en P3/M3 fue 0,764 mg/L según PUCV y 0,098 mg/L según UPLA. Se muestran ambos con la referencia de riego de 0,20 mg/L. No se atribuye causalidad. El pozo en P2/M2 queda fuera del comparador de red.
- La comparación de riego se presenta como uso posible de agua de río o canal. Para metales totales se sigue la aplicación explícita de las fuentes técnicas revisadas. La FAO aborda el promedio de largo plazo sin individualizar la fracción en su tabla. Las fichas del INN identifican NCh1333:1978 Mod.1987 y NCh409/1:2005 como vigentes al consultar. Los textos íntegros son de pago. Se enlazan tablas públicas de apoyo. El comparador de consumo se restringe a la distribución tratada. El valor OMS para manganeso total es provisional.
- El Decreto 53 del Maipo requiere tramo, sección de control y evaluación temporal. La tabla del observatorio cubre 11 áreas y 12 parámetros. No se emite un dictamen desde una muestra. Una cifra bajo un valor de comparación tampoco demuestra potabilidad ni ausencia de riesgo.
- En el histórico se conserva la etiqueta de unidad de origen. El gráfico muestra lecturas con calificador de igualdad y sin marcas de revisión. Se conservan en tabla las censuras, marcas sin interpretar y valores dudosos. El campo profundidad figura como 0.0 en el subconjunto. No se deduce la profundidad real de esa codificación. Los gráficos de 2026 son independientes de la serie anterior.
- El caso de Los Almendros ilustra la diferencia entre amplitud temporal y cobertura. Hay 77 registros históricos de manganeso total, tres en diciembre. Antes de atribuir un cambio a la faena se requieren controles aguas arriba, afluentes, desfases hidráulicos, fondo estacional comparable y caudal simultáneo. No se calcularon cargas ni superficies afectadas.

## Cómo se reconstruyó el gráfico de San Enrique

La tabla `datos/San_Enrique_32_dias.csv`, su par JSON y la sección `seDaily` del HTML conservan las 32 etiquetas numéricas del [gráfico de Gob.cl](https://d3902enfq7h2m2.cloudfront.net/public_files/Campa%C3%B1as/Contingencia-Mapocho/e5.png) al 26 de diciembre. La escala original está comprimida. Se copiaron las cifras impresas con su coma decimal y se trazaron en un eje lineal desde cero. La [lámina 6 en X](https://pbs.twimg.com/media/HaeB-t_XgAAloGW.jpg?name=orig) presenta nueve etiquetas numéricas que coinciden con el gráfico de Gob.cl. El texto de la [publicación](https://x.com/GobiernodeChile/status/2136820660080902592) menciona el 25. La lámina contiene una cifra del 26. La columna `etiqueta_numerica_en_X` indica qué cifras están escritas en esa lámina.

- **Del 25 al 30 de noviembre** se comparan los máximos publicados con el mayor valor observado en cada fecha de la hoja BD_Even_Auto de Aguas Andinas. Hay 158 valores de manganeso disuelto y seis vacíos en esos seis días. La planilla termina a las 17:00 del 30. Los seis máximos coinciden al redondear a una décima. Esto no acredita que la cobertura sea completa ni identifica la fracción del gráfico. La [planilla del documento 32, foja 2063](https://causas.tribunalambiental.cl/api/expedientes/documentos/445200/descargar?disposition=inline) es idéntica al archivo A3 obtenido en la SMA según su SHA-256. Se contabilizó una sola vez.
- **Del 1 al 22 de diciembre** se usaron las 22 cifras impresas sin inferir horas ni series intermedias. El máximo del 19 lleva hora explícita. El [expediente D-100-2026](https://causas.tribunalambiental.cl/causas/401146/ver) identifica el documento 60, foja 2762, como reservado. El nombre alude al 19 de diciembre. Su contenido y cobertura no pudieron comprobarse.
- **Del 23 al 26 de diciembre** se cotejaron las cifras con `San_Enrique_comunicados.csv`. Se conservaron las horas informadas del 23 y 26. El gráfico especifica 0,693 mg/L para el 25. El registro de vocerías conserva la diferencia de unidad del audio del 25, sin convertirla a concentración ni sumar otra muestra.

La columna `hora_local_documentada` recoge horas explícitas del gráfico o las vocerías. La hora del máximo observado en noviembre figura por separado en `hora_max_observado_A3`. Los caudales de vertimiento que aparecen anotados en el gráfico original no sustituyen al caudal del río en la captación. No se calcularon cargas.

## Archivos para análisis

- `datos/Base_completa.json` alimenta el sitio. `Mediciones.csv` y `Mediciones.json` son el conjunto consultable de 2026. `Mediciones_DGA.csv`, `Muestreo_PUCV_UPLA.csv` e `Indice_DGA_original.json` conservan insumos de v2. Las tablas por origen son vistas o insumos de la base. Sumarlas a la base duplicaría registros.
- `datos/Historico_DGA.csv` ofrece una fila por registro. En la versión JSON, la clave inicial es la estación, luego el parámetro de origen. Cada arreglo de `data` contiene fecha, hora, cifra fuente, calificador, profundidad y alerta. El campo `key` indica una correspondencia nominal revisada con el parámetro del tablero cuando existe.
- `datos/Inventario_documentos.csv`, `Fuentes.json`, `Inventario_PDF.csv` e `Informes_DGA.csv` registran fuente, localización y versión. Una descarga ZIP y el archivo extraído tienen huellas diferentes. Se guardan ambas cuando corresponde. Las rutas que comienzan con `fuentes/` identifican los archivos originales revisados durante la investigación. Los documentos de terceros se consultan en los enlaces de origen. El archivo masivo nacional se entrega recortado al conjunto BNA y con la URL de descarga íntegra.
- `datos/Referencias_de_calidad.csv` incorpora la edición, uso, parámetro, fracción, unidad, mínimo o máximo, criterio y enlace. La marca de línea admisible solo se aplica tras verificar también los campos de la lectura.
- `datos/Vocerias.csv`, `Cobertura_audiovisual.csv`, `Cronologia.csv`, `Contraste_Reporte_Mapocho.csv`, `Bocatomas_bitacora.csv`, `Suelos_biota_y_alimentos.csv` y sus pares JSON permiten auditar comunicaciones y resultados. Los códigos de contraste enlazan al inventario. Los pasajes se registran por pieza y afirmación. Un fragmento republicado no constituye un nuevo ensayo ni una segunda campaña.
- `mapa/` contiene seis GeoJSON WGS84 para SIG, en orden longitud, latitud. Las geometrías pendientes son nulas. De 93 fichas, 62 se ubican en el mapa. La calidad espacial depende del catastro, de la planilla o del vínculo indicado en cada ficha. Los identificadores de obra se deben importar como texto para conservar ceros y dígitos.
- CSV en UTF-8 con marca de orden de bytes y punto y coma. Para análisis numérico, los campos numéricos normalizados usan punto decimal. Las columnas originales mantienen el formato de la fuente o de su transcripción. `valor` queda vacío en las censuras, y `limite_reportado` conserva el límite. No sustituir por cero.

## Alcance de la revisión

Se cotejó el enlace compartido con [Reporte Mapocho](https://www.gob.cl/reportemapocho/). Las respuestas fueron idénticas al recuperar. El control de enlaces comprueba acceso al corte. No garantiza acceso posterior, identidad de todas las versiones ni autenticidad de una firma electrónica. Se registraron bloqueos HTTP 403 para las dos páginas legislativas y el portal SAG. El resumen SAG se contrastó con el balance del Gobierno.

Se revisaron títulos y se localizaron menciones desde el 25 de noviembre en el canal de Gobierno. La cobertura incluye 58 transmisiones, seis publicaciones breves y el clip T13. Las marcas de tiempo son relativas a la pieza. La hora local de transmisión o publicación se tomó de metadatos y se convirtió a UTC−3. Para T13 se usó el reloj en pantalla. Los subtítulos automáticos y el reconocimiento local orientaron la búsqueda. Para registrar afirmaciones se revisó el audio o el rótulo identificado. Las piezas audiovisuales quedan enlazadas. La cobertura es selectiva, con vacíos posibles en archivos regionales, ministeriales o retirados.

## Diseño y créditos

Se revisaron los enfoques del [National Water Dashboard del USGS](https://www.usgs.gov/tools/national-water-dashboard-nwd) para enlazar lugar y serie y de [How’s My Waterway de EPA](https://www.epa.gov/waterdata/hows-my-waterway) para organizar la consulta por usos. La implementación usa SVG y recursos locales. Relieve derivado de Mapzen Terrarium, ciudades y caminos de Natural Earth, cauces MOP y tipografía Public Sans con licencia en `src/OFL.txt`. La escala es aproximada a la latitud de Santiago. Norte arriba. El plano PRMS-104 es un antecedente territorial de 2013.

