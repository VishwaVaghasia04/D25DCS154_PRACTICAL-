# SwiftParcel — Courier Booking & Tracking System

**Subject:** ITUE301 – Advanced Web Development Frameworks (Set A)  
**Student:** Vishwa Vaghasiya (`D25DCS154`)  
**Branch:** B.Tech Computer Science and Engineering  
**Institute / University:** DEPSTAR, CHARUSAT  
**GitHub Repository:** https://github.com/VishwaVaghasia04/D25DCS154_PRACTICAL-

---

## 1. Project Overview

SwiftParcel is a full-stack courier booking, hub management, and parcel tracking platform built with React, Vite, Node.js, Express.js, and local MongoDB/Mongoose. Customers can register, sign in with JWT-backed sessions, calculate real-time parcel charges, book dispatches from operational hubs, filter shipments locally, and cancel booked parcels. Authorized agents manage sequential parcel status transitions and hub availability through a lazy-loaded Agent Panel.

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
- **Backend:** Node.js, Express.js, MongoDB Community Server 9.0 (local), Mongoose 8, bcrypt, jsonwebtoken, dotenv, cors, node-cache, Node.js EventEmitter

## 4. Folder Structure

```text
SwiftParcel/
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/ (LoadingSpinner.jsx, NavBar.jsx, ParcelCard.jsx, ProtectedRoute.jsx, StatusBadge.jsx)
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/ (AgentPanel.jsx, BookParcelPage.jsx, LoginPage.jsx, MyParcelsPage.jsx, RegisterPage.jsx)
│   │   ├── services/api.js
│   │   ├── App.jsx, index.css, main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/db.js
│   ├── controllers/ (authController.js, hubController.js, parcelController.js)
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/ (authGuard.js, authorize.js, errorHandler.js, notFound.js, requestLogger.js, validateParcel.js)
│   ├── models/ (Customer.js, Hub.js, Parcel.js)
│   ├── routes/ (authRoutes.js, hubRoutes.js, parcelRoutes.js)
│   ├── scripts/ (createAgent.js, seedHubs.js)
│   ├── tests/unit.test.js
│   ├── utils/ (calculateCharge.js, generateTrackingId.js)
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── docs/screenshots/
├── postman/SwiftParcel.postman_collection.json
├── report/
│   ├── D25DCS154_SetA_Report.html
│   └── D25DCS154_SetA_Report.pdf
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

1. Install **MongoDB Community Server** and **MongoDB Shell (`mongosh`)** on Windows 11:
   ```powershell
   winget install --id MongoDB.Server -e --accept-package-agreements --accept-source-agreements
   winget install --id MongoDB.Shell -e --accept-package-agreements --accept-source-agreements
   ```
2. Start local MongoDB on `127.0.0.1:27017` (via Windows `MongoDB` service or `mongod.exe --dbpath <path> --bind_ip 127.0.0.1 --port 27017`).

## 7. Environment Variables

Create `.env` files locally from `.env.example` (excluded from Git via `.gitignore`):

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

## 8. Hub Seeding & Startup Commands

```powershell
# Seed hubs (Ahmedabad Central 380001, Surat Hub 395003, Vadodara Hub 390001 inactive)
cd C:\Users\91942\Desktop\Vishwa\SwiftParcel\backend
node scripts/seedHubs.js

# Start backend
node server.js
# or: npm start

# Start frontend (new terminal)
cd C:\Users\91942\Desktop\Vishwa\SwiftParcel\frontend
npm.cmd run dev
```

*(Optional agent creation via `node scripts/createAgent.js` using `AGENT_NAME`, `AGENT_EMAIL`, `AGENT_PASSWORD` environment variables or interactive prompts.)*

## 9. REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register a customer (role forced to `customer`, bcrypt password hash) |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials and issue a 1-hour JWT |
| `GET` | `/api/v1/hubs` | Public | List hubs (`node-cache` TTL 60s, `X-Cache: MISS/HIT`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent / Admin | Update hub fields/operational status and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Validate booking, verify operational hub, calculate charge, emit `parcel-booked`, return `201` |
| `GET` | `/api/v1/parcels/my` | Customer | List authenticated customer's parcels newest first with populated origin hub |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only | Cancel a `booked` parcel owned by `req.user.id` |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent / Admin | Advance parcel sequentially along `booked -> in-transit -> out-for-delivery -> delivered` |

## 10. Authentication, Schemas & Charge Calculation

- **Auth:** `bcrypt` hashing + `jsonwebtoken` (`expiresIn: '1h'`, payload `{ id, role }`). `authGuard` returns `401`; `authorize(...roles)` returns `403`.
- **Schemas:** `Customer`, `Hub` (6-digit pincode regex `/^\d{6}$/`), `Parcel` (weight `0.1–30`, compound index `{ customerId: 1, createdAt: -1 }`).
- **Charge:** `Math.round((50 + 20 * weightKg) * multiplier)` (`standard` = `1`, `express` = `1.5`). Example: `2 kg` Express = `₹135`.
- **Richardson Maturity Model:** **Level 2** — resource-based URIs, HTTP verbs (`GET`, `POST`, `PATCH`), and explicit HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia controls.

## 11. Lazy-Loading Bundle Comparison (`vite build`)

Measured directly from production builds (`npm.cmd run build`):

| Build Mode | Main JS Bundle | Main JS (gzip) | Separate `AgentPanel` Chunk | CSS Bundle |
|---|---|---|---|---|
| Before `React.lazy` | `310.02 kB` (`index-CZbp_kA-.js`) | `94.58 kB` | None (`0 kB`) | `12.98 kB` |
| After `React.lazy` | `305.08 kB` (`index-DUocwPyA.js`) | `93.87 kB` | `6.38 kB` (`2.34 kB` gzip, `AgentPanel-DzMxnE6o.js`) | `12.98 kB` |

Verified with Chrome CDP Slow 3G network emulation (`400 kbps`, `400 ms` RTT): `AgentPanel-DzMxnE6o.js` is not requested on initial load (`0` requests) and downloads on demand only when `/agent` opens.

## 12. Actual `node-cache` Measurements (`GET /api/v1/hubs`)

Measured against local MongoDB 9.0 (`127.0.0.1:27017/swiftparcel`) across 3 invalidation/read cycles (`hubs:all`, TTL `60s`):

| Type | Request 1 | Request 2 | Request 3 | Average |
|---|---|---|---|---|
| `X-Cache: MISS` (MongoDB query) | `5.77 ms` | `9.18 ms` | `3.12 ms` | **`6.02 ms`** |
| `X-Cache: HIT` (in-memory cache) | `1.56 ms` | `1.23 ms` | `1.11 ms` | **`1.30 ms`** |

Cache hits are **4.63× faster** on average because `node-cache` serves the serialized array directly from Node.js heap memory without MongoDB round-trip or BSON deserialization.

## 13. EventEmitter Asynchronous Notification Evidence

`backend/events/parcelEvents.js` shares one `EventEmitter` instance, and `backend/listeners/notificationListener.js` registers the `parcel-booked` listener once at startup. Actual backend console output:

```text
[NOTIFY] start | 2026-12-08T10:09:40.859Z | trackingId=SP1796724580854279712 | to=customer1_1796724580231@swiftparcel.test | destination=Mumbai
[POST] /api/v1/parcels 201 7.53 ms
...
[NOTIFY] done | 2026-12-08T10:09:42.874Z | trackingId=SP1796724580854279712 | SMS dispatched
```

`POST /api/v1/parcels` returned HTTP `201` in **`7.53 ms`**, while the 2-second SMS simulation completed asynchronously **`2,015 ms`** later.

## 14. Scaling Analysis

Both `node-cache` and Node.js `EventEmitter` operate in-memory within a single Node.js process. In a horizontally scaled multi-instance architecture, instance-local caching causes stale reads when another instance updates a hub, and in-process events cannot be consumed by external worker pools. Replacing `node-cache` with a shared **Redis** cache and `EventEmitter` with **RabbitMQ** or **Redis Streams** preserves stateless API servers, enforces cluster-wide cache invalidation, and guarantees durable asynchronous event processing.

## 15. Screenshots & Evidence (`screenshots/` and `docs/screenshots/`)

**User Browser Outputs (`screenshots/`):**
- `Screenshot 2026-12-08 152940.png` — Login page UI
- `Screenshot 2026-12-08 154406.png` — My Parcels empty state after login
- `Screenshot 2026-12-08 154443.png` — Book Parcel live Standard calculation (2 kg = ₹90)
- `Screenshot 2026-12-08 154518.png` — Express parcel booking success (2 kg = ₹135) with tracking ID
- `Screenshot 2026-12-08 154546.png` — My Parcels showing booked Express parcel card and Cancel action

**Verification & Benchmark Captures (`docs/screenshots/`):**

1. [01_my_parcels.png](docs/screenshots/01_my_parcels.png) — My Parcels page with ParcelCards, `EXPRESS` tag, status badges, and local filter
2. [02_booking_http201_tracking.png](docs/screenshots/02_booking_http201_tracking.png) — Successful parcel booking showing `₹135` charge and generated tracking ID
3. [03_error_400_409.png](docs/screenshots/03_error_400_409.png) — HTTP `400` validation error for non-operational `Vadodara Hub`
4. [04_production_build_lazy_chunk.png](docs/screenshots/04_production_build_lazy_chunk.png) — Vite production build showing `AgentPanel-DzMxnE6o.js` (`6.38 kB`)
5. [05_devtools_slow3g_lazy_network.png](docs/screenshots/05_devtools_slow3g_lazy_network.png) — Slow 3G CDP network trace proving on-demand lazy chunk download
6. [06_cache_miss_hit_headers.png](docs/screenshots/06_cache_miss_hit_headers.png) — `GET /api/v1/hubs` response headers showing `X-Cache: MISS` and `X-Cache: HIT`
7. [07_eventemitter_async_logs.png](docs/screenshots/07_eventemitter_async_logs.png) — Backend terminal logs showing `POST 201` before `[NOTIFY] done`
8. [08_mongodb_parcel_document.png](docs/screenshots/08_mongodb_parcel_document.png) — Saved `Parcel` document in local `swiftparcel.parcels`

## 16. Known Limitations

- `node-cache` and `EventEmitter` are single-process in-memory implementations suited to single-node practical execution; production horizontal scaling requires Redis and a distributed message broker.
- Local MongoDB Community Server 9.0 runs as a user-space daemon (`mongod.exe --dbpath C:\Users\91942\mongodb-data`) rather than a Windows Service because Windows Service registration requires Administrator elevation.
