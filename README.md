# Society Subscription Management System

A full-stack application to manage society flats, subscription billing, payments, reports, notifications, and profiles.

- **Frontend:** Next.js (Resident + Admin portals)
- **Backend:** Node.js + Express
- **Database:** PostgreSQL

---

## Monorepo Structure

```txt
society-subscription-system/
  backend/   # Express API + PostgreSQL
  frontend/  # Next.js app (admin + resident)
```

---

## Features

### Admin Portal (Next.js)
Routes under `/admin/*`

- **/admin/login** – Admin login
- **/admin/dashboard** – Society financial overview
- **/admin/flats** – Manage flats (add/edit/delete)
- **/admin/subscriptions** – Manage subscription plans (flat-type wise)
- **/admin/monthly-records** – Month-wise paid/pending status per flat
- **/admin/payment-entry** – Manual/offline payment entry (Cash/UPI)
- **/admin/reports** – Monthly/Yearly reports + CSV/PDF export
- **/admin/notifications** – Send reminders (FCM push) + view history
- **/admin/profile** – Update details and password

### Resident Portal (Next.js)
Routes under `/*`

- **/login** – Resident login
- **/dashboard** – Current status + pending amount + notifications
- **/subscriptions** – Billing/payment history
- **/subscriptions/[month]** – Month details
- **/pay-now** – Online payment page (UI mimic as per training scope)
- **/profile** – Update phone/password + logout
- **/receipts** – Receipt listing (if enabled)

---

## Tech Stack

- **Frontend:** Next.js App Router, TypeScript, CSS Modules
- **Backend:** Express, JWT auth, Passport (Google OAuth present), Firebase Admin SDK
- **DB:** PostgreSQL (`pg`)
- **Utilities:** CSV/PDF exports from Reports page

---

## Prerequisites

- Node.js 18+
- PostgreSQL 13+

---

## Setup

### 1) Backend

```bash
cd backend
npm install
```

Create environment file:

- `backend/.env` (do not commit)

Typical variables (adjust to your setup):

```env
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/DB_NAME

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d

# Optional if using Google OAuth (Passport)
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_CALLBACK_URL=http://localhost:5000/adminAuth/google/callback
```


Run backend:

```bash
npm run dev
```

### 2) Frontend

```bash
cd frontend
npm install
```

Create:

- `frontend/.env.local` (do not commit)

Example:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
```

Run frontend:

```bash
npm run dev
```

Open:
- Resident: `http://localhost:3000/login`
- Admin: `http://localhost:3000/admin/login`

---

## API Notes

- Auth uses JWT (`Authorization: Bearer <token>`)
- Admin-protected endpoints use role checks (`adminOnly` middleware)
- Notifications are stored in DB 

---

## Common Workflows

### Admin: Record offline payment
1. Go to `/admin/payment-entry`
2. Select flat + month
3. Enter amount and mode (Cash/UPI)
4. Submit → payment recorded and subscription status updates

### Admin: Generate reports
1. Go to `/admin/reports`
2. Select Monthly/Yearly
3. Download CSV/PDF

### Admin: Send reminder notification
1. Go to `/admin/notifications`
2. Enter title/message
3. Send → stored in DB + pushed through FCM

---

## Development Tips

- If you see redirects back to `/login`, check DevTools → Network:
  - `401` usually means token missing/expired
  - `403` means forbidden (role mismatch), not necessarily logout-worthy
- Ensure `.env` are not committed.

---

## Security Notes

- Never commit:
  - `backend/.env`
  - `frontend/.env.local`
- Prefer clearing auth only on **401 Unauthorized** (not on 403 Forbidden).

---


Training / internal project.