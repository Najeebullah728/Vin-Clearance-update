import React from 'react';

/**
 * CSRF Token Utilities for Frontend
 * Handles CSRF token management in React components
 */

let cachedToken: string | null = null;
let tokenExpiry: number | null = null;

/**
 * Get CSRF token from API
 */
export async function getCSRFToken(): Promise<string> {
  // Check if we have a cached token that's still valid
  if (cachedToken && tokenExpiry && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  try {
    const response = await fetch('/api/csrf-token', {
      method: 'GET',
      credentials: 'include', // Include cookies
    });

    if (!response.ok) {
      throw new Error(`Failed to get CSRF token: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.success || !data.data?.token) {
      throw new Error('Invalid CSRF token response');
    }

    // Cache the token for 23 hours (token expires in 24 hours)
    cachedToken = data.data.token;
    tokenExpiry = Date.now() + (23 * 60 * 60 * 1000);

    return cachedToken;
  } catch (error) {
    console.error('Error fetching CSRF token:', error);
    throw error;
  }
}

/**
 * Make an authenticated API request with CSRF protection
 */
export async function makeAuthenticatedRequest(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  // Get CSRF token for state-changing requests
  const stateChangingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  const method = options.method?.toUpperCase() || 'GET';
  
  let headers = new Headers(options.headers);
  
  if (stateChangingMethods.includes(method)) {
    try {
      const csrfToken = await getCSRFToken();
      headers.set('X-CSRF-Token', csrfToken);
    } catch (error) {
      console.error('Failed to get CSRF token:', error);
      throw new Error('Unable to secure request - CSRF token unavailable');
    }
  }

  // Ensure content type is set for JSON requests
  if (options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  return fetch(url, {
    ...options,
    headers,
    credentials: 'include', // Include cookies for session
  });
}

/**
 * Clear cached CSRF token (useful for logout)
 */
export function clearCSRFToken(): void {
  cachedToken = null;
  tokenExpiry = null;
}

/**
 * React hook for CSRF token management
 */
export function useCSRFToken() {
  const [token, setToken] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchToken = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const csrfToken = await getCSRFToken();
      setToken(csrfToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch CSRF token');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchToken();
  }, [fetchToken]);

  return {
    token,
    loading,
    error,
    refetch: fetchToken,
    clear: () => {
      clearCSRFToken();
      setToken(null);
    }
  };
}
