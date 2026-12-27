"""Reconstruir el HTML sin internet desde la base normalizada y los recursos locales."""
from pathlib import Path
import json,base64
src=Path(__file__).resolve().parent
root=src.parent
def read(name):return (src/name).read_text(encoding='utf-8')
def asset(name):return base64.b64encode((src/name).read_bytes()).decode()
d=json.loads((root/'datos/Base_completa.json').read_text(encoding='utf-8'))
d['land']=json.loads(read('contexto.json'))
scripts=read('app.js').replace('/* SAN_ENRIQUE */',read('san_enrique.js')+'\n'+read('snia.js')+'\n'+read('discrepancias.js'))
page=read('index.html').replace('@@CSS@@',read('style.css')).replace('@@FONT@@',asset('public-sans.woff2')).replace('@@JS@@',scripts).replace('@@DEM@@',asset('relieve.webp')).replace('@@DATA@@',json.dumps(d,ensure_ascii=False,separators=(',',':'),allow_nan=False).replace('<',r'\u003c'))
public=root/'public'
public.mkdir(exist_ok=True)
(public/'.nojekyll').touch()
for ext in ('.csv', '.json'):
    name='San_Enrique_32_dias'+ext
    (public/name).write_bytes((root/'datos'/name).read_bytes())
(public/'SNIA_V8.zip').write_bytes((root/'insumos/SNIA_V8.zip').read_bytes())
(public/'Discrepancias.csv').write_bytes((root/'datos/Discrepancias.csv').read_bytes())
output=public/'index.html'
output.write_text(page,encoding='utf-8')
print(output,output.stat().st_size)

# Empaquetado determinista de las tablas, capas y notas metodológicas.
import zipfile
files = [root / 'METODOLOGIA.md', root / 'CAMBIOS.md', root / 'README.md']
for directory, extensions in [('datos', ('.csv', '.json')), ('mapa', ('.geojson',))]:
    files.extend(p for p in (root / directory).iterdir() if p.is_file() and p.suffix in extensions)
with zipfile.ZipFile(public / 'datos.zip', 'w', compression=zipfile.ZIP_DEFLATED) as archive:
    for p in sorted(files):
        info = zipfile.ZipInfo('Los_Bronces_v3_2/' + p.relative_to(root).as_posix(), date_time=(2026,12,26,0,0,0))
        info.external_attr = 0o100644 << 16
        archive.writestr(info, p.read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
