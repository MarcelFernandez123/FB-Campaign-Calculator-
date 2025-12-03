'use client';

import { useMemo } from 'react';
import { TrendingUp, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

interface BudgetPacingProps {
  recommendedDailyBudget: number;
  targetConversions: number;
  projectedCPA: number;
  targetPeriod: 'daily' | 'weekly' | 'monthly';
}

interface WeeklyPlan {
  week: number;
  weekLabel: string;
  dailyBudget: number;
  weeklyBudget: number;
  cumulativeSpend: number;
  expectedConversions: number;
  cumulativeConversions: number;
  phase: 'learning' | 'scaling' | 'optimization';
  phaseLabel: string;
  notes: string;
}

export function BudgetPacing({
  recommendedDailyBudget,
  targetConversions,
  projectedCPA,
  targetPeriod,
}: BudgetPacingProps) {
  const pacingPlan = useMemo(() => {
    // Facebook's learning phase typically needs 50 conversions per week
    // We'll create a 4-week ramp-up plan
    const learningPhaseMultiplier = 0.5; // Start at 50% of recommended budget
    const scalingPhaseMultiplier = 0.75; // Scale to 75%
    const optimizationPhaseMultiplier = 1.0; // Full budget

    const weeks: WeeklyPlan[] = [];
    let cumulativeSpend = 0;
    let cumulativeConversions = 0;

    // Convert target to monthly for calculations
    let monthlyTarget = targetConversions;
    if (targetPeriod === 'daily') {
      monthlyTarget = targetConversions * 30;
    } else if (targetPeriod === 'weekly') {
      monthlyTarget = targetConversions * 4;
    }

    const weeklyTargetAtFull = monthlyTarget / 4;

    for (let week = 1; week <= 8; week++) {
      let multiplier: number;
      let phase: 'learning' | 'scaling' | 'optimization';
      let phaseLabel: string;
      let notes: string;

      if (week === 1) {
        multiplier = learningPhaseMultiplier;
        phase = 'learning';
        phaseLabel = 'Learning Phase';
        notes = 'Start conservative. Facebook is learning your audience.';
      } else if (week === 2) {
        multiplier = 0.65;
        phase = 'learning';
        phaseLabel = 'Learning Phase';
        notes = 'Monitor CPA closely. Exit learning phase needs ~50 conversions.';
      } else if (week === 3) {
        multiplier = scalingPhaseMultiplier;
        phase = 'scaling';
        phaseLabel = 'Scaling Phase';
        notes = 'Increase budget if CPA is stable. Test new audiences.';
      } else if (week === 4) {
        multiplier = 0.85;
        phase = 'scaling';
        phaseLabel = 'Scaling Phase';
        notes = 'Continue scaling if performance holds.';
      } else {
        multiplier = optimizationPhaseMultiplier;
        phase = 'optimization';
        phaseLabel = 'Optimization';
        notes = week === 5
          ? 'Full budget reached. Focus on optimization.'
          : 'Maintain and optimize. Consider 20% increases if CPA is below target.';
      }

      const dailyBudget = recommendedDailyBudget * multiplier;
      const weeklyBudget = dailyBudget * 7;
      cumulativeSpend += weeklyBudget;

      // CPA is typically higher during learning phase
      const cpaPenalty = phase === 'learning' ? 1.3 : phase === 'scaling' ? 1.1 : 1.0;
      const adjustedCPA = projectedCPA * cpaPenalty;
      const expectedConversions = weeklyBudget / adjustedCPA;
      cumulativeConversions += expectedConversions;

      weeks.push({
        week,
        weekLabel: `Week ${week}`,
        dailyBudget,
        weeklyBudget,
        cumulativeSpend,
        expectedConversions,
        cumulativeConversions,
        phase,
        phaseLabel,
        notes,
      });
    }

    return weeks;
  }, [recommendedDailyBudget, targetConversions, projectedCPA, targetPeriod]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'learning':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'scaling':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'optimization':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPhaseIcon = (phase: string) => {
    switch (phase) {
      case 'learning':
        return <AlertCircle className="w-4 h-4" />;
      case 'scaling':
        return <TrendingUp className="w-4 h-4" />;
      case 'optimization':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Calendar className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Budget Pacing Plan</h3>
          <p className="text-sm text-gray-500">8-week ramp-up strategy for optimal results</p>
        </div>
      </div>

      {/* Learning Phase Warning */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-yellow-800">Facebook Learning Phase</h4>
            <p className="text-sm text-yellow-700 mt-1">
              New campaigns need ~50 conversions per ad set per week to exit the learning phase.
              During learning, CPA is typically 20-30% higher. Avoid making changes during this period.
            </p>
          </div>
        </div>
      </div>

      {/* Budget Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={pacingPlan}>
            <defs>
              <linearGradient id="budgetGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis
              dataKey="weekLabel"
              tick={{ fontSize: 12, fill: '#6B7280' }}
              axisLine={{ stroke: '#E5E7EB' }}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#6B7280' }}
              axisLine={{ stroke: '#E5E7EB' }}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip
              formatter={(value: number, name: string) => {
                if (name === 'dailyBudget') return [formatCurrency(value), 'Daily Budget'];
                if (name === 'expectedConversions') return [value.toFixed(1), 'Expected Conversions'];
                return [value, name];
              }}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
            />
            <Area
              type="monotone"
              dataKey="dailyBudget"
              stroke="#8B5CF6"
              strokeWidth={2}
              fill="url(#budgetGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Weekly Breakdown Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-2 font-medium text-gray-600">Week</th>
              <th className="text-left py-3 px-2 font-medium text-gray-600">Phase</th>
              <th className="text-right py-3 px-2 font-medium text-gray-600">Daily</th>
              <th className="text-right py-3 px-2 font-medium text-gray-600">Weekly</th>
              <th className="text-right py-3 px-2 font-medium text-gray-600">Est. Conv.</th>
              <th className="text-left py-3 px-2 font-medium text-gray-600">Notes</th>
            </tr>
          </thead>
          <tbody>
            {pacingPlan.slice(0, 6).map((week) => (
              <tr key={week.week} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-2 font-medium">{week.weekLabel}</td>
                <td className="py-3 px-2">
                  <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border ${getPhaseColor(week.phase)}`}>
                    {getPhaseIcon(week.phase)}
                    {week.phaseLabel}
                  </span>
                </td>
                <td className="py-3 px-2 text-right font-mono">{formatCurrency(week.dailyBudget)}</td>
                <td className="py-3 px-2 text-right font-mono">{formatCurrency(week.weeklyBudget)}</td>
                <td className="py-3 px-2 text-right font-mono">{week.expectedConversions.toFixed(0)}</td>
                <td className="py-3 px-2 text-gray-500 text-xs max-w-[200px]">{week.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
        <div className="text-center">
          <p className="text-sm text-gray-500">Total 8-Week Spend</p>
          <p className="text-xl font-bold text-gray-900">
            {formatCurrency(pacingPlan[pacingPlan.length - 1]?.cumulativeSpend || 0)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-500">Est. Total Conversions</p>
          <p className="text-xl font-bold text-purple-600">
            {Math.round(pacingPlan[pacingPlan.length - 1]?.cumulativeConversions || 0)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-500">Time to Full Budget</p>
          <p className="text-xl font-bold text-gray-900">5 weeks</p>
        </div>
      </div>

      {/* Pro Tips */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-2">💡 Scaling Tips</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Never increase budget by more than 20% at a time</li>
          <li>• Wait 3-4 days between budget changes</li>
          <li>• If CPA spikes after scaling, reduce budget by 10-15%</li>
          <li>• Duplicate winning ad sets instead of scaling existing ones for faster scaling</li>
        </ul>
      </div>
    </div>
  );
}
