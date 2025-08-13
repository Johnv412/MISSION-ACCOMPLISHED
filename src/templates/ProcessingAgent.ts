/**
 * Template for data processing agents
 */
export const ProcessingAgentTemplate = {
  pattern: /process|transform|parse|analyz|filter|sort|convert|extract|format/i,
  
  generate: (className: string, description: string, config: any = {}) => `
import { BaseAgent, AgentResponse } from '../BaseAgent.js';
import * as fs from 'fs';
import * as path from 'path';

/**
 * ${description}
 * Generated Processing Agent for data transformation and analysis
 */
export class ${className} extends BaseAgent {
  private maxFileSize: number;
  private supportedFormats: string[];
  private outputFormat: string;

  constructor(config: {
    maxFileSize?: number;
    supportedFormats?: string[];
    outputFormat?: string;
  } = {}) {
    super('${className.toLowerCase()}', 'processing', config);
    
    this.maxFileSize = config.maxFileSize || 10 * 1024 * 1024; // 10MB default
    this.supportedFormats = config.supportedFormats || ['json', 'csv', 'txt', 'xml'];
    this.outputFormat = config.outputFormat || 'json';
  }

  /**
   * Execute data processing operation
   */
  async execute(input: {
    operation: 'transform' | 'analyze' | 'filter' | 'sort' | 'convert' | 'extract';
    data?: any;
    filePath?: string;
    options?: {
      format?: string;
      rules?: any[];
      outputPath?: string;
      [key: string]: any;
    };
  }): Promise<AgentResponse> {
    try {
      if (!this.validateInput(input)) {
        return this.createResponse(false, null, 'Invalid input provided');
      }

      const { operation, data, filePath, options = {} } = input;

      this.log('info', \`Processing data with operation: \${operation}\`);

      let inputData = data;
      
      // Load data from file if filePath provided
      if (filePath) {
        inputData = await this.loadData(filePath, options.format);
      }

      if (!inputData) {
        throw new Error('No data provided for processing');
      }

      let result;
      switch (operation) {
        case 'transform':
          result = await this.transformData(inputData, options);
          break;
        case 'analyze':
          result = await this.analyzeData(inputData, options);
          break;
        case 'filter':
          result = await this.filterData(inputData, options);
          break;
        case 'sort':
          result = await this.sortData(inputData, options);
          break;
        case 'convert':
          result = await this.convertData(inputData, options);
          break;
        case 'extract':
          result = await this.extractData(inputData, options);
          break;
        default:
          throw new Error(\`Unknown operation: \${operation}\`);
      }

      // Save result to file if outputPath provided
      if (options.outputPath) {
        await this.saveData(result, options.outputPath, options.format || this.outputFormat);
      }

      this.log('info', 'Data processing completed successfully');
      return this.createResponse(true, result);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown processing error';
      this.log('error', 'Data processing failed', { error: errorMessage });
      return this.createResponse(false, null, errorMessage);
    }
  }

  /**
   * Transform data based on rules
   */
  private async transformData(data: any, options: any = {}): Promise<any> {
    const rules = options.rules || [];
    
    if (Array.isArray(data)) {
      return data.map(item => this.applyTransformRules(item, rules));
    } else if (typeof data === 'object' && data !== null) {
      return this.applyTransformRules(data, rules);
    }
    
    return data;
  }

  /**
   * Apply transformation rules to a single item
   */
  private applyTransformRules(item: any, rules: any[]): any {
    let result = { ...item };
    
    for (const rule of rules) {
      switch (rule.type) {
        case 'rename':
          if (rule.from in result) {
            result[rule.to] = result[rule.from];
            delete result[rule.from];
          }
          break;
        case 'map':
          if (rule.field in result) {
            result[rule.field] = rule.mapping[result[rule.field]] || result[rule.field];
          }
          break;
        case 'calculate':
          result[rule.field] = this.evaluateExpression(rule.expression, result);
          break;
        case 'format':
          if (rule.field in result) {
            result[rule.field] = this.formatValue(result[rule.field], rule.format);
          }
          break;
      }
    }
    
    return result;
  }

  /**
   * Analyze data and generate statistics
   */
  private async analyzeData(data: any, options: any = {}): Promise<any> {
    if (!Array.isArray(data)) {
      data = [data];
    }

    const analysis = {
      count: data.length,
      fields: this.getFieldAnalysis(data),
      summary: this.generateSummary(data),
      metadata: {
        processedAt: new Date().toISOString(),
        agent: this.agentId
      }
    };

    return analysis;
  }

  /**
   * Filter data based on criteria
   */
  private async filterData(data: any, options: any = {}): Promise<any> {
    if (!Array.isArray(data)) {
      return data;
    }

    const criteria = options.criteria || {};
    
    return data.filter(item => {
      for (const [field, condition] of Object.entries(criteria)) {
        if (!this.evaluateCondition(item[field], condition)) {
          return false;
        }
      }
      return true;
    });
  }

  /**
   * Sort data by specified fields
   */
  private async sortData(data: any, options: any = {}): Promise<any> {
    if (!Array.isArray(data)) {
      return data;
    }

    const sortBy = options.sortBy || [];
    
    return data.sort((a, b) => {
      for (const sort of sortBy) {
        const field = sort.field;
        const direction = sort.direction === 'desc' ? -1 : 1;
        
        if (a[field] < b[field]) return -1 * direction;
        if (a[field] > b[field]) return 1 * direction;
      }
      return 0;
    });
  }

  /**
   * Convert data between formats
   */
  private async convertData(data: any, options: any = {}): Promise<any> {
    const fromFormat = options.fromFormat || 'json';
    const toFormat = options.toFormat || this.outputFormat;

    if (fromFormat === toFormat) {
      return data;
    }

    switch (toFormat) {
      case 'csv':
        return this.convertToCSV(data);
      case 'xml':
        return this.convertToXML(data);
      case 'json':
        return JSON.stringify(data, null, 2);
      case 'txt':
        return this.convertToText(data);
      default:
        throw new Error(\`Unsupported conversion to format: \${toFormat}\`);
    }
  }

  /**
   * Extract specific fields or patterns from data
   */
  private async extractData(data: any, options: any = {}): Promise<any> {
    const fields = options.fields || [];
    const patterns = options.patterns || [];

    if (Array.isArray(data)) {
      return data.map(item => this.extractFromItem(item, fields, patterns));
    }
    
    return this.extractFromItem(data, fields, patterns);
  }

  /**
   * Load data from file
   */
  private async loadData(filePath: string, format?: string): Promise<any> {
    if (!fs.existsSync(filePath)) {
      throw new Error(\`File not found: \${filePath}\`);
    }

    const stats = fs.statSync(filePath);
    if (stats.size > this.maxFileSize) {
      throw new Error(\`File too large: \${stats.size} bytes (max: \${this.maxFileSize})\`);
    }

    const content = fs.readFileSync(filePath, 'utf8');
    const fileFormat = format || path.extname(filePath).slice(1).toLowerCase();

    switch (fileFormat) {
      case 'json':
        return JSON.parse(content);
      case 'csv':
        return this.parseCSV(content);
      case 'xml':
        return this.parseXML(content);
      case 'txt':
        return content.split('\\n').filter(line => line.trim());
      default:
        return content;
    }
  }

  /**
   * Save data to file
   */
  private async saveData(data: any, filePath: string, format: string): Promise<void> {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    let content: string;
    switch (format) {
      case 'json':
        content = JSON.stringify(data, null, 2);
        break;
      case 'csv':
        content = this.convertToCSV(data);
        break;
      case 'xml':
        content = this.convertToXML(data);
        break;
      default:
        content = String(data);
    }

    fs.writeFileSync(filePath, content, 'utf8');
    this.log('info', \`Data saved to: \${filePath}\`);
  }

  // Helper methods for data processing
  private evaluateExpression(expression: string, context: any): any {
    // Simple expression evaluator - in practice, use a safe eval library
    try {
      return new Function('ctx', \`with(ctx) { return \${expression}; }\`)(context);
    } catch {
      return null;
    }
  }

  private formatValue(value: any, format: string): any {
    switch (format) {
      case 'uppercase':
        return String(value).toUpperCase();
      case 'lowercase':
        return String(value).toLowerCase();
      case 'date':
        return new Date(value).toISOString().split('T')[0];
      case 'number':
        return Number(value);
      default:
        return value;
    }
  }

  private evaluateCondition(value: any, condition: any): boolean {
    if (typeof condition === 'object') {
      const op = Object.keys(condition)[0];
      const target = condition[op];
      
      switch (op) {
        case 'eq': return value === target;
        case 'gt': return value > target;
        case 'lt': return value < target;
        case 'contains': return String(value).includes(String(target));
        case 'regex': return new RegExp(target).test(String(value));
        default: return false;
      }
    }
    
    return value === condition;
  }

  private getFieldAnalysis(data: any[]): any {
    const fields: Record<string, any> = {};
    
    data.forEach(item => {
      Object.keys(item).forEach(field => {
        if (!fields[field]) {
          fields[field] = { count: 0, types: new Set() };
        }
        fields[field].count++;
        fields[field].types.add(typeof item[field]);
      });
    });

    return Object.fromEntries(
      Object.entries(fields).map(([field, info]: [string, any]) => [
        field,
        { count: info.count, types: Array.from(info.types) }
      ])
    );
  }

  private generateSummary(data: any[]): any {
    return {
      totalRecords: data.length,
      firstRecord: data[0] || null,
      lastRecord: data[data.length - 1] || null
    };
  }

  private extractFromItem(item: any, fields: string[], patterns: any[]): any {
    const result: any = {};
    
    // Extract specified fields
    fields.forEach(field => {
      if (field in item) {
        result[field] = item[field];
      }
    });
    
    // Apply pattern extraction
    patterns.forEach(pattern => {
      const regex = new RegExp(pattern.regex);
      const match = String(item[pattern.field] || '').match(regex);
      if (match) {
        result[pattern.name] = match[1] || match[0];
      }
    });
    
    return result;
  }

  private parseCSV(content: string): any[] {
    const lines = content.split('\\n').filter(line => line.trim());
    if (lines.length === 0) return [];
    
    const headers = lines[0].split(',').map(h => h.trim());
    const data = lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      const item: any = {};
      headers.forEach((header, index) => {
        item[header] = values[index] || '';
      });
      return item;
    });
    
    return data;
  }

  private convertToCSV(data: any): string {
    if (!Array.isArray(data) || data.length === 0) {
      return '';
    }
    
    const headers = Object.keys(data[0]);
    const csvLines = [
      headers.join(','),
      ...data.map(item => 
        headers.map(header => String(item[header] || '')).join(',')
      )
    ];
    
    return csvLines.join('\\n');
  }

  private convertToXML(data: any): string {
    // Simple XML conversion - in practice, use a proper XML library
    return \`<?xml version="1.0" encoding="UTF-8"?>
<data>
\${JSON.stringify(data, null, 2)}
</data>\`;
  }

  private convertToText(data: any): string {
    if (Array.isArray(data)) {
      return data.map(item => JSON.stringify(item)).join('\\n');
    }
    return String(data);
  }

  private parseXML(content: string): any {
    // Simple XML parsing - in practice, use a proper XML parser
    return { xmlContent: content };
  }
}

export default ${className};
`.trim()
};