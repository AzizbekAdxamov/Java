# Data Insights App (Chat With Data)

A full-stack demo that lets users chat with their operational data to retrieve insights, list customers, review orders by date range, and create support tickets.

> Client takes a request from the user → Server forwards it to the AI Agent → Agent, if needed, sends a Query to the database → DB returns results → Agent reformats them and sends back to the Client.

## Project Structure
- `backend/` – Express + Prisma API with rule-based agent and PostgreSQL integration.
- `frontend/` – Next.js 14 App Router chat UI that renders messages, stats, tables, and ticket info.

## Getting Started

1. **Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env  # adjust DATABASE_URL
   npx prisma migrate dev
   npx prisma db seed
   npm run dev
   ```
   The API listens on `http://localhost:4000` by default.

2. **Frontend**
   ```bash
   cd frontend
   npm install
   # set NEXT_PUBLIC_API_URL if backend not on default
   npm run dev
   ```

Open `http://localhost:3000/chat` to start chatting with your data.
