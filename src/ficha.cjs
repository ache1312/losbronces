// Regenera la ficha independiente con Node y Playwright, sin llamadas de red.
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path');
const src = __dirname,
  base = path.dirname(src),
  read = (x) => fs.readFileSync(path.join(src, x), 'utf8');
const d = JSON.parse(read('../datos/Base_completa.json')),
  S = Object.fromEntries(d.sources.map((r) => [r.id, r.url]));
const logo = read('index.html').match(/<svg .*?<\/svg>/)[0];
const info = [
  [
    'Agua de la llave',
    '2.402 análisis',
    'La SISS informó suministro normal y ausencia de incumplimientos en Lo Barnechea, Vitacura y Las Condes.',
    'Al sumar los 51 recuentos diarios de Minsal se obtienen 556 muestras del 1 de noviembre al 21 de diciembre. Una muestra admite varios análisis. Sin el detalle de los 2.402 análisis no se pueden reconciliar las cifras.',
    'S9|Minsal y SISS|S10|Fiscalización',
  ],
  [
    'Captación San Enrique',
    '0,601 mg/L',
    'El balance del 26 informa ese valor de manganeso a las 07:00, en agua cruda. La operación requiere un valor sostenido bajo 0,6 mg/L.',
    'El gráfico muestra 28 máximos diarios hasta el 22 de diciembre. Desde el 23 publica cuatro lecturas puntuales. Seis máximos coinciden al redondear con la planilla de noviembre. Falta la serie de diciembre con caudal y controles de calidad.',
    'SE32|Gráfico oficial|Y7|Balance · 04:42|SEA3|Planilla de noviembre',
  ],
  [
    'Muestreo de la DGA',
    '14 campañas',
    'El Gobierno reporta 14 campañas al 25 de diciembre. La DGA había informado 13 al día 22.',
    'Los 29 informes del índice seleccionado tienen muestras hasta el 17 de diciembre. Ocho se rotularon como derrame, dos como seguimiento y 19 como regulares. Falta identificar qué informes corresponden a cada campaña.',
    'S4|DGA · 22 dic|S2|Índice de ensayos',
  ],
  [
    'Río y canales',
    'Recomendación general',
    'La autoridad desaconseja el contacto con el San Francisco, el Mapocho y sus canales, y el uso de esas aguas para preparar alimentos o beber.',
    'El portal presenta estas indicaciones como generales para los cauces. Los resultados puntuales no describen todo el río ni el agua tratada que llega a una vivienda.',
    'S8|Indicaciones de Gobierno|S1|Laboratorio DGA',
  ],
  [
    'Riego',
    '19 bocatomas',
    'Se informó una reapertura general la noche del 25. El sitio mantiene la indicación de evitar el riego y lavado de productos con aguas afectadas.',
    'La RE 2425 del 19 ordenó el cierre desde la notificación. Mallarauco tuvo autorización comunicada el 24. Faltan los actos individuales, avisos, maniobras efectivas y caudales por obra. La reapertura por sí sola no certifica la calidad del agua de un predio.',
    'P31|RE 2425|S14|Mallarauco|Y7|Balance · 05:18',
  ],
  [
    'Venta de lechugas',
    'Una excepción',
    'En el clip de T13, Daniel Mas anuncia el levantamiento de la restricción de venta y la continuidad del muestreo. El portal diferencia fuentes de riego.',
    'En la transmisión completa del 26, May Chomali precisa que hay una excepción para un predio, a la espera de contramuestra. No se verificó una resolución individual ni la causa del hallazgo.',
    'V1|T13 · 01:01|Y7|Salud · 20:10',
  ],
  [
    'Descarga al estero',
    '24 y 25 de diciembre',
    'El Gobierno informó que no se registraron derrames al estero en esas dos fechas y que se preveía retirar solución del tranque.',
    'La vocería del 26 también menciona filtraciones residuales. Pueden corresponder a procesos o lugares distintos. Faltan registros horarios para comprobar el flujo y el retiro efectivo.',
    'Y7|Balance · 06:21|S6|Medidas SMA',
  ],
  [
    'Operación de la faena',
    'Clausura temporal',
    'El reporte describe una clausura de la actividad productiva con excepciones para mitigación y estabilidad del tranque.',
    'La medida de Sernageomin y la paralización de la SMA tienen alcances propios. Una formulación de cargos tampoco equivale a una sanción firme. Falta comprobar la ejecución continua en terreno.',
    'S21|Gobierno|s538|SMA|S7|Cargos',
  ],
];
function ref(k, label) {
  const mark = label.match(/(\d+):(\d+)/),
    time = k === 'Y7' && mark ? '&t=' + (+mark[1] * 60 + Number(mark[2])) + 's' : '';
  return '<a href="' + S[k] + time + '">' + label + ' ↗</a>';
}
function section([title, n, a, b, keys], i) {
  const id = keys.split('|'),
    links = [];
  for (let j = 0; j < id.length; j += 2) links.push(ref(id[j], id[j + 1]));
  return (
    '<section><div class="side"><i>0' +
    (i + 1) +
    '</i><h2>' +
    title +
    '</h2><b>' +
    n +
    '</b></div><div><p>' +
    a +
    '</p><p><strong>Contraste</strong> · ' +
    b +
    '</p><div class="links">' +
    links.join(' &nbsp; ') +
    '</div></div></section>'
  );
}
const css = `@page{margin:0;size:A4}
*{box-sizing:border-box}body{font:14.5px/1.45 Arial,sans-serif;color:#19333e;margin:0;print-color-adjust:exact}
article{width:210mm;height:296.5mm;padding:13mm 15mm 10mm;display:flex;flex-direction:column;break-after:page}article:last-child{break-after:auto}
header,footer{display:flex;align-items:center;gap:11px;color:#526875}header b{color:#18303b;font-size:17px;letter-spacing:-.5px}
header span,footer span{margin-left:auto}header span{color:#086759;font-weight:680}
h1,h2,p{margin:0}h1{font-size:33px;font-weight:760;line-height:1.14;letter-spacing:-1.3px;margin:24px 0 9px}h2{font-size:18px;line-height:1.22;letter-spacing:-.35px;margin:8px 0}
.lead{font-size:15px;color:#3c5665;margin-bottom:18px}a{color:#096756;font-weight:650;text-underline-offset:3px;text-decoration-thickness:1px}
section{display:grid;grid-template-columns:25% 1fr;column-gap:22px;border-top:1px solid #cfdbde;padding:16px 0;flex:1;align-content:center}
section b{color:#076858;font-weight:690}
i{font-size:12px;font-style:normal;letter-spacing:1px;color:#586e7a;font-weight:670}
section p+p{margin-top:5px}.links{font-size:13px;margin-top:6px}
aside{font-size:13.5px;background:#e6f5ef;padding:14px 17px;border-radius:10px}footer{margin-top:17px;font-size:12px}`;
const page = (i) =>
  '<article><header>' +
  logo +
  '<b>Observatorio Los Bronces</b><span>Corte al 26 dic 2026</span></header><h1>' +
  (i ? 'Riego, alimentos y faena' : 'El Reporte Mapocho, en contexto') +
  '</h1><p class="lead">' +
  (i
    ? 'Las decisiones administrativas y la operación de cada obra requieren respaldos distintos. Revisión del ' +
      ref('S8', 'reporte oficial') +
      ' y de las vocerías del Gobierno.'
    : 'Comparamos el ' +
      ref('S8', 'reporte de Gobierno') +
      ' con ensayos, actos administrativos y vocerías. La red distribuye agua tratada. El río y las captaciones se evalúan por separado.') +
  '</p>' +
  info
    .slice(4 * i, 4 * i + 4)
    .map((r, j) => section(r, j + 4 * i))
    .join('') +
  '<aside>' +
  (i
    ? '<strong>Otro dato que sigue abierto.</strong> En P3/M3 del Maipo el 20 dic, PUCV informó 0,764 mg/L y UPLA 0,098 mg/L de cobre total. La referencia de riego es 0,20 mg/L. La diferencia requiere revisión. ' +
      ref('S23', 'Informe preliminar') +
      ' · ' +
      ref('N1', 'Tabla de riego')
    : '<strong>Antes de tomar decisiones</strong>, revisa las indicaciones vigentes de la autoridad. Esta ficha resume los antecedentes disponibles en la fecha de corte. Salud Responde · 600 360 7777.') +
  '</aside><footer>Edición independiente · Fuentes enlazadas en cada sección<span>' +
  (i + 1) +
  ' / 2</span></footer></article>';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, headless: true });
  try {
    const p = await b.newPage({ offline: true });
    await p.setContent(
      '<!doctype html><html lang="es-CL"><title>Los Bronces · Contraste del Reporte Mapocho</title><style>' +
        css +
        '</style><body>' +
        page(0) +
        page(1) +
        '</body></html>',
    );
    await p.evaluate(() => document.fonts.ready);
    console.log(
      'Desborde de página',
      await p.evaluate(() =>
        [...document.querySelectorAll('article')].map((a) => a.scrollHeight - a.clientHeight),
      ),
    );
    await p.pdf({
      path: path.join(base, 'public', 'Contraste_Reporte_Mapocho.pdf'),
      printBackground: true,
      preferCSSPageSize: true,
      tagged: true,
    });
    // La segunda ficha reutiliza la vista de impresión del HTML autocontenido.
    await p.goto(require('url').pathToFileURL(path.join(base, 'public', 'index.html')).href + '#san-enrique');
    await p.emulateMedia({media:'print'});
    await p.evaluate(() => document.fonts.ready);
    await p.locator('#seSheet').waitFor({state:'visible'});
    const height = await p.locator('#seSheet').evaluate(el => el.scrollHeight);
    if (height > 1030) throw Error('Ficha San Enrique excede una página A4 (' + height + ' px)');
    await p.pdf({
      path: path.join(base, 'public', 'San_Enrique_32_dias.pdf'),
      printBackground: true, preferCSSPageSize: true, tagged: true,
    });
  } finally {
    await b.close();
  }
})();
