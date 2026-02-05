# Applications Dashboard

A separate dashboard project for viewing and managing job applications.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` file:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

## Deployment

Deploy to Vercel:
1. Push to GitHub
2. Import to Vercel
3. Add environment variables in Vercel settings
4. Deploy

## Features

- View all applications
- Filter by job title
- Column-specific filters
- Export to CSV
- View full application details
