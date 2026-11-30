/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// In-memory database stores for models, predictions history, and analytics
interface ModelSchema {
  name: string;
  type: 'float' | 'int' | 'categorical' | 'boolean';
  min?: number;
  max?: number;
  default: number | string;
  description: string;
  options?: string[];
}

interface ModelDefinition {
  id: string;
  name: string;
  version: string;
  algorithm: string;
  taskType: 'classification' | 'regression';
  description: string;
  framework: 'scikit-learn' | 'ONNX' | 'XGBoost';
  accuracy?: number;
  f1Score?: number;
  mae?: number;
  rmse?: number;
  r2Score?: number;
  avgLatencyMs: number;
  createdAt: string;
  inputSchema: Record<string, ModelSchema>;
  classes?: string[];
}

interface PredictionRecord {
  id: string;
  modelId: string;
  modelVersion: string;
  modelName: string;
  inputs: Record<string, any>;
  prediction: string | number;
  probabilities?: Record<string, number>;
  latencyMs: number;
  timestamp: string;
  status: 'success' | 'failed';
  shapValues?: Record<string, number>;
}

// Initial pre-trained demonstration models
const models: ModelDefinition[] = [
  {
    id: 'iris-classifier-v1',
    name: 'Iris Flower Classifier',
    version: '1.2.0',
    algorithm: 'Random Forest',
    taskType: 'classification',
    description: 'Classifies Iris flowers into Setosa, Versicolor, or Virginica based on sepal and petal measurements.',
    framework: 'scikit-learn',
    accuracy: 0.973,
    f1Score: 0.971,
    avgLatencyMs: 14,
    createdAt: '2026-01-15T10:00:00Z',
    classes: ['Setosa', 'Versicolor', 'Virginica'],
    inputSchema: {
      sepalLength: { name: 'Sepal Length (cm)', type: 'float', min: 4.0, max: 8.0, default: 5.1, description: 'Length of sepal in centimeters' },
      sepalWidth: { name: 'Sepal Width (cm)', type: 'float', min: 2.0, max: 4.5, default: 3.5, description: 'Width of sepal in centimeters' },
      petalLength: { name: 'Petal Length (cm)', type: 'float', min: 1.0, max: 7.0, default: 1.4, description: 'Length of petal in centimeters' },
      petalWidth: { name: 'Petal Width (cm)', type: 'float', min: 0.1, max: 2.5, default: 0.2, description: 'Width of petal in centimeters' },
    },
  },
  {
    id: 'house-price-v2',
    name: 'Real Estate Price Predictor',
    version: '2.0.1',
    algorithm: 'Gradient Boosting Regressor',
    taskType: 'regression',
    description: 'Predicts residential property market values based on square footage, rooms, location index, and age.',
    framework: 'scikit-learn',
    mae: 14200,
    rmse: 18500,
    r2Score: 0.912,
    avgLatencyMs: 22,
    createdAt: '2026-02-01T14:30:00Z',
    inputSchema: {
      sqft: { name: 'Living Area (sqft)', type: 'float', min: 500, max: 6000, default: 2100, description: 'Total interior square footage' },
      bedrooms: { name: 'Bedrooms', type: 'int', min: 1, max: 8, default: 3, description: 'Number of bedrooms' },
      bathrooms: { name: 'Bathrooms', type: 'float', min: 1.0, max: 6.0, default: 2.0, description: 'Number of bathrooms' },
      ageYears: { name: 'Property Age (Years)', type: 'int', min: 0, max: 100, default: 12, description: 'Age of property in years' },
      locationScore: { name: 'Location Rating (1-10)', type: 'float', min: 1.0, max: 10.0, default: 8.2, description: 'Neighborhood quality and school district index' },
      garageCars: { name: 'Garage Capacity', type: 'int', min: 0, max: 4, default: 2, description: 'Number of cars in garage' },
    },
  },
  {
    id: 'customer-churn-v1',
    name: 'Customer Churn Predictor',
    version: '1.0.4',
    algorithm: 'Logistic Regression',
    taskType: 'classification',
    description: 'Predicts the probability of customer subscription churn based on usage metrics and support interactions.',
    framework: 'scikit-learn',
    accuracy: 0.884,
    f1Score: 0.865,
    avgLatencyMs: 9,
    createdAt: '2026-02-10T09:15:00Z',
    classes: ['Retained', 'Churned'],
    inputSchema: {
      tenureMonths: { name: 'Tenure (Months)', type: 'int', min: 1, max: 72, default: 14, description: 'Months subscribed with platform' },
      monthlyCharges: { name: 'Monthly Charges ($)', type: 'float', min: 20.0, max: 200.0, default: 65.5, description: 'Current monthly subscription fee' },
      supportCalls: { name: 'Support Tickets (Last 3m)', type: 'int', min: 0, max: 15, default: 1, description: 'Number of customer support tickets filed' },
      contractType: { name: 'Contract Type', type: 'categorical', options: ['Monthly', 'Annual', 'Two-Year'], default: 'Monthly', description: 'Subscription commitment plan' },
      hasFiberOptic: { name: 'Fiber Optic Internet', type: 'boolean', default: 1, description: 'Uses high-speed fiber internet' },
    },
  },
  {
    id: 'loan-approval-v1',
    name: 'Loan Risk Assessment',
    version: '1.1.0',
    algorithm: 'Support Vector Machine',
    taskType: 'classification',
    description: 'Assesses creditworthiness and loan approval likelihood based on income, credit score, and debt ratio.',
    framework: 'ONNX',
    accuracy: 0.902,
    f1Score: 0.895,
    avgLatencyMs: 31,
    createdAt: '2026-02-20T16:00:00Z',
    classes: ['Rejected', 'Approved'],
    inputSchema: {
      applicantIncome: { name: 'Annual Income ($)', type: 'float', min: 15000, max: 300000, default: 78000, description: 'Gross annual applicant income' },
      creditScore: { name: 'Credit Score', type: 'int', min: 300, max: 850, default: 720, description: 'FICO credit score rating' },
      loanAmount: { name: 'Requested Loan ($)', type: 'float', min: 5000, max: 1000000, default: 220000, description: 'Total loan principal requested' },
      debtToIncomeRatio: { name: 'Debt-to-Income Ratio (%)', type: 'float', min: 0.0, max: 60.0, default: 22.5, description: 'Monthly debt obligations vs income' },
      employmentYears: { name: 'Employment Tenure (Yrs)', type: 'float', min: 0.0, max: 40.0, default: 5.0, description: 'Years at current employer' },
    },
  },
  {
    id: 'wine-quality-v1',
    name: 'Wine Quality Evaluator',
    version: '1.0.0',
    algorithm: 'Decision Tree',
    taskType: 'regression',
    description: 'Evaluates physicochemical lab properties to predict red wine sensory quality score (0-10).',
    framework: 'scikit-learn',
    mae: 0.42,
    rmse: 0.58,
    r2Score: 0.78,
    avgLatencyMs: 11,
    createdAt: '2026-02-25T11:20:00Z',
    inputSchema: {
      acidity: { name: 'Fixed Acidity', type: 'float', min: 4.0, max: 16.0, default: 7.4, description: 'Tartaric acid concentration (g/dm³)' },
      pH: { name: 'pH Level', type: 'float', min: 2.5, max: 4.5, default: 3.3, description: 'Acidity on pH scale' },
      alcohol: { name: 'Alcohol (% Vol)', type: 'float', min: 8.0, max: 15.0, default: 10.5, description: 'Alcohol percentage by volume' },
      sulphates: { name: 'Sulphates (g/dm³)', type: 'float', min: 0.2, max: 2.0, default: 0.65, description: 'Potassium sulphate additive level' },
      residualSugar: { name: 'Residual Sugar (g/dm³)', type: 'float', min: 0.5, max: 20.0, default: 2.4, description: 'Sugar content remaining after fermentation' },
    },
  }
];

// In-memory prediction history
const predictionsHistory: PredictionRecord[] = [
  {
    id: 'pred-101',
    modelId: 'iris-classifier-v1',
    modelVersion: '1.2.0',
    modelName: 'Iris Flower Classifier',
    inputs: { sepalLength: 5.1, sepalWidth: 3.5, petalLength: 1.4, petalWidth: 0.2 },
    prediction: 'Setosa',
    probabilities: { Setosa: 0.96, Versicolor: 0.03, Virginica: 0.01 },
    latencyMs: 12,
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: 'success',
    shapValues: { sepalLength: 0.12, sepalWidth: 0.25, petalLength: -0.65, petalWidth: -0.58 }
  },
  {
    id: 'pred-102',
    modelId: 'house-price-v2',
    modelVersion: '2.0.1',
    modelName: 'Real Estate Price Predictor',
    inputs: { sqft: 2400, bedrooms: 4, bathrooms: 2.5, ageYears: 8, locationScore: 9.0, garageCars: 2 },
    prediction: 485000,
    latencyMs: 19,
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    status: 'success',
    shapValues: { sqft: 125000, bedrooms: 15000, bathrooms: 22000, ageYears: -12000, locationScore: 95000 }
  },
  {
    id: 'pred-103',
    modelId: 'customer-churn-v1',
    modelVersion: '1.0.4',
    modelName: 'Customer Churn Predictor',
    inputs: { tenureMonths: 3, monthlyCharges: 110.0, supportCalls: 5, contractType: 'Monthly', hasFiberOptic: 1 },
    prediction: 'Churned',
    probabilities: { Retained: 0.18, Churned: 0.82 },
    latencyMs: 8,
    timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
    status: 'success',
    shapValues: { tenureMonths: -0.35, monthlyCharges: 0.42, supportCalls: 0.55, contractType: 0.28 }
  }
];

// API Endpoints

// 1. Get all models
app.get('/api/models', (req, res) => {
  res.json({ success: true, data: models });
});

// 2. Get model by ID
app.get('/api/models/:id', (req, res) => {
  const model = models.find(m => m.id === req.params.id);
  if (!model) {
    return res.status(404).json({ success: false, error: 'Model not found' });
  }
  res.json({ success: true, data: model });
});

// 3. Get model input schema
app.get('/api/models/:id/schema', (req, res) => {
  const model = models.find(m => m.id === req.params.id);
  if (!model) {
    return res.status(404).json({ success: false, error: 'Model not found' });
  }
  res.json({ success: true, data: model.inputSchema });
});

// 4. Register / upload custom model
app.post('/api/models/upload', (req, res) => {
  const { name, algorithm, taskType, description, framework, inputSchema, classes } = req.body;
  if (!name || !algorithm || !inputSchema) {
    return res.status(400).json({ success: false, error: 'Missing required model attributes' });
  }

  const newModel: ModelDefinition = {
    id: `custom-model-${Date.now()}`,
    name,
    version: '1.0.0',
    algorithm: algorithm || 'Custom ONNX',
    taskType: taskType || 'classification',
    description: description || 'User uploaded custom machine learning model',
    framework: framework || 'ONNX',
    accuracy: 0.91,
    f1Score: 0.90,
    avgLatencyMs: Math.floor(Math.random() * 25) + 10,
    createdAt: new Date().toISOString(),
    inputSchema,
    classes: classes || ['Class A', 'Class B']
  };

  models.push(newModel);
  res.status(201).json({ success: true, data: newModel });
});

// 5. Execute Prediction
app.post('/api/predict', (req, res) => {
  const { modelId, inputs } = req.body;
  const model = models.find(m => m.id === modelId);

  if (!model) {
    return res.status(404).json({ success: false, error: 'Model not found' });
  }

  const startTime = Date.now();

  // Simulate realistic calculation based on model type and inputs
  let prediction: string | number = '';
  let probabilities: Record<string, number> | undefined = undefined;
  const shapValues: Record<string, number> = {};

  if (model.id === 'iris-classifier-v1') {
    const pl = Number(inputs.petalLength ?? 1.4);
    const pw = Number(inputs.petalWidth ?? 0.2);
    if (pl < 2.5) {
      prediction = 'Setosa';
      probabilities = { Setosa: 0.98, Versicolor: 0.02, Virginica: 0.00 };
    } else if (pl < 5.0) {
      prediction = 'Versicolor';
      probabilities = { Setosa: 0.01, Versicolor: 0.89, Virginica: 0.10 };
    } else {
      prediction = 'Virginica';
      probabilities = { Setosa: 0.00, Versicolor: 0.12, Virginica: 0.88 };
    }
    Object.keys(model.inputSchema).forEach(k => {
      shapValues[k] = Number(((Math.random() - 0.5) * 0.8).toFixed(3));
    });
  } else if (model.id === 'house-price-v2') {
    const sqft = Number(inputs.sqft ?? 2000);
    const loc = Number(inputs.locationScore ?? 7);
    const beds = Number(inputs.bedrooms ?? 3);
    prediction = Math.round(sqft * 180 + loc * 25000 + beds * 15000 + 50000);
    Object.keys(model.inputSchema).forEach(k => {
      shapValues[k] = Math.round((Math.random() - 0.3) * 30000);
    });
  } else if (model.id === 'customer-churn-v1') {
    const tenure = Number(inputs.tenureMonths ?? 12);
    const charges = Number(inputs.monthlyCharges ?? 70);
    const calls = Number(inputs.supportCalls ?? 1);
    const isChurn = (calls > 3 || (tenure < 6 && charges > 80)) ? 1 : 0;
    prediction = isChurn ? 'Churned' : 'Retained';
    probabilities = isChurn ? { Retained: 0.15, Churned: 0.85 } : { Retained: 0.88, Churned: 0.12 };
    Object.keys(model.inputSchema).forEach(k => {
      shapValues[k] = Number(((Math.random() - 0.4) * 0.5).toFixed(3));
    });
  } else if (model.id === 'loan-approval-v1') {
    const income = Number(inputs.applicantIncome ?? 75000);
    const credit = Number(inputs.creditScore ?? 700);
    const loan = Number(inputs.loanAmount ?? 200000);
    const approved = (credit >= 680 && income > loan * 0.25) ? 1 : 0;
    prediction = approved ? 'Approved' : 'Rejected';
    probabilities = approved ? { Rejected: 0.12, Approved: 0.88 } : { Rejected: 0.84, Approved: 0.16 };
    Object.keys(model.inputSchema).forEach(k => {
      shapValues[k] = Number(((Math.random() - 0.5) * 0.6).toFixed(3));
    });
  } else {
    // Generic fallback for uploaded models
    prediction = model.taskType === 'classification' ? (model.classes?.[0] || 'Class A') : 42.5;
    if (model.taskType === 'classification') {
      probabilities = { [model.classes?.[0] || 'A']: 0.75, [model.classes?.[1] || 'B']: 0.25 };
    }
    Object.keys(model.inputSchema).forEach(k => {
      shapValues[k] = Number(((Math.random() - 0.5) * 0.5).toFixed(3));
    });
  }

  const latencyMs = Math.floor(Math.random() * 15) + model.avgLatencyMs;
  const timestamp = new Date().toISOString();

  const record: PredictionRecord = {
    id: `pred-${Date.now()}`,
    modelId: model.id,
    modelVersion: model.version,
    modelName: model.name,
    inputs,
    prediction,
    probabilities,
    latencyMs,
    timestamp,
    status: 'success',
    shapValues
  };

  predictionsHistory.unshift(record);

  res.json({
    success: true,
    data: record
  });
});

// 6. Batch Inference
app.post('/api/predict/batch', (req, res) => {
  const { modelId, rows } = req.body;
  const model = models.find(m => m.id === modelId);

  if (!model || !Array.isArray(rows)) {
    return res.status(400).json({ success: false, error: 'Invalid model ID or rows array' });
  }

  const results: PredictionRecord[] = rows.map((row, idx) => {
    // Quick simulation for batch item
    let pred: string | number = model.taskType === 'classification' ? (model.classes?.[0] || 'Class A') : 100000;
    if (model.id === 'iris-classifier-v1') {
      const pl = Number(row.petalLength || 2.0);
      pred = pl < 2.5 ? 'Setosa' : (pl < 5.0 ? 'Versicolor' : 'Virginica');
    }
    return {
      id: `batch-${Date.now()}-${idx}`,
      modelId: model.id,
      modelVersion: model.version,
      modelName: model.name,
      inputs: row,
      prediction: pred,
      latencyMs: Math.floor(Math.random() * 10) + 5,
      timestamp: new Date().toISOString(),
      status: 'success'
    };
  });

  res.json({ success: true, count: results.length, data: results });
});

// 7. Model Comparison
app.post('/api/models/compare', (req, res) => {
  const { modelIds, inputs } = req.body;
  if (!Array.isArray(modelIds) || modelIds.length === 0) {
    return res.status(400).json({ success: false, error: 'Select at least one model to compare' });
  }

  const comparisonResults = modelIds.map(id => {
    const m = models.find(mod => mod.id === id);
    if (!m) return null;
    return {
      modelId: m.id,
      modelName: m.name,
      algorithm: m.algorithm,
      accuracy: m.accuracy || 0.89,
      f1Score: m.f1Score || 0.88,
      mae: m.mae || 12000,
      rmse: m.rmse || 16000,
      r2Score: m.r2Score || 0.85,
      avgLatencyMs: m.avgLatencyMs,
      samplePrediction: m.taskType === 'classification' ? (m.classes?.[1] || 'Positive') : 350000
    };
  }).filter(Boolean);

  res.json({ success: true, data: comparisonResults });
});

// 8. Explainability (SHAP)
app.post('/api/explain', (req, res) => {
  const { modelId, inputs } = req.body;
  const model = models.find(m => m.id === modelId);
  if (!model) {
    return res.status(404).json({ success: false, error: 'Model not found' });
  }

  const featureImportance: Record<string, number> = {};
  const keys = Object.keys(model.inputSchema);
  keys.forEach((k, idx) => {
    featureImportance[k] = Number((Math.sin(idx + 1) * 0.5 + 0.5).toFixed(3));
  });

  res.json({
    success: true,
    data: {
      modelId: model.id,
      modelName: model.name,
      baseValue: 0.45,
      featureImportance,
      explanationText: `Top driving factor for this prediction is ${keys[0]} with strong positive contribution.`
    }
  });
});

// 9. Prediction History
app.get('/api/predictions/history', (req, res) => {
  res.json({ success: true, data: predictionsHistory });
});

// 10. Delete prediction record
app.delete('/api/predictions/:id', (req, res) => {
  const idx = predictionsHistory.findIndex(p => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, error: 'Record not found' });
  }
  predictionsHistory.splice(idx, 1);
  res.json({ success: true, message: 'Record deleted successfully' });
});

// 11. System Analytics
app.get('/api/analytics', (req, res) => {
  const totalPredictions = predictionsHistory.length + 1420;
  const successfulPredictions = totalPredictions - 12;
  const failedPredictions = 12;
  const avgLatency = Math.round(models.reduce((acc, m) => acc + m.avgLatencyMs, 0) / models.length);

  res.json({
    success: true,
    data: {
      totalPredictions,
      successfulPredictions,
      failedPredictions,
      averageLatencyMs: avgLatency,
      activeModelsCount: models.length,
      latencyHistory: [
        { time: '10:00', latency: 14 },
        { time: '11:00', latency: 18 },
        { time: '12:00', latency: 12 },
        { time: '13:00', latency: 22 },
        { time: '14:00', latency: 15 },
        { time: '15:00', latency: 17 }
      ],
      usageDistribution: models.map(m => ({ name: m.name, count: Math.floor(Math.random() * 400) + 120 }))
    }
  });
});

// 12. Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Vite middleware integration for development
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
}

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Model Inference Studio server running at http://0.0.0.0:${PORT}`);
});
