FROM node:18-alpine AS base

FROM base AS deps
WORKDIR /app
COPY yarn.lock package.json ./
RUN yarn install

FROM base as builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN yarn next build

FROM base as runner
WORKDIR /app
COPY yarn.lock package.json ./
RUN yarn install
COPY --from=builder /app/.next .next
COPY --from=builder /app/public ./public
RUN ls -la .next
EXPOSE 3000
CMD ["yarn","next","start"] 
