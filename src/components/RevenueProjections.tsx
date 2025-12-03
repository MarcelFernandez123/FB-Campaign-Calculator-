'use client';

import { useState, useMemo } from 'react';
import { DollarSign, TrendingUp, Target, Calculator } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface RevenueProjectionsProps {
  currentCPA: number;
  currentConversionRate: number;
  averageOrderValue?: number;
  objective: string;
}

export function RevenueProjections({
  currentCPA,
  currentConversionRate,
  averageOrderValue = 100,
  objective,
}: RevenueProjectionsProps) {
  const [targetRevenue, setTargetRevenue] = useState<number>(50000);
  const [targetROAS, setTargetROAS] = useState<number>(3);
  const [calculationMode, setCalculationMode] = useState<'revenue' | 'roas'>('revenue');

  const projections = useMemo(() => {
    if (calculationMode === 'revenue') {
      // Work backwards from revenue target
      const requiredSales = targetRevenue / averageOrderValue;
      const requiredBudget = requiredSales * currentCPA;
      const achievedROAS = targetRevenue / requiredBudget;
      const dailyBudget = requiredBudget / 30;
      const profitMargin = 0.4; // Assume 40% profit margin
      const grossProfit = targetRevenue * profitMargin;
      const netProfit = grossProfit - requiredBudget;
      const profitableROAS = 1 / profitMargin; // Break-even ROAS

      return {
        mode: 'revenue' as const,
        targetRevenue,
        requiredSales: Math.round(requiredSales),
        requiredBudget,
        dailyBudget,
        achievedROAS,
        grossProfit,
        netProfit,
        isProfitable: achievedROAS >= profitableROAS,
        breakEvenROAS: profitableROAS,
        scenarios: [
          {
            name: 'Conservative',
            budget: requiredBudget * 0.8,
            revenue: targetRevenue * 0.7,
            roas: (targetRevenue * 0.7) / (requiredBudget * 0.8),
          },
          {
            name: 'Moderate',
            budget: requiredBudget,
            revenue: targetRevenue,
            roas: achievedROAS,
          },
          {
            name: 'Aggressive',
            budget: requiredBudget * 1.3,
            revenue: targetRevenue * 1.2,
            roas: (targetRevenue * 1.2) / (requiredBudget * 1.3),
          },
        ],
      };
    } else {
      // Work backwards from target ROAS
      // ROAS = Revenue / Ad Spend
      // If we want X ROAS with $Y spend, Revenue = X * Y
      const monthlyBudgets = [5000, 10000, 20000, 30000, 50000];
      const scenarios = monthlyBudgets.map((budget) => {
        const expectedRevenue = budget * targetROAS;
        const expectedSales = expectedRevenue / averageOrderValue;
        const impliedCPA = budget / expectedSales;
        const isFeasible = impliedCPA >= currentCPA * 0.8; // Within 20% of current CPA

        return {
          budget,
          revenue: expectedRevenue,
          sales: Math.round(expectedSales),
          impliedCPA,
          isFeasible,
          roas: targetROAS,
        };
      });

      return {
        mode: 'roas' as const,
        targetROAS,
        scenarios,
        currentCPA,
        averageOrderValue,
      };
    }
  }, [targetRevenue, targetROAS, calculationMode, currentCPA, averageOrderValue]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-green-100 rounded-lg">
          <DollarSign className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">ROI & Revenue Projections</h3>
          <p className="text-sm text-gray-500">Calculate budget needed to hit revenue targets</p>
        </div>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
        <button
          onClick={() => setCalculationMode('revenue')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            calculationMode === 'revenue'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Target className="w-4 h-4 inline mr-2" />
          Revenue Target
        </button>
        <button
          onClick={() => setCalculationMode('roas')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            calculationMode === 'roas'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <TrendingUp className="w-4 h-4 inline mr-2" />
          ROAS Target
        </button>
      </div>

      {calculationMode === 'revenue' ? (
        <>
          {/* Revenue Target Input */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monthly Revenue Target
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="number"
                  value={targetRevenue}
                  onChange={(e) => setTargetRevenue(Number(e.target.value))}
                  className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="50000"
                />
              </div>
            </div>

            {/* Quick Select Buttons */}
            <div className="flex gap-2 flex-wrap">
              {[10000, 25000, 50000, 100000, 250000].map((amount) => (
                <button
                  key={amount}
                  onClick={() => setTargetRevenue(amount)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    targetRevenue === amount
                      ? 'bg-green-100 text-green-800 border border-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {formatCurrency(amount)}
                </button>
              ))}
            </div>
          </div>

          {/* Results */}
          {projections.mode === 'revenue' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-500">Required Budget</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(projections.requiredBudget)}/mo
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatCurrency(projections.dailyBudget)}/day
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-500">Expected ROAS</p>
                  <p className={`text-2xl font-bold ${projections.isProfitable ? 'text-green-600' : 'text-red-600'}`}>
                    {projections.achievedROAS.toFixed(2)}x
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Break-even: {projections.breakEvenROAS.toFixed(1)}x
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-500">Required Sales</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {projections.requiredSales}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    @ {formatCurrency(averageOrderValue)} AOV
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-500">Est. Net Profit</p>
                  <p className={`text-2xl font-bold ${projections.netProfit > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(projections.netProfit)}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    @ 40% margin
                  </p>
                </div>
              </div>

              {/* Profitability Alert */}
              {!projections.isProfitable && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-red-800">
                    <strong>⚠️ Warning:</strong> At current CPA ({formatCurrency(currentCPA)}),
                    this revenue target may not be profitable. Consider improving conversion rates
                    or reducing CPA before scaling.
                  </p>
                </div>
              )}

              {/* Scenario Chart */}
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={projections.scenarios} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis
                      type="number"
                      tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                      tick={{ fontSize: 12, fill: '#6B7280' }}
                    />
                    <YAxis
                      dataKey="name"
                      type="category"
                      tick={{ fontSize: 12, fill: '#6B7280' }}
                      width={80}
                    />
                    <Tooltip
                      formatter={(value: number, name: string) => [formatCurrency(value), name === 'budget' ? 'Budget' : 'Revenue']}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="budget" fill="#94A3B8" name="Budget" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="revenue" fill="#22C55E" name="Revenue" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </>
      ) : (
        <>
          {/* ROAS Target Input */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target ROAS
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  value={targetROAS}
                  onChange={(e) => setTargetROAS(Number(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="3.0"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">x</span>
              </div>
            </div>

            {/* Quick Select Buttons */}
            <div className="flex gap-2 flex-wrap">
              {[2, 2.5, 3, 4, 5].map((roas) => (
                <button
                  key={roas}
                  onClick={() => setTargetROAS(roas)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    targetROAS === roas
                      ? 'bg-green-100 text-green-800 border border-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {roas}x ROAS
                </button>
              ))}
            </div>
          </div>

          {/* ROAS Scenarios Table */}
          {projections.mode === 'roas' && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-2 font-medium text-gray-600">Budget</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-600">Revenue</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-600">Sales</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-600">Req. CPA</th>
                    <th className="text-center py-3 px-2 font-medium text-gray-600">Feasibility</th>
                  </tr>
                </thead>
                <tbody>
                  {projections.scenarios.map((scenario) => (
                    <tr key={scenario.budget} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-2 font-medium">{formatCurrency(scenario.budget)}/mo</td>
                      <td className="py-3 px-2 text-right font-mono text-green-600">
                        {formatCurrency(scenario.revenue)}
                      </td>
                      <td className="py-3 px-2 text-right font-mono">{scenario.sales}</td>
                      <td className="py-3 px-2 text-right font-mono">
                        {formatCurrency(scenario.impliedCPA)}
                      </td>
                      <td className="py-3 px-2 text-center">
                        {scenario.isFeasible ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Achievable
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            Challenging
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-gray-500 mt-2">
                * Based on current CPA of {formatCurrency(currentCPA)} and AOV of {formatCurrency(averageOrderValue)}
              </p>
            </div>
          )}
        </>
      )}

      {/* Pro Tips */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-2">💰 Revenue Optimization Tips</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Increase AOV with bundles, upsells, and cross-sells</li>
          <li>• Improve conversion rate with better landing pages</li>
          <li>• Lower CPA by refining audience targeting</li>
          <li>• Target {targetROAS >= 3 ? '3x+' : '2.5x+'} ROAS for sustainable profitability</li>
        </ul>
      </div>
    </div>
  );
}
