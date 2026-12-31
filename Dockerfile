FROM docker.io/library/node:22-alpine AS web
WORKDIR /app
COPY package*.json tsconfig.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY apps/web apps/web
COPY scripts/update.mjs scripts/
RUN npm run build

FROM docker.io/library/python:3.12-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY api/requirements.txt api/
RUN pip install --no-cache-dir -r api/requirements.txt
COPY api/*.py api/
COPY apps/web/mexico.json apps/web/profiles.json apps/web/
COPY --from=web /app/apps/web/dist apps/web/dist
USER 10001:10001
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s CMD python -c "import urllib.request;urllib.request.urlopen('http://127.0.0.1:8000/health',timeout=3)"
CMD ["python","-m","uvicorn","api.main:app","--host","0.0.0.0","--port","8000","--no-access-log"]
