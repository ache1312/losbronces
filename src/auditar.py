"""Reproduce los cruces públicos desde los archivos de la edición del 26 de diciembre."""
import csv, json
from pathlib import Path
from collections import Counter
from decimal import Decimal
data = Path(__file__).resolve().parents[1]/'datos'
def read(name):
    return json.loads((data/(name+'.json')).read_text())
def rows(name):
    with (data/(name+'.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))
def write(name, lines):
    with (data/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        out=csv.DictWriter(f,fieldnames=list(lines[0]),delimiter=';')
        out.writeheader()
        out.writerows(lines)

db=read('Base_completa')
sn=db['snia']
series=sn['series']
urls={a['id']:a['url'] for a in db['sources']}
pdf={r['informe'].split('/')[0]:r['pdf'] for r in read('Informes_DGA')}
pdf['208']=sn['earlier'][0]['url']
def report(n,p):
    return pdf[n]+'#page='+str(p)
def fich(i):
    return sn['url']+'data/h/'+str(i)+'.json'
def values(i,k):
    return series[str(i)][str(k)]
def item(i,k,day,hour):
    r,=[v for v in values(i,k) if v[0]=='2026-'+day and v[1]==hour]
    return r[3]+str(r[2])
def historic(code):
    return [v for v in db['hist'][code]['8145']['data'] if v[3]=='=' and not v[-1]]
def checked(a,k):
    return [r for r in db['rows'] if r['punto_id']==a and r['codigo']==k and r['fecha']>='2026-11-25']
riego=next(t['fuente'] for t in db['refs'] if t['codigo']=='Cu' and t['referencia']=='NCh1333')
audit=[]
def case(key,group,place,title,obs,why,where,refs,target):
    r=dict(id=key,tipo=group,lugar_fecha=place,titulo=title,observacion=obs,implicancia=why,ubicacion=where,
           vista=target,fecha_revision='2026-12-26')
    for j,(label,link) in enumerate(refs,1):
        r['fuente_'+str(j)]=label
        r['url_'+str(j)]=link
    audit.append(r)

# Control diario presentado por Anglo American Sur a la SMA. No se suman registros al visor.
cea=rows('CEA_cotejo_PDF')
zips={r['archivo']:r['url'] for r in rows('CEA_anexos')}
assert len(cea)==2919 and len(zips)==19
assert Counter(r['cotejo_pdf']for r in cea)=={'Coincide':2895,'Revisar':12,'PDF sin cotejo':12}
assert sum(r['grupo']=='Laboratorio' and r['cotejo_pdf']=='Coincide' for r in cea)==1672
assert all(r['planilla']in r['visor'].split(' | ')for r in cea if r['visor'])
assert len([r for r in cea if r['visor']])==1043
a,=[r for r in cea if r['muestra'].startswith('70138-') and r['parametro']=='Potencial de Hidrógeno' and r['grupo']=='Terreno']
assert (a['informe'],a['planilla'],a['comp_fila'],a['comp_valor'])==('6.153','10.153','31855','6.153')
case('ph','Cifras por aclarar','Mapocho · Los Almendros, RM-LA · 13 dic','El pH cambia de 6,153 a 10,153 al pasar del informe a la planilla',
     'CEA midió un pH de 6,153 en terreno a las 10:52. La planilla diaria de Anglo American dice 10,153 y el visor del MOP repite ese valor. Una planilla complementaria del 17 de diciembre vuelve a mostrar 6,153 para la misma muestra.',
     'La diferencia cambia la lectura del agua de levemente ácida a alcalina. El pH de laboratorio fue 6,437. Es otra medición, que coincide con el reporte diario. Hay que aclarar por qué el visor conserva 10,153.',
     'Muestra 70138-1, inicio a las 10:49. Anexo 2 del 13 dic, informe E-IAT1406 pág. 4, Excel SF_1213 fila 60 y laboratorio fila 66. Planilla complementaria del 17 dic, filas 31.855 y 31.861 de DatosMonitoreo.',
     [('Anexos del 13',zips['9386']),('Complementaria del 17',zips['9393']),('MOP',fich(217))],'snia/217/0')

miss4=[r for r in cea if r['fecha']=='2026-12-04']
assert len(miss4)==98 and not any(x['visor'] for x in miss4)
assert {x['parametro']:x['informe'] for x in miss4 if x['punto']=='RM-LA' and x['parametro']in ('Cobre Total','Manganeso Total')}=={'Cobre Total':'35.27','Manganeso Total':'35.13'}
case('ausencia','Cobertura','Los Almendros · 4 dic','Falta una jornada de Anglo American en el visor',
     'El anexo público del 4 de diciembre contiene 98 resultados de siete puntos. En RM-LA, CEA registró 35,27 mg/L de cobre total y 35,13 mg/L de manganeso total a las 11:04. El visor del MOP no incluye esa jornada en las fichas de Anglo American.',
     'En su estación Los Almendros, la DGA midió 4,2 mg/L de cobre total a las 12:58. Las coordenadas de referencia de los dos puntos y las horas son distintas. No se puede atribuir la diferencia a un error de laboratorio ni calcular una caída entre ambas cifras.',
     'SMA · expediente 536, documento 12. Anexo 2, ensayo E-67373, página 1. DGA · informe 405/26, muestra 5. El nombre Los Almendros se usa en ambas fuentes.',
     [('Anexos del 4',zips['9360']),('DGA 405',report('405',3)),('MOP · Anglo American',fich(217)),('MOP · DGA',fich(190))],'snia/217/5')

case('terreno','Control de transcripción','CEA · 19 entregas revisadas · 3 al 23 dic','Doce cifras de terreno cambian entre el PDF y la planilla',
     'De 2.919 filas, 2.895 coinciden, 12 tienen cifras distintas y en 12 faltó confirmar la identificación. En la entrada a la planta de neutralización, el 4 de diciembre la conductividad pasa de 23.500 a 2.350 µS/cm y el 13 la temperatura pasa de 21,8 a 17,8 °C.',
     'El recuento incluye el pH de RM-LA, dos temperaturas, una conductividad y ocho diferencias del potencial de oxidación y reducción, seis por pérdida de decimales. Los 1.672 resultados de laboratorio cotejados coinciden en valor y signo, incluidos 627 de cobre y manganeso.',
     'El visor reproduce la cifra de la planilla en las 10 diferencias que pudimos comparar allí. Los líquidos de proceso se mantienen separados del río. Cobertura parcial de los anexos de la SMA, sin las entregas diarias del 7 y 8.',
     [('Expediente 536','https://snifa.sma.gob.cl/MedidaProvisional/Ficha/536'),('4 dic',zips['9360']),('13 dic',zips['9386']),('17 dic',zips['9393'])],'snia/143/2')
case('codigos','Identificación de muestras','Estero San Francisco y quebrada Valenzuela · 17 y 18 dic','Dos muestras tienen códigos distintos entre documentos',
     'En Ventana 1, el 17 de diciembre a las 08:50, el informe de terreno indica 309267-1 y el laboratorio registra 71687-1. En el punto 2 de la quebrada Valenzuela, el 18 a las 08:59, aparecen 72000-1 y 71999-1.',
     'Podrían ser códigos internos de dos etapas. Hace falta la equivalencia oficial antes de unir los resultados. Doce filas quedaron pendientes. Seis corresponden a cada punto.',
     'Anexo 2 del 17, IAT1568 y ensayo 71687. Anexo 2 del 18, IAT1640 y ensayo 71999. El ensayo del 18 vincula la actividad IAT1651. Se requiere la hoja de custodia.',
     [('Anexo del 17',zips['9393']),('Anexo del 18',zips['9396'])],'snia')


# Cruce de fracciones de manganeso. Sin repetir horas ambiguas ni asignar cero a un límite.
alerts=[]
for i,g in series.items():
    if not {'12','46'} <= g.keys():continue
    records={}
    for k in ['12','46']:
        for d,h,x,c,*_ in g[k]:
            if d>='2026-11-25' and h:
                records.setdefault((d,h),{}).setdefault(k,[]).append((x,c))
    for (d,h),v in records.items():
        if len(v.get('12',[]))!=1 or len(v.get('46',[]))!=1:continue
        (t,ct),=v['12']
        (x,cx),=v['46']
        if not ct and not cx and t!=None and x!=None and x>t:
            alerts.append((i,d,h,t,x))
assert sorted(alerts)==[('193','2026-11-26','18:00',.019,1.13),('205','2026-11-26','10:30',5.02,5.17)]
case('molina','Cifras por aclarar','Río Molina · 26 nov, 18:00','La parte disuelta figura casi 60 veces por encima del total',
     'Aguas Andinas registra 0,019 mg/L de manganeso total y 1,13 mg/L de manganeso disuelto en la misma fila. El visor del MOP reproduce ambos valores.',
     'En una misma muestra comparable, el total debería incluir la parte disuelta. Hay que revisar los resultados originales y la identificación de las muestras antes de usar este par. Se desconoce la causa.',
     'A3 · BD_Even_Lab-Auto · G19 y H19. En el San Francisco antes del Molina, a las 10:30, también ocurre, con una diferencia menor de 5,02 frente a 5,17 mg/L (fila 12). Falta la incertidumbre del análisis.',
     [('Planilla A3',urls['SEA3']),('Molina',fich(193)),('San Francisco',fich(205))],'snia/193/12')

ni=[r for r in rows('Cruces_DGA_412') if 'Níquel' in r['parametro']]
assert len(ni)==6
for key,hr,nick,mn in [('05721002-8','10:30','0,067','5,550'),('05721001-K','10:50','0,016','0,541'),('05720001-4','09:55','<0,007','0,113')]:
    for suffix in ('','-d'):
        def pick(assay,num):
            r,=[r for r in db['rows'] if r['punto_id']==key and r['hora']==hr and r['fecha']=='2026-12-10'
                and r['codigo'].split('~')[0]==assay+suffix and r['informe']==num+'/26']
            return r['original'].replace(' ','')
        assert pick('Ni','412')==pick('Mn','412-A')
        if not suffix:assert pick('Ni','412')==mn and pick('Ni','412-A')==nick
case('niquel','Cifras por aclarar','DGA · 3 lugares · 10 dic','Dos informes ponen nombres distintos a seis cifras',
     'El 412/26 llama níquel a los mismos números que el 412-A/26 presenta como manganeso. Ocurre en tres lugares y en las dos mediciones de cada metal, total y disuelto.',
     'En San Francisco esto cambia el níquel total casi 83 veces. Los datos del visor para ese punto coinciden con el 412-A, sin indicar la hora. Las otras dos fichas DGA llegan al 4 de diciembre. Falta confirmar qué versión corresponde a cada muestra.',
     'El 412-A es de la emergencia y se emitió el 17 de diciembre. El 412 es del monitoreo regular y se emitió el 22. La letra A por sí sola no demuestra una corrección posterior.',
     [('412 · pág. 2',report('412',2)),('412-A · pág. 3',report('412-A',3)),('412-A · pág. 4',report('412-A',4)),('MOP',fich(200))],'snia/200/16')

basis=rows('A3_linea_base')
assert len(basis)==20
for r in basis:
    k={'Manganeso total (Mn)':12,'Manganeso disuelto (Mn)':46,'Conductividad':1,'Turbiedad':39,'pH 25°C Laboratorio':0}[r['parametro']]
    for n,t,h,v in [(19,'11-19',r['toma_BD_Pre_Lab'][-5:],'resultado_original'),(23,'11-23','10:00','resultado_grafico')]:
        a=item(r['ficha_SNIA_'+str(n)],k,t,h)
        b=r[v].replace(',','.')
        assert a.startswith('<')==b.startswith('<') and Decimal(a.lstrip('<'))==Decimal(b.lstrip('<')),(a,b)
case('fechas','Fechas y valores','Aguas Andinas · 19 y 23 nov','Cuatro puntos aparecen con una segunda fecha para el gráfico',
     'Una nota en A3 explica que los datos del 19 se anotaron el 23 para ajustar el gráfico. Las dos fechas llegaron al visor. En el San Francisco antes del Molina, la turbiedad figura con 200 y luego con 20 UNT.',
     'En el Molina, el manganeso disuelto pasa de «<0,016» a «0,016 mg/L». El laboratorio solo indica que estaba por debajo de ese límite. Contar el día 23 como otra toma daría una falsa impresión del monitoreo previo.',
     'A3 · BD_Pre_Lab F11 y F42 frente a BD_Even_Lab-Auto D3 y H5. Nota I2 a I4. Dos puntos del San Francisco, Yerba Loca y Molina. Las 20 filas del 23 se conservan en la tabla con la marca B.',
     [('Planilla A3',urls['SEA3']),('San Francisco',fich(205)),('Molina · 19 nov',fich(196)),('Molina · 23 nov',fich(193))],'snia/205/39')

mo=historic('05720001-4')
over=[r for r in mo if float(r[2])>.20]
assert len(mo)==89 and len(over)==6 and over[-1][:3]==['2024-07-22','12:10','0.594']
write('Cobre_Molina_historico',[dict(estacion='05720001-4',fecha=d,hora=h,cobre_total_mg_L=x,signo=c,
       sobre_referencia_riego='Sí' if float(x)>.2 else 'No',fuente=urls['hist'])for d,h,x,c,*_ in mo])
case('historico','Contexto histórico','Río Molina · antes de la junta con el San Francisco','El cobre estuvo bajo la referencia la mayoría de las veces, con excepciones',
     'El 26 de diciembre el Gobierno describió al Molina como históricamente bajo la referencia de riego. En 6 de 89 resultados de cobre total con signo «=» de la DGA se superan los 0,20 mg/L. El 22 de julio de 2024 se midieron 0,594 mg/L.',
     'Ese antecedente matiza la descripción general. Un dato de invierno no indica qué se espera en diciembre. Falta conocer el período, las estaciones y el cálculo del rango usado para decidir la reapertura.',
     'DGA · 05720001-4 · parámetro 8145. Se excluyen 42 valores con «<» y 33 sin signo. Informe 208/24, muestra 3, páginas 1 y 2. La referencia se aplica al uso para riego.',
     [('Gobierno',urls['G26mn']),('DGA 208/24',report('208',2)),('Histórico DGA',urls['hist']),('Riego · tabla 4-5',riego)],'snia/195/5')


la=historic('05722002-3')
assert sorted(float(r[2]) for r in la if r[0][5:7]=='12')==[.76,3.56,3.63,4.39]
assert max(float(r[2]) for r in la)==17.5
assert [(r[0][5:],r[2]) for r in values(190,5) if r[0]>='2026-11-25']==[('12-02',16.6),('12-04',4.2),('12-10',1.57)]
assert max(r['valor'] for r in checked('05722002-3','Cu'))==4.2
assert not any(s['fecha']=='02-12-2026' for t in read('Indice_DGA_20261226')['informes'] for s in t['estaciones'])
assert [(i,item(i,5,'12-02',h))for i,h in [(195,'12:42'),(137,'13:07'),(108,'13:50'),(190,'14:12')]]==[(195,'0.033'),(137,'2.44'),(108,'5.19'),(190,'16.6')]
case('almendros','Cobertura','Mapocho en Los Almendros · 2 dic','Mirar solo los informes deja fuera un valor de cobre casi cuatro veces mayor',
     'El visor del MOP muestra 16,6 mg/L de cobre total el 2 de diciembre a las 14:12. El mayor valor de la emergencia en los informes revisados para este punto es 4,2 mg/L el 4. La toma del 17 figura en el 423/26 y falta en la ficha del visor.',
     'Son días diferentes. El archivo histórico tiene cuatro resultados exactos de diciembre, entre 0,76 y 4,39 mg/L. Si se mezclan meses, el máximo llega a 17,5 mg/L en enero de 1986. La comparación cambia según el período elegido.',
     'El índice de 33 informes revisado el 26 no contiene tomas del 2 de diciembre. El visor también registra ese día al Molina, Yerba Loca y el canal El Bollo. Falta identificar los informes que respaldan esos datos.',
     [('MOP',fich(190)),('Índice DGA',urls['IDA26']),('405/26',report('405',3)),('423/26',report('423',3)),('Histórico',urls['hist'])],'snia/190/5')
cx=rows('SNIA_contraste_DGA')
assert len(cx)==749
assert len([r for r in cx if r['ficha']=='190' and r['hora_visor']=='12:58' and '11:35' in r['informes']])==32
case('hora','Hora de muestreo','Mapocho en Los Almendros · 10 dic','La hora cambia en una hora y 23 minutos',
     'Mismo día y mismas concentraciones de cobre y manganeso total, 1,57 y 1,46 mg/L. El 411-A/26 dice 11:35 y el visor indica 12:58.',
     'La diferencia abarca 32 resultados comparados. Es importante aclararla antes de relacionar esas mediciones con un caudal o calcular cuánto demoró el agua en llegar a otro punto.',
     'Informe 411-A/26, muestra 1, páginas 1 y 3. Verificar con la hoja de terreno y la cadena de custodia.',
     [('Hora en el PDF',report('411-A',1)),('Metales',report('411-A',3)),('MOP',fich(190))],'snia/190/12')
ars=[r for r in cx if '407/26' in r['informes'] and '**' in r['informes']]
assert len(ars)==10 and len({r['ficha']for r in ars})==5
case('arsenico','Respaldo pendiente','Cinco canales · 7 dic','El visor muestra diez resultados de arsénico que el informe dejó pendientes',
     'El informe 407/26 del 11 de diciembre aún señalaba análisis en curso. El visor publica arsénico total y disuelto. En Esperanza Alto y Esperanza Bajo indica 0,011 mg/L de arsénico total en cada canal.',
     'Los análisis pudieron terminar después de la emisión. Para comprobar las cifras se necesita la versión final o el certificado que vincule cada resultado con su muestra.',
     'Informe 407/26, páginas 3 y 5. También figuran Las Mercedes (0,001), Bombilla (0,008) y TUC Castillo y Santa Cruz (0,010 mg/L), todos de arsénico total.',
     [('407 · pág. 3',report('407',3)),('Nota · pág. 5',report('407',5)),('Esperanza Alto',fich(109)),('Esperanza Bajo',fich(110))],'snia/109/9')
small=[r for r in rows('Mediciones_DGA') if r['valor'] and r['ld'] and r['fecha']>='2026-11-25'
       and Decimal(r['valor'].replace(',','.'))<Decimal(r['ld'].split()[0].replace(',','.'))]
assert len(small)==4
write('DGA_bajo_deteccion',small)
case('limites','Cifras por aclarar','DGA · 1, 4 y 17 dic','Cuatro resultados precisos bajo el límite que declaró el laboratorio',
     'En el río Molina, el 4 de diciembre, el 405/26 publica 0,001 mg/L de cobre disuelto y declara 0,007 mg/L como límite de detección. El visor repite el 0,001.',
     'Hay que aclarar qué límite aplicó el laboratorio y si corresponde un signo «<». Hasta entonces conviene mantener el dato con esa advertencia. No se reemplaza por cero.',
     'También hay tres valores de hierro disuelto por debajo de 0,030 mg/L. El 397/26 publica 0,007 y 0,025 mg/L y el 424/26 publica 0,007 mg/L.',
     [('405/26',report('405',3)),('397/26',report('397',3)),('424/26',report('424',3)),('MOP',fich(195))],'snia/195/63')
channels=[a for a in sn['stations'] if a['o']=='DGA' and a['kind']=='Canal' and a['end']>='2026-11-25' and '5'in series[a['id']]]
assert len(channels)==13 and all(len(values(p['id'],5))==1 for p in channels)
case('riego','Contexto histórico','Canales · 22 al 26 dic','¿Con qué datos se compararon las bocatomas?',
     'El Gobierno dijo que el cobre estaba dentro de rangos históricos y mencionó tres afluentes. En las 13 fichas de canales con cobre total durante la emergencia, el visor DGA muestra una sola medición por canal.',
     'Los datos de un afluente y los de una bocatoma describen lugares distintos. Para repetir el cálculo se necesitan las series utilizadas, las fechas, los lugares y la comparación por obra.',
     'ACHIPIA informó 0,4575 mg/L de cobre total en Las Mercedes el 23 a las 05:15. Es una muestra anterior a la reapertura. El rango histórico y la referencia de riego responden a preguntas diferentes.',
     [('Gobierno',urls['G26mn']),('ACHIPIA · pág. 8',urls['S19']+'#page=8'),('MOP',urls['SNIA'])],'snia/111/5')
case('maipo','Entre laboratorios','Río Maipo · P3/M3 · 20 dic','Una cifra queda arriba de la referencia de riego y la otra abajo',
     'PUCV informó 0,764 mg/L de cobre total y UPLA 0,098 mg/L. La primera cifra es 7,8 veces la segunda. La referencia de riego es 0,20 mg/L.',
     'Promediar las cifras ocultaría la discrepancia. Hace falta revisar la identificación de las botellas, la preparación de las muestras y los controles de cada laboratorio.',
     'Informe preliminar PUCV/UPLA. El punto P3/M3 es fluvial. El pozo previo a tratamiento corresponde a otro punto.',
     [('Informe preliminar',urls['S23']),('Riego · tabla 4-5',riego)],'mediciones')
case('enrique','Cambio de criterio','San Enrique · 22 al 26 dic','El gráfico deja de mostrar el máximo del día',
     'Hasta el 22, el Gobierno muestra el valor más alto de manganeso de cada día. Del 23 al 26 muestra lecturas puntuales. La del 26 a las 07:00 fue de 0,601 mg/L en agua cruda.',
     'Una lectura puntual puede ser menor que el máximo de ese mismo día. Los seis máximos que pudimos revisar en noviembre coinciden al redondear. Falta la serie horaria de diciembre para comprobar el resto.',
     'Los datos de entrada a planta de Aguas Andinas llegan al 30 de noviembre. La cifra del 26 de diciembre está 0,001 mg/L sobre el umbral operativo de 0,6 mg/L indicado para retomar la captación. Esto no evalúa el agua de la llave.',
     [('Gráfico oficial',urls['SE32']),('Gobierno',urls['G26mn']),('Reporte',urls['S8']),('Aguas Andinas',fich(1))],'san-enrique')

order=['ph','molina','niquel','fechas','ausencia','almendros','historico','terreno','hora','arsenico','limites','codigos','riego','maipo','enrique']
assert set(order)=={c['id']for c in audit}
audit.sort(key=lambda c:order.index(c['id']))
keys=list(dict.fromkeys(k for r in audit for k in r))
audit=[{k:r.get(k,'') for k in keys}for r in audit]
write('Discrepancias',audit)
db['audit']=audit
for name,content in [('Discrepancias',audit),('Base_completa',db)]:
    (data/(name+'.json')).write_text(json.dumps(content,ensure_ascii=False,separators=(',',':'),allow_nan=False), encoding='utf-8')
print('Cruces revisados',len(audit))
