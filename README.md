# 🧩 Custom n8n Code Snippets
> **TypeScript Functions for the n8n 'Code Node'**

## Overview
This repository contains **tested TypeScript logic** that you can directly copy-paste into the n8n [Code Node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.code/).

We use these snippets at Netics to handle edge cases like fuzzy dates and broken JSON.

## 📦 precise-date-formatter.ts
*   **Use Case:** LLM Function Calling often returns dates like "next friday".
*   **Usage:** Copy the content of `snippets/precise-date-formatter.ts` into your Code Node.
*   **Why?** Standard n8n Date & Time node sometimes struggles with "fuzzy" dates returned by smaller LLMs (7B parameters).
*   **Fix:** This node uses strict schema validation to ensure downstream APIs never crash.

## 📦 json-repair-kit (v1.0.1)
*   **Why?** Local LLMs (Llama 3, Mistral) occasionally output malformed JSON (missing trailing braces).
*   **Fix:** Uses a robust AST-based repair logic to salvage usable data from broken JSON streams.

## 🛠️ Installation
(Instructions for n8n community edition)

1.  Go to **Settings > Community Nodes**.
2.  Install from npm: `netics-n8n-nodes`.
3.  Restart your instance.

## 🏗️ Development
```bash
npm install
npm run build
```

## 📜 License
MIT License.
