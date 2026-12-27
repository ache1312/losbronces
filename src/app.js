'use strict';
// Vista sin dependencias de red. No interpolar datos externos sin escape.
const $ = (id) => document.getElementById(id),
  db = JSON.parse($('dataset').textContent);
const P = Object.fromEntries(db.points.map((p) => [p.id, p])),
  S = Object.fromEntries(db.sources.map((s) => [s.id, s]));
const LA = '05722002-3',
  all = db.rows,
  months = 'ene feb mar abr may jun jul ago sept oct nov dic'.split(' ');
const esc = (x) =>
  String(x ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
const norm = (x) =>
  String(x ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
const fmt = (x, d = 0) =>
    Number(x).toLocaleString('es-CL', { minimumFractionDigits: d, maximumFractionDigits: 8 }),
  unique = (a) => [...new Set(a)],
  sort = (a) => a.sort((x, y) => x.localeCompare(y, 'es')),
  date = (s, year = false) =>
    s
      ? Number(s.slice(8, 10)) + ' ' + months[+s.slice(5, 7) - 1] + (year ? ' ' + s.slice(0, 4) : '')
      : 'Sin fecha';
const link = (u, t) =>
    /^https?:\/\//.test(u)
      ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)} ↗</a>`
      : esc(t),
  ref = (k, t) => link(S[k]?.url, t || S[k]?.titulo || k);
const action = (key, t, cl = 'secondary', v = '') =>
  `<button class="${cl}" data-action="${key}" data-value="${esc(v)}">${t}</button>`;
const html = (id, str) => {
    $(id).innerHTML = str;
  },
  message = (t) => `<div class="note">${t}</div>`,
  status = (t) =>
    `<span class="pill ${t === 'No verificado' ? 'ochre' : t === 'Anunciado' || t === 'Modelado' ? 'blue' : 'mint'}">${esc(t)}</span>`;
const path = {
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6M9 3v15M15 6v15',
  chart: 'M3 3v18h18M8 16v-4M13 16V5M18 16V9',
  history: 'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5M12 7v5l4 2',
  mic: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8',
  file: 'M5 3h9l5 5v13H5ZM14 3v6h5M9 13h6M9 17h6',
  download: 'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5',
  calendar: 'M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16m-12 5h2m4 0h2',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.1',
  tap: 'M3 7v9m0-6h5l2-2h5l2 2h1a3 3 0 0 1 3 3v2h-5v-1h-1l-1 2h-4l-2-2H3m9-6V4M9 4h6M18.5 18q-3 4 0 4t0-4',
  right: 'm9 5 7 7-7 7',
  left: 'm15 5-7 7 7 7',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  waves: 'M2 6q3-3 6 0t6 0 7 0M2 12q3-3 6 0t6 0 7 0M2 18q3-3 6 0t6 0 7 0',
  plant: 'M12 21v-6Q3 15 3 6q9 0 9 9M12 12Q12 3 21 3q0 9-9 9M5 21h14',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  layers: 'm2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  fit: 'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
  x: 'M6 6l12 12M6 18 18 6',
  pin: 'M20 10q0 5-8 12-8-7-8-12a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  compare: 'M3 7h17M16 3l4 4-4 4M21 17H4l4-4M4 17l4 4',
  flask: 'M9 3h6m-5 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8',
  play: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 8v8l6-4Z',
};
const icon = (k) =>
  `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path[k]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
const views = [
  ['mapa', 'Mapa', 'map'],
  ['mediciones', 'Mediciones', 'chart'],
  ['historicos', 'Históricos', 'history'],
  ['vocerias', 'Vocerías', 'mic'],
  ['fuentes', 'Fuentes', 'file'],
];
html('nav', views.map(([k, t, i]) => `<a href="#${k}">${icon(i)}${t}</a>`).join(''));
const select = (id, title, pairs, value, blank = '', cl = '') =>
  `<label class="${cl}">${title}<select id="${id}">${(blank ? [['', blank], ...pairs] : pairs)
    .map((p) => {
      const [v, t] = Array.isArray(p) ? p : [p, p];
      return `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(t)}</option>`;
    })
    .join('')}</select></label>`;
const field = (id, title, type, value = '', placeholder = '', cl = '') =>
  `<label class="${cl}">${title}<input id="${id}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}"></label>`;
const line = (k, title, desc, i, val = '') =>
  action(
    k,
    `${i ? '<span class="round">' + icon(i) + '</span>' : ''}<span>${esc(title)}<small>${esc(desc)}</small></span><span class="tail">${icon('right')}</span>`,
    'listline',
    val,
  );
const pairs = (obj) =>
  `<dl>${Object.entries(obj)
    .map(([k, v]) =>
      v !== undefined && v !== null && v !== '' ? `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>` : '',
    )
    .join('')}</dl>`;
function modal(title, content) {
  $('dialogTitle').textContent = title;
  html('modalBody', content);
  if (!$('dialog').open) $('dialog').showModal();
  $('dialog').scrollTop = 0;
}
function closeDialog() {
  if ($('dialog').open) $('dialog').close();
}
$('dialog').addEventListener('click', (e) => {
  if (e.target === $('dialog') && e.clientY < $('dialog').getBoundingClientRect().top) closeDialog();
});
function file(name, str, mime = 'text/csv;charset=utf-8') {
  const u = URL.createObjectURL(new Blob([str], { type: mime })),
    a = document.createElement('a');
  a.href = u;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 20000);
}
function csv(name, data) {
  if (!data.length) return;
  const cols = unique(data.flatMap((r) => Object.keys(r))),
    cell = (x) => '"' + String(x ?? '').replaceAll('"', '""') + '"';
  file(
    name + '.csv',
    '\ufeff' +
      [cols.join(';'), ...data.map((r) => cols.map((k) => cell(r[k])).join(';'))].join('\r\n') +
      '\r\n',
  );
}
let page = 'mapa',
  vt = 'contraste',
  st = 'inventario',
  index = 0,
  hi = 0,
  vi = 0,
  si = 0;
function route() {
  const hash = location.hash.slice(1).split('/')[0];
  if (hash === 'contenido') {
    $('contenido').focus();
    return;
  }
  page = views.some(([k]) => hash === k) || ['san-enrique','snia','discrepancias'].includes(hash) ? hash : 'mapa';
  const inSanEnrique = page === 'san-enrique';
  $('san-enrique').hidden = !inSanEnrique;
  $('discrepancias').hidden = page !== 'discrepancias';
  $('snia').hidden = page !== 'snia';
  for (const [k] of views) {
    $(k).hidden = page !== k;
    const l = document.querySelector('nav a[href="#' + k + '"]');
    if (k === (inSanEnrique || page === 'snia' || page === 'discrepancias' ? 'mediciones' : page)) l.setAttribute('aria-current', 'page');
    else l.removeAttribute('aria-current');
  }
  closeDialog();
  ({
    mapa: () => {
      drawMap();
      inspector();
    },
    historicos: historyView,
    mediciones: measureView,
    'san-enrique': sanEnriqueView,
    snia: sn.open,
    discrepancias: discrepancies,
    vocerias: voiceView,
    fuentes: sourceView,
  })[page]();
  window.scrollTo(0, 0);
}
function go(k) {
  closeDialog();
  if (location.hash === '#' + k) route();
  else location.hash = k;
}
window.addEventListener('hashchange', route);
const pending = db.points.filter((p) => p.x == null),
  layerNames = {
    DGA: 'Estaciones DGA',
    Obra: 'Bocatomas',
    rivers: 'Ríos',
    CEA: 'Puntos CEA',
    Captación: 'San Enrique',
    SNIA: 'Visor MOP',
  },
  layers = { DGA: true, Obra: true, rivers: true, CEA: false, Captación: false, SNIA: false };
const sym = (k) => `<i class="sym ${k}"></i>`;
let selected = LA,
  param = 'Mn',
  zoom = 1,
  cx,
  cy,
  scale = 1;
const xy = ([x, y]) => [
  (((x + 180) / 360) * 1024 - 306) * 256,
  ((1 - Math.asinh(Math.tan((y * Math.PI) / 180)) / Math.PI) * 512 - 611) * 256,
];
const geopath = (lines) =>
  lines
    .map(
      (l) =>
        'M' +
        l
          .map((q) =>
            xy(q)
              .map((x) => x.toFixed(2))
              .join(','),
          )
          .join('L'),
    )
    .join('');
const coast = 'data:image/webp;base64,@@DEM@@',
  rivers = geopath(db.rivers.flatMap((r) => r.p)),
  land = geopath(db.land.ciudad),
  roads = geopath(db.land.roads);
function home() {
  [cx, cy] = xy([-70.895, -33.464]);
  zoom = 1;
}
home();
function drawMap() {
  const w = $('surface').clientWidth,
    h = $('surface').clientHeight;
  if (!w || !h) return;
  mapEl.style.touchAction = zoom > 1 ? 'none' : 'pan-y';
  scale = Math.min(w / 1310, (h - 52) / 670) * zoom;
  const dx = w / 2 - cx * scale,
    dy = (h + (innerWidth <= 760 ? 4 : 28)) / 2 - cy * scale;
  const at = (x, y) => {
    let [a, b] = xy([x, y]);
    return [dx + a * scale, dy + b * scale];
  };
  const narrow = w < 510;
  let svg = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><g transform="translate(${dx} ${dy}) scale(${scale})"><image width="2048" height="1280" href="${coast}"/><path d="${land}" fill="#d0d7d3" opacity=".82"/><path d="${roads}" fill="none" stroke="white" stroke-width="${1.4 / scale}" opacity=".96"/>${layers.rivers ? `<path d="${rivers}" fill="none" stroke="#e9fbff" stroke-linejoin="round" stroke-width="${(narrow ? 3.4 : 5.2) / scale}"/><path d="${rivers}" fill="none" stroke="#298ad0" stroke-linecap="round" stroke-linejoin="round" stroke-width="${(narrow ? 1.9 : 2.7) / scale}"/>` : ''}</g>`;
  function label(str, x, y, size, angle = 0, style = 'city') {
    let [a, b] = at(x, y);
    if (a < 0 || b < 0 || a > w || b > h) return;
    const water = style === 'river';
    svg += `<text transform="translate(${a} ${b}) rotate(${angle})" font-size="${size * (narrow ? 0.84 : 1)}" font-style="${water ? 'italic' : 'normal'}" fill="${water ? '#12669c' : style === 'city' ? '#374c4d' : '#64715e'}" letter-spacing="${style === 'area' ? 2 : 0.1}" font-weight="${size >= 16 ? 740 : 570}" stroke="#f8fbf4" stroke-width="3" stroke-opacity=".9" paint-order="stroke" text-anchor="middle">${esc(str)}</text>`;
  }
  label('Santiago', narrow ? -70.616 : -70.652, -33.51, 17);
  label('San Antonio', -71.617, -33.58, 12);
  if (!narrow || zoom > 1.45) {
    label('Talagante', -70.954, -33.635, 12);
    label('San Bernardo', -70.708, -33.624, 12);
    label('Melipilla', -71.21, -33.675, 12);
    label('Colina', -70.668, -33.206, 12);
    label('San José de Maipo', -70.318, -33.662, 12);
    label('Curacaví', -71.13, -33.414, 12);
  }
  if (layers.rivers) {
    label('Río Maipo', -71.32, -33.775, 13, 4, 'river');
    label('Río Mapocho', -70.938, -33.442, 13, -26, 'river');
    if (!narrow || zoom > 1.4) label('Río San Francisco', -70.237, -33.248, 11, -55, 'river');
  }
  if (w > 700 && zoom < 1.3) label('ANDES', -70.075, -33.495, 11, -76, 'area');
  const pts = db.points.concat(layers.SNIA ? sn.pins : [])
    .filter((p) => layers[p.type] && p.x != null)
    .sort((a, b) => (a.id === selected) - (b.id === selected));
  for (const p of pts) {
    const [x, y] = at(p.x, p.y),
      active = selected === p.id,
      r = (narrow ? 4.3 : 5.7) + (zoom > 2 ? 1 : 0);
    if (x < 0 || x > w || y < 0 || y > h) continue;
    const color = { Obra: '#d18812', DGA: '#007467', CEA: '#7643af', Captación: '#214eae', SNIA: '#ab3864' }[p.type];
    let name = p.id === LA ? 'Los Almendros' : p.n.replace(/^Río /, '');
    if (name.length > 28) name = name.slice(0, 27) + '…';
    const pw = name.length * 6.8 + 24,
      X = Math.min(w - x - pw - 5, Math.max(-x + 5, -pw / 2)),
      Y = y < 106 ? 22 : -52;
    svg += `<g transform="translate(${x} ${y})" data-point="${esc(p.id)}" role="button" tabindex="0" aria-label="${esc(p.n + (p.type === 'Maipo' ? '' : ' · ' + p.type))}" aria-pressed="${active}"><title>${esc(p.n + (p.type === 'Maipo' ? '' : ' · ' + p.type))}</title><circle r="${active ? 16 : 11}" fill="${active ? color + '38' : 'transparent'}" class="halo"/>${active ? `<circle r="10.5" fill="white" stroke="${color}" stroke-width="2"/><rect x="${X}" y="${Y}" width="${pw}" height="29" rx="8" fill="#173a43"/><text x="${X + pw / 2}" y="${Y + 19}" font-size="12" font-weight="650" fill="#fff" text-anchor="middle">${esc(name)}</text>` : ''}${p.type === 'CEA' || p.type === 'Obra' ? `<rect x="-${r}" y="-${r}" width="${r * 2}" height="${r * 2}" rx="1.6" transform="rotate(${p.type === 'Obra' ? 45 : 0})"` : `<circle r="${active ? 7.7 : r}"`} fill="${color}" stroke="white" stroke-width="1.7"/>${p.type === 'Captación' ? '<circle r="2" fill="#fff"/>' : ''}</g>`;
  }
  html('carto', svg + '</svg>');
  const k = [50, 25, 10, 5, 2, 1, 0.5].find((n) => n * scale * 7.85 < 92) || 0.5;
  $('scale').style.width = k * scale * 7.85 + 'px';
  $('scale').textContent = k < 1 ? '500 m' : k + ' km';
  html(
    'legend',
    Object.keys(layers)
      .filter((k) => layers[k])
      .map((k) => `<span>${sym(k)}${layerNames[k]}</span>`)
      .join('') + action('pending', pending.length + ' pendientes ' + icon('right'), 'bare'),
  );
}
function changeZoom(n) {
  zoom = Math.max(1, Math.min(21, zoom * n));
  if (zoom === 1) home();
  drawMap();
}
let drag, pinch;
const fingers = new Map();
const mapEl = $('surface');
function nearestPoint(e) {
  const g = e.target.closest('[data-point]');
  if (!g) return;
  const pts = [...mapEl.querySelectorAll('g[data-point] .halo')]
    .map((dot) => {
      const b = dot.getBoundingClientRect();
      return [
        dot.parentNode.dataset.point,
        Math.hypot(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2),
      ];
    })
    .sort((a, b) => a[1] - b[1]);
  return pts[0][1] < 12 ? pts[0][0] : g.dataset.point;
}
mapEl.onpointerdown = (e) => {
  if (e.button !== 0) return;
  mapEl.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (fingers.size === 2) {
    const [[x, y], [a, b]] = [...fingers.values()],
      box = mapEl.getBoundingClientRect();
    pinch = {
      start: Math.hypot(x - a, y - b) || 1,
      z: zoom,
      x: cx + ((x + a) / 2 - box.left - box.width / 2) / scale,
      y: cy + ((y + b) / 2 - box.top - (box.height + 28) / 2) / scale,
      s: scale / zoom,
    };
    drag = null;
    return;
  }
  if (fingers.size > 2) return;
  drag = [e.clientX, e.clientY, cx, cy, nearestPoint(e), false];
};
mapEl.onpointermove = (e) => {
  if (!fingers.has(e.pointerId)) return;
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinch && fingers.size === 2) {
    const [[x, y], [a, b]] = [...fingers.values()],
      box = mapEl.getBoundingClientRect();
    zoom = Math.max(1, Math.min(21, (pinch.z * Math.hypot(x - a, y - b)) / pinch.start));
    cx = pinch.x - ((x + a) / 2 - box.left - box.width / 2) / (pinch.s * zoom);
    cy = pinch.y - ((y + b) / 2 - box.top - (box.height + 28) / 2) / (pinch.s * zoom);
    if (zoom === 1) home();
    requestAnimationFrame(drawMap);
    return;
  }
  if (!drag) return;
  const dx = e.clientX - drag[0],
    dy = e.clientY - drag[1];
  if (Math.hypot(dx, dy) < 5 && !drag[5]) return;
  drag[5] = true;
  cx = Math.max(130, Math.min(1918, drag[2] - dx / scale));
  cy = Math.max(80, Math.min(1200, drag[3] - dy / scale));
  requestAnimationFrame(drawMap);
};
mapEl.onpointercancel = (e) => {
  fingers.delete(e.pointerId);
  drag = pinch = null;
};
mapEl.onpointerup = (e) => {
  fingers.delete(e.pointerId);
  pinch = null;
  if (drag && !drag[5] && drag[4]) pick(drag[4]);
  drag = null;
};
mapEl.onkeydown = (e) => {
  let k = e.key;
  if (e.target.closest('[data-point]') && ['Enter', ' '].includes(k)) {
    e.preventDefault();
    pick(e.target.closest('[data-point]').dataset.point);
    return;
  }
  if (k.startsWith('Arrow')) {
    e.preventDefault();
    cx += (45 / scale) * ((k === 'ArrowRight') - (k === 'ArrowLeft'));
    cy += (45 / scale) * ((k === 'ArrowDown') - (k === 'ArrowUp'));
    drawMap();
  }
  if (k === '+' || k === '-') changeZoom(k === '+' ? 1.5 : 1 / 1.5);
};
function findPoints(only = false) {
  modal(
    only ? 'Ubicaciones pendientes' : 'Buscar un lugar',
    field('loc', 'Estación, obra o código', 'search', '', 'Ej. Los Almendros, San Enrique o P3') +
      '<p class="muted" id="foundCount"></p><div id="found"></div>',
  );
  const render = () => {
    let t = norm($('loc').value);
    const ps = (only ? pending : db.points.concat(sn.pins))
      .filter((p) =>
        norm(
          [p.n, p.id, p.code, p.mat, p.lab, p.members, ...Object.keys(p.aliases || {})].join(' '),
        ).includes(t),
      )
      .sort((a, b) => a.n.localeCompare(b.n, 'es'));
    $('foundCount').textContent =
      ps.length + ' fichas · Las ubicaciones pendientes se muestran solo en la lista.';
    html(
      'found',
      ps
        .map((p) =>
          line(
            'choose',
            p.n,
            (p.type === 'SNIA' ? 'MOP · ' + p.lab : p.type) + ' · ' + (p.x == null ? 'Sin ubicación verificada' : p.mat),
            'pin',
            p.id,
          ),
        )
        .join('') || 'No encontramos coincidencias.',
    );
  };
  $('loc').oninput = render;
  render();
  $('loc').focus();
}
function pick(id, center = false) {
  closeDialog();
  selected = id;
  const p = P[id] || sn.map[id],
    rows = all.filter((r) => r.punto_id === id);
  if (p.type === 'SNIA' && p.x == null) {
    selected = LA;
    sn.jump(p.sid);
    return;
  }
  param =
    id === 'P3'
      ? 'Cu'
      : rows.some((r) => r.codigo === 'Mn')
        ? 'Mn'
        : rows.some((r) => r.codigo === 'Mn-d')
          ? 'Mn-d'
          : rows[0]?.codigo || '';
  if (p.x != null) {
    layers[p.type] = true;
    if (center) {
      [cx, cy] = xy([p.x, p.y]);
      zoom = 2.8;
    }
  }
  if (page !== 'mapa') go('mapa');
  else {
    drawMap();
    inspector();
  }
  if (innerWidth <= 760)
    requestAnimationFrame(() =>
      $('inspector').scrollIntoView({
        block: 'start',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      }),
    );
}
function showLayers() {
  modal(
    'Capas del mapa',
    Object.keys(layers)
      .map(
        (k) =>
          `<label class="check"><input type="checkbox" data-layer="${k}" ${layers[k] ? 'checked' : ''}>${layerNames[k]} ${k === 'rivers' ? '· trazados MOP' : k === 'SNIA' ? '· 205 puntos' : '· ' + db.points.filter((p) => p.type === k && p.x != null).length}${sym(k)}</label>`,
      )
      .join('') +
      `<p class="muted">${action('snMissing', 'Ver 18 fichas del MOP sin coordenadas', 'bare')}<br>Acércate para distinguir los puntos vecinos. Los símbolos cercanos pueden superponerse. Las posiciones de las bocatomas son aproximadas. El mapa no representa contaminación ni el estado de las compuertas.</p><div class="tools">${action('close', 'Ver mapa', 'primary')}${action('pending', 'Sin ubicación (' + pending.length + ')')}</div>`,
  );
}

// Una línea exige la coincidencia simultánea de uso, matriz, parámetro, fracción y unidad.
const usages = [
  ['NCh1333', 'Riego · NCh1333'],
  ['FAO', 'Riego · FAO'],
  ['NCh409/1', 'Consumo · NCh409/1'],
  ['OMS', 'Consumo · OMS'],
  ['DS 53 · Maipo', 'Protección del río · Decreto 53'],
  ['San Enrique', 'Captación · criterio operativo'],
  ['none', 'Sin referencia'],
];
const defaultUse = (id) =>
  id === 'RED' ? 'NCh409/1' : id === 'SE' ? 'San Enrique' : id === 'P2' ? 'none' : 'NCh1333';
const byTime = (a, b) =>
  (a.fecha + a.hora).localeCompare(b.fecha + b.hora) || a.laboratorio.localeCompare(b.laboratorio);
const read = (r) => r?.valor ?? r?.limite_reportado ?? null;
const result = (r) => esc(r.original || 'Sin dato') + (read(r) != null ? ' ' + esc(r.unidad) : '');
const codeList = (rs) =>
  [...new Map(rs.map((r) => [r.codigo, r.parametro])).entries()].sort((a, b) =>
    a[1].localeCompare(b[1], 'es'),
  );
const limitLabel = (t) =>
  t
    ? [t.minimo, t.maximo]
        .filter((n) => n != null)
        .map((n) => fmt(n, n === 0.2 || n === 0.1 ? 2 : 0))
        .join('–') +
      ' ' +
      t.unidad
    : '';
function testUse(r, usage) {
  if (usage === 'none') return [null, 'Sin referencia seleccionada.'];
  if (usage === 'DS 53 · Maipo')
    return [
      null,
      db.refs.some((t) => t.uso === 'Río' && t.codigo === r.codigo)
        ? 'Se evalúan percentiles de tres años por área, sin línea para una toma individual.'
        : 'La tabla del Decreto 53 no incluye este parámetro. No se usa el límite de riego para evaluar el río.',
    ];
  if (usage === 'San Enrique')
    return [
      null,
      r.punto_id === 'SE' && r.codigo === 'Mn-d'
        ? 'El criterio operativo exige Mn bajo 0,6 mg/L de forma sostenida. La fracción y la duración no se especifican. Estos datos son de Mn disuelto.'
        : 'El criterio operativo se refiere a manganeso en la captación de San Enrique.',
    ];
  const potable = usage === 'NCh409/1' || usage === 'OMS';
  if (potable ? r.matriz !== 'Red potable' : !['Río o estero', 'Canal'].includes(r.matriz))
    return [
      null,
      potable
        ? 'La referencia de consumo se aplica aquí al agua tratada en la red.'
        : 'La comparación de riego se habilita solo para río y canal como fuentes potenciales.',
    ];
  const t = db.refs.find((z) => z.referencia === usage && z.codigo === r.codigo);
  if (!t)
    return [
      null,
      r.fraccion === 'disuelto'
        ? 'La referencia disponible no acredita la misma fracción disuelta.'
        : 'Sin valor compatible para este parámetro en la tabla revisada.',
    ];
  if (!t.linea_admisible || t.fraccion !== r.fraccion || t.unidad !== r.unidad)
    return [
      null,
      usage === 'FAO'
        ? 'FAO indica ' +
          limitLabel(t) +
          ' como media de largo plazo sin precisar la fracción. No se traza una línea puntual.'
        : 'La unidad o la fracción no coincide con la tabla.',
    ];
  return [t, t.criterio];
}
function chart(rs, t, compact = false, historical = false) {
  const W = Math.max(
    260,
    compact
      ? $('inspector').clientWidth - (innerWidth > 1120 ? 44 : 36)
      : Math.floor(
          ($(historical ? 'history' : 'analysis').clientWidth || 650) * (innerWidth <= 760 ? 1 : 0.6),
        ),
  );
  const H = compact ? 138 : 226,
    top = 19,
    bot = H - 26,
    valid = rs.filter((r) => read(r) != null && Number.isFinite(read(r)));
  if (!valid.length)
    return message('No hay lecturas numéricas en esta selección. Revisa las marcas de la tabla.');
  const refs = t ? [t.minimo, t.maximo].filter((n) => n != null) : [],
    max = Math.max(...valid.map(read), ...refs),
    min = Math.min(0, ...valid.map(read), ...refs),
    step = (max - min || 1) / (compact ? 3 : 4);
  const mag = 10 ** Math.floor(Math.log10(step)),
    tick = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((n) => mag * n).find((n) => n >= step) || mag * 10;
  const base = Math.floor(min / tick) * tick,
    cap = Math.max(base + tick, Math.ceil(max / tick) * tick),
    Y = (n) => bot - ((bot - top) * (n - base)) / (cap - base);
  const l = Math.max(28, fmt(tick).length * 6.6 + 8, fmt(cap).length * 6.6 + 8),
    w = W - l - 10;
  const bars = rs.length <= 6 && !historical,
    lab = unique(rs.map((r) => r.laboratorio)).length > 1;
  const stamps = rs.map((r) => Date.parse(r.fecha + 'T' + (r.hora || '00:00') + ':00Z')),
    span = stamps.at(-1) - stamps[0] || 1;
  const X = (i) =>
    l +
    (historical && rs.length === 1
      ? w / 2
      : bars
        ? ((i + 0.5) * w) / rs.length
        : 7 + ((w - 14) * (stamps[i] - stamps[0])) / span);
  let out = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Resultados en ${esc(rs[0].unidad)}. ${rs.length} registros. ${t ? 'Referencia ' + limitLabel(t) : 'Sin línea de referencia'}">`;
  for (let n = base; n <= cap + tick / 50; n += tick) {
    const y = Y(n);
    out += `<path d="M${l} ${y}h${w}" stroke="#dce6e8"/><text x="${l - 7}" y="${y + 3}" text-anchor="end">${fmt(n)}</text>`;
  }
  const bw = Math.min(compact ? 41 : 62, (w / rs.length) * 0.47);
  rs.forEach((r, i) => {
    let n = read(r),
      x = X(i),
      y = Y(n ?? 0),
      c = r.valor == null;
    if (n != null) {
      const tag = historical ? '' : ` data-row="${r.id}" tabindex="${rs.length > 24 ? -1 : 0}" role="button"`,
        label =
          date(r.fecha, historical) +
          ' ' +
          (r.hora || '') +
          ' · ' +
          r.laboratorio +
          ' · ' +
          r.original +
          ' ' +
          r.unidad;
      const color =
        r.laboratorio === 'UPLA' ? '#4e60a4' : bars && i !== rs.length - 1 && compact ? '#58a99b' : '#087967';
      out += `<g${tag} aria-label="${esc(label)}"><title>${esc(label)}</title>`;
      if (c) out += `<path d="M${x - 4} ${y - 4}h8l-4 7Z" fill="white" stroke="#844802" stroke-width="1.7"/>`;
      else if (bars)
        out += `<rect x="${x - bw / 2}" y="${Math.min(y, Y(0))}" width="${bw}" height="${Math.max(1, Math.abs(Y(0) - y))}" rx="3" fill="${color}"/>`;
      else
        out += `<circle cx="${x}" cy="${y}" r="${rs.length > 180 ? 2.7 : 3.8}" stroke="white" stroke-width=".7" fill="${color}" opacity=".87"/>`;
      if (bars && String(r.original).length * 6.8 < w / rs.length - 2)
        out += `<text class="value" x="${x}" y="${y - 8}" text-anchor="middle">${esc(r.original)}</text>`;
      out += '</g>';
    }
    if (bars && w / rs.length > 38)
      out += `<text x="${x}" y="${H - 7}" text-anchor="middle">${esc(lab ? r.laboratorio : rs[0].fecha === rs.at(-1).fecha && rs.length > 1 ? r.hora : date(r.fecha))}</text>`;
  });
  if (historical && rs.length === 1)
    out +=
      '<text x="' +
      X(0) +
      '" y="' +
      (H - 6) +
      '" text-anchor="middle">' +
      date(rs[0].fecha, true) +
      '</text>';
  for (const n of refs)
    out += `<path d="M${l} ${Y(n)}h${w}" fill="none" stroke="#b66100" stroke-width="1.8" stroke-dasharray="5 4"/>`;
  if ((!bars || w / rs.length <= 38) && rs.length > 1) {
    const f = (r) =>
      historical
        ? date(r.fecha, true)
        : date(r.fecha) + (rs.at(-1).fecha === rs[0].fecha ? ' ' + r.hora : '');
    out += `<text x="${l}" y="${H - 6}">${f(rs[0])}</text><text x="${l + w}" y="${H - 6}" text-anchor="end">${f(rs.at(-1))}</text>`;
  }
  return (
    '<div class="chart">' +
    out +
    '</svg></div>' +
    (valid.some((r) => r.valor == null)
      ? '<small>▽ indica el límite informado. El valor exacto queda indeterminado.</small>'
      : '')
  );
}
function refLegend(t, why, short = false) {
  return `<div class="reftext">${t ? `<b><i class="rule"></i>${esc(t.uso)} · ${esc(limitLabel(t))}</b>${link(t.fuente, t.referencia)}` : esc(why)} ${action('refs', short ? 'Ver criterios' : 'Ver tablas y ediciones', 'bare')}</div>`;
}
function inspector() {
  if (sn.map[selected]) return sn.inspect(selected);
  const p = P[selected],
    rs = all.filter((r) => r.punto_id === selected).sort(byTime),
    list = rs.filter((r) => r.codigo === param),
    last = list.at(-1),
    isGate = p.type === 'Obra';
  let out = `<div><div class="rowhead"><span class="eyebrow">${esc({ DGA: 'Estación DGA', Obra: 'Bocatoma de referencia', CEA: 'Muestreo del titular', Captación: 'Agua cruda', Red: 'Distribución', Maipo: 'Muestreo del Maipo', Canal: 'Muestreo ANAM' }[p.type])}</span>${action('point', icon('pin') + ' Ficha', 'bare', selected)}</div><h2>${esc(p.n)}</h2><div class="muted">${esc(p.mat)} · ${p.x == null ? 'Ubicación pendiente' : esc(p.type === 'DGA' ? p.code : p.lab)}</div></div>`;
  if (p.x != null && !layers[p.type])
    out += message('La capa seleccionada está oculta. ' + action('layers', 'Ver capas', 'bare'));
  if (isGate) {
    const entries = db.gates.filter((g) => p.members.includes(g.organizacion));
    out += `<p>${esc(p.prec)}</p><div class="callout"><b>19 dic · Orden general de cierre</b><p>El plazo depende de la notificación. ${ref('P31', 'RE DGA 2425')}</p>${entries.some((g) => g.autorizacion_comunicada) ? '<p>24 dic · Autorización comunicada para Mallarauco.</p>' : ''}<p><b>25 dic · Anuncio general de apertura</b></p><p>Sin comprobante individual de maniobra, hora o caudal.</p></div>${pairs({ Organización: p.members.join(', '), 'Referencia CNR': p.code || 'Pendiente' })}${action('gates', 'Ver bitácora de bocatomas ' + icon('arrow'), 'primary')}`;
  } else if (last) {
    const [t, why] = testUse(last, defaultUse(p.id)),
      labs = unique(list.map((r) => r.laboratorio)).length > 1;
    const compat = unique(list.map((r) => [r.fraccion, r.unidad, r.matriz].join('|'))).length === 1;
    out += select('param', 'Parámetro', codeList(rs), param);
    const latestLabs = [...new Map(list.map((r) => [r.laboratorio, r])).values()];
    out += labs
      ? `<div class="metric">${latestLabs.map((r) => `<div><small>${esc(r.laboratorio)} · ${date(r.fecha)}</small><h3>${result(r)}</h3></div>`).join('')}</div>`
      : `<div class="metric"><div class="num">${esc(last.original || 'Sin dato')} <span class="unit">${read(last) != null ? esc(last.unidad) : ''}</span></div><small>${date(last.fecha)}${last.hora ? ' · ' + esc(last.hora) : ''}</small></div>`;
    out += compat
      ? chart(list, t, true) + refLegend(t, why, true)
      : message('Separa las fracciones y unidades en la tabla.');
    if (t) {
      const n = last.valor,
        high = t.maximo != null && n != null && n > t.maximo,
        low = t.minimo != null && n != null && n < t.minimo;
      const explain =
        t.uso === 'Riego'
          ? labs
            ? 'Referencia solo para un posible uso en riego.'
            : high || low
              ? 'La última lectura está ' +
                (high ? 'sobre' : 'bajo') +
                ' ' +
                (t.minimo != null ? 'el intervalo' : 'la referencia') +
                ' de riego.'
              : 'Referencia para un posible uso en riego.'
          : 'Máximos diarios publicados para la red.';
      out += '<small>' + explain + ' Una muestra aislada no acredita seguridad.</small>';
    }
    if (labs) out += '<small>Resultados separados por laboratorio. Requieren conciliación.</small>';
    if (p.id === 'RED')
      out += '<small>Distribución de agua tratada. La serie pública llega al 21 dic.</small>';
    if (p.id === 'SE')
      out +=
        '<small>Último dato del archivo recuperado de noviembre. ' +
        action('sanEnrique', 'Ver gráfico de los 32 días', 'bare') +
        '</small>';
    out += `<div class="sourcebar">${link(last.fuente, last.origen === 'DGA' ? 'DGA · ' + last.informe : p.lab)}${db.hist[p.id] ? action('historic', icon('history') + ' Históricos', 'bare', p.id) : action('point', 'Procedencia', 'bare', p.id)}</div>${action('filtered', 'Ver mediciones ' + icon('arrow'), 'primary', selected)}`;
  }
  if (!isGate && !last)
    out += message('Sin registros para este parámetro en el punto. Revisa la ficha y los demás parámetros.');
  html('inspector', out + sn.related(selected, param));
}
const fresh = () => ({
  punto_id: '',
  codigo: '',
  laboratorio: '',
  matriz: '',
  desde: '',
  hasta: '',
  usage: 'NCh1333',
  estado: '',
});
let moreFilters = false;
let f = { ...fresh(), punto_id: LA, codigo: 'Mn' },
  rows = [],
  histRows = [];
const picker = (v, arr) => sort(unique(arr.map((r) => r[v]).filter(Boolean)));
function openData(id, c) {
  moreFilters = false;
  f = { ...fresh(), punto_id: id, codigo: c || '', usage: defaultUse(id) };
  index = 0;
  go('mediciones');
}
function measureView() {
  const sub = all.filter((r) => !f.punto_id || f.punto_id === r.punto_id);
  const stations = db.points
    .filter((p) => p.type !== 'Obra')
    .sort((a, b) => a.n.localeCompare(b.n, 'es'))
    .map((p) => [p.id, p.n + (p.type === 'Maipo' ? '' : ' · ' + p.type)]);
  html(
    'dataFilters',
    select('f-punto_id', 'Punto de muestreo', stations, f.punto_id, 'Todos los puntos', 'wideField') +
      select('f-codigo', 'Parámetro', codeList(sub), f.codigo, 'Todos', 'wideField') +
      select('f-matriz', 'Matriz', picker('matriz', sub), f.matriz, 'Todas') +
      select('f-laboratorio', 'Laboratorio o fuente', picker('laboratorio', sub), f.laboratorio, 'Todos') +
      field('f-desde', 'Desde', 'date', f.desde) +
      field('f-hasta', 'Hasta', 'date', f.hasta) +
      select('f-estado', 'Tipo de lectura', picker('estado', sub), f.estado, 'Todos') +
      select('f-usage', 'Comparar con', usages, f.usage, '', 'wideField'),
  );
  const filters = $('dataFilters'),
    nExtra = ['laboratorio', 'matriz', 'desde', 'hasta', 'estado'].filter((k) => f[k]).length;
  if (innerWidth <= 760) {
    const alt = document.createElement('button');
    alt.className = 'bare';
    alt.id = 'expand';
    alt.dataset.action = 'more';
    alt.setAttribute('aria-expanded', String(moreFilters));
    alt.setAttribute('aria-controls', 'extra');
    alt.innerHTML =
      icon(moreFilters ? 'minus' : 'plus') +
      (moreFilters ? 'Ocultar filtros' : 'Más filtros') +
      (nExtra ? ' · ' + nExtra + ' activos' : '');
    const extra = document.createElement('div');
    extra.id = 'extra';
    extra.className = 'filters';
    extra.hidden = !moreFilters;
    for (const id of ['laboratorio', 'matriz', 'desde', 'hasta', 'estado'])
      extra.append($('f-' + id).parentNode);
    filters.append(alt, extra);
  }
  rows = all
    .filter(
      (r) =>
        ['punto_id', 'codigo', 'matriz', 'laboratorio', 'estado'].every((k) => !f[k] || f[k] === r[k]) &&
        (!f.desde || f.desde <= r.fecha) &&
        (!f.hasta || r.fecha <= f.hasta),
    )
    .sort(byTime);
  let s = '';
  if (f.desde && f.hasta && f.desde > f.hasta)
    s = message('La fecha inicial es posterior a la fecha de término.');
  else if (!rows.length)
    s = message('Sin resultados para los filtros actuales. Amplía las fechas o limpia los filtros.');
  else if (
    unique(rows.map((r) => [r.punto_id, r.codigo, r.fraccion, r.unidad, r.matriz].join('|'))).length > 1
  )
    s = message(
      'Para ver el gráfico elige un punto y un parámetro con la misma fracción y unidad. La tabla conserva todos los registros filtrados.',
    );
  else {
    const r = rows.at(-1),
      [t, why] = testUse(r, f.usage),
      p = P[r.punto_id],
      labs = unique(rows.map((x) => x.laboratorio)),
      methods = unique(rows.map((x) => x.metodo).filter(Boolean));
    let note = '';
    if (p.id === 'P3' && r.codigo === 'Cu')
      note =
        'El 20 dic, PUCV reportó 0,764 mg/L y UPLA 0,098 mg/L. Uno queda sobre la referencia de riego de 0,20 mg/L y el otro bajo ella. Se requiere revisar la preparación y los controles de ambas muestras. El origen de la diferencia sigue abierto.';
    if (p.id === 'SE')
      note =
        'Autocontrol del 23 al 30 nov, con intervalos irregulares. Faltan caudal simultáneo y control de calidad. ' +
        action('sanEnrique', 'Ver los 32 días publicados por el Gobierno', 'bare');
    if (p.id === 'RED')
      note =
        'Máximos diarios publicados para la red entre el 1 nov y el 21 dic. El piso de Mn del gráfico impide distinguir un valor exacto de 0,016 de uno inferior. ' +
        action('csv', 'CSV con los demás indicadores de la red', 'bare', 'red');
    if (p.id === 'P2')
      note = 'Pozo del servicio rural antes del tratamiento. Se mantiene fuera de la comparación con la red.';
    s = `<div class="two"><div><h3>${esc(r.parametro)} · ${esc(r.unidad)}</h3><p class="muted">${esc(p.n)} · ${date(rows[0].fecha)}${r.fecha !== rows[0].fecha ? ' a ' + date(r.fecha) : ''} · ${esc(r.tipo)}</p>${chart(rows, t)}${refLegend(t, why)}</div><div><h3>Cómo leer el gráfico</h3><div class="callout"><p>${t ? esc(t.criterio) + ' Un valor bajo la línea no demuestra potabilidad ni descarta riesgo.' : 'Sin línea de referencia para esta selección.'}</p>${note ? '<p>' + note + '</p>' : ''}${methods.length > 1 || labs.length > 1 ? '<p>Figuran métodos o laboratorios diferentes. Los registros se muestran por separado.</p>' : ''}${rows.some((r) => r.conciliacion) ? '<p>Hay registros vinculados entre 412 y 412-A. Revisa el detalle de cada lectura.</p>' : ''}</div><div class="tools">${action('point', 'Ficha del punto', 'secondary', p.id)}${db.hist[p.id] ? action('historic', 'Comparar con otros años', 'secondary', p.id) : ''}</div></div></div>`;
  }
  html('analysis', s + (f.punto_id && rows.length ? sn.related(f.punto_id, f.codigo) : ''));
  measureTable();
}
const pageSize = 20;
function pager(total, pos, kind, size = pageSize) {
  return total <= size
    ? ''
    : `<div class="pager"><button data-action="page" data-value="${kind}-" ${pos === 0 ? 'disabled' : ''}>${icon('left')}Anterior</button> <span>${pos + 1} de ${Math.ceil(total / size)}</span><button data-action="page" data-value="${kind}+" ${(pos + 1) * size >= total ? 'disabled' : ''}>Siguiente${icon('right')}</button></div>`;
}
const table = (cols, lines) =>
  `<div class="paper table"><table><thead><tr>${cols.map((c) => '<th scope="col">' + c + '</th>').join('')}</tr></thead><tbody>${lines.map((l) => '<tr>' + l.map((v, i) => `<td data-label="${cols[i]}">${v}</td>`).join('') + '</tr>').join('')}</tbody></table></div>`;
const heading = (n, t, key) =>
  `<div class="bar"><h2>${fmt(n)} ${t}</h2>${n ? action('csv', icon('download') + ' CSV filtrado', 'secondary', key) : ''}</div>`;
function measureTable() {
  const sub = rows
    .slice()
    .reverse()
    .slice(index * pageSize, (index + 1) * pageSize);
  html(
    'tableout',
    heading(rows.length, 'registros', 'filtered') +
      table(
        ['Fecha y hora', 'Punto', 'Parámetro', 'Lectura', 'Fuente', 'Detalle'],
        sub.map((r) => [
          date(r.fecha, true) + `<span>${esc(r.hora || 'Hora sin informar')}</span>`,
          esc(r.punto) + `<span>${esc(r.matriz)}</span>`,
          esc(r.parametro) + `<span>${esc(r.fraccion)}</span>`,
          '<b>' + result(r) + '</b><span>' + esc(r.estado) + ' · ' + esc(r.tipo) + '</span>',
          link(r.fuente, r.laboratorio) + '<span>' + esc(r.informe) + '</span>',
          action('row', 'Ver ficha', 'bare', r.id),
        ]),
      ) +
      pager(rows.length, index, 'm'),
  );
}
function showRow(id) {
  const r = all.find((r) => r.id === id);
  modal(
    r.parametro,
    `<h3>${result(r)}</h3><p>${esc(r.punto)} · ${date(r.fecha, true)} ${esc(r.hora)}</p>${pairs({ Estado: r.estado, Matriz: r.matriz, Fracción: r.fraccion, Método: r.metodo, 'Límite de detección': r.ld, Laboratorio: r.laboratorio, Informe: r.informe, Emisión: r.emision, Muestra: r.muestra, Ubicación: r.ubicacion, Rótulo: r.rotulo, 'Código BNA': r.bna_muestra, Vínculo: r.vinculo, 'Área declarada': r.area_control, Serie: r.nivel_dga, Cruce: r.conciliacion, 'Otro informe': r.otro_informe, 'Otra lectura': r.otra_lectura, Nota: r.nota })}${link(r.fuente, 'Revisar original')} ${r.otra_fuente ? link(r.otra_fuente, 'Informe relacionado') : ''}<div class="tools">${action('point', 'Ficha del punto', 'secondary', r.punto_id)}${action('focusRow', 'Filtrar esta serie', 'primary', r.id)}</div>`,
  );
}

let hs = LA,
  hc = '8281',
  hm = '',
  hy = '',
  missingHist = '';
function chooseHistory(id) {
  const k = page === 'mediciones' ? f.codigo : id === selected ? param : 'Mn';
  hs = id;
  hc = Object.keys(db.hist[id]).find((c) => db.hist[id][c].key === k && k) || '';
  missingHist = hc ? '' : all.find((r) => r.codigo === k)?.parametro || 'este parámetro';
  hm = '';
  hy = '';
  hi = 0;
  go('historicos');
}
const historyText = `<p>El histórico cubre las estaciones con código BNA vinculado. Se conservan unidades, profundidad y calificadores del archivo MOP. Hay períodos sin mediciones. El signo «=» y la ausencia de marcas son requisitos para incluir un dato en el gráfico. Los signos «&lt;» y «&gt;» se conservan como límites en la tabla.</p><p>Compara el mismo mes, lugar, fracción, unidad y método. Un cambio de laboratorio, del límite de detección o del caudal puede alterar la comparación. Los antecedentes históricos no son umbrales sanitarios.</p><p>En Los Almendros hay solo tres observaciones de diciembre de manganeso (Mn) total en el archivo anterior a 2026. No bastan para establecer un rango normal, un percentil estable ni el origen de la diferencia.</p>`;
function historyView() {
  const codes = db.hist[hs],
    opts = Object.keys(codes).sort((a, b) => codes[a].label.localeCompare(codes[b].label, 'es'));
  if (!codes[hc]) {
    html(
      'historyFilters',
      select(
        'h-s',
        'Estación DGA',
        Object.keys(db.hist)
          .map((id) => [id, P[id].n])
          .sort((a, b) => a[1].localeCompare(b[1], 'es')),
        hs,
        '',
        'wideField',
      ) +
        select(
          'h-c',
          'Parámetro histórico',
          opts.map((c) => [c, codes[c].label + ' · ' + c]),
          '',
          'Elige una serie',
          'wideField',
        ),
    );
    html(
      'history',
      message(
        'Sin serie histórica equivalente identificada para ' +
          esc(missingHist || 'la selección anterior') +
          ' en ' +
          esc(P[hs].n) +
          '. Elige otro parámetro disponible en la estación.',
      ),
    );
    histRows = [];
    html('histRows', '');
    return;
  }
  const item = codes[hc],
    ys = unique(item.data.map((a) => a[0].slice(0, 4)))
      .sort()
      .reverse();
  if (!ys.includes(hy)) hy = '';
  html(
    'historyFilters',
    select(
      'h-s',
      'Estación DGA',
      Object.keys(db.hist)
        .map((id) => [id, P[id].n])
        .sort((a, b) => a[1].localeCompare(b[1], 'es')),
      hs,
      '',
      'wideField',
    ) +
      select(
        'h-c',
        'Parámetro · código de archivo',
        opts.map((c) => [c, codes[c].label + ' · ' + c]),
        hc,
        '',
        'wideField',
      ) +
      select(
        'h-m',
        'Mes',
        months.map((m, i) => [String(i + 1), m]),
        hm,
        'Todos',
      ) +
      select('h-y', 'Año', ys, hy, 'Todos'),
  );
  histRows = item.data
    .filter(([d]) => (!hy || d.startsWith(hy)) && (!hm || +d.slice(5, 7) === +hm))
    .map(([d, h, v, q, depth, st]) => ({
      bna: hs,
      estacion: P[hs].n,
      fecha: d,
      hora: h,
      codigo_parametro: hc,
      parametro: item.label,
      unidad_original: item.u,
      valor_archivo: v,
      calidad_original: q,
      lectura: (['<', '>'].includes(q) ? q : '') + v.replace('.', ','),
      profundidad_original: depth,
      criterio: st || (q === '=' ? 'publicado' : q ? 'censurado' : 'sin calificador'),
      url: S.hist.url,
    }));
  const vals = histRows
    .filter((r) => r.criterio === 'publicado' && r.valor_archivo !== '')
    .map((r) => ({
      ...r,
      unidad: item.u,
      valor: Number(r.valor_archivo),
      original: r.lectura,
      laboratorio: 'DGA',
    }));
  const comp = all
    .filter((r) => r.punto_id === hs && r.codigo === item.key && (!hm || +r.fecha.slice(5, 7) === +hm))
    .sort(byTime);
  const note =
    hs === LA && hc === '8281'
      ? '<p>Para diciembre, el archivo anterior a 2026 solo contiene 0,81 en 1998, 0,31 en 2004 y 0,01 mg/L en 2019. Son tres observaciones aisladas.</p>'
      : '';
  html(
    'history',
    `<div class="two"><div><h3>${esc(item.label)} · ${esc(item.u || 'Unidad no informada')}</h3><p class="muted">${esc(P[hs].n)} · ${hs} · ${fmt(vals.length)} lecturas graficadas de ${fmt(histRows.length)} registros.</p>${chart(vals, null, false, true)}<small>Se grafican lecturas con «=» y sin alerta de revisión. Los límites y las otras marcas quedan en la tabla. ${ref('hist', 'Archivo original MOP')}</small></div><div><h3>En 2026, en el mismo punto</h3><div class="callout">${
      comp.length
        ? '<p>' +
          esc(comp[0].parametro) +
          ' · ' +
          esc(comp[0].unidad) +
          '</p>' +
          comp
            .slice(-6)
            .map((r) => action('row', date(r.fecha) + ' · ' + result(r), 'bare', r.id))
            .join('<br>')
        : 'Sin correspondencia identificada con el parámetro y mes seleccionados.'
    }${note}<p>Revisa la unidad, fracción y método antes de comparar. Las series se mantienen separadas.</p></div><div class="tools">${comp.length ? action('current', 'Serie de 2026', 'secondary', item.key) : ''}${action('histInfo', 'Método', 'bare')}</div></div></div>`,
  );
  historyTable();
}
function historyTable() {
  const part = histRows
    .slice()
    .reverse()
    .slice(hi * pageSize, (hi + 1) * pageSize);
  html(
    'histRows',
    heading(histRows.length, 'registros históricos', 'historic') +
      table(
        ['Fecha', 'Hora', 'Parámetro', 'Lectura', 'Marca', 'Profundidad¹', 'Criterio'],
        part.map((r) => [
          date(r.fecha, true),
          esc(r.hora || '—'),
          esc(r.parametro),
          '<b>' + esc(r.lectura + ' ' + r.unidad_original) + '</b>',
          esc(r.calidad_original || 'Sin marca'),
          esc(r.profundidad_original),
          esc(r.criterio),
        ]),
      ) +
      pager(histRows.length, hi, 'h') +
      '<p class="sub">¹ Profundidad tal como aparece en el archivo, sin unidad explicitada en la selección. El código 0.0 no demuestra que se haya muestreado en superficie.</p>',
  );
}
const tabs = (id, ls, current, k) =>
  html(
    id,
    ls
      .map(
        ([v, t]) =>
          `<button data-action="${k}" data-value="${v}" aria-pressed="${v === current}">${t}</button>`,
      )
      .join(''),
  );
const refList = (ids) =>
  ids
    .split(' ')
    .map((k) => ref(k, k))
    .join(' · ');
function compareCard(c) {
  return `<article class="paper padded"><h3>${esc(c.tema)}</h3><small>${ref('S8', 'Gob.cl')} · ${esc(c.seccion)} · 26 dic</small><p>${esc(c.reporte)}</p><p><b>Contraste</b> · ${esc(c.contraste)}</p><div class="note">${esc(c.pendiente)}</div><div class="inline">Respaldo ${c.referencias
    .split(' ')
    .map((k) =>
      ref(
        k,
        {
          Y7: 'Vocería 26 dic',
          S8: 'Gobierno',
          S9: 'Minsal',
          S10: 'SISS',
          AA: 'Autocontrol',
          SE32: 'Gráfico oficial',
          SER60: 'Expediente judicial',
          S2: 'Índice DGA',
          S4: 'DGA 22 dic',
          P31: 'RE 2425',
          X2: 'Gobierno 25 dic',
          V1: 'Clip T13',
          X1: 'Nota T13',
          S14: 'Minsal 24 dic',
          S21: 'Gobierno 24 dic',
          s538: 'Medida SMA',
          S7: 'Cargos',
          S6: 'Expediente SMA',
        }[k] || k,
      ),
    )
    .join(' ')}</div></article>`;
}
let voices = [],
  sources = [],
  refs = [],
  vq = '',
  sq = '',
  vf = '',
  vd = '',
  vs = '',
  sf = '',
  sa = '',
  rf = 'NCh1333',
  ra = 'MP-1';
function voiceView() {
  tabs(
    'voiceTabs',
    [
      ['contraste', 'Reporte Mapocho'],
      ['prensa', 'Puntos de prensa'],
      ['cronologia', 'Cronología'],
      ['bocatomas', 'Bocatomas'],
      ['eco', 'Suelos y alimentos'],
    ],
    vt,
    'vt',
  );
  if (vt === 'contraste')
    html(
      'voices',
      `<div class="bar"><h2>Lo que informa el Gobierno y cómo se contrasta</h2>${action('csv', icon('download') + ' Contraste CSV', 'secondary', 'compare')}</div><p>El ${ref('share', 'enlace compartido')} dirige al ${ref('S8', 'Reporte Mapocho')}. Se revisó la versión del 26 de diciembre de 2026.</p><div class="grid">${db.compare.map((c, i) => (i === 1 ? compareCard(c).replace('</article>', action('sanEnrique', 'Ver gráfico de 32 días →', 'bare') + '</article>') : compareCard(c))).join('')}</div>`,
    );
  if (vt === 'prensa') {
    html(
      'voices',
      `<div class="paper padded"><div class="filters">${field('vq', 'Buscar en las afirmaciones', 'search', vq, 'Ej. lechuga o T13', 'wideField')}${select('vf', 'Emisor', picker('emisor', db.voices), vf, 'Todos')}${select(
        'vd',
        'Fecha',
        picker('fecha', db.voices)
          .reverse()
          .map((d) => [d, date(d)]),
        vd,
        'Todas',
      )}${select('vs', 'Estado', picker('estado', db.voices), vs, 'Todos')}</div><div class="tools">${action('t13', 'Clip T13', 'secondary')}${action('clearV', 'Limpiar', 'bare')}</div></div><div id="listV"></div>`,
    );
    voiceList();
  }
  if (vt === 'cronologia')
    html(
      'voices',
      `<div class="bar"><h2>Hitos documentales y analíticos</h2>${action('csv', 'Cronología CSV', 'secondary', 'timeline')}</div><div class="paper">${db.timeline
        .slice()
        .reverse()
        .map(
          (z) =>
            `<div class="source"><div class="rowhead"><b>${date(z.fecha, true)} · ${esc(z.entidad)}</b>${status(z.estado)}</div><h3>${esc(z.hito)}</h3><p>${esc(z.detalle)}</p>${ref(z.referencia, 'Revisar fuente')}</div>`,
        )
        .join('')}</div>`,
    );
  if (vt === 'bocatomas')
    html(
      'voices',
      `<div class="callout"><p>La ${ref('P31', 'RE 2425')} ordenó cerrar el 19 dic desde la notificación. ${ref('S14', 'Minsal')} comunicó la autorización de Mallarauco el 24. El ${ref('S8', 'Gobierno')} informó la reapertura general del 25. El registro de las obras con Monitoreo de Extracciones Efectivas (MEE) requiere revisar el ticket individual.</p><p>Las 19 organizaciones del listado y los 15 lugares cartográficos no tienen una relación uno a uno. Faltan los códigos MEE, notificaciones, actos individuales, horas, maniobras verificadas y caudales. ${ref('S32', 'Origen del listado')} · ${ref('S15', 'Catastro CNR')}</p></div>${heading(db.gates.length, 'entradas del listado', 'gates')}${table(
        ['Organización', 'Catastro CNR', 'Autorización', 'Maniobra y caudal', 'Ficha'],
        db.gates.map((g) => [
          esc(g.organizacion),
          esc(g.referencias_CNR.join(' · ') || 'Sin ubicación'),
          esc(g.autorizacion_comunicada || 'Sin acto individual'),
          esc(g.antecedente || 'Pendientes'),
          db.points
            .filter((p) => p.members?.includes(g.organizacion))
            .map((p) => action('point', 'Ver ' + esc(p.n), 'bare', p.id))
            .join(' '),
        ]),
      )}`,
    );
  if (vt === 'eco')
    html(
      'voices',
      `<div class="bar"><h2>Suelo, tejido vegetal y ecosistemas</h2>${action('csv', 'Descargar CSV', 'secondary', 'eco')}</div>${message('Datos agregados. Cada resultado conserva su matriz y su base de masa. ACHIPIA atribuye los certificados de suelo y tejido a CEA y advierte que la planilla indicaba ANAM. Los modelos estiman valores bajo supuestos. Ver Minuta 14, pp. 18–19.')}<div class="grid">${db.eco.map((x) => `<article class="paper padded"><div class="rowhead"><small>${esc(x.periodo)}</small>${status(x.estado)}</div><h3>${esc(x.matriz)} · ${esc(x.parametro)}</h3><b>${esc(x.resultado + ' ' + x.unidad)}</b><p>${esc(x.alcance)}. ${esc(x.detalle)}</p>${ref(x.referencia, x.referencia + ' · ' + x.pagina)}</article>`).join('')}</div>`,
    );
}
function voiceList() {
  voices = db.voices.filter(
    (r) =>
      (!vf || r.emisor === vf) &&
      (!vd || r.fecha === vd) &&
      (!vs || r.estado === vs) &&
      norm(
        [
          r.emisor,
          r.afirmacion,
          r.verificacion,
          r.cifra_unidad,
          r.lugar_matriz,
          r.cargo,
          r.fuente_id === 'V1' ? 'T13 clip' : 'Gobierno',
        ].join(' '),
      ).includes(norm(vq)),
  );
  html(
    'listV',
    heading(voices.length, 'afirmaciones', 'voices') +
      `<p class="muted">La hora local identifica la publicación, el inicio de transmisión o el reloj del canal. El minutaje corresponde a cada video. El clip y la transmisión pueden contener la misma intervención.</p><div class="grid">${voices
        .slice(vi * 10, vi * 10 + 10)
        .map(
          (r) =>
            `<article class="paper padded"><div class="rowhead"><small>${date(r.fecha)} · ${esc(r.hora_local)} · ${r.fuente_id === 'V1' ? 'T13' : 'Gobierno'}</small>${status(r.estado)}</div><h3>${esc(r.lugar_matriz)}</h3><small>${esc(r.emisor + ' · ' + r.cargo + ' · ' + r.base_hora)}</small><p>${esc(r.afirmacion)}</p>${r.cifra_unidad ? '<p><b>' + esc(r.cifra_unidad) + '</b></p>' : ''}<div class="note">${esc(r.verificacion)}</div><div class="inline">${link(r.fuente, 'Ver ' + r.inicio + '–' + r.fin)} ${link(r.contraste, 'Contraste · ' + r.contraste_id)}</div></article>`,
        )
        .join('')}</div>` +
      pager(voices.length, vi, 'v', 10),
  );
}
const scientific = `<article class="paper padded reading"><h2>Qué se puede comparar</h2><p>La Dirección General de Aguas (DGA) registró diferencias entre puntos del San Francisco y el Mapocho. Una concentración en mg/L describe el agua de una muestra. Para estimar la masa transportada por tiempo también se necesita el caudal en ese punto y a esa hora.</p>
<h3>Un recorrido por el río</h3><p>El 1 dic, el informe 397/26 registra manganeso total de 0,887 mg/L en Plomito–Dolores a las 16:12, 91,500 aguas abajo de La Disputada a las 16:41 y 49,200 en el San Francisco a las 19:24. Son tomas en distintos lugares y horas.</p>
<p>El 4 dic, el informe 405/26 registra 82,300 mg/L en el San Francisco a las 11:43, 0,656 en el estero Yerba Loca a las 12:06, 0,242 en el río Molina a las 12:29 y 15,900 en Los Almendros a las 12:58. Para saber si se muestreó la misma masa de agua habría que estimar los tiempos de viaje por tramo y el aporte de cada afluente.</p>
<div class="tools">${[397, 405].map((n) => link(db.reports.find((r) => r.informe === n + '/26').pdf, 'Informe ' + n + '/26')).join(' ')} ${action('mn', 'Revisar registros de Mn')}</div>
<p>En Los Almendros la DGA ya había registrado 1,540 mg/L de cobre total el 25 de mayo, antes de la emergencia. También importa qué fracción se analiza. El 17 dic la misma estación registra 1,380 mg/L de cobre total y 0,051 mg/L de cobre disuelto.</p><h3>¿Qué queda abierto?</h3><p>PUCV y UPLA reportaron 0,764 y 0,098 mg/L de cobre total para P3/M3. Antes de atribuir una diferencia a una fuente, se necesitan hora, coordenadas, preservación, digestión, blancos, duplicados, recuperación y cadena de custodia. La excedencia de una referencia por sí sola no identifica el origen.</p>
<h3>Una comparación defendible</h3>${historyText}<p>Construir por estación una línea de base estacional con años comparables, congelar los criterios de exclusión y tratar los datos censurados como intervalos. Contrastar aguas arriba y abajo con controles fuera de influencia, afluentes, caudales concurrentes y varios desfases hidráulicos plausibles. Informar sensibilidad a muestras discrepantes. Sin esos controles no se estima una carga ni se dibuja una huella de contaminación.</p>
<h3>Cómo se contaron los registros</h3><p>Hay 2.554 filas originales DGA para 29 informes y 93 pares informe–muestra. Los ensayos 412/26 y 412-A/26 coinciden en tres ocasiones. Se vincularon 63 pares de lecturas, agrupando 51 coincidentes. Las 12 discrepancias conservan ambas versiones. Quedan 2.503 filas DGA y 90 ocasiones por punto, fecha y hora. El agrupamiento no certifica identidad física de muestras ni número de campañas.</p>
<p>Se suman 1.190 entradas de CEA informadas por el titular, 49 de ANAM, 34 del estudio del Maipo, 704 celdas de autocontrol y 153 máximos diarios publicados por Minsal. Las 4.633 filas incluyen marcas y vacíos. Los resultados diarios, agregados de suelo, declaraciones y modelos no se cuentan como ensayos DGA.</p>
<h3>Estados de verificación</h3><p>«Anunciado» recoge una declaración. «Documentado» cuenta con respaldo escrito o visual para el aspecto indicado. «Medido» identifica un resultado analítico o un resumen de mediciones. «Modelado» corresponde a una estimación. «No verificado» señala lo que falta resolver. Un pasaje puede estar confirmado en audio y su contenido seguir pendiente.</p></article>`;
function sourceView() {
  tabs(
    'sourceTabs',
    [
      ['inventario', 'Inventario'],
      ['referencias', 'Límites y guías'],
      ['metodo', 'Lectura científica'],
      ['informes', 'Informes DGA'],
    ],
    st,
    'st',
  );
  if (st === 'metodo') html('sources', scientific);
  if (st === 'informes')
    html(
      'sources',
      `<div class="callout">29 informes de 2026 · 8 rotulados como derrame, 2 de seguimiento y 19 regulares. El índice actualizado agrega cuatro de 2024 y 2025. Los puedes revisar al final de la lista. Última toma del índice al 17 dic. El número de informes no establece cuántas campañas se hicieron.</div>${heading(db.reports.length, 'informes', 'reports')}${table(
        ['Informe', 'Clasificación', 'Ingreso', 'Emisión', 'Verificación'],
        db.reports
          .slice()
          .reverse()
          .map((r) => [
            link(r.pdf, r.informe),
            esc(r.capa),
            date(r.ingreso, true),
            date(r.emision, true),
            link(r.validacion, 'Firmador'),
          ]),
      )}${sn.earlier()}`,
    );
  if (st === 'inventario') {
    html(
      'sources',
      `<div class="paper padded"><div class="filters">${field('sq', 'Buscar una fuente', 'search', sq, 'Ej. SMA, SISS o Maipo', 'wideField')}${select('sf', 'Tema', picker('tema', db.sources), sf, 'Todos')}${select('sa', 'Acceso', picker('acceso', db.sources), sa, 'Todos')}</div></div><div id="listS"></div>`,
    );
    sourceList();
  }
  if (st === 'referencias') {
    const ds = rf === 'DS 53 · Maipo',
      opts = [
        ...new Map(db.refs.filter((t) => t.area).map((t) => [t.area, t.area + ' · ' + t.tramo])).entries(),
      ];
    if (!opts.some((o) => o[0] === ra)) ra = opts[0][0];
    refs = db.refs.filter((t) => t.referencia === rf && (!ds || t.area === ra));
    html(
      'sources',
      `<div class="paper padded"><div class="filters">${select('rf', 'Referencia por uso', usages.slice(0, -1), rf, '', 'wideField')}${ds ? select('ra', 'Área de vigilancia', opts, ra, '', 'wideField') : ''}</div><div class="tools">${link(refs[0].fuente, refs[0].tabla)} ${ds ? ref('dsPDF', 'Decreto completo') + ' ' + ref('ds27', 'Áreas') : rf.startsWith('NCh') ? ref(rf === 'NCh1333' ? 'INN2' : 'INN409', 'Ficha vigente INN') : ''}</div><p class="sub">${esc(refs[0].clase + ' · ' + refs[0].edicion)}</p></div><div class="bar"><h2>${esc(rf)}</h2>${action('csv', 'CSV filtrado', 'secondary', 'refs')}</div>${message(ds ? 'Sección final de cada área. La evaluación requiere tres años calendario y representatividad estacional. El decreto no fija límites de cobre ni manganeso en esta tabla.' : 'Se trazan líneas solo al coincidir uso, matriz, parámetro, fracción y unidad. Los textos completos del INN requieren acceso de pago. Se enlazan sus fichas y las tablas públicas de contraste.')}${table(
        ['Parámetro', 'Fracción', 'Valor', 'Criterio', 'Fuente'],
        refs.map((r) => [
          esc(r.parametro),
          esc(r.fraccion),
          esc(limitLabel(r)),
          esc(r.criterio),
          link(r.fuente, 'Tabla'),
        ]),
      )}`,
    );
  }
}
function sourceList() {
  sources = db.sources.filter(
    (r) =>
      (!sf || sf === r.tema) &&
      (!sa || sa === r.acceso) &&
      norm([r.id, r.titulo, r.nota, r.detalle, r.tema, r.url].join(' ')).includes(norm(sq)),
  );
  html(
    'listS',
    heading(sources.length, 'fuentes', 'sources') +
      '<div class="paper">' +
      sources
        .slice(si * 12, si * 12 + 12)
        .map(
          (r) =>
            `<div class="source"><div class="rowhead"><small>${esc(r.id + ' · ' + r.tema)}</small>${status(r.acceso)}</div><h3>${link(r.url, r.titulo)}</h3><p>${esc(r.nota)}</p><small>${esc(r.detalle + ' · ' + r.version + ' · ' + r.estado)}</small><small>Recuperación o intento el ${date(r.recuperado, true)}${r.archivo?.startsWith('datos/') ? ' · En los datos, ' + esc(r.archivo) : ''}</small></div>`,
        )
        .join('') +
      '</div>' +
      pager(sources.length, si, 's', 12),
  );
}

function nearList(p) {
  if (p.x == null) return '';
  const [x, y] = xy([p.x, p.y]);
  const close = db.points.filter(
    (q) => q.x != null && q.id !== p.id && Math.hypot(x - xy([q.x, q.y])[0], y - xy([q.x, q.y])[1]) < 75,
  );
  return close.length
    ? '<h3 style="margin-top:22px">Otros puntos cercanos</h3><p class="muted">La distancia en el mapa no acredita conexión hidráulica.</p>' +
        close.map((q) => line('choose', q.n, q.lab, 'pin', q.id)).join('')
    : '';
}
function pointInfo(id) {
  const p = P[id],
    rs = all.filter((r) => r.punto_id === id).sort(byTime),
    lat = p.x == null ? 'Sin ubicación verificada' : fmt(p.y, 5) + '° lat. · ' + fmt(p.x, 5) + '° lon.';
  modal(
    p.n,
    `<p>${esc(p.lab)} · ${esc(p.mat)}</p>${pairs({
      'Ubicación WGS84': lat,
      Procedencia: p.ref,
      Precisión: p.prec,
      Identificador: p.code,
      Fechas: rs.length ? date(rs[0].fecha, true) + ' a ' + date(rs.at(-1).fecha, true) : null,
      Registros: rs.length || null,
      Parámetros: codeList(rs)
        .map((a) => a[1])
        .join(', '),
      'Otros rótulos': Object.keys(p.aliases || {}).join(' • '),
      'Nombres asociados': p.members?.join(', '),
    })}${link(p.source, 'Fuente de la ficha')}${rs.length ? `<p class="sub">${link(rs.at(-1).fuente, 'Documento de la última toma')}</p>` : message('El punto es una referencia de obra. No acredita apertura, cierre ni exposición.')}<div class="tools">${rs.length ? action('allPoint', 'Todos los parámetros', 'primary', id) : action('gates', 'Bitácora de obras', 'primary')}${p.x != null ? action('choose', 'Centrar en mapa', 'secondary', id) : ''}${db.hist[id] ? action('historic', 'Históricos', 'secondary', id) : ''}</div>${nearList(p)}`,
  );
}
function daily() {
  return (
    '<h3 style="margin:20px 0 12px">Manganeso comunicado · agua cruda</h3><p>Valores puntuales de las vocerías y notas. La fracción no está especificada. No se agregaron a la serie del operador ni se trataron como máximos diarios.</p>' +
    db.statements
      .map(
        (r) =>
          `<div class="source"><div class="rowhead"><b>${date(r.fecha_referida)} ${r.hora_de_lectura_informada} · ${r.cifra_comunicada} mg/L</b>${status(r.estado)}</div><p>${esc(r.nota)}</p><div class="inline">${link(r.contraste, r.contraste === S.SE32.url ? 'Gráfico oficial' : 'Texto oficial')} ${link(r.voceria, 'Vocería del ' + date(r.fecha_voceria) + ' · ' + r.minuto)}</div></div>`,
      )
      .join('') +
    action('csv', 'Descargar cifras comunicadas', 'secondary', 'statements')
  );
}
function showContrast(i) {
  const cross = [
    ['drinking', 'Ver máximos de la red'],
    ['sanEnrique', 'Ver gráfico de 32 días'],
    ['reports', 'Índice de informes'],
    ['gates', 'Bitácora de bocatomas'],
    ['t13', 'Abrir registro T13'],
  ][+i];
  modal(
    'Reporte Mapocho · 26 dic',
    compareCard(db.compare[i]) +
      (+i === 1 ? daily() : '') +
      `<div class="tools">${cross ? action(cross[0], cross[1], 'primary') : ''}${action('vt', 'Todos los contrastes', 'secondary', 'contraste')}</div>`,
  );
}
function downloads() {
  modal(
    'Descargar datos',
    (location.protocol === 'https:' || location.protocol === 'http:'
      ? '<div class="callout public-downloads"><a href="./Contraste_Reporte_Mapocho.pdf" target="_blank" rel="noopener">Contraste con Gob.cl · PDF ↗</a><a href="./Contrastes.xlsx" download>Revisión de las cifras · Excel ↓</a><a href="./datos.zip" download="Los_Bronces_v3_2_Datos.zip">Datos y mapas · ZIP ↓</a><a href="./SNIA_V8.zip" download>Archivos originales del visor MOP · ZIP ↓</a><a href="./index.html" download="Los_Bronces_Observatorio_v3_2.html">Tablero sin conexión · HTML ↓</a></div>'
      : '') +
    '<p>Los CSV usan punto y coma y codificación UTF-8. En cada tabla también puedes exportar la selección filtrada.</p>' +
      line('auditCSV', 'Discrepancias y respaldos', '15 casos, con documentos y enlaces en CSV','download') +
      line('snIndex', 'MOP · 223 estaciones', 'Catálogo en CSV, incluidas las 18 ubicaciones pendientes','download') +
      line('snJson', 'MOP · 150.505 registros', 'Serie completa y marcas de revisión en JSON','download') +
      [
        ['rows', 'Mediciones de 2026', '4.633 registros, incluidas marcas y agregados'],
        ['seDaily', 'San Enrique · 32 días', '28 máximos diarios y cuatro lecturas puntuales del gráfico oficial'],
        [
          'statements',
          'San Enrique · balances del 23 al 26 dic',
          'Lo que informan las vocerías, separado de los ensayos',
        ],
        ['red', 'Red potable · todos los agregados', 'Recuentos diarios, turbiedad, cloro y metales'],
        ['hist', 'Histórico DGA · JSON', '71.681 registros en 29 estaciones'],
        ['sourcesAll', 'Inventario de documentos', 'Enlaces, acceso, versión y fecha de revisión'],
        ['compare', 'Contraste con Reporte Mapocho', 'Ocho temas con respaldo y pendientes'],
        ['allvoices', 'Registro de vocerías', 'Pasajes, emisores y tiempos'],
        ['coverage', 'Cobertura audiovisual', 'Videos identificados y nivel de revisión'],
        ['allrefs', 'Normas, guías y uso', 'Tabla de referencias y condiciones'],
        ['gates', 'Bitácora de bocatomas', 'Organizaciones y referencias de obra'],
        ['eco', 'Suelo, biota y alimentos', 'Rangos, medianas y resultados pendientes'],
        ['points', 'Puntos · GeoJSON', 'WGS84, con geometría nula donde falta ubicación'],
        ['full', 'Base completa · JSON', 'Datos y capas del observatorio'],
      ]
        .map(([k, t, d]) => line('csv', t, d, 'download', k))
        .join(''),
  );
}
function dl(k) {
  const sets = {
    filtered: rows,
    historic: histRows,
    sources,
    refs,
    voices,
    sourcesAll: db.sources,
    allrefs: db.refs,
    allvoices: db.voices,
  };
  if (k === 'points') {
    let fc = {
      type: 'FeatureCollection',
      features: db.points.map(({ x, y, ...p }) => ({
        type: 'Feature',
        geometry: x == null ? null : { type: 'Point', coordinates: [x, y] },
        properties: p,
      })),
    };
    file('Puntos.geojson', JSON.stringify(fc), 'application/geo+json');
    return;
  }
  if (k === 'full' || k === 'hist') {
    file(
      k === 'full' ? 'Base_completa.json' : 'Historico_DGA.json',
      JSON.stringify(k === 'full' ? db : db.hist),
      'application/json',
    );
    return;
  }
  csv(
    {
      seDaily: 'San_Enrique_32_dias',
      statements: 'San_Enrique_comunicados',
      red: 'Agregados_red',
      filtered: 'Mediciones_filtradas',
      historic: 'Historico_filtrado',
      sources: 'Fuentes_filtradas',
      refs: 'Referencias_filtradas',
      voices: 'Vocerias_filtradas',
      allvoices: 'Vocerias',
      allrefs: 'Referencias',
      sourcesAll: 'Inventario',
      rows: 'Mediciones',
      compare: 'Contraste_Mapocho',
      eco: 'Suelos_biota_alimentos',
      timeline: 'Cronologia',
      gates: 'Bocatomas',
      coverage: 'Cobertura',
      reports: 'Informes_DGA',
    }[k],
    sets[k] || db[k],
  );
}
function switchV(k) {
  vt = k;
  vi = 0;
  go('vocerias');
}
function switchS(k) {
  st = k;
  si = 0;
  go('fuentes');
}
function paginate(key) {
  const n = key[1] === '+' ? 1 : -1;
  if (key[0] === 'n') return sn.paginate(n);
  if (key[0] === 'm') {
    index += n;
    measureTable();
    $('tableout').scrollIntoView();
  }
  if (key[0] === 'h') {
    hi += n;
    historyTable();
    $('histRows').scrollIntoView();
  }
  if (key[0] === 'v') {
    vi += n;
    voiceList();
    $('listV').scrollIntoView();
  }
  if (key[0] === 's') {
    si += n;
    sourceList();
    $('listS').scrollIntoView();
  }
}
const handlers = {
  snReport: id => sn.report(id),
  snHistory: id => sn.history(id),
  snAbout: () => sn.about(),
  snFind: () => sn.search(false),
  snMissing: () => sn.search(true),
  snPick: (v) => sn.jump(v,$('dialog').open && $('snHas')?.value ? +$('snHas').value : undefined),
  auditCSV: () => csv('Contrastes_Los_Bronces',db.audit),
  snPeriod: (v) => sn.period(v),
  snShift: (v) => sn.move(+v),
  snExport: () => sn.exportRows(),
  snStations: () => sn.exportStations(),
  snDetail: (v) => sn.detail(+v),
  snPin: (v) => sn.pin(v),
  snIndex: () => sn.exportStations(true),
  snJson: () => file('SNIA.json',JSON.stringify(db.snia),'application/json'),
  download: downloads,
  csv: dl,
  close: closeDialog,
  plus: () => changeZoom(1.65),
  minus: () => changeZoom(1 / 1.65),
  home: () => {
    home();
    drawMap();
  },
  layers: showLayers,
  search: () => findPoints(),
  pending: () => findPoints(true),
  choose: (v) => pick(v, true),
  point: pointInfo,
  filtered: (id) => openData(id, param),
  allPoint: (id) => openData(id),
  row: showRow,
  focusRow: (id) => {
    const r = all.find((x) => x.id === id);
    openData(r.punto_id, r.codigo);
  },
  red: () => showContrast(0),
  rio: () => showContrast(7),
  riego: () => showContrast(3),
  contrast: showContrast,
  historic: chooseHistory,
  histInfo: () => modal('Cómo comparar años', historyText + ref('hist', 'Descarga original DGA')),
  current: (c) => openData(hs, c),
  refs: () => {
    rf = page === 'mediciones' && f.usage !== 'none' ? f.usage : defaultUse(selected);
    if (rf === 'none') rf = 'NCh1333';
    switchS('referencias');
  },
  more: () => {
    moreFilters = !moreFilters;
    measureView();
    $('expand').focus({ preventScroll: true });
  },
  reset: () => {
    moreFilters = false;
    index = 0;
    f = fresh();
    measureView();
  },
  page: paginate,
  vt: switchV,
  st: switchS,
  gates: () => switchV('bocatomas'),
  reports: () => switchS('informes'),
  clearV: () => {
    vq = vf = vs = vd = '';
    switchV('prensa');
  },
  t13: () => {
    vf = vs = vd = '';
    vq = 'T13 clip';
    switchV('prensa');
  },
  voice: (v) => {
    vf = vs = '';
    vd = '2026-12-26';
    vq = v;
    switchV('prensa');
  },
  drinking: () => openData('RED', 'Mn'),
  sanEnrique: () => go('san-enrique'),
  intake: () => openData('SE', 'Mn-d'),
  maipo: () => openData('P3', 'Cu'),
  mn: () => {
    f = {
      ...fresh(),
      codigo: 'Mn',
      laboratorio: 'Laboratorio Ambiental DGA',
      desde: '2026-12-01',
      hasta: '2026-12-04',
    };
    index = 0;
    go('mediciones');
  },
  corte: () =>
    modal(
      'Qué cubre este corte',
      `<p>Edición independiente del 26 de diciembre de 2026, sin actualización automática. Cada fuente tiene una fecha distinta.</p>${pairs({ DGA: '29 informes de 2026 y cuatro antecedentes de 2024 y 2025. Última toma el 17 dic.', 'Visor MOP': '150.505 registros en 223 fichas de cinco organismos. Última fecha del conjunto el 17 dic.', CEA: 'Muestras del 19 al 23 dic, presentadas por el titular.', Maipo: 'PUCV y UPLA, toma del 20 dic.', 'Red potable': 'Máximos diarios del 1 nov al 21 dic.', 'San Enrique': 'Autocontrol del 23 al 30 nov. Gráfico oficial del 25 nov al 26 dic, separado de las lecturas del operador.', Canales: 'Tabla de ANAM del 22 y 23 dic.' })}<p>Para decisiones de hoy, revisa las indicaciones vigentes de la autoridad. ${ref('S8', 'Reporte oficial')} · Salud Responde <a href="tel:6003607777">600 360 7777</a>.</p>${action('vt', 'Contrastar el reporte', 'primary', 'contraste')}`,
    ),
  credits: () =>
    modal(
      'Cartografía y alcance',
      `<p>Relieve derivado de ${ref('aws', 'Mapzen Terrarium')}. Zonas urbanas, ciudades y vías de ${ref('ciudad', 'Natural Earth')}. Los nombres son orientativos. Norte arriba, escala aproximada a la latitud de Santiago.</p><p>${ref('S30', 'Trazados del MOP')} · ${ref('S31', 'Catastro DGA')} · ${ref('activa', 'Estaciones activas')} · ${ref('S26', 'Referencias de obras vía USACH')}. Posiciones WGS84. Revisa la fuente y precisión en cada ficha.</p><p>Los puntos de CEA provienen del informe del titular en la SMA. Las líneas azules muestran cauces, sin indicar trayectoria ni concentración del derrame. No hay una capa espacial de exposición comprobada.</p>${action('layers', 'Elegir capas', 'primary')}`,
    ),
  coverage: () =>
    modal(
      'Cobertura audiovisual',
      `<p>Entre el 25 nov y el 26 dic se identificaron ${db.coverage.length} videos del canal de Gobierno y del enlace T13 en conjunto. En ${db.coverage.filter((r) => r.afirmaciones).length} se registraron pasajes con audio o rótulos revisados. Se usaron títulos, subtítulos y reconocimiento de voz local para localizar menciones. La hora se cotejó con los metadatos de cada emisión. El rastreo no garantiza cobertura de todas las cuentas ministeriales, regionales o emisiones retiradas.</p><p>La hora corresponde a Chile continental. El minutaje empieza al inicio de cada video. Los resúmenes y recortes no agregan campañas ni muestras.</p>${action('csv', 'Descargar cobertura', 'primary', 'coverage')}${db.coverage.map((r) => `<div class="source"><b>${date(r.fecha)} · ${esc(r.hora_local)}</b><p>${link(r.fuente, r.titulo)}</p><small>${esc(r.revision)} · ${r.afirmaciones} afirmaciones</small></div>`).join('')}`,
    ),
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]'),
    row = e.target.closest('[data-row]');
  if (row) showRow(row.dataset.row);
  if (b) {
    e.preventDefault();
    handlers[b.dataset.action](b.dataset.value);
  }
  const l = e.target.closest('nav a,.brand');
  if (l && l.hash === location.hash) {
    e.preventDefault();
    route();
  }
});
document.addEventListener('keydown', (e) => {
  const t = e.target.closest('[data-row]');
  if (t && ['Enter', ' '].includes(e.key)) {
    e.preventDefault();
    showRow(t.dataset.row);
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'sq') {
    sq = e.target.value;
    si = 0;
    sourceList();
  }
  if (e.target.id === 'vq') {
    vq = e.target.value;
    vi = 0;
    voiceList();
  }
});
document.addEventListener('change', (e) => {
  const { id, value: v, dataset } = e.target;
  if (dataset.layer) {
    layers[dataset.layer] = e.target.checked;
    drawMap();
    inspector();
    return;
  }
  if (id === 'param') {
    param = v;
    inspector();
    $('param').focus({ preventScroll: true });
  }
  if (id.startsWith('f-')) {
    const k = id.slice(2);
    f[k] = v;
    index = 0;
    if (k === 'punto_id') {
      f.laboratorio = f.matriz = f.estado = '';
      f.usage = defaultUse(v);
      if (v && !all.some((r) => r.punto_id === v && r.codigo === f.codigo)) f.codigo = '';
    }
    measureView();
  }
  if (id.startsWith('h-')) {
    if (id === 'h-s') {
      missingHist = db.hist[hs][hc]?.label || '';
      hs = v;
    }
    if (id === 'h-c') {
      hc = v;
      missingHist = '';
    }
    if (id === 'h-m') hm = v;
    if (id === 'h-y') hy = v;
    hi = 0;
    historyView();
  }
  if (['vf', 'vs', 'vd'].includes(id)) {
    if (id === 'vf') vf = v;
    if (id === 'vs') vs = v;
    if (id === 'vd') vd = v;
    vi = 0;
    voiceList();
  }
  if (['sf', 'sa'].includes(id)) {
    if (id === 'sf') sf = v;
    if (id === 'sa') sa = v;
    si = 0;
    sourceList();
  }
  if (['rf', 'ra'].includes(id)) {
    if (id === 'rf') rf = v;
    else ra = v;
    sourceView();
  }
  if (id && $(id) && $(id) !== e.target) $(id).focus({ preventScroll: true });
});
html(
  'quick',
  line(
    'vt',
    '¿Qué dice el Reporte Mapocho?',
    'Ocho contrastes con datos y documentos oficiales.',
    'compare',
    'contraste',
  ) +
    line(
      'maipo',
      'Dos resultados de cobre en el Maipo',
      'P3/M3 · Comparar los laboratorios PUCV y UPLA.',
      'flask',
    ) +
    line(
      'contrast',
      'Manganeso en San Enrique',
      'Revisar las cuatro vocerías y su respaldo en el gráfico.',
      'waves',
      '1',
    ) +
    line(
      'st',
      'Cómo interpretar los datos',
      'Afluentes, antecedentes históricos y límites del análisis.',
      'file',
      'metodo',
    ),
);
html(
  'latest',
  line(
    'voice',
    'Salud precisa una excepción para las lechugas',
    '26 dic · May Chomali · 20:10–20:36',
    'play',
    'excepción',
  ) +
    line(
      'voice',
      'Reapertura anunciada para 19 bocatomas',
      '26 dic · Daniel Mas · 05:18–05:36',
      'play',
      'levantamiento general',
    ) +
    line(
      'voice',
      'Manganeso en la captación de San Enrique',
      '26 dic · Daniel Mas · 04:42–04:58',
      'play',
      '0,601',
    ) +
    line('t13', 'Verificación del clip de T13', '26 dic · Audio, minutaje y contexto de la vocería.', 'mic'),
);
/* SAN_ENRIQUE */
new ResizeObserver(() => {
  if (page === 'mapa') drawMap();
}).observe($('map'));
let timer;
window.addEventListener('resize', () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (page === 'mapa') inspector();
    if (page === 'mediciones') measureView();
    if (page === 'historicos') historyView();
    if (page === 'snia') sn.resize();
  }, 150);
});
route();
