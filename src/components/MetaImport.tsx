'use client';

import { useState, useEffect } from 'react';
import { useCalculatorStore } from '@/store/calculator-store';
import { Facebook, Download, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

interface AdAccount {
  id: string;
  name: string;
  account_id: string;
  currency: string;
  business_name?: string;
}

interface CampaignData {
  campaign_name: string;
  objective: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  cpm: number;
  cpc: number;
  cpa: number;
  conversion_rate: number;
  ctr: number;
}

export function MetaImport() {
  const { selectedClientId, setHistoricalCPM, setHistoricalCPA, setHistoricalCTR, setHistoricalConversionRate } =
    useCalculatorStore();

  const [isOpen, setIsOpen] = useState(false);
  const [accounts, setAccounts] = useState<AdAccount[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string>('');
  const [datePreset, setDatePreset] = useState('last_30d');
  const [isLoading, setIsLoading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [campaignData, setCampaignData] = useState<CampaignData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Fetch ad accounts when modal opens
  useEffect(() => {
    if (isOpen && accounts.length === 0) {
      fetchAccounts();
    }
  }, [isOpen]);

  const fetchAccounts = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/meta/accounts');
      const result = await response.json();

      if (result.success) {
        setAccounts(result.data);
        if (result.data.length > 0) {
          setSelectedAccount(result.data[0].id);
        }
      } else {
        setError(result.error || 'Failed to fetch accounts');
      }
    } catch (err) {
      setError('Failed to connect to Meta API');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchInsights = async () => {
    if (!selectedAccount) return;

    setIsLoading(true);
    setError(null);
    setCampaignData([]);

    try {
      const response = await fetch(
        `/api/meta/insights?accountId=${selectedAccount}&datePreset=${datePreset}`
      );
      const result = await response.json();

      if (result.success) {
        setCampaignData(result.data);
      } else {
        setError(result.error || 'Failed to fetch insights');
      }
    } catch (err) {
      setError('Failed to fetch campaign data');
    } finally {
      setIsLoading(false);
    }
  };

  const importToDatabase = async () => {
    if (!selectedAccount) return;

    setIsImporting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/meta/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountId: selectedAccount,
          clientId: selectedClientId,
          datePreset,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSuccess(result.message);

        // Calculate averages and apply to calculator
        if (campaignData.length > 0) {
          const avgCPM =
            campaignData.reduce((sum, c) => sum + c.cpm, 0) / campaignData.length;
          const avgCPA =
            campaignData.reduce((sum, c) => sum + c.cpa, 0) / campaignData.length;
          const avgCTR =
            campaignData.reduce((sum, c) => sum + c.ctr, 0) / campaignData.length;
          const avgConvRate =
            campaignData.reduce((sum, c) => sum + c.conversion_rate, 0) /
            campaignData.length;

          if (avgCPM > 0) setHistoricalCPM(Math.round(avgCPM * 100) / 100);
          if (avgCPA > 0) setHistoricalCPA(Math.round(avgCPA * 100) / 100);
          if (avgCTR > 0) setHistoricalCTR(avgCTR);
          if (avgConvRate > 0) setHistoricalConversionRate(avgConvRate);
        }
      } else {
        setError(result.error || 'Failed to import data');
      }
    } catch (err) {
      setError('Failed to import campaign data');
    } finally {
      setIsImporting(false);
    }
  };

  const applyAverages = () => {
    if (campaignData.length === 0) return;

    const avgCPM =
      campaignData.reduce((sum, c) => sum + c.cpm, 0) / campaignData.length;
    const avgCPA =
      campaignData.reduce((sum, c) => sum + c.cpa, 0) / campaignData.length;
    const avgCTR =
      campaignData.reduce((sum, c) => sum + c.ctr, 0) / campaignData.length;
    const avgConvRate =
      campaignData.reduce((sum, c) => sum + c.conversion_rate, 0) /
      campaignData.length;

    if (avgCPM > 0) setHistoricalCPM(Math.round(avgCPM * 100) / 100);
    if (avgCPA > 0) setHistoricalCPA(Math.round(avgCPA * 100) / 100);
    if (avgCTR > 0) setHistoricalCTR(avgCTR);
    if (avgConvRate > 0) setHistoricalConversionRate(avgConvRate);

    setSuccess('Historical data applied to calculator!');
    setTimeout(() => setSuccess(null), 3000);
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

  const formatNumber = (value: number) =>
    new Intl.NumberFormat('en-US').format(Math.round(value));

  const formatPercent = (value: number) => `${(value * 100).toFixed(2)}%`;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="w-full py-3 bg-[#1877F2] hover:bg-[#166FE5] text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        <Facebook className="w-5 h-5" />
        Import from Meta Ads
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#1877F2] rounded-xl flex items-center justify-center">
                  <Facebook className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Import Meta Ads Data</h2>
                  <p className="text-sm text-gray-500">
                    Pull campaign performance data from your ad accounts
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                &times;
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1">
              {/* Error/Success Messages */}
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
                  <AlertCircle className="w-5 h-5" />
                  {error}
                </div>
              )}
              {success && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700">
                  <CheckCircle className="w-5 h-5" />
                  {success}
                </div>
              )}

              {/* Account Selection */}
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ad Account
                  </label>
                  <select
                    value={selectedAccount}
                    onChange={(e) => setSelectedAccount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={isLoading}
                  >
                    {accounts.length === 0 ? (
                      <option value="">Loading accounts...</option>
                    ) : (
                      accounts.map((account) => (
                        <option key={account.id} value={account.id}>
                          {account.name || account.account_id}
                          {account.business_name && ` (${account.business_name})`}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date Range
                  </label>
                  <select
                    value={datePreset}
                    onChange={(e) => setDatePreset(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="last_7d">Last 7 Days</option>
                    <option value="last_14d">Last 14 Days</option>
                    <option value="last_30d">Last 30 Days</option>
                    <option value="last_90d">Last 90 Days</option>
                    <option value="this_month">This Month</option>
                    <option value="last_month">Last Month</option>
                  </select>
                </div>
              </div>

              <button
                onClick={fetchInsights}
                disabled={isLoading || !selectedAccount}
                className="mb-6 px-6 py-2 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white rounded-lg flex items-center gap-2"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                Fetch Campaign Data
              </button>

              {/* Campaign Data Table */}
              {campaignData.length > 0 && (
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium text-gray-600">
                            Campaign
                          </th>
                          <th className="px-4 py-3 text-left font-medium text-gray-600">
                            Objective
                          </th>
                          <th className="px-4 py-3 text-right font-medium text-gray-600">
                            Spend
                          </th>
                          <th className="px-4 py-3 text-right font-medium text-gray-600">
                            Impressions
                          </th>
                          <th className="px-4 py-3 text-right font-medium text-gray-600">
                            CPM
                          </th>
                          <th className="px-4 py-3 text-right font-medium text-gray-600">
                            CTR
                          </th>
                          <th className="px-4 py-3 text-right font-medium text-gray-600">
                            Conv.
                          </th>
                          <th className="px-4 py-3 text-right font-medium text-gray-600">
                            CPA
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {campaignData.map((campaign, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium text-gray-900 max-w-[200px] truncate">
                              {campaign.campaign_name}
                            </td>
                            <td className="px-4 py-3 text-gray-600 capitalize">
                              {campaign.objective}
                            </td>
                            <td className="px-4 py-3 text-right text-gray-900">
                              {formatCurrency(campaign.spend)}
                            </td>
                            <td className="px-4 py-3 text-right text-gray-600">
                              {formatNumber(campaign.impressions)}
                            </td>
                            <td className="px-4 py-3 text-right text-gray-600">
                              {formatCurrency(campaign.cpm)}
                            </td>
                            <td className="px-4 py-3 text-right text-gray-600">
                              {formatPercent(campaign.ctr)}
                            </td>
                            <td className="px-4 py-3 text-right text-gray-900 font-medium">
                              {formatNumber(campaign.conversions)}
                            </td>
                            <td className="px-4 py-3 text-right text-gray-900">
                              {campaign.cpa > 0 ? formatCurrency(campaign.cpa) : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Averages Summary */}
                  <div className="bg-blue-50 p-4 border-t border-gray-200">
                    <div className="text-sm font-medium text-blue-900 mb-2">
                      Calculated Averages (will be applied to calculator):
                    </div>
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-blue-700">Avg CPM: </span>
                        <span className="font-semibold text-blue-900">
                          {formatCurrency(
                            campaignData.reduce((sum, c) => sum + c.cpm, 0) /
                              campaignData.length
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="text-blue-700">Avg CPA: </span>
                        <span className="font-semibold text-blue-900">
                          {formatCurrency(
                            campaignData.reduce((sum, c) => sum + c.cpa, 0) /
                              campaignData.length
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="text-blue-700">Avg CTR: </span>
                        <span className="font-semibold text-blue-900">
                          {formatPercent(
                            campaignData.reduce((sum, c) => sum + c.ctr, 0) /
                              campaignData.length
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="text-blue-700">Avg Conv Rate: </span>
                        <span className="font-semibold text-blue-900">
                          {formatPercent(
                            campaignData.reduce((sum, c) => sum + c.conversion_rate, 0) /
                              campaignData.length
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-between">
              <button
                onClick={() => setIsOpen(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <div className="flex gap-3">
                {campaignData.length > 0 && (
                  <>
                    <button
                      onClick={applyAverages}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                    >
                      Apply to Calculator
                    </button>
                    <button
                      onClick={importToDatabase}
                      disabled={isImporting}
                      className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg flex items-center gap-2"
                    >
                      {isImporting ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                      Save to Database
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
