# ============================================
# Stage: dev — Node 18 para hot reload (Fast Refresh)
#        Se usa con docker-compose.override.yml
# ============================================
FROM node:20-alpine AS dev

WORKDIR /app

# Pre-instalar dependencias (acelera el primer arranque)
COPY package.json package-lock.json* pnpm-lock.yaml* ./
RUN npm install --legacy-peer-deps 2>/dev/null || true

EXPOSE 3000

CMD ["npm", "run", "dev"]


# ============================================
# Stage: deps — solo dependencias de producción
# ============================================
FROM node:20-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json* pnpm-lock.yaml* ./
RUN npm ci --omit=dev --legacy-peer-deps


# ============================================
# Stage: build — compila Next.js para producción
# ============================================
FROM node:20-alpine AS build

WORKDIR /app

COPY package.json package-lock.json* pnpm-lock.yaml* ./
RUN npm ci --legacy-peer-deps

COPY . .

ARG NEXT_PUBLIC_API_URL=http://backend:8081
ARG NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_FRONTEND_URL=$NEXT_PUBLIC_FRONTEND_URL

RUN npm run build


# ============================================
# Stage: runtime — producción ligera
# ============================================
FROM node:20-alpine AS runtime

WORKDIR /app

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/package.json ./
COPY --from=build /app/next.config.mjs ./
COPY --from=build /app/public ./public

USER appuser

EXPOSE 3000

CMD ["npm", "start"]
