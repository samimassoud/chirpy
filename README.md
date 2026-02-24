# Chirpy

A Twitter-like social network HTTP server built with **TypeScript** and **Express**, developed as part of the [Boot.dev](https://boot.dev) *Learn HTTP Servers with TypeScript* course. Chirpy demonstrates real-world server architecture including RESTful routing, JWT authentication, refresh token management, database persistence, and webhook integration.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Architecture Overview](#architecture-overview)
- [API Reference](#api-reference)
  - [Health](#health)
  - [Users](#users)
  - [Authentication](#authentication)
  - [Chirps](#chirps)
  - [Webhooks](#webhooks)
  - [Admin](#admin)
- [Error Handling](#error-handling)
- [Database Schema](#database-schema)

---

## Features

- **RESTful Routing** — Clean, resource-oriented API endpoints organized by domain
- **Layered Architecture** — Separation of concerns across handlers, middleware, helpers, queries, and config
- **JWT Authentication** — Short-lived access tokens (1 hour) signed with a configurable secret
- **Refresh Token System** — Long-lived (60-day) refresh tokens stored in the database, with revocation support
- **Authorization** — Ownership enforcement on protected resources (e.g., only the author can delete their chirp)
- **Password Security** — Passwords hashed using [Argon2](https://github.com/ranisalt/node-argon2)
- **Database Persistence** — PostgreSQL via [Drizzle ORM](https://orm.drizzle.team/) with auto-migrations on startup
- **Runtime Validation** — All request bodies validated with [Zod](https://zod.dev/) schemas
- **Centralized Error Handling** — Custom error classes (`badRequestError`, `unauthorizedError`, etc.) funneled through an Express error middleware
- **Request Logging** — Middleware logs all non-2xx responses
- **Webhook Support** — Polka payment webhook endpoint to upgrade users to Chirpy Red
- **Static File Serving** — Serves a static frontend from `/app` with hit-count tracking

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (ESM) |
| Language | TypeScript |
| Framework | Express |
| Database | PostgreSQL |
| ORM | Drizzle ORM |
| Validation | Zod |
| Auth / Hashing | jsonwebtoken, Argon2 |
| Config | dotenv + Zod schema |

---

## Project Structure

```
src/
├── index.ts                  # App entry point, route registration
├── app/                      # Static frontend (index.html + assets)
├── config/
│   ├── config.ts             # Typed runtime config object
│   └── env.ts                # Env var parsing and validation (Zod)
├── db/
│   ├── index.ts              # Drizzle client + auto-migration
│   ├── schema.ts             # Table definitions and inferred types
│   └── queries/
│       ├── chirps.ts         # Chirp CRUD queries
│       ├── refreshTokens.ts  # Refresh token queries
│       └── users.ts          # User CRUD queries
├── handlers/                 # Route handler functions (one per endpoint)
├── helpers/
│   └── auth.ts               # JWT, password hashing, token extraction
└── middleware/
    ├── errorHandling.ts      # Centralized Express error handler
    ├── logResponses.ts       # Response logging middleware
    ├── metricsInc.ts         # File server hit counter
    └── errors/
        └── errors.ts         # Custom HTTP error classes
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database

### Installation

```bash
git clone <repo-url>
cd chirpy
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
PORT=8080
DB_URL=postgres://user:password@localhost:5432/chirpy
PLATFORM=dev
SECRET=your-jwt-secret-here
POLKA_KEY=your-polka-webhook-api-key
```

| Variable | Description |
|---|---|
| `PORT` | Port the server listens on (min 4 chars) |
| `DB_URL` | PostgreSQL connection URL |
| `PLATFORM` | Set to `dev` to enable the `/admin/reset` endpoint |
| `SECRET` | Secret used to sign and verify JWTs |
| `POLKA_KEY` | API key expected from the Polka payment webhook |

### Running the Server

```bash
npm run build
npm start
```

On startup, Drizzle ORM automatically runs any pending migrations from `src/db/migrations/`.

---

## Architecture Overview

### Request Lifecycle

```
Client Request
      │
      ▼
middlewareLogResponses   ← logs non-2xx responses on finish
      │
      ▼
[/app/*] middlewareMetricInc + express.static
      │
      ▼
express.json()           ← parses JSON body
      │
      ▼
Route Handler            ← validates body (Zod), runs business logic
      │
      ▼
DB Query Layer           ← Drizzle ORM queries
      │
      ▼
Response / errorHandler  ← catches thrown errors, maps to HTTP status
```

### Authentication Flow

```
POST /api/login
      │  returns { token (JWT, 1hr), refreshToken (60 days) }
      │
      ├─ Use token as Bearer in Authorization header for protected routes
      │
      └─ When token expires:
           POST /api/refresh  ← sends refreshToken as Bearer
                 │  returns new { token }
                 │
                 └─ POST /api/revoke  ← invalidates the refresh token
```

---

## API Reference

All request and response bodies are JSON unless otherwise noted.
Protected routes require an `Authorization: Bearer <token>` header with a valid JWT.

---

### Health

#### `GET /api/healthz`

Returns a plain-text readiness check.

**Response `200 OK`**
```
200 OK
```
*(Content-Type: text/plain)*

---

### Users

#### `POST /api/users`

Creates a new user account.

**Request Body**
```json
{
  "email": "alice@example.com",
  "password": "supersecret"
}
```

**Response `201 Created`**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "alice@example.com",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "isChirpyRed": false
}
```

> The hashed password is never returned. `isChirpyRed` indicates premium membership status.

---

#### `PUT /api/users` 🔒 *Requires JWT*

Updates the authenticated user's email and password.

**Request Body**
```json
{
  "email": "newalice@example.com",
  "password": "newpassword123"
}
```

**Response `200 OK`**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "newalice@example.com",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T11:00:00.000Z",
  "isChirpyRed": false
}
```

---

### Authentication

#### `POST /api/login`

Authenticates a user and returns a short-lived JWT access token and a long-lived refresh token.

**Request Body**
```json
{
  "email": "alice@example.com",
  "password": "supersecret"
}
```

**Response `200 OK`**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "alice@example.com",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "token": "<jwt-access-token>",
  "refreshToken": "<hex-refresh-token>",
  "isChirpyRed": false
}
```

> The `token` expires in **1 hour**. The `refreshToken` expires in **60 days**.

---

#### `POST /api/refresh`

Issues a new JWT access token using a valid, non-revoked refresh token.

**Headers**
```
Authorization: Bearer <refresh-token>
```

**Response `200 OK`**
```json
{
  "token": "<new-jwt-access-token>"
}
```

**Error Responses**

| Status | Condition |
|---|---|
| `401` | Refresh token not found |
| `401` | Refresh token has been revoked |
| `401` | Refresh token has expired |

---

#### `POST /api/revoke`

Revokes a refresh token, preventing it from being used to generate new access tokens.

**Headers**
```
Authorization: Bearer <refresh-token>
```

**Response `204 No Content`**

*(Empty body)*

---

### Chirps

#### `GET /api/chirps`

Returns all chirps. Supports optional filtering by author and sort order.

**Query Parameters**

| Parameter | Type | Description |
|---|---|---|
| `authorId` | `string` (UUID) | Filter chirps by a specific user's ID |
| `sort` | `"asc"` \| `"desc"` | Sort by `created_at`. Defaults to `"asc"` |

**Examples**
```
GET /api/chirps
GET /api/chirps?sort=desc
GET /api/chirps?authorId=a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

**Response `200 OK`**
```json
[
  {
    "id": "c1d2e3f4-a5b6-7890-cdef-123456789abc",
    "body": "Hello, Chirpy world!",
    "userId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "createdAt": "2024-01-15T10:35:00.000Z",
    "updatedAt": "2024-01-15T10:35:00.000Z"
  }
]
```

> Note: `authorId` filtering always returns results sorted by `created_at` ascending, regardless of the `sort` parameter.

---

#### `GET /api/chirps/:chirpId`

Returns a single chirp by its UUID.

**Response `200 OK`**
```json
{
  "id": "c1d2e3f4-a5b6-7890-cdef-123456789abc",
  "body": "Hello, Chirpy world!",
  "userId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "createdAt": "2024-01-15T10:35:00.000Z",
  "updatedAt": "2024-01-15T10:35:00.000Z"
}
```

**Error Responses**

| Status | Condition |
|---|---|
| `404` | Chirp with the given ID does not exist |

---

#### `POST /api/chirps` 🔒 *Requires JWT*

Creates a new chirp on behalf of the authenticated user.

**Request Body**
```json
{
  "body": "This is my first chirp!"
}
```

**Response `201 Created`**
```json
{
  "id": "c1d2e3f4-a5b6-7890-cdef-123456789abc",
  "body": "This is my first chirp!",
  "userId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "createdAt": "2024-01-15T10:35:00.000Z",
  "updatedAt": "2024-01-15T10:35:00.000Z"
}
```

**Error Responses**

| Status | Condition |
|---|---|
| `401` | Missing, invalid, or expired JWT |

---

#### `DELETE /api/chirps/:chirpId` 🔒 *Requires JWT*

Deletes a chirp. Only the author of the chirp may delete it.

**Response `204 No Content`**

*(Empty body)*

**Error Responses**

| Status | Condition |
|---|---|
| `401` | Missing, invalid, or expired JWT |
| `403` | Authenticated user does not own this chirp |
| `404` | Chirp with the given ID does not exist |

---

#### `POST /api/validate_chirp`

Validates a chirp body and returns a cleaned version with profane words replaced. This is a utility endpoint and does not persist any data.

Profane words filtered: `kerfuffle`, `sharbert`, `fornax` (case-insensitive). Each is replaced with `****`.

**Request Body**
```json
{
  "body": "This is a kerfuffle of a day"
}
```

**Response `200 OK`**
```json
{
  "cleanedBody": "This is a **** of a day"
}
```

**Error Responses**

| Status | Condition |
|---|---|
| `400` | `body` exceeds 140 characters |

---

### Webhooks

#### `POST /api/polka/webhooks`

Webhook endpoint for the Polka payment provider. Upgrades a user to Chirpy Red when a `user.upgraded` event is received. Events with an unrecognized `event` type are silently acknowledged.

**Headers**
```
Authorization: ApiKey <polka-api-key>
```

**Request Body**
```json
{
  "event": "user.upgraded",
  "data": {
    "userId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
  }
}
```

**Response `204 No Content`** — on success, or when the `event` type is not `user.upgraded`

**Error Responses**

| Status | Condition |
|---|---|
| `401` | Missing or incorrect API key |
| `404` | User with the given `userId` does not exist |
| `400` | Request body is malformed (missing required fields other than `event`) |

---

### Admin

These endpoints are intended for development and administrative use.

#### `GET /admin/metrics`

Returns an HTML page displaying the number of times the `/app` static file server has been accessed since the server started.

**Response `200 OK`** *(text/html)*
```html
<html>
<body>
  <h1>Welcome, Chirpy Admin</h1>
  <p>Chirpy has been visited 42 times!</p>
</body>
</html>
```

---

#### `POST /admin/reset`

Deletes all users from the database and resets the file server hit counter. **Only available when `PLATFORM=dev`.**

**Response `200 OK`**
```json
{
  "message": "All users were deleted!"
}
```

**Error Responses**

| Status | Condition |
|---|---|
| `403` | `PLATFORM` env var is not set to `dev` |

> **Warning:** This endpoint is destructive. Due to `ON DELETE CASCADE` on the `chirps` and `refresh_tokens` tables, deleting all users also deletes all chirps and refresh tokens.

---

## Error Handling

Chirpy uses a set of custom error classes that extend `Error` and carry an HTTP status code. When a handler throws one of these, the centralized `errorHandler` middleware catches it and sends the appropriate response.

| Class | HTTP Status |
|---|---|
| `badRequestError` | `400` |
| `unauthorizedError` | `401` |
| `paymentRequiredError` | `402` |
| `forbiddenError` | `403` |
| `notFoundError` | `404` |

Unrecognized errors fall through to a generic `500 Internal Server Error` response.

---

## Database Schema

### `users`

| Column | Type | Constraints |
|---|---|---|
| `id` | `uuid` | Primary key, auto-generated |
| `created_at` | `timestamp` | Not null, default now |
| `updated_at` | `timestamp` | Not null, auto-updated |
| `email` | `varchar(256)` | Unique, not null |
| `hashed_password` | `varchar` | Not null, default `"unset"` |
| `is_chirpy_red` | `boolean` | Default `false` |

### `chirps`

| Column | Type | Constraints |
|---|---|---|
| `id` | `uuid` | Primary key, auto-generated |
| `created_at` | `timestamp` | Not null, default now |
| `updated_at` | `timestamp` | Not null, auto-updated |
| `body` | `varchar` | Not null |
| `user_id` | `uuid` | FK → `users.id` ON DELETE CASCADE |

### `refresh_tokens`

| Column | Type | Constraints |
|---|---|---|
| `token` | `text` | Primary key |
| `created_at` | `timestamp` | Not null, default now |
| `updated_at` | `timestamp` | Not null, auto-updated |
| `user_id` | `uuid` | FK → `users.id` ON DELETE CASCADE |
| `expires_at` | `timestamp` | Not null |
| `revoked_at` | `timestamp` | Nullable — set when revoked |
