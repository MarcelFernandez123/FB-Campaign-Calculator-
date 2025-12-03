'use client';

import { useEffect, useState } from 'react';
import { useCalculatorStore } from '@/store/calculator-store';
import { supabase } from '@/lib/supabase';
import { calculateBudget } from '@/lib/calculator';
import { generatePDFReport } from '@/lib/pdf-generator';
import { CalculatorInputs } from './CalculatorInputs';
import { CalculatorResults } from './CalculatorResults';
import { ClientSelector } from './ClientSelector';
import { MetaImport } from './MetaImport';
import { BudgetPacing } from './BudgetPacing';
import { RevenueProjections } from './RevenueProjections';
import { BenchmarkScorecard } from './BenchmarkScorecard';
import { Calculator as CalculatorIcon, RefreshCw, Save, Download, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import type { IndustryBenchmarkData } from '@/types/calculator';

export function Calculator() {
  const {
    inputs,
    outputs,
    isCalculating,
    setOutputs,
    setIsCalculating,
    setHasCalculated,
    setBenchmarks,
    benchmarks,
    resetInputs,
    selectedClientId,
    clients,
  } = useCalculatorStore();

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeTab, setActiveTab] = useState<'results' | 'pacing' | 'revenue' | 'scorecard'>('results');

  // Fetch benchmarks on mount
  useEffect(() => {
    async function fetchBenchmarks() {
      const { data, error } = await supabase
        .from('industry_benchmarks')
        .select('*');

      if (!error && data) {
        setBenchmarks(data);
      }
    }
    fetchBenchmarks();
  }, [setBenchmarks]);

  const handleCalculate = async () => {
    setIsCalculating(true);

    // Find matching benchmark
    const benchmark = benchmarks.find(
      (b) => b.industry === inputs.industry && b.objective === inputs.objective
    ) as IndustryBenchmarkData | undefined;

    // Simulate a brief delay for UX
    await new Promise((resolve) => setTimeout(resolve, 300));

    const results = calculateBudget(inputs, benchmark);
    setOutputs(results);
    setHasCalculated(true);
    setIsCalculating(false);
  };

  const handleSave = async () => {
    if (!outputs) return;

    setSaveStatus('saving');

    const { error } = await supabase.from('budget_calculations').insert({
      client_id: selectedClientId || null,
      calculation_name: `${inputs.industry} - ${inputs.objective} - ${new Date().toLocaleDateString()}`,
      inputs: inputs as unknown as Record<string, unknown>,
      outputs: outputs as unknown as Record<string, unknown>,
    });

    if (error) {
      console.error('Save error:', error);
      setSaveStatus('error');
    } else {
      setSaveStatus('saved');
    }

    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  const handleExportPDF = () => {
    if (!outputs) return;

    const selectedClient = clients.find((c) => c.id === selectedClientId);
    const benchmark = benchmarks.find(
      (b) => b.industry === inputs.industry && b.objective === inputs.objective
    );

    generatePDFReport({
      clientName: selectedClient?.name || 'Campaign Analysis',
      industry: inputs.industry,
      generatedDate: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      inputs,
      outputs,
      benchmarks: benchmark
        ? {
            avg_cpm: benchmark.avg_cpm ?? 0,
            avg_cpc: benchmark.avg_cpc ?? 0,
            avg_ctr: benchmark.avg_ctr ?? 0,
            avg_cpa: benchmark.avg_cpa ?? 0,
            avg_conversion_rate: benchmark.avg_conversion_rate ?? 0,
          }
        : undefined,
    });
  };

  const handleReset = () => {
    resetInputs();
  };

  // Get current benchmark for scorecard
  const currentBenchmark = benchmarks.find(
    (b) => b.industry === inputs.industry && b.objective === inputs.objective
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <CalculatorIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">FB Campaign Budget Calculator</h1>
                <p className="text-sm text-gray-500">Calculate optimal ad spend for your campaigns</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleReset}
                className="px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Reset
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Panel */}
          <div className="space-y-4">
            <ClientSelector />
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <MetaImport />
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <CalculatorInputs />

              {/* Calculate Button */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={handleCalculate}
                  disabled={isCalculating}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {isCalculating ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Calculating...
                    </>
                  ) : (
                    <>
                      <CalculatorIcon className="w-5 h-5" />
                      Calculate Budget
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Results Panel */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Results</h2>
                {outputs && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSave}
                      disabled={saveStatus === 'saving'}
                      className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium ${
                        saveStatus === 'saved'
                          ? 'bg-green-100 text-green-700'
                          : saveStatus === 'error'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                      }`}
                    >
                      <Save className="w-4 h-4" />
                      {saveStatus === 'saving'
                        ? 'Saving...'
                        : saveStatus === 'saved'
                        ? 'Saved!'
                        : saveStatus === 'error'
                        ? 'Error'
                        : 'Save'}
                    </button>
                    <button
                      onClick={handleExportPDF}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium"
                    >
                      <FileText className="w-4 h-4" />
                      Export PDF
                    </button>
                  </div>
                )}
              </div>
              <CalculatorResults />
            </div>

            {/* Tabs for Advanced Features */}
            {outputs && (
              <div>
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <span className="font-medium text-gray-900">Advanced Analysis Tools</span>
                  {showAdvanced ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </button>

                {showAdvanced && (
                  <div className="mt-4 space-y-4">
                    {/* Tab Navigation */}
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                      {[
                        { id: 'pacing', label: 'Budget Pacing' },
                        { id: 'revenue', label: 'ROI Projections' },
                        { id: 'scorecard', label: 'Scorecard' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id as typeof activeTab)}
                          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                            activeTab === tab.id
                              ? 'bg-white text-gray-900 shadow-sm'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'pacing' && (
                      <BudgetPacing
                        recommendedDailyBudget={outputs.recommendedDailyBudget}
                        targetConversions={inputs.targetConversions}
                        projectedCPA={outputs.projectedCPA}
                        targetPeriod={inputs.targetPeriod}
                      />
                    )}

                    {activeTab === 'revenue' && (
                      <RevenueProjections
                        currentCPA={outputs.projectedCPA}
                        currentConversionRate={outputs.effectiveConversionRate}
                        averageOrderValue={inputs.averageOrderValue || 100}
                        objective={inputs.objective}
                      />
                    )}

                    {activeTab === 'scorecard' && currentBenchmark && (
                      <BenchmarkScorecard
                        clientMetrics={{
                          cpm: outputs.effectiveCPM,
                          cpc: outputs.effectiveCPM / (outputs.effectiveCTR * 1000) || 0,
                          ctr: outputs.effectiveCTR,
                          cpa: outputs.projectedCPA,
                          conversionRate: outputs.effectiveConversionRate,
                        }}
                        industryBenchmarks={{
                          avg_cpm: currentBenchmark.avg_cpm ?? 0,
                          avg_cpc: currentBenchmark.avg_cpc ?? 0,
                          avg_ctr: currentBenchmark.avg_ctr ?? 0,
                          avg_cpa: currentBenchmark.avg_cpa ?? 0,
                          avg_conversion_rate: currentBenchmark.avg_conversion_rate ?? 0,
                        }}
                        industry={inputs.industry}
                        objective={inputs.objective}
                      />
                    )}

                    {activeTab === 'scorecard' && !currentBenchmark && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
                        <p className="text-yellow-800">
                          No benchmark data available for {inputs.industry} / {inputs.objective}.
                          Select a different industry or objective to see the scorecard.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-8 text-center text-sm text-gray-500">
        <p>
          Budget calculations are estimates based on industry benchmarks and historical data.
          Actual results may vary based on creative quality, targeting, and market conditions.
        </p>
      </footer>
    </div>
  );
}
