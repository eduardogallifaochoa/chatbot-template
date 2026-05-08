# Store Interface

The MVP uses `memoryStore.js`, which is intentionally simple and process-local.

Required methods:

- `get(key)`: returns the stored value or `undefined`.
- `set(key, value, { ttlSeconds })`: stores a value with optional TTL.
- `increment(key, { ttlSeconds })`: increments a numeric value and returns the new value.
- `has(key)`: returns `true` when the key exists and has not expired.
- `delete(key)`: removes the key.

Current usage:

- Duplicate Twilio message detection.
- Per-sender rate limits.
- Per-sender daily and monthly message limits.
- Per-business daily and monthly AI response limits.

How Redis could replace it:

- `get` -> `GET`.
- `set` with TTL -> `SET key value EX seconds`.
- `increment` -> `INCR`, followed by `EXPIRE` only when the value becomes `1`.
- `has` -> `EXISTS`.
- `delete` -> `DEL`.

How PostgreSQL could replace it:

- Use a `usage_counters` table with `key`, `value`, and `expires_at`.
- Use an upsert to increment counters safely.
- Periodically delete expired rows.

The rest of the app should depend on this interface, not on the memory implementation.
