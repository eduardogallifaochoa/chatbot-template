class MemoryStore {
  constructor() {
    this.items = new Map();
  }

  get(key) {
    const record = this.items.get(key);
    if (!record) {
      return undefined;
    }
    if (record.expiresAt && record.expiresAt <= Date.now()) {
      this.items.delete(key);
      return undefined;
    }
    return record.value;
  }

  set(key, value, options = {}) {
    const ttlSeconds = options.ttlSeconds;
    const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : null;
    this.items.set(key, { value, expiresAt });
    return value;
  }

  has(key) {
    return this.get(key) !== undefined;
  }

  delete(key) {
    return this.items.delete(key);
  }

  increment(key, options = {}) {
    const current = this.get(key);
    const next = Number.isFinite(current) ? current + 1 : 1;
    this.set(key, next, options);
    return next;
  }
}

module.exports = new MemoryStore();
