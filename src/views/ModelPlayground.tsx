/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ModelDefinition, PredictionRecord } from '../types';
import { Play, Sparkles, RefreshCw, Zap, Sliders, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface ModelPlaygroundProps {
  models: ModelDefinition[];
}

export const ModelPlayground: React.FC<ModelPlaygroundProps> = ({ models }) => {
  const [selectedModelId, setSelectedModelId] = useState<string>(models[0]?.id || '');
  const [inputs, setInputs] = useState<Record<string, any>>({});
  const [predictionResult, setPredictionResult] = useState<PredictionRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedModel = models.find(m => m.id === selectedModelId) || models[0];

  // Initialize inputs with defaults when model changes
  useEffect(() => {
    if (selectedModel && selectedModel.inputSchema) {
      const initial: Record<string, any> = {};
      Object.entries(selectedModel.inputSchema).forEach(([key, field]) => {
        initial[key] = field.default;
      });
      setInputs(initial);
      setPredictionResult(null);
    }
  }, [selectedModelId, models]);

  const handleInputChange = (key: string, value: any) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };

  const handleRandomize = () => {
    if (!selectedModel || !selectedModel.inputSchema) return;
    const randomized: Record<string, any> = {};
    Object.entries(selectedModel.inputSchema).forEach(([key, field]) => {
      if (field.type === 'float' || field.type === 'int') {
        const min = field.min ?? 0;
        const max = field.max ?? 100;
        const val = min + Math.random() * (max - min);
        randomized[key] = field.type === 'int' ? Math.round(val) : Number(val.toFixed(2));
      } else if (field.type === 'categorical' && field.options) {
        const randomIndex = Math.floor(Math.random() * field.options.length);
        randomized[key] = field.options[randomIndex];
      } else if (field.type === 'boolean') {
        randomized[key] = Math.random() > 0.5 ? 1 : 0;
      } else {
        randomized[key] = field.default;
      }
    });
    setInputs(randomized);
  };

  const handleExecutePrediction = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedModel) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelId: selectedModel.id, inputs })
      });
      const data = await res.json();
      if (data.success) {
        setPredictionResult(data.data);
      } else {
        setError(data.error || 'Prediction failed');
      }
    } catch (err) {
      console.error(err);
      setError('Network or server error during inference execution.');
    } finally {
      setLoading(false);
    }
  };

  if (!selectedModel) {
    return <div className="p-8 text-slate-500">No models available.</div>;
  }

  // Format SHAP data for chart if available
  const shapChartData = predictionResult?.shapValues
    ? Object.entries(predictionResult.shapValues).map(([feature, val]) => ({
        feature,
        contribution: val
      }))
    : [];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Model Playground
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure input parameters, execute real-time inference, and inspect decision contributions.
          </p>
        </div>

        {/* Model Selector */}
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Target Model:</label>
          <select
            value={selectedModelId}
            onChange={(e) => setSelectedModelId(e.target.value)}
            className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            {models.map(m => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.version})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {selectedModel.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {selectedModel.description}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRandomize}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Random Sample</span>
              </button>
            </div>

            <form onSubmit={handleExecutePrediction} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {Object.entries(selectedModel.inputSchema).map(([key, field]) => (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {field.name}
                      </label>
                      <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {inputs[key]}
                      </span>
                    </div>

                    {field.type === 'categorical' && field.options ? (
                      <select
                        value={inputs[key] ?? field.default}
                        onChange={(e) => handleInputChange(key, e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      >
                        {field.options.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : field.type === 'boolean' ? (
                      <select
                        value={inputs[key] ?? 1}
                        onChange={(e) => handleInputChange(key, Number(e.target.value))}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value={1}>Yes (True)</option>
                        <option value={0}>No (False)</option>
                      </select>
                    ) : (
                      <div className="space-y-2">
                        <input
                          type="range"
                          min={field.min ?? 0}
                          max={field.max ?? 100}
                          step={field.type === 'int' ? 1 : 0.1}
                          value={inputs[key] ?? field.default}
                          onChange={(e) => handleInputChange(key, field.type === 'int' ? parseInt(e.target.value, 10) : parseFloat(e.target.value))}
                          className="w-full accent-indigo-600 cursor-pointer"
                        />
                        <input
                          type="number"
                          min={field.min ?? 0}
                          max={field.max ?? 100}
                          step={field.type === 'int' ? 1 : 0.01}
                          value={inputs[key] ?? field.default}
                          onChange={(e) => handleInputChange(key, field.type === 'int' ? parseInt(e.target.value, 10) : parseFloat(e.target.value))}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 tabular-nums"
                        />
                      </div>
                    )}
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{field.description}</p>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Executing Inference...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-white" />
                      <span>Run Prediction</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Output & Explanation (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Inference Result
            </h3>

            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg text-sm">
                {error}
              </div>
            )}

            {predictionResult ? (
              <div className="space-y-6">
                <div className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Model: {predictionResult.modelName} (v{predictionResult.modelVersion})</span>
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {predictionResult.latencyMs} ms
                    </span>
                  </div>

                  <div>
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Predicted Output</span>
                    <div className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1 tabular-nums">
                      {typeof predictionResult.prediction === 'number'
                        ? predictionResult.prediction.toLocaleString()
                        : predictionResult.prediction}
                    </div>
                  </div>

                  {predictionResult.probabilities && (
                    <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Class Probabilities</span>
                      <div className="space-y-1.5">
                        {Object.entries(predictionResult.probabilities).map(([cls, prob]) => (
                          <div key={cls} className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700 dark:text-slate-300">{cls}</span>
                            <div className="flex items-center gap-2 w-36">
                              <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-indigo-600 rounded-full"
                                  style={{ width: `${Math.round(prob * 100)}%` }}
                                ></div>
                              </div>
                              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400 w-9 text-right">
                                {(prob * 100).toFixed(0)}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* SHAP Feature Contribution Chart */}
                {shapChartData.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-indigo-500" />
                      <span>Feature Contribution (SHAP)</span>
                    </h4>
                    <div className="h-48 bg-slate-50 dark:bg-slate-800/40 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={shapChartData} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                          <XAxis type="number" stroke="#64748b" fontSize={11} />
                          <YAxis dataKey="feature" type="category" stroke="#64748b" fontSize={11} width={90} />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                          />
                          <Bar dataKey="contribution" fill="#6366f1" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <Zap className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No prediction executed yet</p>
                <p className="text-xs text-slate-500 mt-1">Adjust input parameters and click Run Prediction.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
