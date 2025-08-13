import * as fs from 'fs';
import * as path from 'path';

/**
 * Utility functions for file operations
 */
export class FileUtils {
  /**
   * Ensure directory exists, create if it doesn't
   */
  static ensureDirectory(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  /**
   * Write content to file with directory creation
   */
  static writeFile(filePath: string, content: string): void {
    const dir = path.dirname(filePath);
    this.ensureDirectory(dir);
    fs.writeFileSync(filePath, content, 'utf8');
  }

  /**
   * Read file content
   */
  static readFile(filePath: string): string {
    return fs.readFileSync(filePath, 'utf8');
  }

  /**
   * Check if file exists
   */
  static fileExists(filePath: string): boolean {
    return fs.existsSync(filePath);
  }

  /**
   * Generate safe filename from agent name
   */
  static generateFilename(agentName: string): string {
    return agentName
      .replace(/[^a-zA-Z0-9]/g, '')
      .replace(/^[0-9]/, '_$&') // Prefix with underscore if starts with number
      + '.ts';
  }

  /**
   * Generate class name from description
   */
  static generateClassName(description: string): string {
    // Extract key words and create PascalCase class name
    const words = description
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 0)
      .filter(word => !['a', 'an', 'the', 'that', 'which', 'is', 'are', 'and', 'or', 'but'].includes(word));

    if (words.length === 0) {
      return 'CustomAgent';
    }

    // Take first 3 meaningful words and ensure "Agent" is included
    let className = words
      .slice(0, 3)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('');

    if (!className.endsWith('Agent')) {
      className += 'Agent';
    }

    return className;
  }

  /**
   * Generate variable name (camelCase)
   */
  static generateVariableName(className: string): string {
    return className.charAt(0).toLowerCase() + className.slice(1);
  }

  /**
   * Generate kebab-case from string
   */
  static generateKebabCase(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  /**
   * Get current timestamp for file naming
   */
  static getTimestamp(): string {
    return new Date().toISOString().replace(/[:.]/g, '-');
  }
}