// Serie editorial del Gobierno. Se conserva fuera de db.rows y de los ensayos del operador.
const sanEnriqueView = (() => {
  const series = db.seDaily,
    svg = $('seChart'),
    last = series.length - 1,
    firstPoint = series.findIndex((r) => r.tipo === 'Lectura puntual'),
    value = (i) => Number(series[i].manganeso_mg_L.replace(',', '.')),
    label = (i) => esc(series[i].manganeso_mg_L),
    day = (i) => date(series[i].fecha),
    peak = series.reduce((best, _, i) => (value(i) > value(best) ? i : best), 0);
  let start = 0, current = peak;
  const short = () => start === firstPoint;
  const when = (r) => r.hora_local_documentada ? ' · ' + esc(r.hora_local_documentada) : '';

  function buildDetails() {
    html('seEvidence', `
      <div><h3>25 al 30 de noviembre</h3>
        <p>En esos seis días hay 158 lecturas de manganeso disuelto. El máximo disponible de cada día coincide con el del gráfico al redondear. Faltan seis lecturas y el archivo termina el día 30 a las 17:00.</p>
        ${action('intake', 'Ver mediciones de noviembre ' + icon('arrow'), 'bare')}</div>
      <div><h3>1 al 22 de diciembre</h3>
        <p>Los 22 máximos vienen de las cifras escritas en el gráfico. El expediente D-100-2026 identifica una planilla al 19 de diciembre como reservada en el documento 60, foja 2762.</p>
        ${ref('SER60', 'Consultar el expediente')}</div>
      <div><h3>23 al 26 de diciembre</h3>
        <p>Las cuatro cifras coinciden con las comunicadas. El gráfico muestra 0,693 mg/L el 25. En la vocería de ese día se oye una unidad distinta.</p>
        ${action('contrast', 'Revisar las cuatro vocerías ' + icon('arrow'), 'bare', '1')}</div>`);
    html('seMethod', `
      <p><b>Cómo se hizo el gráfico.</b> Transcribimos las cifras impresas en el gráfico de Gob.cl, que identifica a Aguas Andinas como fuente. Redibujamos los datos con una escala proporcional que parte en cero. La lámina de X tiene nueve cifras escritas y coinciden con las del portal.</p>
      <p>La unidad mg/L significa miligramos por litro. El Gobierno no indica si el manganeso es total o disuelto. Por eso separamos la planilla del operador y dejamos el criterio de captación fuera del gráfico. Faltan el caudal simultáneo, los controles de calidad y el tiempo exigido bajo 0,6 mg/L.</p>
      <div class="inline">${ref('SE32','Gráfico oficial')} ${ref('S8','Reporte Mapocho')} ${link(series[0].publicacion_X,'Publicación en X')} ${ref('XG26','Lámina 6')} ${ref('SEA3','Planilla de noviembre (XLSX)')}</div>`);
    html('seRecent', series.slice(firstPoint).map((r, j) => {
      const i = firstPoint + j;
      return `<button data-se-date="${i}" aria-label="Ampliar el ${day(i)}, ${label(i)} mg/L">
        <b>${day(i)}</b><span>${esc(r.hora_local_documentada || 'Sin hora')}</span>
        <strong>${label(i)} mg/L</strong>${icon('right')}</button>`;
    }).join(''));
  }

  function updatePeriod() {
    const rows = series.slice(start), n = rows.length;
    $('seAll').setAttribute('aria-pressed', !short());
    $('seLast').setAttribute('aria-pressed', short());
    $('seCSV').querySelector('span').textContent = 'CSV · ' + n + ' días';
    $('seSummary').textContent = 'Ver tabla con las ' + n + ' cifras y su respaldo';
    html('seLegend', (short() ? '' : '<span class="se-bars">Máximo diario</span>') +
      '<span class="se-dots">Lectura puntual</span>' +
      (short() ? '<span>Escala de 0 a 1 mg/L</span>' : ''));
    html('seRows', rows.map((r, j) => {
      const i = j + start;
      const context = r.lecturas_Mn_A3
        ? 'Planilla · ' + r.lecturas_Mn_A3 + ' lecturas. Máximo disponible de ' +
          esc(r.max_Mn_disuelto_A3_mg_L) + ' mg/L a las ' + esc(r.hora_max_observado_A3) + '.'
        : i < firstPoint ? 'Gráfico oficial. Falta la planilla.' : link(r.fuente_previa, 'Vocería');
      return `<tr><td><button class="bare" data-se-date="${i}" aria-label="Ver ${day(i)} en el gráfico">${day(i)}</button></td>
          <td>${label(i)}</td><td>${esc(r.tipo)}${when(r)}<span>${context}</span></td></tr>`;
    }).join(''));
  }

  // Las dos vistas usan un eje lineal y conservan la coma y precisión de la etiqueta original.
  function graphic(w, h, start, current) {
    const zoom = start === firstPoint;
    const left = 32, right = w - 8, top = 32, bottom = h - 33,
      max = zoom ? 1 : 50, y = (v) => bottom - (bottom - top) * v / max,
      step = (right - left) / (series.length - start),
      x = (i) => left + (i - start + .5) * step;
    let s = '<text x="1" y="13">mg/L</text>';
    if (!zoom) {
      const change = x(firstPoint) - step / 2;
      s += `<rect x="${change}" y="${top}" width="${right - change}" height="${bottom - top}" fill="#eff5ff"/>
        <path d="M${change} ${top}V${bottom}" stroke="#7999bf" stroke-dasharray="4 4"/>`;
    }
    for (let j = 0; j <= 5; j++) {
      const v = j * max / 5;
      s += `<path d="M${left} ${y(v)}H${right}" stroke="${j === 0 ? '#92a7ae' : '#dce6e9'}"/>
        <text x="${left - 7}" y="${y(v) + 4}" text-anchor="end">${String(v).replace('.', ',')}</text>`;
    }
    const ticks = w < 660 ? [0,8,16,24,last] : [0,4,8,12,16,20,24,28,last];
    for (let i = start; i <= last; i++) {
      const cx = x(i), cy = y(value(i)), selected = i === current;
      if (selected) {
        const band = Math.min(step * .96, 78);
        s += `<rect x="${cx - band / 2}" y="${top - 5}" width="${band}" height="${bottom - top + 12}" fill="#ffeac1" rx="4"/>`;
      }
      if (i < firstPoint) {
        const width = Math.min(step * .69, 23);
        s += `<rect class="se-maximum" x="${cx - width/2}" y="${cy}" width="${width}" height="${bottom - cy}"
          rx="1.4" fill="${selected ? '#004f44' : '#087d70'}"/>`;
      } else {
        const r = zoom ? 6 : Math.min(step * .42, 5);
        s += `<circle class="se-instant" cx="${cx}" cy="${cy}" r="${r}" fill="#245db1" stroke="white" stroke-width="1.2"/>`;
      }
      if (zoom || i === peak)
        s += `<text x="${cx}" y="${cy - 13}" text-anchor="middle" class="se-tag">${label(i)}</text>`;
      if (zoom || ticks.includes(i)) {
        const align = !zoom && i === last ? 'end' : !zoom && i === 0 ? 'start' : 'middle';
        s += `<text data-day="${i}" x="${cx}" y="${bottom + 24}" text-anchor="${align}">${day(i)}</text>`;
      }
    }
    return {markup:s, left, step};
  }

  function draw() {
    const w = svg.clientWidth, h = svg.clientHeight;
    if (!w || !h) return;
    const {markup, left, step} = graphic(w, h, start, current);
    svg.innerHTML = markup;
    svg.onclick = (e) => {
      const slot = Math.floor((e.clientX - svg.getBoundingClientRect().left - left) / step);
      selectDay(e.target.hasAttribute('data-day') ? Number(e.target.dataset.day) : start + slot);
    };
  }

  function selectDay(i) {
    current = Math.max(start, Math.min(i, last));
    const r = series[current];
    const explanation = r.lecturas_Mn_A3
      ? 'Máximo disponible en la planilla de noviembre, ' + esc(r.max_Mn_disuelto_A3_mg_L) +
        ' mg/L a las ' + esc(r.hora_max_observado_A3) + '.'
      : current < firstPoint ? 'Gráfico oficial. Falta la planilla de diciembre.'
      : 'Gráfico oficial y vocería.' + (r.hora_local_documentada ? '' : ' Hora sin confirmar.');
    html('seValue', `<strong>${day(current)} · ${label(current)} mg/L</strong>
      <b>${esc(r.tipo)}${when(r)}</b><small>${explanation}</small>`);
    $('sePrev').disabled = current === start;
    $('seNext').disabled = current === last;
    for (const b of $('seRecent').children)
      b.setAttribute('aria-pressed', Number(b.dataset.seDate) === current);
    svg.setAttribute('aria-valuemin', start + 1);
    svg.setAttribute('aria-valuemax', last + 1);
    svg.setAttribute('aria-valuenow', current + 1);
    svg.setAttribute('aria-valuetext', day(current) + ', ' + label(current) + ' mg/L, ' + r.tipo + when(r));
    draw();
  }
  function showPeriod(offset, index) {
    start = offset;
    updatePeriod();
    selectDay(index);
  }

  buildDetails();
  // La ficha siempre contiene el período completo y sale también desde el HTML local.
  const pageURL = 'https://ache1312.github.io/losbronces/#san-enrique';
  const pdf = $('sePDF');
  if (location.protocol === 'file:') {
    pdf.textContent = 'Imprimir los 32 días';
    pdf.removeAttribute('download');
    pdf.onclick = (e) => {e.preventDefault(); window.print();};
  }
  html('seSheet', `
    <div class="sheet-brand">${document.querySelector('.brand svg').outerHTML}
      <b>Observatorio Los Bronces</b><span>26 de diciembre de 2026</span></div>
    <h1>Manganeso en San Enrique</h1>
    <p class="sheet-lead">Estos datos corresponden al agua del río Mapocho antes de tratarla. Para evaluar el agua que llega a las casas se necesitan los análisis de la red potable.</p>
    <div class="se-key"><span class="se-bars">Máximo del día · 25 nov al 22 dic</span><span class="se-dots">Lectura puntual · 23 al 26 dic</span></div>
    <svg viewBox="0 0 696 212" role="img" aria-label="Manganeso en el río, máximo de 47,7 miligramos por litro el 19 de diciembre">${graphic(696,212,0,peak).markup}</svg>
    <p class="sheet-caption">Cada valor está en miligramos por litro (mg/L). El mayor fue <b>${label(peak)} mg/L el 19 de diciembre a las 19:00</b>. Rehicimos el gráfico con escala proporcional usando las cifras escritas por el Gobierno.</p>
    <h2>¿Qué cambió el 23 de diciembre?</h2>
    <p>Hasta el 22, cada barra indica el valor más alto del día. Desde el 23 se publicó una lectura de un momento del día. El valor pudo ser más alto a otra hora.</p>
    <div class="sheet-points">${series.slice(firstPoint).map((r,j) =>
      `<div>${day(firstPoint+j)} · ${esc(r.hora_local_documentada || 'Sin hora')}<b>${label(firstPoint+j)} mg/L</b></div>`).join('')}</div>
    <div class="sheet-note"><b>El 26 a las 07:00, el valor informado superaba en 0,001 mg/L el criterio de captación.</b>
    El Gobierno indica que el nivel debe mantenerse bajo 0,6 mg/L para volver a captar agua. Una sola lectura no demuestra que se haya mantenido bajo ese valor.</div>
    <h2>¿Tenemos todas las mediciones?</h2>
    <p>Tenemos las 32 cifras del gráfico oficial. Entre el 25 y el 30 de noviembre, los seis máximos que se pueden calcular con la planilla disponible coinciden al redondear. Faltan las lecturas de cada hora de diciembre, el caudal y los controles de calidad.</p>
    <p class="sheet-caption">El gráfico atribuye los datos a Aguas Andinas. La planilla indica manganeso disuelto. El gráfico no precisa si informa manganeso total o disuelto.</p>
    <div class="sheet-links">${ref('SE32','Gráfico oficial')} ${ref('S8','Reporte Mapocho')} ${ref('SEA3','Planilla de noviembre')} ${link(pageURL,'Explorar los 32 días')}</div>
    <div class="sheet-end">Edición independiente · Corte al 26 de diciembre de 2026 <a href="${pageURL}">ache1312.github.io/losbronces/</a></div>`);

  $('sePrev').onclick = () => selectDay(current - 1);
  $('seNext').onclick = () => selectDay(current + 1);
  $('seLast').onclick = () => showPeriod(firstPoint, last);
  $('seAll').onclick = () => showPeriod(0, peak);
  $('seCSV').onclick = () => csv(short() ? 'San_Enrique_23_al_26_dic' : 'San_Enrique_32_dias', series.slice(start));
  $('san-enrique').addEventListener('click', (event) => {
    const b = event.target.closest('[data-se-date]');
    if (!b) return;
    const i = Number(b.dataset.seDate);
    if (b.closest('#seRecent')) showPeriod(firstPoint, i);
    else selectDay(i);
    svg.focus({preventScroll: true});
    if (svg.getBoundingClientRect().top < 0 || $('seValue').getBoundingClientRect().bottom > innerHeight)
      $('seHeading').scrollIntoView({block: 'start'});
  });
  svg.onkeydown = (event) => {
    const move = {ArrowLeft: current - 1, ArrowDown: current - 1, ArrowRight: current + 1,
      ArrowUp: current + 1, Home: start, End: last};
    if (Object.hasOwn(move, event.key)) {
      event.preventDefault();
      selectDay(move[event.key]);
    }
  };
  new ResizeObserver(draw).observe(svg);
  return function openSanEnrique() {
    showPeriod(0, peak);
    $('seTitle').focus({preventScroll: true});
  };
})();
