"""Black-box tests against the running server."""
import json,sys
from urllib.request import urlopen,Request
from urllib.error import HTTPError

base=sys.argv[1]
def fetch(path,status=200,method='GET'):
    try:
        with urlopen(Request(base+path,method=method),timeout=6) as r:
            assert r.status==status
            assert r.headers['Referrer-Policy']=='no-referrer'
            assert r.headers['X-Content-Type-Options']=='nosniff'
            assert "frame-ancestors 'none'" in r.headers['Content-Security-Policy']
            return r.read()
    except HTTPError as e:
        assert e.code==status,(path,e.code,status)

def get(path):
    return json.loads(fetch(path))
assert get('/health')['status']=='ok'
assert b'CreditLab' in fetch('/')
assert b'Swagger' in fetch('/docs')
assert '/api/v1/enif' in get('/openapi.json')['paths']
assert len(get('/api/v1/catalogo')['indicadores'])==10
for year in (2021,2024):
    for area in range(7):
        rows=get(f'/api/v1/enif?year={year}&area={area}')
        assert len(rows)==10 and all(r['year']==year and r['area']==area and r['lo']<=r['p']<=r['hi'] for r in rows)
assert round(get('/api/v1/enif?key=lateBank')[0]['p'],2)==16.51
assert get('/api/v1/enigh')['mean']==15891.46
for s in range(33):
    for b in range(4):
        r=get(f'/api/v1/enigh?state={s}&band={b}')
        assert r['low']<=r['mean']<=r['high']
for path in ['enif?area=7','enif?year=2023','enif?key=unknown','enigh?state=33','enigh?band=-1']:
    fetch('/api/v1/'+path,422)
fetch('/api/v1/enif',405,'POST')
print('API OK · 140 indicadores, 132 grupos, OpenAPI, límites y solo lectura')
