# Laboratorio 01 · Atrasos declarados en tarjeta bancaria

Protocolo exploratorio v1, escrito antes de ajustar modelos. Los resultados agregados de 2024 ya se habían examinado. El objetivo es comprobar si las asociaciones financieras observadas en 2021 permiten describir la distribución de atrasos de otra muestra mejor que una prevalencia constante. No hay seguimiento individual. No usar para conceder crédito ni pronosticar impago.

## Diccionario y temporalidad

TMODULO de la [ENIF 2021](https://inegi.org.mx/rnm/index.php/catalog/759/data-dictionary/F8) y [ENIF 2024](https://www.inegi.org.mx/rnm/index.php/catalog/1081/data-dictionary/F42). Personas adultas con tarjeta bancaria (P6_2_2 = 1). Respuesta 1 indica atraso y 2 indica ausencia de atraso. Contar por separado las respuestas sin dato válido. El periodo de referencia empieza en julio de 2020 o junio de 2023, respectivamente, y termina con la entrevista.

| Uso | 2021 | 2024 | Tratamiento |
|---|---|---|---|
| Resultado | P6_4_2 | P6_3_2 | Únicamente como etiqueta |
| Cuenta de ahorro | P5_4_4 | P5_4_4 | Sí o no a la entrevista |
| Tarjeta de tienda | P6_2_1 | P6_2_1 | Sí o no a la entrevista |
| Guardó dinero en casa | P5_1_6 | P5_1_6 | Sí o no durante el mismo periodo |
| Duración de ahorros | P4_10 | P4_10 | Menos de un mes, de uno a menos de tres, tres o más, desconocida |
| Peso | FAC_ELE | FAC_PER | Entrenamiento y métricas |
| Diseño | EST_DIS, UPM_DIS | EST_DIS, UPM_DIS | Particiones e incertidumbre |
| Auditoría | REGION | REGION | Solo evaluación agregada |

Las variables pueden cambiar después de un atraso. Describen asociaciones retrospectivas y no se sabe si estaban disponibles al inicio. Excluimos todas las demás columnas, incluidos identificadores, demografía, conteos de atrasos, otros atrasos y respuestas derivadas. No entran datos del simulador.

## Evaluación fijada antes del ajuste

Cinco particiones de 2021 agrupadas por estrato y UPM, sin mezclar personas de la misma unidad. Codificación binaria fija, con menos de un mes como referencia. Prevalencia constante del entrenamiento, logística L2 con C=1 y árbol exploratorio de profundidad 2 con mínimo 80 observaciones por hoja. Pesos normalizados a media uno en cada ajuste. Sin búsqueda de hiperparámetros. Reajuste con todo 2021 y una evaluación exploratoria de 2024.

Métrica principal Brier ponderado. Comparar pérdidas pareadas contra la constante en 2024 con intervalo normal al 95 % por linealización de la media, agrupando por UPM dentro de estrato e incluyendo las UPM sin titulares. Se condiciona a modelos fijos y no se captura incertidumbre del entrenamiento. Diferencia negativa favorece al modelo. Solo considerar clara una mejora si el extremo superior es negativo. La logística es la comparación principal. El árbol es secundario.

Calibración en franjas fijas de 10 puntos porcentuales. Mostrar franjas con 30 casos o más. Reportar prevalencia, precisión promedio (AP, resumen escalonado de precisión y sensibilidad) y ROC-AUC. Para la logística, auditar regiones con al menos 100 casos y 20 por clase. Estos cortes operativos no garantizan precisión. Comparaciones descriptivas, sin ajuste múltiple. Exportar solo resultados agregados.
