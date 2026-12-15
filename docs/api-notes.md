# API notes

Source: Kloudspot Swagger (https://hiring-dev.internal.kloudspot.com/api-docs/).
This file is the only source for endpoints and field names. Never invent fields.

Base URL: https://hiring-dev.internal.kloudspot.com
In the app, call relative `/api/...` paths. A Next.js rewrite forwards them.

## Conventions

- All times are UTC epoch milliseconds (`fromUtc`, `toUtc`, `entryUtc`, `exitUtc`).
- Every analytics request needs `siteId`, `fromUtc` and `toUtc`. Occupancy,
  demographics and entry-exit do not list them as required, but always send them.
- Every endpoint except login and `/api/health` needs `Authorization: Bearer <JWT>`.
- POST bodies are JSON (`Content-Type: application/json`).
- Get `siteId` from `GET /api/sites`. Each site has a `timezone` such as
  `Asia/Dubai`. Work out "today" and "yesterday" in the site's timezone,
  not the browser's.

## Auth

`POST /api/auth/login`

- Request: `{ "email": string, "password": string }`
- 200: a JWT token.
  **TODO:** paste the real response here. Which field holds the token?
- 401: invalid credentials.

## Sites

`GET /api/sites` (Bearer)

200: array of

```json
{
  "siteId": "SITE-AE-DXB-001",
  "name": "Dubai Mall",
  "timezone": "Asia/Dubai",
  "country": "UAE",
  "city": "Dubai",
  "zones": [
    {
      "zoneId": "Z-AE-DXB-001-H",
      "name": "Luxury Retail Wing",
      "securityLevel": "high | medium | low"
    }
  ]
}
```

`GET /api/sites/{id}` (Bearer): one site, same shape. 404: `{ "errorMessage": string }`.

## Analytics (all POST, Bearer)

Request body: `{ "siteId": string, "fromUtc": number, "toUtc": number }`

### `/api/analytics/footfall`

Counts entry events. It is not unique visitors.

200: `{ siteId, fromUtc, toUtc, footfall: number }`

### `/api/analytics/dwell`

200: `{ siteId, fromUtc, toUtc, avgDwellMinutes: number, dwellRecords: number }`

`avgDwellMinutes` is rounded to 2 decimals. `dwellRecords` is how many dwell events were counted.

### `/api/analytics/occupancy`

Hourly buckets: average number of people present in the site per hour.

200: **TODO.** Swagger gives no schema. Call it and paste a sample response here.

### `/api/analytics/demographics`

Hourly male and female counts.

200: **TODO.** Swagger gives no schema. Call it and paste a sample response here.

### `/api/analytics/entry-exit`

Extra request fields: `pageSize` (default 50) and `pageNumber` (default 1).

200:

```json
{
  "siteId": "string",
  "totalRecords": 0,
  "totalPages": 0,
  "pageNumber": 1,
  "pageSize": 50,
  "records": [
    {
      "personId": "string",
      "personName": "string",
      "zoneId": "string",
      "zoneName": "string",
      "severity": "string",
      "entryUtc": 0,
      "entryLocal": "string",
      "exitUtc": null,
      "exitLocal": null,
      "dwellMinutes": null
    }
  ]
}
```

- `exitUtc`, `exitLocal` and `dwellMinutes` can be `null`. A null exit means the visitor is still inside.
- Swagger lists **no gender field** on a record. **TODO:** check a real response.

## Simulation (Bearer)

- `GET /api/sim/start`: starts synthetic movement of 1000 users across sites and zones.
  It emits the Socket.IO events and writes the data the analytics endpoints read.
  200 `{ message }`. 409 if it is already running.
- `GET /api/sim/stop`: stops it.

Live events and fresh analytics only exist while the simulation runs.
Do not call stop, because the server may be shared.

## Socket.IO

Not in Swagger. From the brief:

- Events: `alert` and `live_occupancy`.
- The brief's example connects to `http://localhost:4000` with `transports: ['websocket']`. That address is only an example.

**TODO:** the real URL, whether the token must be sent when connecting, and a sample
payload for each event (check the Figma comments).

## Not needed for this project

`POST /api/user/create` (admin only), `GET /api/health`, `GET /api/health/secure`.