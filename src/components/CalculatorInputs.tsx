'use client';

import { useCalculatorStore } from '@/store/calculator-store';
import { INDUSTRIES, OBJECTIVES, TARGET_PERIODS, COMPETITION_LEVELS } from '@/lib/constants';
import type { Objective, TargetPeriod, CompetitionLevel } from '@/types/calculator';

export function CalculatorInputs() {
  const {
    inputs,
    setObjective,
    setTargetConversions,
    setTargetPeriod,
    setIndustry,
    setAudienceSize,
    setCompetitionLevel,
    setHistoricalCPM,
    setHistoricalCPA,
    setHistoricalCTR,
    setHistoricalConversionRate,
    setMaxDailyBudget,
    setMaxMonthlyBudget,
    setAverageOrderValue,
    setTargetROAS,
  } = useCalculatorStore();

  const getConversionLabel = () => {
    switch (inputs.objective) {
      case 'leads':
        return 'leads';
      case 'purchases':
        return 'purchases';
      case 'traffic':
        return 'clicks';
      case 'awareness':
        return 'thousand impressions';
      default:
        return 'conversions';
    }
  };

  return (
    <div className="space-y-8">
      {/* Campaign Objective */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <span className="text-2xl">📊</span> Campaign Objective
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {OBJECTIVES.map((obj) => (
            <button
              key={obj.value}
              type="button"
              onClick={() => setObjective(obj.value as Objective)}
              className={`p-4 rounded-xl border-2 transition-all text-left ${
                inputs.objective === obj.value
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="text-2xl mb-2">{obj.icon}</div>
              <div className="font-medium text-gray-900">{obj.label}</div>
              <div className="text-xs text-gray-500 mt-1">{obj.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Target Outcomes */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <span className="text-2xl">🎯</span> Target Outcomes
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-gray-700">I want</span>
          <input
            type="number"
            value={inputs.targetConversions}
            onChange={(e) => setTargetConversions(Number(e.target.value) || 0)}
            className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            min="1"
          />
          <span className="text-gray-700">{getConversionLabel()} per</span>
          <select
            value={inputs.targetPeriod}
            onChange={(e) => setTargetPeriod(e.target.value as TargetPeriod)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {TARGET_PERIODS.map((period) => (
              <option key={period.value} value={period.value}>
                {period.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Historical Data */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
          <span className="text-2xl">📈</span> Historical Data
          <span className="text-sm font-normal text-gray-500">(Optional - improves accuracy)</span>
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CPM ($)</label>
            <input
              type="number"
              value={inputs.historicalCPM || ''}
              onChange={(e) =>
                setHistoricalCPM(e.target.value ? Number(e.target.value) : undefined)
              }
              placeholder="e.g. 12.50"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              step="0.01"
              min="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CPA ($)</label>
            <input
              type="number"
              value={inputs.historicalCPA || ''}
              onChange={(e) =>
                setHistoricalCPA(e.target.value ? Number(e.target.value) : undefined)
              }
              placeholder="e.g. 25.00"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              step="0.01"
              min="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CTR (%)</label>
            <input
              type="number"
              value={inputs.historicalCTR ? inputs.historicalCTR * 100 : ''}
              onChange={(e) =>
                setHistoricalCTR(e.target.value ? Number(e.target.value) / 100 : undefined)
              }
              placeholder="e.g. 1.5"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              step="0.01"
              min="0"
              max="100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Conv. Rate (%)</label>
            <input
              type="number"
              value={inputs.historicalConversionRate ? inputs.historicalConversionRate * 100 : ''}
              onChange={(e) =>
                setHistoricalConversionRate(
                  e.target.value ? Number(e.target.value) / 100 : undefined
                )
              }
              placeholder="e.g. 2.5"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              step="0.01"
              min="0"
              max="100"
            />
          </div>
        </div>
      </div>

      {/* Market Context */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <span className="text-2xl">🏢</span> Market Context
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
            <select
              value={inputs.industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {INDUSTRIES.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Competition Level</label>
            <select
              value={inputs.competitionLevel}
              onChange={(e) => setCompetitionLevel(e.target.value as CompetitionLevel)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {COMPETITION_LEVELS.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label} - {level.description}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Audience Size</label>
            <input
              type="number"
              value={inputs.audienceSize}
              onChange={(e) => setAudienceSize(Number(e.target.value) || 0)}
              placeholder="e.g. 500000"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              min="0"
            />
          </div>
        </div>
      </div>

      {/* Constraints */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <span className="text-2xl">💰</span> Budget Constraints
          <span className="text-sm font-normal text-gray-500">(Optional)</span>
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Daily ($)</label>
            <input
              type="number"
              value={inputs.maxDailyBudget || ''}
              onChange={(e) =>
                setMaxDailyBudget(e.target.value ? Number(e.target.value) : undefined)
              }
              placeholder="No limit"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              step="1"
              min="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Monthly ($)</label>
            <input
              type="number"
              value={inputs.maxMonthlyBudget || ''}
              onChange={(e) =>
                setMaxMonthlyBudget(e.target.value ? Number(e.target.value) : undefined)
              }
              placeholder="No limit"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              step="1"
              min="0"
            />
          </div>
          {inputs.objective === 'purchases' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">AOV ($)</label>
                <input
                  type="number"
                  value={inputs.averageOrderValue || ''}
                  onChange={(e) =>
                    setAverageOrderValue(e.target.value ? Number(e.target.value) : undefined)
                  }
                  placeholder="Avg. order value"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  step="0.01"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target ROAS</label>
                <input
                  type="number"
                  value={inputs.targetROAS || ''}
                  onChange={(e) =>
                    setTargetROAS(e.target.value ? Number(e.target.value) : undefined)
                  }
                  placeholder="e.g. 3.0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  step="0.1"
                  min="0"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
