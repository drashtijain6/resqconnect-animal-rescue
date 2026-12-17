# ResQConnect API

The backend is an Express API using Sequelize and MySQL. Its entry point is `server.js`; route modules are in `routes/`, data models are in `models/`, and supporting services and middleware are in their respective folders.

## Local setup

Requirements: Node.js 18+, npm, and MySQL.

1. Create a MySQL database named `resqconnect`.
2. Copy `.env.example` to `.env` and set local database credentials and a strong `JWT_SECRET`.
3. Install and start the API:

   ```bash
   npm install
   npm run dev
   ```

The server defaults to port `5000`. The API must connect to MySQL at startup. Optional Google sign-in, Razorpay, and SMTP features need provider credentials in the environment.

## Route groups

The server registers authentication, rescue, volunteer, NGO, dashboard, location, and payment routes. See the modules in `routes/` for current paths and request details. A health endpoint is exposed by `server.js`.

## Security

Do not commit `.env` or paste credential values into documentation. Use `.env.example` as a placeholder-only template, rotate credentials that may have been exposed, and use managed secrets with HTTPS in deployed environments.
