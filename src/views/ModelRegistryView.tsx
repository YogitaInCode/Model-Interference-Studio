/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ModelDefinition } from '../types';
import { Database, Plus, CheckCircle2, Shield, Layers, Cpu } from 'lucide-react';

interface ModelRegistryViewProps {
  models: ModelDefinition[];
  onModelRegistered: (newModel: ModelDefinition) => void;
}

export const ModelRegistryView: React.FC<ModelRegistryViewProps> = ({ models, onModelRegistered }) => {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [name, setName] = useState('');
  const [algorithm, setAlgorithm] = useState('Random Forest');
  const [taskType, setTaskType] = useState<'classification' | 'regression'>('classification');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegisterCustomModel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/models/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          algorithm,
          taskType,
          description,
          framework: 'ONNX',
          inputSchema: {
            feature1: { name: 'Feature 1', type: 'float', min: 0, max: 100, default: 50, description: 'Primary numerical feature' },
            feature2: { name: 'Feature 2', type: 'float', min: 0, max: 100, default: 25, description: 'Secondary numerical feature' }
          },
          classes: taskType === 'classification' ? ['Class A', 'Class B'] : undefined
        })
      });
      const data = await res.json();
      if (data.success) {
        onModelRegistered(data.data);
        setShowUploadModal(false);
        setName('');
        setDescription('');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to register model.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto overflow-y-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Model Registry
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage pre-trained demonstration models and register custom ONNX or joblib artifacts.
          </p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Register Model</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {models.map(m => (
          <div key={m.id} className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                  <Cpu className="w-3.5 h-3.5" />
                  {m.framework}
                </span>
                <span className="text-xs font-mono text-slate-500">v{m.version}</span>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{m.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{m.description}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400">Algorithm:</span>
                  <p className="font-semibold text-slate-700 dark:text-slate-300">{m.algorithm}</p>
                </div>
                <div>
                  <span className="text-slate-400">Latency:</span>
                  <p className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">{m.avgLatencyMs} ms</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Task: <span className="font-medium text-slate-700 dark:text-slate-300 capitalize">{m.taskType}</span></span>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" /> Ready
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Register Custom Model Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Register Custom Model</h3>

            <form onSubmit={handleRegisterCustomModel} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Model Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fraud Detection Model"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Algorithm</label>
                  <select
                    value={algorithm}
                    onChange={(e) => setAlgorithm(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="Random Forest">Random Forest</option>
                    <option value="Gradient Boosting">Gradient Boosting</option>
                    <option value="Logistic Regression">Logistic Regression</option>
                    <option value="Support Vector Machine">Support Vector Machine</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Task Type</label>
                  <select
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="classification">Classification</option>
                    <option value="regression">Regression</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe model purpose and input features..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
                >
                  {loading ? 'Registering...' : 'Complete Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
