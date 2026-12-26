"""Integridad de la entrega y, si se especifica una carpeta, de las descargas del navegador."""
from pathlib import Path
import csv, json, re, hashlib, datetime, collections, sys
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
assert len(docs)==46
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
 print('Las 12 descargas de prueba coinciden con las filas, fechas y valores de las selecciones.')
print('OK')
