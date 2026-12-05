FROM node:20-alpine
RUN addgroup -S app && adduser -S -G app app
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY --chown=app:app . .
USER app
EXPOSE 3000
CMD ["node", "server.js"]
