# =============================================================================
# Imagem do backend (Fastify + TypeScript)
#
# Build multi-stage: o primeiro estágio compila o TypeScript, o segundo recebe
# apenas o resultado. Assim a imagem final não carrega o compilador, os tipos nem
# as devDependencies — fica menor e com menos superfície.
# =============================================================================

FROM node:22-alpine AS build
WORKDIR /app
# Copia só os manifests antes do código: enquanto package.json e package-lock não
# mudarem, o Docker reaproveita a camada do npm ci em cache e não reinstala tudo
# a cada alteração de código.
COPY package*.json ./
# npm ci (e não npm install) instala exatamente as versões do lock file —
# build reproduzível.
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
# --omit=dev: em produção não são necessários TypeScript, ESLint, Vitest, tsx.
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
# db/ precisa vir para a imagem porque o script de setup lê o schema.sql em
# runtime (npm run db:setup:prod).
COPY db ./db
EXPOSE 3000
# Aponta para dist/src/index.js (e não dist/index.js) porque o tsconfig inclui
# tanto src/ quanto scripts/, e o tsc preserva essa estrutura na saída.
CMD ["node", "dist/src/index.js"]
