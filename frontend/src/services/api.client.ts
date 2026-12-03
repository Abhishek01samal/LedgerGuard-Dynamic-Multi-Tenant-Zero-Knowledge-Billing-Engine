export type ApiRuntimeMode = 'mock' | 'live';
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiRequestConfig {
  endpoint: string;
  method?: HttpMethod;
  headers?: Record<string, string>;
  body?: unknown;
  tenantId?: string;
  timeoutMs?: number;
  skipAuth?: boolean;
}

export interface ApiRequestLog {
  id: string;
  requestId: string;
  method: HttpMethod;
  endpoint: string;
  mode: ApiRuntimeMode;
  status: number;
  latencyMs: number;
  tenantId?: string;
  hasAuthHeader: boolean;
  timestamp: string;
  errorMessage?: string;
}

export interface ApiTelemetrySummary {
  totalRequests: number;
  successCount: number;
  errorCount: number;
  averageLatencyMs: number;
  mode: ApiRuntimeMode;
  baseUrl: string;
}

export interface BackendHealthStatus {
  healthy: boolean;
  mode: ApiRuntimeMode;
  baseUrl: string;
  latencyMs: number;
  message: string;
  checkedAt: string;
}

export type RequestInterceptor = (config: Required<Pick<ApiRequestConfig, 'endpoint' | 'method'>> & ApiRequestConfig) =>
  | (Required<Pick<ApiRequestConfig, 'endpoint' | 'method'>> & ApiRequestConfig)
  | Promise<Required<Pick<ApiRequestConfig, 'endpoint' | 'method'>> & ApiRequestConfig>;

export type ErrorInterceptor = (error: ApiClientError) => void | Promise<void>;

export type MockHandler<TResponse = unknown> = (
  config: Required<Pick<ApiRequestConfig, 'endpoint' | 'method'>> & ApiRequestConfig
) => Promise<TResponse> | TResponse;

export class ApiClientError extends Error {
  status: number;
  code: string;
  endpoint: string;
  requestId: string;
  timestamp: string;

  constructor(params: {
    message: string;
    status: number;
    code: string;
    endpoint: string;
    requestId: string;
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.status = params.status;
    this.code = params.code;
    this.endpoint = params.endpoint;
    this.requestId = params.requestId;
    this.timestamp = new Date().toISOString();
  }
}

const MODE_STORAGE_KEY = 'ledgerguard_api_mode';
const BASE_URL_STORAGE_KEY = 'ledgerguard_api_base_url';
const AUTH_SESSION_STORAGE_KEY = 'ledgerguard_auth_session';
const DEFAULT_BASE_URL = 'http://localhost:4000/api/v1';

class ApiClient {
  private mode: ApiRuntimeMode;
  private baseUrl: string;
  private activeTenantId: string | undefined;
  private requestInterceptors: RequestInterceptor[] = [];
  private errorInterceptors: ErrorInterceptor[] = [];
  private mockHandlers: Map<string, MockHandler<unknown>> = new Map();
  private requestLogs: ApiRequestLog[] = [];
  private forceErrorMessage: string | null = null;

  constructor() {
    this.mode = this.readInitialMode();
    this.baseUrl = this.readInitialBaseUrl();
    this.registerDefaultInterceptors();
  }

  private readInitialMode(): ApiRuntimeMode {
    try {
      const stored = localStorage.getItem(MODE_STORAGE_KEY);
      if (stored === 'live' || stored === 'mock') return stored;
    } catch {
      // Ignore storage restrictions
    }
    return 'mock';
  }

  private readInitialBaseUrl(): string {
    try {
      const envUrl = import.meta.env.VITE_API_BASE_URL;
      const stored = localStorage.getItem(BASE_URL_STORAGE_KEY);
      return stored || (typeof envUrl === 'string' && envUrl) || DEFAULT_BASE_URL;
    } catch {
      return DEFAULT_BASE_URL;
    }
  }

  private readAuthToken(): string | null {
    try {
      const raw = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { token?: string };
      return parsed.token || null;
    } catch {
      return null;
    }
  }

  private registerDefaultInterceptors(): void {
    this.addRequestInterceptor((config) => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...config.headers,
      };

      const resolvedTenantId = config.tenantId || this.activeTenantId;
      if (resolvedTenantId && !headers['X-Tenant-ID']) {
        headers['X-Tenant-ID'] = resolvedTenantId;
      }

      if (!config.skipAuth) {
        const token = this.readAuthToken();
        if (token && !headers['Authorization']) {
          headers['Authorization'] = `Bearer ${token}`;
        }
      }

      return {
        ...config,
        tenantId: resolvedTenantId,
        headers,
      };
    });
  }

  getMode(): ApiRuntimeMode {
    return this.mode;
  }

  setMode(nextMode: ApiRuntimeMode): void {
    this.mode = nextMode;
    try {
      localStorage.setItem(MODE_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage restrictions
    }
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  setBaseUrl(url: string): void {
    const cleaned = url.trim().replace(/\/+$/, '') || DEFAULT_BASE_URL;
    this.baseUrl = cleaned;
    try {
      localStorage.setItem(BASE_URL_STORAGE_KEY, cleaned);
    } catch {
      // Ignore storage restrictions
    }
  }

  setActiveTenantContext(tenantId?: string): void {
    this.activeTenantId = tenantId;
  }

  getActiveTenantContext(): string | undefined {
    return this.activeTenantId;
  }

  addRequestInterceptor(interceptor: RequestInterceptor): () => void {
    this.requestInterceptors.push(interceptor);
    return () => {
      this.requestInterceptors = this.requestInterceptors.filter((item) => item !== interceptor);
    };
  }

  addErrorInterceptor(interceptor: ErrorInterceptor): () => void {
    this.errorInterceptors.push(interceptor);
    return () => {
      this.errorInterceptors = this.errorInterceptors.filter((item) => item !== interceptor);
    };
  }

  registerMockHandler<TResponse>(
    method: HttpMethod,
    endpoint: string,
    handler: MockHandler<TResponse>
  ): void {
    const key = `${method.toUpperCase()} ${endpoint}`;
    this.mockHandlers.set(key, handler as MockHandler<unknown>);
  }

  simulateNextError(message = 'Simulated 503 Gateway Timeout from API Interceptor'): void {
    this.forceErrorMessage = message;
  }

  getRequestLogs(): ApiRequestLog[] {
    return [...this.requestLogs];
  }

  clearRequestLogs(): void {
    this.requestLogs = [];
  }

  getTelemetrySummary(): ApiTelemetrySummary {
    const total = this.requestLogs.length;
    const errorCount = this.requestLogs.filter((l) => l.status >= 400).length;
    const totalLatency = this.requestLogs.reduce((acc, l) => acc + l.latencyMs, 0);

    return {
      totalRequests: total,
      successCount: total - errorCount,
      errorCount,
      averageLatencyMs: total > 0 ? Math.round(totalLatency / total) : 0,
      mode: this.mode,
      baseUrl: this.baseUrl,
    };
  }

  private pushLog(log: ApiRequestLog): void {
    this.requestLogs = [log, ...this.requestLogs].slice(0, 50);
  }

  private async notifyErrorInterceptors(error: ApiClientError): Promise<void> {
    for (const interceptor of this.errorInterceptors) {
      try {
        await interceptor(error);
      } catch {
        // Prevent interceptor failures from masking original API error
      }
    }
  }

  async request<TResponse>(
    config: ApiRequestConfig,
    inlineMockFallback?: MockHandler<TResponse>
  ): Promise<TResponse> {
    const method: HttpMethod = config.method || 'GET';
    const requestId = `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const startedAt = performance.now();

    let processedConfig: Required<Pick<ApiRequestConfig, 'endpoint' | 'method'>> & ApiRequestConfig = {
      ...config,
      method,
      headers: {
        'X-Request-ID': requestId,
        ...config.headers,
      },
    };

    for (const interceptor of this.requestInterceptors) {
      processedConfig = await interceptor(processedConfig);
    }

    const hasAuthHeader = Boolean(processedConfig.headers?.['Authorization']);

    try {
      if (this.forceErrorMessage) {
        const msg = this.forceErrorMessage;
        this.forceErrorMessage = null;
        throw new ApiClientError({
          message: msg,
          status: 503,
          code: 'SIMULATED_SERVICE_UNAVAILABLE',
          endpoint: processedConfig.endpoint,
          requestId,
        });
      }

      if (this.mode === 'mock') {
        const handlerKey = `${method.toUpperCase()} ${processedConfig.endpoint}`;
        const registeredHandler = this.mockHandlers.get(handlerKey) || inlineMockFallback;

        if (!registeredHandler) {
          throw new ApiClientError({
            message: `No mock adapter registered for ${handlerKey}`,
            status: 501,
            code: 'MOCK_HANDLER_MISSING',
            endpoint: processedConfig.endpoint,
            requestId,
          });
        }

        const result = (await registeredHandler(processedConfig)) as TResponse;
        const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));

        this.pushLog({
          id: `${requestId}_log`,
          requestId,
          method,
          endpoint: processedConfig.endpoint,
          mode: 'mock',
          status: method === 'POST' ? 201 : 200,
          latencyMs,
          tenantId: processedConfig.tenantId,
          hasAuthHeader,
          timestamp: new Date().toISOString(),
        });

        return result;
      }

      // Live REST API execution via Fetch with abort timeout
      const controller = new AbortController();
      const timeoutMs = processedConfig.timeoutMs ?? 8000;
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      const normalizedEndpoint = processedConfig.endpoint.startsWith('/')
        ? processedConfig.endpoint
        : `/${processedConfig.endpoint}`;

      const response = await fetch(`${this.baseUrl}${normalizedEndpoint}`, {
        method,
        headers: processedConfig.headers,
        body:
          processedConfig.body !== undefined && method !== 'GET'
            ? JSON.stringify(processedConfig.body)
            : undefined,
        signal: controller.signal,
      }).finally(() => clearTimeout(timer));

      const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));

      if (!response.ok) {
        let errorMessage = `HTTP ${response.status} ${response.statusText}`;
        try {
          const errPayload = (await response.json()) as { message?: string; error?: string };
          errorMessage = errPayload.message || errPayload.error || errorMessage;
        } catch {
          // Non-JSON response body
        }

        throw new ApiClientError({
          message: errorMessage,
          status: response.status,
          code: `HTTP_${response.status}`,
          endpoint: processedConfig.endpoint,
          requestId,
        });
      }

      const data = (await response.json()) as TResponse;

      this.pushLog({
        id: `${requestId}_log`,
        requestId,
        method,
        endpoint: processedConfig.endpoint,
        mode: 'live',
        status: response.status,
        latencyMs,
        tenantId: processedConfig.tenantId,
        hasAuthHeader,
        timestamp: new Date().toISOString(),
      });

      return data;
    } catch (err) {
      const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));

      const apiError =
        err instanceof ApiClientError
          ? err
          : new ApiClientError({
              message:
                err instanceof Error && err.name === 'AbortError'
                  ? 'Request timed out waiting for backend server.'
                  : err instanceof Error
                  ? err.message
                  : 'Unexpected network failure communicating with API server.',
              status: 0,
              code: 'NETWORK_ERROR',
              endpoint: processedConfig.endpoint,
              requestId,
            });

      this.pushLog({
        id: `${requestId}_log`,
        requestId,
        method,
        endpoint: processedConfig.endpoint,
        mode: this.mode,
        status: apiError.status || 500,
        latencyMs,
        tenantId: processedConfig.tenantId,
        hasAuthHeader,
        timestamp: new Date().toISOString(),
        errorMessage: apiError.message,
      });

      await this.notifyErrorInterceptors(apiError);
      throw apiError;
    }
  }

  get<TResponse>(
    endpoint: string,
    config?: Omit<ApiRequestConfig, 'endpoint' | 'method'>,
    inlineMockFallback?: MockHandler<TResponse>
  ): Promise<TResponse> {
    return this.request<TResponse>({ ...config, endpoint, method: 'GET' }, inlineMockFallback);
  }

  post<TResponse>(
    endpoint: string,
    body?: unknown,
    config?: Omit<ApiRequestConfig, 'endpoint' | 'method' | 'body'>,
    inlineMockFallback?: MockHandler<TResponse>
  ): Promise<TResponse> {
    return this.request<TResponse>(
      { ...config, endpoint, method: 'POST', body },
      inlineMockFallback
    );
  }

  patch<TResponse>(
    endpoint: string,
    body?: unknown,
    config?: Omit<ApiRequestConfig, 'endpoint' | 'method' | 'body'>,
    inlineMockFallback?: MockHandler<TResponse>
  ): Promise<TResponse> {
    return this.request<TResponse>(
      { ...config, endpoint, method: 'PATCH', body },
      inlineMockFallback
    );
  }

  delete<TResponse>(
    endpoint: string,
    config?: Omit<ApiRequestConfig, 'endpoint' | 'method'>,
    inlineMockFallback?: MockHandler<TResponse>
  ): Promise<TResponse> {
    return this.request<TResponse>({ ...config, endpoint, method: 'DELETE' }, inlineMockFallback);
  }

  async checkBackendHealth(): Promise<BackendHealthStatus> {
    const startedAt = performance.now();
    if (this.mode === 'mock') {
      await new Promise((resolve) => setTimeout(resolve, 90));
      const latencyMs = Math.round(performance.now() - startedAt);
      this.pushLog({
        id: `health_${Date.now()}_log`,
        requestId: `req_health_${Date.now().toString(36)}`,
        method: 'GET',
        endpoint: '/health',
        mode: 'mock',
        status: 200,
        latencyMs,
        tenantId: this.activeTenantId,
        hasAuthHeader: Boolean(this.readAuthToken()),
        timestamp: new Date().toISOString(),
      });
      return {
        healthy: true,
        mode: 'mock',
        baseUrl: this.baseUrl,
        latencyMs,
        message: 'Mock adapter active and responding to REST contracts.',
        checkedAt: new Date().toISOString(),
      };
    }

    try {
      await this.get<{ status: string }>('/health', { timeoutMs: 3500, skipAuth: true });
      const latencyMs = Math.round(performance.now() - startedAt);
      return {
        healthy: true,
        mode: 'live',
        baseUrl: this.baseUrl,
        latencyMs,
        message: 'Connected to live LedgerGuard Express/MongoDB backend.',
        checkedAt: new Date().toISOString(),
      };
    } catch (error) {
      const latencyMs = Math.round(performance.now() - startedAt);
      return {
        healthy: false,
        mode: 'live',
        baseUrl: this.baseUrl,
        latencyMs,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to reach live backend endpoint.',
        checkedAt: new Date().toISOString(),
      };
    }
  }
}

export const apiClient = new ApiClient();
