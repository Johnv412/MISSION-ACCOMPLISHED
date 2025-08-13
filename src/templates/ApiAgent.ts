/**
 * Template for API-based agents
 */
export const ApiAgentTemplate = {
  pattern: /api|rest|http|endpoint|request|fetch|webhook/i,
  
  generate: (className: string, description: string, config: any = {}) => `
import { BaseAgent, AgentResponse } from '../BaseAgent.js';

/**
 * ${description}
 * Generated API Agent for HTTP/REST operations
 */
export class ${className} extends BaseAgent {
  private baseUrl: string;
  private headers: Record<string, string>;
  private timeout: number;

  constructor(config: {
    baseUrl?: string;
    headers?: Record<string, string>;
    timeout?: number;
  } = {}) {
    super('${className.toLowerCase()}', 'api', config);
    
    this.baseUrl = config.baseUrl || 'https://api.example.com';
    this.headers = {
      'Content-Type': 'application/json',
      'User-Agent': '${className}/1.0.0',
      ...config.headers
    };
    this.timeout = config.timeout || 30000;
  }

  /**
   * Execute API operation
   */
  async execute(input: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    endpoint?: string;
    data?: any;
    headers?: Record<string, string>;
  }): Promise<AgentResponse> {
    try {
      if (!this.validateInput(input)) {
        return this.createResponse(false, null, 'Invalid input provided');
      }

      const {
        method = 'GET',
        endpoint = '/',
        data,
        headers: requestHeaders = {}
      } = input;

      this.log('info', \`Making \${method} request to \${endpoint}\`);

      const url = this.buildUrl(endpoint);
      const response = await this.makeRequest(method, url, data, {
        ...this.headers,
        ...requestHeaders
      });

      this.log('info', \`Request completed with status: \${response.status}\`);

      return this.createResponse(true, {
        status: response.status,
        data: response.data,
        headers: response.headers
      });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown API error';
      this.log('error', 'API request failed', { error: errorMessage });
      return this.createResponse(false, null, errorMessage);
    }
  }

  /**
   * Make HTTP request
   */
  private async makeRequest(
    method: string,
    url: string,
    data?: any,
    headers: Record<string, string> = {}
  ): Promise<{
    status: number;
    data: any;
    headers: Record<string, string>;
  }> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const requestInit: RequestInit = {
        method,
        headers,
        signal: controller.signal
      };

      if (data && ['POST', 'PUT', 'PATCH'].includes(method)) {
        requestInit.body = JSON.stringify(data);
      }

      const response = await fetch(url, requestInit);
      
      clearTimeout(timeoutId);

      let responseData;
      const contentType = response.headers.get('content-type');
      
      if (contentType?.includes('application/json')) {
        responseData = await response.json();
      } else {
        responseData = await response.text();
      }

      return {
        status: response.status,
        data: responseData,
        headers: Object.fromEntries(response.headers.entries())
      };

    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Build full URL from endpoint
   */
  private buildUrl(endpoint: string): string {
    if (endpoint.startsWith('http')) {
      return endpoint;
    }
    
    const baseUrl = this.baseUrl.endsWith('/') ? this.baseUrl.slice(0, -1) : this.baseUrl;
    const path = endpoint.startsWith('/') ? endpoint : \`/\${endpoint}\`;
    
    return \`\${baseUrl}\${path}\`;
  }

  /**
   * Set authentication header
   */
  setAuth(token: string, type: 'Bearer' | 'Basic' | 'ApiKey' = 'Bearer'): void {
    switch (type) {
      case 'Bearer':
        this.headers['Authorization'] = \`Bearer \${token}\`;
        break;
      case 'Basic':
        this.headers['Authorization'] = \`Basic \${token}\`;
        break;
      case 'ApiKey':
        this.headers['X-API-Key'] = token;
        break;
    }
  }

  /**
   * Update base URL
   */
  setBaseUrl(url: string): void {
    this.baseUrl = url;
  }

  /**
   * Add custom header
   */
  addHeader(key: string, value: string): void {
    this.headers[key] = value;
  }
}

export default ${className};
`.trim()
};