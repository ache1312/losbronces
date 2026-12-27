from pathlib import Path
import re,io,unicodedata,hashlib,json,zipfile,openpyxl,collections,csv,datetime
from decimal import Decimal
# Comando opcional. Los 19 ZIP originales deben estar en una carpeta, con los cuatro últimos dígitos de la URL como nombre.
import sys, subprocess
folder=Path(sys.argv[1])
b=Path(__file__).resolve().parents[1]/'datos'
db=json.load(open(b/'SNIA.json'))
def norm(t):
    return ''.join(x for x in unicodedata.normalize('NFD',' '.join(t.replace('‐','-').replace('−','-').split()).lower())if unicodedata.category(x)!='Mn')
def sha(blob):
    return hashlib.sha256(blob).hexdigest()
def num(t):
    v=str(t).replace(' ','').replace(',','.')
    op='<' if v.startswith('<') else ''
    return op+format(Decimal(v.lstrip('<')).normalize(),'f')
def write(path,lines):
    with open(path,'w',encoding='utf-8-sig',newline='')as f:
        w=csv.DictWriter(f,fieldnames=list(lines[0]),delimiter=';');w.writeheader();w.writerows(lines)
sids={norm(a['n']):a['id']for a in db['stations']if a['o']=='AngloAmerican'}
param={norm(p['name']):p['i']for p in db['params']}
param.update({'ph':0,'conductividad electrica':1,'oxigeno disuelto':10,'potencial de hidrogeno':0,'cobre total':5,'potencial redox':51,'temperatura':2,'solidos disueltos totales':49,'hierro total':8,'arsenico total':9,'cadmio total':14,'molibdeno total':23,'manganeso total':12,'manganeso disuelto':46})
cross=[]; inv=[]; nohit=[]; warn=[]
with (b/'CEA_anexos.csv').open(encoding='utf-8-sig') as stream:
    manifest=list(csv.DictReader(stream,delimiter=';'))
for entrada in manifest:
    f=folder/entrada['archivo']
    assert sha(f.read_bytes())==entrada['sha_zip']
    if not zipfile.is_zipfile(f):continue
    z=zipfile.ZipFile(f)
    if len(z.namelist())==1 and z.namelist()[0].endswith('.zip'):z=zipfile.ZipFile(io.BytesIO(z.read(z.namelist()[0])))
    prefix='207210000'if int(f.name)<9391 else '207140000'if f.name=='9425' else '207120000'
    url='https://snifa.sma.gob.cl/General/Descargar/'+prefix+f.name
    assert url==entrada['url']
    pdf={};xfiles=[]
    for idx,member in enumerate(z.namelist()):
        name=member.split('/')[-1]
        if name.lower().endswith('xlsx') and re.search('3.[23] Calidad',name):
            xfiles.append(member)
        if not name.lower().endswith('.pdf') or not re.search(r'anexo *[12]\b|anexo *[12]_|anexo 3 +calidad',member.lower()):continue
        pdfblob=z.read(member)
        body=subprocess.check_output(['pdftotext','-layout','-','-'],input=pdfblob,stderr=subprocess.DEVNULL).decode('utf8').replace('‐','-').replace('−','-')
        pdfsha=sha(pdfblob)
        sample=re.search(r'(\d{5})-1/2026',body)
        if not sample:continue
        ref=sample[1]
        rows=[]
        for page,t in enumerate(body.split('\f'),1):
            for ln in t.splitlines():
                ln=norm(ln)
                m=re.match(r'1 (?:.*? )?(\d\d-\d\d-2026) (\d\d:\d\d) ([-\d,]+(?: [-\d,]+){0,3})$',ln)
                if m:
                    vals=m[3].split()
                    if len(vals)==1:ks=[2]
                    elif len(vals)==2:ks=[49,2]
                    elif '03-12-2026' in ln:ks=[1,10,0,49]
                    else:ks=[1,10,0,51]
                    for v,k in zip(vals,ks):rows.append(('Terreno',k,v,page,m[2]))
                r=re.match(r'(arsenico total|molibdeno total|cadmio total|cobre total|hierro total|manganeso disuelto|manganeso total|ph) (<? *[\d,]+) (?:mg/l|uph)\b',ln)
                if r:rows.append(('Laboratorio',param[r[1]],r[2],page,''))
        for group,k,v,page,h in rows:
            if (ref,group,k) in pdf and pdf[ref,group,k][0]!=num(v):warn.append((ref,group,k,v,pdf[ref,group,k]))
            pdf[ref,group,k]=num(v),name,page,h,pdfsha
    print(f,len(xfiles),len(pdf),len(set(k[0]for k in pdf)))
    for member in xfiles:
        blob=z.read(member)
        w=openpyxl.load_workbook(io.BytesIO(blob),read_only=True,data_only=True)
        if 'DatosMonitoreo' not in w.sheetnames:continue
        for j,r in enumerate(w['DatosMonitoreo'].values,1):
            if j==1 or not r[0] or not r[3] or not r[7]:continue
            k=param.get(norm(r[3]))
            g='Terreno' if 'terreno' in norm(r[8])else 'Laboratorio'
            date=r[7]
            if type(date)==str:
                try:date=datetime.datetime.strptime(date,'%d-%m-%y %H:%M')
                except:print('fecha?',date);continue
            sid=sids.get(norm(r[0]),'')
            key=(str(r[13]).strip()[:5],g,k)
            d=date.date().isoformat()
            h=date.strftime('%H:%M') if date.hour or date.minute else ''
            got=pdf.get(key,('','','','',''))
            if not got[0]:nohit.append((f.name,key,r[0],r[3]))
            val=num(('<' if 'menor' in norm(r[6])else '')+str(r[5]))
            other=[num(rr[3]+str(rr[2])) for rr in db['series'].get(sid,{}).get(str(k),[]) if rr[0]==d and rr[1]==h]
            if not got[0]:status='PDF sin cotejo'
            elif got[0]==val:status='Coincide'
            else:status='Revisar'
            cross.append(dict(fecha=d,hora_planilla=h,punto=r[0],muestra=r[13],grupo=g,parametro=r[3],unidad=r[9],informe=got[0],planilla=val,visor=' | '.join(other),cotejo_pdf=status,archivo=got[1],pagina=got[2],hora_medicion_pdf=got[3],hoja='DatosMonitoreo',fila=j,excel=member.split('/')[-1],ficha=sid,url=url,url_mop=(db['url']+'data/h/'+sid+'.json')if sid else '',sha_pdf=got[4],sha_excel=sha(blob)))

assert not warn and len(cross)==2919
assert len(set((r['muestra'],r['grupo'],r['parametro'])for r in cross))==2919
assert collections.Counter(x['cotejo_pdf']for x in cross)=={'Coincide':2895,'Revisar':12,'PDF sin cotejo':12}
with zipfile.ZipFile(folder/'9393') as z:
    blob=z.read(next(k for k in z.namelist()if 'complementaria' in k))
    assert sha(blob)=='429a22fb899afb7e78e12ed13a93694bce6a47619b535fa170e2861470a5e8f3'
    wb=openpyxl.load_workbook(io.BytesIO(blob),read_only=True,data_only=True)
    extra=[]
    for i,x in enumerate(wb['DatosMonitoreo'].iter_rows(min_row=2,max_col=14,values_only=True),2):
        if x[0] and x[7]:
            extra.append(dict(fila=str(i),punto=x[0],parametro=x[3],codigo=str(x[4]),cantidad=str(x[5]),signo=x[6],
                     fecha=str(x[7]),grupo=x[8] or '',unidad=x[9],etfa=x[10],muestra=x[13]))
assert len(extra)==32075
def complementary(extra,cross):
    index=collections.defaultdict(list)
    for x in extra:
        g='Terreno' if 'Terreno' in x['grupo'] else 'Laboratorio'
        index[x['punto'],x['muestra'],norm(x['parametro']),g,x['unidad']].append(x)
    for r in cross:
        k=(r['punto'],r['muestra'].replace('2026.0','2026'),norm(r['parametro']),r['grupo'],r['unidad'])
        sub=index.get(k,[])
        r.update(comp_fila='',comp_valor='',comp_fecha='')
        if len(sub)==1:
            x=sub[0]
            v=num(('<' if 'menor' in norm(x['signo'])else '')+str(x['cantidad']))
            r.update(comp_fila=x['fila'],comp_valor=v,comp_fecha=x['fecha'][:16])
    metals=[r for r in extra if r['codigo']in ('43','44','87','88')]
    assert len(metals)==1907
    sums=collections.Counter((x['punto'],x['fecha'],x['codigo'],x['signo'],x['cantidad']) for x in metals)
    for r in metals:
        r['filas_misma_clave_y_cifra']=sums[r['punto'],r['fecha'],r['codigo'],r['signo'],r['cantidad']]
        r['url']='https://snifa.sma.gob.cl/General/Descargar/2071200009393'
    write(b/'CEA_complementaria_Cu_Mn.csv',metals)
    write(b/'CEA_cotejo_PDF.csv',cross)
    write(b/'CEA_revisar.csv',[x for x in cross if x['cotejo_pdf']!='Coincide'])
complementary(extra,cross)
