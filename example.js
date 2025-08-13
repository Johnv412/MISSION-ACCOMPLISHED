/**
 * Example usage of CodexAgent Builder
 * Demonstrates how to use the standalone module
 */

import { CodexAgent } from './dist/index.js';

async function demonstrateCodexAgent() {
  console.log('🚀 CodexAgent Builder - Example Usage');
  console.log('====================================\n');

  // Create a CodexAgent instance
  const builder = new CodexAgent({
    outputDirectory: './example-agents'
  });

  // Example 1: Build an Email Agent
  console.log('📧 Example 1: Building an Email Agent...');
  const emailAgent = await builder.buildAgent(
    "Create an EmailAgent that sends emails using SMTP with authentication and error handling"
  );
  
  if (emailAgent.success) {
    console.log(`✅ Generated: ${emailAgent.className}`);
    console.log(`📁 File: ${emailAgent.filename}`);
    console.log(`🎯 Type: ${emailAgent.agentType}`);
    console.log(`📊 Confidence: ${Math.round(emailAgent.analysis.confidence * 100)}%`);
    console.log(`🏷️  Keywords: ${emailAgent.analysis.keywords.join(', ')}`);
    console.log(`⚡ Features: ${emailAgent.analysis.suggestedFeatures.join(', ')}\n`);
  }

  // Example 2: Build an Automation Agent
  console.log('⚙️ Example 2: Building an Automation Agent...');
  const deployAgent = await builder.buildAgent(
    "Create a DeploymentAgent that automates CI/CD pipeline with git, build, test, and deploy stages"
  );
  
  if (deployAgent.success) {
    console.log(`✅ Generated: ${deployAgent.className}`);
    console.log(`📁 File: ${deployAgent.filename}`);
    console.log(`🎯 Type: ${deployAgent.agentType}`);
    console.log(`📊 Confidence: ${Math.round(deployAgent.analysis.confidence * 100)}%\n`);
  }

  // Example 3: Build a Data Processing Agent
  console.log('📊 Example 3: Building a Data Processing Agent...');
  const dataAgent = await builder.buildAgent(
    "Create a DataTransformer that processes JSON data, validates schemas, and converts to different formats"
  );
  
  if (dataAgent.success) {
    console.log(`✅ Generated: ${dataAgent.className}`);
    console.log(`📁 File: ${dataAgent.filename}`);
    console.log(`🎯 Type: ${dataAgent.agentType}`);
    console.log(`📊 Confidence: ${Math.round(dataAgent.analysis.confidence * 100)}%\n`);
  }

  // Show configuration
  console.log('⚙️ Current Configuration:');
  const config = builder.getConfig();
  console.log(`📂 Output Directory: ${config.outputDirectory}`);
  console.log(`🤖 Available Types: ${config.availableTypes?.join(', ')}\n`);

  console.log('🎉 Example complete! Check the ./example-agents directory for generated files.');
}

// Run the demonstration
demonstrateCodexAgent().catch(console.error);