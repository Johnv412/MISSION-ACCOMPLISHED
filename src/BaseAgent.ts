/**
 * Base class for all generated agents
 * Provides common functionality and interface
 */
export abstract class BaseAgent {
  protected agentId: string;
  protected agentType: string;
  protected created: Date;
  protected metadata: Record<string, any>;

  constructor(agentId: string, agentType: string, metadata: Record<string, any> = {}) {
    this.agentId = agentId;
    this.agentType = agentType;
    this.created = new Date();
    this.metadata = metadata;
  }

  /**
   * Main execution method - must be implemented by each agent
   */
  abstract execute(input: any): Promise<any>;

  /**
   * Get agent information
   */
  getInfo() {
    return {
      id: this.agentId,
      type: this.agentType,
      created: this.created,
      metadata: this.metadata
    };
  }

  /**
   * Validate input before execution
   */
  protected validateInput(input: any): boolean {
    return input !== null && input !== undefined;
  }

  /**
   * Create standardized response format
   */
  protected createResponse(success: boolean, data?: any, error?: string): AgentResponse {
    return {
      agentId: this.agentId,
      success,
      data,
      error,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Log agent activity
   */
  protected log(level: 'info' | 'warn' | 'error', message: string, data?: any): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      agent: this.agentId,
      level,
      message,
      data
    };
    console.log(`[${level.toUpperCase()}] ${this.agentId}: ${message}`, data || '');
  }
}

/**
 * Standard response interface for all agents
 */
export interface AgentResponse {
  agentId: string;
  success: boolean;
  data?: any;
  error?: string;
  timestamp: string;
}

/**
 * Agent configuration interface
 */
export interface AgentConfig {
  timeout?: number;
  retries?: number;
  [key: string]: any;
}