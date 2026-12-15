FROM node:20-bookworm-slim

WORKDIR /app

# Copy dependency manifests first for layer caching
COPY package*.json ./
RUN npm install --legacy-peer-deps || npm install

# Copy application files (including pre-built .next and public)
COPY . .

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

EXPOSE 3000

CMD ["npm", "run", "start"]

