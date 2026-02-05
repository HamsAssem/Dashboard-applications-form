# Dashboard Setup Instructions

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env.local` file:**
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://rozfhpredxzylgiifcbn.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Open dashboard:**
   - Go to: http://localhost:3000/dashboard

## Project Structure

The dashboard project includes:
- `/app/dashboard` - Main dashboard page
- `/app/api/dashboard/applications` - API route to fetch applications
- `/components/dashboard-table` - Table component with filtering
- `/components/ui` - UI components (Card, Table, Select, Input, etc.)

## Features

- ✅ View all applications
- ✅ Filter by job title
- ✅ Column-specific filters
- ✅ Search by name, email, phone
- ✅ Export to CSV
- ✅ View full application details
- ✅ Dynamic columns based on job title

## Deployment

1. Push to GitHub
2. Import to Vercel
3. Add environment variables in Vercel settings
4. Deploy
