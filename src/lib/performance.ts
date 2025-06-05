// Performance monitoring and optimization utilities

interface PerformanceMetrics {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  metadata?: Record<string, any>;
}

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetrics> = new Map();
  private enabled: boolean = process.env.NODE_ENV === 'development';

  // Start timing a performance metric
  start(name: string, metadata?: Record<string, any>): void {
    if (!this.enabled || typeof window === 'undefined' || !('performance' in window)) return;

    this.metrics.set(name, {
      name,
      startTime: performance.now(),
      metadata,
    });
  }

  // End timing and calculate duration
  end(name: string): number | null {
    if (!this.enabled || typeof window === 'undefined' || !('performance' in window)) return null;

    const metric = this.metrics.get(name);
    if (!metric) {
      console.warn(`Performance metric "${name}" not found`);
      return null;
    }

    const endTime = performance.now();
    const duration = endTime - metric.startTime;

    metric.endTime = endTime;
    metric.duration = duration;

    // Log slow operations
    if (duration > 1000) {
      console.warn(`Slow operation detected: ${name} took ${duration.toFixed(2)}ms`, metric.metadata);
    } else if (duration > 100) {
      console.info(`${name} took ${duration.toFixed(2)}ms`, metric.metadata);
    }

    return duration;
  }

  // Get all metrics
  getMetrics(): PerformanceMetrics[] {
    return Array.from(this.metrics.values());
  }

  // Clear all metrics
  clear(): void {
    this.metrics.clear();
  }

  // Get metric by name
  getMetric(name: string): PerformanceMetrics | undefined {
    return this.metrics.get(name);
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor();

// Performance decorator for functions
export function measurePerformance<T extends (...args: any[]) => any>(
  target: T,
  name?: string
): T {
  const functionName = name || target.name || 'anonymous';

  return ((...args: any[]) => {
    performanceMonitor.start(functionName);

    try {
      const result = target(...args);

      // Handle async functions
      if (result instanceof Promise) {
        return result.finally(() => {
          performanceMonitor.end(functionName);
        });
      }

      performanceMonitor.end(functionName);
      return result;
    } catch (error) {
      performanceMonitor.end(functionName);
      throw error;
    }
  }) as T;
}

// React hook for measuring component render performance
export function usePerformanceMonitor(componentName: string) {
  const startTime = typeof window !== 'undefined' && 'performance' in window ? performance.now() : 0;

  return {
    markRenderComplete: () => {
      if (typeof window !== 'undefined' && 'performance' in window) {
        const duration = performance.now() - startTime;
        if (duration > 16 && process.env.NODE_ENV === 'development') {
          // Only log performance warnings in development
        }
      }
    }
  };
}

// Database query performance wrapper
export async function measureDatabaseQuery<T>(
  queryName: string,
  queryFn: () => Promise<T>,
  metadata?: Record<string, any>
): Promise<T> {
  const metricName = `db:${queryName}`;
  performanceMonitor.start(metricName, metadata);

  try {
    const result = await queryFn();
    const duration = performanceMonitor.end(metricName);

    // Log slow database queries
    if (duration && duration > 500) {
      console.warn(`Slow database query: ${queryName} took ${duration.toFixed(2)}ms`, metadata);
    }

    return result;
  } catch (error) {
    performanceMonitor.end(metricName);
    throw error;
  }
}

// API request performance wrapper
export async function measureApiRequest<T>(
  endpoint: string,
  requestFn: () => Promise<T>,
  metadata?: Record<string, any>
): Promise<T> {
  const metricName = `api:${endpoint}`;
  performanceMonitor.start(metricName, metadata);

  try {
    const result = await requestFn();
    const duration = performanceMonitor.end(metricName);

    // Log slow API requests
    if (duration && duration > 2000) {
      console.warn(`Slow API request: ${endpoint} took ${duration.toFixed(2)}ms`, metadata);
    }

    return result;
  } catch (error) {
    performanceMonitor.end(metricName);
    throw error;
  }
}

// Memory usage monitoring
export function getMemoryUsage(): NodeJS.MemoryUsage | null {
  if (typeof process !== 'undefined' && process.memoryUsage) {
    return process.memoryUsage();
  }
  return null;
}

// Bundle size analyzer (client-side)
export function analyzeBundleSize(): void {
  if (typeof window !== 'undefined' && 'performance' in window && performance.getEntriesByType) {
    try {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

      if (navigation) {
        console.group('Bundle Performance Analysis');
        console.log('DNS Lookup:', navigation.domainLookupEnd - navigation.domainLookupStart, 'ms');
        console.log('TCP Connection:', navigation.connectEnd - navigation.connectStart, 'ms');
        console.log('Request:', navigation.responseStart - navigation.requestStart, 'ms');
        console.log('Response:', navigation.responseEnd - navigation.responseStart, 'ms');
        console.log('DOM Processing:', navigation.domContentLoadedEventStart - navigation.responseEnd, 'ms');
        console.log('Total Load Time:', navigation.loadEventEnd - navigation.navigationStart, 'ms');
        console.groupEnd();
      }
    } catch (error) {
      console.warn('Bundle analysis failed:', error);
    }
  }
}

// Performance budget checker
export function checkPerformanceBudget(metrics: {
  apiResponseTime?: number;
  renderTime?: number;
  bundleSize?: number;
}): boolean {
  const budgets = {
    apiResponseTime: 2000, // 2 seconds
    renderTime: 100, // 100ms
    bundleSize: 1024 * 1024, // 1MB
  };

  let withinBudget = true;

  Object.entries(metrics).forEach(([key, value]) => {
    const budget = budgets[key as keyof typeof budgets];
    if (budget && value > budget) {
      console.warn(`Performance budget exceeded: ${key} is ${value}, budget is ${budget}`);
      withinBudget = false;
    }
  });

  return withinBudget;
}

// Export performance data for analysis
export function exportPerformanceData(): string {
  const metrics = performanceMonitor.getMetrics();
  const memoryUsage = getMemoryUsage();

  const data = {
    timestamp: new Date().toISOString(),
    metrics,
    memoryUsage,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'server',
  };

  return JSON.stringify(data, null, 2);
}
