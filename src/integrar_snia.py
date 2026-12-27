"""Construye una edición independiente del visor SNIA V8 a partir del corte archivado."""
import collections, csv, datetime as dt, hashlib, json, zipfile, io
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from urllib.parse import quote

root = Path(__file__).resolve().parents[1]
data = root/'datos'
sn = 'https://snia.mop.gob.cl/calidad-de-las-aguas/'
lad = 'https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental/'
z = zipfile.ZipFile(root/'insumos/SNIA_V8.zip')
manifest = json.loads(z.read('manifest.json'))
def raw(name):
    b = z.read(name)
    assert hashlib.sha256(b).hexdigest() == manifest[name]['sha']
    return json.loads(b)
def read(name):
    return json.loads((data/name).read_text(encoding='utf-8'))
def readcsv(name):
    with (data/name).open(encoding='utf-8-sig', newline='') as fh:
        return list(csv.DictReader(fh,delimiter=';'))
def writecsv(name, items):
    with (data/name).open('w',encoding='utf-8-sig',newline='')as fh:
        out=csv.DictWriter(fh,fieldnames=list(items[0]),delimiter=';')
        out.writeheader()
        out.writerows(items)
def dump(path, obj):
    path.write_text(json.dumps(obj,ensure_ascii=False,allow_nan=False,separators=(',',':')),encoding='utf-8')
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def day(n):
    return (dt.date(1970,1,1)+dt.timedelta(days=n)).isoformat()
def decode(n):
    # La fuente registra días con 4 decimales. El CSV oficial deja en blanco las horas enteras de medianoche.
    d, mm=divmod(round(n*1440),1440)
    return day(d),('%02d:%02d'%divmod(mm,60) if mm else '')
def textval(value):
    return format(Decimal(str(value)),'f') if isinstance(value,(int,float)) else value

db=read('Base_completa.json')
meta=raw('data/meta.json')
summary=raw('data/summary.json')
geo={t['properties']['id']: t['geometry'] for t in raw('data/stations.json')['features']}
stations=meta['stations']
params=meta['params']
version=meta['source']
assert version=='Consolidado_Reportes_LosBronces_V8-bafdad.xlsx'
assert len(stations)==223 and len(geo)==205 and len(params)==98
assert all(p['i']==i for i,p in enumerate(params))
# Nombres y tramos cotejados manualmente. Mantener las coordenadas de cada fuente.
bna={187:'05737005-K',161:'05716001-2',133:'05746001-6',178:'05717005-0',
     177:'05701002-9',167:'05710009-5',182:'05704008-4',170:'05748001-7',
     200:'05721002-8',137:'05721001-K',195:'05720001-4',125:'05721018-4',
     190:'05722002-3',124:'05736001-1',186:'05730058-2',213:'05702006-7',
     215:'05703003-8',107:'05735002-4',160:'05715006-8',162:'05711001-5',
     166:'05710011-7',185:'05730060-4',184:'05737020-3',164:'05707002-1',
     168:'05704012-2',163:'05711005-8',197:'05706001-8',131:'05742002-2'}
events={129:['D?1'],120:['D?2','D?3']}
events.update({k:['D?'+str(j)] for j,k in enumerate([111,109,110,105,119,106,113,117,112,114,118,115],4)})
# Equivalencias restringidas a rótulos concordantes. No comparar Ca2+ con calcio total, etc.
codes={0:'ph',2:'temperatura',3:'Cl-',4:'SO4-2',5:'Cu',8:'Fe',9:'As',10:'od',11:'Zn',
       12:'Mn',13:'Pb',14:'Cd',15:'Hg',16:'Ni',18:'Co',22:'Ag',23:'Mo',24:'B',26:'Al',
       28:'Cr',34:'od-sat',38:'Zn-d',39:'turbiedad',40:'Pb-d',41:'Ni-d',43:'Se',
       46:'Mn-d',54:'Cr-d',59:'Fe-d',62:'Al-d',63:'Cu-d',65:'Co-d',66:'As-d',
       70:'Zn',71:'Zn-d',72:'Cd-d',84:'Mo-d',97:'Ag-d'}
# Únicamente referencias históricas con denominación, fracción y unidad conocidas.
historical={0:['6020'],2:['5140'],3:['6182'],4:['6341'],5:['8145'],8:['8203'],
            9:['8041','8045'],10:['6000','6001'],11:['8465'],12:['8281'],13:['8381','8383'],
            14:['8103'],15:['8303'],16:['8341'],17:['8400'],18:['9911'],19:['8440'],
            20:['8120'],21:['8260'],22:['8361'],23:['8320'],24:['6100'],26:['8021'],
            27:['6080'],29:['8263'],31:['6120'],32:['8420'],33:['8125'],35:['8441'],
            36:['8403'],38:['8460'],40:['8380'],41:['8340'],43:['8423'],70:['8465'],
            71:['8460'],75:['8240']}
for k,p in enumerate(params):
    p['code']=codes.get(k,'')
    p['hist']=historical.get(k,[])
histkeys=set()
for point,sets in db['hist'].items():
    for cid,sub in sets.items():
        for d,h,num,op,depth,alert in sub['data']:
            if op in ('=','<','>') and num!='' and not alert:
                histkeys.add((point,cid,d,op if op!='=' else '',Decimal(num)))
bydoc=collections.defaultdict(list)
for r in db['rows']:
    if r['origen']=='DGA':
        bydoc[r['punto_id'],r['fecha'],r['codigo'].split('~')[0]].append(r)
lineage={(t['ficha'],t['fraccion'],t['fecha'],t['hora_csv'],Decimal(t['mg_L'])):t
         for t in readcsv('SNIA_Cotejo_A3.csv') if t['hoja_A3']}
assert len(lineage)==233
audit_cea=readcsv('CEA_cotejo_PDF.csv')
cea_codes={'Potencial Redox':51,'Temperatura':2,'Potencial de Hidrógeno':0}
cea_keys={(q['ficha'],cea_codes[q['parametro']],q['fecha'],q['hora_planilla'],Decimal(q['planilla'])):q
          for q in audit_cea if q['cotejo_pdf']=='Revisar' and q['visor']}
assert len(cea_keys)==10
notes={
    'E':'La planilla de Anglo American y el visor difieren del PDF de terreno de CEA. Revisar ambos documentos.',
    'L':'El PDF declara un límite de detección mayor que el resultado numérico. Verificar con el laboratorio.',
    'R':'Fila repetida en el visor. Se muestra una vez en el gráfico.',
    'M':'Mismo valor un minuto antes en otra hoja de A3. Posible repetición.',
    'B':'A3 indica una fecha ajustada para el gráfico. No se grafica como muestra del 23 nov. Revisar la toma del 19 nov.',
    'T':'El manganeso disuelto figura por encima del total en la planilla A3. Falta validar el par.',
    'H':'El CSV omite la hora. A3 consigna 00:00.',
    'P':'pH fuera de 0 a 14. Revisar el dato original.',
    'U':'La unidad requiere verificación. No se grafica.',
    'F':'Mismo día, parámetro y cifra que en el histórico DGA. Verificar hora y muestra.',
    'I':'Coinciden fecha, hora y resultado con un informe DGA.',
    'D':'Coinciden fecha y cifra con un informe DGA. La hora difiere o falta.',
    'V':'Hay otra cifra en un informe DGA de la fecha. Revisar las versiones.',
    'C':'La cifra coincide al redondear a la precisión impresa. Revisar la hora.',
    'S':'El informe DGA solo muestra una marca para este parámetro.',
    'A':'El valor figura en la planilla A3 de Aguas Andinas.',
}
series={}; features=[]; inventory=[]; stations_csv=[]; checks=[]; issues=[]; coverage=collections.Counter()
grouped=collections.defaultdict(collections.Counter)
count=collections.Counter()
def inv(file, title, rows):
    x=manifest[file]
    inventory.append(dict(archivo=file,titulo=title,registros=rows,version=version,
                          acceso='JSON original',consulta=x['fecha'],url=sn+file,sha256=x['sha']))
for basename,title,n in [('meta','Catálogo del visor',223),('stations','Puntos con geometría',205),('summary','Cobertura por estación',223)]:
    inv('data/'+basename+'.json',title,n)

def desc(flags):
    return ' '.join(notes[c]for c in flags)
regfile=data/'SNIA_registros.csv'
fo=regfile.open('w',encoding='utf-8-sig',newline='')
out=csv.writer(fo,delimiter=';')
out.writerow(['id','ficha','estacion','organismo','tipo','parametro_id','parametro','unidad','fecha','hora','comparador','valor','limite','texto','marcas','fila_serie'])
for a in stations:
    sid=a['id']; n=int(sid)
    assert a['loc']==(sid in geo)
    if a['loc']: assert geo[sid]['coordinates']==[a['x'],a['y']]
    ids=[bna[n]] if n in bna else events.get(n,[])
    a['links']=ids
    a['start']=day(a['f']);a['end']=day(a['l'])
    a['kind']='Canal' if a['n'].lower().startswith('canal ') else a['b']
    path='data/h/'+sid+'.json'
    source=raw(path)
    assert source['id']==sid
    inv(path,a['n'],a['r'])
    dest=series[sid]={}
    station_stats=collections.Counter()
    latest=[]; matchkeys=set()
    for group in source['p']:
        k=group['k'];p=params[k]
        assert str(k) not in dest
        values=dest[str(k)]=[]
        seen=set()
        for seq,rawrow in enumerate(group['r'],1):
            stamp,x,flag=rawrow[:3]; d,h=decode(stamp)
            comp=('','<','>')[flag]
            text=rawrow[3] if len(rawrow)==4 else ''
            assert (x is not None) != bool(text)
            uid=f'{sid}.{k}.{seq}'
            marks=''
            rid=(d,h,x,comp,text)
            if rid in seen:marks+='R'
            seen.add(rid)
            if k==0 and x is not None and not (0<=x<=14):marks+='P'
            if k in (58,68):marks+='U'
            # A3 de Aguas Andinas, BD_Even_Lab-Auto, filas 2–5 y nota I2:I4.
            if n in (201,205,135,193) and d=='2026-11-23' and h=='10:00':marks+='B'
            if (n,h) in ((193,'18:00'),(205,'10:30')) and d=='2026-11-26' and k in (12,46):marks+='T'
            if a['o']=='AngloAmerican' and k in (51,2,0) and x!=None:
                if (sid,k,d,h,Decimal(str(x))) in cea_keys:marks+='E'
            if (sid,k,d) in {('195',63,'2026-12-04'),('200',59,'2026-12-01'),('120',59,'2026-12-01')}:marks+='L'
            if n in (1,192) and k in (12,46):
                traced=lineage.pop((sid,'Total' if k==12 else 'Disuelto',d,h,Decimal(str(x))))
                marks+='A'
                if 'Posible repetición' in traced['nota']:marks+='M'
                if not h:marks+='H'
            if n in bna and d<'2026' and x is not None:
                if any((bna[n],c,d,comp,Decimal(str(x))) in histkeys for c in p['hist']):marks+='F'
            if ids and k in codes and d>='2026-11-25':
                refs=[r for pt in ids for r in bydoc[pt,d,codes[k]]]
                result='Sin fila comparable en los 29 informes'
                if refs:
                    def equal(r):
                        if r.get('estado') not in ('medido','censurado'):return False
                        if r['unidad']!=p['unit'] and k not in (0,34,39):return False
                        symbol='<' if r['estado']=='censurado' else ''
                        v=r['limite_reportado']if symbol else r['valor']
                        return comp==symbol and Decimal(str(x))==Decimal(str(v))
                    same=[r for r in refs if equal(r)]
                    exact=any(h and h==r['hora']for r in same)
                    numeric=[r for r in refs if r['estado'] in ('medido','censurado')]
                    def approx(r):
                        if comp or r['estado']!='medido' or r['unidad']!=p['unit']:return False
                        goal=Decimal(r['original'].strip().replace(',','.'))
                        return Decimal(str(x)).quantize(goal,rounding=ROUND_HALF_UP)==goal
                    if same:
                        marks+=('I' if exact else 'D')
                        if len(same)<len(numeric):marks+='V'
                    elif not numeric: marks+='S'
                    elif any(approx(r) for r in numeric):marks+='C'
                    else:marks+='V'
                    result=desc(''.join(c for c in marks if c in 'IDVCS'))
                checks.append(dict(id=uid,ficha=sid,estacion=a['n'],fecha=d,hora_visor=h,
                                   parametro=p['name'],unidad=p['unit'],visor=comp+str(x),cotejo=result,
                                   informes=' | '.join(r['informe']+' · '+r['hora']+' · '+r['original'] for r in refs),
                                   ids_observatorio=' | '.join(r['id']for r in refs),fuente=sn+path,
                                   pdf=' | '.join(r['fuente']for r in refs)))
            if any(c in marks for c in 'RMHPUBTEL'):
                issues.append(dict(id=uid,estacion=a['n'],fecha=d,hora=h,parametro=p['name'],
                    unidad=p['unit'],valor=comp+str(x),nota=desc(marks),fuente=sn+path))
            count.update(marks); station_stats.update(marks)
            values.append([d,h,text or x,comp]+([marks]if marks else []))
            out.writerow([uid,sid,a['n'],a['o'],a['b'],k,p['name'],p['unit'],d,h,comp,
                          textval(x) if x!=None and not comp else '',textval(x) if comp else '',text,marks,seq])
            coverage['rows']+=1; coverage[comp or ('texto' if text else 'valor')]+=1
            period='previos' if d<'2026-01-01' else 'pre' if d<'2026-11-25' else 'evento'
            grouped[a['o']][period]+=1
            latest.append(d)
    assert len(latest)==a['r'] and min(latest)==a['start'] and max(latest)==a['end']
    assert {int(k):len(v) for k,v in dest.items()}=={k:qty for k,qty,*_ in summary[sid]}
    props=dict(ficha=sid,estacion=a['n'],organismo=a['o'],tipo_visor=a['b'],tipo_busqueda=a['kind'],
               registros=a['r'],parametros=len(dest),desde=a['start'],hasta=a['end'],longitud=a.get('x'),
               latitud=a.get('y'),ubicaciones_reportadas=a.get('m',int(a['loc'])),
               ubicacion='Más frecuente en el visor' if a.get('m') else ('Según el visor' if a['loc'] else 'Pendiente'),
               precision='Sin precisión publicada' if a['loc'] else 'Sin coordenada',
               relacion_por_nombre=' | '.join(ids),filas_repetidas=station_stats['R'],url=sn+path)
    features.append(dict(type='Feature',geometry=geo.get(sid),properties=props))
    stations_csv.append(props)
fo.close()
assert not lineage
print(coverage, count, grouped)
assert coverage['rows']==150505 and count['R']==1366 and count['M']==16 and count['A']==233
assert count['B']==20 and count['T']==4 and count['E']==10 and count['L']==3
dump(root/'mapa/SNIA.geojson',dict(type='FeatureCollection',features=features))
writecsv('SNIA_estaciones.csv',stations_csv)
writecsv('SNIA_parametros.csv',[dict(id=p['i'],parametro=p['name'],unidad=p['unit'],grupo=p['g'],
      registros=p['r'],estaciones=p['s'],codigo_2026=p['code'],codigos_historicos=' '.join(p['hist']))for p in params])
writecsv('SNIA_marcas.csv',[dict(marca=k,significado=v,filas=count[k])for k,v in notes.items()])
writecsv('SNIA_revisar.csv',issues)
writecsv('SNIA_inventario.csv',inventory)
writecsv('SNIA_contraste_DGA.csv',checks)
writecsv('SNIA_cobertura.csv',[dict(organismo=k,antes_2026=c['previos'],hasta_24_nov_2026=c['pre'],
       desde_25_nov_2026=c['evento'],registros=sum(c.values()))for k,c in grouped.items()])


# El segundo corte del índice agrega antecedentes antiguos. No reemplazar la descarga anterior.
oldindex=read('Indice_DGA_original.json')
updated=read('Indice_DGA_20261226.json')
assert sha(data/'Indice_DGA_20261226.json')==manifest['indice']['sha']
lookup={r['id']:r for r in updated['informes']}
assert len(lookup)==33 and all(r==lookup[r['id']] for r in oldindex['informes'])
pages={'208-24':'1–4','335-24':'5–8','209-25-C':'9–12','457-25':'13–17'}
oldreports=[]
def iso(s):
    return dt.datetime.strptime(s,'%d-%m-%Y').date().isoformat()
for k,pg in pages.items():
    r=lookup[k]; dates=sorted(iso(st['fecha']) for st in r['estaciones'])
    oldreports.append(dict(informe=r['numero'],fecha_inicial=dates[0],fecha_final=dates[-1],
        emision=iso(r['fechaEmision']),paginas=pg,estaciones=len(dates),url=lad+quote(r['archivo']),
        sha256=manifest['pdf']['sha'],consulta=manifest['pdf']['fecha'],version=updated['generado']))
writecsv('DGA_antecedentes_2024_2025.csv',oldreports)
pdfname='fuentes/DGA/Compilado_208-24_a_141-26.pdf'
pdfs=[r for r in readcsv('Inventario_PDF.csv') if r['Archivo']!=pdfname]
pdfs.append(dict(Archivo=pdfname,URL=oldreports[0]['url'],Estado='PDF conjunto · 4 antecedentes y 141/26 ya registrado',
            Bytes=1597525,SHA256=manifest['pdf']['sha'],fecha_recuperacion=manifest['pdf']['fecha']))
writecsv('Inventario_PDF.csv',pdfs)

sources=[r for r in db['sources'] if not r['id'].startswith('CZIP') and r['id'] not in ('SNIA','SNM','SND','IDA26','DGAprev','G26mn')]
def add(key,title,access,detail,url,note,ref='',file='',ver=version,topic='Mediciones SNIA',stamp=None):
    item=manifest.get(ref,{})
    digest=sha(root/file) if file.startswith('datos/') else item.get('sha','') if file else ''
    sources.append(dict(id=key,titulo=title,tema=topic,acceso=access,detalle=detail,version=ver,
        recuperado=stamp or item.get('fecha',manifest['data/meta.json']['fecha']),url=url,estado='HTTP 200',
        nota=note,archivo=file,sha256_descarga=item.get('sha',''),sha256_local=digest))
add('SNIA','MOP · Visor ciudadano de calidad de aguas','Ficha o portal','Cómo leer los datos · panel por estación',sn,
    '223 fichas de cinco organismos. La última fecha del conjunto es el 17 dic. La cobertura cambia según la estación. El visor identifica el libro de origen. Se recuperaron los JSON que alimentan el visor y una selección de CSV.')
add('SNM','MOP · Catálogo del visor de calidad de aguas','Serie original','meta.json · stations, params y origins',sn+'data/meta.json',
    '205 fichas con posición y 18 sin coordenadas. El inventario de 226 archivos identifica cada serie y su huella.',
    'data/meta.json','datos/SNIA_inventario.csv')
add('SND','MOP · Series por estación','Serie original','summary.json y data/h/{ficha}.json · p, k y r',sn+'data/summary.json',
    '150.505 registros en un conjunto aparte. Se preservan los signos, unidades, fechas sin hora y alertas de revisión. Cada estación enlaza a su propio JSON.',
    'data/summary.json','datos/SNIA_registros.csv')
add('IDA26','Índice DGA actualizado · 26 dic','Serie original','informes[] · 33 entradas',lad+'api/datos/informes.json',
    'Los 29 informes del índice anterior se mantienen. Se suman cuatro informes de campañas previas a 2026.',
    'indice','datos/Indice_DGA_20261226.json',updated['generado'],'Mediciones DGA')
add('DGAprev','DGA · Ensayos de 2024 y 2025','PDF original','208/24 pp. 1–4, 335/24 pp. 5–8, 209/25-C pp. 9–12, 457/25 pp. 13–17',oldreports[0]['url'],
    'Las cuatro URL del índice entregaron un único PDF. Las páginas 18 a 20 incluyen el informe 141/26, ya registrado. Los cuatro informes anteriores se catalogan sin agregarlos a las filas de 2026.',
    'pdf',pdfname,updated['generado'],'Mediciones DGA')
add('G26mn','Gobierno · Balance de manganeso del 26 dic','Ficha o texto oficial','Concentración de manganeso · San Enrique',
    'https://www.gob.cl/noticias/actualizacion-los-bronces-reabren-las-19-bocatomas-de-riego-y-le/',
    'Consigna por escrito 0,601 mg/L a las 07:00 del 26 y 0,693 mg/L la jornada anterior. Es la captación de agua cruda.',
    ver='26/12/2026',topic='Agua potable y captación',stamp='2026-12-26')
for ann in readcsv('CEA_anexos.csv'):
    if any(r['url']==ann['url'] for r in sources):continue
    add('CZIP'+ann['archivo'],'SMA · Anexo '+ann['documento_SNIFA_536']+' · registros del titular del '+str(int(ann['fecha_tomas'][-2:]))+' dic',
        'Serie original',ann['pagina_o_tabla'],ann['url'],
        ann['registros']+' filas en las dos planillas. Se contrastaron '+ann['pdf_emparejados']+' PDF con número de muestra. Ver CEA_cotejo_PDF.csv y CEA_anexos.csv.',
        ver=ann['version'],topic='Mediciones del titular',stamp=ann['fecha'])
    sources[-1]['sha256_descarga']=ann['sha_zip']
db['sources']=sources
writecsv('Inventario_documentos.csv',sources)
writecsv('Fuentes.csv',sources)
dump(data/'Fuentes.json',sources)
db['snia']=dict(url=sn,source=version,stations=stations,params=params,series=series,
                notes=notes,counts=dict(count),totals=meta['totals'],origins=meta['origins'],
                field=[dict(ficha=q['ficha'],k=cea_codes[q['parametro']],day=q['fecha'],pdf=q['informe'],sheet=q['planilla'],
                    url=q['url'],row=q['fila'],file=q['archivo']) for q in cea_keys.values()],
                earlier=oldreports,indexVersion=updated['generado'])
dump(data/'Base_completa.json',db)
dump(data/'SNIA.json',db['snia'])
