# Observatorio Los Bronces

[**Abrir el observatorio**](https://ache1312.github.io/losbronces/) · [Contraste con Reporte Mapocho en PDF](https://ache1312.github.io/losbronces/Contraste_Reporte_Mapocho.pdf) · [Datos y mapas en ZIP](https://ache1312.github.io/losbronces/datos.zip)

Edición independiente sobre la calidad del agua en la cuenca San Francisco–Mapocho–Maipo. **Corte del 26 de diciembre de 2026.** Cada fuente tiene su propia fecha de muestreo o publicación. Para indicaciones vigentes, consulta el [reporte oficial del Gobierno de Chile](https://www.gob.cl/reportemapocho/).

En el mapa puedes buscar una estación, revisar sus mediciones y compararlas con los antecedentes de otros años. La pestaña Vocerías reúne pasajes de prensa con minutaje, documentos y ocho contrastes con el reporte de Gobierno.

![Mapa de la cuenca y ficha de Los Almendros](public/vista.png)

## Consulta y descarga

- [Metodología, fuentes y limitaciones](METODOLOGIA.md) y [cambios de la versión 3](CAMBIOS.md).
- [Inventario de fuentes](datos/Inventario_documentos.csv), [registro de vocerías](datos/Vocerias.csv) y [contraste del reporte](datos/Contraste_Reporte_Mapocho.csv).
- [Mediciones de 2026](datos/Mediciones.csv), [históricos DGA](datos/Historico_DGA.csv), [referencias por uso](datos/Referencias_de_calidad.csv) y [capas GeoJSON](mapa/).

En **Descargar datos** puedes guardar el tablero completo en un HTML que funciona sin conexión. Los videos y documentos de terceros se consultan en sus sitios de origen.

## Reproducir la edición

Desde la raíz del repositorio, con Python 3.8 o posterior, ejecuta `python3 src/compilar.py` y luego `python3 verificacion/validar.py`. El sitio estático está en `public/`. La compilación del HTML y del ZIP no requiere servicios externos.

Para las pruebas de interfaz se usan Node, Playwright y Chromium. Ejecuta `node verificacion/navegador.cjs` y `node verificacion/cobertura.cjs`. Para regenerar el PDF después de revisar su texto, ejecuta `node src/ficha.cjs`.

La rama `main` conserva código, datos y documentación. La rama `gh-pages` contiene los archivos de `public/` en su raíz. Una vez confirmado el contenido del sitio en `main`, se puede actualizar la publicación con `git subtree push --prefix=public origin gh-pages`.
