# Nsangiza Hub - Your Safe Space to Talk, Grow & Thrive

Nsangiza Hub is a Rwanda-focused support and development platform built around
two primary service areas:

1. **Psychological Support & Mental Health** - 80% product emphasis
2. **Business Counselling & Development** - professional guidance for
   entrepreneurs and growing organisations

The platform connects users with verified professionals, supports secure
appointments and communication, and provides seminars, books and educational
resources related to these two areas.

The public site includes connected home, about (`/about`) and services
(`/services`) pages that link into the relevant professional directories.
The public landing page can also display staff profiles managed by
administrators. Only published profiles are shown; no example staff identities
are seeded.

**Brand name:** always use **Nsangiza Hub**.

## Platform identity

### Psychological Support & Mental Health

- Verified mental-health professional directory
- Clinical, counselling and psychological support profiles
- Specialisation and availability filtering
- One-to-one psychological consultations
- Psycholiteracy articles and learning materials
- Psychology and wellbeing books
- Mental-health seminars and collective classes
- Private check-ins, follow-ups and secure appointment communication

Educational content must be clearly distinguished from diagnosis or treatment.
Nsangiza Hub must not claim clinical or legal certification unless the relevant
approvals have been obtained and verified.

### Business Counselling & Development

- Verified business advisor directory
- Marketing and sales guidance
- Startup feasibility and business-plan support
- Business growth and expansion
- Business management and operations
- Finance and organisational development guidance
- Entrepreneurship, management and marketing books
- Business seminars and learning materials

## User roles

| Role | Scope |
| --- | --- |
| `USER` | Discover professionals, book consultations, complete check-ins, manage appointments, access resources and communicate privately |
| `PROFESSIONAL` | Manage a public profile, verification documents, availability, consultation types, appointments, follow-ups and relevant learning content |
| `ADMIN` | Manage users, professionals, verification, appointments, seminars, books, resources, public staff profiles and platform operations |
| `SUPER_ADMIN` | Existing super-administrator capabilities |
| `MODERATOR` | Approved moderation and safeguarding responsibilities, where required |
| `SUPERVISOR` | Approved safeguarding and review responsibilities, where required |

A professional account can support one or both service categories:

- `MENTAL_HEALTH`
- `BUSINESS_ADVISORY`

Mental-health verification and business-advisor assessment are separate
workflows. A professional must not be presented as verified until the
appropriate category-specific review is complete.

## Core workflows

### Professional discovery

Users can search professional profiles by:

- Service category
- Specialisation
- Provider type
- City
- Language
- Available consultation type
- Consultation price
- Verification status

Professional profiles should contain qualifications, biography, experience,
specialisations, availability, consultation information and a clear verification
state.

### Appointment management

Users can request, confirm, reschedule or cancel an appointment. Professionals
can manage consultation statuses and follow-ups. The backend enforces valid
status transitions and ownership checks.

Supported consultation types:

- Secure chat
- Audio call
- Video call
- In-person consultation

Online calls use LiveKit where credentials are configured.

### Learning and educational content

The application provides:

- Mental-health and psychology education
- Marketing, startup and business-development learning materials
- Seminars and collective classes
- Psychology and business books
- Educational resources in supported languages

Educational content must not be presented as medical diagnosis or treatment.

### Seminars

Users can view upcoming seminars, register, view registration status and attend
online or in-person sessions. Administrators manage seminars and registrations;
professionals manage relevant seminars subject to permission.

### Payments

The payment architecture must support:

- Psychological consultations
- Business consultations
- Paid seminars
- Books and learning materials
- Pending, paid, failed and refunded transactions
- Payment verification and transaction history
- Administrative payment records

Payment providers must be configured with real provider credentials before live
transactions are enabled. Nsangiza Hub must not simulate successful payments or
display a confirmed booking as paid until provider verification succeeds.

## Architecture

```text
Browser / installed PWA
  React 19 + Vite + TypeScript
           |
           | HTTPS / REST API
           v
Express 4 API
  JWT access tokens + httpOnly refresh cookies
           |
           v
MongoDB Atlas or local MongoDB

Optional integrations:
  LiveKit - audio/video consultations
  Resend  - password-reset email
  Cloudinary - admin-managed team and resource images
```

| Component | Technology |
| --- | --- |
| Frontend | React 19, React Router 7, TanStack Query 5, Tailwind CSS 3, Radix UI |
| Backend | Node.js, Express 4, TypeScript, Zod 4 |
| Database | MongoDB, Mongoose 8 |
| Authentication | JWT access token, httpOnly refresh cookie, bcrypt password hashing |
| Calling | LiveKit server SDK and LiveKit Web SDK |
| PWA | `vite-plugin-pwa` with offline fallback and cached API strategies |
| SEO | Canonical URLs, Open Graph, JSON-LD, sitemap and robots metadata |

## Repository layout

```text
.
|-- public/                  PWA assets and offline page
|-- src/
|   |-- components/         Shared UI and navigation
|   |-- hooks/              Authentication and application hooks
|   |-- layouts/            Public, authenticated and role layouts
|   |-- pages/              Public, user, professional and admin screens
|   |-- router/             Route definitions and role guards
|   |-- services/           Frontend API clients
|   `-- i18n/               English, Kinyarwanda and French translations
|-- server/
|   |-- src/
|   |   |-- config/         Environment configuration
|   |   |-- middleware/     Authentication, security and errors
|   |   |-- models/         Mongoose models
|   |   |-- routes/         API route modules
|   |   `-- seed/           Controlled demo data
|   `-- uploads/documents/  Verification uploads
|-- render.yaml             Render API deployment blueprint
|-- vercel.json             Vercel build and SPA configuration
`-- vite.config.ts          Vite, PWA and SEO configuration
```

## Local development

Requirements:

- Node.js 20 or newer
- npm
- MongoDB running locally or MongoDB Atlas

### 1. Start the API

```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```

The API runs at `http://localhost:4000`.

To erase and rebuild the controlled demo database collections:

```bash
npm run seed:reset
```

Demo seed identities are fictional and must not be used in production.

### 2. Start the frontend

In a second terminal:

```bash
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173`.

Vite proxies `/api` and `/uploads` to `http://localhost:4000` during local
development.

## Environment variables

### Frontend

Copy `.env.example` to `.env` at the repository root.

| Variable | Local default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Empty; Vite proxy is used | API origin. Leave empty locally or set a full `/api/v1` base URL |
| `VITE_SITE_URL` | `https://nsangizahub.vercel.app` | Canonical URL and SEO metadata origin |

Only `VITE_` variables are exposed to browser code.

### Backend

Copy `server/.env.example` to `server/.env`.

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | `development`, `test` or `production` |
| `PORT` | API port; defaults to `4000` |
| `MONGODB_URI` | MongoDB connection string |
| `MONGODB_DB_NAME` | Optional database-name override |
| `JWT_ACCESS_SECRET` | Secret used to sign access tokens |
| `JWT_REFRESH_SECRET` | Secret used to sign refresh tokens |
| `JWT_ACCESS_EXPIRES_IN` | Access-token lifetime, for example `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh-token lifetime, for example `30d` |
| `CLIENT_ORIGIN` | Comma-separated CORS origin allowlist |
| `COOKIE_SAME_SITE` | Cookie SameSite policy; use `lax` locally |
| `COOKIE_SECURE` | Set to `true` for HTTPS cross-site cookies |
| `COOKIE_DOMAIN` | Optional shared-cookie domain |
| `LIVEKIT_URL` | LiveKit secure WebSocket URL |
| `LIVEKIT_API_KEY` | LiveKit server API key |
| `LIVEKIT_API_SECRET` | LiveKit server API secret |
| `RESEND_API_KEY` | Resend API key for password-reset email |
| `PASSWORD_RESET_FROM` | Verified sender address used by Resend |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account cloud name for image uploads |
| `CLOUDINARY_API_KEY` | Cloudinary API key; server-side only |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret; server-side only |
| `PUBLIC_APP_URL` | Public frontend origin used for reset links |

LiveKit, password-reset email and image uploads remain unavailable until their
credentials are configured. Add Cloudinary credentials to `server/.env` locally
and to the API service's environment in production; never add them to frontend
environment variables. The admin-only Media Library stores uploads in
Cloudinary and lets administrators reuse them for team photos and resource cover
images. Uploads accept JPG, PNG and WebP files up to 5 MB.

## Authentication and authorization

The API uses a short-lived JWT access token and an httpOnly refresh cookie.
The frontend sends the access token using
`Authorization: Bearer <token>` and refreshes it through
`/api/v1/auth/refresh`.

Authorization is enforced on both the frontend and backend:

- `requireAuth` validates the access token
- `requireRole(...)` enforces role access
- Appointment and conversation handlers verify participant ownership
- Professional and business consultation records remain private
- Mental-health documents and call notes are restricted to authorised users
- Administrative and safeguarding actions are audit logged

Role routes:

| Role | Area |
| --- | --- |
| `USER` | `/app/*` |
| `PROFESSIONAL` | `/professional/*` |
| `ADMIN` / `SUPER_ADMIN` / `MODERATOR` / `SUPERVISOR` | `/admin/*` |

## API overview

The API base path is `/api/v1`.

| Area | Main endpoints |
| --- | --- |
| Auth | Register, login, refresh, logout, password reset and current user |
| Users | Profile, onboarding, check-ins and wellbeing trends |
| Professionals | Public directories, profile details, availability and cities |
| Professional self-service | Profile, verification, appointments, clients and follow-ups |
| Matching | Service-category recommendations |
| Appointments | Request, list, reschedule, status changes and cancel |
| Conversations | Private messages, read state, reporting and LiveKit call tokens |
| Call notes | Private notes for eligible audio and video consultations |
| Resources | Mental-health and business educational content |
| Seminars | Seminar discovery, registration and administrative management |
| Books | Psychology and business learning materials |
| Payments | Provider-ready payment records and transaction history |
| Notifications | List, read and delete notifications |
| Emergency | Public emergency contact data |
| Documents | Authenticated verification-document delivery |
| Admin | Users, professionals, verification, safeguarding, resources, public staff profiles, media library, seminars, payments, analytics, audit logs and system status |

Health endpoints:

- `GET /health`
- `GET /api/v1/health`

Both report service and database status.

## Demo accounts

Run `npm run seed` or `npm run seed:reset` from `server/`, then sign in with:

| Role | Email | Password |
| --- | --- | --- |
| User | `demo@nsangiza.rw` | `Nsangiza@2026` |
| Professional | `prof@nsangiza.rw` | `Nsangiza@2026` |
| Administrator | `admin@nsangiza.rw` | `Nsangiza@2026` |
| Moderator | `moderator@nsangiza.rw` | `Nsangiza@2026` |
| Supervisor | `supervisor@nsangiza.rw` | `Nsangiza@2026` |

Demo accounts are fictional and are for development only.

## Scripts

### Frontend

Run at the repository root:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the PWA |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview the production build |

### Backend

Run in `server/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API with `tsx watch` |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Run the compiled API |
| `npm run typecheck` | Type-check without emitting output |
| `npm run seed` | Insert or update controlled demo data |
| `npm run seed:reset` | Drop seed collections and reseed demo data |

## Deployment

### MongoDB Atlas

1. Create a cluster and database user.
2. Allow the deployment provider network addresses.
3. Include the database name in the connection string.
4. Use the seed process only in controlled development environments.

### Render

`render.yaml` defines the API service:

- Root directory: `server`
- Build: `npm install && npm run build`
- Start: `npm run start`
- Health check: `/health`

Set MongoDB, JWT, LiveKit and Resend variables in the Render dashboard.

### Vercel

`vercel.json` defines the Vite build and SPA rewrite.

| Variable | Example |
| --- | --- |
| `VITE_API_BASE_URL` | `https://nsangiza-hub.onrender.com/api/v1` |
| `VITE_SITE_URL` | `https://nsangizahub.vercel.app` |

Ensure `CLIENT_ORIGIN` on the API includes every deployed frontend origin.

## Security and privacy

- Passwords are hashed with bcrypt
- Access and refresh tokens use separate secrets
- Refresh tokens are stored in httpOnly cookies
- Sensitive API routes enforce role and ownership checks
- Mental-health assessments and call notes remain private
- Verification documents are served only through the authenticated document route
- Security headers, CORS allowlisting and authentication rate limits are enabled
- Retention, deletion and safeguarding procedures must be reviewed before
  production handling of real sensitive data

## Production configuration required

- Live MongoDB production credentials
- Long-lived secret values for access and refresh tokens
- LiveKit credentials for audio and video consultations
- Resend credentials for password reset email
- A verified payment provider and provider credentials
- A real payment confirmation and refund workflow
- Persistent verification-document storage
- Clinically, legally and ethically reviewed emergency and safeguarding
  procedures
- Verified professional and business-advisor qualification requirements

## Scope rule

Only features that directly support Psychological Support & Mental Health or
Business Counselling & Development should remain in the product. Seminars,
books, educational resources, professional communication, appointments,
payments and administrative controls support this scope and should remain.

Generic social networking, unrelated marketplace categories and unrelated
services should not be presented as part of Nsangiza Hub.

## Verification status

The following checks have been executed in the current environment:

- Frontend production build: passed
- Backend production build: passed
- Frontend unit tests: passed
- Backend unit tests: passed
- LiveKit call-window unit tests: passed
- Verification-document signature unit tests: passed
- Production seed guard: enabled for `NODE_ENV=production`
- Community/social routes and seed models: removed from active navigation and seed data
- Deployed DNS and database-backed smoke tests: not executable from this environment
  because external DNS could not resolve and no local MongoDB executable was available

Database-backed registration, login, appointments, verification, seminars,
payment history, file access and administrator workflows require a running
MongoDB instance and credentials. LiveKit, Resend and a payment provider also
require deployed credentials before they can be considered live integrations.

An isolated database integration suite is available at
`server/src/__tests__/integration.test.ts`. Set `TEST_MONGODB_URI` to a dedicated
test database and run `npm run test:integration` from `server/`. The suite drops
only the test database and must never be pointed at production.
