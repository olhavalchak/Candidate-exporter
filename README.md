# Candidate Exporter

Web application that fetches candidates and job applications from the Teamtailor API and lets users download the data as CSV.

### Main challenges

1. **Teamtailor API rate and page-size limits.** The API limits request rate and the number of records per request. The fastest way to get all data for the user was to respect `X-Rate-Limit-Reset` and wait the required number of seconds before retrying. A progress bar was added so users can track export progress.
2. **Resource optimization.** When several users (or tabs) request data at the same time, the backend fetches from the API only once and broadcasts the same progress to all of them.
3. **Caching.** To avoid calling the API every time a user wants to download data, the latest result is cached on the backend with a timestamp shown to the user and an option to refresh and download the latest version.

### I used Cursor to help me:

1. Set up a monorepo with a server (Node.js, Express 5, TypeScript) and client (React 19, Vite, TypeScript, Tailwind).
2. Add an export lock so only one export runs at a time (409 when one is already in progress).
3. Style the UI with custom gradient buttons (CSS `@property`).
4. Remove logging, request-logging middleware, and unused code.
5. Add in-memory caching of the latest CSV on the backend (SSE export updates the cache when done; Download CSV serves from cache).
6. Update the README: stack, structure, Option A (two terminals) vs Option B (backend only: build + run server), Usage, Scripts, and lint.

## Stack

- **Backend:** Node.js, Express 5, TypeScript
- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS
- **API:** [Teamtailor API](https://docs.teamtailor.com/) (JSON:API)

## Project structure

```
candidate-exporter/
├── client/                 # React SPA (Vite + Tailwind CSS)
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── main.tsx
│   │   └── index.css
│   └── ...
├── server/                 # Node.js, Express API (TypeScript, SOLID)
│   └── src/
│       ├── config/         # Env and constants
│       ├── domain/         # Types and shared constants
│       ├── services/       # Use cases, API client, CSV exporter, cache, lock (interfaces + impl)
│       ├── routes/         # HTTP layer (thin controllers)
│       ├── app.ts          # Composition / DI
│       └── server.ts       # Entry
├── .env.example
└── README.md
```

## Setup

1. Clone and install dependencies (from repo root):

```bash
npm install
cd server && npm install
cd ../client && npm install
```

2. Copy environment file and set your API key:

```bash
cp .env.example .env
# Edit .env: set TEAMTAILOR_API_KEY and optionally PORT, TEAMTAILOR_API_BASE_URL
```

3. Run development:

### Option A — two terminals (API + Vite dev server)

- Terminal 1 — API (default port **5001** to avoid conflicts with AirPlay on macOS):

```bash
cd server && npm run dev
```

- Terminal 2 — Frontend:

```bash
cd client && npm run dev
```

- Open [http://localhost:5173](http://localhost:5173).

### Option B — backend only (one terminal)

Build the client once, then run only the server; the app is served on the server port.

```bash
npm run build
cd server && npm run dev
```

- Open [http://localhost:5001](http://localhost:5001). The server serves the built client from `client/dist` when that folder exists.

## Usage

- **Fetch latest** — starts an export from the Teamtailor API (SSE progress). When it finishes, the result is cached on the server.
- **Download CSV** — downloads the cached CSV (enabled only when cache is available). If no cache exists, use "Fetch latest" first.

## Scripts (from repo root)

- `npm run dev:server` — run API
- `npm run dev:client` — run Vite dev server
- `npm run build` — build client then server
- `npm run start` — run server (production)
- `npm run test` — run server tests
- `npm run lint` — run ESLint in server and client

## Production build

- Build client: `cd client && npm run build`
- Run server (serves API + static client): `cd server && npm run build && npm start`

Set `PORT` in `.env` if needed (default **5001**).

## CSV columns

- `candidate_id`
- `first_name`
- `last_name`
- `email`
- `job_application_id`
- `job_application_created_at`

## License

MIT
# Candidate-exporter
