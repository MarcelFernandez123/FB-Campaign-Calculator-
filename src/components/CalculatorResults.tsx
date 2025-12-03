'use client';

import { useCalculatorStore } from '@/store/calculator-store';
import { AlertTriangle, CheckCircle, Info } from 'lucide-react';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

function formatPercent(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

export function CalculatorResults() {
  const { outputs, inputs, hasCalculated } = useCalculatorStore();

  if (!hasCalculated || !outputs) {
    return (
      <div className="bg-gray-50 rounded-2xl p-8 text-center">
        <div className="text-gray-400 text-6xl mb-4">📊</div>
        <h3 className="text-xl font-semibold text-gray-600">No Results Yet</h3>
        <p className="text-gray-500 mt-2">
          Fill in your campaign details and click Calculate to see your budget recommendations.
        </p>
      </div>
    );
  }

  const getScenarioStyle = (type: 'conservative' | 'moderate' | 'aggressive') => {
    switch (type) {
      case 'conservative':
        return 'bg-blue-50 border-blue-200';
      case 'moderate':
        return 'bg-green-50 border-green-200 ring-2 ring-green-500';
      case 'aggressive':
        return 'bg-orange-50 border-orange-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Recommendation */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold opacity-90">Recommended Budget</h3>
          <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
            <span className="text-sm">Confidence:</span>
            <span className="font-bold">{outputs.confidenceScore}%</span>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <div className="text-sm opacity-80 mb-1">Daily Budget</div>
            <div className="text-4xl font-bold">{formatCurrency(outputs.recommendedDailyBudget)}</div>
          </div>
          <div>
            <div className="text-sm opacity-80 mb-1">Monthly Budget</div>
            <div className="text-4xl font-bold">{formatCurrency(outputs.recommendedMonthlyBudget)}</div>
          </div>
        </div>
      </div>

      {/* Budget Scenarios */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Budget Scenarios</h3>
        <div className="grid md:grid-cols-3 gap-4">
          {(['conservative', 'moderate', 'aggressive'] as const).map((scenario) => (
            <div
              key={scenario}
              className={`rounded-xl border-2 p-4 ${getScenarioStyle(scenario)}`}
            >
              <div className="text-sm font-medium text-gray-600 capitalize mb-2">
                {scenario}
                {scenario === 'moderate' && (
                  <span className="ml-2 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                    Recommended
                  </span>
                )}
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {formatCurrency(outputs.budgetRange[scenario].daily)}
                <span className="text-sm font-normal text-gray-500">/day</span>
              </div>
              <div className="text-sm text-gray-600 mt-1">
                {formatCurrency(outputs.budgetRange[scenario].monthly)}/month
              </div>
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  Est. {inputs.objective === 'traffic' ? 'clicks' : inputs.objective === 'awareness' ? 'reach' : 'conversions'}:
                </div>
                <div className="text-lg font-semibold text-gray-900">
                  ~{formatNumber(outputs.budgetRange[scenario].conversions)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Projected Performance */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Projected Monthly Performance</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-sm text-gray-500 mb-1">Impressions</div>
            <div className="text-xl font-bold text-gray-900">
              ~{formatNumber(outputs.projectedImpressions)}
            </div>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-sm text-gray-500 mb-1">Clicks</div>
            <div className="text-xl font-bold text-gray-900">
              ~{formatNumber(outputs.projectedClicks)}
            </div>
            <div className="text-xs text-gray-400">
              {formatPercent(outputs.effectiveCTR)} CTR
            </div>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-sm text-gray-500 mb-1">
              {inputs.objective === 'traffic' ? 'Clicks' : 'Conversions'}
            </div>
            <div className="text-xl font-bold text-gray-900">
              ~{formatNumber(outputs.projectedConversions)}
            </div>
            {inputs.objective !== 'traffic' && inputs.objective !== 'awareness' && (
              <div className="text-xs text-gray-400">
                {formatPercent(outputs.effectiveConversionRate)} conv. rate
              </div>
            )}
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-sm text-gray-500 mb-1">
              {inputs.objective === 'traffic' ? 'CPC' : 'CPA'}
            </div>
            <div className="text-xl font-bold text-gray-900">
              {formatCurrency(outputs.projectedCPA)}
            </div>
          </div>
        </div>

        {outputs.projectedROAS !== undefined && (
          <div className="mt-4 bg-green-50 rounded-xl p-4 border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-green-700 mb-1">Projected ROAS</div>
                <div className="text-2xl font-bold text-green-800">
                  {outputs.projectedROAS.toFixed(2)}x
                </div>
              </div>
              {inputs.targetROAS && (
                <div className="text-right">
                  <div className="text-sm text-gray-500">Target ROAS</div>
                  <div className="text-lg font-semibold text-gray-700">{inputs.targetROAS}x</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Metrics Used */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Metrics Used in Calculation</h3>
        <div className="grid grid-cols-3 gap-4 bg-gray-50 rounded-xl p-4">
          <div className="text-center">
            <div className="text-sm text-gray-500">CPM</div>
            <div className="font-semibold text-gray-900">{formatCurrency(outputs.effectiveCPM)}</div>
          </div>
          <div className="text-center border-x border-gray-200">
            <div className="text-sm text-gray-500">CTR</div>
            <div className="font-semibold text-gray-900">{formatPercent(outputs.effectiveCTR)}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-500">Conv. Rate</div>
            <div className="font-semibold text-gray-900">
              {formatPercent(outputs.effectiveConversionRate)}
            </div>
          </div>
        </div>
      </div>

      {/* Warnings */}
      {outputs.warnings.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Warnings
          </h3>
          {outputs.warnings.map((warning, index) => (
            <div
              key={index}
              className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-amber-800 text-sm flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              {warning}
            </div>
          ))}
        </div>
      )}

      {/* Assumptions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-3">
          <Info className="w-5 h-5 text-blue-500" />
          Assumptions
        </h3>
        <div className="bg-blue-50 rounded-xl p-4">
          <ul className="space-y-2">
            {outputs.assumptions.map((assumption, index) => (
              <li key={index} className="text-sm text-blue-800 flex items-start gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
                {assumption}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
