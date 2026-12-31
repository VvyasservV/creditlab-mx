# Revisión de accesibilidad y experiencia · CreditLab MX 1.0.0

**Alcance.** Revisión local de recorridos de la web en español con WCAG 2.2 AA como referencia. No es una declaración de conformidad. Se examinaron los HTML autónomos en Chromium con Playwright y axe-core, además de capturas. No se usaron cuentas, presupuestos reales ni telemetría.

## Hallazgos y cambios

| Situación inicial | Cambio y evidencia local | Referencia |
|---|---|---|
| Al abrir la aplicación aparecían importes ficticios sin elegir una tarea | Inicio presenta un ejemplo identificado y cinco decisiones. El simulador conserva el ejemplo al entrar. | 2.4.6 |
| Los cambios de vista podían dejar el foco lejos del destino | Inicio y la navegación general llevan el foco al destino. Se probaron el enlace de salto, Tab, Enter, los cuatro recorridos secundarios y el regreso sin perder el ingreso capturado. | 2.4.1, 2.4.3 |
| El texto ampliado podía competir con importes y opciones | La portada se reorganiza en una columna. Se verificó el ancho del documento con texto grande, contraste y espaciado personalizado. | 1.4.10, 1.4.12 |
| Los resultados negativos podían depender del color | El ejemplo distingue “Faltan” de “Quedan”. Se revisó la portada con colores forzados y el estado de lectura seleccionado. | 1.4.1, 1.4.3 |
| Cambiar la lectura podía alterar la tarea | Los controles de lectura usan radios nativos. Los recorridos comprueban valores, selecciones y cambios de modo. | 3.2.2, 4.1.2 |

## Evidencia reproducible

Ejecuta npm run verify con Chromium disponible. tests/home.mjs cubre la portada a 320, 390, 768 y 1280 px. tests/browser.mjs comprueba el flujo del piloto y las cuatro herramientas a 320, 390 y 1280 px. Se revisan desbordamiento horizontal del documento, hallazgos automáticos de axe, teclado, cambios de lectura y descargas. Las capturas quedan en release. No se detectaron infracciones automáticas en los estados comprobados. La ausencia de hallazgos automáticos no garantiza que las etiquetas se entiendan ni que todos los elementos sean alcanzables.

## Pendiente antes de afirmar conformidad

- Recorrer presupuesto, mapa y laboratorio con NVDA y VoiceOver. Comprobar anuncios, orden y repetición de resultados, especialmente al editar importes.
- Probar zoom real de 200 y 400 %, foco no oculto y orientación en dispositivos físicos, incluyendo Safari y Firefox. Un ancho simulado no cubre esas pruebas.
- Validar con personas mayores y usuarias de tecnologías de apoyo si distinguen el primer faltante del saldo final. Registrar resultados sin datos personales.
- Auditar por separado los informes PDF y Swagger UI. Mantener las alternativas de texto y el esquema OpenAPI descargable. No se verificó PDF/UA.

Referencia · [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
