<div align="center">

# ResQConnect

**A community animal rescue platform connecting citizens, volunteers, and NGOs.**

[Features](#features) · [Screenshots](#screenshots) · [Architecture](#architecture) · [Setup](#getting-started)

</div>

ResQConnect brings animal rescue reports and response coordination into one web application. Citizens can report cases and follow their status, volunteers can review nearby requests, and NGO teams can coordinate rescue operations. The project includes a React client and an Express API backed by MySQL.

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Technology](#technology)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Project structure](#project-structure)
- [Integrations and limitations](#integrations-and-limitations)

## Features

- Account registration and login for citizens, volunteers, and NGOs
- Animal rescue reporting with location and image uploads
- Rescue case listings, detail pages, and status tracking
- Volunteer dashboards and rescue assignment workflows
- NGO dashboards, volunteer coordination, donation history, and reports
- Donation checkout endpoints with Razorpay integration
- Maps and location lookup using Leaflet and OpenStreetMap services
- Email and PDF utilities for notifications, receipts, and rescue reports
- Socket.IO service for real-time events

These capabilities are implemented in the repository; external services require their own credentials and configuration.

## Screenshots

The gallery uses the original application screenshots stored in `.github/readme-images/`.

| Landing page | Sign in |
| --- | --- |
| ![ResQConnect landing page](.github/readme-images/landing.jpg) | ![ResQConnect sign in](.github/readme-images/login.jpg) |

| Registration | Rescue cases |
| --- | --- |
| ![Account registration](.github/readme-images/register.jpg) | ![Rescue case list](.github/readme-images/rescue-cases.jpg) |

| Citizen profile | Volunteer dashboard |
| --- | --- |
| ![Citizen profile](.github/readme-images/citizen-profile.jpg) | ![Volunteer dashboard](.github/readme-images/volunteer-dashboard.jpg) |

| NGO dashboard | Donation form |
| --- | --- |
| ![NGO dashboard](.github/readme-images/ngo-dashboard.jpg) | ![Donation form](.github/readme-images/donation.jpg) |

The project reference images are available in [`images/`](images/).

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | React 18, React Router, Tailwind CSS, Radix UI, Axios |
| Maps and charts | Leaflet, React Leaflet, Recharts |
| Backend | Node.js, Express, Socket.IO |
| Data | MySQL, Sequelize |
| Integrations | Razorpay, Google sign-in, Nodemailer, PDFKit |

## Architecture

The React single-page application communicates with the Express API over HTTP. The API uses Sequelize to access MySQL and exposes role-oriented authentication, rescue, volunteer, NGO, dashboard, location, and payment routes. Socket.IO supports live server events. Email delivery, Google sign-in, maps, and Razorpay require external configuration.

```text
Browser
  └── React client (frontend/)
        ├── REST API requests ──> Express API (backend/)
        │                           ├── Sequelize ──> MySQL
        │                           ├── Socket.IO
        │                           └── Email / PDF / Razorpay integrations
        └── Leaflet maps ──> OpenStreetMap tiles
```

## Getting started

### Requirements

- Node.js 18 or newer and npm
- MySQL 5.7 or newer
- Optional credentials for Google sign-in, Razorpay payments, and SMTP email

### Install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### Configure the database and environment

Create a MySQL database named `resqconnect`, then copy the example environment files and set local values:

```bash
# From the repository root (PowerShell)
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Update `backend/.env` with database credentials and a strong `JWT_SECRET`. Set integration values only for services you plan to use. `frontend/.env` should point to the local API.

### Run the application

Open two terminals from the repository root:

```bash
cd backend
npm run dev
```

```bash
cd frontend
npm start
```

The frontend uses Create React App through CRACO. The backend entry point is `backend/server.js`; it authenticates with MySQL during startup. See [backend/README.md](backend/README.md) for backend notes.

## Configuration

| File | Purpose |
| --- | --- |
| `backend/.env.example` | Database, API, authentication, and optional server integration settings |
| `frontend/.env.example` | API endpoint and client development settings |

Never commit `.env` files or real credentials. Environment variable names are documented in the example files; integration credentials must come from their respective providers.

## Project structure

```text
.
├── backend/
│   ├── config/          # Database and payment configuration
│   ├── controllers/     # Request handling
│   ├── middleware/      # Authentication, validation, and error handling
│   ├── models/          # Sequelize models
│   ├── routes/          # HTTP API routes
│   ├── services/        # Dashboard, NGO, and socket services
│   └── utils/           # Email and PDF helpers
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
├── images/              # Project screenshots
└── images/              # UI reference images supplied with the project
```

## Integrations and limitations

- MySQL must be running and configured before the API starts.
- Google sign-in, Razorpay checkout, and SMTP email are dependent on valid provider configuration.
- Map display depends on external OpenStreetMap tile availability.
- Uploaded files and generated receipts are local runtime data; production deployment should use durable, access-controlled storage.
- No deployment environment or production service credentials are included in this repository.

## License

No license has been selected for this project yet.
