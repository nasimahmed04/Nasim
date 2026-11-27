# TOTO COMPANY Dashboard

A full-stack starter admin dashboard built with React, Vite, Express and SQLite.

## Features
- Opens directly without a login screen
- Dashboard overview and recent orders
- Product CRUD (create, read, update, delete)
- Customer create/list/delete
- Order create/list and status updates
- SQLite database created automatically with demo records
- Responsive dark admin UI

## Requirements
- Node.js 18.18+ (Node 20 LTS recommended)
- npm

## Run locally
1. Extract the ZIP.
2. Open a terminal inside the project folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env` and replace `JWT_SECRET` with a long random secret.
5. Start frontend and backend:

   ```bash
   npm run dev
   ```

6. Open http://localhost:5173

## Login
Login is disabled in this version. The dashboard opens directly.

## Production build
```bash
npm run build
npm start
```
The Express server currently serves the API only. To deploy the built frontend, configure a static host (or add Express static hosting) and set the frontend API base URL appropriately.

## Important production notes
This is a functional starter, not a hardened production commerce system. Before public deployment:
- Add authentication and role-based permissions before exposing this no-login version publicly.
- Use HTTPS and restrict CORS to your frontend domain.
- Add rate limiting, audit logs, backups, input validation and role-based permissions.
- Integrate a real payment gateway before treating orders as paid.
- Configure database backups and a production database for multi-user/high-traffic use.
- Order records in this starter store totals and status only; detailed cart/order-item workflows are not implemented yet.


## Branding
The dashboard name is TOTO COMPANY and it uses the logo image supplied with the project at `public/toto-company-logo.jpg`.
