/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LayoutDashboard, Play, FileSpreadsheet, Database, GitCompare, Sliders, History, Code2, Settings } from 'lucide-react';

export type NavTab = 
  | 'overview' 
  | 'playground' 
  | 'batch' 
  | 'registry' 
  | 'compare' 
  | 'explain' 
  | 'history' 
  | 'api' 
  | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'playground', label: 'Model Playground', icon: <Play className="w-4 h-4" /> },
    { id: 'batch', label: 'Batch Inference', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'registry', label: 'Model Registry', icon: <Database className="w-4 h-4" /> },
    { id: 'compare', label: 'Model Comparison', icon: <GitCompare className="w-4 h-4" /> },
    { id: 'explain', label: 'Explainability & What-If', icon: <Sliders className="w-4 h-4" /> },
    { id: 'history', label: 'Prediction History', icon: <History className="w-4 h-4" /> },
    { id: 'api', label: 'API Playground', icon: <Code2 className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 shrink-0 select-none">
      <div className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Navigation
      </div>
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-800 text-xs text-slate-500">
        <p className="font-medium text-slate-400">Inference Engine v2.4</p>
        <p className="mt-0.5">Secure Runtime Enabled</p>
      </div>
    </aside>
  );
};
