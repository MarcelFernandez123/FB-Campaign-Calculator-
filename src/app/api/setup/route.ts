import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

const industryBenchmarks = [
  { industry: 'Fitness/MMA', objective: 'leads', avg_cpm: 12.50, avg_cpa: 25.00, avg_conversion_rate: 0.025, avg_ctr: 0.012, avg_cpc: 1.04 },
  { industry: 'Fitness/MMA', objective: 'purchases', avg_cpm: 15.00, avg_cpa: 45.00, avg_conversion_rate: 0.018, avg_ctr: 0.010, avg_cpc: 1.50 },
  { industry: 'Fitness/MMA', objective: 'traffic', avg_cpm: 10.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.015, avg_cpc: 0.67 },
  { industry: 'Fitness/MMA', objective: 'awareness', avg_cpm: 8.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.008, avg_cpc: 1.00 },

  { industry: 'Cosmetics/Beauty', objective: 'leads', avg_cpm: 16.00, avg_cpa: 30.00, avg_conversion_rate: 0.020, avg_ctr: 0.014, avg_cpc: 1.14 },
  { industry: 'Cosmetics/Beauty', objective: 'purchases', avg_cpm: 18.00, avg_cpa: 35.00, avg_conversion_rate: 0.022, avg_ctr: 0.015, avg_cpc: 1.20 },
  { industry: 'Cosmetics/Beauty', objective: 'traffic', avg_cpm: 12.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.018, avg_cpc: 0.67 },
  { industry: 'Cosmetics/Beauty', objective: 'awareness', avg_cpm: 10.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.010, avg_cpc: 1.00 },

  { industry: 'Healthcare/Chiropractic', objective: 'leads', avg_cpm: 22.00, avg_cpa: 55.00, avg_conversion_rate: 0.015, avg_ctr: 0.008, avg_cpc: 2.75 },
  { industry: 'Healthcare/Chiropractic', objective: 'purchases', avg_cpm: 25.00, avg_cpa: 75.00, avg_conversion_rate: 0.012, avg_ctr: 0.007, avg_cpc: 3.57 },
  { industry: 'Healthcare/Chiropractic', objective: 'traffic', avg_cpm: 18.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.010, avg_cpc: 1.80 },
  { industry: 'Healthcare/Chiropractic', objective: 'awareness', avg_cpm: 15.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.006, avg_cpc: 2.50 },

  { industry: 'Real Estate', objective: 'leads', avg_cpm: 25.00, avg_cpa: 85.00, avg_conversion_rate: 0.012, avg_ctr: 0.007, avg_cpc: 3.57 },
  { industry: 'Real Estate', objective: 'purchases', avg_cpm: 30.00, avg_cpa: 150.00, avg_conversion_rate: 0.008, avg_ctr: 0.006, avg_cpc: 5.00 },
  { industry: 'Real Estate', objective: 'traffic', avg_cpm: 20.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.009, avg_cpc: 2.22 },
  { industry: 'Real Estate', objective: 'awareness', avg_cpm: 16.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.005, avg_cpc: 3.20 },

  { industry: 'E-commerce General', objective: 'leads', avg_cpm: 12.00, avg_cpa: 22.00, avg_conversion_rate: 0.030, avg_ctr: 0.016, avg_cpc: 0.75 },
  { industry: 'E-commerce General', objective: 'purchases', avg_cpm: 14.00, avg_cpa: 28.00, avg_conversion_rate: 0.028, avg_ctr: 0.018, avg_cpc: 0.78 },
  { industry: 'E-commerce General', objective: 'traffic', avg_cpm: 10.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.020, avg_cpc: 0.50 },
  { industry: 'E-commerce General', objective: 'awareness', avg_cpm: 8.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.012, avg_cpc: 0.67 },

  { industry: 'SaaS/Software', objective: 'leads', avg_cpm: 35.00, avg_cpa: 95.00, avg_conversion_rate: 0.010, avg_ctr: 0.006, avg_cpc: 5.83 },
  { industry: 'SaaS/Software', objective: 'purchases', avg_cpm: 40.00, avg_cpa: 180.00, avg_conversion_rate: 0.007, avg_ctr: 0.005, avg_cpc: 8.00 },
  { industry: 'SaaS/Software', objective: 'traffic', avg_cpm: 28.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.008, avg_cpc: 3.50 },
  { industry: 'SaaS/Software', objective: 'awareness', avg_cpm: 22.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.004, avg_cpc: 5.50 },

  { industry: 'Education/Online Courses', objective: 'leads', avg_cpm: 18.00, avg_cpa: 40.00, avg_conversion_rate: 0.018, avg_ctr: 0.012, avg_cpc: 1.50 },
  { industry: 'Education/Online Courses', objective: 'purchases', avg_cpm: 22.00, avg_cpa: 65.00, avg_conversion_rate: 0.014, avg_ctr: 0.010, avg_cpc: 2.20 },
  { industry: 'Education/Online Courses', objective: 'traffic', avg_cpm: 14.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.014, avg_cpc: 1.00 },
  { industry: 'Education/Online Courses', objective: 'awareness', avg_cpm: 12.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.008, avg_cpc: 1.50 },

  { industry: 'Restaurant/Food Service', objective: 'leads', avg_cpm: 10.00, avg_cpa: 18.00, avg_conversion_rate: 0.035, avg_ctr: 0.020, avg_cpc: 0.50 },
  { industry: 'Restaurant/Food Service', objective: 'purchases', avg_cpm: 12.00, avg_cpa: 22.00, avg_conversion_rate: 0.030, avg_ctr: 0.018, avg_cpc: 0.67 },
  { industry: 'Restaurant/Food Service', objective: 'traffic', avg_cpm: 8.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.025, avg_cpc: 0.32 },
  { industry: 'Restaurant/Food Service', objective: 'awareness', avg_cpm: 6.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.015, avg_cpc: 0.40 },

  { industry: 'Legal Services', objective: 'leads', avg_cpm: 45.00, avg_cpa: 150.00, avg_conversion_rate: 0.008, avg_ctr: 0.005, avg_cpc: 9.00 },
  { industry: 'Legal Services', objective: 'purchases', avg_cpm: 50.00, avg_cpa: 250.00, avg_conversion_rate: 0.005, avg_ctr: 0.004, avg_cpc: 12.50 },
  { industry: 'Legal Services', objective: 'traffic', avg_cpm: 35.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.006, avg_cpc: 5.83 },
  { industry: 'Legal Services', objective: 'awareness', avg_cpm: 28.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.003, avg_cpc: 9.33 },

  { industry: 'Financial Services', objective: 'leads', avg_cpm: 38.00, avg_cpa: 120.00, avg_conversion_rate: 0.009, avg_ctr: 0.006, avg_cpc: 6.33 },
  { industry: 'Financial Services', objective: 'purchases', avg_cpm: 45.00, avg_cpa: 200.00, avg_conversion_rate: 0.006, avg_ctr: 0.005, avg_cpc: 9.00 },
  { industry: 'Financial Services', objective: 'traffic', avg_cpm: 30.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.007, avg_cpc: 4.29 },
  { industry: 'Financial Services', objective: 'awareness', avg_cpm: 25.00, avg_cpa: null, avg_conversion_rate: null, avg_ctr: 0.004, avg_cpc: 6.25 },
];

export async function POST() {
  try {
    // Check if benchmarks already exist
    const { data: existingBenchmarks, error: checkError } = await supabase
      .from('industry_benchmarks')
      .select('id')
      .limit(1);

    if (checkError) {
      // Table might not exist, return instructions
      return NextResponse.json({
        success: false,
        message: 'Tables do not exist. Please run the SQL setup in Supabase dashboard.',
        instructions: [
          '1. Go to your Supabase dashboard',
          '2. Navigate to SQL Editor',
          '3. Run the SQL from src/lib/database-setup.sql',
          '4. Then call this endpoint again to seed data'
        ]
      }, { status: 400 });
    }

    if (existingBenchmarks && existingBenchmarks.length > 0) {
      return NextResponse.json({
        success: true,
        message: 'Database already seeded with benchmarks',
        count: existingBenchmarks.length
      });
    }

    // Insert benchmarks
    const { data, error } = await supabase
      .from('industry_benchmarks')
      .insert(industryBenchmarks)
      .select();

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      message: 'Industry benchmarks seeded successfully',
      count: data?.length || 0
    });
  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'POST to this endpoint to seed the database with industry benchmarks',
    note: 'Make sure to run the SQL setup first in Supabase dashboard'
  });
}
