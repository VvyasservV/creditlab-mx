"""Public read-only endpoints, with an explicit allowlist of aggregate data."""
from pathlib import Path
import json
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

WEB = Path(__file__).resolve().parents[1]/'apps/web'
app = FastAPI(title='CreditLab MX',version='1.0.0',redoc_url=None,
              description='ENIF y ENIGH · Estimaciones de grupos. No recibe presupuestos ni evalúa personas.')
@app.middleware('http')
async def privacy(request: Request, call_next):
    response = await call_next(request)
    response.headers.update({
        'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Content-Security-Policy': "frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
    })
    if not request.url.path.startswith('/docs'):
        response.headers['Content-Security-Policy'] += (
            "; default-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data:; form-action 'none'"
        )
    return response

areas=['Nacional','Noroeste','Noreste','Occidente y Bajío','Ciudad de México','Centro Sur y Oriente','Sur']
labels=dict(accounts='Cuenta o inversión',savingAccount='Cuenta de ahorro',credit='Crédito formal',
            bankCard='Tarjeta bancaria',lateBank='Atraso en tarjeta bancaria',lateStore='Atraso en tarjeta de tienda',
            informal='Ahorro informal',home='Ahorro en casa',month='Ahorros para un mes o más',quarter='Ahorros para tres meses o más')
rows=json.loads((WEB/'mexico.json').read_text())
homes=json.loads((WEB/'profiles.json').read_text())['geo']

class Indicator(BaseModel):
    year:int
    area:int
    key:str
    n:int
    excluded:int
    p:float
    lo:float
    hi:float
    quality:str

class Household(BaseModel):
    n:int
    mean:float
    low:float
    high:float
    per:float

@app.get('/health')
def health():
    return {'status':'ok','version':app.version}

@app.get('/api/v1/catalogo')
def catalog():
    return dict(regiones=dict(enumerate(areas)),indicadores=labels,
                enif='Porcentaje de adultos del grupo aplicable. p, lo y hi son estimación y límites al 95 %. n son respuestas válidas.',
                enigh='Gasto corriente monetario mensual en MXN de 2024. mean, low y high por hogar, per por persona.',
                tramos=['Todos','Menos de 15000','15000 a menos de 30000','30000 o más'])

@app.get('/api/v1/enif',response_model=list[Indicator],summary='Indicadores de inclusión financiera en porcentaje')
def enif(year:int=Query(2024,description='2021 o 2024'),area:int=Query(0,ge=0,le=6),key:str|None=None):
    if year not in (2021,2024) or (key is not None and key not in labels):
        raise HTTPException(422,'Consulta /api/v1/catalogo y usa 2021 o 2024.')
    return [r for r in rows if r['year']==year and r['area']==area and key in (None,r['key'])]

@app.get('/api/v1/enigh',response_model=Household,summary='Gasto promedio mensual por hogar en pesos de 2024')
def enigh(state:int=Query(0,ge=0,le=32,description='0 nacional o clave de entidad INEGI'),
          band:int=Query(0,ge=0,le=3,description='Tramo de ingreso del catálogo')):
    result=homes.get(f'{state}-{band}')
    if not result:
        raise HTTPException(404,'Muestra insuficiente')
    return result

if (WEB/'dist/index.html').is_file():
    app.mount('/',StaticFiles(directory=WEB/'dist',html=True),name='sitio')
