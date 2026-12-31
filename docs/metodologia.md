# México en datos · Nota metodológica 0.6

Estimaciones propias de CreditLab MX con microdatos de INEGI y CNBV. Consultar [ENIF 2021](https://www.inegi.org.mx/programas/enif/2021/#microdatos), [ENIF 2024](https://www.inegi.org.mx/programas/enif/2024/#microdatos), [diccionario 2021](https://inegi.org.mx/rnm/index.php/catalog/759/data-dictionary/F8), [diccionario 2024](https://www.inegi.org.mx/rnm/index.php/catalog/1081/data-dictionary/F42) y [diseño muestral 2024, apartados sobre errores de muestreo, precisión y anexo D](https://www.inegi.org.mx/contenidos/programas/enif/2024/doc/889463921127.pdf).

## Cobertura y definiciones
TMODULO completo de 18 años o más. En 2021 se usan 13,554 registros, 235 estratos y 2,011 unidades primarias de muestreo (UPM). En 2024 hay 13,502, 190 y 2,164, respectivamente. El total nacional y seis regiones se obtienen de cada edición de forma independiente. Las cifras no necesariamente coinciden con tabulados de 18 a 70 años. Para reproducir, ver README y data/manifest_enif.csv.

| Tema | Definición del numerador | Universo válido |
|---|---|---|
| Inclusión | Algún sí en P5_4_1 a 9, o cuenta de ahorro P5_4_4 | Todas las personas. La cuenta o inversión es una dimensión de inclusión |
| Acceso | Algún sí en P6_2_1 a 9, o tarjeta bancaria P6_2_2 | Todas. Mide tenencia |
| Atrasos | Código 1 de P6_4_2 o P6_4_1 en 2021, P6_3_2 o P6_3_1 en 2024 | Titulares de la tarjeta correspondiente, bancaria o departamental, con respuesta 1 o 2 |
| Ahorro | Algún sí en P5_1_1 a 6 o dinero en casa P5_1_6 | Todas. Mide conducta informal |
| Resiliencia | P4_10 en 3–5 para un mes, 4–5 para tres meses | Respuestas 1–5. Se excluyen 8 y 9 |
| Comparación | Mismos indicadores por región y año | Diferencia en puntos porcentuales sobre valores sin redondear |

Ahorro informal y atrasos tienen ventanas desde julio de 2020 y junio de 2023, respectivamente para las ediciones de 2021 y 2024. En el atraso bancario de 2024 se excluyen tres no respuestas. Es autorreporte, sin seguimiento longitudinal. Las diferencias pueden reflejar cambios de contexto, preguntas y composición.

## Estimador y precisión

Para cada dominio D, p = suma(w × D × y) / suma(w × D), donde D incluye elegibilidad y respuesta válida. Los pesos personales son FAC_ELE y FAC_PER, respectivamente. Para cada UPM j del estrato h se suma w × D × (y − p) y se divide por el denominador ponderado, obteniendo z_hj. Se conservan las UPM sin casos del dominio con contribución cero.

La varianza linealizada suma, en cada estrato, m/(m−1) por la suma de los cuadrados de las desviaciones de z respecto a la media del estrato, con m UPM. Aproximación de última etapa de conglomeración a nivel de UPM, sin corrección por población finita. Si aparece un estrato con una sola UPM se detiene el cálculo. IC puntual aproximado del 95 % con p ± 1.959964 errores estándar, acotado a [0,1]. El nivel del 95 % es decisión del proyecto. No son intervalos simultáneos ni una prueba de diferencia de años.

El CSV expresa porcentajes y extremos en escala 0–100. El error estándar se expresa en puntos porcentuales. Coeficiente de variación = 100 × error estándar / proporción en la misma escala. Alta precisión si CV < 15 %, moderada desde 15 % hasta menos de 30 % y baja desde 30 %. Se obtuvieron 128 estimaciones altas y 12 moderadas. Las cifras son estimaciones y no representan probabilidades crediticias individuales.

## Verificación
El script research/check_mexico.py usa pandas para calcular, por separado, la matriz de covarianzas de totales por UPM para numerador y denominador. Compara conteos, pesos, porcentajes, errores e intervalos en 140 combinaciones. Esta verificación comprueba la implementación de la misma aproximación. Sigue pendiente una validación externa con software especializado de encuestas.

## Cobertura de las preguntas
Por indicador, región y edición, la muestra sin ponderar se divide en tres grupos mutuamente excluyentes. Las respuestas válidas (n) incluyen afirmativas y negativas. Las excluidas (excluded) corresponden a códigos 8 o 9 en preguntas aplicables. Los saltos (skipped) son personas sin la tarjeta consultada según P6_2_1 para tienda o P6_2_2 para bancaria. Los códigos imprevistos en preguntas aplicables detienen el cálculo para revisión. Ningún salto ni exclusión se cuenta como un «no». La ponderación usa solo respuestas válidas. El CSV incluye los tres conteos y los pesos del numerador y denominador.

## Diferencias e incertidumbre
Para cada contraste regional restamos las contribuciones linealizadas de la razón nacional a las de la región dentro de cada UPM, incluyendo ceros para dominios vacíos. Estimamos la varianza entre UPM dentro de cada estrato sobre esas diferencias. Así conservamos la covarianza porque la región forma parte del país. Para el cambio 2024 menos 2021 sumamos las dos varianzas suponiendo muestras independientes. Los intervalos normales del 95 % son individuales, sin ajuste por comparaciones múltiples. Un intervalo que contiene cero no establece igualdad. Los cálculos usan cifras sin redondear y se expresan en puntos porcentuales. En CSV las columnas de contraste nacional quedan vacías para el país y las de cambio aparecen en las filas de 2024.

La muestra del tablero incluye a mayores de 70. El verificador reproduce por separado los controles de 18 a 70 años con EDAD en 2021 y EDAD_V en 2024 para cuentas, ahorro y crédito.
