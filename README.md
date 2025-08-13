# CodexAgent Builder

A standalone module that builds AI agents from natural language descriptions.

## Overview

The CodexAgent takes a natural language description (e.g., "Create an EmailAgent that sends emails") and generates a complete, working TypeScript agent class file.

## Features

- **Natural Language Input**: Describe what you want the agent to do
- **TypeScript Output**: Generates complete, typed agent classes
- **Multiple Agent Types**: Supports various agent patterns (API, automation, processing, etc.)
- **File System Integration**: Saves generated agents to disk
- **Self-Testing**: Built-in test suite to verify functionality

## Quick Start

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test

# Test with build
npm run test-build
```

## Usage

```javascript
import { CodexAgent } from './dist/index.js';

const builder = new CodexAgent();

// Generate an agent
const result = await builder.buildAgent(
  "Create an EmailAgent that sends emails using SMTP"
);

console.log('Generated:', result.filename);
console.log('Code preview:', result.code.substring(0, 200));
```

## Generated Agent Structure

All generated agents follow this pattern:

```typescript
export class [AgentName] extends BaseAgent {
  constructor() {
    super('[agent-name]', '[agent-type]');
  }

  async execute(input: any): Promise<any> {
    // Generated implementation
  }

  // Additional methods based on agent type
}
```

## Project Structure

```
codex-agent-builder/
├── src/
│   ├── CodexAgent.ts      # Main builder class
│   ├── BaseAgent.ts       # Base class for generated agents
│   ├── templates/         # Agent generation templates
│   │   ├── ApiAgent.ts
│   │   ├── AutomationAgent.ts
│   │   └── ProcessingAgent.ts
│   ├── utils/             # Utility functions
│   │   └── fileUtils.ts
│   ├── test.ts           # Test suite
│   └── index.ts          # Module exports
├── generated-agents/      # Output directory for generated agents
├── package.json
├── tsconfig.json
└── README.md
```

## Agent Types Supported

- **API Agents**: HTTP/REST API integrations
- **Automation Agents**: System automation and workflows
- **Processing Agents**: Data processing and transformation
- **Communication Agents**: Email, messaging, notifications
- **File Agents**: File operations and management
- **Database Agents**: Database operations and queries

## Testing

The module includes comprehensive tests:

```bash
npm test
```

Tests verify:
- Agent generation from descriptions
- File output correctness
- TypeScript compilation of generated code
- Multiple agent type generation