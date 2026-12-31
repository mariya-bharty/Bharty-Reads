# 📚 Bharty Reads — Ebook Store

A full-stack ebook selling platform built with the **PERN stack** (PostgreSQL · Express · React · Node.js), hosted on **Supabase** and deployed via **GitHub**.

---

## ✨ Features

- Browse, search and filter ebooks by title, author or category
- Secure JWT-based login & registration (bcrypt password hashing)
- Razorpay payment integration (UPI / Cards / Net Banking)
- Private PDF delivery via short-lived Supabase signed URLs
- Admin panel to upload books with cover images and PDFs
- My Library page for purchased ebooks
- Daily cron job to clean up abandoned pending payments

---

## 🗂 Project Structure

```
Bharty Reads/
├── client/          # React (Vite) frontend
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── utils/
├── server/          # Express + Node.js backend
│   ├── config/
│   ├── controllers/
│   ├── jobs/
│   ├── middleware/
│   └── routes/
├── database.sql     # SQL schema for Supabase
├── .env.example     # Environment variable template
└── README.md
```

---

## 🚀 Setup Instructions

### 1. Prerequisites

- Node.js v18+
- npm v9+
- A [Supabase](https://supabase.com) account
- A [Razorpay](https://razorpay.com) test account

---

### 2. Supabase Setup

1. Go to your Supabase project: `https://kmsktvqbdvtrxibtooxr.supabase.co`
2. Open **SQL Editor** and run the contents of `database.sql`
3. Go to **Storage** and create two buckets:
   - `covers` — set to **Public**
   - `pdfs` — set to **Private**
4. Go to **Settings → API** and copy:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`
5. Go to **Settings → Database** and copy the connection string → `DATABASE_URL`

---

### 3. Environment Variables

```bash
# Copy the template
cp .env.example server/.env
```

Fill in all values in `server/.env` (see `.env.example` for descriptions).

Also create `client/.env`:
```
VITE_API_URL=http://localhost:5000
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

---

### 4. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

---

### 5. Run Locally

```bash
# Terminal 1 – Backend (from /server)
npm run dev

# Terminal 2 – Frontend (from /client)
npm run dev
```

Frontend runs at `http://localhost:5173`  
Backend runs at `http://localhost:5000`

---

### 6. Create Admin User

After registering a normal account via the UI, run this in Supabase SQL Editor to promote it to admin:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

---

## 🌐 Deployment

### Backend (e.g. Render / Railway)
1. Push code to GitHub
2. Connect repo in Render/Railway, set root to `/server`
3. Add all environment variables from `server/.env`
4. Start command: `node index.js`

### Frontend (e.g. Vercel / Netlify)
1. Connect repo, set root to `/client`
2. Build command: `npm run build`
3. Add `VITE_API_URL` pointing to deployed backend URL
4. Add `VITE_RAZORPAY_KEY_ID`

---

## 🛡 Security Notes

- PDFs are **never** publicly accessible — only via 60-second signed URLs after purchase verification
- Passwords are hashed with **bcrypt** (salt rounds: 12)
- JWT tokens expire after 7 days
- Razorpay payments are verified **server-side** using HMAC SHA256
- Helmet.js sets security headers on all API responses

---

## 📋 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/books` | Public | List books, `?search=` |
| GET | `/api/books/:id` | Public | Book details |
| POST | `/api/books` | Admin | Upload new book |
| POST | `/api/payment/create-order` | User | Create Razorpay order |
| POST | `/api/payment/verify` | User | Verify payment |
| GET | `/api/my-books` | User | Purchased books |
| GET | `/api/books/:id/download` | User (paid) | Signed PDF URL |

---

## 📦 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 (Vite), React Router v6, Axios |
| Styling | CSS with custom properties (green theme) |
| Backend | Node.js, Express.js |
| Database | PostgreSQL via Supabase (`pg` driver) |
| Storage | Supabase Storage |
| Auth | JWT + bcrypt |
| Payments | Razorpay |
| Cron | node-cron |
| Security | Helmet, CORS |
