FROM node:22-slim

# Baileys needs these for native crypto / image operations
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

# Auth state is mounted as a volume in docker-compose
RUN mkdir -p auth_state

EXPOSE 3002

CMD ["node", "src/server.js"]
