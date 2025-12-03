import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const industry = searchParams.get('industry');

  let query = supabase.from('industry_benchmarks').select('*');

  if (industry) {
    query = query.eq('industry', industry);
  }

  const { data, error } = await query.order('industry');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
