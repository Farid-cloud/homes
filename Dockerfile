# Builds the site, then serves the static files with nginx. Works on x86 and Arm servers.
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Set VITE_SITE_URL in Coolify as a build variable, e.g. https://homes.example.com
ARG VITE_SITE_URL=https://example.com
ENV VITE_SITE_URL=$VITE_SITE_URL
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO /dev/null http://127.0.0.1/ || exit 1
