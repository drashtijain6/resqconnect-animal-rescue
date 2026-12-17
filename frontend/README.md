# ResQConnect web app

The frontend is a React single-page app built with Create React App and CRACO. It connects to the Express API in [`../backend`](../backend/README.md).

## Requirements

- Node.js 18 or newer and npm
- The backend running at `http://localhost:5000` for features that use the API

## Install and configure

Run these commands from the `frontend` folder.

PowerShell:

```powershell
Copy-Item .env.example .env
npm ci
```

macOS or Linux:

```sh
cp .env.example .env
npm ci
```

For a local backend, the example values are ready to use:

```dotenv
REACT_APP_BACKEND_URL=http://localhost:5000
REACT_APP_API_BASE_URL=http://localhost:5000/api/v1
REACT_APP_API_URL=http://localhost:5000/api/v1
```

Change these URLs if your backend uses a different host or port. Restart the frontend after editing `.env`.

## Run the app

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000). Keep the backend terminal running in a second window. If the API is unavailable, account, rescue, dashboard, and donation data requests will fail.

## Optional integrations

- Google sign-in requires the same Google OAuth client ID in `src/index.js` and `GOOGLE_CLIENT_ID` in the backend `.env`. The OAuth project must allow the local and deployed web origins.
- Razorpay checkout needs the public key in `REACT_APP_RAZORPAY_KEY` and the matching key ID and secret in the backend `.env`.
- Maps use Leaflet and OpenStreetMap tiles and need an internet connection.

## Build for deployment

```sh
npm run build
```

This creates the static production files in `build/`. The backend is a separate service and must also be deployed and configured for the app's API workflows to work.

## Source layout

- `src/pages/` contains route-level screens.
- `src/components/` contains shared UI and dashboard components.
- `src/services/` contains API and real-time client services.
- `public/` contains static application assets.

Do not commit `.env` or real credentials.
