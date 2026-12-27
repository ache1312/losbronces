// Abrir en modo local y ejecutar los mismos controles con un navegador de teléfono y uno de escritorio.
const {chromium}=require('playwright');
const assert=require('assert/strict'), path=require('path'), fs=require('fs');
const url=process.env.OBS_URL || require('url').pathToFileURL(path.resolve(__dirname,'../public/index.html')).href;
const dir=process.env.OUT||__dirname;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
  for(const width of [390,1366]){
   const mobile=width<600;
   const ctx=await browser.newContext({isMobile:mobile,hasTouch:mobile,viewport:{width,height:mobile?844:920},offline:url.startsWith('file:'),locale:'es-CL',reducedMotion:'reduce',acceptDownloads:true});
   const p=await ctx.newPage(),err=[];
   const tap=async sel=>{const l=p.locator(sel).first();if(mobile)await l.tap();else await l.click()};
   const download=async(sel,filename,n)=>{
     const event=p.waitForEvent('download');
     await tap(sel);
     const file=await event;
     const dest=path.join(dir,filename+width+'.csv');
     await file.saveAs(dest);
     const lines=fs.readFileSync(dest,'utf8').trim().split(/\r?\n/);
     assert.equal(lines.length,n+1,filename);
     return lines;
   };
   p.setDefaultTimeout(5200);p.on('pageerror',e=>err.push(e.message));
   const res=await p.goto(url,{timeout:36000});
   if(url.startsWith('https:')){
     assert.equal(res.status(),200);
     const bytes=await (await ctx.request.get(url,{timeout:36000})).body();
     assert(bytes.equals(fs.readFileSync('public/index.html')));
     assert(await p.evaluate(()=>db.audit.length===15 && db.snia.stations.length===223));
   }
   await tap('.audit-entry');
   await p.locator('#au-ph[open]').waitFor();
   assert.match(await p.innerText('#au-ph'),/6,153/);
   await tap('#au-molina summary');
   assert.equal(await p.locator('.au-item').count(),15);
   assert.match(await p.innerText('#au-molina'),/0,019 mg\/L/);
   await tap('#au-niquel summary');
   assert.equal(await p.locator('.au-ni tbody tr').count(),3);
   assert.match(await p.innerText('.au-ni'),/<0,007/);
   await download('#discrepancias [data-action=auditCSV]','casos',15);
   await tap('#au-ph .au-links a');
   await p.locator('#snCompare .sn-warning').waitFor();
   assert.match(await p.innerText('#snCompare'),/6,153/);
   await tap('.brand');
   await tap('.sn-entry[href="#snia"]');
   await p.locator('#snPlot').waitFor();
   assert.match(await p.innerText('#snResults h2'),/3 registros/);
   assert.match(await p.innerText('#snCompare'),/11:35/);
   assert.match(await p.innerText('#snCompare'),/17 dic/);
   assert.match(await p.innerText('#snValue'),/1,46 mg\/L/);
   await tap('#snPrev');
   assert.match(await p.innerText('#snValue'),/15,9 mg\/L/);
   await tap('[data-action=snPeriod][data-value=all]');
   assert.match(await p.innerText('#snResults h2'),/81 registros/);
   await p.selectOption('#snParam','5');
   await p.waitForURL('**#snia/190/5');
   await p.locator('#snResults h2').filter({hasText:'3 registros'}).waitFor();
   let lines=await download('[data-action=snExport]','snCu',3);
   assert(lines[1].includes('16.6') && lines[1].includes('2026-12-02'));
   await p.fill('#snTo','2026-12-05');
   await p.locator('#snTo').dispatchEvent('change');
   lines=await download('[data-action=snExport]','snCuCorto',2);
   assert(!lines.join('').includes('2026-12-10'));
   await tap('.sn-quick a[href="#snia/1/46"]');
   await p.waitForURL('**#snia/1/46');
   await p.locator('#snResults h2').filter({hasText:'210 registros'}).waitFor();
   assert.match(await p.innerText('#snResults h2'),/210 registros/);
   assert.equal(await p.getAttribute('#snPlot','aria-valuemax'),'194');
   await tap('[data-action=snFind]');
   await p.selectOption('#snPlace','no');
   assert.match(await p.innerText('#snFoundCount'),/^18 de 223/);
   await p.selectOption('#snHas','46');
   await p.fill('#snQuery','molina');
   await tap('#snFound [data-value="193"]');
   await p.waitForURL('**#snia/193/46');
   await p.locator('#snResults h2').filter({hasText:'15 registros'}).waitFor();
   assert.match(await p.innerText('#snMain'),/fecha ajustada/);
   assert.match(await p.innerText('#snMain'),/encima del total/);
   assert.equal(await p.getAttribute('#snPlot','aria-valuemax'),'14');
   lines=await download('[data-action=snExport]','snMolina',15);
   assert(lines.some(r=>r.includes('1.13') && r.includes('18:00')));
   await tap('.sn-quick a[href="#snia/190/12"]');
   await tap('#snMain [data-action=snPin]');
   await p.waitForURL('**#mapa');
   await p.locator('#inspector [data-action=snPick]').waitFor();
   assert.match(await p.innerText('#inspector'),/Almendros/);
   await tap('[data-action=layers]');
   const box=p.locator('input[data-layer=SNIA]');
   assert(await box.isChecked()); await box.uncheck();
   assert(!await box.isChecked());
   await box.check();
   assert(await box.isChecked());
   await p.keyboard.press('Escape');
   await p.goto(url+'#discrepancias/fechas');
   await p.locator('#au-fechas[open]').waitFor();
   assert.match(await p.innerText('#au-fechas'),/200 y luego con 20/);
   assert.deepEqual(err,[]);
   console.log('OK',width,'· 15 cruces, capa MOP, selección de estación y parámetro, fechas, límites, folios y 4 CSV.');
   await ctx.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
