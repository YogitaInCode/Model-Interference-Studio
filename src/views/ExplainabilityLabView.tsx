/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ModelDefinition } from '../types';
import { Sliders, Sparkles, RefreshCw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface ExplainabilityLabViewProps {
  models: ModelDefinition[];
}

export const ExplainabilityLabView: React.FC<ExplainabilityLabViewProps> = ({ models }) => {
  const [selectedModelId, setSelectedModelId] = useState<string>(models[0]?.id || '');
  const [sliderValues, setSliderValues] = useState<Record<string, number>>({
    feature1: 5.1,
    feature2: 3.5,
    feature3: 1.4,
    feature4: 0.2
  });
  const [explanation, setExplanation] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const selectedModel = models.find(m => m.id === selectedModelId) || models[0];

  const handleRunExplainability = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelId: selectedModel.id, inputs: sliderValues })
      });
      const data = await res.json();
      if (data.success) {
        setExplanation(data.data);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate explanations.');
    } finally {
      setLoading(false);
    }
  };

  const featureImportanceData = explanation?.featureImportance
    ? Object.entries(explanation.featureImportance).map(([feat, imp]) => ({
        feature: feat,
        importance: imp
      }))
    : [
        { feature: 'Petal Length', importance: 0.85 },
        { feature: 'Petal Width', importance: 0.78 },
        { feature: 'Sepal Length', importance: 0.32 },
        { feature: 'Sepal Width', importance: 0.15 }
      ];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto overflow-y-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Explainability & What-If Lab
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Analyze model decisions with SHAP feature importance attribution and interactive what-if slider sensitivity analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* What-If Sliders (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                What-If Parameter Tuning
              </h3>
              <select
                value={selectedModelId}
                onChange={(e) => setSelectedModelId(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              >
                {models.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              {Object.entries(selectedModel.inputSchema).map(([key, field]) => (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{field.name}</span>
                    <span className="font-mono text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {sliderValues[key] ?? field.default}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={field.min ?? 0}
                    max={field.max ?? 100}
                    step={0.1}
                    value={sliderValues[key] ?? field.default}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setSliderValues(prev => ({ ...prev, [key]: val }));
                    }}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              ))}
            </div>

            <button
              onClick={handleRunExplainability}
              disabled={loading}
              className="w-full mt-4 inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>Compute SHAP Explanations</span>
            </button>
          </div>
        </div>

        {/* SHAP Chart & Attribution (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Global Feature Importance (SHAP)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={featureImportanceData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis type="number" stroke="#64748b" fontSize={11} />
                  <YAxis dataKey="feature" type="category" stroke="#64748b" fontSize={11} width={100} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                  />
                  <Bar dataKey="importance" fill="#22d3ee" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {explanation && (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">Model Attribution Summary</p>
                <p>{explanation.explanationText}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
