"""Integridad de la entrega y, si se especifica una carpeta, de las descargas del navegador."""
from pathlib import Path
import csv, json, re, hashlib, datetime, collections, sys
from decimal import Decimal, ROUND_HALF_UP
from zipfile import ZipFile
v=Path(__file__).resolve().parent.parent
data=v/'datos'
def js(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def rows(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f,delimiter=';'))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
d=js(data/'Base_completa.json')
html=(v/'public/index.html').read_text(encoding='utf-8')
assert d==json.loads(html.split('<script id="dataset" type="application/json">')[1].split('</script>')[0])
assert not re.search(r'@@[A-Z]+@@',html)
assert d['rows']==js(data/'Mediciones.json')
assert d['hist']==js(data/'Historico_DGA.json')
assert d['voices']==js(data/'Vocerias.json') and d['compare']==js(data/'Contraste_Reporte_Mapocho.json')
assert d['refs']==js(data/'Referencias_de_calidad.json') and d['gates']==js(data/'Bocatomas_bitacora.json')
assert d['sources']==js(data/'Fuentes.json')
docs=rows(data/'Inventario_PDF.csv')
assert len(docs)==47
for r in docs:
 assert r['URL'].startswith('http') and re.fullmatch('[a-f0-9]{64}',r['SHA256'])
for s in d['sources']:
 assert s['url'].startswith('http')
 if s['archivo'].startswith('datos/'):assert sha(v/s['archivo'])==s['sha256_local'],s['archivo']
assert len(d['sources'])==len(set(s['id']for s in d['sources']))
assert len(set(s['sha256_descarga']for s in d['sources']if s['id']in ['S8','share']))==1
print('HTML y bases coincidentes. Inventario de',len(d['sources']),'fuentes. Inventario de',len(docs),'PDF con URL y huella.')
items=d['rows'];pids={p['id']for p in d['points']}
assert len(items)==len(set(q['id']for q in items))==4633
assert len(pids)==len(d['points'])==93
assert len(rows(data/'Mediciones.csv'))==len(items)
assert len(rows(data/'Mediciones_DGA.csv'))==2554
bykey=collections.defaultdict(list)
for r in items:
 assert r['punto_id'] in pids and r['fuente'].startswith('http')
 day=datetime.date.fromisoformat(r['fecha'])
 assert datetime.date(2026,1,1)<=day<=datetime.date(2026,12,26)
 if r['hora']:datetime.time.fromisoformat(r['hora'])
 if r['estado'] in ['censurado','piso gráfico']:
  assert r['original'].strip().startswith(('<','≤')) and r['valor'] is None and r['limite_reportado'] is not None,r
 if r['estado'] in ['sin dato','marca original']:assert r['valor'] is None
 if r['estado']=='medido':assert isinstance(r['valor'],(float,int))
 bykey[tuple(r[k]for k in ['punto_id','fecha','hora','codigo','laboratorio'])].append(r)
collisions=[rr for rr in bykey.values() if len(rr)>1]
assert len(collisions)==12
for rr in collisions:
 assert set(r['informe']for r in rr)=={'412/26','412-A/26'}
 assert all('Difieren' in r['conciliacion'] for r in rr)
assert len(js(data/'Cruces_DGA_412.json'))==63
dga=[r for r in items if r['origen']=='DGA']
assert len(dga)==2503 and len(set(r['ocasion']for r in dga))==90
assert max(r['fecha']for r in dga)=='2026-12-17'
assert len({r['informe']for r in dga})==29
assert len([r for r in dga if r.get('otra_fuente')])>=51
assert sum(r['estado']=='censurado'for r in items)==775
print('4.633 filas con fecha, hora disponible, identificador y procedencia. 775 signos de censura preservados. 90 ocasiones DGA. Únicas coincidencias por clave, 12 discrepancias explícitas.')
p3=[r for r in items if r['punto_id']=='P3'and r['codigo']=='Cu']
assert {(r['laboratorio'],r['valor'],r['fraccion'],r['unidad'],r['fecha']) for r in p3}=={('PUCV',.764,'total','mg/L','2026-12-20'),('UPLA',.098,'total','mg/L','2026-12-20')}
la=[r for r in items if r['punto_id']=='05722002-3' and r['codigo']=='Mn']
assert sorted((r['fecha'],r['valor'])for r in la)==[('2026-12-04',15.9),('2026-12-10',1.46),('2026-12-17',1.18)]
mn=[r for r in items if r['punto_id']=='SE'and r['codigo']=='Mn-d']
assert len(mn)==176 and sum(r['valor']!=None for r in mn)==170
assert len({(r['fecha'],r['hora'])for r in mn})==176
assert not any(r['caudal_m3_s'] for r in js(data/'San_Enrique.json'))
# El gráfico es un resumen editorial. No añadir sus etiquetas a las filas de laboratorio.
se=d['seDaily']
assert se==js(data/'San_Enrique_32_dias.json')
assert d['statements']==js(data/'San_Enrique_comunicados.json')
assert (data/'Inventario_documentos.csv').read_bytes()==(data/'Fuentes.csv').read_bytes()
assert [r['fecha'] for r in se]==[(datetime.date(2026,11,25)+datetime.timedelta(days=i)).isoformat() for i in range(32)]
assert [r['tipo'] for r in se]==['Máximo diario']*28+['Lectura puntual']*4
assert [r['manganeso_mg_L']for r in se]==('1,8 3,3 10,2 11,2 12,3 4,3 8,6 18,3 20,1 18,0 18,5 16,3 6,7 2,1 3,3 1,4 8,1 2,0 1,6 7,6 1,8 1,1 0,94 0,90 47,7 26,7 19,7 1,6 0,95 0,83 0,693 0,601').split()
assert all(r['matriz']=='Agua cruda' and r['fraccion_del_grafico']=='Sin especificar' for r in se)
assert [r['fecha'][-2:] for r in se if r['etiqueta_numerica_en_X']=='Sí']==['03','11','14','19','20','21','24','25','26']
assert [(r['fecha'],r['hora_local_documentada']) for r in se if r['hora_local_documentada']]==[('2026-12-19','19:00'),('2026-12-23','07:00'),('2026-12-26','07:00')]
assert [(r['fecha'],r['manganeso_mg_L']) for r in se[-4:]]==[(r['fecha_referida'],r['cifra_comunicada']) for r in d['statements']]
assert all(r['estado']=='Documentado' for r in d['statements'])
assert all(r['fecha']<'2026-12-01' for r in mn)
assert sum(int(r['lecturas_Mn_A3']or 0)for r in se)==158
assert sum(not r['fuente_previa']for r in se)==22
def number(x):return Decimal(str(x).replace(',','.'))
for r in se[:6]:
 obs=[q for q in mn if q['fecha']==r['fecha'] and q['valor'] is not None]
 assert len(obs)==r['lecturas_Mn_A3']
 mx=max(obs,key=lambda q:q['valor'])
 assert number(mx['valor'])==number(r['max_Mn_disuelto_A3_mg_L']) and mx['hora']==r['hora_max_observado_A3']
 assert number(mx['valor']).quantize(Decimal('0.1'),rounding=ROUND_HALF_UP)==number(r['manganeso_mg_L'])
se_csv=rows(data/'San_Enrique_32_dias.csv')
assert se_csv==[{k:str(v) for k,v in row.items()} for row in se]
sources={s['id']:s for s in d['sources']}
assert sources['SEA3']['sha256_descarga']==sources['AA']['sha256_local']
assert all(r['grafico_Gob_cl']==sources['SE32']['url'] for r in se)
with ZipFile(v/'public/datos.zip')as archive:
 assert archive.testzip() is None
 for name in archive.namelist():
  assert archive.read(name)==(v/name.split('/',1)[1]).read_bytes(),name
 for ext in ('.csv','.json'):
  name='San_Enrique_32_dias'+ext
  assert (v/'public'/name).read_bytes()==(data/name).read_bytes()==archive.read('Los_Bronces_v3_2/datos/'+name)
print('San Enrique, 32 fechas. 28 máximos y 4 puntuales. Seis máximos cotejados con 158 lecturas. CSV, JSON y ZIP verificados.')
assert sum(int(r['valor_publicado']) for r in d['red'] if r['titulo']=='Muestras tomadas')==556
assert all(r['matriz']=='Red potable' and r['tipo']=='Máximo diario' for r in items if r['punto_id']=='RED')
assert all(r['matriz']=='Pozo crudo'for r in items if r['punto_id']=='P2')
assert len(d['gates'])==19 and all(r['caudal_m3_s'] is None and r['hora_local'] is None for r in d['gates'])
assert len(d['refs'])==165
assert not any(r['linea_admisible'] for r in d['refs'] if r['uso'] in ['Río','Captación'] or r['referencia']=='FAO')
assert sum(r['uso']=='Río' for r in d['refs'])==132
print('P3/M3 y Los Almendros verificados. San Enrique 170/176, red de distribución 556 muestras. 165 referencias. 19 entradas de organizaciones.')
for name,n in {'Estaciones':29,'Captacion':1,'Titular_CEA':17,'Bocatomas':15,'Rios_MOP':368,'Pendientes':31}.items():
 feat=js(v/'mapa'/(name+'.geojson'))['features']
 assert len(feat)==n
 for x in feat:
  geom=x['geometry']
  if name=='Pendientes':assert geom is None
  elif geom['type']=='Point':
   a,b=geom['coordinates'];assert -72<a<-69 and -35<b<-32 and x['properties']['id']in pids
  else:assert geom['type'] in ['LineString','MultiLineString']
print('WGS84. 62 puntos en cuatro capas, 31 geometrías nulas y 368 trazados de cauces.')
hist=d['hist']
assert len(hist)==29
old=[tuple([p,k]+r)for p,params in hist.items()for k,z in params.items()for r in z['data']]
assert len(set(old))==len(old)==71681
assert min(r[2]for r in old)=='1966-06-04'and max(r[2]for r in old)=='2025-12-22'
assert all(datetime.date.fromisoformat(r[2]).year<2026 for r in old)
hdata=hist['05722002-3']['8281']['data']
assert len(hdata)==77
dec=[r for r in hdata if r[0][5:7]=='12']
assert [float(x[2]) for x in dec]==[.81,.31,.01]
print('71.681 registros históricos sin filas idénticas de 1966 a 2025. Tres lecturas de Mn total en diciembre en Los Almendros.')
def secs(x):
 a,b=map(int,x.split(':'));return a*60+b
for z in d['voices']:
 assert secs(z['inicio'])<secs(z['fin'])
 assert z['fuente']and z['contraste']
assert len(d['compare'])==8
assert len(d['coverage'])==len({r['id'] for r in d['coverage']})
print('Ocho contrastes. Registro de',len(d['voices']),'afirmaciones en',sum(x['afirmaciones']>0 for x in d['coverage']),'piezas de',len(d['coverage']),'identificadas.')
if len(sys.argv)>1:
 out=Path(sys.argv[1])
 for w in ['360','390','1366']:
  for name,expected in [('p3',p3),('almendros',la),('limites',[r for r in items if r['estado']=='censurado'])]:
   got=rows(out/(name+w+'.csv'))
   assert sorted(r['id']for r in got)==sorted(r['id']for r in expected)
   lookup={r['id']:r for r in expected}
   for r in got:
    for field in ['original','fecha','hora','laboratorio','punto_id','fuente','fraccion','unidad','parametro','estado']:
     assert r[field]==str(lookup[r['id']][field]),(name,field,r['id'])
  got=rows(out/('hist'+w+'.csv'))
  assert [(r['fecha'],r['valor_archivo'])for r in got]==[(r[0],r[2])for r in dec]
  for tag,n in [('se32',32),('se4',4),('sefull',32)]:
   assert rows(out/(tag+w+'.csv'))==se_csv[-n:]
 print('Las 21 descargas de prueba coinciden con las filas, fechas y valores de las selecciones.')
sn=d['snia']
assert sn==js(data/'SNIA.json') and len(sn['stations'])==len(sn['series'])==223
assert len(sn['params'])==98
assert len(rows(data/'SNIA_contraste_DGA.csv'))==749
assert len(js(data/'Indice_DGA_20261226.json')['informes'])==33
assert sn['counts']['A']==233 and sn['counts']['T']==4 and sn['counts']['B']==20 and sn['counts']['E']==10
pts=js(v/'mapa/SNIA.geojson')['features']
assert len(pts)==223 and len([p for p in pts if p['geometry']])==205
assert all(p['geometry'] is None or p['geometry']['type']=='Point' and -180<=p['geometry']['coordinates'][0]<=180 and -90<=p['geometry']['coordinates'][1]<=90 for p in pts)
with ZipFile(v/'public/SNIA_V8.zip') as arc:
 assert arc.testzip() is None
 assert sha(v/'public/SNIA_V8.zip')==sha(v/'insumos/SNIA_V8.zip')
 rr=rows(data/'SNIA_inventario.csv')
 assert len(rr)==226
 for r in rr:assert hashlib.sha256(arc.read(r['archivo'])).hexdigest()==r['sha256']
reg=collections.Counter()
snsubset=collections.defaultdict(list)
with (data/'SNIA_registros.csv').open(encoding='utf-8-sig',newline='') as fp:
 for r in csv.DictReader(fp,delimiter=';'):
  t=sn['series'][r['ficha']][r['parametro_id']][int(r['fila_serie'])-1]
  assert (t[0],t[1],t[3])==(r['fecha'],r['hora'],r['comparador'])
  if t[3]:
   assert not r['valor'] and not r['texto'] and Decimal(r['limite'])==Decimal(str(t[2]))
  elif r['texto']:assert r['texto']==t[2]
  else:assert Decimal(r['valor'])==Decimal(str(t[2]))
  reg[r['comparador'] or ('texto' if r['texto'] else 'numero')]+=1
  if r['ficha']=='190' and r['parametro_id']=='5' and r['fecha']>='2026-11-25':
   snsubset['snCu'].append(r)
   if r['fecha']<='2026-12-05':snsubset['snCuCorto'].append(r)
  if r['ficha']=='193' and r['parametro_id']=='46':snsubset['snMolina'].append(r)
assert reg=={'numero':107851,'<':42606,'>':27,'texto':21}
assert d['audit']==rows(data/'Discrepancias.csv')==js(data/'Discrepancias.json') and len(d['audit'])==15
assert sha(data/'Discrepancias.csv')==sha(v/'public/Discrepancias.csv')
cr=rows(data/'CEA_cotejo_PDF.csv')
assert len(cr)==2919 and len({r['muestra']for r in cr})==209
assert len(set(q['sha_pdf']for q in cr if q['sha_pdf']))==416
assert collections.Counter(r['cotejo_pdf']for r in cr)=={'Coincide':2895,'Revisar':12,'PDF sin cotejo':12}
assert sum(r['grupo']=='Laboratorio' and r['cotejo_pdf']=='Coincide'for r in cr)==1672
assert sum(1 for r in cr if r['comp_fila'])==752
assert sum(1 for r in cr if r['visor'])==1043
assert len(rows(data/'CEA_complementaria_Cu_Mn.csv'))==1907
assert len(rows(data/'CEA_anexos.csv'))==19
print('SNIA · 150.505 registros cotejados con el HTML, 226 huellas comprobadas y 18 fichas sin coordenadas. CEA · 416 PDF asociados y 2.907 cotejos por folio. 15 casos con cobertura diferenciada.')
if len(sys.argv)>1:
 out=Path(sys.argv[1])
 for w in ['390','1366']:
  assert rows(out/('casos'+w+'.csv'))==d['audit']
  for name,selected in snsubset.items():
   got=rows(out/(name+w+'.csv'))
   assert len(got)==len(selected)
   for s,t in zip(got,selected):
    assert all(s[k]==v for k,v in t.items()),(name,t['id'])
 print('Las ocho descargas adicionales corresponden a los casos y a los filtros del MOP.')

print('OK')
