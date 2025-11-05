const REDIS_HOST = process.env.REDIS_HOST || '127.0.0.1';
const REDIS_PASSWORD = process.env.REDIS_PASSWORD || '';

const redis = require('redis');

const redisClient = redis.createClient({
  socket: {
    host: REDIS_HOST,
    port: 6379
  },
  password: REDIS_PASSWORD
});

(async () => {
  await redisClient.connect(); // required in v5.x

  const http = require('http');
  http.createServer(async (request, response) => {
    if (request.url === '/') {
      try {
        const lastTimestamp = await redisClient.get('last_timestamp');
        await redisClient.set('last_timestamp', Date.now());
        response.end('All good! Last request was logged at: ' + lastTimestamp);
      } catch (err) {
        console.error('Redis operation failed:', err);
        response.statusCode = 500;
        response.end('Redis error');
      }
    } else {
      response.end('Invalid URL.');
    }
  }).listen(3000, () => console.log('Server running on port 3000'));
})();
