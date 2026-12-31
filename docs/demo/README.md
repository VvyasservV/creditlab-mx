# Demostración de dos minutos / Two-minute walkthrough

Abre la aplicación con los datos de ejemplo. En el proyecto compilado usa `release/CreditLab_MX.html`. Las capturas se generaron con `node scripts/preview.mjs` después de compilar. No contienen información de usuarios.

Open the built HTML with sample data. All images below use the same fictional household.

## 1 · ¿Cuándo falta dinero? / When is cash short?

En **Inicio → Revisar mi presupuesto** faltan $2,500 el día 5. El depósito llega diez días después. El calendario descubre el intervalo que oculta un total mensual.

The first payment comes ten days before payday. A monthly total alone misses this shortfall.

![Saldo negativo el día 5 / Negative balance on day five](calendario.png)

## 2 · Cambiar la oferta / Switch offers

En **Comparar dos créditos** elige **Usar mensualidad B**. El pago mensual es menor que el de A, pero B cuesta $70,800 en total frente a $58,800. Con B faltan $2,950 el día 5 y al cierre quedan $1,050.

B has the lower payment but costs MXN 12,000 more overall. The month ends positive after an earlier shortfall.

![Resultado al usar B / Offer B result](oferta.png)

## 3 · Escenarios / Scenarios

Abre **Escenarios** y compara el mismo conjunto de 10,000 trayectorias con y sin una reserva inicial. Cambia los supuestos y observa si mejora el peor saldo.

Compare the same simulated paths with and without a cash buffer. These are scenarios, not personal probabilities.

![Simulaciones del presupuesto / Budget simulations](escenarios.png)

## 4 · México en datos / Survey estimates

Explora las diferencias regionales en **México en datos**. Activa la lectura detallada para revisar el grupo encuestado y los límites de la estimación.

Explore regional estimates and use detailed reading to inspect the underlying sample.

![Indicadores de la ENIF / ENIF indicators](mexico.png)

## 5 · Laboratorio / Model comparison

En **Laboratorio → Experimentos** compara LightGBM con Random Forest ampliado. La diferencia observada de error es pequeña. Explica por qué conviene mostrar la incertidumbre antes de elegir un modelo.

Compare LightGBM with the expanded Random Forest. A small observed gap does not establish a clear winner.

![Comparador de experimentos / Experiment comparison](modelos.png)
