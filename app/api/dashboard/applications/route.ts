import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

    // Check environment variables
    if (!supabaseUrl || !supabaseKey) {
      console.error('Environment variables missing:', {
        hasUrl: !!supabaseUrl,
        hasKey: !!supabaseKey,
        allEnvKeys: Object.keys(process.env).filter(k => k.includes('SUPABASE')),
      });
      return NextResponse.json(
        { error: 'Supabase environment variables not configured. Please check your .env.local file and restart the server.' },
        { status: 500 }
      );
    }

    if (supabaseUrl === 'your_supabase_project_url_here' || supabaseKey === 'your_supabase_anon_key_here') {
      return NextResponse.json(
        { error: 'Supabase environment variables contain placeholder values. Please update .env.local with actual values.' },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data, error } = await supabase
      .from('telesales_applications')
      .select('*')
      .order('submitted_at', { ascending: false });

    if (error) {
      console.error('Error fetching applications:', error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    const parsedData = data?.map(app => {
      const parsed: any = { ...app };
      
      const jsonFields = [
        'receptionist_tasks',
        'active_platforms',
        'content_specialization',
        'tools_software',
        'languages',
        'hr_tasks',
        'finance_tasks',
        'procedures_performed',
        'telesales_ops_tasks',
        'ops_manager_tasks',
        'additional_files_urls',
        'sample_content_urls',
      ];

      jsonFields.forEach(field => {
        if (parsed[field] && typeof parsed[field] === 'string') {
          try {
            parsed[field] = JSON.parse(parsed[field]);
          } catch (e) {
            // Keep as string if parsing fails
          }
        }
      });

      return parsed;
    }) || [];

    return NextResponse.json(parsedData);
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
