/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ModelDefinition } from '../types';
import { GitCompare, Check, RefreshCw } from 'lucide-react';

interface ModelComparisonViewProps {
  models: ModelDefinition[];
}

export const ModelComparisonView: React.FC<ModelComparisonViewProps> = ({ models }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([models[0]?.id || '', models[1]?.id || '']);
  const [comparisonData, setComparisonData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleModelSelection = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length > 1) {
        setSelectedIds(selectedIds.filter(i => i !== id));
      }
    } else {
      if (selectedIds.length < 3) {
        setSelectedIds([...selectedIds, id]);
      }
    }
  };

  const handleRunComparison = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/models/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelIds: selectedIds })
      });
      const data = await res.json();
      if (data.success) {
        setComparisonData(data.data);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to compare models.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto overflow-y-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Model Comparison Matrix
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Select multiple compatible models to compare accuracy, F1 scores, latency, and sample outputs side-by-side.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
        <div className="space-y-3">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Select Models to Compare (Up to 3)
          </label>
          <div className="flex flex-wrap gap-3">
            {models.map(m => {
              const isSelected = selectedIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  onClick={() => toggleModelSelection(m.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium transition-colors border ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                  <span>{m.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={handleRunComparison}
            disabled={loading || selectedIds.length === 0}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <GitCompare className="w-4 h-4" />}
            <span>Run Comparison Matrix</span>
          </button>
        </div>
      </div>

      {comparisonData && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Performance Comparison</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-500 uppercase">
                  <th className="px-6 py-3">Metric / Property</th>
                  {comparisonData.map(c => (
                    <th key={c.modelId} className="px-6 py-3">{c.modelName}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                <tr>
                  <td className="px-6 py-3 font-medium text-slate-900 dark:text-slate-100">Algorithm</td>
                  {comparisonData.map(c => (
                    <td key={c.modelId} className="px-6 py-3">{c.algorithm}</td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium text-slate-900 dark:text-slate-100">Accuracy / R² Score</td>
                  {comparisonData.map(c => (
                    <td key={c.modelId} className="px-6 py-3 font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {c.accuracy ? `${(c.accuracy * 100).toFixed(1)}%` : c.r2Score}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium text-slate-900 dark:text-slate-100">F1 Score</td>
                  {comparisonData.map(c => (
                    <td key={c.modelId} className="px-6 py-3 tabular-nums">{c.f1Score ?? 'N/A'}</td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium text-slate-900 dark:text-slate-100">Inference Latency</td>
                  {comparisonData.map(c => (
                    <td key={c.modelId} className="px-6 py-3 tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold">{c.avgLatencyMs} ms</td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium text-slate-900 dark:text-slate-100">Sample Prediction</td>
                  {comparisonData.map(c => (
                    <td key={c.modelId} className="px-6 py-3 font-mono text-xs">{String(c.samplePrediction)}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
