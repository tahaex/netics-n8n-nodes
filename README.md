# 🧩 Netics Agency Custom n8n Nodes
> **Specialized Workflow Utilities for High-Performance Automation.**
> *Maintained by [Netics Agency](https://netics.agency)*

![Netics Banner](assets/netics_banner.png)

## Overview
This repository contains the **custom n8n nodes** we developed internally at Netics to solve specific edge cases in **AI Agent orchestration** and **Sovereign Infrastructure management**.

We are open-sourcing them to give back to the n8n community. 🤝

## 📦 precise-date-formatter (v1.2.0)
A node that handles strict ISO-8601 parsing for LLM function calling.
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
