/**
 * Template for automation-based agents
 */
export const AutomationAgentTemplate = {
  pattern: /automat|workflow|schedul|trigger|task|job|process|execut/i,
  
  generate: (className: string, description: string, config: any = {}) => `
import { BaseAgent, AgentResponse } from '../BaseAgent.js';
import * as fs from 'fs';
import * as path from 'path';
import { spawn, exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * ${description}
 * Generated Automation Agent for system workflows and tasks
 */
export class ${className} extends BaseAgent {
  private workingDirectory: string;
  private environment: Record<string, string>;
  private maxExecutionTime: number;

  constructor(config: {
    workingDirectory?: string;
    environment?: Record<string, string>;
    maxExecutionTime?: number;
  } = {}) {
    super('${className.toLowerCase()}', 'automation', config);
    
    this.workingDirectory = config.workingDirectory || process.cwd();
    this.environment = { ...process.env, ...config.environment };
    this.maxExecutionTime = config.maxExecutionTime || 300000; // 5 minutes default
  }

  /**
   * Execute automation workflow
   */
  async execute(input: {
    action: 'command' | 'script' | 'workflow' | 'schedule';
    target?: string;
    parameters?: any;
    options?: {
      async?: boolean;
      timeout?: number;
      retries?: number;
    };
  }): Promise<AgentResponse> {
    try {
      if (!this.validateInput(input)) {
        return this.createResponse(false, null, 'Invalid input provided');
      }

      const { action, target, parameters = {}, options = {} } = input;

      this.log('info', \`Executing \${action} automation\`, { target, parameters });

      let result;
      switch (action) {
        case 'command':
          result = await this.executeCommand(target || '', parameters, options);
          break;
        case 'script':
          result = await this.executeScript(target || '', parameters, options);
          break;
        case 'workflow':
          result = await this.executeWorkflow(target || '', parameters, options);
          break;
        case 'schedule':
          result = await this.scheduleTask(target || '', parameters, options);
          break;
        default:
          throw new Error(\`Unknown action: \${action}\`);
      }

      this.log('info', 'Automation completed successfully');
      return this.createResponse(true, result);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown automation error';
      this.log('error', 'Automation failed', { error: errorMessage });
      return this.createResponse(false, null, errorMessage);
    }
  }

  /**
   * Execute system command
   */
  private async executeCommand(
    command: string,
    parameters: any = {},
    options: any = {}
  ): Promise<any> {
    const timeout = options.timeout || this.maxExecutionTime;
    
    this.log('info', \`Executing command: \${command}\`);

    try {
      const { stdout, stderr } = await execAsync(command, {
        cwd: this.workingDirectory,
        env: this.environment,
        timeout
      });

      return {
        type: 'command',
        command,
        stdout: stdout.trim(),
        stderr: stderr.trim(),
        success: true
      };
    } catch (error: any) {
      throw new Error(\`Command execution failed: \${error.message}\`);
    }
  }

  /**
   * Execute script file
   */
  private async executeScript(
    scriptPath: string,
    parameters: any = {},
    options: any = {}
  ): Promise<any> {
    const fullPath = path.resolve(this.workingDirectory, scriptPath);
    
    if (!fs.existsSync(fullPath)) {
      throw new Error(\`Script not found: \${fullPath}\`);
    }

    this.log('info', \`Executing script: \${fullPath}\`);

    const extension = path.extname(scriptPath).toLowerCase();
    let command = '';

    switch (extension) {
      case '.js':
      case '.mjs':
        command = \`node "\${fullPath}"\`;
        break;
      case '.ts':
        command = \`npx tsx "\${fullPath}"\`;
        break;
      case '.py':
        command = \`python3 "\${fullPath}"\`;
        break;
      case '.sh':
        command = \`bash "\${fullPath}"\`;
        break;
      default:
        throw new Error(\`Unsupported script type: \${extension}\`);
    }

    // Add parameters as command line arguments
    if (parameters && typeof parameters === 'object') {
      const args = Object.entries(parameters)
        .map(([key, value]) => \`--\${key} "\${value}"\`)
        .join(' ');
      if (args) command += \` \${args}\`;
    }

    return await this.executeCommand(command, {}, options);
  }

  /**
   * Execute multi-step workflow
   */
  private async executeWorkflow(
    workflowName: string,
    parameters: any = {},
    options: any = {}
  ): Promise<any> {
    this.log('info', \`Executing workflow: \${workflowName}\`);

    // Example workflow definition - in practice, this would be loaded from config
    const workflows: Record<string, any[]> = {
      'data-backup': [
        { action: 'command', target: 'mkdir -p backups' },
        { action: 'command', target: 'cp -r data/ backups/' },
        { action: 'command', target: 'tar -czf backup-$(date +%Y%m%d).tar.gz backups/' }
      ],
      'deploy': [
        { action: 'command', target: 'npm run build' },
        { action: 'command', target: 'npm run test' },
        { action: 'script', target: 'deploy.sh' }
      ]
    };

    const workflow = workflows[workflowName];
    if (!workflow) {
      throw new Error(\`Workflow not found: \${workflowName}\`);
    }

    const results = [];
    for (const step of workflow) {
      this.log('info', \`Executing workflow step: \${step.action}\`);
      const stepResult = await this.execute({
        action: step.action,
        target: step.target,
        parameters: { ...parameters, ...step.parameters },
        options
      });
      
      if (!stepResult.success) {
        throw new Error(\`Workflow step failed: \${stepResult.error}\`);
      }
      
      results.push(stepResult.data);
    }

    return {
      type: 'workflow',
      name: workflowName,
      steps: results.length,
      results
    };
  }

  /**
   * Schedule task for later execution
   */
  private async scheduleTask(
    taskSpec: string,
    parameters: any = {},
    options: any = {}
  ): Promise<any> {
    this.log('info', \`Scheduling task: \${taskSpec}\`);

    // Simple scheduling example - in practice, use cron or task scheduler
    const delay = parameters.delay || 0;
    const recurring = parameters.recurring || false;

    if (delay > 0) {
      setTimeout(async () => {
        try {
          await this.execute({
            action: 'command',
            target: taskSpec,
            parameters,
            options
          });
          this.log('info', 'Scheduled task executed');
        } catch (error) {
          this.log('error', 'Scheduled task failed', { error });
        }
      }, delay);
    }

    return {
      type: 'schedule',
      task: taskSpec,
      delay,
      recurring,
      scheduled: new Date().toISOString()
    };
  }

  /**
   * Check if file/directory exists
   */
  private fileExists(filePath: string): boolean {
    return fs.existsSync(path.resolve(this.workingDirectory, filePath));
  }

  /**
   * Get system information
   */
  getSystemInfo(): any {
    return {
      platform: process.platform,
      arch: process.arch,
      nodeVersion: process.version,
      workingDirectory: this.workingDirectory,
      environment: Object.keys(this.environment).length
    };
  }

  /**
   * Set working directory
   */
  setWorkingDirectory(directory: string): void {
    if (fs.existsSync(directory)) {
      this.workingDirectory = directory;
      this.log('info', \`Working directory changed to: \${directory}\`);
    } else {
      throw new Error(\`Directory does not exist: \${directory}\`);
    }
  }
}

export default ${className};
`.trim()
};