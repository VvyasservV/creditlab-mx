# Escenarios · metodología y límites

Este ejercicio educativo compara 10,000 calendarios de un mes. No se ajustó a historiales bancarios. No calcula probabilidades personales de morosidad, pérdidas anuales ni condiciones de crédito. Los supuestos de partida son ejemplos editables, independientes de la ENIF.

## Orden del cálculo

1. Se parte de los importes en centavos del simulador. Se aplica primero el recorte de ingreso ya elegido. Si se activa el ajuste de precios, los gastos sin deudas aumentan una vez por la variación mensual indicada. Cada paso se redondea al centavo más cercano.
2. Se sortean una reducción del ingreso restante y un aumento de gastos entre cero y los máximos elegidos, con distribuciones uniformes independientes. Los máximos iniciales son 10 % y 5 %. Esta prueba solo considera cambios desfavorables.
3. Cada quincena se puede retrasar de forma independiente. El ejemplo usa 20 % por depósito y, si ocurre, uno a tres días con igual probabilidad. Primero se ajustan fechas inexistentes al cierre del mes y después se suma el retraso. Un depósito posterior al cierre no se incluye en ese mes.
4. Se sortea un gasto adicional de importe fijo en un día uniforme del mes. El ejemplo usa $2,000 y 15 % de posibilidad. Representa una eventualidad, como una reparación o un gasto médico. Es adicional al imprevisto del día 20, que se mantiene en todos los escenarios.
5. Se procesan los cargos y depósitos según el orden seleccionado. Se sigue el calendario teórico aunque falte dinero. No se calculan intereses por mora ni pagos aplazados.
6. Para cada trayectoria se guarda el máximo entre cero y el negativo del saldo mínimo. Una reserva inicial cubre el faltante si iguala o supera ese valor. Un saldo de cero es suficiente. La comparación desplaza los mismos saldos sin volver a sortear. Los percentiles usan el rango superior entero de la muestra ordenada, incluidos los ceros. No constituyen garantías ni recomendaciones.
7. El generador Mulberry32 usa la semilla 20261230 y ocho sorteos por escenario. Se reproduce el mismo conjunto al recargar. Las frecuencias describen una simulación finita y las variables pueden estar relacionadas en la vida real.

## Indicadores guardados

- [INEGI, INPC de noviembre de 2026](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_12.pdf). El índice general subió 0.78 % mensual y 3.88 % anual. El ejercicio opcional toma solo la variación de un mes. Sumarla al aumento aleatorio supone una presión adicional. No activarla si el presupuesto ya incorpora ese cambio.
- [Banco de México, 17 de diciembre de 2026](https://www.banxico.org.mx/publicaciones-y-prensa/anuncios-de-las-decisiones-de-politica-monetaria/%7B14AC4FB4-390E-3B0C-BA3D-C035E78959FF%7D.pdf). Objetivo de la tasa interbancaria a un día de 6.25 % anual. Solo contexto. No se aplica al préstamo ni a las deudas.

## Cómo actualizar los indicadores

Antes de compilar, configura INEGI_TOKEN, BANXICO_TOKEN e INPC_ID en el entorno privado de compilación. INPC_ID debe identificar el nivel mensual nacional del índice general con base en la segunda quincena de julio de 2018. Selecciona INEGI_BANK según el catálogo (BISE predeterminado o BIE). Consulta la [API del INEGI](https://www.inegi.org.mx/servicios/api-indicadores/) y el [SIE de Banxico](https://www.banxico.org.mx/SieAPIRest/service/v1/). No uses prefijos VITE_ ni guardes credenciales en el repositorio.

Cada compilación con credenciales intenta actualizar las dos fichas en conjunto. npm run indicadores fuerza la consulta y falla si no hay configuración o datos válidos. El proceso comprueba la serie SF61745, la referencia de 148.176 de noviembre de 2026, fechas y límites. Calcula el cambio del índice frente a uno y doce meses atrás. Si algo falla se conserva la última copia. Hay que recompilar para que cambie el HTML. Las series actualizadas no modifican la ventana de calibración. El navegador no envía el presupuesto a terceros.

## Proyección y sensibilidad

La primera sección y sus exportaciones cubren un mes. En la proyección de 3, 6 o 12 meses hay 10,000 trayectorias. El saldo final pasa íntegro al siguiente mes, incluso si es negativo. Los dos depósitos pueden cruzar febrero. Los pagos se mantienen durante todo el horizonte sin simular amortización, penalizaciones ni refinanciamiento. El imprevisto inicial no se repite. No hay depósitos pendientes anteriores al inicio.

Cada mes j, empezando en cero, usa semilla 20261230 + j y para precios 20261330 + j. Se remuestrean con igual probabilidad las doce variaciones mensuales del INPC y se multiplican los factores acumulados por el gasto inicial. El aumento aleatorio adicional no se acumula. La alternativa conserva el ajuste inicial. No se infiere estacionalidad ni dependencia entre variables. Un año de datos es una muestra limitada.

Se repite cada trayectoria cinco veces más, retirando un factor y manteniendo los sorteos restantes. La diferencia de medias del déficit máximo mide sensibilidad en pesos. No identifica causas y los efectos no son aditivos.

## Reproducción

Ejecuta npm ci y npm run verify con Chromium de Playwright instalado. Para revisar la simulación aislada usa node tests/monte.test.mjs. Se compara un caso de emergencia independiente de 20 % mensual contra 1 − 0.8 elevado al número de meses, con tolerancia de cuatro errores estándar binomiales. Se comprueban el saldo determinista, la coincidencia inicial y la estabilidad de los primeros meses al extender el plazo. Esto verifica el cálculo, no la capacidad de predecir impagos reales.

## INPC mensual utilizado

- [2025-12](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_01.pdf) · 0.28 %
- [2026-01](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_02.pdf) · 0.38 %
- [2026-02](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_03.pdf) · 0.50 %
- [2026-03](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_04.pdf) · 0.86 %
- [2026-04](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_05.pdf) · 0.20 %
- [2026-05](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_06.pdf) · -0.21 %
- [2026-06](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_07.pdf) · -0.27 %
- [2026-07](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_08.pdf) · 0.03 %
- [2026-08](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_09.pdf) · 0.20 %
- [2026-09](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_10.pdf) · 0.42 %
- [2026-10](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_11.pdf) · 0.65 %
- [2026-11](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_2q2026_12.pdf) · 0.78 %
