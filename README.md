# Observatorio Los Bronces · v3.2

[**Abrir el observatorio**](https://ache1312.github.io/losbronces/) · [Contraste con Reporte Mapocho en PDF](https://ache1312.github.io/losbronces/Contraste_Reporte_Mapocho.pdf) · [Datos y mapas en ZIP](https://ache1312.github.io/losbronces/datos.zip)

Edición independiente sobre la calidad del agua en la cuenca San Francisco–Mapocho–Maipo. **Corte del 26 de diciembre de 2026.** Cada fuente tiene su propia fecha de muestreo o publicación. Para indicaciones vigentes, consulta el [reporte oficial del Gobierno de Chile](https://www.gob.cl/reportemapocho/).

En el mapa puedes buscar una estación, revisar sus mediciones y compararlas con los antecedentes de otros años. La pestaña Vocerías reúne pasajes de prensa con minutaje, documentos y ocho contrastes con el reporte de Gobierno.

## ¿Qué cifras no calzan?

[**Revisar los 15 casos**](https://ache1312.github.io/losbronces/#discrepancias) · [Excel con los cruces](https://ache1312.github.io/losbronces/Contrastes.xlsx) · [CSV con documentos y enlaces](datos/Discrepancias.csv)

La revisión distingue diferencias entre cifras, cambios de fecha, resultados sin certificado localizado y casos en que la comparación cambia según el período. Incluye el pH de RM-LA del 13 de diciembre, la fecha ajustada en cuatro puntos de Aguas Andinas, los dos informes de níquel y los días que faltan en los visores.

[**Explorar las series del MOP**](https://ache1312.github.io/losbronces/#snia) · [Descargar originales del visor](https://ache1312.github.io/losbronces/SNIA_V8.zip) · [Comparar el cobre en Los Almendros](https://ache1312.github.io/losbronces/#snia/190/5)

El visor reúne 150.505 registros en 223 fichas de cinco organismos. Busca por nombre o código, selecciona un parámetro y elige las fechas. En el mapa, activa la capa **Visor MOP**. El lugar y el organismo importan. Dos fichas pueden tener nombres parecidos con coordenadas distintas.

## Manganeso en San Enrique

[**Explorar el gráfico de 32 días**](https://ache1312.github.io/losbronces/#san-enrique) · [Ficha para compartir en PDF](https://ache1312.github.io/losbronces/San_Enrique_32_dias.pdf) · [Descargar CSV](datos/San_Enrique_32_dias.csv) · [Descargar JSON](datos/San_Enrique_32_dias.json)

La captación mide el agua del río antes de tratarla. El Gobierno publicó el valor más alto de cada día hasta el 22 de diciembre. A partir del 23 difundió una lectura de un momento del día. Toca las barras o los puntos para revisar cada fecha. Selecciona **23 al 26 dic** para ampliar los cuatro puntos azules. El CSV de esa vista contiene solo esos cuatro días.

Recuperamos las 32 cifras escritas en el [gráfico del Gobierno](https://d3902enfq7h2m2.cloudfront.net/public_files/Campa%C3%B1as/Contingencia-Mapocho/e5.png). En los seis días que abarca también la planilla de noviembre, los máximos disponibles coinciden al redondear. Falta la serie original de diciembre. Estos datos se guardan por separado para evitar duplicar mediciones.

![Mapa de la cuenca y ficha de Los Almendros](public/vista.png)

## Consulta y descarga

- [Metodología, fuentes y limitaciones](METODOLOGIA.md) y [registro de cambios](CAMBIOS.md).
- [Inventario de fuentes](datos/Inventario_documentos.csv), [registro de vocerías](datos/Vocerias.csv) y [contraste del reporte](datos/Contraste_Reporte_Mapocho.csv).
- [Mediciones de 2026](datos/Mediciones.csv), [históricos DGA](datos/Historico_DGA.csv), [referencias por uso](datos/Referencias_de_calidad.csv) y [capas GeoJSON](mapa/).

En **Descargar datos** puedes guardar el tablero completo en un HTML que funciona sin conexión. Los videos y documentos de terceros se consultan en sus sitios de origen.

## Reproducir la edición

Desde la raíz del repositorio, con Python 3.8 o posterior, ejecuta `python3 src/compilar.py` y luego `python3 verificacion/validar.py`. El sitio estático está en `public/`. La compilación del HTML y del ZIP no requiere servicios externos.

Para las pruebas de interfaz se usan Node, Playwright y Chromium. Después de compilar el HTML ejecuta los siguientes comandos. La variable opcional `CHROME` permite indicar la ruta de Chromium.

```sh
mkdir -p pruebas
OUT=pruebas node verificacion/navegador.cjs
OUT=pruebas node verificacion/snia.cjs
node verificacion/cobertura.cjs
python3 verificacion/validar.py pruebas
node src/ficha.cjs
```

Para regenerar la integración del MOP y los casos antes de compilar, ejecuta `python3 src/integrar_snia.py` y luego `python3 src/auditar.py`. El libro adicional se crea con `python3 src/excel.py` y XlsxWriter. El control de los PDF del titular es opcional. Su salida ya está guardada en los CSV. Para repetirlo con los ZIP originales de [CEA_anexos.csv](datos/CEA_anexos.csv), guarda cada archivo con el nombre de la primera columna, sin extensión. Ejecuta `python3 src/cotejo_cea.py carpeta_de_archivos` con openpyxl y pdftotext instalados. El programa comprueba las huellas antes de leerlos.

La validación compara las 29 descargas con los datos de los filtros. El último comando regenera las dos fichas PDF, incluida la de San Enrique a partir de la versión para imprimir del HTML.

La rama `main` conserva código, datos y documentación. La rama `gh-pages` contiene los archivos de `public/` en su raíz. Una vez confirmado el contenido del sitio en `main`, se puede actualizar la publicación con `git subtree push --prefix=public origin gh-pages`.
