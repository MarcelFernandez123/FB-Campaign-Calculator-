'use client';

import { useEffect, useState } from 'react';
import { useCalculatorStore } from '@/store/calculator-store';
import { supabase } from '@/lib/supabase';
import { Users, Plus, X } from 'lucide-react';
import type { Client } from '@/types/database';

export function ClientSelector() {
  const { clients, setClients, selectedClientId, setSelectedClientId, setIndustry } =
    useCalculatorStore();
  const [isAddingClient, setIsAddingClient] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientIndustry, setNewClientIndustry] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function fetchClients() {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setClients(data);
      }
    }
    fetchClients();
  }, [setClients]);

  const handleAddClient = async () => {
    if (!newClientName.trim()) return;

    setIsLoading(true);

    const { data, error } = await supabase
      .from('clients')
      .insert({
        name: newClientName.trim(),
        industry: newClientIndustry || null,
      })
      .select()
      .single();

    if (!error && data) {
      setClients([data, ...clients]);
      setSelectedClientId(data.id);
      if (data.industry) {
        setIndustry(data.industry);
      }
      setNewClientName('');
      setNewClientIndustry('');
      setIsAddingClient(false);
    }

    setIsLoading(false);
  };

  const handleSelectClient = (client: Client | null) => {
    setSelectedClientId(client?.id || null);
    if (client?.industry) {
      setIndustry(client.industry);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-gray-500" />
          <span className="font-medium text-gray-900">Client</span>
        </div>
        {!isAddingClient && (
          <button
            onClick={() => setIsAddingClient(true)}
            className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Add Client
          </button>
        )}
      </div>

      {isAddingClient ? (
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Client name"
            value={newClientName}
            onChange={(e) => setNewClientName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            autoFocus
          />
          <input
            type="text"
            placeholder="Industry (optional)"
            value={newClientIndustry}
            onChange={(e) => setNewClientIndustry(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <div className="flex gap-2">
            <button
              onClick={handleAddClient}
              disabled={isLoading || !newClientName.trim()}
              className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm font-medium"
            >
              {isLoading ? 'Adding...' : 'Add Client'}
            </button>
            <button
              onClick={() => {
                setIsAddingClient(false);
                setNewClientName('');
                setNewClientIndustry('');
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-sm"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <select
          value={selectedClientId || ''}
          onChange={(e) => {
            const client = clients.find((c) => c.id === e.target.value);
            handleSelectClient(client || null);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">No client selected</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
              {client.industry && ` (${client.industry})`}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
