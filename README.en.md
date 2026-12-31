# CreditLab MX 1.0.0

[Español](README.md) · [Two-minute demo](docs/demo/README.md) · [Architecture](docs/arquitectura.md) · [Recruiter presentation](docs/presentacion/CreditLab.pdf)

CreditLab MX is a Spanish-language financial education app for Mexico. It shows when a household might run short of cash, compares loan offers and explains uncertainty in national survey estimates. Users can choose plain or detailed reading, enlarge text and switch to high contrast. Budgets stay in the browser. Exported reports can contain the numbers entered by the user.

![Example budget with a shortfall on day five](docs/demo/calendario.png)

## Demo

Open release/CreditLab_MX.html after building. Choose **Revisar mi presupuesto** to try the example. The home page shows how paying MXN 2,500 before a deposit can produce a shortfall even when the later balance is positive. **Escenarios** runs 10,000 simulated paths using editable assumptions. **México en datos** compares six regions with the national estimate. **Laboratorio → Experimentos** compares 12 model versions. These are descriptive studies, not credit approval tools.

## Build and run

Use Node 26 and Python 3.12. Run npm ci --ignore-scripts, npx playwright install chromium and npm run verify. This builds the static site and standalone HTML files, then checks primary workflows in Chromium. For development use npm run dev.

Run docker compose up --build to serve the app and the read-only FastAPI service at http://127.0.0.1:8000. Open /docs for interactive documentation or /openapi.json for the schema. Swagger UI loads external assets. The static app works independently of the API. Use docker compose down to stop. For a temporary container check run bash scripts/smoke-container.sh. Set ENGINE=podman for Podman.

| GET route | Meaning |
|---|---|
| /health | Status and version |
| /api/v1/catalogo | Region codes, income bands and indicators |
| /api/v1/enif?year=2024&area=0&key=lateBank | National percentage of bank card holders reporting late payments |
| /api/v1/enigh?state=9&band=2 | Mean monthly household spending for the selected Mexico City income band |

ENIF uses region codes 0–6, ENIGH uses state codes 0–32. Zero is national. ENIF estimates and confidence bounds use percentages. ENIGH estimates are monthly MXN at 2024 prices. The API accepts no personal budgets.

## Research and limitations

In an isolated Python environment install research/ops.lock with pip and run python scripts/reproduce.py --all. It retrieves missing public INEGI files, checks their hashes and reproduces aggregate results in a temporary directory. Local MLflow and DVC workflows are described in [experiment 06](research/protocolo06.md). No survey microdata or local training artifacts are distributed in the source archive.

The household study trains on 90,102 ENIGH 2022 households and evaluates on 91,414 different households in 2024. The outcome compares quarterly monetary spending with current income, including in-kind income. Modest discrimination and previously inspected test-year summaries limit predictive conclusions.

## Accessibility and delivery

The [local review](docs/auditoria.md) covers keyboard routes, readable alternatives, forced colors, text spacing and automated checks at four home page widths. Screen readers, physical devices, full WCAG conformance and PDF accessibility still need manual verification. The CI workflow checks reproducibility, browser behavior and the container. Publishing static assets requires a separate manual action. No API service is deployed by Pages.
