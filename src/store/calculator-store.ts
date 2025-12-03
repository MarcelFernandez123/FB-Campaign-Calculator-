import { create } from 'zustand';
import type {
  CalculatorInputs,
  CalculatorOutputs,
  Objective,
  TargetPeriod,
  CompetitionLevel,
} from '@/types/calculator';
import type { Client, IndustryBenchmark } from '@/types/database';

interface CalculatorState {
  // Input state
  inputs: CalculatorInputs;

  // Results
  outputs: CalculatorOutputs | null;

  // UI State
  isCalculating: boolean;
  hasCalculated: boolean;

  // Data from Supabase
  clients: Client[];
  selectedClientId: string | null;
  benchmarks: IndustryBenchmark[];

  // Actions
  setObjective: (objective: Objective) => void;
  setTargetConversions: (value: number) => void;
  setTargetPeriod: (period: TargetPeriod) => void;
  setIndustry: (industry: string) => void;
  setAudienceSize: (size: number) => void;
  setCompetitionLevel: (level: CompetitionLevel) => void;
  setHistoricalCPM: (value: number | undefined) => void;
  setHistoricalCPA: (value: number | undefined) => void;
  setHistoricalCTR: (value: number | undefined) => void;
  setHistoricalConversionRate: (value: number | undefined) => void;
  setMaxDailyBudget: (value: number | undefined) => void;
  setMaxMonthlyBudget: (value: number | undefined) => void;
  setAverageOrderValue: (value: number | undefined) => void;
  setTargetROAS: (value: number | undefined) => void;

  setOutputs: (outputs: CalculatorOutputs | null) => void;
  setIsCalculating: (value: boolean) => void;
  setHasCalculated: (value: boolean) => void;

  setClients: (clients: Client[]) => void;
  setSelectedClientId: (id: string | null) => void;
  setBenchmarks: (benchmarks: IndustryBenchmark[]) => void;

  resetInputs: () => void;
  resetAll: () => void;
}

const initialInputs: CalculatorInputs = {
  objective: 'leads',
  targetConversions: 50,
  targetPeriod: 'monthly',
  industry: 'E-commerce General',
  audienceSize: 500000,
  competitionLevel: 'medium',
  historicalCPM: undefined,
  historicalCPA: undefined,
  historicalCTR: undefined,
  historicalConversionRate: undefined,
  maxDailyBudget: undefined,
  maxMonthlyBudget: undefined,
  averageOrderValue: undefined,
  targetROAS: undefined,
};

export const useCalculatorStore = create<CalculatorState>((set) => ({
  inputs: initialInputs,
  outputs: null,
  isCalculating: false,
  hasCalculated: false,
  clients: [],
  selectedClientId: null,
  benchmarks: [],

  setObjective: (objective) =>
    set((state) => ({ inputs: { ...state.inputs, objective } })),

  setTargetConversions: (targetConversions) =>
    set((state) => ({ inputs: { ...state.inputs, targetConversions } })),

  setTargetPeriod: (targetPeriod) =>
    set((state) => ({ inputs: { ...state.inputs, targetPeriod } })),

  setIndustry: (industry) =>
    set((state) => ({ inputs: { ...state.inputs, industry } })),

  setAudienceSize: (audienceSize) =>
    set((state) => ({ inputs: { ...state.inputs, audienceSize } })),

  setCompetitionLevel: (competitionLevel) =>
    set((state) => ({ inputs: { ...state.inputs, competitionLevel } })),

  setHistoricalCPM: (historicalCPM) =>
    set((state) => ({ inputs: { ...state.inputs, historicalCPM } })),

  setHistoricalCPA: (historicalCPA) =>
    set((state) => ({ inputs: { ...state.inputs, historicalCPA } })),

  setHistoricalCTR: (historicalCTR) =>
    set((state) => ({ inputs: { ...state.inputs, historicalCTR } })),

  setHistoricalConversionRate: (historicalConversionRate) =>
    set((state) => ({ inputs: { ...state.inputs, historicalConversionRate } })),

  setMaxDailyBudget: (maxDailyBudget) =>
    set((state) => ({ inputs: { ...state.inputs, maxDailyBudget } })),

  setMaxMonthlyBudget: (maxMonthlyBudget) =>
    set((state) => ({ inputs: { ...state.inputs, maxMonthlyBudget } })),

  setAverageOrderValue: (averageOrderValue) =>
    set((state) => ({ inputs: { ...state.inputs, averageOrderValue } })),

  setTargetROAS: (targetROAS) =>
    set((state) => ({ inputs: { ...state.inputs, targetROAS } })),

  setOutputs: (outputs) => set({ outputs }),
  setIsCalculating: (isCalculating) => set({ isCalculating }),
  setHasCalculated: (hasCalculated) => set({ hasCalculated }),

  setClients: (clients) => set({ clients }),
  setSelectedClientId: (selectedClientId) => set({ selectedClientId }),
  setBenchmarks: (benchmarks) => set({ benchmarks }),

  resetInputs: () => set({ inputs: initialInputs, outputs: null, hasCalculated: false }),
  resetAll: () =>
    set({
      inputs: initialInputs,
      outputs: null,
      isCalculating: false,
      hasCalculated: false,
      selectedClientId: null,
    }),
}));
