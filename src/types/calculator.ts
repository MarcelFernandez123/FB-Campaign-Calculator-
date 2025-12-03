export type Objective = 'leads' | 'purchases' | 'traffic' | 'awareness';
export type TargetPeriod = 'daily' | 'weekly' | 'monthly';
export type CompetitionLevel = 'low' | 'medium' | 'high';

export interface CalculatorInputs {
  // Goal-based inputs
  objective: Objective;
  targetConversions: number;
  targetPeriod: TargetPeriod;

  // Historical performance (optional - for more accuracy)
  historicalCPM?: number;
  historicalCPA?: number;
  historicalConversionRate?: number;
  historicalCTR?: number;

  // Market conditions
  industry: string;
  audienceSize: number;
  competitionLevel: CompetitionLevel;

  // Constraints
  maxDailyBudget?: number;
  maxMonthlyBudget?: number;
  averageOrderValue?: number;
  targetROAS?: number;
}

export interface BudgetRange {
  daily: number;
  monthly: number;
  conversions: number;
}

export interface CalculatorOutputs {
  // Budget recommendations
  recommendedDailyBudget: number;
  recommendedMonthlyBudget: number;
  budgetRange: {
    conservative: BudgetRange;
    moderate: BudgetRange;
    aggressive: BudgetRange;
  };

  // Projected performance
  projectedImpressions: number;
  projectedClicks: number;
  projectedConversions: number;
  projectedCPA: number;
  projectedROAS?: number;

  // Metrics used
  effectiveCPM: number;
  effectiveCTR: number;
  effectiveConversionRate: number;

  // Confidence & notes
  confidenceScore: number;
  assumptions: string[];
  warnings: string[];
}

export interface EffectiveMetrics {
  cpm: number;
  ctr: number;
  conversionRate: number;
  cpa: number;
}

export interface IndustryBenchmarkData {
  industry: string;
  objective: string;
  avg_cpm: number | null;
  avg_cpc: number | null;
  avg_cpa: number | null;
  avg_conversion_rate: number | null;
  avg_ctr: number | null;
}
