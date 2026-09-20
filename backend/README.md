# ZenStore Backend (Phase 1: Auth foundation)

Spring Boot 3.3 / Java 21 / PostgreSQL / Spring Security + JWT.

## Run

    docker compose up -d          # PostgreSQL on :5432
    mvn spring-boot:run           # API on :8080

Config lives in `src/main/resources/application.yml`; override with env vars
(`DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ORIGINS`, `COOKIE_SECURE`).
Generate a real secret with: `openssl rand -base64 32`

## Endpoints

| Method | Path                 | Auth            | Notes                                        |
|--------|----------------------|-----------------|----------------------------------------------|
| POST   | /api/auth/register   | public          | returns access token, sets refresh cookie    |
| POST   | /api/auth/login      | public          | same                                         |
| POST   | /api/auth/refresh    | refresh cookie  | rotates refresh token, returns new access    |
| POST   | /api/auth/logout     | refresh cookie  | revokes token, clears cookie                 |
| GET    | /api/users/me        | Bearer token    | current user                                 |

## Try it

    curl -i -c jar.txt -X POST localhost:8080/api/auth/register \
      -H 'Content-Type: application/json' \
      -d '{"name":"Ada","email":"ada@example.com","password":"password123"}'

    curl localhost:8080/api/users/me -H "Authorization: Bearer <accessToken>"

    curl -i -b jar.txt -c jar.txt -X POST localhost:8080/api/auth/refresh
