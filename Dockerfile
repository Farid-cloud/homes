# Builds the site, then runs one small Node server: pages, admin panel, database and photos.
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production DATA_DIR=/data PORT=80
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/dist dist
COPY --from=build /app/src/shared src/shared
COPY --from=build /app/src/types src/types
COPY --from=build /app/src/data/properties.json src/data/
COPY --from=build /app/server server
COPY package.json ./
RUN mkdir /data && chown node:node /data
USER node
# Everything that must survive a deploy lives here: mount persistent storage on it
VOLUME /data
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s CMD node -e "fetch('http://127.0.0.1/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "server/index.ts"]
