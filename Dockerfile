FROM node:25-alpine

RUN addgroup -S appgroup \
  && adduser -S -u 1001 -G appgroup -h /home/appuser appuser

WORKDIR /home/appuser/app

COPY ./src/app.js ./
COPY ./src/package*.json ./

RUN npm -v

RUN npm ci --only=production

RUN chown -R appuser:appgroup /home/appuser/app

USER appuser

ENV NODE_ENV=production

EXPOSE 3000

CMD ["node", "app.js"]
