# CreditLab MX
## Plan de producto, datos y colaboración

**Inicio propuesto · jueves 31 de diciembre de 2026**  
**Responsable · Yasser Vladimir Cruz Miranda**  
**Equipo de trabajo · Yasser, Codex y Claude**  
**Versión 1 del plan · 30 de diciembre de 2026 · Duración estimada de ocho semanas**

> ¿Cuánto me quedaría en la quincena que vence el pago si mis ingresos bajaran un mes?

Esa será la primera pregunta que responderá **¿Me alcanza?**, nombre provisional de la aplicación de CreditLab MX. Una persona podrá comparar dos ofertas desde el celular y ver cuándo podría faltarle dinero. En una sección independiente podrá explorar estadísticas de México y consultar cómo calculamos cada cifra.

**Meta de mañana:** terminar con un simulador mínimo que funcione en el navegador y una primera estimación verificable sobre atrasos en tarjetas bancarias. Si falla la descarga oficial, terminar el cálculo con datos ficticios etiquetados y dejar pendiente la estimación nacional.

---

## 1. La primera sesión

Reservar unas tres horas. Si hay menos tiempo, completar primero las tareas A01 a A04. No hace falta contratar servidores ni conseguir credenciales bancarias.

| Tiempo | Yasser | Codex | Claude |
|---|---|---|---|
| 0–15 min | Elegir carpeta, confirmar alcance y abrir ambas sesiones con este archivo | Revisar el entorno y preparar Git local, estructura y exclusiones | Leer el plan e identificar ambigüedades de cálculo |
| 15–35 min | Escribir en sus palabras la pregunta de investigación, población y denominador | Crear el ejemplo ficticio y fijar el formato de entradas y salidas | Calcular manualmente los ejemplos sin ver la implementación |
| 35–90 min | Consultar ENIF 2024, registrar la descarga y revisar los códigos del cuestionario | Implementar la pantalla de presupuesto y la función de escenarios | Revisar los dos diccionarios de ENIF y elaborar una tabla independiente de equivalencias |
| 90–135 min | Calcular el primer indicador en un cuaderno propio y explicar las exclusiones | Construir el lector de TMODULO y el cálculo ponderado reproducible | Probar casos límite y documentar discrepancias con evidencia |
| 135–165 min | Probar el simulador en móvil con el ejemplo y verificar los totales | Integrar cambios aceptados, ejecutar pruebas y documentar cómo repetirlas | Revisar privacidad, denominador y redondeos |
| 165–180 min | Decidir qué se acepta y anotar lo que aprendió | Dejar un resumen del estado y siguiente tarea | Entregar hallazgos pendientes por gravedad |

### Lista de arranque

- [ ] **A01 · Yasser.** Confirmar el nombre provisional, la carpeta y la primera pregunta. Usar ejemplos inventados en todas las conversaciones.
- [ ] **A02 · Codex.** Preparar un repositorio local, README, archivo de exclusiones, versiones de herramientas y comandos de instalación. Mantenerlo local hasta que Yasser decida publicarlo.
- [ ] **A03 · Claude.** Entregar un documento de pruebas con los resultados esperados de las secciones 3 y 5 y los supuestos que falten.
- [ ] **A04 · Codex.** Mostrar saldo actual, saldo con deuda y saldo bajo un imprevisto. Permitir borrar todo y cargar el ejemplo.
- [ ] **A05 · Yasser y Codex.** Descargar ENIF 2024 una sola vez, guardar procedencia, revisar TMODULO y generar la primera tabla de control.
- [ ] **A06 · Yasser.** Contrastar los dos cálculos, resolver diferencias y grabar una demostración local de un minuto si todo cuadra.
- [ ] **A07 · Equipo.** Registrar el estado en `docs/estado.md`, incluyendo pruebas ejecutadas, bloqueos, responsable y primer paso de la siguiente sesión.

**Criterio de cierre.** Otra persona puede abrir el ejemplo desde cero, obtener $1,500 de saldo y explicar por qué el indicador ficticio es 40 %. Si ya se procesó ENIF, la cifra nacional queda como borrador interno hasta revisar el diseño de la encuesta.

## 2. Cómo nos dividimos el trabajo

| Área | Responsable principal | Revisión | Entrega |
|---|---|---|---|
| Problema, alcance y decisiones de producto | Yasser | Claude y Codex | Registro de decisiones y prioridades |
| Investigación y lectura de resultados | Yasser | Claude | Cuaderno comentado, hipótesis y limitaciones |
| Procesamiento de datos y automatización | Codex | Yasser y Claude | Scripts, pruebas y tablas reproducibles |
| Experiencia de usuario y contenido | Yasser | Claude | Boceto móvil, textos y entrevistas |
| Aplicación, simulador e integración | Codex | Claude | Aplicación probada y documentación técnica |
| Cálculos independientes, estadística y privacidad | Claude | Yasser | Casos de prueba, informe de revisión y recomendaciones |
| Modelos y evaluación | Yasser dirige, Codex implementa junto con él | Claude | Comparación reproducible y ficha de modelo |
| Publicación y contacto con usuarios | Yasser | Codex y Claude | Versión aprobada, comentarios y resultados |

### Coordinación entre sesiones

Yasser abre las dos sesiones y les comparte este plan. Cada asistente trabaja cuando se le solicita. Si no tienen acceso a la misma carpeta, Yasser pasa el resumen de entrega o el cambio correspondiente. No se presupone comunicación directa entre asistentes.

1. Al empezar, leer `docs/estado.md` y consultar el estado de Git. Anotar tarea, responsable y archivos que se van a tocar.
2. Codex trabaja en `apps/`, `data_pipeline/`, pruebas de implementación y configuración. Claude revisa inicialmente en modo lectura y escribe sus conclusiones en `docs/revisiones/`. Yasser conserva `research/` y las decisiones de producto.
3. Cuando haya cambios simultáneos, usar ramas y directorios de trabajo separados. Evitar que dos sesiones cambien la misma copia de trabajo. Si solo hay una carpeta disponible, alternar ediciones.
4. Cada revisión incluye escenario, resultado esperado, resultado observado, evidencia, gravedad y propuesta de corrección. Codex integra y repite las pruebas. Yasser aprueba cambios metodológicos y publicaciones.
5. Mantener commits en español y primera persona según las preferencias de Yasser. Respetar su flujo con humanizer. Documentar en la metodología cómo se usaron asistentes y qué verificó personalmente el autor.

**Formato de relevo entre sesiones**

```text
Tarea y responsable
Rama, commit y archivos cambiados
Supuestos y decisiones
Comando de prueba y resultado observado
Diferencias, riesgos y dudas abiertas
Siguiente acción y responsable
```

## 3. Producto público · ¿Me alcanza?

**Usuario inicial.** Una persona que cobra por quincena, tiene gastos fijos y está comparando dos préstamos de pagos fijos en pesos mexicanos. Debe poder usar la herramienta sin registrarse y entender el resultado en menos de tres minutos.

### Primera entrega utilizable

1. Capturar ingresos netos, gastos esenciales, deudas actuales, ahorro disponible y fechas de cobro. Separar el ahorro acumulado del ingreso recurrente.
2. Añadir hasta dos ofertas. Registrar dinero recibido, pago periódico, número de pagos, fechas, comisiones y seguros indicando si están incluidos. Mostrar qué datos faltan.
3. Dibujar un calendario de cobros y vencimientos. Resaltar el primer saldo negativo y el faltante máximo. Distinguir dos quincenas mensuales de pagos cada 14 días.
4. Comparar el escenario base con una caída de ingreso de 10 % o 20 %, un gasto inesperado o una fecha de cobro distinta. Hacer que cada supuesto sea editable.
5. Explicar los resultados en pesos y fechas. Permitir restablecer el ejemplo o borrar los datos. El usuario elige qué oferta explorar.
6. En una entrega posterior, permitir guardar un PDF generado localmente con supuestos, fecha de cálculo y calendario.

### Pruebas de aceptación con cantidades ficticias en MXN

| Caso | Datos de entrada | Resultado esperado |
|---|---|---|
| P01 · Presupuesto | Ingreso $15,000, gastos $10,000, deuda actual $1,000 | Quedan $4,000 antes del crédito |
| P02 · Nueva deuda | P01 y mensualidad adicional de $2,500 | Quedan $1,500 y los pagos de deuda suman $3,500 |
| P03 · Menor ingreso | P02 con reducción de 10 % y luego de 20 % sobre el ingreso original | Saldo de $0 y después −$1,500 |
| P04 · Emergencia | P02 con gasto único de $5,000 | Flujo de −$3,500 y luego +$1,500. Si se arrastra el déficit, el saldo acumulado termina en −$2,000 |
| P05 · Desfase de fechas | P02 con saldo inicial $0, pago nuevo el día 5, cobros de $7,500 los días 15 y 30, gastos de $5,000 los días 16 y 31 y deuda previa el día 31 de enero | Faltan $2,500 el día 5 aunque el mes cierre con $1,500 de saldo proyectado |
| P06 · Oferta | $50,000 recibidos y 12 pagos de $4,900 sin otros cargos | Total $58,800. Diferencia de $8,800 sobre lo recibido |
| P07 · Ingreso cero | Ingreso $0 y pagos positivos | Mostrar faltante en pesos y razón de deuda sin calcular. Nunca mostrar infinito |
| P08 · Cargos | P06 con comisión de $600 | Incluida en los pagos, $58,800. Como cargo aparte, $59,400 |

Trabajar en centavos enteros con fechas de calendario de México. Documentar el orden de movimientos del mismo día y advertir si afecta el saldo. No convertir el CAT en tasa mensual ni llamar CAT a la diferencia entre pagos y dinero recibido. Si falta el calendario o los cargos de una oferta, marcar la comparación como incompleta. Dejar fuera inicialmente tarjetas revolventes, créditos variables y recálculo de intereses por prepago.

**Privacidad desde el primer día.** Calcular dentro del navegador y conservar entradas en memoria durante la sesión. Evitar datos personales en URL, registros, almacenamiento persistente, analítica y reportes de errores. No pedir documentos, cuentas ni credenciales. Revisar la pestaña de red con cantidades ficticias reconocibles y comprobar que editar, comparar y borrar genera cero envíos de esos valores. El simulador debe funcionar aunque el servicio de estadísticas esté caído.

## 4. Fuentes oficiales y plan de adquisición

### Imprescindibles

| Fuente | Qué obtener | Aplicación y límites |
|---|---|---|
| [ENIF 2024 · INEGI y CNBV](https://www.inegi.org.mx/programas/enif/2024/) | En Microdatos, buscar el paquete CSV y la tabla TMODULO. Guardar también [diccionario](https://www.inegi.org.mx/rnm/index.php/catalog/1081/data-dictionary/F42), [cuestionario](https://inegi.org.mx/contenidos/programas/enif/2024/doc/enif_2024_cuestionario.pdf) y [diseño muestral](https://inegi.org.mx/contenidos/programas/enif/2024/doc/889463921127.pdf) | Primera estimación de atrasos declarados. Usar dominios geográficos respaldados por el diseño, incluidos región y tamaño de localidad. Evitar un mapa estatal de ENIF |
| [ENIF 2021 · INEGI y CNBV](https://www.inegi.org.mx/programas/enif/2021/) | TMODULO y [diccionario de 2021](https://inegi.org.mx/rnm/index.php/catalog/759/data-dictionary/F8) | Comparar definiciones, universos y periodos antes de contrastar ediciones |
| [ENIGH 2024 · INEGI](https://www.inegi.org.mx/programas/enigh/nc/2024/) | Concentrado de hogares y [guía oficial de cálculo](https://www.inegi.org.mx/contenidos/programas/enigh/nc/2024/microdatos/889463924845.pdf) | Referencias de gasto e ingreso por entidad cuando el diseño lo permita. Verificar periodicidad y unidades. Mantener los hogares de ENIGH separados de las personas de ENIF |

### Ampliaciones posteriores

| Fuente | Uso previsto | Condición previa |
|---|---|---|
| [ENIF 2018](https://www.inegi.org.mx/programas/enif/2018/) | Ampliar la comparación histórica | Publicar equivalencias y diferencias antes de combinar ediciones |
| [Banco de México · SIE](https://www.banxico.org.mx/SieDivulgacion/inicio) y [documentación de API](https://www.banxico.org.mx/SieAPIRest/swagger/index.html) | Mostrar contexto de tasas con fecha de corte | Registrar código de serie, frecuencia, unidades, revisiones y requisitos de acceso |
| [CNBV · Cartera](https://portafolioinfo.cnbv.gob.mx/Temas/Cartera/Paginas/default.aspx) | Comparar tendencias agregadas por producto | Verificar definición de morosidad y cambios contables. Una tasa sobre saldos de cartera mide algo distinto de personas que reportan atraso |
| [Banxico · Créditos personales](https://comparador.banxico.org.mx/ComparadorCrediticio/credito-en-efectivo.jsp) y [nómina](https://comparador.banxico.org.mx/ComparadorCrediticio/credito-de-nomina.jsp) | Enlaces de consulta para el usuario | Usar captura manual en la primera versión. La [API del comparador](https://comparador.banxico.org.mx/ComparadorCrediticio/apiHtml/politicas_uso.jsp) exige autorización y condiciones de uso |
| [EconLab · Banco de México](https://www.banxico.org.mx/EconLab/microdatos) | Posible investigación futura con un profesor del IIMAS | Acceso restringido mediante [colaboración académica](https://www.banxico.org.mx/EconLab/inicio?lang=es_MX). Queda fuera de la ruta crítica |

### Protocolo de datos

- Guardar originales sin alterar en `data/raw/<fuente>/<año>/`, fuera de Git. Si el portal requiere descarga manual, dejar los pasos exactos.
- Crear `data/manifest.csv` con institución, edición, periodo, URL de origen, URL efectiva, fecha de descarga, archivo, tamaño, SHA-256, versión del diccionario y condiciones de uso. Mantener fuera del manifiesto credenciales o enlaces temporales privados.
- Validar codificación, separador, tipos, llaves, duplicados, categorías, saltos del cuestionario y factores positivos. Generar un informe con filas iniciales, exclusiones por motivo y filas finales.
- Publicar scripts, datos ficticios y agregados revisados. Verificar las condiciones de redistribución de cada fuente antes de publicar cualquier archivo original. Mantener visibles la fuente, el año y el universo de cada gráfica.
- Si una nueva edición cambia el esquema, detener la actualización de ese indicador y conservar la última versión validada con su fecha. Evitar reemplazar categorías desconocidas por ceros.

## 5. Primer análisis reproducible

**Pregunta.** Entre quienes declaran tener tarjeta de crédito bancaria y tienen respuesta válida, ¿qué proporción declaró al menos un atraso durante el periodo preguntado?

| Concepto en TMODULO | ENIF 2021 | ENIF 2024 |
|---|---|---|
| Tiene tarjeta bancaria | P6_2_2 | P6_2_2 |
| Indicador de atraso | [P6_4_2 de 2021](https://www.inegi.org.mx/rnm/index.php/catalog/759/variable/F8/V948?name=P6_4_2) | [P6_3_2 de 2024](https://www.inegi.org.mx/rnm/index.php/catalog/1081/variable/F42/V8712?name=P6_3_2) |
| Factor de expansión personal | FAC_ELE | FAC_PER |
| Estrato y unidad primaria | EST_DIS y UPM_DIS | EST_DIS y UPM_DIS |
| Dominios candidatos | REGION y TLOC | REGION y TLOC |

Estos nombres aparecen en los diccionarios oficiales. Antes de programar las recodificaciones, contrastar códigos y filtros con los archivos descargados de cada edición. En 2024 se pregunta desde junio de 2023 hasta la entrevista. Documentar por separado la ventana correspondiente a 2021.

**Estimación.** Sumar los factores de quienes cumplen el filtro y respondieron que sí al atraso. Dividir entre la suma de factores de todas las personas elegibles con respuesta válida. Multiplicar por 100. Informar también el número de observaciones sin ponderar, el total ponderado y las exclusiones por falta de respuesta.

| Persona ficticia | Tiene tarjeta | Atraso | Peso | Tratamiento |
|---|---|---|---:|---|
| A | Sí | Sí | 2 | Numerador y denominador |
| B | Sí | No | 3 | Solo denominador |
| C | No | No aplica | 4 | Fuera del universo |
| D | Sí | Sin respuesta | 1 | Excluir del cálculo y reportar por separado |

**Control independiente.** El resultado ponderado es 2 / 5 = 40 %. Sin ponderar sería 1 / 2 = 50 %. Estas cifras son exclusivamente de prueba. Si el denominador es cero, mostrar «Sin estimación».

Para los intervalos de confianza del 95 %, definir el diseño completo con pesos, estratos y unidades primarias antes de estimar el dominio de interés. Verificar con una segunda implementación, por ejemplo el paquete survey de R. Documentar el tratamiento de estratos con una sola unidad y seguir los criterios de precisión del INEGI. Ocultar estimaciones de baja precisión cuando corresponda. Si existe un tabulado oficial comparable, reproducirlo y explicar cualquier diferencia antes de publicar.

**Entrega de datos.** Un archivo agregado por edición con indicador, universo, periodo, dominio geográfico, tamaño muestral, estimación, intervalo, bandera de calidad, versión del código y fuente. En la web, ofrecer tabla accesible y descarga de los agregados.

## 6. Laboratorio de ciencia de datos

**Hipótesis de trabajo.** Las asociaciones entre condiciones financieras y atrasos declarados podrían variar entre ediciones. La encuesta recoge respuestas retrospectivas de personas diferentes. No ofrece seguimiento individual de un crédito desde el otorgamiento hasta el incumplimiento.

1. Yasser documenta la hipótesis, variables candidatas, población y criterios de evaluación antes de entrenar. La primera estimación pública de 2024 será exploratoria y quedará registrada.
2. Excluir identificadores, número de atrasos, variables derivadas del resultado y respuestas que revelen directamente el atraso. Revisar si las variables disponibles al entrevistar se miden después del evento. Registrar las limitaciones de causalidad y temporalidad.
3. Entrenar en 2021 una referencia de prevalencia constante y una regresión logística. Comparar después con un modelo de árboles si la muestra y las categorías lo justifican. Agrupar las particiones por unidad de muestreo y ajustar las transformaciones dentro de cada partición.
4. Congelar variables, hiperparámetros y métricas antes de evaluar en 2024. Comparar solo categorías y universos armonizados. Si la definición cambia demasiado, analizar cada edición por separado y retirar la afirmación de transferencia temporal.
5. Usar Brier y curvas de calibración como evaluación principal. Añadir PR-AUC, prevalencia de referencia, ROC-AUC e incertidumbre. Indicar qué cálculos usan ponderadores y revisar desempeño por subgrupo cuando exista soporte estadístico.
6. Publicar un informe incluso si el modelo sencillo gana o la transferencia falla. Explicar asociaciones y sesgos. Reservar los atributos sensibles para revisar desigualdades y calidad de resultados agregados.

**Límite de producto.** El laboratorio publica resultados poblacionales. Los datos del simulador permanecen en el dispositivo. No se ofrecerá un puntaje personal, una predicción de impago futuro, recomendaciones de aprobación ni una equivalencia con Buró de Crédito.

## 7. Arquitectura propuesta

```text
INEGI → archivos originales locales → Python y pandas → validación de diseño
                                                        ↓
                                            agregados JSON y CSV
                                                        ↓
                                        México en datos · web pública

Ingresos y ofertas → cálculo en TypeScript dentro del navegador → calendario
                                                               → escenarios
                                                               → PDF local
```

**Primera versión.** React, TypeScript y Vite para la web. Python, pandas, pytest y un cuaderno para investigación. Vitest para cálculos y Playwright para los flujos principales. Datos agregados estáticos y despliegue de bajo costo. Evitar servicios de pago durante el prototipo.

**Cuando exista una necesidad medida.** Añadir PostgreSQL y FastAPI si las tablas estáticas crecen o se ofrece un servicio de consulta. Considerar MLflow para experimentos repetidos y Power BI para un informe adicional. Incorporar Monte Carlo únicamente al justificar distribuciones, dependencias y sensibilidad de los supuestos. Mantener escenarios deterministas como referencia.

```text
creditlab-mx/
  README.md
  apps/web/              interfaz, calendario y motor local
  data_pipeline/         lectura, armonización y estimación
  data/manifest.csv      procedencia de insumos
  data/raw/              originales locales excluidos de Git
  research/              cuadernos de Yasser y protocolo
  public_data/           resultados agregados aprobados
  tests/fixtures/        ejemplos inventados y resultados esperados
  docs/                  decisiones, fuentes, estado y revisiones
  .github/workflows/     pruebas y compilación cuando se habilite GitHub
```

**Comandos objetivo para implementar durante el arranque.** Todavía no existen. El README deberá explicar la instalación en Fedora y las versiones compatibles.

| Comando previsto | Resultado esperado |
|---|---|
| `make setup` | Instalar dependencias con versiones fijadas |
| `make demo` | Abrir el ejemplo local sin credenciales ni descargas oficiales |
| `make test` | Verificar pruebas financieras y estadísticas con datos ficticios |
| `make enif YEAR=2024` | Procesar archivos locales y explicar claramente cualquier insumo faltante |
| `make build` | Generar la web lista para revisar |

## 8. Calendario tentativo

| Semana | Fechas | Yasser | Codex | Claude | Criterio de cierre |
|---|---|---|---|---|---|
| 1 | 31 dic – 6 ene | Definir el caso y reproducir el cálculo | Simulador mínimo y lector ENIF | Casos independientes y variables | Ejemplo funcional y denominador documentado |
| 2 | 7–13 ene | Revisar contenido con dos personas | Calendario y comparación de ofertas | Auditar centavos, fechas y privacidad | P01–P08 aprobadas y prueba móvil |
| 3 | 14–20 ene | Interpretar cifras y redactar límites | Gráficas, tablas y descargas | Contrastar estimaciones e intervalos | Una estadística real verificable y una demo local completa |
| 4 | 21–27 ene | Autorizar piloto e invitar voluntarios | Accesibilidad, pruebas y versión piloto | Evaluar claridad de la interfaz | Piloto con ejemplos ficticios y lista de mejoras |
| 5 | 28 ene – 3 feb | Fijar protocolo y variables | Armonizar 2021 y 2024, entrenar referencia | Revisar fugas y diferencias de encuesta | Protocolo y modelo base reproducibles |
| 6 | 4–10 feb | Interpretar desempeño | Comparar modelos y evaluar transferencia | Revisar calibración, incertidumbre y sesgos | Ficha de modelo y conclusiones con límites |
| 7 | 11–17 feb | Priorizar mejoras del piloto | Corregir fallos, añadir exportación local y automatizar pruebas | Revisar regresiones y documentación | Flujo completo repetible en móvil y escritorio |
| 8 | 18–24 feb | Aprobar publicación y grabar demo | Preparar versión estable y guía de reproducción | Auditoría final de cifras y comunicación | Entrega pública si Yasser la autoriza y se cumplen los controles |

Las fechas posteriores al 31 de diciembre corresponden a 2027. Si hay menos tiempo, conservar el simulador, un indicador nacional y la validación de privacidad. Aplazar mapas, PWA, modelos adicionales y servicios externos.

## 9. Qué mediremos antes de publicar

| Objetivo | Prueba | Meta propuesta |
|---|---|---|
| Utilidad | Cinco voluntarios comparan dos ofertas ficticias e identifican el primer faltante sin ayuda | Al menos cuatro lo logran en menos de tres minutos |
| Comprensión | Pedir a cada participante que explique el resultado en sus palabras | Al menos cuatro distinguen saldo mensual y dinero disponible en la fecha de pago |
| Exactitud | Repetir P01–P08 y el ejemplo ponderado, incluyendo errores de entrada | Todos pasan antes de cada entrega |
| Privacidad | Inspeccionar red, URL, almacenamiento y consola durante el flujo | Ningún importe personal sale del navegador ni queda guardado por la app |
| Accesibilidad | Navegación con teclado, etiquetas, ampliación y lectura de resultados sin color | Flujo principal completo en móvil y escritorio |
| Reproducibilidad | Rehacer las tablas en un entorno limpio con el mismo manifiesto | Totales coincidentes con tolerancia documentada para decimales |

Solicitar consentimiento para el piloto y usar ejemplos inventados. Registrar tiempos y dificultades sin nombres ni datos financieros reales. Cinco pruebas sirven para descubrir problemas de uso, no para inferir el comportamiento de toda la población. Las metas anteriores son criterios futuros y quedan fuera del CV hasta contar con resultados medidos.

## 10. Mensajes para arrancar mañana

### Para Codex

> Lee CreditLab_MX_Plan.md y revisa el estado de la carpeta. Trabaja en A02, A04 y A05 en ese orden. Prepara una demo local de presupuesto en MXN y escenarios con los casos P01–P08. Separa el lector de TMODULO del simulador y prueba el cálculo ponderado con las cuatro filas ficticias. Coordina conmigo la descarga oficial para evitar duplicados. Conserva intactos research/ y docs/revisiones/. Deja instrucciones de ejecución y resultados en docs/estado.md. Mantén todo local.

### Para Claude

> Lee CreditLab_MX_Plan.md. Haz una revisión independiente de A03 antes de mirar el código. Calcula los casos P01–P08 y el ejemplo de ENIF. Contrasta los diccionarios 2021 y 2024, factores, filtros, periodos, sesgos y posibles fugas. Documenta hallazgos y casos adicionales en docs/revisiones/01-arranque.md, o entrégame el texto si no tienes acceso al repositorio. Deja la implementación a Codex durante esta sesión.

### Para Yasser

> Escribe la pregunta que quieres resolver para alguien que cobra por quincena. Define quién entra en el denominador de la primera estadística, calcula el ejemplo de cuatro filas y explica qué significa el 40 %. Después revisa ENIF 2024, registra la fuente y prueba la aplicación en tu celular. Cierra la sesión anotando una decisión de producto, una decisión estadística y una duda pendiente.

**La primera demostración termina cuando Yasser puede mostrar por qué alguien con $1,500 libres al mes todavía podría quedarse corto el día 5 y explicar de dónde sale el dato mexicano que aparece en la aplicación.**

## Revisión A03 · decisiones vigentes de la versión 0.5

A. Mostrar flujo mensual y saldo final con saldo inicial por separado. P04 arrastra un saldo teórico, sin modelar financiación del déficit.
B. P08 suma $600 solo cuando la comisión va aparte.
C. Pago primero por defecto. Permitir ambos órdenes y avisar si cambia el mínimo.
D. Dos depósitos al mes. La frecuencia cada 14 días queda pendiente y requerirá fechas reales.
E. Último día del mes con aviso para fechas inexistentes.
F. Medio centavo hacia arriba en el ingreso ajustado. El segundo depósito absorbe el centavo impar.
G. Cero equivale a quedarse sin margen. Solo un saldo negativo implica faltante.
