export interface ModelSchemaField {
  name: string;
  type: 'float' | 'int' | 'categorical' | 'boolean';
  min?: number;
  max?: number;
  default: number | string;
  description: string;
  options?: string[];
}

export interface ModelDefinition {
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
  inputSchema: Record<string, ModelSchemaField>;
  classes?: string[];
}

export interface PredictionRecord {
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

export interface AnalyticsData {
  totalPredictions: number;
  successfulPredictions: number;
  failedPredictions: number;
  averageLatencyMs: number;
  activeModelsCount: number;
  latencyHistory: { time: string; latency: number }[];
  usageDistribution: { name: string; count: number }[];
}
