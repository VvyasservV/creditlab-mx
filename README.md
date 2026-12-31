# CreditLab MX · ¿Me alcanza?

[English](README.en.md) · [Demo de dos minutos](docs/demo/README.md) · [Presentación](docs/presentacion/CreditLab.pdf) · [Arquitectura](docs/arquitectura.md)

**¿Qué pasa si tengo que pagar el día 5 y cobro el 15?** CreditLab MX muestra el primer faltante, el saldo más bajo y el cierre del mes. Permite comparar créditos, probar escenarios y explorar encuestas mexicanas. Se puede empezar con datos ficticios y cambiar entre lectura sencilla y detallada.

![Ejemplo de presupuesto con un faltante de $2,500 el día 5](docs/demo/calendario.png)

## Prueba local · 1.0.0

Con Node 26 y Python 3.12, ejecuta desde la raíz

```sh
npm ci --ignore-scripts
npm run release
```

Abre **release/CreditLab_MX.html** en tu navegador. El simulador funciona sin cuenta ni conexión. Tus importes se procesan en el dispositivo y los informes descargados pueden contenerlos. Para desarrollar utiliza `npm run dev`. Para ejecutar las pruebas instala Chromium con `npx playwright install chromium` y ejecuta `npm run verify`.

## Explora el proyecto

| Pregunta | Implementación |
|---|---|
| ¿Cuánto cambia mi presupuesto al retrasarse una quincena? | [Simulación reproducible de 10,000 trayectorias](docs/escenarios.md) |
| ¿Qué se puede comparar entre regiones? | [Estimaciones de la ENIF con diseño muestral](docs/metodologia.md) |
| ¿Cómo se distribuye el gasto de los hogares? | [Agrupamiento, PCA y comparación temporal](docs/model-card.md) |
| ¿Los modelos funcionan en otro año? | [Validación con 90,102 hogares de 2022 y 91,414 de 2024](research/protocolo05.md) |
| ¿Cómo volver a entrenar y verificar los modelos? | [DVC, MLflow y reproducción del experimento 06](research/protocolo06.md) |

Las estimaciones describen grupos. No se utilizan para otorgar crédito ni anticipar impagos personales. [Alcance de la revisión de accesibilidad](docs/auditoria.md) · [API y pruebas de entrega](docs/lanzamiento.md). Código bajo [licencia MIT](LICENSE). Los datos y el mapa conservan sus atribuciones.

## Cómo funciona el calendario
El flujo es la suma de entradas menos salidas. El saldo es lo acumulado hasta una fecha. El saldo inicial cambia el saldo final sin cambiar el flujo. Los cargos van primero por defecto. Los días inexistentes se ajustan al último del mes. Un saldo negativo representa dinero faltante en la proyección. Los pagos posteriores siguen programados.

Queda pendiente revisar la experiencia en dispositivos físicos.

## México en datos
Abre la pestaña México en datos o la ruta /#mexico. El tablero se sirve desde agregados locales. Consulta [metodología](docs/metodologia.md). Para recrear los agregados, descarga los dos ZIP enumerados en data/manifest_enif.csv y guárdalos en data/raw/enif/AÑO/ con su nombre original. Ejecuta desde la raíz con Python 3.11 o posterior.

    python -m data_pipeline.mexico
    python -m unittest discover -s tests
    python research/check_mexico.py
    npm run build

El tercer comando es una validación adicional y requiere pandas. El cálculo base solo usa la biblioteca estándar. El dashboard se puede compilar sin los ZIP usando apps/web/mexico.json. Los archivos originales no se distribuyen con el proyecto.

En México en datos el mapa permite explorar las seis regiones de la ENIF con el puntero, por toque o mediante los botones numerados. Las diferencias se calculan antes de redondear. Los límites se simplificaron a partir de [México, Code for America](https://github.com/codeforamerica/click_that_hood/blob/master/public/data/mexico.geojson). La licencia MIT se incluye en apps/web/map-license.json y en la vista del mapa.

La ruta /?piloto abre la [prueba de uso con datos ficticios](docs/piloto.md). No se almacenan respuestas.

## Laboratorio 01 · Atrasos declarados
Consulta el [protocolo](research/protocolo.md) y el [informe exploratorio](research/informe.html). Con los dos ZIP originales en las rutas indicadas arriba, desde la raíz con Python 3.12 y un entorno virtual activo, ejecuta

    python -m pip install -r research/requirements.txt
    python -m unittest research.test_lab
    python -m research.lab
    python -m research.report

El ajuste escribe únicamente agregados en research/resultados.json. El informe contiene interpretación editorial específica de esta corrida. Revísala si cambian los datos o el protocolo. El laboratorio está separado del simulador.

## Laboratorio 02 · Modelos, explicaciones y auditoría

Abre Laboratorio en la aplicación o visita /#laboratorio. La interfaz funciona con agregados locales. El simulador y los registros individuales de la ENIF quedan fuera del tablero de investigación.

Consulta el [protocolo exploratorio](research/protocolo02.md). Con las dependencias y microdatos del laboratorio 01, desde la raíz ejecuta

    python -m research.lab02
    python -m unittest research.test_lab research.test_lab02
    npm test
    npm run build

El primer comando regenera apps/web/lab02.json. Las tasas, las brechas de calibración y SHAP están en escala de probabilidad. La interfaz multiplica por 100 para mostrarlas como porcentajes o puntos porcentuales. El cambio de Brier conserva sus unidades originales. La explicación SHAP enumera las coaliciones en el espacio discreto de variables agrupadas y verifica aditividad. No se necesitan dependencias adicionales.

## Laboratorio 03 · Cambios de población, recalibración y ficha

En /#laboratorio selecciona Cambios entre años, Recalibración o Ficha del modelo. La ficha se descarga en texto plano. La descarga de agregados contiene las claves experimento02 y experimento03. La referencia es fija y no admite recalibración.

Consulta el [protocolo del experimento 03](research/protocolo03.md). Con los archivos de las dos encuestas y el entorno del experimento 01, ejecuta desde la raíz

    python -m research.lab03
    python -m unittest research.test_lab research.test_lab02 research.test_lab03
    npm test
    npm run build

El análisis guarda solo agregados en apps/web/lab03.json. Las diferencias de proporciones y las distancias se multiplican por 100 para mostrarlas en puntos porcentuales. Los errores de Brier se conservan en sus unidades originales. La versión del modelo en la ficha es la del producto. Se debe revisar la interpretación si se vuelve a entrenar con otras encuestas.

## Lectura sencilla y detallada

Cada carga inicia en Sencillo. El selector del encabezado permite cambiar con clic, toque o Tab y flechas. La elección se conserva al navegar entre herramientas dentro de la página y no se guarda al recargar. El texto grande y el alto contraste son independientes. Los informes PDF y TXT se adaptan al modo activo. Para consultar métricas completas y descargar el JSON de investigación, usa Detallado.

## Escenarios de un mes

Abre Escenarios o la página independiente release/Escenarios.html. Edita los importes en el simulador y compara 10,000 calendarios con retrasos de nómina, cambios de ingresos y gastos, un imprevisto adicional y una reserva. Los datos históricos del INEGI y Banxico llevan fecha y fuente. Consulta [el método y los límites](docs/escenarios.md).

## Hogares de México
En Escenarios, abre **Comparar hogares** para explorar la [ENIGH 2024 y su metodología](docs/hogares.md) y probar un nivel de gasto en tu calendario.

En **Perfiles de gasto** puedes comparar hogares por composición y probar tus nueve gastos mensuales. Consulta la [metodología del agrupamiento y los intervalos](docs/perfiles.md).

En **Escenarios → Comparar 2022 y 2024** explora los cambios a precios comunes y consulta la [ficha del modelo](docs/model-card.md).

En **Laboratorio → Gasto de hogares** puedes comparar tres modelos supervisados, sus explicaciones y los errores por grupo. Consulta el [experimento 04](research/protocolo04.md).

En **Laboratorio → Comparar modelos** revisa la [validación agrupada, calibración y auditoría de errores](research/protocolo05.md) con ENIGH 2022 y 2024.

En **Laboratorio → Experimentos** puedes explorar las 12 versiones, las diferencias entre encuestas y el [proceso reproducible con MLflow y DVC](research/protocolo06.md).

## Entrega 1.0.0

[Presentación ES / EN](docs/presentacion/CreditLab.pdf) · [API y contenedor](docs/lanzamiento.md) · [Revisión de accesibilidad](docs/auditoria.md)

Ejecuta `docker compose up --build` para servir la aplicación y la API juntas en http://127.0.0.1:8000. Abre /docs para las consultas o /openapi.json para el esquema.
