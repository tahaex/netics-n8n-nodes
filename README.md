# 🧩 Netics n8n Community Nodes
## Custom TypeScript Nodes for Production AI Workflows

<p align="center">
  <strong>Battle-Tested Logic for Edge Cases in AI Automation</strong><br>
  <em>Fix broken JSON, parse fuzzy dates, and survive LLM chaos</em>
</p>

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Installation](#installation)
3. [Node: JSON Repair Kit](#node-json-repair-kit)
4. [Node: Precise Date Formatter](#node-precise-date-formatter)
5. [Development Guide](#development-guide)
6. [Use Cases](#use-cases)

---

## Overview

This repository contains **custom n8n nodes** designed to handle the edge cases that standard nodes can't solve—especially when working with **Local LLMs** (Llama 3, Mistral, Deepseek) that occasionally produce malformed outputs.

### Why These Nodes Exist

| Problem | Standard Solution | Netics Solution |
|---------|-------------------|-----------------|
| LLM outputs `{data: "value"` (missing brace) | Workflow crashes | **JSON Repair Kit** salvages it |
| LLM returns "next friday at 3pm" | Date node fails | **Precise Date Formatter** parses it |
| API expects ISO-8601, gets garbage | Integration breaks | Strict validation with fallbacks |

---

## Installation

### Option 1: npm (Recommended)

```bash
# In your n8n custom extensions directory
npm install netics-n8n-nodes
```

### Option 2: Manual Installation

1. Clone this repository
2. Copy the `snippets/*.ts` files to your n8n custom nodes folder
3. Restart n8n

### Option 3: Copy-Paste into Code Node

For quick testing, copy the logic directly into a standard **Code Node**.

---

## Node: JSON Repair Kit

### Purpose
Repairs malformed JSON output from Local LLMs that often produce incomplete or broken JSON.

### The Problem

```
LLM Output:
{"user": "John", "action": "book_meeting", "date": "tomorrow"

Note: Missing closing brace!
```

Standard `JSON.parse()` → **Crashes** ❌

### The Solution

```
┌─────────────────────────────────────────────────────────────────┐
│                    JSON REPAIR PIPELINE                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│   Input String ──► [Try Parse] ──► Success? ──► Return JSON     │
│                         │                                        │
│                         ▼ (Failed)                               │
│                   [AST Repair]                                   │
│                    - Add missing braces                          │
│                    - Fix trailing commas                         │
│                    - Escape unquoted strings                     │
│                         │                                        │
│                         ▼                                        │
│                  [Return Repaired]                               │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

### Code Breakdown

```typescript
export class JsonRepairKit implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'Netics JSON Repair',
        name: 'jsonRepairKit',
        icon: 'fa:tools',
        group: ['transform'],
        version: 1,
        description: 'Repairs malformed JSON from Local LLMs',
        
        properties: [
            {
                displayName: 'Malformed JSON',
                name: 'jsonInput',
                type: 'string',
                default: '',
                description: 'The broken JSON string',
            },
        ],
    };

    async execute(): Promise<INodeExecutionData[][]> {
        const rawJson = this.getNodeParameter('jsonInput', i);
        
        let repaired;
        let status = 'success';

        try {
            // Try standard parse first
            repaired = JSON.parse(rawJson);
        } catch (error) {
            try {
                // Netics Logic: AST-based repair
                repaired = jsonrepair(rawJson);
                status = 'repaired';
            } catch (e) {
                repaired = {};
                status = 'failed';
            }
        }

        return [{
            json: { status, data: repaired }
        }];
    }
}
```

### Output Schema

```json
{
  "status": "repaired",  // 'success' | 'repaired' | 'failed'
  "data": {
    "user": "John",
    "action": "book_meeting",
    "date": "tomorrow"
  }
}
```

---

## Node: Precise Date Formatter

### Purpose
Converts "fuzzy" date strings from LLM function calling into strict ISO-8601 format.

### The Problem

```
LLM Output:     "Schedule meeting for next friday at 3pm"
API Expects:    "2026-02-07T15:00:00.000Z"
```

Standard n8n Date Node struggles with natural language dates.

### The Solution

```typescript
export class PreciseDateFormatter implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'Netics Date Formatter',
        name: 'preciseDateFormatter',
        
        properties: [
            {
                displayName: 'Input Date',
                name: 'inputDate',
                type: 'string',
                placeholder: 'e.g. "Tomorrow at 5pm" or "2024-05-12"',
            },
            {
                displayName: 'Target Format',
                name: 'format',
                type: 'options',
                options: [
                    { name: 'ISO 8601 (Strict)', value: 'iso' },
                    { name: 'Human Readable', value: 'human' },
                    { name: 'Unix Timestamp', value: 'unix' },
                ],
                default: 'iso',
            },
        ],
    };

    async execute(): Promise<INodeExecutionData[][]> {
        const dateStr = this.getNodeParameter('inputDate', i);
        const format = this.getNodeParameter('format', i);
        
        // Try ISO parse first, then natural language
        let dt = DateTime.fromISO(dateStr);
        if (!dt.isValid) {
            dt = parseNaturalLanguage(dateStr); // chrono-node
        }

        let result;
        if (format === 'iso') result = dt.toISO();
        if (format === 'human') result = dt.toLocaleString(DateTime.DATETIME_FULL);
        if (format === 'unix') result = dt.toMillis();

        return [{
            json: {
                original: dateStr,
                formatted: result,
                valid: dt.isValid
            }
        }];
    }
}
```

### Output Examples

| Input | Format | Output |
|-------|--------|--------|
| `"2026-02-07"` | iso | `"2026-02-07T00:00:00.000Z"` |
| `"next friday 3pm"` | iso | `"2026-02-07T15:00:00.000Z"` |
| `"tomorrow"` | human | `"Wednesday, February 5, 2026 at 12:00 AM"` |
| `"next week"` | unix | `1738886400000` |

---

## Development Guide

### Prerequisites

```bash
node >= 18.0.0
npm >= 9.0.0
```

### Build

```bash
git clone https://github.com/tahaex/netics-n8n-nodes.git
cd netics-n8n-nodes

npm install
npm run build
```

### Testing

```bash
npm run test
```

### Publishing to npm

```bash
npm login
npm publish --access public
```

---

## Use Cases

### 1. AI Function Calling Pipeline

```
User Request ──► LLM ──► [JSON Repair] ──► [Date Formatter] ──► API Call
                           │                    │
                     Fix broken output    Parse "next friday"
```

### 2. Document Processing Automation

```
PDF Extract ──► LLM Summarize ──► [JSON Repair] ──► Database Insert
```

### 3. Voice-to-Action Workflows

```
Whisper STT ──► LLM Intent ──► [Date Formatter] ──► Calendar API
                              Parse "tomorrow 9am"
```

---

## 📜 License

MIT License - Free for personal and commercial use.

---

<p align="center">
  <strong>Built by Netics Agency</strong><br>
  <a href="https://netics.agency">netics.agency</a>
</p>
