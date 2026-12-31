# CreditLab MX · Ficha del modelo de gasto 1.0.0-rc.6

## Uso y población

El comparador educativo describe cómo se reparte el gasto monetario del hogar en México. No estima ingresos futuros, solvencia ni capacidad de pago. No utilizar para seleccionar clientes, fijar tasas o tomar decisiones de crédito. No incorpora movimientos bancarios ni datos personales en el entrenamiento.

Fuentes del INEGI, nueva serie · [2022](https://www.inegi.org.mx/programas/enigh/nc/2022/) y [2024](https://www.inegi.org.mx/programas/enigh/nc/2024/). Se utilizan las tablas concentradohogar, con 90,102 y 91,414 filas respectivamente. Los 69 y 46 hogares con gasto cero se mantienen en los promedios monetarios y se excluyen del análisis de proporciones. Las encuestas son cortes transversales. No observamos la evolución de una misma familia.

## Comparación monetaria

Se suman nueve rubros y se verifica la conciliación con gasto_mon en cada registro. Se promedian con factor y se divide entre tres. El [reporte nacional, página 15](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/enigh/ENIGH2024_RR.pdf) expresa el gasto monetario trimestral de 2022 como $44,166 en precios de 2024. Usamos el cociente de esa cifra redondeada entre $39,964.8129166454 nominales para reexpresar 2022. Es una calibración al total publicado, no una verificación independiente de ese total. El ajuste uniforme no mide inflación específica de cada categoría. Los cambios son descriptivos y no se calcularon contrastes entre años.

## Modelos y evaluación

K-means sobre nueve proporciones, con ponderadores de expansión, semilla 42 y diez inicializaciones. Se prueban de dos a ocho grupos en 2024. Evaluamos los siete ajustes sobre las mismas 3,000 extracciones con reemplazo en proporción al peso de cada hogar. La muestra procede de los datos de entrenamiento. No es una prueba predictiva independiente. La suma de posiciones trata por igual a Silhouette y Calinski-Harabasz (mayor es mejor) y Davies-Bouldin (menor es mejor).

| Grupos | Silhouette | Davies-Bouldin | Calinski-Harabasz | Suma de posiciones |
|---:|---:|---:|---:|---:|
| 2 | 0.24293 | 1.48444 | 1067.92563 | 6 |
| 3 | 0.24235 | 1.65783 | 860.32304 | 12 |
| 4 | 0.26002 | 1.59099 | 780.07356 | 10 |
| 5 | 0.20116 | 1.43359 | 736.3407 | 13 |
| 6 | 0.20703 | 1.56646 | 718.91455 | 16 |
| 7 | 0.21522 | 1.48468 | 692.26874 | 14 |
| 8 | 0.21429 | 1.38079 | 668.23235 | 13 |

Recomendación conjunta de dos grupos, sensible a la muestra y al criterio. Silhouette favorece cuatro, que conservamos en el [comparador personal](perfiles.md) por su interpretación. Los perfiles se solapan. El criterio no demuestra que exista una cantidad universalmente correcta.

## Estabilidad y visualización

Ajustamos K-means por separado en 2022 y emparejamos centroides por asignación de distancia euclidiana total mínima. Aplicamos ambos modelos a cada encuesta. Las coincidencias ponderadas para cuatro grupos son 95.31 % en 2022 y 95.00 % en 2024. Los índices Rand ajustados sin pesos son 0.8861 y 0.8818. Para dos grupos las coincidencias son 99.36 % y 99.29 %, con índices 0.9759 y 0.9744. Estos valores miden concordancia, no exactitud frente a etiquetas reales. La comparación temporal de porcentajes usa los centros fijos de 2024.

El PCA usa la covarianza ponderada de las proporciones de 2024 y la misma transformación para 2022. Dos ejes conservan el 59.5 % de la variación. El dibujo agrupa puntos en celdas de 0.125 por lado y representa masa relativa al perfil con un radio mínimo. No contiene coordenadas individuales. La clasificación usa las nueve dimensiones. Los patrones nacionales pueden ocultar diferencias por zona, tamaño de hogar, estacionalidad o gasto extraordinario.

## Reproducción

Prepara el entorno de [perfiles](perfiles.md) y el [concentrado de 2024](hogares.md). Desde la raíz ejecuta lo siguiente.

```sh
curl -fsSL https://www.inegi.org.mx/contenidos/programas/enigh/nc/2022/microdatos/enigh2022_ns_concentradohogar_csv.zip -o data/raw/enigh/22.zip
python data_pipeline/perfiles.py
python data_pipeline/temporal.py
node --test tests/temporal.test.mjs
npm run verify
```

Se comprueban ambas huellas SHA-256 antes de entrenar. El dashboard lee solo apps/web/temporal.json. Antes de incorporar otra encuesta hay que revisar el catálogo, la base de precios, la estabilidad, los nombres de los grupos y los límites de la gráfica.
