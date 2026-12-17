# ResQConnect API

The API is an Express server that uses MySQL through Sequelize. Start MySQL before starting the API.

## Requirements

- Node.js 18 or newer and npm
- MySQL 5.7 or newer

## Set up the database

Create an empty database named `resqconnect` using your MySQL client:

```sql
CREATE DATABASE resqconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## Install and configure

Run these commands from the `backend` folder. Copy the example environment file, then edit `.env` with the username and password for your local MySQL account.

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

At minimum, set `DB_USER`, `DB_PASSWORD`, `DB_NAME=resqconnect`, `DB_HOST`, `DB_PORT`, and a strong, private `JWT_SECRET`. Use separate random values for the other token secrets. Keep `.env` on your computer; never commit it.

The server creates missing model tables when it starts. It does not automatically alter existing tables to match changed models. Use a fresh local database for a first run.

## Start and check the API

```sh
npm run dev
```

The API listens on `http://localhost:5000` by default. Check that it is running at [http://localhost:5000/health](http://localhost:5000/health). The frontend expects the API at this address by default.

## Optional services

- Google sign-in needs a Google OAuth client ID in `GOOGLE_CLIENT_ID` that matches the frontend configuration and allowed origins.
- Donation checkout needs `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`; the frontend also needs its public Razorpay key.
- Email flows need the SMTP or email provider settings used by the selected mail utility in this project.
- AI-assisted rescue guidance needs `GEMINI_API_KEY`.

The core API and rescue workflows can be started without configuring these optional services, but their related features will not work until configured.

## Project layout

- `server.js` starts the API and registers middleware and routes.
- `routes/` defines the API endpoints.
- `controllers/`, `services/`, and `middleware/` implement request handling and shared behavior.
- `models/` defines the Sequelize models and associations.
- `utils/` contains email and PDF helpers.

Never commit real credentials or production data. For deployment, use managed secrets, HTTPS, and durable, access-controlled storage for user uploads.
