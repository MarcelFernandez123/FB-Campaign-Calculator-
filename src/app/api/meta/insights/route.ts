import { NextRequest, NextResponse } from 'next/server';
import { createMetaAPI } from '@/lib/meta-api';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const accessToken = process.env.META_ACCESS_TOKEN;

  if (!accessToken) {
    return NextResponse.json(
      { error: 'META_ACCESS_TOKEN not configured' },
      { status: 500 }
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const accountId = searchParams.get('accountId');
  const datePreset = searchParams.get('datePreset') || 'last_30d';
  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');

  if (!accountId) {
    return NextResponse.json(
      { error: 'accountId is required' },
      { status: 400 }
    );
  }

  try {
    const metaAPI = createMetaAPI(accessToken);

    let insights;
    if (startDate && endDate) {
      insights = await metaAPI.getCampaignInsightsByDateRange(accountId, startDate, endDate);
    } else {
      insights = await metaAPI.getCampaignInsights(accountId, datePreset);
    }

    const processedData = metaAPI.processInsights(insights);

    return NextResponse.json({
      success: true,
      data: processedData,
      raw: insights,
    });
  } catch (error) {
    console.error('Meta API error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to fetch insights',
      },
      { status: 500 }
    );
  }
}

// POST - Import insights into campaign_history for a client
export async function POST(request: NextRequest) {
  const accessToken = process.env.META_ACCESS_TOKEN;

  if (!accessToken) {
    return NextResponse.json(
      { error: 'META_ACCESS_TOKEN not configured' },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { accountId, clientId, datePreset, startDate, endDate } = body;

    if (!accountId) {
      return NextResponse.json(
        { error: 'accountId is required' },
        { status: 400 }
      );
    }

    const metaAPI = createMetaAPI(accessToken);

    let insights;
    if (startDate && endDate) {
      insights = await metaAPI.getCampaignInsightsByDateRange(accountId, startDate, endDate);
    } else {
      insights = await metaAPI.getCampaignInsights(accountId, datePreset || 'last_30d');
    }

    const processedData = metaAPI.processInsights(insights);

    // Insert into campaign_history
    const campaignHistoryData = processedData.map((campaign) => ({
      client_id: clientId || null,
      campaign_name: campaign.campaign_name,
      objective: campaign.objective,
      date_range_start: campaign.date_range_start,
      date_range_end: campaign.date_range_end,
      spend: campaign.spend,
      impressions: campaign.impressions,
      clicks: campaign.clicks,
      conversions: campaign.conversions,
      cpm: campaign.cpm,
      cpc: campaign.cpc,
      cpa: campaign.cpa,
      conversion_rate: campaign.conversion_rate,
      roas: campaign.roas,
    }));

    const { data, error } = await supabase
      .from('campaign_history')
      .insert(campaignHistoryData)
      .select();

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      message: `Imported ${data?.length || 0} campaigns`,
      data,
    });
  } catch (error) {
    console.error('Import error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to import data',
      },
      { status: 500 }
    );
  }
}
