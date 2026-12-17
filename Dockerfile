# Laboratoire SBOM Sentinel - projet Node2Shell (état vulnérable initial)
# CVE-2026-111497 : écriture hors limites dans le décodeur Brotli embarqué dans Node.js.
# Ne jamais publier cette image sur un registre public.
FROM node:24.22.0-alpine

WORKDIR /app
COPY package.json ./
COPY src ./src

USER node
EXPOSE 8080
CMD ["node", "src/server.js"]
