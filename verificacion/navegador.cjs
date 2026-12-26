// Prueba de aceptación. Ejecutar con Node y Playwright en la raíz del paquete.
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path'),
  assert = require('assert/strict');
const file = require('url').pathToFileURL(
  path.resolve(__dirname, '..', 'public', 'index.html'),
).href;
const dir = process.env.OUT || __dirname;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, headless: true });
  try {
    for (let w of [1366, 360, 390]) {
      const phone = w < 600,
        ctx = await b.newContext({
          viewport: { width: w, height: phone ? 844 : 920 },
          isMobile: phone,
          hasTouch: phone,
          locale: 'es-CL',
          acceptDownloads: true,
          offline: true,
          reducedMotion: 'reduce',
        }),
        p = await ctx.newPage(),
        errors = [],
        network = [];
      p.setDefaultTimeout(4500);
      p.on('pageerror', (r) => errors.push(r.message));
      p.on('request', (r) => {
        if (/^https?:/.test(r.url())) network.push(r.url());
      });
      const act = async (sel) => {
        const l = p.locator(sel).first();
        if (phone) await l.tap();
        else await l.click();
      };
      const view = async (k) => {
        await act('nav [href="#' + k + '"]');
        await p.locator('#' + k).waitFor({ state: 'visible' });
      };
      const capture = async (k) => {
        if (w !== 360) await p.screenshot({ path: path.join(dir, k + w + '.png') });
      };
      const width = async (k) =>
        assert(
          await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
          'Desborde en ' + k + ' ' + w,
        );
      const next = async (k) => {
        await p.locator('#' + k).waitFor({ state: 'visible' });
        await width(k);
      };
      const sel = async (k, v) => {
        if (phone && (await p.locator('#' + k).isHidden()) && (await p.locator('#expand').count()))
          await act('#expand');
        await p.selectOption('#' + k, v);
        await p.waitForTimeout(30);
      };
      const download = async (k, file) => {
        const wait = p.waitForEvent('download');
        await act(k);
        const item = await wait;
        await item.saveAs(path.join(dir, file + w + '.csv'));
      };
      await p.goto(file);
      await p.waitForTimeout(230);
      await width('mapa');
      await capture('mapa');
      assert.equal(await p.locator('[data-point]').count(), 44);
      await act('[data-action="layers"]');
      await act('[data-layer="Obra"]');
      assert.equal(await p.locator('[data-point]').count(), 29);
      await act('[data-layer="Obra"]');
      await act('[data-layer="CEA"]');
      await act('[data-layer="Captación"]');
      assert.equal(await p.locator('[data-point]').count(), 62);
      await act('[data-layer="CEA"]');
      await act('[data-layer="Captación"]');
      await act('#modalBody [data-action="close"]');
      await act('[data-action="search"]');
      await p.fill('#loc', 'San Enrique');
      await act('[data-action="choose"][data-value="SE"]');
      await p.waitForTimeout(150);
      assert.equal(await p.inputValue('#param'), 'Mn-d');
      assert(!(await p.locator('#inspector .rule').count()));
      await act('#inspector [data-action="sanEnrique"]');
      await next('san-enrique');
      assert.equal(await p.locator('#seChart .se-maximum').count(),28);
      assert.equal(await p.locator('#seChart .se-instant').count(),4);
      assert.match(await p.innerText('#seValue'), /19 dic · 47,7 mg\/L/);
      assert.match(await p.innerText('#seValue'), /19:00/);
      await capture('sanenrique');
      await download('#seCSV','se32');
      await act('#seChart [data-day="0"]');
      assert.match(await p.innerText('#seValue'), /1,824 mg\/L/);
      assert(await p.isDisabled('#sePrev'));
      await act('#seNext');
      assert.match(await p.innerText('#seValue'), /26 nov/);
      await p.locator('#seChart').press('End');
      assert.match(await p.innerText('#seValue'), /26 dic · 0,601/);
      await p.locator('#seChart').press('ArrowLeft');
      assert.match(await p.innerText('#seValue'), /25 dic · 0,693/);
      await act('#seLast');
      assert.equal(await p.locator('#seChart .se-maximum').count(),0);
      assert.deepEqual(await p.locator('#seChart .se-tag').allTextContents(),['0,95','0,83','0,693','0,601']);
      assert(await p.isDisabled('#seNext'));
      await capture('sanenrique4');
      await download('#seCSV','se4');
      await act('#seRecent [data-se-date="28"]');
      assert.match(await p.innerText('#seValue'), /Lectura puntual · 07:00/);
      await act('#seSummary');
      assert.equal(await p.locator('#seRows tr').count(),4);
      await act('#seAll');
      assert.equal(await p.locator('#seRows tr').count(),32);
      await act('#seRows [data-se-date="27"]');
      assert.match(await p.innerText('#seValue'),/22 dic · 1,6/);
      await act('#seNext');
      assert.match(await p.innerText('#seValue'),/23 dic · 0,95/);
      await act('#seEvidence [data-action="intake"]');
      await next('mediciones');
      assert.equal(await p.inputValue('#f-punto_id'),'SE');
      assert.equal(await p.inputValue('#f-codigo'),'Mn-d');
      assert.match(await p.innerText('#tableout h2'),/176/);
      assert.equal(await p.locator('#analysis .rule').count(),0);
      await view('mapa');
      await act('.brief [data-action="sanEnrique"]');
      await next('san-enrique');
      await act('header [data-action="download"]');
      await download('#modalBody [data-value="seDaily"]','sefull');
      await p.keyboard.press('Escape');
      await view('mapa');
      await act('[data-action="home"]');
      await p.waitForTimeout(50);
      const pos = await p.locator('[data-point="05722002-3"] .halo').boundingBox();
      if (phone) await p.touchscreen.tap(pos.x + pos.width / 2, pos.y + pos.height / 2);
      else await p.mouse.click(pos.x + pos.width / 2, pos.y + pos.height / 2);
      await p.waitForTimeout(130);
      assert.equal(await p.inputValue('#param'), 'Mn');
      assert.match(await p.locator('#inspector').innerText(), /1,180/);
      await act('[data-action="filtered"]');
      await next('mediciones');
      assert.equal(await p.inputValue('#f-punto_id'), '05722002-3');
      assert.equal(await p.locator('#tableout tbody tr').count(), 3);
      assert.match(await p.locator('#analysis').innerText(), /0,20/);
      await download('#tableout [data-action="csv"]', 'almendros');
      await sel('f-usage', 'FAO');
      assert.equal(await p.locator('#analysis .rule').count(), 0);
      await sel('f-usage', 'NCh409/1');
      assert.equal(await p.locator('#analysis .rule').count(), 0);
      await sel('f-usage', 'DS 53 · Maipo');
      assert.match(await p.locator('#analysis').innerText(), /no incluye/);
      await sel('f-usage', 'NCh1333');
      await sel('f-codigo', 'Cu-d');
      assert.equal(await p.locator('#analysis .rule').count(), 0);
      await act('#analysis [data-action="historic"]');
      await next('historicos');
      assert.match(await p.locator('#history').innerText(), /Sin serie/);
      await sel('h-c', '8281');
      assert.match(await p.locator('#histRows h2').innerText(), /77 registros/);
      await sel('h-m', '12');
      assert.equal(await p.locator('#histRows tbody tr').count(), 3);
      await capture('historico');
      await download('#histRows [data-action="csv"]', 'hist');
      await view('mapa');
      await act('#quick [data-action="contrast"]');
      assert.equal(await p.locator('#modalBody .source').count(), 4);
      await p.keyboard.press('Escape');
      await act('[data-action="maipo"]');
      await next('mediciones');
      assert.equal(await p.inputValue('#f-punto_id'), 'P3');
      assert.deepEqual(await p.locator('#analysis .value').allTextContents(), ['0,764', '0,098']);
      await capture('maipo');
      await download('#tableout [data-action="csv"]', 'p3');
      await sel('f-laboratorio', 'UPLA');
      assert.equal(await p.locator('#tableout tbody tr').count(), 1);
      await sel('f-punto_id', 'P2');
      assert.equal(await p.locator('#analysis .rule').count(), 0);
      await sel('f-punto_id', 'RED');
      await sel('f-codigo', 'Mn');
      assert.match(await p.locator('#analysis').innerText(), /0,10/);
      await sel('f-usage', 'OMS');
      assert.match(await p.locator('#analysis').innerText(), /0,08/);
      await sel('f-usage', 'NCh1333');
      assert.equal(await p.locator('#analysis .rule').count(), 0);
      await act('[data-action="reset"]');
      assert.match(await p.locator('#tableout h2').innerText(), /4.633/);
      await sel('f-estado', 'censurado');
      assert.match(await p.locator('#tableout tbody').innerText(), /</);
      await download('#tableout [data-action="csv"]', 'limites');
      await act('#tableout [data-action="row"]');
      await p.locator('#dialog[open]').waitFor();
      await p.keyboard.press('Escape');
      await view('vocerias');
      assert.equal(await p.locator('#voices article').count(), 8);
      await capture('reporte');
      for (let k of ['prensa', 'cronologia', 'bocatomas', 'eco']) {
        await act('#voiceTabs [data-value="' + k + '"]');
        await width(k);
        if (k === 'prensa') {
          await act('#voices [data-action="t13"]');
          assert.equal(await p.locator('#voices article').count(), 5);
          await capture('clip');
        }
      }
      await view('fuentes');
      await width('inventario');
      await act('#sourceTabs [data-value="referencias"]');
      await sel('rf', 'DS 53 · Maipo');
      await sel('ra', 'MA-2');
      assert.equal(await p.locator('#sources tbody tr').count(), 12);
      for (let k of ['metodo', 'informes']) {
        await act('#sourceTabs [data-value="' + k + '"]');
        await width(k);
      }
      await view('mapa');
      await act('[data-action="pending"]');
      assert.equal(await p.locator('#found button').count(), 31);
      await p.keyboard.press('Escape');
      await act('.brief [data-action="red"]');
      await act('#modalBody [data-action="drinking"]');
      await next('mediciones');
      assert.equal(await p.inputValue('#f-punto_id'), 'RED');
      assert.deepEqual(errors, []);
      assert.deepEqual(network, []);
      console.log(
        'OK',
        w,
        phone ? 'táctil' : 'ratón',
        '· sin peticiones de red · navegación, mapa, series, referencias, fichas y descargas',
      );
      await ctx.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
