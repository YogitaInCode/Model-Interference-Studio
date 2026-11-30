/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ModelDefinition } from './types';
import { Navbar } from './components/Navbar';
import { Sidebar, NavTab } from './components/Sidebar';
import { OverviewDashboard } from './views/OverviewDashboard';
import { ModelPlayground } from './views/ModelPlayground';
import { BatchInferenceView } from './views/BatchInferenceView';
import { ModelRegistryView } from './views/ModelRegistryView';
import { ModelComparisonView } from './views/ModelComparisonView';
import { ExplainabilityLabView } from './views/ExplainabilityLabView';
import { PredictionHistoryView } from './views/PredictionHistoryView';
import { ApiPlaygroundView } from './views/ApiPlaygroundView';
import { SettingsView } from './views/SettingsView';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [models, setModels] = useState<ModelDefinition[]>([]);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync dark mode class on document root
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Fetch models on mount
  useEffect(() => {
    fetch('/api/models')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setModels(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load models:', err);
        setLoading(false);
      });
  }, []);

  const handleModelRegistered = (newModel: ModelDefinition) => {
    setModels(prev => [newModel, ...prev]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950 text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium">Initializing Model Inference Studio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-900">
        <Navbar
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          activeModelCount={models.length}
        />

        <main className="flex-1 overflow-hidden bg-slate-950/50">
          {activeTab === 'overview' && (
            <OverviewDashboard
              models={models}
              onNavigateToPlayground={() => setActiveTab('playground')}
            />
          )}
          {activeTab === 'playground' && <ModelPlayground models={models} />}
          {activeTab === 'batch' && <BatchInferenceView models={models} />}
          {activeTab === 'registry' && (
            <ModelRegistryView
              models={models}
              onModelRegistered={handleModelRegistered}
            />
          )}
          {activeTab === 'compare' && <ModelComparisonView models={models} />}
          {activeTab === 'explain' && <ExplainabilityLabView models={models} />}
          {activeTab === 'history' && <PredictionHistoryView />}
          {activeTab === 'api' && <ApiPlaygroundView />}
          {activeTab === 'settings' && (
            <SettingsView darkMode={darkMode} setDarkMode={setDarkMode} />
          )}
        </main>
      </div>
    </div>
  );
}
