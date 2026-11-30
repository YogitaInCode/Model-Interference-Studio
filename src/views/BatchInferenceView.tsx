/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ModelDefinition, PredictionRecord } from '../types';
import { FileSpreadsheet, Upload, Download, CheckCircle2, RefreshCw } from 'lucide-react';

interface BatchInferenceViewProps {
  models: ModelDefinition[];
}

export const BatchInferenceView: React.FC<BatchInferenceViewProps> = ({ models }) => {
  const [selectedModelId, setSelectedModelId] = useState<string>(models[0]?.id || '');
  const [csvText, setCsvText] = useState<string>(
    'sepalLength,sepalWidth,petalLength,petalWidth\n5.1,3.5,1.4,0.2\n6.7,3.0,5.2,2.3\n5.9,3.0,4.2,1.5'
  );
  const [batchResults, setBatchResults] = useState<PredictionRecord[] | null>(null);
  const [loading, setLoading] = useState(false);

  const selectedModel = models.find(m => m.id === selectedModelId) || models[0];

  const handleRunBatch = async () => {
    if (!selectedModel) return;
    setLoading(true);

    try {
      // Parse CSV text into rows
      const lines = csvText.trim().split('\n');
      if (lines.length < 2) {
        alert('CSV must contain header row and at least one data row.');
        setLoading(false);
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim());
      const rows = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim());
        const rowObj: Record<string, any> = {};
        headers.forEach((h, idx) => {
          const val = values[idx];
          rowObj[h] = !isNaN(Number(val)) ? Number(val) : val;
        });
        return rowObj;
      });

      const res = await fetch('/api/predict/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelId: selectedModel.id, rows })
      });
      const data = await res.json();
      if (data.success) {
        setBatchResults(data.data);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to execute batch inference.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!batchResults) return;
    const headers = ['id', 'modelName', 'prediction', 'latencyMs', 'timestamp'];
    const csvRows = [
      headers.join(','),
      ...batchResults.map(r => [r.id, `"${r.modelName}"`, r.prediction, r.latencyMs, r.timestamp].join(','))
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `batch_predictions_${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto overflow-y-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Batch Inference
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Upload CSV datasets or paste tabular rows for high-throughput parallel model predictions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Input Dataset Configuration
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

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                CSV Input Data (Comma Separated)
              </label>
              <textarea
                rows={8}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full font-mono text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-lg cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                <span>Upload CSV File</span>
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (evt) => {
                        if (evt.target?.result) setCsvText(String(evt.target.result));
                      };
                      reader.readAsText(file);
                    }
                  }}
                />
              </label>

              <button
                onClick={handleRunBatch}
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />}
                <span>Execute Batch Inference</span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Batch Results
              </h3>
              {batchResults && (
                <button
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-lg hover:bg-emerald-100 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download CSV</span>
                </button>
              )}
            </div>

            {batchResults ? (
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase">
                      <th className="px-4 py-2.5">Row ID</th>
                      <th className="px-4 py-2.5">Prediction</th>
                      <th className="px-4 py-2.5">Latency</th>
                      <th className="px-4 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    {batchResults.map((r, i) => (
                      <tr key={r.id}>
                        <td className="px-4 py-2.5 font-mono">Row #{i + 1}</td>
                        <td className="px-4 py-2.5 font-bold text-indigo-600 dark:text-indigo-400">{String(r.prediction)}</td>
                        <td className="px-4 py-2.5 tabular-nums">{r.latencyMs} ms</td>
                        <td className="px-4 py-2.5">
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                            <CheckCircle2 className="w-3 h-3" /> OK
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-500">
                <FileSpreadsheet className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-sm font-medium">No batch results yet</p>
                <p className="text-xs mt-1">Configure your CSV data and run batch inference.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
