# =============================================================================
# Imagem do frontend (Vue 3 + Vite)
#
# O build gera arquivos estáticos, então o estágio final é um nginx servindo
# HTML/CSS/JS — não há Node em produção.
# =============================================================================

FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# VITE_API_URL precisa existir como ARG no momento do build: o Vite substitui
# import.meta.env.VITE_API_URL pelo valor literal ao gerar o bundle. Passar essa
# variável apenas em runtime não teria efeito — o valor já estaria compilado.
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
# Config própria para o fallback de SPA (ver nginx.conf).
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
