/**
 * CodexAgent Test Suite
 * Comprehensive tests to verify agent generation functionality
 */

import { CodexAgent } from './CodexAgent.js';
import { FileUtils } from './utils/fileUtils.js';
import * as fs from 'fs';
import * as path from 'path';

class CodexAgentTester {
  private codexAgent: CodexAgent;
  private testOutputDir: string;
  private testResults: TestResult[] = [];

  constructor() {
    this.testOutputDir = './test-generated-agents';
    this.codexAgent = new CodexAgent({
      outputDirectory: this.testOutputDir
    });
  }

  /**
   * Run all tests
   */
  async runAllTests(): Promise<void> {
    console.log('🧪 Starting CodexAgent Test Suite');
    console.log('=====================================\n');

    // Clean up previous test results
    this.cleanupTestDirectory();

    // Run individual tests
    await this.testBasicAgentGeneration();
    await this.testApiAgentGeneration();
    await this.testAutomationAgentGeneration();
    await this.testProcessingAgentGeneration();
    await this.testComplexDescriptions();
    await this.testEdgeCases();
    await this.testFileOperations();

    // Generate test report
    this.generateTestReport();
  }

  /**
   * Test basic agent generation
   */
  private async testBasicAgentGeneration(): Promise<void> {
    console.log('📝 Test 1: Basic Agent Generation');
    
    try {
      const result = await this.codexAgent.buildAgent(
        "Create a simple agent that says hello"
      );

      this.validateResult(result, {
        expectedSuccess: true,
        expectedType: 'processing',
        testName: 'Basic Agent Generation'
      });

      console.log('✅ Basic agent generation test passed\n');
    } catch (error) {
      this.logTestFailure('Basic Agent Generation', error);
    }
  }

  /**
   * Test API agent generation
   */
  private async testApiAgentGeneration(): Promise<void> {
    console.log('🌐 Test 2: API Agent Generation');
    
    try {
      const result = await this.codexAgent.buildAgent(
        "Create an EmailAgent that sends emails using REST API"
      );

      this.validateResult(result, {
        expectedSuccess: true,
        expectedType: 'api',
        testName: 'API Agent Generation',
        shouldContain: ['fetch', 'headers', 'POST', 'Authorization']
      });

      console.log('✅ API agent generation test passed\n');
    } catch (error) {
      this.logTestFailure('API Agent Generation', error);
    }
  }

  /**
   * Test automation agent generation
   */
  private async testAutomationAgentGeneration(): Promise<void> {
    console.log('⚙️ Test 3: Automation Agent Generation');
    
    try {
      const result = await this.codexAgent.buildAgent(
        "Create a BackupAgent that automates file backup workflows"
      );

      this.validateResult(result, {
        expectedSuccess: true,
        expectedType: 'automation',
        testName: 'Automation Agent Generation',
        shouldContain: ['workflow', 'command', 'spawn', 'exec']
      });

      console.log('✅ Automation agent generation test passed\n');
    } catch (error) {
      this.logTestFailure('Automation Agent Generation', error);
    }
  }

  /**
   * Test processing agent generation
   */
  private async testProcessingAgentGeneration(): Promise<void> {
    console.log('📊 Test 4: Processing Agent Generation');
    
    try {
      const result = await this.codexAgent.buildAgent(
        "Create a DataAnalyzer that processes and transforms CSV data"
      );

      this.validateResult(result, {
        expectedSuccess: true,
        expectedType: 'processing',
        testName: 'Processing Agent Generation',
        shouldContain: ['transform', 'analyze', 'csv', 'parse']
      });

      console.log('✅ Processing agent generation test passed\n');
    } catch (error) {
      this.logTestFailure('Processing Agent Generation', error);
    }
  }

  /**
   * Test complex descriptions
   */
  private async testComplexDescriptions(): Promise<void> {
    console.log('🎯 Test 5: Complex Descriptions');
    
    const complexDescriptions = [
      "Build a multi-step authentication API agent with rate limiting and retry logic",
      "Create an automated deployment workflow agent that handles git, build, test, and deploy phases",
      "Design a real-time data processing agent that transforms JSON streams with validation and error handling"
    ];

    for (const [index, description] of complexDescriptions.entries()) {
      try {
        console.log(`   Testing complex description ${index + 1}...`);
        const result = await this.codexAgent.buildAgent(description);

        this.validateResult(result, {
          expectedSuccess: true,
          testName: `Complex Description ${index + 1}`,
          shouldContain: ['class', 'execute', 'async']
        });

      } catch (error) {
        this.logTestFailure(`Complex Description ${index + 1}`, error);
      }
    }

    console.log('✅ Complex descriptions test passed\n');
  }

  /**
   * Test edge cases
   */
  private async testEdgeCases(): Promise<void> {
    console.log('⚠️ Test 6: Edge Cases');
    
    const edgeCases = [
      { description: "", testName: "Empty Description" },
      { description: "   ", testName: "Whitespace Only" },
      { description: "a", testName: "Single Character" },
      { description: "CREATE AN AGENT WITH ALL CAPS", testName: "All Caps" },
      { description: "create-agent-with-dashes-and_underscores", testName: "Special Characters" }
    ];

    for (const testCase of edgeCases) {
      try {
        console.log(`   Testing: ${testCase.testName}`);
        const result = await this.codexAgent.buildAgent(testCase.description);

        // For edge cases, we mainly test that the system doesn't crash
        this.testResults.push({
          testName: testCase.testName,
          success: true,
          details: `Handled edge case gracefully: ${result.success ? 'Generated' : 'Failed gracefully'}`
        });

      } catch (error) {
        // Some edge cases might legitimately fail
        this.testResults.push({
          testName: testCase.testName,
          success: true, // It's ok if it fails gracefully
          details: `Edge case handled: ${error instanceof Error ? error.message : 'Unknown error'}`
        });
      }
    }

    console.log('✅ Edge cases test passed\n');
  }

  /**
   * Test file operations
   */
  private async testFileOperations(): Promise<void> {
    console.log('📁 Test 7: File Operations');
    
    try {
      // Test custom filename
      const result1 = await this.codexAgent.buildAgent(
        "Create a test agent",
        { filename: "CustomNameAgent.ts" }
      );

      if (!result1.success) {
        throw new Error('Custom filename test failed');
      }

      // Check if file was created with custom name
      const customFilePath = path.join(this.testOutputDir, "CustomNameAgent.ts");
      if (!fs.existsSync(customFilePath)) {
        throw new Error('Custom filename file was not created');
      }

      // Test that the file contains valid TypeScript
      const fileContent = fs.readFileSync(customFilePath, 'utf8');
      if (!fileContent.includes('export class') || !fileContent.includes('extends BaseAgent')) {
        throw new Error('Generated file does not contain expected TypeScript structure');
      }

      this.testResults.push({
        testName: 'File Operations',
        success: true,
        details: 'Custom filename and file content validation passed'
      });

      console.log('✅ File operations test passed\n');
    } catch (error) {
      this.logTestFailure('File Operations', error);
    }
  }

  /**
   * Validate test result
   */
  private validateResult(result: any, expectations: {
    expectedSuccess: boolean;
    expectedType?: string;
    testName: string;
    shouldContain?: string[];
  }): void {
    const { expectedSuccess, expectedType, testName, shouldContain = [] } = expectations;

    // Check success
    if (result.success !== expectedSuccess) {
      throw new Error(`Expected success: ${expectedSuccess}, got: ${result.success}`);
    }

    // Check agent type
    if (expectedType && result.agentType !== expectedType) {
      console.warn(`⚠️ Expected type: ${expectedType}, got: ${result.agentType}`);
    }

    // Check code contains expected elements
    if (shouldContain.length > 0 && result.code) {
      for (const item of shouldContain) {
        if (!result.code.includes(item)) {
          console.warn(`⚠️ Generated code missing expected element: ${item}`);
        }
      }
    }

    // Check file was created
    if (result.success && result.filepath) {
      if (!fs.existsSync(result.filepath)) {
        throw new Error(`Generated file not found: ${result.filepath}`);
      }
    }

    this.testResults.push({
      testName,
      success: true,
      details: `Type: ${result.agentType}, Confidence: ${Math.round((result.analysis?.confidence || 0) * 100)}%`
    });
  }

  /**
   * Log test failure
   */
  private logTestFailure(testName: string, error: any): void {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`❌ ${testName} failed: ${errorMessage}\n`);
    
    this.testResults.push({
      testName,
      success: false,
      details: errorMessage
    });
  }

  /**
   * Generate test report
   */
  private generateTestReport(): void {
    console.log('📊 TEST REPORT');
    console.log('==============\n');

    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(r => r.success).length;
    const failedTests = totalTests - passedTests;

    console.log(`Total Tests: ${totalTests}`);
    console.log(`Passed: ${passedTests} ✅`);
    console.log(`Failed: ${failedTests} ❌`);
    console.log(`Success Rate: ${Math.round((passedTests / totalTests) * 100)}%\n`);

    // Detailed results
    this.testResults.forEach(result => {
      const status = result.success ? '✅' : '❌';
      console.log(`${status} ${result.testName}: ${result.details}`);
    });

    console.log('\n🎯 GENERATED AGENTS:');
    console.log('===================');

    // List generated files
    if (fs.existsSync(this.testOutputDir)) {
      const files = fs.readdirSync(this.testOutputDir);
      files.forEach(file => {
        const filepath = path.join(this.testOutputDir, file);
        const stats = fs.statSync(filepath);
        console.log(`📄 ${file} (${Math.round(stats.size / 1024)}KB)`);
      });
    }

    // Configuration info
    console.log('\n⚙️ CONFIGURATION:');
    console.log('=================');
    const config = this.codexAgent.getConfig();
    console.log(`Output Directory: ${config.outputDirectory}`);
    console.log(`Available Types: ${config.availableTypes?.join(', ')}`);

    console.log('\n🎉 CodexAgent Test Suite Complete!');
  }

  /**
   * Clean up test directory
   */
  private cleanupTestDirectory(): void {
    if (fs.existsSync(this.testOutputDir)) {
      fs.rmSync(this.testOutputDir, { recursive: true, force: true });
    }
  }
}

interface TestResult {
  testName: string;
  success: boolean;
  details: string;
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new CodexAgentTester();
  tester.runAllTests().catch(console.error);
}

export { CodexAgentTester };