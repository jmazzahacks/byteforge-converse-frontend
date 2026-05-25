# --- deps stage -----------------------------------------------------------
FROM node:20-slim AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then \
      npm ci; \
    else \
      npm install --no-audit --no-fund; \
    fi

# --- builder stage --------------------------------------------------------
FROM node:20-slim AS builder
WORKDIR /app

# Public env vars are baked into the client bundle at build time. Pass via
# --build-arg NEXT_PUBLIC_CONVERSE_API_URL=... when invoking docker build.
ARG NEXT_PUBLIC_CONVERSE_API_URL
ENV NEXT_PUBLIC_CONVERSE_API_URL=${NEXT_PUBLIC_CONVERSE_API_URL}

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# --- runner stage ---------------------------------------------------------
FROM node:20-slim AS runner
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
