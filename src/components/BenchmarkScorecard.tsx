'use client';

import { useMemo } from 'react';
import { BarChart2, TrendingUp, TrendingDown, Minus, Award, AlertTriangle } from 'lucide-react';

interface BenchmarkScorecardProps {
  clientMetrics: {
    cpm: number;
    cpc: number;
    ctr: number;
    cpa: number;
    conversionRate: number;
  };
  industryBenchmarks: {
    avg_cpm: number;
    avg_cpc: number;
    avg_ctr: number;
    avg_cpa: number;
    avg_conversion_rate: number;
  };
  industry: string;
  objective: string;
}

interface MetricScore {
  name: string;
  clientValue: number;
  benchmarkValue: number;
  percentDiff: number;
  status: 'excellent' | 'good' | 'average' | 'below' | 'poor';
  isLowerBetter: boolean;
  unit: string;
  score: number; // 0-100
}

export function BenchmarkScorecard({
  clientMetrics,
  industryBenchmarks,
  industry,
  objective,
}: BenchmarkScorecardProps) {
  const scores = useMemo(() => {
    const calculateScore = (
      clientValue: number,
      benchmarkValue: number,
      isLowerBetter: boolean
    ): { percentDiff: number; status: MetricScore['status']; score: number } => {
      if (!benchmarkValue || !clientValue) {
        return { percentDiff: 0, status: 'average', score: 50 };
      }

      const percentDiff = ((clientValue - benchmarkValue) / benchmarkValue) * 100;
      let adjustedDiff = isLowerBetter ? -percentDiff : percentDiff;

      let status: MetricScore['status'];
      let score: number;

      if (adjustedDiff >= 30) {
        status = 'excellent';
        score = 95;
      } else if (adjustedDiff >= 10) {
        status = 'good';
        score = 75;
      } else if (adjustedDiff >= -10) {
        status = 'average';
        score = 50;
      } else if (adjustedDiff >= -30) {
        status = 'below';
        score = 30;
      } else {
        status = 'poor';
        score = 10;
      }

      return { percentDiff, status, score };
    };

    const metrics: MetricScore[] = [
      {
        name: 'CPM (Cost per 1000)',
        clientValue: clientMetrics.cpm,
        benchmarkValue: industryBenchmarks.avg_cpm,
        isLowerBetter: true,
        unit: '$',
        ...calculateScore(clientMetrics.cpm, industryBenchmarks.avg_cpm, true),
      },
      {
        name: 'CPC (Cost per Click)',
        clientValue: clientMetrics.cpc,
        benchmarkValue: industryBenchmarks.avg_cpc,
        isLowerBetter: true,
        unit: '$',
        ...calculateScore(clientMetrics.cpc, industryBenchmarks.avg_cpc, true),
      },
      {
        name: 'CTR (Click-through Rate)',
        clientValue: clientMetrics.ctr * 100,
        benchmarkValue: industryBenchmarks.avg_ctr * 100,
        isLowerBetter: false,
        unit: '%',
        ...calculateScore(clientMetrics.ctr, industryBenchmarks.avg_ctr, false),
      },
      {
        name: 'CPA (Cost per Acquisition)',
        clientValue: clientMetrics.cpa,
        benchmarkValue: industryBenchmarks.avg_cpa,
        isLowerBetter: true,
        unit: '$',
        ...calculateScore(clientMetrics.cpa, industryBenchmarks.avg_cpa, true),
      },
      {
        name: 'Conversion Rate',
        clientValue: clientMetrics.conversionRate * 100,
        benchmarkValue: industryBenchmarks.avg_conversion_rate * 100,
        isLowerBetter: false,
        unit: '%',
        ...calculateScore(clientMetrics.conversionRate, industryBenchmarks.avg_conversion_rate, false),
      },
    ];

    return metrics;
  }, [clientMetrics, industryBenchmarks]);

  const overallScore = useMemo(() => {
    const validScores = scores.filter((s) => s.clientValue > 0 && s.benchmarkValue > 0);
    if (validScores.length === 0) return 0;
    return Math.round(validScores.reduce((sum, s) => sum + s.score, 0) / validScores.length);
  }, [scores]);

  const getStatusColor = (status: MetricScore['status']) => {
    switch (status) {
      case 'excellent':
        return 'text-green-600 bg-green-50';
      case 'good':
        return 'text-emerald-600 bg-emerald-50';
      case 'average':
        return 'text-yellow-600 bg-yellow-50';
      case 'below':
        return 'text-orange-600 bg-orange-50';
      case 'poor':
        return 'text-red-600 bg-red-50';
    }
  };

  const getStatusIcon = (status: MetricScore['status'], isLowerBetter: boolean, percentDiff: number) => {
    const isPositive = isLowerBetter ? percentDiff < 0 : percentDiff > 0;
    if (Math.abs(percentDiff) < 5) {
      return <Minus className="w-4 h-4 text-gray-400" />;
    }
    return isPositive ? (
      <TrendingUp className="w-4 h-4 text-green-500" />
    ) : (
      <TrendingDown className="w-4 h-4 text-red-500" />
    );
  };

  const getOverallGrade = (score: number) => {
    if (score >= 85) return { grade: 'A', color: 'text-green-600', label: 'Excellent' };
    if (score >= 70) return { grade: 'B', color: 'text-emerald-600', label: 'Good' };
    if (score >= 50) return { grade: 'C', color: 'text-yellow-600', label: 'Average' };
    if (score >= 30) return { grade: 'D', color: 'text-orange-600', label: 'Below Average' };
    return { grade: 'F', color: 'text-red-600', label: 'Needs Improvement' };
  };

  const grade = getOverallGrade(overallScore);

  const formatValue = (value: number, unit: string) => {
    if (unit === '$') {
      return `$${value.toFixed(2)}`;
    }
    return `${value.toFixed(2)}%`;
  };

  // Generate recommendations based on scores
  const recommendations = useMemo(() => {
    const recs: string[] = [];

    scores.forEach((metric) => {
      if (metric.status === 'poor' || metric.status === 'below') {
        switch (metric.name) {
          case 'CPM (Cost per 1000)':
            recs.push('High CPM: Test different placements (Stories, Reels) and expand audience targeting');
            break;
          case 'CPC (Cost per Click)':
            recs.push('High CPC: Improve ad creative and test different hooks. Consider video ads.');
            break;
          case 'CTR (Click-through Rate)':
            recs.push('Low CTR: Test new ad formats, stronger CTAs, and more compelling visuals');
            break;
          case 'CPA (Cost per Acquisition)':
            recs.push('High CPA: Optimize landing page, test different offers, or narrow targeting');
            break;
          case 'Conversion Rate':
            recs.push('Low conversion: Improve landing page speed, simplify forms, add social proof');
            break;
        }
      }
    });

    if (recs.length === 0 && overallScore >= 70) {
      recs.push('Performance is strong! Consider scaling budget by 20% while maintaining current strategies.');
    }

    return recs;
  }, [scores, overallScore]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <BarChart2 className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Performance Scorecard</h3>
            <p className="text-sm text-gray-500">vs {industry} benchmarks ({objective})</p>
          </div>
        </div>

        {/* Overall Grade */}
        <div className="text-center">
          <div className={`text-4xl font-bold ${grade.color}`}>{grade.grade}</div>
          <p className="text-xs text-gray-500">{grade.label}</p>
        </div>
      </div>

      {/* Score Bar */}
      <div className="relative">
        <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              overallScore >= 70 ? 'bg-green-500' : overallScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${overallScore}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>0</span>
          <span>50</span>
          <span>100</span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="space-y-3">
        {scores.map((metric) => (
          <div
            key={metric.name}
            className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              {getStatusIcon(metric.status, metric.isLowerBetter, metric.percentDiff)}
              <div>
                <p className="text-sm font-medium text-gray-900">{metric.name}</p>
                <p className="text-xs text-gray-500">
                  You: {formatValue(metric.clientValue, metric.unit)} | Benchmark: {formatValue(metric.benchmarkValue, metric.unit)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(metric.status)}`}
              >
                {metric.status}
              </span>
              <span className={`text-sm font-medium ${metric.percentDiff > 0 ? (metric.isLowerBetter ? 'text-red-600' : 'text-green-600') : (metric.isLowerBetter ? 'text-green-600' : 'text-red-600')}`}>
                {metric.percentDiff > 0 ? '+' : ''}{metric.percentDiff.toFixed(0)}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            {overallScore >= 70 ? (
              <Award className="w-5 h-5 text-blue-600 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5" />
            )}
            <div>
              <h4 className="font-medium text-blue-900">Recommendations</h4>
              <ul className="text-sm text-blue-800 mt-2 space-y-1">
                {recommendations.map((rec, i) => (
                  <li key={i}>• {rec}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
        {(['excellent', 'good', 'average', 'below', 'poor'] as const).map((status) => (
          <div key={status} className="flex items-center gap-1.5">
            <div className={`w-3 h-3 rounded-full ${getStatusColor(status).replace('text-', 'bg-').replace('-600', '-500').replace(' bg-', ' ')}`} />
            <span className="text-xs text-gray-500 capitalize">{status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
