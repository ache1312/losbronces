"""Libro de lectura para los cruces, con enlaces a la evidencia y sin sumar muestras."""
import csv, datetime, textwrap
from pathlib import Path
import xlsxwriter
root=Path(__file__).resolve().parents[1]
def get(n):
    with (root/'datos'/(n+'.csv')).open(encoding='utf-8-sig',newline='')as fh:
        return list(csv.DictReader(fh,delimiter=';'))
book=xlsxwriter.Workbook(str(root/'public/Contrastes.xlsx'),{'strings_to_urls':False,'strings_to_formulas':False})
book.set_properties({'title':'Los Bronces · Contraste de cifras','author':'Observatorio Los Bronces','created':datetime.datetime(2026,12,26)})
def style(**kw):
    return book.add_format(dict(font_name='Calibri',font_size=11,valign='vcenter',**kw))
headline=book.add_format(dict(bold=True,font_size=16,font_color='white',bg_color='#0B514D',valign='vcenter',indent=1))
hint=style(text_wrap=True,bg_color='#E4F3EF',font_color='#214E50',indent=1)
label=style(bold=True,bg_color='#203F51',font_color='white',text_wrap=True,indent=1)
warn=style(bg_color='#FFF2D9',font_color='#7E4105',bold=True,text_wrap=True)
cell=[style(bg_color=x,font_color='#163449',text_wrap=True) for x in ('#FFFFFF','#F0F5F6')]
link=[style(bg_color=x,font_color='#00685A',underline=1,text_wrap=True) for x in ('#FFFFFF','#F0F5F6')]
def tab(name,title,note,content,cols,freeze=1):
    ws=book.add_worksheet(name)
    ws.hide_gridlines(2)
    ws.set_tab_color('#0A756B' if name not in ('Revisar','DGA 412','Aguas Andinas') else '#BD7219')
    ws.set_landscape()
    ws.fit_to_pages(1,0)
    ws.repeat_rows(0,2)
    stop=1
    while stop<len(cols)-1 and sum(c[2]for c in cols[:stop+1])<125:stop+=1
    ws.merge_range(0,0,0,stop,title,headline)
    ws.merge_range(1,0,1,stop,note,hint)
    ws.set_row(0,35);ws.set_row(1,51);ws.set_row(2,38)
    for j,(k,h,width)in enumerate(cols):
        ws.set_column(j,j,width)
        ws.write(2,j,h,label)
    for i,r in enumerate(content,3):
        shade=(i-3)%2
        lines=1
        for j,(k,h,width) in enumerate(cols):
            raw=r.get(k,'')
            if raw.startswith('https://'):
                display=r.get(k.replace('url_','fuente_'),'') if k.startswith('url_') else ''
                display=display or 'Abrir fuente'
                ws.write_url(i,j,raw,link[shade],display)
            else:
                display=raw.replace('.',',') if k in ['informe','planilla','visor','comp_valor','resultado_original','resultado_grafico','cobre_total_mg_L','cantidad'] and '/' not in raw else raw
                fmt=warn if k=='cotejo_pdf'and raw!='Coincide' or k=='decision' and raw.startswith('Difieren') else cell[shade]
                ws.write_string(i,j,display,fmt)
            lines=max(lines,len(textwrap.wrap(display,max(5,int(width*.90)))))
        ws.set_row(i,max(27,min(365,lines*17+10)))
    ws.autofilter(2,0,len(content)+2,len(cols)-1)
    ws.freeze_panes(3,freeze)
    ws.set_zoom(85)
    ws.set_footer('&LObservatorio Los Bronces • 26 dic 2026&R&P / &N')
tab('Casos','Los Bronces    /    ¿Qué cifras no calzan?',
    'Corte al 26 de diciembre de 2026. Los enlaces de la SMA descargan anexos ZIP. Las demás hojas permiten filtrar por muestra, fecha y punto. Una fila corresponde a un parámetro o a un contraste.',
    get('Discrepancias'),[('lugar_fecha','Lugar y fecha',30),('titulo','Qué encontramos',38),('observacion','Qué dicen los documentos',52),('implicancia','Por qué importa',51),('ubicacion','Dónde verificar',45)]+[('url_'+str(i),'Fuente '+str(i),22) for i in range(1,6)])
cc=[('fecha','Fecha',14),('punto','Punto',22),('parametro','Parámetro',25),('grupo','Tipo',15),('unidad','Unidad',13),
    ('informe','PDF de CEA',15),('planilla','Planilla diaria',16),('comp_valor','Planilla del 17',16),('visor','Visor MOP',20),
    ('cotejo_pdf','PDF y planilla diaria',19),('muestra','N.º de muestra',22),('hora_planilla','Hora planilla',13),
    ('hora_medicion_pdf','Hora de medición PDF',17),('archivo','Archivo PDF',39),('pagina','Página',11),
    ('excel','Planilla diaria',35),('fila','Fila',10),('comp_fila','Fila del 17',14),('url','Anexo SMA',17),('url_mop','Visor original',18)]
tab('Revisar','CEA    /    12 diferencias numéricas y 12 filas sin correspondencia segura',
    'Filtra por «Revisar» para ver los cambios de cifra. «PDF sin cotejo» significa que no se pudo vincular con seguridad el identificador de terreno. El visor agrupa los dos tipos de pH. Los campos vacíos quedan sin dato.',
    get('CEA_revisar'),cc,2)
tab('CEA','CEA    /    2.919 filas de 19 entregas del titular a la SMA',
    'La comparación usa el número de muestra, el grupo y el parámetro. El 17 de diciembre se adjuntó una base complementaria. Los dos pH del visor se separan con una barra vertical. Los resultados se conservan como texto para mantener los signos.',
    get('CEA_cotejo_PDF'),cc,2)
tab('DGA 412','DGA    /    Los informes 412 y 412-A del 10 de diciembre',
    'El 412 se emitió el 22 de diciembre. El 412-A se emitió el 17. Para el níquel hay seis diferencias. En las seis, el valor del 412 coincide con el manganeso del 412-A.',
    get('Cruces_DGA_412'),[('punto','Lugar',34),('fecha','Día',15),('hora','Hora',11),('parametro','Parámetro',27),('regular_412','412',15),('incidente_412_A','412-A',15),('unidad','Unidad',16),('decision','Comparación',37),('referencia_1','PDF 412',18),('referencia_2','PDF 412-A',18)])
tab('Aguas Andinas','Aguas Andinas    /    La fecha cambió para preparar el gráfico',
    'Planilla A3. La nota I2 a I4 indica que los datos del 19 se registraron como 23 de noviembre. Conservamos las dos versiones sin contar el 23 como muestreo nuevo.',
    get('A3_linea_base'),[('punto','Lugar',31),('muestra_A3','Muestra',17),('parametro','Parámetro',26),('unidad','Unidad',14),('resultado_original','19 nov',14),('resultado_grafico','23 nov',14),('celda_original','BD_Pre_Lab',18),('celda_grafico','BD_Even_Lab-Auto',22),('fuente','A3',18)])
tab('DGA y MOP','Visor del MOP    /    Cotejo con los informes DGA',
    '749 filas para las que se definió un punto y parámetro de comparación. La falta de una fila en los informes consultados deja pendiente su respaldo. No indica que nunca se haya medido.',
    get('SNIA_contraste_DGA'),[('estacion','Estación',33),('fecha','Fecha',15),('hora_visor','Hora visor',14),('parametro','Parámetro',25),('unidad','Unidad',14),('visor','Visor',21),('informes','Informes',39),('cotejo','Cotejo',55),('fuente','Fuente MOP',17)])
tab('Molina','Río Molina    /    Cobre total en la estación 05720001-4',
    'Histórico de DGA, parámetro 8145. Solo registros con signo «=». Seis de 89 superan los 0,20 mg/L de referencia para riego. Los meses, métodos y caudales pueden diferir.',
    get('Cobre_Molina_historico'),[('fecha','Fecha',19),('hora','Hora',16),('cobre_total_mg_L','Cobre total en mg/L',28),('sobre_referencia_riego','Sobre 0,20 mg/L',26),('fuente','Fuente',22)])
tab('Cu y Mn','Cobre y manganeso    /    Anexo complementario del 17 de diciembre',
    'Los registros con misma fecha, hora, lugar, parámetro, signo y cifra pueden corresponder a más de un folio. Mantén separados los laboratorios y las fracciones. «Menor a» indica un límite. Los valores están como texto.',
    get('CEA_complementaria_Cu_Mn'),[('fecha','Fecha y hora',25),('punto','Punto',30),('parametro','Parámetro',25),('signo','Signo',15),('cantidad','Resultado o límite',18),('unidad','Unidad',14),('muestra','Folio',22),('filas_misma_clave_y_cifra','Filas con misma clave y cifra',23),('fila','Fila original',15),('url','SMA',19)],2)
book.close()
