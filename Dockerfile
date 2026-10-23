# --- deps stage -----------------------------------------------------------
FROM node:24.22.1-slim AS deps
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# --- builder stage --------------------------------------------------------
FROM node:24.22.1-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Public env vars are baked into the client bundle at build time. Pass via
# --build-arg NEXT_PUBLIC_CONVERSE_API_URL=... when invoking docker build.
ARG NEXT_PUBLIC_CONVERSE_API_URL
ENV NEXT_PUBLIC_CONVERSE_API_URL=${NEXT_PUBLIC_CONVERSE_API_URL}

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# --- runner stage ---------------------------------------------------------
FROM node:24.22.1-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

RUN useradd --create-home --shell /bin/bash appuser
USER appuser

COPY --from=builder --chown=appuser:appuser /app/public ./public
COPY --from=builder --chown=appuser:appuser /app/.next/standalone ./
COPY --from=builder --chown=appuser:appuser /app/.next/static ./.next/static

EXPOSE 3000

CMD ["node", "server.js"]
