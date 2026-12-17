# ResQConnect web client

The frontend is a React single-page application built with Create React App and CRACO. It contains public pages for landing, account access, and donations, plus authenticated rescue, volunteer, citizen, and NGO workflows.

## Local setup

Requirements: Node.js 18+ and npm.

```bash
npm install
Copy-Item .env.example .env
npm start
```

Set `REACT_APP_BACKEND_URL` and `REACT_APP_API_BASE_URL` in `.env` to the local API. The development server runs on the configured Create React App port (normally `3000`).

## Source layout

- `src/pages/` contains route-level screens.
- `src/components/` contains shared UI and dashboard components.
- `src/services/` contains API and real-time client services.
- `public/` contains static application assets.

The frontend uses Leaflet for maps and Razorpay checkout integration. Provider configuration and a reachable backend are required for those workflows.
