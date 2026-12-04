ARG NODE_IMAGE=docker.io/library/node:24-bookworm-slim

FROM ${NODE_IMAGE} AS build
WORKDIR /fieldbook
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html ./
COPY docs/ docs/
COPY public/ public/
COPY scripts/ scripts/
COPY shared/ shared/
COPY src/ src/
RUN npm run build && npm prune --omit=dev

FROM ${NODE_IMAGE} AS runtime
WORKDIR /fieldbook
ENV NODE_ENV=production PORT=8080 HOST=0.0.0.0
COPY --from=build /fieldbook/node_modules node_modules/
COPY --from=build /fieldbook/dist dist/
COPY --from=build /fieldbook/shared shared/
COPY package.json ./
COPY server/ server/
COPY data/learning-paths/ data/learning-paths/
USER 1001
EXPOSE 8080
CMD ["node", "server/entry/node.ts"]
