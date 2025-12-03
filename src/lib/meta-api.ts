const META_API_VERSION = 'v18.0';
const META_BASE_URL = `https://graph.facebook.com/${META_API_VERSION}`;

export interface MetaAdAccount {
  id: string;
  name: string;
  account_id: string;
  currency: string;
  business_name?: string;
}

export interface MetaCampaign {
  id: string;
  name: string;
  objective: string;
  status: string;
  created_time: string;
}

export interface MetaInsights {
  campaign_id: string;
  campaign_name: string;
  objective: string;
  spend: string;
  impressions: string;
  clicks: string;
  cpm: string;
  cpc: string;
  ctr: string;
  reach: string;
  frequency: string;
  actions?: Array<{
    action_type: string;
    value: string;
  }>;
  cost_per_action_type?: Array<{
    action_type: string;
    value: string;
  }>;
  date_start: string;
  date_stop: string;
}

export interface ProcessedCampaignData {
  campaign_name: string;
  objective: string;
  date_range_start: string;
  date_range_end: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  cpm: number;
  cpc: number;
  cpa: number;
  conversion_rate: number;
  ctr: number;
  roas: number | null;
}

class MetaAdsAPI {
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  private async fetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
    const url = new URL(`${META_BASE_URL}${endpoint}`);
    url.searchParams.set('access_token', this.accessToken);

    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });

    const response = await fetch(url.toString());

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Meta API request failed');
    }

    return response.json();
  }

  /**
   * Get all ad accounts the user has access to
   */
  async getAdAccounts(): Promise<MetaAdAccount[]> {
    const response = await this.fetch<{ data: MetaAdAccount[] }>('/me/adaccounts', {
      fields: 'id,name,account_id,currency,business_name',
    });
    return response.data;
  }

  /**
   * Get campaigns for an ad account
   */
  async getCampaigns(adAccountId: string): Promise<MetaCampaign[]> {
    const response = await this.fetch<{ data: MetaCampaign[] }>(`/${adAccountId}/campaigns`, {
      fields: 'id,name,objective,status,created_time',
      limit: '100',
    });
    return response.data;
  }

  /**
   * Get insights for campaigns
   */
  async getCampaignInsights(
    adAccountId: string,
    datePreset: string = 'last_30d'
  ): Promise<MetaInsights[]> {
    const response = await this.fetch<{ data: MetaInsights[] }>(`/${adAccountId}/insights`, {
      fields: 'campaign_id,campaign_name,objective,spend,impressions,clicks,cpm,cpc,ctr,reach,frequency,actions,cost_per_action_type',
      level: 'campaign',
      date_preset: datePreset,
      limit: '500',
    });
    return response.data;
  }

  /**
   * Get insights for a specific date range
   */
  async getCampaignInsightsByDateRange(
    adAccountId: string,
    startDate: string,
    endDate: string
  ): Promise<MetaInsights[]> {
    const response = await this.fetch<{ data: MetaInsights[] }>(`/${adAccountId}/insights`, {
      fields: 'campaign_id,campaign_name,objective,spend,impressions,clicks,cpm,cpc,ctr,reach,frequency,actions,cost_per_action_type',
      level: 'campaign',
      time_range: JSON.stringify({ since: startDate, until: endDate }),
      limit: '500',
    });
    return response.data;
  }

  /**
   * Process raw insights into our format
   */
  processInsights(insights: MetaInsights[]): ProcessedCampaignData[] {
    return insights.map((insight) => {
      const spend = parseFloat(insight.spend) || 0;
      const impressions = parseInt(insight.impressions) || 0;
      const clicks = parseInt(insight.clicks) || 0;
      const cpm = parseFloat(insight.cpm) || 0;
      const cpc = parseFloat(insight.cpc) || 0;
      const ctr = parseFloat(insight.ctr) || 0;

      // Find conversions (leads, purchases, etc.)
      let conversions = 0;
      let conversionType = '';

      if (insight.actions) {
        // Priority: purchase > lead > complete_registration > other conversions
        const purchaseAction = insight.actions.find(a =>
          a.action_type === 'purchase' || a.action_type === 'omni_purchase'
        );
        const leadAction = insight.actions.find(a =>
          a.action_type === 'lead' || a.action_type === 'onsite_conversion.lead_grouped'
        );
        const registrationAction = insight.actions.find(a =>
          a.action_type === 'complete_registration'
        );
        const linkClickAction = insight.actions.find(a =>
          a.action_type === 'link_click'
        );

        if (purchaseAction) {
          conversions = parseInt(purchaseAction.value) || 0;
          conversionType = 'purchase';
        } else if (leadAction) {
          conversions = parseInt(leadAction.value) || 0;
          conversionType = 'lead';
        } else if (registrationAction) {
          conversions = parseInt(registrationAction.value) || 0;
          conversionType = 'registration';
        } else if (linkClickAction) {
          conversions = parseInt(linkClickAction.value) || 0;
          conversionType = 'link_click';
        }
      }

      // Calculate CPA
      let cpa = 0;
      if (insight.cost_per_action_type) {
        const cpaPurchase = insight.cost_per_action_type.find(a =>
          a.action_type === 'purchase' || a.action_type === 'omni_purchase'
        );
        const cpaLead = insight.cost_per_action_type.find(a =>
          a.action_type === 'lead' || a.action_type === 'onsite_conversion.lead_grouped'
        );

        if (cpaPurchase) {
          cpa = parseFloat(cpaPurchase.value) || 0;
        } else if (cpaLead) {
          cpa = parseFloat(cpaLead.value) || 0;
        } else if (conversions > 0) {
          cpa = spend / conversions;
        }
      } else if (conversions > 0) {
        cpa = spend / conversions;
      }

      // Calculate conversion rate (conversions / clicks)
      const conversionRate = clicks > 0 ? conversions / clicks : 0;

      // Map Meta objective to our objective
      const objectiveMap: Record<string, string> = {
        'OUTCOME_LEADS': 'leads',
        'LEAD_GENERATION': 'leads',
        'OUTCOME_SALES': 'purchases',
        'CONVERSIONS': 'purchases',
        'OUTCOME_TRAFFIC': 'traffic',
        'LINK_CLICKS': 'traffic',
        'OUTCOME_AWARENESS': 'awareness',
        'REACH': 'awareness',
        'BRAND_AWARENESS': 'awareness',
      };

      return {
        campaign_name: insight.campaign_name,
        objective: objectiveMap[insight.objective] || 'leads',
        date_range_start: insight.date_start,
        date_range_end: insight.date_stop,
        spend,
        impressions,
        clicks,
        conversions,
        cpm,
        cpc,
        cpa,
        conversion_rate: conversionRate,
        ctr: ctr / 100, // Convert percentage to decimal
        roas: null, // Would need revenue data to calculate
      };
    });
  }
}

export function createMetaAPI(accessToken: string): MetaAdsAPI {
  return new MetaAdsAPI(accessToken);
}

export type { MetaAdsAPI };
