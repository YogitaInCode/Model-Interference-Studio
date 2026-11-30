/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { PredictionRecord } from '../types';
import { History, Search, Trash2, Download } from 'lucide-react';

export const PredictionHistoryView: React.FC = () => {
  const [history, setHistory] = useState<PredictionRecord[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/predictions/history')
      .then(res => res.json())
      .then(data => {
        if (data.success) setHistory(data.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/predictions/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setHistory(prev => prev.filter(p => p.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = history.filter(h => 
    h.modelName.toLowerCase().includes(search.toLowerCase()) ||
    String(h.prediction).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto overflow-y-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Prediction History
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Search, filter, and audit previous inference records and execution logs.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search model or prediction..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 w-64"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-500 uppercase">
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Model</th>
                <th className="px-6 py-3">Prediction</th>
                <th className="px-6 py-3">Latency</th>
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filtered.map(pred => (
                <tr key={pred.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="px-6 py-3 font-mono text-xs">{pred.id}</td>
                  <td className="px-6 py-3 font-medium text-slate-900 dark:text-slate-100">{pred.modelName}</td>
                  <td className="px-6 py-3 font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {String(pred.prediction)}
                  </td>
                  <td className="px-6 py-3 tabular-nums">{pred.latencyMs} ms</td>
                  <td className="px-6 py-3 text-xs text-slate-500 tabular-nums">
                    {new Date(pred.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <button
                      onClick={() => handleDelete(pred.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                      title="Delete Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
