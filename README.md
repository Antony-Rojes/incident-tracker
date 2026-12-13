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
  - Delete resolved or duplicate incidents.
- **Live Search, Filtering & Operational Metrics**:
  - Real-time keyword search across incident code, title, service, and assignee.
  - Server-side filtering by status and severity.
  - Summary counters for total, open, critical active (`SEV-1`/`SEV-2`), and resolved incidents.
- **Validation & Centralized Error Handling**:
  - Mongoose schema validation, Express middleware error mapping (`ValidationError`, `CastError`, duplicate key `11000`, invalid JWT), empty-update guard on `PATCH`, and clean JSON error responses.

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
├── docs/                          # Application & CodeZero screenshots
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
git clone https://github.com/Antony-Rojes/incident-tracker.git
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

## Demo Video & Screenshots

- **Demo Video:** [Watch Walkthrough Video](https://drive.google.com/file/d/1o_zT1T0IK8q_kdJFZw0zAwyl7G7UqmTB/view?usp=sharing)

### Login & Registration
![Login Screen](docs/login.png)

### Incident Dashboard & Audit Timeline
![Dashboard](docs/dashboard.png)

### Create Incident Modal
![Create Incident Modal](docs/create-modal.png)

### CodeZero (Code0) Analysis in VS Code
![CodeZero Workspace](docs/code0-workspace.png)

---

## AI Development Experience (Code0 / CodeZero)

During development, the **CodeZero (Code0)** VS Code extension (`frigga.code0`) was used to index the repository, trace cross-layer request flows, audit authentication security, uncover edge-case bugs, and expand unit test coverage.

### Documented Code0 Development Activities

1. **End-to-End Flow Trace (`POST /api/incidents`)**
   - **How Code0 helped**: Indexed `client/` and `server/` and traced `POST /api/incidents` end-to-end from `client/src/components/Dashboard.jsx` (`handleCreate`) → `client/src/api.js` (`Bearer` header attachment) → `client/vite.config.js` (`/api` proxy to `localhost:5000`) → `server/src/index.js` (`requireAuth`) → `server/src/routes/incidents.js` → `server/src/models/Incident.js`.
   - **Independent verification**: Verified field names (`title`, `service`, `environment`, `severity`, `assignee`, `description`), `201 Created` response shape, and error banner propagation on `400`/`401` responses in the running app.
   - **Outcome**: Confirmed seamless client-to-database contract alignment across all 7 involved files.

2. **Authentication & Security Review (`Security Reviewer` Specialist)**
   - **How Code0 helped**: Audited `server/src/middleware/auth.js`, `server/src/routes/auth.js`, `server/src/models/User.js`, and `.gitignore` for JWT secret handling, password hashing, and secret exposure risks.
   - **Independent verification**: Confirmed `JWT_SECRET` is loaded strictly from `process.env` with a startup guard in `server/src/index.js`, `passwordHash` uses `bcryptjs` (cost 10) with `select: false`, and `.gitignore` excludes `server/.env`. Noted the specialist's findings on `localStorage` XSS trade-offs and missing auth rate-limiting under Known Limitations.
   - **Outcome**: Validated zero leaked secrets in Git and documented concrete production hardening steps.

3. **Edge-Case & Error Handling Audit (`Bug Hunter` Specialist)**
   - **How Code0 helped**: Analyzed `server/src/middleware/error.js` and `server/src/routes/incidents.js` for malformed MongoDB ObjectIds, empty update payloads, and `incidentCode` uniqueness races.
   - **Independent verification**: Confirmed malformed ObjectIds trigger Mongoose `CastError` and return `400 Invalid resource ID format`. Verified that `PATCH /api/incidents/:id` previously accepted empty `{}` bodies and returned `200`, so added explicit empty-payload validation returning `400 Provide at least one field to update`.
   - **Outcome**: Prevented silent no-op updates on `PATCH` and ensured consistent JSON error contracts across all routes.

4. **Unit Test Coverage Expansion (`Test Writer` Specialist)**
   - **How Code0 helped**: Reviewed `server/tests/api.test.js` and identified untested branches in `errorHandler`, recommending coverage for Mongoose `ValidationError`.
   - **Independent verification**: Added a `ValidationError` unit test to `server/tests/api.test.js` and ran `npm test` in `server/` to verify all 5 automated tests pass cleanly.
   - **Outcome**: Reproducible automated test suite using Node's built-in `node:test` runner with zero external test dependencies.

---

## Known Limitations

- **Single-Tenant Team Board**: All authenticated engineers share the same incident workspace rather than isolated multi-organization workspaces.
- **Polling Instead of WebSockets**: Incident updates appear on action or manual refresh rather than live WebSocket push notifications.
- **Client Token Storage & Auth Hardening**: JWTs are stored in `localStorage` for SPA simplicity and `/api/auth` routes do not yet enforce rate-limiting or refresh-token rotation (recommended for production deployment).
- **No External Alert Webhooks**: PagerDuty, Slack, or email notifications are out of scope for this assessment build.