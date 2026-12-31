# Arquitectura · Architecture

## Presupuesto privado / Private budget

```mermaid
flowchart LR
    A["Importes ficticios o propios"] --> B["React · estado local"]
    B --> C["Calendario en centavos"]
    C --> D["Comparador y escenarios"]
    D --> E["Resultados en pantalla"]
    E --> F["PDF o TXT local"]
    G["Indicadores incluidos en el archivo"] --> D
```

Los presupuestos se procesan en el dispositivo. Recargar elimina los cambios. Un informe descargado puede contener importes privados. El HTML independiente funciona sin conexión. La aplicación web no envía importes a la API.

Budgets are processed on the device. Reloading discards edits. Downloaded reports can contain sensitive amounts. The standalone app works offline and does not submit budgets to the API.

## Datos públicos / Public data

```mermaid
flowchart TD
    A["ENIF 2021 y 2024"] --> C["Comprobación SHA-256"]
    B["ENIGH 2022 y 2024"] --> C
    C --> D["Estimaciones ponderadas"]
    C --> E["Experimentos Python"]
    E --> F["MLflow local · experimento 06"]
    G["DVC · datos ENIGH y etapa 06"] --> E
    E --> H["Resultados agregados"]
    D --> H
    H --> I["Vite · HTML y sitio estático"]
    H --> J["FastAPI · consultas de agregados"]
    K["INEGI y Banxico · actualización opcional"] --> I
```

La imagen de servicio copia la web compilada y dos archivos de agregados. La API no abre los ZIP ni el almacén de modelos. El sitio estático se publica por separado de la API. Las actualizaciones de indicadores se ejecutan al compilar si hay credenciales.

The service image contains the built site and two aggregate files. The API does not open survey archives or the model store. Static hosting is separate from the API. Indicator refresh is optional at build time.
