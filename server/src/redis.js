const Redis = require('ioredis');

let redis = null;
let redisEnabled = false;

function getRedis() {
  if (redis) return redis;

  const url = process.env.REDIS_URL;
  if (!url) {
    redisEnabled = false;
    return null;
  }

  try {
    redis = new Redis(url, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      lazyConnect: true,
    });
    redis.on('error', (err) => {
      console.warn('Redis error:', err.message);
      redisEnabled = false;
    });
    redis.on('connect', () => {
      redisEnabled = true;
    });
    redis.connect().catch((err) => {
      console.warn('Redis unavailable, continuing without cache:', err.message);
      redisEnabled = false;
    });
    return redis;
  } catch (err) {
    console.warn('Redis init failed:', err.message);
    redisEnabled = false;
    return null;
  }
}

async function cacheGet(key) {
  const client = getRedis();
  if (!client || !redisEnabled) return null;
  try {
    const raw = await client.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function cacheSet(key, value, ttlSeconds = 300) {
  const client = getRedis();
  if (!client || !redisEnabled) return;
  try {
    await client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  } catch {
    // ignore cache write failures
  }
}

async function cacheDelByPrefix(prefix) {
  const client = getRedis();
  if (!client || !redisEnabled) return;
  try {
    let cursor = '0';
    do {
      const [next, keys] = await client.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 100);
      cursor = next;
      if (keys.length) await client.del(...keys);
    } while (cursor !== '0');
  } catch {
    // ignore
  }
}

function reportCacheKey(userId, type, date) {
  return `report:v2:${userId}:${type}:${date}`;
}

async function closeRedis() {
  if (!redis) return;
  try {
    await redis.quit();
  } catch {
    redis.disconnect();
  }
  redis = null;
  redisEnabled = false;
}

module.exports = {
  getRedis,
  cacheGet,
  cacheSet,
  cacheDelByPrefix,
  reportCacheKey,
  closeRedis,
};
