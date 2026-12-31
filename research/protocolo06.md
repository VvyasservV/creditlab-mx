# Experimento 06 · Modelos de árboles y cambios entre encuestas

Abre Laboratorio → Experimentos. La vista local sin conexión combina los nueve resultados anteriores con tres modelos nuevos. Los controles permiten comparar dos versiones, ordenar por métrica en lectura detallada y explorar ocho distribuciones. La vista es una copia de los resultados al compilar. No consulta el registro local en tiempo real.

## Población y evaluación

El objetivo es gasto monetario trimestral superior al ingreso corriente. El ingreso incluye conceptos en especie. Las encuestas incluyen hogares distintos. Este análisis no estima solvencia, riesgo de impago ni la evolución de una familia concreta.

Se conservan las 27 columnas y los cinco pliegues por unidad de muestreo del experimento 05. Entrenamiento con 90,102 hogares de 2022 y evaluación en 91,414 de 2024. En cada ajuste se normalizan los factores de expansión a media uno. Para XGBoost, LightGBM y CatBoost se prueban 100 árboles, profundidades 3 y 5 y tasas de aprendizaje 0.04 y 0.10 en todas las combinaciones. La selección minimiza el Brier ponderado de las predicciones fuera de pliegue de 2022. Semilla 42. La versión final de cada uno se reentrena en 2022 sin recalibración.

Las métricas de 2024 son Brier, ROC-AUC, precisión promedio y porcentaje estimado ponderado. Cada intervalo puntual del Brier usa estratos y UPM de 2024 con modelo fijo. No prueba diferencias entre modelos. Los datos de 2024 ya se han explorado en fases anteriores. La evaluación no es ciega y el orden puede cambiar en otra muestra.

## Cambios de distribución

La distancia de variación total es la mitad de la suma de diferencias absolutas entre las proporciones ponderadas en cada categoría. Va de cero a uno. Comparamos ocho características de entrada, con cortes comunes en ambos años. Las tres proporciones usan cero como categoría separada, luego intervalos abiertos por la izquierda y cerrados por la derecha con límites 25, 50, 75 y 100 %. No son cambios longitudinales individuales ni pruebas de significancia. No inferimos cambio en la relación entre las entradas y el objetivo.

## Reproducción local

Se requiere Python 3.12 en Linux, Node 26 y las dependencias web del proyecto. El entorno de MLOps es independiente de las pruebas web. Desde la raíz del repositorio, para una copia nueva:

```bash
uv venv --python 3.12 .ops
uv pip install --python .ops/bin/python -r research/ops.lock
source .ops/bin/activate
mkdir -p data/raw/enigh
curl -fsSL https://www.inegi.org.mx/contenidos/programas/enigh/nc/2022/microdatos/enigh2022_ns_concentradohogar_csv.zip -o data/raw/enigh/22.zip
curl -fsSL https://www.inegi.org.mx/contenidos/programas/enigh/nc/2024/microdatos/enigh2024_ns_concentradohogar_csv.zip -o data/raw/enigh/h.zip
export DVC_NO_ANALYTICS=1
dvc repro --force laboratorio06
python -m research.check_ops
dvc status
npm run release
```

En una copia ya preparada basta activar .ops y ejecutar dvc repro para detectar cambios. Usa --force si quieres registrar nuevas ejecuciones aunque el archivo agregado no cambie. Las referencias .dvc identifican los dos ZIP, dvc.lock fija las dependencias del entrenamiento y los lectores verifican SHA-256. No se configuró almacenamiento remoto. Los ZIP, la caché, SQLite, los modelos y el entorno quedan fuera de Git y del paquete de código. El HTML incluye únicamente resultados agregados.

## MLflow

Para consultar el registro local desde la raíz del proyecto ya preparado:

```bash
source .ops/bin/activate
mlflow ui --backend-store-uri "sqlite:///$PWD/.mlflow/runs.db" --host 127.0.0.1 --port 5050
```

Abre http://127.0.0.1:5050 y selecciona CreditLab-ENIGH-06. Cada ejecución contiene parámetros, cuatro puntuaciones de validación, selection.json, métricas de 2024 y el modelo nativo UBJ, TXT o CBM. Los históricos de las fases anteriores se consultan en el dashboard, sin crear ejecuciones retroactivas. El verificador recarga cada modelo local y compara las cuatro métricas con SQLite y el JSON de la web. Las rutas de artefactos son absolutas. Si cambias de carpeta, inicializa un registro nuevo y vuelve a entrenar.
