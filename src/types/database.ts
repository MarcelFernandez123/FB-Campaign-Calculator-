export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string;
          name: string;
          industry: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          industry?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          industry?: string | null;
          created_at?: string;
        };
      };
      campaign_history: {
        Row: {
          id: string;
          client_id: string | null;
          campaign_name: string;
          objective: string;
          date_range_start: string | null;
          date_range_end: string | null;
          spend: number | null;
          impressions: number | null;
          clicks: number | null;
          conversions: number | null;
          cpm: number | null;
          cpc: number | null;
          cpa: number | null;
          conversion_rate: number | null;
          roas: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id?: string | null;
          campaign_name: string;
          objective: string;
          date_range_start?: string | null;
          date_range_end?: string | null;
          spend?: number | null;
          impressions?: number | null;
          clicks?: number | null;
          conversions?: number | null;
          cpm?: number | null;
          cpc?: number | null;
          cpa?: number | null;
          conversion_rate?: number | null;
          roas?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string | null;
          campaign_name?: string;
          objective?: string;
          date_range_start?: string | null;
          date_range_end?: string | null;
          spend?: number | null;
          impressions?: number | null;
          clicks?: number | null;
          conversions?: number | null;
          cpm?: number | null;
          cpc?: number | null;
          cpa?: number | null;
          conversion_rate?: number | null;
          roas?: number | null;
          created_at?: string;
        };
      };
      industry_benchmarks: {
        Row: {
          id: string;
          industry: string;
          objective: string;
          avg_cpm: number | null;
          avg_cpc: number | null;
          avg_cpa: number | null;
          avg_conversion_rate: number | null;
          avg_ctr: number | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          industry: string;
          objective: string;
          avg_cpm?: number | null;
          avg_cpc?: number | null;
          avg_cpa?: number | null;
          avg_conversion_rate?: number | null;
          avg_ctr?: number | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          industry?: string;
          objective?: string;
          avg_cpm?: number | null;
          avg_cpc?: number | null;
          avg_cpa?: number | null;
          avg_conversion_rate?: number | null;
          avg_ctr?: number | null;
          updated_at?: string;
        };
      };
      budget_calculations: {
        Row: {
          id: string;
          client_id: string | null;
          calculation_name: string | null;
          inputs: Json | null;
          outputs: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id?: string | null;
          calculation_name?: string | null;
          inputs?: Json | null;
          outputs?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string | null;
          calculation_name?: string | null;
          inputs?: Json | null;
          outputs?: Json | null;
          created_at?: string;
        };
      };
    };
  };
}

export type Client = Database['public']['Tables']['clients']['Row'];
export type CampaignHistory = Database['public']['Tables']['campaign_history']['Row'];
export type IndustryBenchmark = Database['public']['Tables']['industry_benchmarks']['Row'];
export type BudgetCalculation = Database['public']['Tables']['budget_calculations']['Row'];
