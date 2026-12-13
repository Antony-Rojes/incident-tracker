# Incident Tracker — MERN Operational Incident Management System

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** web application built to help engineering and DevOps teams log, triage, investigate, and resolve production service incidents in one structured workspace.

---

## Problem Statement

During production outages or service degradations, engineering teams often lose critical context across scattered chat threads and spreadsheets—making it difficult to track severity, assign owners, document root causes, and measure resolution progress. **Incident Tracker** solves this by providing a centralized, authenticated incident response board backed by MongoDB persistence, strict input validation, and an audit timeline on every incident.

---

## Features & Functionality

- **JWT Authentication & Account Management**: Secure user registration and login using `bcryptjs` password hashing and `jsonwebtoken` Bearer tokens, with automatic session verification (`/api/auth/me`).
- **Incident Lifecycle Management (CRUD)**:
  - Create incidents with title, affected service, environment (`production`, `staging`, `development`), severity (`SEV-1` to `SEV-4`), assignee, and description.
  - Transition incident statuses through `Open` → `Investigating` → `Mitigated` → `Resolved`.
  - Record root cause summaries, resolution notes, and timestamped investigation timeline updates.
  - Delete resolved or duplicate incidents with creator/role authorization checks.
- **Live Search, Filtering & Operational Metrics**:
  - Real-time keyword search across incident code, title, service, and assignee.
  - Server-side and client-side filtering by status and severity.
  - Summary counters for open, critical (`SEV-1`/`SEV-2`), investigating, and resolved incidents.
- **Validation & Centralized Error Handling**:
  - Mongoose schema validation, Express middleware error mapping (`ValidationError`, `CastError`, duplicate email `11000`, invalid JWT), and clean JSON error responses.

---

## Technologies Used

| Layer | Technology |
| --- | --- |
| **Database** | MongoDB + Mongoose ODM (`^8.9.0`) |
| **Backend** | Node.js + Express.js (`^5.1.0`) |
| **Authentication** | `bcryptjs` (`^3.0.2`) + `jsonwebtoken` (`^9.0.2`) |
| **Frontend** | React.js (`^18.3.1`) + Vite (`^6.0.0`) |
| **Testing** | Node.js built-in `node:test` + `assert` runner |
| **AI Assistant** | CodeZero (Code0) VS Code Extension (`frigga.code0`) |

---

## Application Architecture

```text
incident-tracker/
├── client/                        # React + Vite SPA (Port 5173)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js             # Proxies /api -> http://localhost:5000
│   └── src/
│       ├── api.js                 # Fetch wrapper, Bearer auth header & error parsing
│       ├── App.jsx                # Auth gate, session hydration & top navigation
│       ├── main.jsx
│       ├── styles.css
│       └── components/
│           ├── AuthForm.jsx       # Login / Registration form with validation
│           ├── Dashboard.jsx      # Filters, KPI summary, create/edit drawers
│           └── IncidentCard.jsx   # Incident row card with status & severity actions
└── server/                        # Express + Mongoose REST API (Port 5000)
    ├── .env.example
    ├── package.json
    ├── tests/
    │   └── api.test.js            # Automated unit & middleware tests
    └── src/
        ├── index.js               # App entry, middleware wiring & MongoDB connect
        ├── middleware/
        │   ├── auth.js            # JWT Bearer verification middleware
        │   └── error.js           # Centralized Mongoose/JWT/HTTP error handler
        ├── models/
        │   ├── User.js            # User schema (name, email, passwordHash, role)
        │   └── Incident.js        # Incident schema (code, severity, status, timeline)
        └── routes/
            ├── auth.js            # POST /register, POST /login, GET /me
            └── incidents.js       # Full CRUD + timeline notes + summary counts
```

### API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & MongoDB connection health check |
| `POST` | `/api/auth/register` | Public | Create user account & return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Bearer | Return currently authenticated user profile |
| `GET` | `/api/incidents` | Bearer | List incidents with `status`, `severity`, `q` filters & counts |
| `GET` | `/api/incidents/:id` | Bearer | Get single incident with full timeline |
| `POST` | `/api/incidents` | Bearer | Create a new incident |
| `PATCH` | `/api/incidents/:id` | Bearer | Update status, severity, assignee, root cause, or notes |
| `POST` | `/api/incidents/:id/notes` | Bearer | Append a timeline investigation note |
| `DELETE` | `/api/incidents/:id` | Bearer | Delete an incident |

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** v20+ and **npm**
- **MongoDB** (either a local MongoDB Community Server instance or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/incident-tracker.git
cd incident-tracker
```

### 2. Configure the backend environment
```bash
cd server
cp .env.example .env
```
Edit `server/.env` and fill in your MongoDB connection string and a strong random JWT secret:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/incidents
JWT_SECRET=replace-with-a-long-random-secret-string
```
*(If using MongoDB Atlas, paste your `mongodb+srv://...` connection URI in `MONGO_URI`.)*

### 3. Install dependencies
In `server/`:
```bash
npm install
```
In `client/`:
```bash
cd ../client
npm install
```

---

## Running the Application

Open two terminal tabs from the project root:

**Terminal 1 — Start the Express API server:**
```bash
cd server
npm run dev
```
Expected output: `API running on port 5000`

**Terminal 2 — Start the React Vite frontend:**
```bash
cd client
npm run dev
```
Open **http://localhost:5173** in your browser. Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

### Running Tests
```bash
cd server
npm test
```

---

## Screenshots

> Add screenshots of your running application here before pushing to GitHub (e.g., `docs/screenshot-dashboard.png`, `docs/screenshot-detail.png`, `docs/code0-workspace.png`).

---

## AI Development Experience (Code0 / CodeZero)

During development, the **CodeZero (Code0)** VS Code extension (`frigga.code0`) was used as the primary engineering assistant across planning, code navigation, implementation, security checks, and testing. End-to-End Trace (POST /api/incidents): Traced from Dashboard.jsx → api.js → vite.config.js proxy → requireAuth → incidents.js → Incident.js; verified every field and 401/400 error path.
Security Reviewer: Verified passwordHash (select: false), bcryptjs cost 10, JWT_SECRET startup check, and .gitignore exclusion; documented localStorage XSS trade-off and missing auth rate-limiting under Known Limitations.
Bug Hunter: Confirmed CastError maps to 400 JSON, and caught that PATCH /:id accepted empty {} bodies and INC-#### had a check-then-create race; added empty-body validation (400) on PATCH /:id.
Test Writer: Reviewed server/tests/api.test.js and added a ValidationError unit test covering errorHandler, verified with npm test (5/5 passing).


### Documented Code0 Development Activities

1. **Repository Indexing & Architecture Mapping (CodeZero Graph & Chat)**
   - **How Code0 helped**: After initializing the `client/` and `server/` workspaces, CodeZero indexed the repository and mapped route handlers, Mongoose models, and React API calls in the Code Graph so cross-file dependencies were visible before editing.
   - **Independent verification**: Verified every edge between `client/src/api.js`, `client/vite.config.js` (`/api` proxy), and `server/src/index.js` to ensure route prefixes and HTTP methods matched.
   - **Outcome**: Clean separation of concerns across `models/`, `middleware/`, `routes/`, and `components/` with zero mismatched endpoint paths.

2. **Incident Schema & Validation Design**
   - **How Code0 helped**: Assisted in designing the Mongoose `Incident` schema with enumerated severities (`SEV-1` to `SEV-4`), status transitions, automatic `incidentCode` generation, and embedded `timeline` audit events.
   - **Independent verification**: Tested invalid payloads (missing title, invalid enum values, malformed ObjectIds) against `server/src/middleware/error.js` to confirm HTTP `400` responses instead of unhandled `500` crashes.
   - **Outcome**: Reliable input validation at both Mongoose schema and Express route levels.

3. **Authentication & Security Review (CodeZero Security Reviewer)**
   - **How Code0 helped**: Reviewed `server/src/middleware/auth.js` and `server/src/routes/auth.js` for secret handling, password hashing strength, and protected route enforcement.
   - **Independent verification**: Checked that `passwordHash` is never serialized back to clients, `.env` is excluded via `.gitignore`, and expired/malformed JWTs return `401 Unauthorized`.
   - **Outcome**: Hardened JWT Bearer authentication flow with safe error messages.

4. **Debugging Vite Proxy & Express 5 Error Propagation**
   - **How Code0 helped**: Used CodeZero's Bug Hunter workflow to trace an issue where invalid MongoDB ObjectIds on `PATCH /api/incidents/:id` needed consistent `400` JSON formatting rather than raw Express HTML responses.
   - **Independent verification**: Sent malformed IDs via `curl` and the browser UI to confirm `CastError` mapping in `error.js` returned `{ error: "Invalid resource ID" }`.
   - **Outcome**: Consistent JSON error contract across all endpoints consumed by `client/src/api.js`.

5. **Unit & Contract Test Generation (CodeZero Test Writer)**
   - **How Code0 helped**: Drafted initial test cases in `server/tests/api.test.js` covering JWT middleware verification, Mongoose error normalization, and incident payload validation.
   - **Independent verification**: Ran `npm test` in `server/` and inspected each assertion to verify edge cases (missing Bearer header, invalid token, validation error formatting).
   - **Outcome**: Reproducible automated test suite runnable with zero extra test framework dependencies.

---

## Known Limitations

- **Single-Tenant Team Board**: All authenticated engineers share the same incident workspace rather than isolated multi-organization workspaces.
- **Polling Instead of WebSockets**: Incident updates appear on action or manual refresh rather than live WebSocket push notifications.
- **No External Alert Webhooks**: PagerDuty, Slack, or email notifications are out of scope for this assessment build.
