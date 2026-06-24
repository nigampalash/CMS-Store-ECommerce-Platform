import { createClient } from 'redis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

export const redisClient = createClient({
  url: redisUrl,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 3) {
        return new Error('Redis connection failed permanently');
      }
      return 1000 * Math.pow(2, retries);
    }
  }
});

redisClient.on('error', (err) => {
  console.error('Redis Client connection error:', err.message);
});

redisClient.on('connect', () => {
  console.log('Redis Client successfully connected');
});

// Immediately connect to Redis
(async () => {
  try {
    await redisClient.connect();
  } catch (error) {
    console.warn('Redis failed to connect. Application will run, but caching/rate-limiting will be restricted.');
  }
})();

export default redisClient;
