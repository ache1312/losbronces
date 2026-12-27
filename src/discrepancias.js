// Los apartados se construyen con los mismos textos y referencias que el CSV.
function discrepancies() {
  const extras={
    ph: '<div class="au-pair"><div><span>Informe de terreno</span><strong>6,153 <small>pH</small></strong></div><div><span>Planilla y visor</span><strong>10,153 <small>pH</small></strong></div></div>',
    molina: `<div class="au-pair"><div><span>Manganeso total</span><strong>0,019 <small>mg/L</small></strong></div>
      <div><span>Parte disuelta</span><strong>1,13 <small>mg/L</small></strong></div></div>`,
    niquel: `<table class="au-ni"><caption>Níquel total en mg/L · 10 de diciembre</caption>
      <thead><tr><th>Lugar</th><th>412</th><th>412-A</th></tr></thead>
      <tbody><tr><td>San Francisco</td><td>5,550</td><td>0,067</td></tr>
      <tr><td>Yerba Loca</td><td>0,541</td><td>0,016</td></tr>
      <tr><td>Molina</td><td>0,113</td><td>&lt;0,007</td></tr></tbody></table>`,
  };
  const parts = db.audit.map((c,i)=>{
    const sources=Array.from({length:5},(_,j)=>j+1).filter(n=>c['url_'+n])
      .map(n=>link(c['url_'+n],c['fuente_'+n])).join(' ');
    const target=c.id==='maipo'?action('maipo','Ver ambas mediciones '+icon('arrow'),'bare'):
      `<a href="#${esc(c.vista)}">${c.id==='enrique'?'Ver gráfico':'Explorar datos'} →</a>`;
    return `<details class="au-item" id="au-${c.id}" ${i===0?'open':''}>
      <summary><span class="au-index">${String(i+1).padStart(2,'0')}</span><span>
        <small>${esc(c.lugar_fecha)}</small><b>${esc(c.titulo)}</b></span>${icon('right')}</summary>
      <div class="au-body">${extras[c.id]||''}<p>${esc(c.observacion)}</p><p>${esc(c.implicancia)}</p>
      <p class="au-meta">${esc(c.ubicacion)}</p>
      <div class="au-links">${target}${sources}</div></div>
    </details>`;
  });
  html('discrepancias',`<div class="intro"><div><h1>¿Qué cifras no calzan?</h1>
      <p>Revisión independiente · 26 dic 2026 · ${parts.length} casos</p></div>
      ${action('auditCSV',icon('download')+' Descargar CSV')}</div>
      <div class="au-wrap"><div class="au-list">${parts.join('')}</div>
      <aside class="paper au-aside"><h2>Cómo leer los casos</h2>
      ${location.protocol.startsWith('http')?'<p><a href="./Contrastes.xlsx" download>Descargar los cruces en Excel ↓</a></p>':''}
      <p>Una cifra puede cambiar porque se midió a otra hora, se usó otro método o se publicó una versión distinta. Los enlaces llevan al documento o a la carpeta de ese día. Los anexos de la SMA se descargan en ZIP.</p>
      <h3>¿Qué significa «&lt;»?</h3><p>«&lt;0,007» indica que el resultado está bajo ese límite. El valor exacto sigue sin conocerse.</p>
      <h3>¿De qué agua hablamos?</h3><p>Las mediciones en un río o en la entrada a una planta no permiten evaluar por sí solas el agua que llega a la llave.</p>
      <div class="au-links"><a href="#snia">Explorar el visor del MOP →</a><a href="#vocerias">Contrastar las vocerías →</a></div>
      </aside></div>`);
  const selectedID=location.hash.split('/')[1];
  const el=$('au-'+selectedID);
  if(el){
    for (const d of document.querySelectorAll('.au-item')) d.open=d===el;
    requestAnimationFrame(()=>el.scrollIntoView({block:'start'}));
  }
}
