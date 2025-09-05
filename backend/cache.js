// cache.js
const NodeCache = require("node-cache");
const cache = new NodeCache();

// Export wrapper
module.exports = {
  set: (key, value, ttlSeconds) => cache.set(key, value, ttlSeconds),
  get: (key) => cache.get(key),
  del: (key) => cache.del(key),
  keys: () => cache.keys(),
  stats: () => cache.getStats(),
  getTtl: (key) => {
    const ttl = cache.getTtl(key); // ms cinsinden
    if (!ttl) return null;
    return Math.round((ttl - Date.now()) / 1000); // saniye cinsinden kalan süre
  },
  dump: () => {
    return cache.keys().map((k) => ({
      key: k,
      value: cache.get(k),
      ttl: module.exports.getTtl(k),
    }));
  },
};
