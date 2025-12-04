# Frontend - Data Insights Chat UI

Next.js 14 App Router UI for chatting with the data agent.

## Setup
1. Install dependencies
   ```bash
   npm install
   ```
2. Configure API URL (optional)
   - The app defaults to `http://localhost:4000/api`.
   - To override, create `.env.local` and set `NEXT_PUBLIC_API_URL`.
3. Start the dev server
   ```bash
   npm run dev
   ```

Visit `http://localhost:3000/chat` to start chatting.

Example interaction:
- Send: "show data stats" → renders stats cards.
- Send: "orders last 2 weeks" → table of matching orders plus revenue summary.
- Send: "create ticket for payment bug" → shows simulated ticket ID.
