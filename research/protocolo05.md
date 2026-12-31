# Experimento 05 · ¿Mejoraron las estimaciones del gasto?

En Laboratorio, elige **Comparar modelos**. Las versiones de **Gasto de hogares** y sus explicaciones SHAP corresponden al experimento 04. Las explicaciones del modelo anterior no se transfieren a las nuevas versiones.

## Alcance y fuentes

Se conserva el objetivo del [estudio anterior](protocolo04.md). La variable vale uno si gasto_mon supera ing_cor en el trimestre. El ingreso incluye componentes en especie. Ni el saldo disponible ni la morosidad se deducen de esta comparación. No se generan decisiones ni pronósticos personales.

Los concentrados de hogares de [ENIGH 2022](https://www.inegi.org.mx/programas/enigh/nc/2022/) y [ENIGH 2024](https://www.inegi.org.mx/programas/enigh/nc/2024/) se verifican con SHA-256. Entrenamiento sobre 90,102 hogares de 2022, evaluación temporal sobre 91,414 de 2024. Conocíamos los resultados de 2024 del experimento 04. El protocolo es exploratorio, sin validación ciega externa.

## Variables y selección

Se conservan los 14 indicadores binarios de tamaño del hogar, personas ocupadas, localidad y tipo de hogar. Se añaden 10 indicadores de educación de la jefatura y tres proporciones calculadas sobre tot_integ mediante ocupados, menores y p65mas. No se pasan importes, factores, identificadores ni la etiqueta a la matriz predictora. El factor se utiliza para ponderar el ajuste y la evaluación. La composición familiar y la escolaridad pueden actuar como aproximaciones de características sensibles.

Se dividen las 10,211 unidades de muestreo de 2022, identificadas por est_dis y upm, en cinco pliegues con GroupKFold. Cada hogar se evalúa una vez fuera de su ajuste. Las configuraciones comparten pliegues. Se elige dentro de cada familia el mínimo Brier agregado ponderado de esas predicciones. No se toma el promedio simple de los cinco errores. Los factores de entrenamiento se normalizan a media uno.

- Regresión logística L2 con C de 0.001, 0.01, 0.1 o 1.
- Random Forest de 80 árboles con profundidades 6 o 12 y mínimos de 40 o 150 registros por hoja.
- Gradient Boosting de 70 árboles con profundidad 2 o 3, tasas 0.05 o 0.12 y mínimo 80 registros por hoja.

Semilla 42 para ambos ensambles. La comparación combina nuevas variables y ajustes, incluido el número de árboles. No identifica la contribución aislada de cada decisión.

## Calibración y errores

Se ajusta una regresión logística ponderada sobre el logit de las predicciones fuera de pliegue del candidato elegido, con límites de 0.000001 y 0.999999 antes del logit. Se reentrena el candidato en todo 2022 y se aplica la transformación en 2024. La búsqueda y la calibración comparten datos de 2022, por lo que el rendimiento de selección puede ser optimista. La evaluación temporal no interviene en esos ajustes.

El Brier es el promedio ponderado de errores cuadráticos de probabilidad. La mejora porcentual es relativa al Brier original de la misma familia. La transformación creciente conserva el orden y por ello el ROC-AUC. Los contrastes de Brier se hacen por hogar contra la versión original y, para medir solo la calibración, contra la ampliada. Los intervalos del 95 % usan linealización por estrato y UPM de 2024 sin incorporar incertidumbre de entrenamiento ni corrección por comparaciones múltiples.

Se analiza el error medio firmado por sexo y edad de la jefatura, localidad, tamaño del hogar, ocupación y tramos de probabilidad. No se muestran celdas de menos de 100 registros. Los tramos pueden cambiar de composición entre versiones. El mayor error absoluto mostrado es descriptivo. No se hacen inferencias de causalidad o discriminación.

## Reproducción

Con Python 3.12 y las dependencias de research/requirements.txt, python scripts/reproduce.py obtiene o reutiliza los archivos verificados y contrasta los resultados con los agregados guardados. Para ejecutar solo esta fase desde la raíz con los dos ZIP locales usa los comandos siguientes.

```sh
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python -m research.lab05
python -m unittest research.test_lab05
node --test tests/review.test.mjs
npm run verify
```

El navegador recibe exclusivamente resúmenes de este experimento en lab05.json.
