FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache rclone
COPY --from=builder /app/dist ./dist
COPY server.mjs ./server.mjs
RUN mkdir -p /data/saved-pis
EXPOSE 80
CMD ["node", "server.mjs"]
