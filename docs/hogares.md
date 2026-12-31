# Hogares de México · ENIGH 2024

En Escenarios selecciona **Comparar hogares**. Elige la entidad y el ingreso de todo el hogar. Abre el desglose para ver los nueve rubros. Puedes cambiar el gasto utilizado en la proyección sin alterar tus datos. La comparación con México conserva el tramo de ingreso.

## Fuente y reproducción

[INEGI, ENIGH 2024, nueva serie](https://www.inegi.org.mx/programas/enigh/nc/2024/). Usamos el [concentrado de hogares](https://www.inegi.org.mx/contenidos/programas/enigh/nc/2024/microdatos/enigh2024_ns_concentradohogar_csv.zip) y el [reporte de resultados](https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/enigh/ENIGH2024_RR.pdf).

Desde la raíz, con Python 3.12 y Node 26, reproduce el agregado con estos comandos.

```bash
mkdir -p data/raw/enigh
curl -fLsS https://www.inegi.org.mx/contenidos/programas/enigh/nc/2024/microdatos/enigh2024_ns_concentradohogar_csv.zip -o data/raw/enigh/h.zip
python3 data_pipeline/hogares.py
node --test tests/households.test.mjs
```

El script comprueba SHA-256 antes de procesar. No se incluyen identificadores de hogares en la aplicación. El archivo original queda fuera del control de versiones.

## Cálculo

Cada una de las 91,414 filas representa un hogar encuestado. La suma de factor es 38,830,230. Los primeros dos dígitos de ubica_geo determinan la entidad. Las bandas de ing_cor trimestral son menos de 45,000, desde 45,000 hasta menos de 90,000 y desde 90,000 pesos. Son cortes del proyecto, no deciles oficiales ni clasificaciones de pobreza. El grupo más pequeño contiene 144 observaciones.

Cada celda contiene tamaño muestral, población expandida y estadísticas para las variables en el orden de FIELDS. Las columnas son promedio, P25, P50 y P75 mensuales y promedio trimestral, en centavos. Se usa el primer valor cuyo peso acumulado alcanza la fracción buscada. Las participaciones dividen el promedio del rubro entre el gasto monetario promedio del grupo. Los ceros cuentan. Por redondeo, las participaciones pueden no sumar exactamente 100 %.

Los controles nacionales trimestrales redondeados son $77,864 de ingreso corriente, $47,674 de gasto corriente monetario y $17,982 en alimentos, bebidas y tabaco.

## Interpretación

El promedio mensual equivale al trimestre entre tres. La encuesta no rastrea a estas familias durante doce meses. El ingreso incluye componentes no monetarios y no sustituye al sueldo disponible. El gasto excluye erogaciones financieras y de capital. Revisa que las cuotas de tu presupuesto no estén duplicadas en otros gastos.

La proyección toma un punto de la distribución del gasto de todo el hogar y conserva tus ingresos, calendario, deudas y supuestos. Los sorteos posteriores siguen la [metodología de escenarios](escenarios.md). El INPC opcional simula cambios hacia adelante y no convierte los pesos de 2024 a pesos actuales. No se imputan gastos individuales por categoría, ni se estima riesgo de impago. Sin ajuste por tamaño del hogar, intervalos ni contrastes de diseño, las comparaciones son descriptivas.
