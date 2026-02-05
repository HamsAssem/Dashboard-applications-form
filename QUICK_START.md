# Quick Start Guide

## 1. Create Environment File

Create a file named `.env.local` in the root directory with:

```
NEXT_PUBLIC_SUPABASE_URL=https://rozfhpredxzylgiifcbn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_actual_supabase_anon_key_here
```

Replace `your_actual_supabase_anon_key_here` with your actual Supabase anon key.

## 2. Start the Server

The server should already be starting. If not, run:

```bash
npm run dev
```

## 3. Access the Dashboard

Open your browser and go to:
- **http://localhost:3000/dashboard**

The dashboard will automatically redirect from the home page.

## Features

✅ View all applications from the database
✅ Filter by job title (shows only relevant columns)
✅ Search by name, email, or phone
✅ Column-specific filters for each field
✅ Export filtered data to CSV
✅ View full application details
✅ Responsive design for mobile and desktop

## Troubleshooting

If you see errors:
1. Make sure `.env.local` exists with correct Supabase credentials
2. Check that the Supabase table `telesales_applications` exists
3. Verify RLS policies allow SELECT operations
