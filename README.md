# Lendesk auth API

Auth API for internal services. nodejs, typescript, fastify, redis.

## Run

```sh
npm install
docker compose up -d
REDIS_URL=redis://127.0.0.1:6380 npm run dev
```

redis runs on 6380 in docker-compose. Env vars: `PORT` (3000), `HOST` (127.0.0.1), `REDIS_URL`, `LOG_LEVEL`.

## Endpoints

`POST /users` create a user
`POST /auth/login` check username + password
`GET /health`

Both POST endpoints take `{"username": "...", "password": "..."}`.

```sh
curl -X POST localhost:3000/users -H 'Content-Type: application/json' \
  -d '{"username":"jane.doe","password":"correct horse battery staple"}'
```

Responses: 200 ok, 400 bad input or weak password, 401 wrong login, 409 username taken, 415 not json, 429 rate limited, 503 redis down. Errors look like `{"error": "..."}`, validation errors also have a `details` array.

## Notes

- Users are stored as `user:<username>` in redis. `SET NX` makes usernames unique even with concurrent requests. Usernames are lowercased.
- Passwords are hashed with argon2id (OWASP settings).
- Password rules follow 15-128 chars, not in the 10k common passwords list (`data/`), doesn't contain the username, no repeats or keyboard runs like `qwerty...`. Checked before hashing.
- Login runs argon2 against a dummy hash when the user doesn't exist, so response time doesn't leak which usernames exist.
- Rate limits are in redis: 10 login attempts/min per username + IP, 100/min per username, 60/min per IP for login, 20/min per IP for registering.
- Body limit 8 KB, no type coercion, extra fields rejected, passwords redacted from logs.

## TODO (security, for future development)

- No auth between services calling this. Would add mTLS or a service token.
- No TLS, expects to run behind a proxy. Redis has no password.
- Login only returns 200/401, no token or session.
- Password blocklist is small and offline. Could use the HIBP range API (or a third party service like https://haveibeenpwned.com/).
- Behind a load balancer `trustProxy` needs to be set or all requests share one IP for rate limiting.
- An attacker with 100+ IPs can lock a user out for a minute.
- `POST /users` returns 409 so you can check if a username exists.
- No password reset/change, MFA or account deletion.
- No rehash when argon2 settings change.
- Redis reconnect is off, app needs a restart if redis restarts. `/health` doesn't check redis.
- No audit log for failed logins.
- No tests yet.
