-- Clients table
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Campaigns historical data
CREATE TABLE IF NOT EXISTS campaign_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  campaign_name TEXT NOT NULL,
  objective TEXT NOT NULL,
  date_range_start DATE,
  date_range_end DATE,
  spend DECIMAL(10,2),
  impressions INTEGER,
  clicks INTEGER,
  conversions INTEGER,
  cpm DECIMAL(10,4),
  cpc DECIMAL(10,4),
  cpa DECIMAL(10,4),
  conversion_rate DECIMAL(5,4),
  roas DECIMAL(10,4),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Industry benchmarks
CREATE TABLE IF NOT EXISTS industry_benchmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  industry TEXT NOT NULL,
  objective TEXT NOT NULL,
  avg_cpm DECIMAL(10,4),
  avg_cpc DECIMAL(10,4),
  avg_cpa DECIMAL(10,4),
  avg_conversion_rate DECIMAL(5,4),
  avg_ctr DECIMAL(5,4),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Saved calculations
CREATE TABLE IF NOT EXISTS budget_calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  calculation_name TEXT,
  inputs JSONB,
  outputs JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_campaign_history_client_id ON campaign_history(client_id);
CREATE INDEX IF NOT EXISTS idx_campaign_history_objective ON campaign_history(objective);
CREATE INDEX IF NOT EXISTS idx_industry_benchmarks_industry ON industry_benchmarks(industry);
CREATE INDEX IF NOT EXISTS idx_industry_benchmarks_objective ON industry_benchmarks(objective);
CREATE INDEX IF NOT EXISTS idx_budget_calculations_client_id ON budget_calculations(client_id);

-- Enable Row Level Security (optional - can be configured later)
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE industry_benchmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_calculations ENABLE ROW LEVEL SECURITY;

-- Allow public read access to industry_benchmarks (they're not sensitive)
CREATE POLICY IF NOT EXISTS "Allow public read access to benchmarks" ON industry_benchmarks
  FOR SELECT USING (true);

-- Allow public access to all tables for now (you can restrict later with auth)
CREATE POLICY IF NOT EXISTS "Allow public access to clients" ON clients FOR ALL USING (true);
CREATE POLICY IF NOT EXISTS "Allow public access to campaign_history" ON campaign_history FOR ALL USING (true);
CREATE POLICY IF NOT EXISTS "Allow public access to budget_calculations" ON budget_calculations FOR ALL USING (true);
