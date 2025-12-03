import type {
  CalculatorInputs,
  CalculatorOutputs,
  EffectiveMetrics,
  IndustryBenchmarkData,
  BudgetRange,
} from '@/types/calculator';

// Default metrics when no data is available
const DEFAULT_METRICS = {
  cpm: 15.0,
  ctr: 0.01,
  conversionRate: 0.02,
  cpa: 50.0,
};

// Competition multipliers affect costs
const COMPETITION_MULTIPLIERS = {
  low: 0.85,
  medium: 1.0,
  high: 1.25,
};

// Period multipliers for daily/weekly/monthly conversions
const PERIOD_TO_DAILY = {
  daily: 1,
  weekly: 7,
  monthly: 30,
};

/**
 * Resolve effective metrics from historical data, benchmarks, or defaults
 */
export function resolveEffectiveMetrics(
  inputs: CalculatorInputs,
  benchmark?: IndustryBenchmarkData | null
): EffectiveMetrics {
  // Priority: Historical > Benchmark > Default
  const cpm = inputs.historicalCPM ?? benchmark?.avg_cpm ?? DEFAULT_METRICS.cpm;
  const ctr = inputs.historicalCTR ?? benchmark?.avg_ctr ?? DEFAULT_METRICS.ctr;
  const conversionRate =
    inputs.historicalConversionRate ??
    benchmark?.avg_conversion_rate ??
    DEFAULT_METRICS.conversionRate;
  const cpa = inputs.historicalCPA ?? benchmark?.avg_cpa ?? DEFAULT_METRICS.cpa;

  return { cpm, ctr, conversionRate, cpa };
}

/**
 * Apply market adjustments based on competition level
 */
export function applyMarketAdjustments(
  baseSpend: number,
  competitionLevel: CalculatorInputs['competitionLevel']
): number {
  return baseSpend * COMPETITION_MULTIPLIERS[competitionLevel];
}

/**
 * Convert spend to daily based on target period
 */
export function calculateDailyFromPeriod(
  totalSpend: number,
  targetPeriod: CalculatorInputs['targetPeriod']
): number {
  return totalSpend / PERIOD_TO_DAILY[targetPeriod];
}

/**
 * Check for audience saturation and generate warnings
 */
export function checkAudienceSaturation(
  dailyBudget: number,
  audienceSize: number,
  cpm: number
): { warning: boolean; message: string; frequency: number } {
  const dailyImpressions = (dailyBudget / cpm) * 1000;
  const monthlyImpressions = dailyImpressions * 30;
  const frequencyEstimate = monthlyImpressions / audienceSize;

  if (frequencyEstimate > 8) {
    return {
      warning: true,
      message: `High frequency warning: ~${frequencyEstimate.toFixed(1)} impressions per person per month. Consider expanding your audience.`,
      frequency: frequencyEstimate,
    };
  }
  if (frequencyEstimate > 5) {
    return {
      warning: true,
      message: `Moderate frequency: ~${frequencyEstimate.toFixed(1)} impressions per person per month. Monitor for ad fatigue.`,
      frequency: frequencyEstimate,
    };
  }
  return { warning: false, message: '', frequency: frequencyEstimate };
}

/**
 * Generate budget ranges (conservative, moderate, aggressive)
 */
export function generateBudgetRanges(
  dailyBudget: number,
  metrics: EffectiveMetrics
): {
  conservative: BudgetRange;
  moderate: BudgetRange;
  aggressive: BudgetRange;
} {
  const calculateConversions = (daily: number) => {
    const impressions = (daily * 30 / metrics.cpm) * 1000;
    const clicks = impressions * metrics.ctr;
    return Math.round(clicks * metrics.conversionRate);
  };

  const conservativeDaily = dailyBudget * 0.8;
  const aggressiveDaily = dailyBudget * 1.25;

  return {
    conservative: {
      daily: Math.round(conservativeDaily * 100) / 100,
      monthly: Math.round(conservativeDaily * 30 * 100) / 100,
      conversions: calculateConversions(conservativeDaily),
    },
    moderate: {
      daily: Math.round(dailyBudget * 100) / 100,
      monthly: Math.round(dailyBudget * 30 * 100) / 100,
      conversions: calculateConversions(dailyBudget),
    },
    aggressive: {
      daily: Math.round(aggressiveDaily * 100) / 100,
      monthly: Math.round(aggressiveDaily * 30 * 100) / 100,
      conversions: calculateConversions(aggressiveDaily),
    },
  };
}

/**
 * Project performance metrics at a given daily budget
 */
export function projectPerformance(
  dailyBudget: number,
  metrics: EffectiveMetrics
): {
  impressions: number;
  clicks: number;
  conversions: number;
  cpa: number;
} {
  const monthlyBudget = dailyBudget * 30;
  const impressions = (monthlyBudget / metrics.cpm) * 1000;
  const clicks = impressions * metrics.ctr;
  const conversions = clicks * metrics.conversionRate;
  const cpa = conversions > 0 ? monthlyBudget / conversions : 0;

  return {
    impressions: Math.round(impressions),
    clicks: Math.round(clicks),
    conversions: Math.round(conversions),
    cpa: Math.round(cpa * 100) / 100,
  };
}

/**
 * Calculate confidence score based on data quality
 */
export function calculateConfidenceScore(inputs: CalculatorInputs): number {
  let score = 50; // Base score

  // Historical data improves confidence
  if (inputs.historicalCPM) score += 12;
  if (inputs.historicalCPA) score += 13;
  if (inputs.historicalConversionRate) score += 15;
  if (inputs.historicalCTR) score += 10;

  // Having an audience size helps
  if (inputs.audienceSize > 0) score += 5;

  return Math.min(score, 100);
}

/**
 * Generate assumptions list based on inputs
 */
export function generateAssumptions(
  inputs: CalculatorInputs,
  metrics: EffectiveMetrics,
  hasBenchmark: boolean
): string[] {
  const assumptions: string[] = [];

  if (!inputs.historicalCPM) {
    assumptions.push(
      hasBenchmark
        ? `Using industry benchmark CPM of $${metrics.cpm.toFixed(2)}`
        : `Using default CPM of $${metrics.cpm.toFixed(2)}`
    );
  }

  if (!inputs.historicalCTR) {
    assumptions.push(
      hasBenchmark
        ? `Using industry benchmark CTR of ${(metrics.ctr * 100).toFixed(2)}%`
        : `Using default CTR of ${(metrics.ctr * 100).toFixed(2)}%`
    );
  }

  if (!inputs.historicalConversionRate) {
    assumptions.push(
      hasBenchmark
        ? `Using industry benchmark conversion rate of ${(metrics.conversionRate * 100).toFixed(2)}%`
        : `Using default conversion rate of ${(metrics.conversionRate * 100).toFixed(2)}%`
    );
  }

  assumptions.push(
    `Competition level set to ${inputs.competitionLevel} (${COMPETITION_MULTIPLIERS[inputs.competitionLevel]}x cost multiplier)`
  );

  return assumptions;
}

/**
 * Main budget calculation function
 */
export function calculateBudget(
  inputs: CalculatorInputs,
  benchmark?: IndustryBenchmarkData | null
): CalculatorOutputs {
  const warnings: string[] = [];

  // 1. Resolve effective metrics
  const metrics = resolveEffectiveMetrics(inputs, benchmark);

  // 2. Calculate required spend based on target conversions
  // Formula: conversions = impressions × CTR × conversion_rate
  // impressions = spend / CPM × 1000
  // Therefore: spend = (target_conversions / (CTR × conv_rate)) × (CPM / 1000)

  let requiredSpend: number;

  if (inputs.objective === 'traffic' || inputs.objective === 'awareness') {
    // For traffic/awareness, target is clicks or impressions
    // Treat targetConversions as target clicks for traffic, impressions/1000 for awareness
    if (inputs.objective === 'traffic') {
      // clicks = impressions × CTR
      // impressions = spend / CPM × 1000
      // clicks = (spend / CPM × 1000) × CTR
      // spend = clicks × CPM / (CTR × 1000)
      requiredSpend = (inputs.targetConversions * metrics.cpm) / (metrics.ctr * 1000);
    } else {
      // For awareness, targetConversions represents thousands of impressions
      requiredSpend = inputs.targetConversions * metrics.cpm;
    }
  } else {
    // For leads/purchases, work backwards from conversions
    const requiredClicks = inputs.targetConversions / metrics.conversionRate;
    const requiredImpressions = requiredClicks / metrics.ctr;
    requiredSpend = (requiredImpressions * metrics.cpm) / 1000;
  }

  // 3. Adjust for competition level
  const adjustedSpend = applyMarketAdjustments(requiredSpend, inputs.competitionLevel);

  // 4. Calculate daily budget from period
  const dailyBudget = calculateDailyFromPeriod(adjustedSpend, inputs.targetPeriod);

  // 5. Apply constraints
  let finalDailyBudget = dailyBudget;

  if (inputs.maxDailyBudget && dailyBudget > inputs.maxDailyBudget) {
    finalDailyBudget = inputs.maxDailyBudget;
    warnings.push(
      `Recommended budget ($${dailyBudget.toFixed(2)}/day) exceeds your max daily budget. Results constrained to $${inputs.maxDailyBudget}/day.`
    );
  }

  if (inputs.maxMonthlyBudget) {
    const maxDaily = inputs.maxMonthlyBudget / 30;
    if (finalDailyBudget > maxDaily) {
      finalDailyBudget = maxDaily;
      warnings.push(
        `Recommended budget exceeds your monthly limit. Results constrained to $${maxDaily.toFixed(2)}/day.`
      );
    }
  }

  // 6. Check audience saturation
  if (inputs.audienceSize > 0) {
    const saturation = checkAudienceSaturation(
      finalDailyBudget,
      inputs.audienceSize,
      metrics.cpm
    );
    if (saturation.warning) {
      warnings.push(saturation.message);
    }
  }

  // 7. Generate budget ranges
  const budgetRange = generateBudgetRanges(finalDailyBudget, metrics);

  // 8. Project performance
  const projections = projectPerformance(finalDailyBudget, metrics);

  // 9. Calculate ROAS if AOV is provided
  let projectedROAS: number | undefined;
  if (inputs.averageOrderValue && inputs.objective === 'purchases') {
    const revenue = projections.conversions * inputs.averageOrderValue;
    const monthlyBudget = finalDailyBudget * 30;
    projectedROAS = monthlyBudget > 0 ? revenue / monthlyBudget : 0;
    projectedROAS = Math.round(projectedROAS * 100) / 100;

    if (inputs.targetROAS && projectedROAS < inputs.targetROAS) {
      warnings.push(
        `Projected ROAS (${projectedROAS}x) is below your target ROAS (${inputs.targetROAS}x). Consider improving conversion rates or reducing costs.`
      );
    }
  }

  // 10. Calculate confidence and generate assumptions
  const confidenceScore = calculateConfidenceScore(inputs);
  const assumptions = generateAssumptions(inputs, metrics, !!benchmark);

  return {
    recommendedDailyBudget: Math.round(finalDailyBudget * 100) / 100,
    recommendedMonthlyBudget: Math.round(finalDailyBudget * 30 * 100) / 100,
    budgetRange,
    projectedImpressions: projections.impressions,
    projectedClicks: projections.clicks,
    projectedConversions: projections.conversions,
    projectedCPA: projections.cpa,
    projectedROAS,
    effectiveCPM: metrics.cpm,
    effectiveCTR: metrics.ctr,
    effectiveConversionRate: metrics.conversionRate,
    confidenceScore,
    assumptions,
    warnings,
  };
}
