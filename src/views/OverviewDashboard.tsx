/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AnalyticsData, ModelDefinition, PredictionRecord } from '../types';
import { Activity, CheckCircle2, AlertTriangle, Zap, Database, ArrowUpRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';

interface OverviewDashboardProps {
  models: ModelDefinition[];
  onNavigateToPlayground: () => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({ models, onNavigateToPlayground }) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [recentPredictions, setRecentPredictions] = useState<PredictionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/analytics').then(res => res.json()),
      fetch('/api/predictions/history').then(res => res.json())
    ])
      .then(([analyticsRes, historyRes]) => {
        if (analyticsRes.success) setAnalytics(analyticsRes.data);
        if (historyRes.success) setRecentPredictions(historyRes.data.slice(0, 5));
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load dashboard analytics', err);
        setLoading(false);
      });
  }, []);

  if (loading || !analytics) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            System Overview
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time telemetry, prediction metrics, and active machine learning models.
          </p>
        </div>
        <button
          onClick={onNavigateToPlayground}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors self-start"
        >
          <span>Launch Playground</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Predictions</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2 tabular-nums">
              {analytics.totalPredictions.toLocaleString()}
            </h3>
            <span className="inline-block mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              +18.4% from last week
            </span>
          </div>
          <div className="w-12 h-12 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Success Rate</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2 tabular-nums">
              {((analytics.successfulPredictions / analytics.totalPredictions) * 100).toFixed(1)}%
            </h3>
            <span className="inline-block mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              {analytics.successfulPredictions.toLocaleString()} successful
            </span>
          </div>
          <div className="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Avg Latency</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2 tabular-nums">
              {analytics.averageLatencyMs} ms
            </h3>
            <span className="inline-block mt-2 text-xs text-slate-500 font-medium">
              Optimized ONNX runtime
            </span>
          </div>
          <div className="w-12 h-12 rounded-lg bg-cyan-50 dark:bg-cyan-950/60 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
            <Zap className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active Models</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2 tabular-nums">
              {models.length}
            </h3>
            <span className="inline-block mt-2 text-xs text-indigo-600 dark:text-indigo-400 font-medium">
              All models healthy
            </span>
          </div>
          <div className="w-12 h-12 rounded-lg bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center text-purple-600 dark:text-purple-400">
            <Database className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latency Over Time */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Inference Latency Over Time (ms)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.latencyHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                />
                <Line type="monotone" dataKey="latency" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Model Usage Distribution */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Model Usage Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.usageDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} interval={0} angle={-15} textAnchor="end" height={40} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                />
                <Bar dataKey="count" fill="#22d3ee" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Predictions Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Recent Predictions
          </h3>
          <span className="text-xs text-slate-500 font-medium">Real-time log</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold text-slate-500 uppercase">
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Model</th>
                <th className="px-6 py-3">Prediction</th>
                <th className="px-6 py-3">Latency</th>
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {recentPredictions.map(pred => (
                <tr key={pred.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="px-6 py-3 font-mono text-xs">{pred.id}</td>
                  <td className="px-6 py-3 font-medium text-slate-900 dark:text-slate-100">{pred.modelName}</td>
                  <td className="px-6 py-3 font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {String(pred.prediction)}
                  </td>
                  <td className="px-6 py-3 tabular-nums">{pred.latencyMs} ms</td>
                  <td className="px-6 py-3 text-xs text-slate-500 tabular-nums">
                    {new Date(pred.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="px-6 py-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Success
                    </span>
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
