import { NextResponse } from 'next/server';
import { createMetaAPI } from '@/lib/meta-api';

export async function GET() {
  const accessToken = process.env.META_ACCESS_TOKEN;

  if (!accessToken) {
    return NextResponse.json(
      { error: 'META_ACCESS_TOKEN not configured' },
      { status: 500 }
    );
  }

  try {
    const metaAPI = createMetaAPI(accessToken);
    const accounts = await metaAPI.getAdAccounts();

    return NextResponse.json({
      success: true,
      data: accounts,
    });
  } catch (error) {
    console.error('Meta API error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to fetch ad accounts',
      },
      { status: 500 }
    );
  }
}
