# Backend - Data Insights API

Express + Prisma backend that powers the chat-with-data experience.

## Prerequisites
- Node.js and npm
- PostgreSQL instance

## Setup
1. Install dependencies
   ```bash
   npm install
   ```
2. Configure environment
   ```bash
   cp .env.example .env
   # Update DATABASE_URL to point to your PostgreSQL instance
   ```
3. Run database migrations
   ```bash
   npx prisma migrate dev
   ```
4. Seed the database with demo data (500+ rows)
   ```bash
   npx prisma db seed
   ```
5. Start the dev server
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:4000`. The main endpoint is:
- `POST /api/agent` with body `{ "message": "your question" }`

Example request/response:
```bash
curl -X POST http://localhost:4000/api/agent \
  -H 'Content-Type: application/json' \
  -d '{"message":"show me data stats"}'
```
Response:
```json
{
  "messages": [
    {"role": "user", "content": "show me data stats"},
    {"role": "assistant", "content": "Here are the current database stats with sample users."}
  ],
  "stats": {
    "tables": [
      {"name": "User", "rowCount": 50}
    ],
    "sample": [
      {"id":1,"name":"..."}
    ]
  }
}
```
