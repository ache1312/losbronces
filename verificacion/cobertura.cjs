// Recorrido exhaustivo de fichas locales y reglas de compatibilidad
const { chromium } = require('playwright');
const assert = require('assert/strict'),
  path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  try {
    const p = await b.newPage({ offline: true, locale: 'es-CL', reducedMotion: 'reduce' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(
      require('url').pathToFileURL(path.resolve(__dirname, '..', 'public', 'index.html')).href,
    );
    const test = await p.evaluate(() => {
      const bad = [],
        found = [],
        order = Object.keys(P);
      let count = 0;
      for (let id of order) {
        selected = id;
        const set = all.filter((r) => r.punto_id === id);
        param = set[0]?.codigo || '';
        inspector();
        pointInfo(id);
        if (!$('inspector').textContent.includes(P[id].n) || $('dialogTitle').textContent !== P[id].n)
          bad.push(id);
        closeDialog();
        if (!set.length && P[id].type !== 'Obra') bad.push(id);
        for (let r of set)
          for (const [u] of usages) {
            count++;
            const [line, msg] = testUse(r, u);
            if (!msg) bad.push([u, r.id]);
            if (!line) continue;
            if (
              line.codigo !== r.codigo ||
              line.unidad !== r.unidad ||
              line.fraccion !== r.fraccion ||
              line.referencia !== u ||
              !line.linea_admisible
            )
              bad.push(r.id);
            if (line.uso === 'Riego' && !['Río o estero', 'Canal'].includes(r.matriz)) bad.push(r.id);
            if (line.uso === 'Consumo' && r.matriz !== 'Red potable') bad.push(r.id);
            if (!found.includes(line.referencia)) found.push(line.referencia);
          }
      }
      return { bad, found, count, points: order.length };
    });
    assert.deepEqual(test.bad, []);
    assert.equal(test.points, 93);
    assert.equal(test.count, 32431);
    console.log(
      'OK',
      test.points,
      'fichas y',
      test.count,
      'combinaciones de fila y uso. Con línea compatible en al menos una fila',
      test.found,
    );
    for (let w of [320, 375, 430, 768, 1024, 1440]) {
      await p.setViewportSize({ width: w, height: 900 });
      for (let k of ['mapa', 'mediciones', 'san-enrique', 'snia', 'discrepancias', 'historicos', 'vocerias', 'fuentes']) {
        await p.evaluate((v) => {
          location.hash = v;
        }, k);
        await p.waitForFunction((v) => !document.getElementById(v).hidden, k);
        if (k === 'san-enrique') {
          await p.evaluate(() => {document.getElementById('seTable').open = true;});
          const labels = await p.locator('#seChart [data-day]').evaluateAll(nodes =>
            nodes.map(n => ({left:n.getBoundingClientRect().left, right:n.getBoundingClientRect().right})));
          assert(labels.length >= 5 && labels.every((a,i) => i===0 || a.left > labels[i-1].right),
            'Fechas superpuestas en ' + w);
        }
        const offset = await p.evaluate(() => document.body.scrollWidth - innerWidth);
        assert(offset < 2, 'Desborde ' + k + ' ' + w + ' en ' + offset + ' px');
      }
    }
    assert.deepEqual(errors, []);
    console.log('OK · ocho vistas sin desborde horizontal a 320, 375, 430, 768, 1024 y 1.440 px.');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
