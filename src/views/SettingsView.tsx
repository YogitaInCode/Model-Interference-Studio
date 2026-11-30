/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Settings, Shield, Moon, Bell } from 'lucide-react';

interface SettingsViewProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ darkMode, setDarkMode }) => {
  return (
    <div className="p-8 space-y-8 max-w-4xl mx-auto overflow-y-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Studio Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure inference preferences, theme appearance, and data privacy retention rules.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs divide-y divide-slate-200 dark:divide-slate-800">
        <div className="p-6 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Dark Appearance</h3>
            <p className="text-xs text-slate-500 mt-0.5">Toggle between light and dark high-contrast themes.</p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
              darkMode ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-800'
            }`}
          >
            {darkMode ? 'Dark Mode Active' : 'Light Mode Active'}
          </button>
        </div>

        <div className="p-6 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Inference Timeout</h3>
            <p className="text-xs text-slate-500 mt-0.5">Maximum execution timeout for ONNX and scikit-learn models.</p>
          </div>
          <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">
            30 seconds
          </span>
        </div>

        <div className="p-6 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Prediction History Retention</h3>
            <p className="text-xs text-slate-500 mt-0.5">Automatically purge prediction logs older than 30 days.</p>
          </div>
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Enabled</span>
        </div>
      </div>
    </div>
  );
};
