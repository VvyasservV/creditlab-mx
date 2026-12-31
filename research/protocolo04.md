# Experimento 04 · Gasto e ingreso de los hogares

## Pregunta y alcance

¿Con qué precisión se reproduce en 2024 la frecuencia de hogares en los que el gasto corriente monetario trimestral supera al ingreso corriente? Usamos los concentrados de [ENIGH 2022](https://www.inegi.org.mx/programas/enigh/nc/2022/) y [ENIGH 2024](https://www.inegi.org.mx/programas/enigh/nc/2024/). Son encuestas de hogares distintos. Una observación positiva puede reflejar uso de ahorros, compra extraordinaria o problemas de medición. El ingreso corriente incluye conceptos no monetarios. No es una medida de morosidad, falta de efectivo ni pobreza. No aplicar a decisiones individuales, crédito o precios.

## Diseño

La etiqueta es gasto_mon > ing_cor. Un empate vale cero. Los dos importes corresponden al mismo trimestre y año, por lo que la comparación no necesita deflactor entre años. Entrenamiento completo de 2022 y prueba descriptiva en 2024. Ya conocíamos los agregados de 2024. No es una prueba prospectiva ciega. Se conservaron los 90,102 y 91,414 registros. Ningún importe, componente de ingreso o gasto, identificador, sexo o edad entra al modelo.

Cuatro variables contemporáneas con codificación indicadora y una categoría de referencia. Integrantes hasta 5 o más, ocupados hasta 3 o más, 4 tamaños de localidad y 5 clases de hogar. Estas características pueden aproximar atributos sensibles. Usamos el factor del hogar normalizado a media 1 para entrenar. Regresión logística L2 con C=1, bosque de 150 árboles de profundidad máxima 6 y boosting de 100 árboles de profundidad 2 con tasa 0.05. Ambos ensambles tienen mínimo 80 registros por hoja y semilla 42. No se eligieron umbrales ni se optimizaron parámetros con la prueba.

## Interpretación y equidad

El porcentaje ponderado de 2022 es una referencia constante. El Brier es el promedio ponderado del error cuadrático de las probabilidades. Para compararlo con la referencia se usa la diferencia por hogar. ROC-AUC y precisión promedio ponderadas describen el ordenamiento. La ligera mejora de Brier respecto a la referencia no implica que el primer modelo por Brier sea superior a los otros dos.

SHAP interventional exacto en escala de probabilidad. Se integran las características ausentes conjuntamente sobre los perfiles de entrenamiento ponderados, sin condicionar por las presentes. Se evalúan los 16 subconjuntos y se comprueba aditividad en las 400 combinaciones. Se promedia la magnitud absoluta con pesos de prueba. Puede haber combinaciones imposibles, como más ocupados que integrantes. No implica causalidad, dirección ni explicación personal.

Se reportan Brier y error medio firmado (estimado menos observado) por sexo y edad de la jefatura y tamaño de localidad. Se contrasta el último grupo menos el primero conservando covarianza. Los intervalos puntuales de 95 % usan linealización por estrato y UPM de 2024, con ceros fuera del dominio y modelos fijos. No cubren incertidumbre de entrenamiento ni corrigen por comparaciones múltiples. No evaluamos igualdad de oportunidades, intersecciones ni errores a un umbral de aprobación. El análisis no certifica equidad.

## Reproducción

Con Python 3.12 y las versiones de research/requirements.txt, ejecuta desde la raíz.

```sh
python scripts/reproduce.py
```

El script trabaja en un directorio temporal, descarga los concentrados del INEGI cuando faltan, valida sus huellas y compara los agregados. Para repetir únicamente el experimento con los ZIP locales en data/raw/enigh/22.zip y data/raw/enigh/h.zip ejecuta estos comandos.

```sh
python -m research.lab04
python -m unittest research.test_lab04
node --test tests/expense.test.mjs
```

La aplicación solo incluye apps/web/lab04.json con resultados agregados. No usa los datos introducidos en el simulador.
