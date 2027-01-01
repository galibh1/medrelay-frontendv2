# MedRelay — Emergency Ambulance Dispatch System

MedRelay is a full-stack ambulance dispatch management platform that connects patients, ambulance drivers and administrators through a centralized emergency response workflow.

The platform supports emergency requests, location-based ambulance matching, trip tracking, hospital coordination and online payment processing.

> MedRelay is an educational simulation. It cannot dispatch real emergency services. All online payments use Stripe Sandbox.

## Live Project

| Resource | Link |
|---|---|
| Live Website | [MedRelay](https://medrelay-frontendv2.vercel.app) |
| Frontend Repository | [GitHub](https://github.com/galibh1/medrelay-frontendv2) |
| Backend Repository | [GitHub](https://github.com/galibh1/medrelay-backend) |
| Backend API | [Live Server](https://medrelay-backend.vercel.app) |
| API Documentation | [Postman](https://www.postman.com/galib-8590481/medrelay-public-api-documentation/documentation/44251777-7866ac2c-9506-4d86-8899-df09322aedff) |

[Backend health](https://medrelay-backend.vercel.app/api/v1/health) · [Sign in](https://medrelay-frontendv2.vercel.app/login)

## Quick evaluation

Use three browser profiles so the roles keep separate sessions. Open **Sign in** and choose the Patient and Driver demo buttons in different profiles. Use the email and password form for the administrator. Keep the evaluator password private.

Use fictional information throughout. A test record created against the hosted API may be visible to other demo users. For a real emergency in Bangladesh, call 999.

## Key Features

### Patient Dashboard

- Patient registration and authentication
- Email verification and password recovery
- Multi-step emergency request form
- Pickup selection by map pin, browser location or manual coordinates
- Emergency request history
- Trip progress and status timeline
- Invoice management
- Stripe Sandbox checkout and payment verification
- Profile and password management

### Driver Dashboard

- Driver availability management
- GPS location updates
- Dispatch assignment management
- Assignment acceptance and rejection
- Trip status progression
- Destination hospital selection
- Completed trip history
- Profile management

### Administrator Dashboard

- Dashboard statistics and charts
- Emergency prioritization
- Distance-based ambulance recommendations
- Ambulance dispatch management
- Driver and ambulance management
- Hospital management
- User access management
- Payment monitoring
- Audit logs and activity history

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| Next.js 16 | React application framework |
| React 19 | Component-based user interface |
| TypeScript | Type safety |
| Tailwind CSS 4 | Responsive styling |
| TanStack Query | Server state and caching |
| TanStack Form | Form management |
| Zustand | Client-side state management |
| Zod | Input validation |
| Base UI | Accessible button primitives |
| Leaflet and OpenStreetMap | Interactive pickup and position maps |
| Recharts | Dashboard analytics |
| Lucide React | Interface icons |
| Sonner | Toast notifications |
| Biome | Code quality and formatting |

### Backend and Infrastructure

- Node.js and Express.js
- PostgreSQL with Neon
- Prisma ORM
- JWT authentication
- Upstash Redis
- Stripe Sandbox
- Vercel

## Architecture

1. The App Router renders public pages and role workspaces. `src/proxy.ts` checks for session cookies before protected navigation. The server page in `src/app/[role]/[[...slug]]/page.tsx` checks the current user and role.
2. Client components use TanStack Query for remote data. The request wizard uses TanStack Form, Zod and Zustand. Emergency filters and sorting are stored in the URL. Administrative lists also support search where available.
3. The browser calls same-origin `/api` routes. The Next.js handler in `src/app/api/[...path]/route.ts` forwards allowed calls to Express and handles HTTP-only cookies. The backend enforces permissions and stores operational records.
4. The patient follows a hosted Stripe test checkout. On return, MedRelay checks the payment through the backend. The redirect alone does not establish that the invoice is paid.

## Application Workflow

1. A patient submits an emergency request.
2. An administrator reviews the request and assigns a priority.
3. The system recommends eligible nearby ambulance crews.
4. The administrator dispatches an ambulance.
5. The driver accepts the assignment.
6. The driver updates the trip through pickup and hospital arrival.
7. The completed trip generates an invoice.
8. The patient completes payment through Stripe Checkout.
9. The application verifies the payment and updates the invoice.

## Trip Lifecycle

| Stage | Status |
|---|---|
| 1 | ASSIGNED |
| 2 | EN_ROUTE_TO_PICKUP |
| 3 | ARRIVED_AT_PICKUP |
| 4 | PATIENT_PICKED_UP |
| 5 | EN_ROUTE_TO_HOSPITAL |
| 6 | ARRIVED_AT_HOSPITAL |
| 7 | COMPLETED |

## Getting Started

### Prerequisites

- Node.js 24 recommended
- npm
- Git
- A running MedRelay backend

### Installation

Clone the repository.

```bash
git clone https://github.com/galibh1/medrelay-frontendv2.git
cd medrelay-frontendv2
```

Install dependencies.

```bash
npm ci
```

### Environment Configuration

Create a `.env.local` file in the project root.

```env
API_URL=https://medrelay-backend.vercel.app/api/v1

DEMO_PATIENT_EMAIL=
DEMO_PATIENT_PASSWORD=

DEMO_DRIVER_EMAIL=
DEMO_DRIVER_PASSWORD=
```

Demo credentials are optional and should belong to dedicated test accounts. Keep all credentials server-side and exclude local environment files from version control.

Administrator access requires authorized credentials.

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run typecheck
npm run lint
npm run build
npm start
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Generate a production build |
| `npm start` | Start the production server |
| `npm run lint` | Run Biome lint checks |
| `npm run typecheck` | Validate TypeScript types |

## Project Structure

```text
src/
├── app/
│   ├── [role]/
│   ├── api/
│   ├── payment/
│   ├── login/
│   ├── register/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/
│   ├── account.tsx
│   ├── workspace.tsx
│   ├── overview.tsx
│   ├── request.tsx
│   ├── payment.tsx
│   └── records.tsx
├── lib/
│   ├── api.ts
│   ├── server.ts
│   ├── menu.ts
│   └── utils.ts
└── proxy.ts
```

## Demo Access

Open the live website and select **Sign in**.

- **Patient** — Explore emergency requests, trips and payments.
- **Driver** — Explore availability, assignments and trip management.
- **Administrator** — Sign in manually using authorized credentials.

Use fictional information when testing the application.

## Testing Ambulance Dispatch

Use the following sample coordinates to demonstrate nearby ambulance matching.

| Location | Latitude | Longitude |
|---|---|---|
| Patient pickup | 23.815100 | 90.425500 |
| Driver position | 23.816000 | 90.426000 |

The driver must be available and have a recent GPS update. Update the driver position within five minutes of matching and select a compatible ambulance type.

## Stripe Sandbox Testing

The application supports Stripe test payments.

| Field | Test Value |
|---|---|
| Card number | 4242 4242 4242 4242 |
| Expiration | Any future date |
| CVC | 123 |
| ZIP code | 12345 |

Use these details exclusively in Stripe test mode. Never enter real payment information.

The application verifies payment status against the backend before displaying a successful payment confirmation.

## Security

- Role-based protected routes
- HTTP-only authentication cookies
- Server-side API proxy
- Session renewal
- Input and schema validation
- Restricted Stripe checkout destinations
- Backend payment verification
- Environment-based credential management

## Deployment

The frontend and backend are deployed separately on Vercel.

To deploy the frontend, import the GitHub repository into Vercel, configure the required environment variables and deploy the main branch.

Set the frontend project’s `API_URL` to the API base including `/api/v1`. Set the four demo variables above on the server for the two shortcuts. Redeploy after changing environment variables. Never prefix credentials with `NEXT_PUBLIC_`.

For the hosted backend, set `CLIENT_URL` and `PAYMENT_RETURN_ORIGIN` to `https://medrelay-frontendv2.vercel.app` and `SERVER_URL` to `https://medrelay-backend.vercel.app`. Configure Stripe test secrets only on the backend. After deployment, test both `/payment/success` and `/payment/cancel`.

## Known limitations and recovery

- The administrator signs in manually. Only Patient and Driver have public demo buttons.
- Browser location requires permission. If unavailable, place a pin or expand **Enter coordinates manually**. Map tiles require network access.
- If no crew appears, update the demo driver's position, check availability and ambulance type, then refresh distances.
- If a request times out, check **Emergencies** before resubmitting. If checkout is interrupted, check **Payments** and the matching trip before retrying. The original tab holds the last checkout reference.
- This simulation uses polling on selected lists. Updates can take several seconds.

## Author

**Galib Hasan**

[GitHub Profile](https://github.com/galibh1)

---

Developed as an educational full-stack healthcare management project.
