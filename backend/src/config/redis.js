import { createClient } from 'redis';

class RedisClient {
  static #instance = null;

  /** @returns {import('redis').RedisClientType} */
  static getInstance() {
    if (!RedisClient.#instance) {
      RedisClient.#instance = createClient({
        socket: {
          host: process.env.REDIS_HOST || 'redis',
          port: Number(process.env.REDIS_PORT || 6379)
        }
      });
      RedisClient.#instance.on('error', (e) => console.error('[redis]', e.message));
      RedisClient.#instance.connect().catch((e) =>
        console.error('[redis] connect failed:', e.message)
      );
    }
    return RedisClient.#instance;
  }
}

export default RedisClient;
