# Laboratorio 02 · Transferencia de asociaciones

Protocolo exploratorio previo al ajuste. Se conocen los resultados de 2024 del primer experimento. Reutilizar esta edición no constituye validación externa nueva. Mantener la población, respuesta, pesos, exclusiones, límites temporales y diseño del [primer protocolo](protocolo.md). Ninguna variable garantiza disponibilidad antes del atraso. No usar para decisiones sobre personas.

## Comparación

Hipótesis principal exploratoria. El bosque con variables ampliadas reduce el Brier de 2024 frente a la prevalencia de 2021. Contrastar además frente a la logística original. Comparaciones secundarias con logística ampliada y Gradient Boosting. Mantener cinco particiones por UPM en 2021. Ajustar pesos a media uno por entrenamiento. Sin búsqueda de parámetros. Semilla 42, logística L2 C=1, bosque de 250 árboles de profundidad máxima 5 con 35 casos mínimos por hoja y selección sqrt, boosting de 80 etapas a tasa 0.04 con profundidad 2 y mínimo 35 por hoja.

Reutilizar las cuatro variables del primer experimento, agrupando las tres columnas de duración como un solo concepto. Incorporar cuenta de nómina P5_4_1, participación en tanda P5_1_5 y número de modalidades adicionales de crédito P6_2_3 a P6_2_6 (nómina, personal, automotriz y vivienda), limitado a 2 o más. Las dos primeras son binarias. La tercera mide variedad y no monto adeudado. Todas se observan en la encuesta. Ningún pago atrasado, identificador ni dato demográfico entra en X.

## Métricas

Brier, AP, ROC-AUC, calibración y diferencias pareadas al 95 % con el diseño completo de 2024 como en el protocolo 01. Para la referencia constante no interpretar rankings entre pliegues. Intervalos individuales condicionados a modelos fijos. Sin ajuste múltiple.

SHAP interventional exacto sobre probabilidades. Para cada subconjunto de las siete variables, completar las demás con perfiles conjuntos de 2021 ponderados por encuesta. Enumerar las 128 coaliciones y verificar aditividad. Promediar magnitudes absolutas con pesos de 2024. Como contraste, reemplazar cada variable por sorteos independientes de su distribución ponderada de 2024 y promediar 30 cambios de Brier. Al romper correlaciones se pueden formar combinaciones infrecuentes. No interpretar estas medidas como efectos causales.

## Auditoría

Solo para auditar 2024, SEXO 1 hombres y 2 mujeres según [INEGI 2024](https://www.inegi.org.mx/rnm/index.php/catalog/1081/variable/F42/V8915?name=SEXO), EDAD_V en 18–34, 35–54 y 55 o más. Intervalos para el error medio firmado (estimación menos observación) con linealización por dominio. Mostrar solo grupos con 100 casos y al menos 20 por clase. Evaluar diferencias de error entre grupos mediante sus contribuciones pareadas por UPM. Resultados descriptivos, sin umbrales de aprobación ni inferencias de discriminación. No publicar registros individuales.
