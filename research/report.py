"""Static local viewer for the locked ENIF experiment."""
import json
from pathlib import Path

root=Path(__file__).parent
data=json.loads((root/'resultados.json').read_text())
html='''<!doctype html><html lang="es-MX"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>¿Se mantienen las asociaciones? · CreditLab MX</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:960px;background:#f6f7f3;color:#133139;padding:4vw;font:1.05rem/1.55 system-ui;font-variant-numeric:tabular-nums}
h1{font:normal clamp(2rem,5vw,3.3rem)/1.1 Georgia;max-width:24ch}h2{margin-top:2em}header{border-bottom:2px solid #086056;padding-bottom:1em}article,details{background:white;padding:1rem;margin:1rem 0;border:1px solid #aac2be;border-radius:12px}
summary{cursor:pointer;font-weight:bold;padding:.55rem 0}summary:focus-visible{outline:3px solid #086056}strong,a{color:#07564e}
.row{display:flex;gap:1em;justify-content:space-between;flex-wrap:wrap;border-bottom:1px solid #cbdad8;padding:.65em 0}
.track{height:.75rem;background:#e0e9e8;margin:.25em 0 .65em}.track i{display:block;background:#08756a;height:100%}.track i.obs{background:#314b86}p{max-width:74ch}small{font-size:.92em}
</style><main><header><strong>CreditLab MX / Laboratorio 01</strong>
<h1>¿Se mantienen en 2024 las asociaciones de 2021?</h1>
<p>Entre titulares de tarjeta bancaria, los dos modelos sobreestimaron la frecuencia de atrasos de 2024. Ninguno mostró una mejora clara frente a usar la tasa de 2021 para toda la muestra.</p></header>
<p>La ENIF pregunta por atrasos pasados. Las condiciones financieras se midieron en la entrevista y pudieron cambiar después del atraso. Estos resultados describen grupos de personas. No permiten determinar si alguien dejará de pagar.</p>
<h2>Evaluación con otra encuesta</h2>
<p>El error de Brier mide qué tan cerca quedan las probabilidades de los resultados observados. Un valor menor indica menos error. Los intervalos comparan cada modelo con la referencia usando las mismas personas.</p>'''

def bars(row):
    result=''
    for key,label,style in [('predicted','Estimado',''),('observed','Observado','obs')]:
        v=100*row[key]
        result+=f'<div>{label} · <b>{v:.2f} %</b></div><div class="track" aria-hidden="true"><i class="{style}" style="width:{v}%"></i></div>'
    return result

for y in ['2024','2021']:
    r=data[y]
    if y=='2021':
        html+='<details><summary>Validación interna de 2021</summary><p>Cinco particiones por unidad primaria de muestreo. Cada partición recibe la prevalencia de las otras cuatro como referencia. Solo se comparan errores de esa referencia, porque toma distintos valores entre particiones.</p>'
    html+=f"<p><b>ENIF {y}</b> · {r['hits']:,} personas reportaron atrasos entre {r['n']:,} respuestas válidas. Se excluyeron {r['excluded']} respuestas de titulares. Los porcentajes y errores usan pesos de encuesta.</p>"
    for name,m in r['models'].items():
        html+=f"<article><div class='row'><strong>{name}</strong><b>Brier {m['brier']:.6f}</b></div>"
        if 'contrast' in m:
            c=m['contrast']
            html+=f"<p>Diferencia de error {c['delta']:+.6f} · IC del 95 % de {c['lo']:+.6f} a {c['hi']:+.6f}. Incluye cero.</p>"
        if y=='2024' or name!='Constante':
            html+=f"<p>Precisión promedio {m['ap']:.3f} · ROC-AUC {m['roc']:.3f}</p>"
        html+=bars(m)
        if name!='Constante':
            html+=f'<details><summary>Calibración de {name.lower()} en {y}</summary><p>Compara lo estimado con lo observado dentro de cada intervalo. Las barras van de 0 a 100 %.</p>'
            for b in m['calibration']:
                html+=f"<h3>De {b['start']} a menos de {b['start']+10} % · {b['n']:,} casos</h3>"+bars(b)
            html+=f"<small>Casos en franjas de menos de 30 personas omitidos de la gráfica · {m['suppressed']}</small></details>"
        html+='</article>'
    if y=='2021':
        html+='</details>'
html+='''<h2>¿Dónde se equivoca más la logística?</h2>
<p>En las 412 respuestas de 2024 con estimaciones entre 30 y 40 %, el promedio estimado fue 34.51 % y el observado fue 22.92 %. La diferencia de 11.58 puntos se calculó antes de redondear.</p>
<details><summary>Comparación regional de la logística en 2024</summary><p>Lectura descriptiva de grupos con al menos 100 casos y 20 por clase. El tamaño por sí solo no garantiza precisión.</p>'''
for label,row in data['2024']['regions'].items():
    html+=f"<h3>{label} · {row['n']} casos</h3>"+bars(row)
html+='''</details><h2>Alcance y límites</h2>
<p>Usamos cuenta de ahorro, tarjeta de tienda, ahorro en casa y duración estimada de los ahorros. La referencia se fijó con la prevalencia de 2021. La logística fue la comparación principal y el árbol, una exploración secundaria.</p>
<p>Los intervalos de la diferencia de Brier consideran estratos y unidades de muestreo de 2024, con modelos fijos. No incorporan variación del entrenamiento. Ya conocíamos resultados agregados de 2024. Cada edición entrevista a personas distintas y los periodos de referencia cambian.</p>
<p>Fuentes · <a href="https://www.inegi.org.mx/programas/enif/2021/#microdatos">ENIF 2021</a> y <a href="https://www.inegi.org.mx/programas/enif/2024/#microdatos">ENIF 2024</a> · INEGI y CNBV. Cálculos propios de CreditLab MX.</p></main></html>'''
(root/'informe.html').write_text(html)
