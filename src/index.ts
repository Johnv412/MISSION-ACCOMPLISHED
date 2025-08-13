/**
 * CodexAgent Builder - Module Exports
 * 
 * Standalone module for building AI agents from natural language descriptions
 */

export { CodexAgent } from './CodexAgent.js';
export { BaseAgent } from './BaseAgent.js';
export { FileUtils } from './utils/fileUtils.js';

export type {
  CodexAgentConfig,
  BuildOptions,
  BuildResult,
  DescriptionAnalysis,
  AgentTemplate
} from './CodexAgent.js';

export type {
  AgentResponse,
  AgentConfig
} from './BaseAgent.js';

// Re-export templates for advanced usage
export { ApiAgentTemplate } from './templates/ApiAgent.js';
export { AutomationAgentTemplate } from './templates/AutomationAgent.js';
export { ProcessingAgentTemplate } from './templates/ProcessingAgent.js';

// Default export for convenience
export { CodexAgent as default } from './CodexAgent.js';