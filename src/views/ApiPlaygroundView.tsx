/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Code2, Copy, Check } from 'lucide-react';

export const ApiPlaygroundView: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const curlSnippet = `curl -X POST https://api.inference-studio.ai/v1/predict \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "modelId": "iris-classifier-v1",
    "inputs": {
      "sepalLength": 5.1,
      "sepalWidth": 3.5,
      "petalLength": 1.4,
      "petalWidth": 0.2
    }
  }'`;

  const pythonSnippet = `import requests

url = "https://api.inference-studio.ai/v1/predict"
headers = {
    "Authorization": "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
}
payload = {
    "modelId": "iris-classifier-v1",
    "inputs": {
        "sepalLength": 5.1,
        "sepalWidth": 3.5,
        "petalLength": 1.4,
        "petalWidth": 0.2
    }
}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto overflow-y-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          API Playground & Documentation
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Explore REST API endpoints, inspect JSON schemas, and copy auto-generated cURL and Python integration snippets.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">cURL Example</h3>
            <button
              onClick={() => handleCopy(curlSnippet)}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 rounded-md hover:bg-indigo-100 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-4 bg-slate-950 text-slate-200 rounded-xl font-mono text-xs overflow-x-auto">
            {curlSnippet}
          </pre>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Python Example</h3>
            <button
              onClick={() => handleCopy(pythonSnippet)}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 rounded-md hover:bg-indigo-100 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Python</span>
            </button>
          </div>
          <pre className="p-4 bg-slate-950 text-slate-200 rounded-xl font-mono text-xs overflow-x-auto">
            {pythonSnippet}
          </pre>
        </div>
      </div>
    </div>
  );
};
