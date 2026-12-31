"""ENIGH 2024 nueva serie, concentrado por hogar. Ejecutar desde la raíz."""
import csv
import hashlib
import io
import json
from pathlib import Path
from zipfile import ZipFile
from collections import defaultdict

SOURCE = 'https://www.inegi.org.mx/contenidos/programas/enigh/nc/2024/microdatos/enigh2024_ns_concentradohogar_csv.zip'
SHA = 'f5a36e6703ff9d0fb62f6205232c5f48253f1f263b38a47503d1fd52625513a0'
FIELDS = 'ing_cor gasto_mon alimentos vesti_calz vivienda limpieza salud transporte educa_espa personales transf_gas'.split()

def summarize(rows):
    w = sum(r[0] for r in rows)
    stats = []
    for col in range(1, len(FIELDS)+1):
        ordered = sorted((r[col], r[0]) for r in rows)
        cuts = []
        acc = 0
        for value, weight in ordered:
            acc += weight
            while len(cuts)<3 and 4*acc >= (len(cuts)+1)*w:
                cuts.append(round(value/3))
        mean = sum(x*y for x,y in ordered)/w
        stats.append([round(mean/3), *cuts, round(mean)])
    return dict(n=len(rows), weight=w, stats=stats)

def main():
    p = Path('data/raw/enigh/h.zip')
    if hashlib.sha256(p.read_bytes()).hexdigest()!=SHA:
        raise ValueError('Archivo distinto al verificado')
    groups = defaultdict(list)
    with ZipFile(p) as z, z.open('concentradohogar.csv') as f:
        for row in csv.DictReader(io.TextIOWrapper(f,encoding='utf-8-sig')):
            state = int(row['ubica_geo'][:2])
            r = [int(row['factor'])]+[round(float(row[k])*100) for k in FIELDS]
            if not (1<=state<=32 and r[0]>0 and abs(sum(r[3:])-r[2])<12):
                raise ValueError('Revisar entidad, peso o rubros')
            band = 1+(r[1]>=4500000)+(r[1]>=9000000)
            for s in (0,state):
                for b in (0,band):
                    groups[f'{s}-{b}'].append(r)
    result = {k:summarize(v) for k,v in sorted(groups.items())}
    country=result['0-0']
    print(country, len(result),min(g['n'] for g in result.values()))
    if len(result)!=132 or round(country['stats'][1][4]/100)!=47674:
        raise ValueError('Control nacional')
    Path('apps/web/households.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
if __name__=='__main__':
    main()
