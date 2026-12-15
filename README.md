# Crowd Management Dashboard

A Kloudspot interview-assessment dashboard for monitoring crowd activity at
retail sites: live occupancy, footfall, average dwell time, male/female
demographics, visitor entry/exit records, and real-time alerts.

## What it does

- `/` redirects to `/login`; after login you land on `/dashboard`.
- **Overview (`/dashboard`)** — for the site selected in the header:
  live occupancy, today's footfall and average dwell time (each compared with
  the same time yesterday), an occupancy-by-time chart, male/female
  demographics charts, and a Recent Alerts panel (latest 5, "View all" opens
  the alerts drawer).
- **Crowd Entries (`/entries`)** — today's visitor entry/exit records
  (name, entry time, exit time, dwell time) with pagination, 50 per page.
  Times are shown in the selected site's timezone.
- **Header** (on both pages) — site switcher, live-connection status,
  notification bell with an unread-count badge and a severity-filterable
  alerts drawer, and logout. All data comes from the backend described in
  [`docs/api-notes.md`](docs/api-notes.md); there is no mock data.

## Tech stack and why

| Package | Role in this codebase |
| --- | --- |
| Next.js 16 (App Router) + React 19 | Routing (`src/app`), server root layout, client islands for state/charts/sockets |
| TypeScript | Request/response and socket payload types in `src/types` |
| Tailwind CSS 4 | Utility styling; configured via the Turbopack CSS loader in `next.config.ts` |
| Axios | One client (`src/lib/api/client.ts`) with request/response interceptors for the bearer token and 401 handling |
| Recharts | Occupancy area chart and demographics bar charts |
| socket.io-client | Live `alert` and `live_occupancy` events over a websocket-only connection |
| Luxon | All "today/yesterday" ranges and displayed times are computed in each site's own timezone, not the browser's |
| Sonner | Toasts — used only for `critical`/`high` alerts |

## How to run

```bash
npm install
cp .env.example .env.local   # then set NEXT_PUBLIC_SOCKET_URL (see below)
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run lint`.
There is no test script.

## Environment variables

Only one variable is read by the code:

| Variable | Meaning |
| --- | --- |
| `NEXT_PUBLIC_SOCKET_URL` | Origin of the Socket.IO server (the client connects with `transports: ["websocket"]`, so an `https://` origin becomes `wss://`). There is no default in code; if it is unset, live updates stay off — the status shows "Live off"/"unconfigured" — but the REST-backed pages still work. |

`.env.example` contains this variable with an empty value. The REST API origin
is **not** configurable by env var; it is hardcoded in the rewrite below.

## Folder structure

```text
src/
  app/            Routes and layouts: / (redirect), /login,
                  (app)/dashboard, (app)/entries (+ entries-table.tsx)
  auth/           AuthContext and token storage (localStorage)
  components/     Site/socket providers, charts, alerts panel, logo, TodayBadge
  hooks/          useDashboardData (occupancy/comparison/demographics),
                  useEntries, useLiveOccupancy
  lib/
    api/client.ts Axios client: login, sites, analytics endpoints
    socket.ts     Singleton socket.io client (lazy, autoConnect: false)
    time-ranges.ts Today/yesterday UTC ranges in a site's timezone
  types/          API and socket-event TypeScript types
docs/api-notes.md Backend endpoint/field notes (source of truth for the API)
public/           Static assets (login background image, default svgs)
```

## How authentication works

- Login posts `{ email, password }` to `/api/auth/login`. The code assumes a
  `200` response shaped `{ token }`; the token is stored in `localStorage`
  under `crowd_auth_token` (`src/auth/session.ts`).
- `AuthProvider` (root layout) reads the token after mount and exposes
  `token`/`isReady`/`signIn`/`signOut`; reading after mount avoids hydration
  mismatches.
- Every API request except the login call itself gets
  `Authorization: Bearer <token>` from an Axios request interceptor.
- A `401` on any non-login request clears the token and hard-redirects to
  `/login` (response interceptor).
- Route protection is client-side only: the `(app)` layout redirects to
  `/login` when ready and tokenless, and the login page redirects back to
  `/dashboard` when a token exists. There is no middleware, cookie session,
  refresh token, or client-side expiry check — token *presence* is treated as
  "logged in" until the API rejects it.

## API rewrite

The browser only ever calls same-origin `/api/...` paths (Axios `baseURL:
"/api"`). `next.config.ts` rewrites them to the backend:

```ts
{ source: "/api/:path*", destination: "https://hiring-dev.internal.kloudspot.com/api/:path*" }
```

Endpoints used: `POST /api/auth/login`, `GET /api/sites`, and POST
`/api/analytics/footfall|dwell|occupancy|demographics|entry-exit`. Analytics
bodies are `{ siteId, fromUtc, toUtc }` (plus `pageNumber`/`pageSize` for
entry-exit); "today" runs from start-of-day in the site's timezone to now,
and "yesterday" ends at the same wall-clock time yesterday — see
`src/lib/time-ranges.ts`. The app never calls the `/api/sim/*` endpoints;
the simulator is started outside the app.

## How live updates work

- `src/lib/socket.ts` keeps one module-level socket
  (`io(url, { transports: ["websocket"], autoConnect: false })`).
  `connectSocket()` sets `socket.auth = { token, Authorization: "Bearer …" }`
  from localStorage, disconnects first if already connected, then connects.
  `SocketProvider` connects only when auth is ready and a token exists,
  disconnects on logout/unmount, and exposes `connected / connecting /
  disconnected / unconfigured` status plus a manual `retry`.
- **`alert` events** are normalized from
  `{ direction, zoneName, siteName, severity, eventId,… }` to
  `{ action, zone, site, severity }`; events missing any of those fields are
  dropped. They are deduplicated by `eventId` (seen-set capped at 200), kept
  as the latest 20 in memory, and shown in the bell drawer (with severity
  filter chips and an unread badge) and the Recent Alerts panel. Only
  `critical`/`high` severities also raise a Sonner toast, with a "View"
  action that opens the drawer (drawer open-state lives in the socket
  context for this reason). Timestamps shown are browser receive times
  (`Date.now()`), not the server `ts`. The server also emits a duplicate
  `sim:event` for each alert; the app does not listen to it.
- **`live_occupancy` events** are handled in `useLiveOccupancy`: an event is
  kept only if its `siteId` matches the selected site or its `zoneId` is one
  of that site's zones. The value used is `avg`, else `siteOccupancy`, else
  `zoneOccupancy`; `ts` (epoch ms) is the bucket time. The last 24 events are
  kept, merged in time order into the occupancy chart, and the latest value
  drives the Live Occupancy KPI. `genderCount` in the payload is not used.
- REST data is fetched per site/page/range change (and on manual retry);
  there is no polling fallback if the socket is unavailable.

## Assumptions and known limitations

- The backend (including its simulator) must be running for live events and
  fresh analytics; token shape (`{ token }`), occupancy and demographics
  response shapes (`{ buckets: [...] }`) are assumed from the types in
  `src/types`, as `docs/api-notes.md` still has TODOs for real samples.
- Alerts are **not** filtered to the selected site — the drawer/panel show
  events from all sites, timestamped in the selected site's timezone — while
  live occupancy is site-filtered. Alerts live only in memory (latest 20;
  lost on refresh).
- Live occupancy points (one per socket event, last 24 kept) are appended to
  the hourly occupancy series, so the chart's right edge is instantaneous
  values, not hourly averages.
- The entries table's Sex column is always `--`: entry-exit records carry no
  sex/gender field in the API types (the UI notes this under the table).
- The header account button shows hardcoded initials ("CS"); no user-profile
  endpoint is consumed. Selected site, alerts, and unread state are not
  persisted across reloads — only the token is.
- Errors shown to the user are generic fixed strings ("Unable to load …");
  server `errorMessage` values are not surfaced (login failures likewise show
  a generic message).
- Footfall counts entry events, not unique visitors. Dashboard ranges are
  always "today vs the same time yesterday"; there is no date-range picker.
- The API origin in the rewrite and the socket auth shape are fixed in code;
  whether the socket server requires/validates the token is not documented
  in `docs/api-notes.md`.
