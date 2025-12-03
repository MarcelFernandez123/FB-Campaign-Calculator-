# FB Campaign Budget Calculator

A web-based calculator that helps performance marketers determine optimal daily and monthly budgets for Facebook/Meta ad campaigns based on historical performance data, target outcomes, and market conditions.

## Features

- **Budget Calculator** - Calculate optimal daily/monthly budgets based on target conversions
- **Meta Ads Integration** - Import real campaign data directly from Facebook Ads API
- **Budget Pacing** - 8-week ramp-up strategy with learning phase guidance
- **ROI Projections** - Work backwards from revenue targets or ROAS goals
- **Performance Scorecard** - Compare your metrics against industry benchmarks
- **PDF Reports** - Generate professional client-ready budget reports
- **Client Management** - Save calculations and manage multiple clients

## Tech Stack

- **Frontend**: Next.js 14 + React + TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **State Management**: Zustand
- **Charts**: Recharts
- **PDF Generation**: jsPDF

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account
- Meta Developer account (for Facebook Ads API integration)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/MarcelFernandez123/FB-Campaign-Calculator-.git
cd fb-ads-calculator
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Update `.env.local` with your credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
META_ACCESS_TOKEN=your_meta_access_token
```

5. Set up the database:
   - Go to your Supabase dashboard
   - Run the SQL from `src/lib/database-setup.sql` in the SQL Editor
   - Call the `/api/setup` endpoint to seed industry benchmarks

6. Run the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000)

## Deploying to Replit

1. Import from GitHub
2. Add environment variables in Replit Secrets:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `META_ACCESS_TOKEN`
3. Run `npm install && npm run build && npm start`

## API Endpoints

- `GET /api/meta/accounts` - Get connected Meta ad accounts
- `GET /api/meta/insights` - Get campaign insights from Meta
- `GET /api/benchmarks` - Get industry benchmarks
- `GET/POST /api/clients` - Manage clients
- `GET/POST /api/calculations` - Save/retrieve calculations
- `POST /api/setup` - Seed benchmark data

## Industry Benchmarks

Pre-loaded benchmarks for:
- Fitness/MMA
- Cosmetics/Beauty
- Healthcare/Chiropractic
- Real Estate
- E-commerce General
- SaaS/Software
- Education/Online Courses
- Restaurant/Food Service
- Legal Services
- Home Services

## License

MIT
