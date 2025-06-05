import { ApiResponse, PaginatedResponse } from '@/types';

/**
 * Enhanced API client with error handling, retries, and type safety
 */

interface RequestConfig extends RequestInit {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}

interface ApiClientConfig {
  baseURL?: string;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  headers?: Record<string, string>;
}

class ApiClient {
  private baseURL: string;
  private defaultTimeout: number;
  private defaultRetries: number;
  private defaultRetryDelay: number;
  private defaultHeaders: Record<string, string>;

  constructor(config: ApiClientConfig = {}) {
    this.baseURL = config.baseURL || '';
    this.defaultTimeout = config.timeout || 10000;
    this.defaultRetries = config.retries || 3;
    this.defaultRetryDelay = config.retryDelay || 1000;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...config.headers,
    };
  }

  private async makeRequest<T>(
    url: string,
    config: RequestConfig = {}
  ): Promise<ApiResponse<T>> {
    const {
      timeout = this.defaultTimeout,
      retries = this.defaultRetries,
      retryDelay = this.defaultRetryDelay,
      ...fetchConfig
    } = config;

    const fullUrl = url.startsWith('http') ? url : `${this.baseURL}${url}`;
    
    const requestConfig: RequestInit = {
      ...fetchConfig,
      headers: {
        ...this.defaultHeaders,
        ...fetchConfig.headers,
      },
    };

    let lastError: Error;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(fullUrl, {
          ...requestConfig,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        return {
          success: true,
          data,
        };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        
        if (attempt < retries && this.shouldRetry(error)) {
          await this.delay(retryDelay * Math.pow(2, attempt)); // Exponential backoff
          continue;
        }
        
        break;
      }
    }

    return {
      success: false,
      error: lastError.message,
    };
  }

  private shouldRetry(error: unknown): boolean {
    if (error instanceof Error) {
      // Don't retry on client errors (4xx)
      if (error.message.includes('HTTP 4')) {
        return false;
      }
      
      // Retry on network errors and server errors (5xx)
      return true;
    }
    
    return false;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // HTTP Methods
  async get<T>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, { ...config, method: 'GET' });
  }

  async post<T>(url: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, {
      ...config,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(url: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, {
      ...config,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(url: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, {
      ...config,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, { ...config, method: 'DELETE' });
  }

  // Specialized methods for common patterns
  async getPaginated<T>(
    url: string,
    params?: Record<string, any>,
    config?: RequestConfig
  ): Promise<PaginatedResponse<T>> {
    const searchParams = new URLSearchParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
    }

    const fullUrl = searchParams.toString() ? `${url}?${searchParams}` : url;
    return this.get<T[]>(fullUrl, config) as Promise<PaginatedResponse<T>>;
  }

  async uploadFile<T>(
    url: string,
    file: File,
    additionalData?: Record<string, any>,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);

    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
    }

    const { headers, ...restConfig } = config || {};
    
    return this.makeRequest<T>(url, {
      ...restConfig,
      method: 'POST',
      body: formData,
      headers: {
        // Don't set Content-Type for FormData, let browser set it with boundary
        ...Object.fromEntries(
          Object.entries(this.defaultHeaders).filter(([key]) => 
            key.toLowerCase() !== 'content-type'
          )
        ),
        ...headers,
      },
    });
  }
}

// Create default client instance
export const apiClient = new ApiClient({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/api',
});

// Specialized clients for different services
export const adminApiClient = new ApiClient({
  baseURL: '/api/admin',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const paymentApiClient = new ApiClient({
  baseURL: '/api/payments',
  timeout: 30000, // Longer timeout for payment operations
  retries: 1, // Fewer retries for payment operations
});

// Export the ApiClient class for custom instances
export { ApiClient };

// Utility functions for common API operations
export const apiUtils = {
  /**
   * Handle API response with loading state
   */
  async withLoading<T>(
    apiCall: () => Promise<ApiResponse<T>>,
    setLoading: (loading: boolean) => void
  ): Promise<ApiResponse<T>> {
    setLoading(true);
    try {
      const result = await apiCall();
      return result;
    } finally {
      setLoading(false);
    }
  },

  /**
   * Handle API response with error state
   */
  async withErrorHandling<T>(
    apiCall: () => Promise<ApiResponse<T>>,
    setError: (error: string | null) => void
  ): Promise<ApiResponse<T>> {
    setError(null);
    const result = await apiCall();
    
    if (!result.success) {
      setError(result.error || 'An unexpected error occurred');
    }
    
    return result;
  },

  /**
   * Combine loading and error handling
   */
  async withLoadingAndError<T>(
    apiCall: () => Promise<ApiResponse<T>>,
    setLoading: (loading: boolean) => void,
    setError: (error: string | null) => void
  ): Promise<ApiResponse<T>> {
    return this.withLoading(
      () => this.withErrorHandling(apiCall, setError),
      setLoading
    );
  },
};
