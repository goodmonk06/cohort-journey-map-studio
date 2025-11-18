/**
 * Metrics abstraction for observability
 */

import { logger } from './logger';

interface MetricLabels {
  [key: string]: string | number;
}

class Metrics {
  private counters: Map<string, number> = new Map();
  private histograms: Map<string, number[]> = new Map();

  /**
   * Increment a counter metric
   */
  increment(name: string, labels?: MetricLabels, value: number = 1): void {
    const key = this.getKey(name, labels);
    const current = this.counters.get(key) || 0;
    this.counters.set(key, current + value);

    logger.debug('Metric increment', { name, labels, value, total: current + value });
  }

  /**
   * Record a histogram value (e.g., duration, size)
   */
  histogram(name: string, value: number, labels?: MetricLabels): void {
    const key = this.getKey(name, labels);
    const values = this.histograms.get(key) || [];
    values.push(value);
    this.histograms.set(key, values);

    logger.debug('Metric histogram', { name, labels, value });
  }

  /**
   * Record API response time
   */
  recordApiDuration(endpoint: string, method: string, statusCode: number, durationMs: number): void {
    this.histogram('api_duration_ms', durationMs, {
      endpoint,
      method,
      status: statusCode,
    });

    this.increment('api_requests_total', {
      endpoint,
      method,
      status: statusCode,
    });
  }

  /**
   * Get counter value
   */
  getCounter(name: string, labels?: MetricLabels): number {
    const key = this.getKey(name, labels);
    return this.counters.get(key) || 0;
  }

  /**
   * Get histogram statistics
   */
  getHistogramStats(name: string, labels?: MetricLabels): {
    count: number;
    min: number;
    max: number;
    avg: number;
    p50: number;
    p95: number;
    p99: number;
  } | null {
    const key = this.getKey(name, labels);
    const values = this.histograms.get(key);

    if (!values || values.length === 0) {
      return null;
    }

    const sorted = [...values].sort((a, b) => a - b);
    const count = sorted.length;
    const sum = sorted.reduce((a, b) => a + b, 0);

    return {
      count,
      min: sorted[0],
      max: sorted[count - 1],
      avg: sum / count,
      p50: sorted[Math.floor(count * 0.5)],
      p95: sorted[Math.floor(count * 0.95)],
      p99: sorted[Math.floor(count * 0.99)],
    };
  }

  /**
   * Get all metrics
   */
  getAllMetrics(): {
    counters: Record<string, number>;
    histograms: Record<string, number[]>;
  } {
    return {
      counters: Object.fromEntries(this.counters),
      histograms: Object.fromEntries(this.histograms),
    };
  }

  /**
   * Reset all metrics
   */
  reset(): void {
    this.counters.clear();
    this.histograms.clear();
  }

  private getKey(name: string, labels?: MetricLabels): string {
    if (!labels) return name;
    const labelStr = Object.entries(labels)
      .map(([k, v]) => `${k}="${v}"`)
      .join(',');
    return `${name}{${labelStr}}`;
  }
}

export const metrics = new Metrics();

/**
 * Measure execution time of an async function
 */
export async function measureTime<T>(
  name: string,
  fn: () => Promise<T>,
  labels?: MetricLabels
): Promise<T> {
  const start = Date.now();
  try {
    const result = await fn();
    const duration = Date.now() - start;
    metrics.histogram(name, duration, labels);
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    metrics.histogram(name, duration, { ...labels, error: 'true' });
    throw error;
  }
}
