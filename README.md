# Observatorio Los Bronces · v3.1

[**Abrir el observatorio**](https://ache1312.github.io/losbronces/) · [Contraste con Reporte Mapocho en PDF](https://ache1312.github.io/losbronces/Contraste_Reporte_Mapocho.pdf) · [Datos y mapas en ZIP](https://ache1312.github.io/losbronces/datos.zip)

Edición independiente sobre la calidad del agua en la cuenca San Francisco–Mapocho–Maipo. **Corte del 26 de diciembre de 2026.** Cada fuente tiene su propia fecha de muestreo o publicación. Para indicaciones vigentes, consulta el [reporte oficial del Gobierno de Chile](https://www.gob.cl/reportemapocho/).

En el mapa puedes buscar una estación, revisar sus mediciones y compararlas con los antecedentes de otros años. La pestaña Vocerías reúne pasajes de prensa con minutaje, documentos y ocho contrastes con el reporte de Gobierno.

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
node verificacion/cobertura.cjs
python3 verificacion/validar.py pruebas
node src/ficha.cjs
```

La validación compara las 21 descargas con los datos de los filtros. El último comando regenera las dos fichas PDF, incluida la de San Enrique a partir de la versión para imprimir del HTML.

La rama `main` conserva código, datos y documentación. La rama `gh-pages` contiene los archivos de `public/` en su raíz. Una vez confirmado el contenido del sitio en `main`, se puede actualizar la publicación con `git subtree push --prefix=public origin gh-pages`.
