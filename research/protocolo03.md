# Experimento 03 · Cambios de población y calibración

Plan exploratorio fijado antes de ajustar los calibradores. Reutilizamos los datos, las variables y los modelos del [experimento 02](protocolo02.md). Conocemos el desempeño agregado de 2024. Esta edición queda separada del ajuste, aunque ya no es una prueba inédita.

## Cambios entre ediciones

Entre titulares con respuesta válida, comparar distribuciones marginales ponderadas de los siete conceptos. La distancia de variación total es la mitad de la suma de diferencias absolutas entre proporciones de categorías. Va de cero a uno. Se muestra en puntos porcentuales. No mide por sí sola cambios en la relación entre características y atraso. Mostrar también diferencias por categoría y prevalencia con intervalos de diseño del 95 % para muestras independientes. Son comparaciones individuales sin corrección múltiple.

Aplicar la misma función ajustada en todo 2021 a las dos distribuciones de características. La diferencia de sus promedios aproxima la sensibilidad del modelo al cambio de perfiles. La estimación sobre el entrenamiento sirve para describir la mezcla, no como rendimiento fuera de muestra. Descomponer el cambio en error medio como cambio en estimación menos cambio observado, sin interpretación causal.

## Ajuste y evaluación

Producir una probabilidad por persona en 2021 con cinco particiones disjuntas por estrato y UPM. Cada predicción procede de un modelo entrenado en los otros cuatro pliegues. Ajustar, con pesos de encuesta, regresión logística sin penalización sobre el logit recortado a [0.000001, 0.999999] antes de transformar, e isotónica con límites constantes fuera del rango. La prevalencia constante no se recalibra. Reentrenar modelos originales con todo 2021 y aplicar los dos ajustes fijos a sus probabilidades de 2024. No elegir automáticamente un ganador.

Contraste principal exploratorio de Random Forest con ajuste logístico frente al mismo bosque original. Brier ponderado y diferencia pareada con intervalo del 95 % por UPM y estrato en 2024. Condicional a modelos y calibradores fijos. Comparaciones restantes secundarias. Informar también error medio firmado y error absoluto de calibración ponderado en 10 franjas fijas de 0.1 (ECE), incluyendo todos los casos. La última franja incluye 1. ECE depende de las franjas y del tamaño muestral. No utilizar para otorgar crédito. Una encuesta futura reservada permitiría una comprobación nueva.
