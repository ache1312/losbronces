// Vista del consolidado SNIA. Los ID de ficha pertenecen a la versión V8 del visor.
const sn = (() => {
  const {stations, params, series, notes, origins, url} = db.snia;
  const byID = new Map(stations.map(a => [a.id, a]));
  const org = a => a.o === 'AngloAmerican' ? 'Anglo American' : a.o;
  const pins = stations.map(a => ({id:'sn-'+a.id, sid:a.id, n:a.n, lab:org(a), mat:a.kind,
    type:'SNIA', x:a.x ?? null, y:a.y ?? null}));
  const map = Object.fromEntries(pins.map(p=>[p.id,p]));
  const matches = new Map(stations.flatMap(a => a.links.map(k=>[k,a])));
  const source = a => url+'data/h/'+a.id+'.json';
  const coord = a => !a.loc ? 'Sin coordenadas en el visor' :
    'WGS84 · '+a.y.toFixed(5)+', '+a.x.toFixed(5)+'. '+(a.m ? 'El visor muestra la posición más frecuente de '+a.m+' ubicaciones.' : 'Precisión sin informar.');
  const note = r => [...(r[4]||'')].map(k=>notes[k]).join(' ');
  const number = n => typeof n === 'number' ? n.toLocaleString('es-CL',{maximumFractionDigits:12}) : n;
  const show = r => esc(r[3]+number(r[2]));
  const stamp = r => date(r[0], true)+(r[1] ? ' · '+r[1] : '');
  const codes = a => Object.keys(series[a.id]).map(Number);
  const has = (a,k) => Number.isInteger(k) && codes(a).includes(k);
  const byCode = (a,c) => codes(a).find(k => params[k].code === c && c);
  const unit = p => p.unit || (p.i===30 ? 'Sin unidad' : 'Unidad no indicada');
  const routeFor = (a,k) => 'snia/'+a.id+'/'+k;
  const eventDate='2026-11-25', lastDay='2026-12-17';
  function preferred(a) {
    const list=codes(a);
    if(a.id==='1')return 46;
    return [12,46,5,0,1].find(n=>list.includes(n)) ?? list[0];
  }
  let a=byID.get('190'), k=12, range='',from='',to='', rows=[],visible=[],cur=0,part=0,found=[];
  const data=()=>series[a.id][k];
  const inRange=d=>(!from || from<=d)&&(!to || d<=to);
  function related(id,code) {
    const x=id==='SE' ? byID.get('1') : matches.get(id);
    if(!x)return '';
    const i=byCode(x,code), back=i??preferred(x);
    const t=i==null ? 'Ver estación en datos del MOP' : id==='SE' ? 'Ver la serie del MOP' : 'Comparar con el visor del MOP';
    return `<a class="sn-related" href="#${routeFor(x,back)}">${icon('compare')}${t}${icon('right')}</a>`;
  }
  function inspect(id) {
    const st=byID.get(map[id].sid), code=preferred(st), p=params[code],
      records=series[st.id][code], final=records.at(-1);
    const neighbors=stations.filter(it=>it.loc && it.id!==st.id &&
      Math.abs(st.x-it.x)<.00008 && Math.abs(st.y-it.y)<.00008);
    html('inspector',`<div><span class="eyebrow">Visor del MOP · ${esc(org(st))}</span><h2>${esc(st.n)}</h2>
      <p class="muted">${esc(st.kind)} · Ficha ${st.id}</p></div>
      <p>${fmt(st.r)} registros · ${codes(st).length} parámetros<br>${date(st.start,true)} al ${date(st.end,true)}</p>
      <div class="callout"><b>${esc(p.name)}</b><p>${stamp(final)} · ${show(final)} ${esc(p.unit)}</p>
        <small>Último registro del parámetro en el visor. ${esc(note(final))}</small></div>
      <small>${esc(coord(st))}</small>
      ${layers.SNIA?'':message('Capa oculta. '+action('layers','Ver capas','bare'))}
      <div class="inline">${link(source(st),'Datos originales')} ${ref('SNIA','Visor del MOP')}</div>
      <button class="primary" data-action="snPick" data-value="${st.id}">Explorar mediciones ${icon('arrow')}</button>
      ${neighbors.length ? '<small>Otros puntos en esta ubicación o muy próximos</small>'+neighbors.map(it=>action('choose',esc(it.n),'bare','sn-'+it.id)).join('') : ''}
      ${st.links.map(pt=>action('allPoint','Informes de '+esc(P[pt].n),'bare',pt)).join('')}`);
  }
  function pin(id) {
    const st=byID.get(id);
    if(st?.loc) pick('sn-'+id,true);
  }
  function jump(id,code) {
    const st=byID.get(id);
    if (!st) return;
    go(routeFor(st,has(st,code)?code:preferred(st)));
  }
  function search(missing=false) {
    modal('Buscar en el visor del MOP',
      field('snQuery','Estación, río o código','search','','Ej. San Enrique, Molina o 190')+
      '<div class="sn-filterrow">'+select('snOrg','Organismo',origins.map(t=>[t.id,t.label]),'','Todos')+
      select('snKind','Tipo de punto',picker('kind',stations),'','Todos')+
      select('snPlace','Ubicación',[['yes','En el mapa'],['no','Sin coordenadas']],missing?'no':'','Todas')+
      select('snHas','Parámetro',params.map(p=>[p.i,p.label]).sort((a,b)=>a[1].localeCompare(b[1],'es')),'','Todos')+
      '</div><div class="sn-findcount"><b id="snFoundCount" aria-live="polite"></b>'+
      action('snStations',icon('download')+' CSV de estaciones','bare')+'</div><div id="snFound"></div>');
    function filter() {
      const q=norm($('snQuery').value).trim().split(/\s+/),
        orgID=$('snOrg').value, kind=$('snKind').value, place=$('snPlace').value, param=$('snHas').value;
      found=stations.filter(s=> {
        const keys=norm([s.n,org(s),s.id,s.kind,...s.links,...(s.id==='1'?['San Enrique']:[])].join(' '));
        return q.every(t=>keys.includes(t)) && (!orgID||s.o===orgID) &&
          (!kind||s.kind===kind) && (!place||s.loc===(place==='yes')) && (!param||has(s,+param));
      }).sort((x,y)=>x.n.localeCompare(y.n,'es'));
      $('snFoundCount').textContent=found.length+' de 223 fichas';
      document.querySelector('#modalBody [data-action="snStations"]').disabled=!found.length;
      html('snFound',found.map(it=>line('snPick',it.n,
          org(it)+' · '+it.kind+' · '+date(it.end,true)+(it.loc?'':' · Sin coordenadas'),it.loc?'pin':'file',it.id)).join('')
        || message('No hay coincidencias. Prueba otro nombre o amplía los filtros.'));
    }
    $('snQuery').oninput=filter;
    for(const id of ['snOrg','snKind','snPlace','snHas']) $(id).onchange=filter;
    filter(); $('snQuery').focus();
  }
  function exportStations(full=false) {
    csv('SNIA_estaciones', (full?stations:found).map(s=>({ficha:s.id,estacion:s.n,organismo:s.o,tipo:s.b,
      tipo_busqueda:s.kind,registros:s.r,parametros:codes(s).length,desde:s.start,hasta:s.end,
      longitud:s.x,latitud:s.y,ubicacion:coord(s),fuente:source(s)})));
  }
  function about(){
    modal('Cómo leer los datos del MOP',`<p>El ${ref('SNIA','visor ciudadano')} reúne 150.505 registros en 223 fichas de cinco organismos. Hay 145.789 registros anteriores a 2026. La fecha más reciente del conjunto es el 17 de diciembre de 2026. Cada estación tiene su propio período.</p>
    <p>Una muestra puede aportar varios resultados. Las series del visor, del histórico de la DGA y de los PDF se consultan por separado. No sumes sus cantidades como muestras distintas.</p>
    <h3>Cómo comparamos</h3><p>Vinculamos nombres y tramos. Desde el 25 de noviembre comparamos por fecha, parámetro y fracción cuando las unidades lo permiten. Una misma cifra puede aparecer en dos publicaciones. Las horas diferentes o ausentes se indican en la tabla.</p>
    <p>Se conservan los signos &lt; y &gt;. El gráfico muestra el límite con un punto vacío. Los valores con unidad dudosa, seis registros de pH por revisar, las fechas ajustadas en A3 y las repeticiones se mantienen en la tabla.</p>
    <p>El visor no identifica todos los métodos ni los usos de cada punto. Para consultar las referencias por uso, abre la medición del informe correspondiente.</p>
    <p>205 fichas tienen coordenadas. ${action('snMissing','Ver las 18 pendientes','bare')}</p>
    <p>Versión del MOP · ${esc(db.snia.source)}. Consulta del 26 dic 2026. ${ref('SNM','Catálogo original')}</p>
    <div class="tools">${action('snIndex','Estaciones CSV')}${action('snJson','Series JSON')}</div>`);
  }
  function earlier(){
    return `<div class="bar"><h2>Cuatro antecedentes de 2024 y 2025</h2></div>
    <p>El ${ref('IDA26','índice del 26 de diciembre')} conserva los 29 informes anteriores. Los cuatro enlaces agregados entregaron un único PDF. El informe 141/26 reaparece en sus páginas 18 a 20 y ya estaba registrado.</p>
    ${table(['Informe','Primera toma','Emisión','Páginas'],db.snia.earlier.map(t=>[
        link(t.url+'#page='+t.paginas.split('–')[0],t.informe),date(t.fecha_inicial,true),date(t.emision,true),t.paginas]))}`;
  }
  function open(){
    const [,id,n]=location.hash.split('/');
    a=byID.get(id)||byID.get('190');
    k=has(a,Number(n))?Number(n):preferred(a);
    for(const l of document.querySelectorAll('.sn-quick a')) {
      if(l.hash.split('/')[1]===a.id)l.setAttribute('aria-current','location');
      else l.removeAttribute('aria-current');
    }
    const opts=codes(a).map(i=>[i,params[i].label+(params[i].label!==params[i].name || !params[i].unit ?
      '' : ' · '+params[i].unit)]).sort((x,y)=>x[1].localeCompare(y[1],'es'));
    const fieldBtn=`<div class="sn-station"><span>Estación · ${esc(org(a))}</span>
      <button data-action="snFind" aria-label="Buscar otra estación. Actual, ${esc(a.n)}">${icon('search')}<b>${esc(a.n)}</b>${icon('right')}</button></div>`;
    html('snFilters',fieldBtn+select('snParam','Parámetro',opts,k)+
      '<div class="sn-dates">'+field('snFrom','Desde','date','')+field('snTo','Hasta','date','')+'</div>');
    $('snParam').onchange=e=>jump(a.id,+e.target.value);
    for(const id of ['snFrom','snTo']) {
      $(id).min='1966-05-28'; $(id).max='2026-12-26';
      $(id).onchange=()=>{from=$('snFrom').value;to=$('snTo').value;range='custom';render();};
    }
    const hasEvent=data().some(r=>r[0]>=eventDate);
    period(hasEvent && data()[0][0]<'2026'?'event':'all');
  }
  function period(p) {
    range=p;
    from=p==='event'?eventDate:p==='year'?'2026-01-01':'';
    to=p==='before'?'2025-12-31':p==='event'||p==='year'?'2026-12-26':'';
    $('snFrom').value=from;$('snTo').value=to;
    render();
  }
  function render(){
    for (const id of ['snFrom','snTo']) {
      const input=$(id); input.parentElement.dataset.date=input.value?date(input.value,true):id==='snFrom'?'Inicio':'Fin';
    }
    part=0;
    rows=data().map((r,i)=>({id:a.id+'.'+k+'.'+(i+1),r,i})).filter(o=>inRange(o.r[0]));
    rows.sort((l,r)=>l.r[0].localeCompare(r.r[0])||l.r[1].localeCompare(r.r[1])||l.i-r.i);
    visible=rows.filter(o=>typeof o.r[2]==='number' && !/[RMPUB]/.test(o.r[4]||''));
    cur=visible.length-1;
    const years=[['event','Desde el 25 nov 2026'],['before','Antes de 2026'],['all','Todo']];
    const p=params[k],first=data()[0][0],last=data().at(-1)[0];
    const alerts=unique(rows.flatMap(o=>[...(o.r[4]||'')].filter(c=>'MPRUBTEL'.includes(c))));
    const help=!rows.length ? message(from&&to&&from>to?'La fecha inicial debe ser anterior o igual a la final.':
        'No hay datos del visor en estas fechas. '+action('snPeriod','Ver todo el período','bare','all')) :
        !visible.length ? message('Consulta los resultados y las marcas originales en la tabla.') :
        `<div class="sn-key"><span><i></i>Valor publicado</span>${visible.some(o=>o.r[3])?'<span><i class="open"></i>Límite informado</span>':''}
        <span>${esc(unit(p))}</span></div><svg id="snPlot" tabindex="0" role="slider" aria-label="Serie temporal, usa las flechas para recorrerla" aria-orientation="horizontal"></svg>
        <div class="sn-readout"><button data-action="snShift" data-value="-1" id="snPrev" aria-label="Registro anterior">${icon('left')}</button>
        <div id="snValue" aria-live="polite"></div><button data-action="snShift" data-value="1" id="snNext" aria-label="Registro siguiente">${icon('right')}</button></div>`;
    html('snMain',`<div class="sn-row"><h2>${esc(p.name)}</h2>
      <div class="sn-periods" role="group" aria-label="Período">${years.map(([v,t])=>`<button data-action="snPeriod" data-value="${v}" aria-pressed="${range===v}">${t}</button>`).join('')}</div></div>
      <p class="muted">${esc(a.kind)} · Del ${date(first,true)} al ${date(last,true)}</p>
      ${help}${alerts.length?'<p class="sn-warning">'+alerts.map(c=>esc(notes[c])).join(' ')+' Se conservan las filas en la tabla.</p>':''}
      <div class="sn-foot">${link(source(a),'Fuente MOP · ficha '+a.id)}
      ${a.loc?action('snPin',icon('pin')+' Mostrar en mapa','bare',a.id):'<span>Sin coordenadas en el visor</span>'}</div>`);
    compare();
    renderTable();
    draw();
  }


  function draw(){
    const svg=$('snPlot');
    if(!svg || !visible.length || !svg.clientWidth)return;
    const w=svg.clientWidth,h=svg.clientHeight,
      vals=visible.map(o=>o.r[2]),min=Math.min(...vals,0),max=Math.max(...vals,0);
    const raw=(max-min||1)/4, base=10**Math.floor(Math.log10(raw)),
      tick=([1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(v=>v*base>=raw)||10)*base,
      lo=Math.floor(min/tick),hi=Math.max(Math.ceil(max/tick),lo+1);
    const axis=n=>Number((n*tick).toPrecision(9)).toLocaleString('es-CL',{maximumFractionDigits:10});
    const left=Math.max(31,Math.max(axis(lo).length,axis(hi).length)*7+8),
      right=w-11,top=26,bottom=h-33,
      y=n=>bottom-(bottom-top)*(n/tick-lo)/(hi-lo);
    const times=visible.map(({r})=>Date.parse(r[0]+'T'+(r[1]||'00:00')+':00Z'));
    const span=times.at(-1)-times[0];
    const x=i=>span?left+8+(right-left-16)*(times[i]-times[0])/span:(left+right)/2;
    let t='';
    for(let j=lo;j<=hi;j++){
      t+=`<path stroke="#dce5e7" d="M${left} ${y(j*tick)}H${right}"/><text x="${left-7}" y="${y(j*tick)+4}" text-anchor="end">${axis(j)}</text>`;
    }
    const focus=visible[cur].r,pos=x(cur);
    t+=`<path stroke="#64889b" stroke-dasharray="3 4" d="M${pos} ${top}V${bottom}"/>`;
    visible.forEach(({r},i)=>{
      if(i===cur)return;
      t+=`<circle cx="${x(i)}" cy="${y(r[2])}" r="${visible.length>100?2.7:4.4}" fill="${r[3]?'white':'#087565'}"
        stroke="${r[3]?'#a14f14':'#087565'}" stroke-width="${r[3]?1.6:1}" opacity="${visible.length>100?.68:1}"/>`;
    });
    const sameDay=visible[0].r[0]===visible.at(-1).r[0];
    const sameYear=visible[0].r[0].slice(0,4)===visible.at(-1).r[0].slice(0,4);
    const stampAt=i=>sameDay && span && visible[i].r[1] ? visible[i].r[1] : date(visible[i].r[0],!sameYear);
    const sparse=visible.length<=5 && visible.every((v,i)=>!i || x(i)-x(i-1)>(sameYear?55:95));
    for(let j=0;j<visible.length;j++){
      if(!span && j || !sparse && j && j!==visible.length-1)continue;
      const anchor=span===0?'middle':j===0?'start':j===visible.length-1?'end':'middle';
      t+=`<text x="${x(j)}" y="${bottom+24}" text-anchor="${anchor}">${stampAt(j)}</text>`;
      const v=show(visible[j].r);
      if(sparse && v.length<=8){
        const tx=Math.min(right-20,Math.max(left+20,x(j)));
        t+=`<text x="${tx}" y="${y(vals[j])-14}" class="sn-tag" text-anchor="middle">${v}</text>`;
      }
    }
    const color=focus[3]?'#ae5816':'#00665a';
    t+=`<circle cx="${pos}" cy="${y(vals[cur])}" r="10" fill="${color}" opacity=".18"/><circle
      cx="${pos}" cy="${y(vals[cur])}" r="5.7" fill="${focus[3]?'#fff':color}" stroke="${focus[3]?color:'#fff'}" stroke-width="2"/>`;
    svg.innerHTML=t;
    svg.setAttribute('aria-valuemin','1');svg.setAttribute('aria-valuemax',String(visible.length));
    svg.setAttribute('aria-valuenow',String(cur+1));
    svg.setAttribute('aria-valuetext',stamp(focus)+' · '+focus[3]+number(focus[2])+' '+params[k].unit);
    svg.onclick=e=>{
      const b=svg.getBoundingClientRect(),tx=e.clientX-b.left,ty=e.clientY-b.top;
      let best=Infinity;
      visible.forEach(({r},i)=>{
        const dist=Math.hypot(x(i)-tx,y(r[2])-ty);
        if(dist<best){cur=i;best=dist;}
      });
      draw();
    };
    svg.onkeydown=e=>{
      const nav={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,Home:-visible.length,End:visible.length};
      if(Object.hasOwn(nav,e.key)){e.preventDefault();move(nav[e.key]);}
    };
    const tag=focus[3] ? ' · Límite informado' : '';
    html('snValue',`<strong>${show(focus)} ${esc(params[k].unit)}</strong><span>${stamp(focus)}${tag}</span>
      <small>${fmt(cur+1)} de ${fmt(visible.length)} puntos · ${action('snDetail','Ver ficha','bare',visible[cur].i)}</small>`);
    $('snPrev').disabled=!cur; $('snNext').disabled=cur===visible.length-1;
  }
  function move(n){
    cur=Math.max(0,Math.min(cur+n,visible.length-1));draw();
  }

  // La comparación solo enfrenta fechas del período de emergencia, con las dos fuentes visibles.
  function compare(){
    const p=params[k], before=rows.filter(o=>o.r[0]<'2026'), later=rows.filter(o=>o.r[0]>=eventDate);
    const old=a.links.filter(id=>db.hist[id]);
    const refs=p.code?all.filter(r=>a.links.includes(r.punto_id)&&r.codigo.split('~')[0]===p.code&&
      r.fecha>=eventDate&&inRange(r.fecha)):[];
    let result='';
    if(a.id==='1'||a.id==='192'||a.id==='2'){
      result='<h3>¿Corresponde al gráfico del Gobierno?</h3>';
      if(a.id==='1')result+=`<p>Esta ficha reúne el agua cruda a la entrada de la planta. La planilla de Aguas Andinas identifica el programa de San Enrique.</p>
        <p>De los 210 registros de manganeso disuelto, 170 están en la hoja de la emergencia. De los otros 40, 24 son anteriores al 23 de noviembre y 16 repiten una cifra un minuto después.</p>
        <p>Los seis máximos del 25 al 30 de noviembre coinciden al redondear. El gráfico oficial no precisa la fracción.</p>`;
      if(a.id==='192')result+=`<p>Aquí hay 32 resultados de 27 parámetros en dos fechas. Solo cuatro son de manganeso, dos de total y dos de disuelto.</p>
        <p>El gráfico de Gobierno abarca 32 días. Para ver las lecturas de noviembre, consulta <a href="#snia/1/46">Llegada a planta</a>.</p>`;
      if(a.id==='2')result+='<p>La SISS publicó cuatro lecturas del 3 de diciembre bajo un nombre genérico. No consta qué planta es. Se mantienen aparte y no se usan para calcular un máximo de San Enrique.</p>';
      result+=`<div class="sn-actions"><a href="#san-enrique">Ver los 32 días del Gobierno →</a>
        ${a.id!=='2'?ref('SEA3','Planilla A3 de noviembre'):''}</div>`;
    } else if (a.links.length && (refs.length || later.length && p.code)){
      result='<h3>Visor e informes DGA</h3><p class="muted">Días con datos desde el 25 nov de 2026 en el período elegido. '+esc(p.unit)+'</p>';
      const dates=unique([...later.map(o=>o.r[0]),...refs.map(r=>r.fecha)]).sort();
      result+=`<table class="sn-cross"><thead><tr><th>Día</th><th>Visor MOP</th><th>Informe DGA</th></tr></thead><tbody>`;
      for(const d of dates){
        const x=later.filter(o=>o.r[0]===d),y=refs.filter(r=>r.fecha===d);
        result+=`<tr><td>${date(d)}</td><td>${x.map(({r})=>`<b>${show(r)}</b><span>${r[1]||'Sin hora'}</span>`).join('')||'—'}</td>
        <td>${y.map(r=>`<b>${esc(r.original)}</b><span>${r.hora||'Sin hora'} · ${link(r.fuente,r.informe)}</span>`).join('')||'—'}</td></tr>`;
      }
      result+='</tbody></table><small>El guion indica que falta ese resultado en los archivos revisados.</small>';
      const different=later.some(({r})=>r[4]?.includes('D'));
      if(different)result+='<p class="sn-warning">Hay cifras iguales con hora distinta o sin hora. No se cuentan como dos muestras independientes.</p>';
      if(later.some(({r})=>r[4]?.includes('C')))result+='<p>Hay cifras que coinciden al redondear a los decimales del informe.</p>';
      if(later.some(({r})=>r[4]?.includes('S')))result+='<p>El informe 407/26 marca el arsénico en análisis. El visor ya muestra cifras. Falta confirmar el informe que las respalda.</p>';
      if(a.id==='200' && [12,46,16,41].includes(k)&&inRange('2026-12-10'))
        result+='<p>El 10 de diciembre la cifra del visor coincide con 412-A/26. Falta la hora en la descarga del visor. Se conservan por separado las versiones de laboratorio.</p>';
      if(a.id==='195')result+='<p>El visor asocia varias ubicaciones al nombre Río Molina. Falta comprobar la posición de cada toma.</p>';
      if(a.links.length===1)result+=`<div class="sn-actions">${action('snReport','Abrir mediciones del informe '+icon('arrow'),'bare',a.links[0])}</div>`;
    } else {
      result=`<h3>De dónde vienen las cifras</h3><p>${esc(org(a))} · ${esc(a.kind)}. Esta ficha reúne ${fmt(a.r)} resultados de ${codes(a).length} parámetros.</p>
      <p>La fecha más reciente de esta estación es el ${date(a.end,true)}. Cada parámetro puede tener un período distinto.</p>`;
      if(!a.loc)result+='<p>Sin coordenadas verificables en la fuente. No se dibuja un marcador.</p>';
      if(!a.links.length)result+='<p>Esta ficha se conserva por separado. Un nombre parecido no demuestra que dos mediciones provengan del mismo punto.</p>';
    }
    if(rows.some(o=>/[BT]/.test(o.r[4]||''))) result+='<p><a href="#discrepancias">Qué pasó con estas mediciones</a> · '+ref('SEA3','Planilla A3')+'</p>';
    if(a.o==='AngloAmerican' && k===0 && later.length)
      result+='<p>El visor reúne el pH de terreno y el pH de laboratorio bajo un solo nombre. Se mantienen las dos lecturas con sus valores publicados.</p>';
    for(const q of db.snia.field.filter(x=>x.ficha===a.id && x.k===k && inRange(x.day))){
      result+='<p class="sn-warning">'+date(q.day)+' · El informe de terreno indica <b>'+esc(q.pdf.replace('.',','))+
        '</b>. La planilla y el visor indican <b>'+esc(q.sheet.replace('.',','))+'</b>. '+link(q.url,'Anexo SMA')+' · fila '+q.row+
        ' · '+esc(q.file)+' · pág. 4. <a href="#discrepancias/'+(a.id==='217'&&k===0?'ph':'terreno')+'">Leer la revisión</a></p>';
    }
    if(rows.some(o=>o.r[4]?.includes('L')))result+='<p><a href="#discrepancias/limites">Revisar los límites de detección</a></p>';
    if(a.id==='217' && [5,12].includes(k) && inRange('2026-12-04'))result+='<p><a href="#discrepancias/ausencia">Ver el resultado de CEA del 4 de diciembre que falta en esta ficha</a></p>';
    if(before.length && old.length){
      const n=before.filter(o=>o.r[4]?.includes('F')).length;
      result+=`<p>${n?fmt(n)+' filas coinciden en fecha y cifra con el histórico de la DGA. ':''}Las series se consultan por separado. Puede faltar la hora de la muestra.</p>`;
      if(p.hist.some(c=>db.hist[old[0]][c]))result+=action('snHistory','Ver histórico por código BNA '+icon('arrow'),'bare',old[0]);
    }
    result+=`<details class="sn-more"><summary>Ubicación y fuentes</summary>
      <p>${esc(coord(a))}</p><p>${ref('SNIA','Visor del MOP')} · ${link(source(a),'JSON de la estación')}</p>
      <p>Sin línea de referencia. Esta serie por sí sola no determina si el agua es apta para un uso.</p></details>`;
    html('snCompare',result);
  }
  function report(id){
    openData(id,params[k].code || '');
  }
  function history(id){
    hs=id; hc=params[k].hist.find(c=>db.hist[id][c])||'';
    missingHist=hc?'':params[k].name;
    hm=hy='';hi=0;go('historicos');
  }
  function renderTable(){
    const slice=rows.slice().reverse().slice(part*pageSize,(part+1)*pageSize);
    const caption=fmt(rows.length)+(rows.length===1?' registro':' registros')+' del visor';
    html('snResults',`<div class="bar"><h2>${caption}</h2>${rows.length?action('snExport',icon('download')+' CSV filtrado'):''}</div>`+
      (rows.length?table(['Fecha','Hora','Resultado','Respaldo y observaciones','Ficha'],slice.map(({r,i})=>[
        date(r[0],true),r[1]||'Sin hora',`<b>${show(r)} ${esc(params[k].unit)}</b>`,
        esc(note(r)||'Visor del MOP · '+org(a)),action('snDetail','Detalle','bare',i)]))+
        pager(rows.length,part,'n'):''));
  }
  function paginate(n){
    part+=n;renderTable();$('snResults').scrollIntoView();
  }
  function detail(i){
    const r=data()[i]; if(!r)return;
    modal(a.n,pairs({'Organismo':org(a),'Punto':a.kind,'Parámetro':params[k].name,'Fecha':date(r[0],true),
      'Hora en el CSV':r[1]||'Sin hora','Resultado':r[3]+String(r[2]).replace('.',',')+' '+params[k].unit,
      'Identificador local':a.id+'.'+k+'.'+(i+1),'Ubicación':coord(a),'Revisión':note(r)})+
      '<p>'+link(source(a),'Serie original del visor')+' · '+ref('SNIA','Portal del MOP')+'</p>'+
      (/[ABT]/.test(r[4]||'')?ref('SEA3','Planilla A3'):''));
  }
  function exportRows(){
    csv('MOP_'+a.id+'_'+k,rows.map(({r,i,id})=>({
      id,ficha:a.id,estacion:a.n,organismo:a.o,tipo:a.b,parametro_id:k,parametro:params[k].name,
      unidad:params[k].unit,fecha:r[0],hora:r[1],comparador:r[3],valor:typeof r[2]==='number'&&!r[3]?r[2]:'',
      limite:r[3]?r[2]:'',texto:typeof r[2]==='string'?r[2]:'',marcas:r[4]||'',fila_serie:i+1,
      revision:note(r),fuente:source(a)
    })));
  }
  return {pins,map,related,inspect,pin,jump,search,exportStations,about,earlier,open,period,move,
    resize:draw,report,history,paginate,detail,exportRows};
})();
