# Virtuals Model Playground

A browser-based playground for testing and comparing Virtuals EconomyOS Compute models. No backend required — all API calls go directly from the browser to `compute.virtuals.io`.

## Features

| Tab | What it does |
|-----|-------------|
| **Models** | Browse all available models with provider tags, context length, and descriptions |
| **Playground** | Chat with any model, adjust temperature/max-tokens, see live latency, copy code snippets |
| **Batch Test** | Send one prompt to every model simultaneously and compare pass/fail + latency |
| **Compare** | Side-by-side output from two models on the same prompt |

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser, paste your Virtuals API key, and start exploring.

Your key is stored only in `localStorage` and sent exclusively to `https://compute.virtuals.io/v1`.

## Stack

- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS v4** (no config file needed)
- **Lucide React** for icons
- Custom dark design system (no component library dependency)

## Contributing to acp-cli-demos

This project lives at `utilities/virtuals-playground/` in the [Virtual-Protocol/acp-cli-demos](https://github.com/Virtual-Protocol/acp-cli-demos) repo.

```bash
git clone https://github.com/Virtual-Protocol/acp-cli-demos
cd acp-cli-demos/utilities/virtuals-playground
npm install && npm run dev
```

To open a PR:

1. Fork `Virtual-Protocol/acp-cli-demos`
2. Create a branch: `git checkout -b feat/virtuals-playground`
3. Add your changes inside `utilities/virtuals-playground/`
4. Open a pull request describing what the playground adds

## Synergy with existing utilities

The `utilities/model-routing/` adapters in acp-cli-demos expose the same Virtuals model IDs that this playground fetches from `/v1/models`. Users who discover a model here can immediately drop the ID into the model-routing adapter with zero changes — the API format is identical.
