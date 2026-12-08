# SwiftParcel — Courier Booking & Tracking System

**Subject:** ITUE301 – Advanced Web Development Frameworks (Set A)  
**Student:** Vishwa Vaghasiya (`D25DCS154`)  
**Branch:** B.Tech Computer Science and Engineering  
**Institute / University:** DEPSTAR, CHARUSAT  
**GitHub Repository:** https://github.com/VishwaVaghasia04/D25DCS154_PRACTICAL-

---

## 1. Project Overview

SwiftParcel is a full-stack courier booking, hub management, and parcel tracking platform built with React, Vite, Node.js, Express.js, and MongoDB/Mongoose. Customers can register, sign in with JWT-backed sessions, calculate real-time parcel charges, book dispatches from operational hubs, filter their shipments locally, and cancel booked parcels. Authorized agents manage sequential parcel status transitions and hub availability through a lazy-loaded Agent Panel.

## 2. Examination Details

| Field | Value |
|---|---|
| Subject | ITUE301 – Advanced Web Development Frameworks |
| Set | Set A |
| Student Name | Vishwa Vaghasiya |
| Roll Number | D25DCS154 |
| Branch | B.Tech Computer Science and Engineering |
| Institute | DEPSTAR, CHARUSAT |

## 3. Technologies Used

- **Frontend:** React 19, Vite 6, JavaScript (ES Modules), React Router DOM 7, React Context API (`useState`, `useEffect`), Fetch API, Lucide React, CSS Variables
- **Backend:** Node.js, Express.js, MongoDB Community Server (local), Mongoose, bcrypt, jsonwebtoken, dotenv, cors, node-cache, Node.js EventEmitter

## 4. Folder Structure

```text
SwiftParcel/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── scripts/
│   │   ├── createAgent.js
│   │   └── seedHubs.js
│   ├── tests/
│   │   └── unit.test.js
│   ├── utils/
│   │   ├── calculateCharge.js
│   │   └── generateTrackingId.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── postman/
│   └── SwiftParcel.postman_collection.json
├── screenshots/
├── report/
├── .gitignore
└── README.md
```

## 5. Installation

```powershell
# Backend dependencies
cd C:\Users\91942\Desktop\Vishwa\SwiftParcel\backend
npm.cmd install

# Frontend dependencies
cd C:\Users\91942\Desktop\Vishwa\SwiftParcel\frontend
npm.cmd install
```

## 6. Local MongoDB Community Server Setup

1. Install **MongoDB Community Server** and **MongoDB Shell (`mongosh`)** on Windows 11 (with MongoDB registered as a Windows Service):
   ```powershell
   winget install --id MongoDB.Server -e --accept-package-agreements --accept-source-agreements
   winget install --id MongoDB.Shell -e --accept-package-agreements --accept-source-agreements
   ```
2. Verify the service and local database connection:
   ```powershell
   Get-Service MongoDB
   mongosh "mongodb://127.0.0.1:27017/swiftparcel" --eval "db.runCommand({ ping: 1 })"
   ```

## 7. Environment Variables

Copy the example templates to `.env` locally (never commit `.env` files):

**`backend/.env`**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=<your_generated_random_secret>
```

**`frontend/.env`**
```env
VITE_API_URL=http://localhost:5000
```

## 8. Hub Seeding

Seeds `Ahmedabad Central (380001, operational)`, `Surat Hub (395003, operational)`, and `Vadodara Hub (390001, non-operational)` safely without duplicates:

```powershell
cd C:\Users\91942\Desktop\Vishwa\SwiftParcel\backend
node scripts/seedHubs.js
```

## 9. Agent Creation

Create an agent account securely via environment variables or interactive prompts (never hardcoded in source code):

```powershell
cd C:\Users\91942\Desktop\Vishwa\SwiftParcel\backend
$env:AGENT_NAME="Hub Agent"
$env:AGENT_EMAIL="agent@swiftparcel.local"
$env:AGENT_PASSWORD="<secure_password>"
node scripts/createAgent.js
```

## 10. Backend Startup

```powershell
cd C:\Users\91942\Desktop\Vishwa\SwiftParcel\backend
npm start
# or: node server.js
```

## 11. Frontend Startup

```powershell
cd C:\Users\91942\Desktop\Vishwa\SwiftParcel\frontend
npm.cmd run dev
```

## 12. REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (role forced to `customer`, password hashed with bcrypt) |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials and issue a 1-hour JWT |
| `GET` | `/api/v1/hubs` | Public | List dispatch hubs (`node-cache` TTL 60s, `X-Cache: MISS/HIT`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent / Admin | Update hub fields/operational status and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Validate booking, verify operational hub, calculate charge, emit `parcel-booked`, return `201` |
| `GET` | `/api/v1/parcels/my` | Customer | List authenticated customer's parcels sorted newest first with populated origin hub |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only | Cancel a `booked` parcel owned by `req.user.id` |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent / Admin | Advance parcel sequentially along `booked -> in-transit -> out-for-delivery -> delivered` |

## 13. Authentication & Authorization

- Passwords are hashed using `bcrypt` (cost factor `10`) and excluded from queries by default (`select: false`).
- `POST /api/v1/auth/login` verifies credentials with `bcrypt.compare()` and signs a JWT containing `{ id, role }` with `expiresIn: '1h'`.
- `authGuard` validates `Authorization: Bearer <token>` and populates `req.user = { id, role }`, returning `401` on missing/invalid/expired tokens.
- `authorize(...roles)` enforces role-based access control and returns `403` for unauthorized roles.
- Frontend `AuthContext` persists `{ customer, token, role }` safely in `localStorage` and logs out automatically on `401` responses.

## 14. Database Schemas

- **Customer:** `name` (required), `email` (required, unique, lowercase, regex), `password` (required, `select: false`), `phone`, `role` (`customer | agent | admin`, default `customer`), `timestamps: true`.
- **Hub:** `name` (required, unique), `city` (required), `pincode` (required, 6-digit regex `/^\d{6}$/`), `isOperational` (Boolean, default `true`), `timestamps: true`.
- **Parcel:** `trackingId` (required, unique), `customerId` (ref `Customer`), `originHubId` (ref `Hub`), `destinationCity` (required), `weightKg` (`0.1`–`30`), `serviceType` (`standard | express`), `charge`, `status` (`booked | in-transit | out-for-delivery | delivered | cancelled`), `timestamps: true`, and compound index `{ customerId: 1, createdAt: -1 }`.

## 15. Charge Calculation

`charge = Math.round((50 + 20 * weightKg) * multiplier)`

- `standard` multiplier = `1`
- `express` multiplier = `1.5`
- Example (`2 kg`, `express`): `Math.round((50 + 20 * 2) * 1.5) = Math.round(90 * 1.5) = ₹135`.
- Calculated identically during render in `BookParcelPage.jsx` and authoritatively on the server in `utils/calculateCharge.js` (client-sent charges are ignored).

## 16. Richardson Maturity Model Level

**Level 2 (HTTP Verbs + Resource URIs + Status Codes):** SwiftParcel exposes resource-oriented URIs (`/api/v1/hubs`, `/api/v1/parcels/:id/cancel`), uses appropriate HTTP methods (`GET`, `POST`, `PATCH`), and returns semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without full HATEOAS hypermedia links (Level 3).

## 17. Lazy-Loading Bundle Comparison (`vite build`)

Measured from real production builds (`npm.cmd run build`) before and after converting `AgentPanel` to `React.lazy(() => import('./pages/AgentPanel.jsx'))` with `<Suspense fallback={<LoadingSpinner label="Loading agent tools…" />}>`:

| Build Mode | Main JS Bundle | Main JS (gzip) | Separate `AgentPanel` Chunk | CSS Bundle |
|---|---|---|---|---|
| Before `React.lazy` | `310.02 kB` (`index-CZbp_kA-.js`) | `94.58 kB` | None (`0 kB`) | `12.98 kB` |
| After `React.lazy` | `305.08 kB` (`index-DUocwPyA.js`) | `93.87 kB` | `6.38 kB` (`2.34 kB` gzip, `AgentPanel-DzMxnE6o.js`) | `12.98 kB` |

## 18–20. `node-cache` Implementation & Measurements

- `GET /api/v1/hubs` checks `hubCache.get('hubs:all')` (`stdTTL: 60`).
- On cache miss, MongoDB is queried, the result is cached for 60 seconds, and `X-Cache: MISS` is returned.
- Subsequent requests within 60 seconds return `X-Cache: HIT` directly from memory.
- `PATCH /api/v1/hubs/:id` calls `hubCache.del('hubs:all')` so the next `GET` refreshes from MongoDB (`X-Cache: MISS`).

| Type | Request 1 | Request 2 | Request 3 | Average |
|---|---|---|---|---|
| `MISS` | *Pending local MongoDB* | *Pending local MongoDB* | *Pending local MongoDB* | *Pending* |
| `HIT` | *Pending local MongoDB* | *Pending local MongoDB* | *Pending local MongoDB* | *Pending* |

*(Live timing values will be populated once local MongoDB Community Server finishes installing and live `GET /api/v1/hubs` probes are recorded.)*

## 21–22. EventEmitter & Asynchronous Notifications

- `backend/events/parcelEvents.js` exports one shared `EventEmitter` instance.
- `backend/listeners/notificationListener.js` registers the `parcel-booked` listener once at server startup (`server.js`), logs `[NOTIFY] start` with ISO timestamp, awaits a 2-second simulated SMS delay, logs `[NOTIFY] done`, and catches any listener errors.
- `createParcel` emits `parcel-booked` without `await`, allowing `POST /api/v1/parcels` to return HTTP `201` immediately before `[NOTIFY] done` completes.

## 23. Scaling Analysis

`node-cache` and Node.js `EventEmitter` are both process-local in memory. In a horizontally scaled deployment with multiple backend instances behind a load balancer, each instance would maintain separate cache entries (causing stale reads after a hub update on another node) and isolated event listeners. Moving shared caching to **Redis** and distributed event dispatch to **RabbitMQ** or **Redis Streams** keeps application servers stateless and ensures consistent cache invalidation and reliable background job delivery across all replicas.

## 24. Verification & Screenshots

- Backend unit tests (`node --test tests/unit.test.js`): **6/6 passing** (charge formula, tracking ID uniqueness, `validateParcel`, `authGuard`/`authorize`, `errorHandler`/`notFound`, non-blocking `parcel-booked` EventEmitter).
- Express middleware HTTP smoke tests: verified `200`, `400`, `401`, `403`, `404` and `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` logging.
- Live MongoDB CRUD tests, Postman cache measurements, browser screenshots, and `report/D25DCS154_SetA_Report.pdf` will be finalized once local MongoDB Community Server is running.

## 25. Known Limitations

- Live database persistence, Postman `X-Cache` timings, and end-to-end browser screenshots require local MongoDB Community Server (`mongodb://127.0.0.1:27017/swiftparcel`) to be running on port `27017`.
