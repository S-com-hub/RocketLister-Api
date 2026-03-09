# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development (watch mode, loads .env.dev)
npm run start:dev

# Build
npm run build

# Lint (auto-fixes)
npm run lint

# Format
npm run format

# Migrations (all use .env.dev via dotenvx)
npm run migration-generate   # generate from existing entities
npm run migration-run        # apply pending migrations
npm run migration-revert     # revert last migration

# Staging/prod migrations
npm run migration-run:staging
npm run migration-run:prod
```

Tests are currently stubbed (`npm run test` echoes nothing). E2E tests: `npm run test:e2e`.

## Architecture

NestJS REST API backed by MySQL (TypeORM), Redis (session cache), and AWS S3. All routes are versioned under `/v1/` via the global prefix set in `main.ts`.

### Module Structure

Each feature module under `src/modules/` follows the pattern: `entities/` → `repositories/` → `services/` → `controllers/` → `dto/` → `interfaces/`.

Key modules:
- **listing** – Core domain. A listing is a real-estate property order. Has child orders (`order_class = 'child_order'`), service calls, workflows, photos, flyers, and media URLs.
- **order** – Orders, order items, appointments, appointment services, service regions, cart. An `Appointment` belongs to a `Listing`.
- **user** – Customers, Admins, Brokerages, TitleCompanies. Each user type has separate entities/repositories.
- **auth** – JWT + Local + API key strategies. JWT tokens are validated against Redis (not just the secret).
- **inventory-item** – Physical equipment/signage inventory with locations, photos, and staging.
- **file-store** – S3 file uploads and management.
- **email** – Nodemailer with Handlebars templates.
- **cache-store** – Redis-backed `CacheStoreService` used for JWT session storage.
- **azure-pubsub** – Azure WebPubSub for real-time events.
- **slack-notification** – Slack webhook notifications.

### Repository Pattern

All repositories extend `BaseRepository<T>` (`src/core/repository/`) which implements `IBaseRepository<T>`. The base provides `create`, `getOne`, `getOneById`, `getAll`, `updateAndGetEntity`, and `softDelete`.

Many repositories are registered with the `.name` token pattern for DI:
```ts
{ provide: ListingsRepository.name, useClass: ListingsRepository }
```
When injecting these, use `@Inject(ListingsRepository.name)`. Others are registered directly as providers without this pattern and injected normally.

### BaseEntity

`src/core/repository/base.entity.ts` provides `id`, `createdAt`, `updatedAt`, `deletedAt`. The `Listing` entity does NOT extend `BaseEntity` — it declares its own `id` with `@PrimaryGeneratedColumn({ unsigned: true })` and uses `created_ts` (unix timestamp) instead of `createdAt`.

### Authentication Flow

1. Login via `POST /auth/login` (Local strategy) → returns JWT access + refresh tokens.
2. Tokens are stored in Redis under key: `{prefix}:{userId}/{env}/{device}:{loginDevice}/{sessionId}`.
3. Every JWT-protected request validates both the token signature AND checks Redis that the token matches. Returning `null` from `JwtStrategy.validate()` triggers 401.
4. `JwtAuthGuard` is applied globally via `APP_GUARD` in the listing module. Some endpoints bypass auth (e.g. `/v1/package/`, `/v1/product`).
5. An API key strategy (`x-api-key` header, env var `RL_DESIGN_SERVER_API_KEY`) is used for design server integrations.

### Response Format

All responses use a standard envelope:
```json
{
  "status": { "statusCode": 200, "message": "Success" },
  "data": ...
}
```
This is enforced by `FormatResponseInterceptor` and `FormatExceptionFilter` (`src/core/`).

### Listing Domain Details

- **status**: `new`, `processing`, `closed`, `cancelled`
- **billing_status**: `Invoiced`, `needs billing`, `needs invoice`, `needs refund`, `none`, `paid`, `partial refund`, `refunded`
- **order_class**: `''` (standard), `'child_order'`, `'service_call'`
- **Hierarchy**: `original_order` = root listing ID, `parent_order` = direct parent ID. Parent listings have `id = original_order`.

### Configuration & Environment

Config is loaded from `src/core/config/configuration.ts`. Env files are `.env.dev`, `.env.staging`, `.env.prod`. The `NODE_ENV` variable controls which env file loads.

Key env variables:
- `DATABASE_TYPE`, `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_SCHEMA`
- `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`
- `JWT_SECRET`, `JWT_SECRET_EXP`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_SECRET_EXP`
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_*_BUCKET_NAME`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_AUTH_USER`, `SMTP_AUTH_PASS`
- `AUTHORIZE_API_LOGIN_KEY`, `AUTHORIZE_TRANSACTION_KEY` (Authorize.net payments)
- `GOOGLEMAPS_APIKEY`
- `RL_DESIGN_SERVER_API_KEY`

TypeORM migration CLI config lives at `src/core/config/ormconfig.ts` and `src/core/config/data-source.js` (used by the CLI).

### Circular Dependencies

Several modules use `forwardRef()` to break circular dependencies (e.g. Listing ↔ Order ↔ User ↔ Email). When adding new cross-module dependencies, check if a circular reference is introduced and wrap with `forwardRef(() => Module)`.
