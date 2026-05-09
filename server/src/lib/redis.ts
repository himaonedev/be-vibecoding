import Redis from 'ioredis';

export const redis = new Redis(
  process.env.REDIS_URL || 'redis://localhost:6379',
  {
    lazyConnect: true,
    retryStrategy(times) {
      return Math.min(times * 50, 2000);
    },
    connectTimeout: 10000
  }
);

redis.on('error', (err) => {
  console.error('⚠️ Redis socket error:', err.message);
});

export const connectRedis = async () => {
  try {
    if (redis.status === 'wait') {
      await redis.connect();
      console.log('✅ Redis connected successfully!');
    }
  } catch (err) {
    console.error(
      '❌ Redis initial connection failed, but server will keep running...'
    );
  }
};
