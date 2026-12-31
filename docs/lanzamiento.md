# CreditLab MX · 1.0.0

Versión local para validación. El despliegue público es una acción manual.

## Recorrido local

Con Node 26, Python 3.12 y un entorno virtual activo, ejecutar desde la raíz

    npm ci --ignore-scripts
    npx playwright install chromium
    npm run verify
    python -m pip install -r research/ops.lock
    python scripts/reproduce.py --all

El verificador estadístico usa los cuatro ZIP locales si existen. Si faltan, obtiene las ediciones del INEGI en un directorio temporal y valida las huellas del manifiesto. No escribe en el sitio. Compara los diez archivos de agregados con tolerancias absoluta y relativa de 1e-7 para flotantes y exactitud para categorías y conteos. Un cambio en los archivos fuente requiere investigar la edición antes de modificar el manifiesto.

## Qué distribuir

- Para una prueba sin conexión, compartir release/CreditLab_Piloto.html. Las instrucciones se pliegan y no hay registro automático. La guía de moderación está en docs/piloto.md. No subir observaciones individuales al repositorio.
- Para uso sin conexión, compartir release/CreditLab_MX.html. Los informes PDF tienen texto seleccionable. La alternativa TXT conserva los mismos campos. No se ha certificado PDF/UA.
- Para web, servir exclusivamente apps/web/dist con HTTPS. Excluir datos originales, respuestas de usuarios, archivos de prueba y reportes descargados. El hosting puede conservar registros técnicos de acceso, aunque el simulador no transmite importes.

## Criterios de salida

1. Revisar el piloto con cinco personas que acepten participar. Registrar tiempos y obstáculos sin nombres. Probar con teléfono físico, teclado y lector de pantalla. Si hay errores de interpretación relevantes, corregir y repetir.
2. Confirmar que los comprobadores de datos y web pasan en la rama que se publicará y verificar ejemplos de los informes. Revisar licencias y atribuciones antes de distribuir.
3. En GitHub Pages, seleccionar GitHub Actions como fuente y configurar la protección del entorno github-pages. Ejecutar el flujo CreditLab MX desde main con publicar desmarcado para ensayar. Para desplegar, usar esa misma revisión aprobada y marcar publicar. No existe publicación automática al hacer push.
4. Verificar las cinco vistas, navegación atrás, descargas, ausencia de datos privados y versión publicada. Para revertir, restaurar en main la última versión verificada mediante un cambio revisado, repetir pruebas y ejecutar la publicación manual. Si no existe una versión estable anterior, retirar el sitio desde Pages.

La ejecución local no acredita que el proveedor de alojamiento esté configurado. La validación de personas reales y el historial del CI remoto se documentan por separado de los resultados automáticos.

## API de consulta y contenedor

Desde la raíz, ejecuta `docker compose up --build`. La aplicación queda en http://127.0.0.1:8000 y la documentación en /docs. Puedes obtener el esquema en /openapi.json. La interfaz Swagger requiere acceso a sus recursos externos. La aplicación y los resultados agregados no requieren esa interfaz. Para detener el servicio usa `docker compose down`.

Sin contenedor, compila primero la web, instala api/requirements.txt en un entorno aislado y ejecuta `python -m uvicorn api.main:app --host 127.0.0.1 --port 8000 --no-access-log`. La web y la API leen los mismos agregados. La web autónoma no levanta un servidor. Pages solo publica archivos estáticos.

| Consulta GET | Resultado |
|---|---|
| /health | Estado y versión |
| /api/v1/catalogo | Regiones, tramos y definiciones |
| /api/v1/enif?year=2024&area=0&key=lateBank | Porcentaje de atraso entre titulares con respuesta válida e intervalo de confianza |
| /api/v1/enigh?state=9&band=2 | Gasto mensual en CDMX del grupo con ingreso desde $15,000 y menor a $30,000 |

Los códigos de región ENIF y de entidad ENIGH son distintos. El código cero significa nacional. La API no acepta presupuestos. Para validar ejecuta `python api/smoke.py http://127.0.0.1:8000` o `bash scripts/smoke-container.sh` para una instancia efímera. Con Podman usa `ENGINE=podman bash scripts/smoke-container.sh`.

## Versión 1.0.0

La portada es el inicio predeterminado. Siguen disponibles #simulador, #escenarios, #mexico y #laboratorio. El piloto conserva su ruta original. La interfaz se ofrece en español. La [presentación bilingüe](presentacion/CreditLab.pdf) incluye cuatro diapositivas por idioma. Para regenerarla desde docs/presentacion usa `lualatex -interaction=nonstopmode CreditLab.tex` con Noto Sans instalada. Ver [auditoría](auditoria.md).
