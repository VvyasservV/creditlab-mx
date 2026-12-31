# Perfiles de gasto · ENIGH 2024

En Escenarios, abre **Perfiles de gasto**. Los filtros de composición usan la muestra nacional. Los filtros de entidad y tramo de ingreso siguen en **Comparar hogares**. No se cruzan ambas vistas para evitar presentar como precisos grupos muy pequeños.

## Cómo repetir el análisis

Parte del [concentrado de hogares](hogares.md) verificado por SHA-256. Instala las dependencias de research/requirements.txt en un entorno de Python 3.12. Ejecuta desde la raíz del repositorio.

```sh
python data_pipeline/perfiles.py
node --test tests/profiles.test.mjs
npm run verify
```

Se exportan agregados a apps/web/profiles.json. No se envían los gastos del formulario a un servidor. El formulario queda en memoria hasta que se borra o recarga.

## Qué representan los grupos

Se divide cada uno de los nueve rubros de gasto monetario entre el total de su hogar. Se excluyen 46 gastos totales cero del ajuste y las proporciones de perfiles. Sí cuentan en las medias y sus intervalos. K-means minimiza la suma de distancias euclidianas al cuadrado ponderada por factor. No se usan ingresos, ubicación ni composición para asignar el perfil.

Elegimos cuatro grupos para facilitar la lectura. No se buscó el número óptimo ni son categorías del INEGI. Los rubros más grandes pueden dominar la distancia. Cada nombre identifica un rubro con mayor proporción media que en los otros tres perfiles. En cada ajuste se usan 10 inicializaciones. La semilla 42 se contrasta con 7, 31 y 91 mediante el índice Rand ajustado sin ponderar. Los tres valores redondeados a cuatro decimales son 1.0000. Esto mide estabilidad de inicialización sobre la misma muestra, no estabilidad temporal ni capacidad predictiva.

La comparación personal normaliza los nueve montos y busca los dos centroides más próximos. Para cada rubro resta el error cuadrático del primer perfil al del segundo. Se muestran hasta dos diferencias positivas mayores. No se estima probabilidad de pertenencia ni solvencia.

## Composición y precisión

El tamaño viene de tot_integ. Restamos percep_ing para aproximar personas sin ingresos propios. Esta variable no mide dependencia económica directamente. Se estratifica la comparación por composición observada, sin ajuste causal. Gasto por persona significa promedio ponderado de los cocientes por hogar. Por ello puede diferir del cociente entre totales. Se ocultan celdas con menos de 100 encuestas o 30 UPM, un criterio del proyecto.

Para cada media de gasto mensual por hogar se linealiza la razón entre total de gasto ponderado y suma de pesos del dominio. Cada hogar aporta su peso por la desviación respecto de la media dividido entre la suma de pesos del dominio. Fuera del dominio aporta cero. Se suman aportes por UPM dentro de est_dis. Cada estrato con m UPM aporta m/(m−1) veces la suma de cuadrados centrada de sus totales. El diseño contiene 681 estratos y 10,569 UPM. Aproximación con reemplazo sin corrección por población finita. Intervalos normales puntuales de 95 % con límite inferior truncado a cero.

Los intervalos solo cubren el promedio mensual por hogar. No se aplican a los porcentajes de perfiles, gasto por persona, percentiles o diferencias entre grupos. No incluyen incertidumbre por selección del modelo.
