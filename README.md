# Data Quality Lab

Interactive dashboard for exploring data quality signals, data mixing strategies, and Elo-based model evaluation for post-training datasets. Built with SvelteKit and D3.js.

## Features

### Quality Scoring Engine
- 100 simulated training examples with 8 quality dimensions (perplexity, instruction-following, toxicity, coherence, specificity, formatting, length ratio, self-consistency)
- Sortable, filterable table with quality distribution histogram
- Toxicity and contamination flagging with visual indicators
- Adjustable quality threshold to simulate data curation decisions

### Data Mixing Optimizer
- Interactive sliders for 5 data sources: conversation, instruction, safety, code, reasoning
- Radar chart showing real-time HHH (Helpful, Harmless, Honest) alignment impact
- Per-metric cards showing how mixing ratios affect downstream model behavior
- Demonstrates the tradeoffs that post-training teams navigate daily

### Model Evaluation (Elo)
- Elo rating system for pairwise model comparisons
- 5 simulated model checkpoints (Base, SFT, RLHF, DPO, scaled RLHF)
- Animated leaderboard bar chart
- Per-category breakdown: helpfulness, safety, creativity, consistency
- Batch simulation (50 matches) for statistical convergence

## Tech Stack

- **SvelteKit** (Svelte 5 with runes)
- **D3.js** for histograms, radar charts, and leaderboard visualizations
- Deterministic pseudo-random data generation (seeded RNG for reproducibility)
- Zero API calls — all computations run locally in the browser

## Quick Start

```bash
npm install
npm run dev
```

## Architecture

```
src/
  lib/
    data/examples.js         — Simulated training examples + quality signals
    components/
      QualityScorer.svelte   — Filterable quality scoring table + histogram
      DataMixer.svelte       — Source mixing ratios + HHH radar chart
      EvalPanel.svelte       — Elo-based model evaluation leaderboard
  routes/
    +page.svelte             — Main app with tabbed interface
```

## Why This Matters

The hardest problem in post-training is not the algorithm — it is the data. Which training examples should be used? How do you balance safety data with helpfulness? How do you evaluate whether a new checkpoint is actually better? This project demonstrates understanding of:

- **Data quality signals** — the metrics that separate useful training data from noise
- **HHH alignment criteria** — Helpful, Harmless, Honest as the guiding principles
- **Elo-based evaluation** — the standard methodology for comparing language models
- **Data mixing tradeoffs** — how source ratios determine model behavior
