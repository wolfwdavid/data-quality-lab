<script>
	import QualityScorer from '$lib/components/QualityScorer.svelte';
	import DataMixer from '$lib/components/DataMixer.svelte';
	import EvalPanel from '$lib/components/EvalPanel.svelte';

	let activeTab = $state('quality');
</script>

<svelte:head>
	<title>Data Quality Lab — Post-Training Data Pipeline Dashboard</title>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Fira+Code:wght@400;500;700&display=swap" rel="stylesheet" />
</svelte:head>

<div class="app">
	<header>
		<h1>Data Quality Lab</h1>
		<p class="subtitle">Post-Training Data Pipeline Dashboard</p>
	</header>

	<nav class="tabs">
		<button class:active={activeTab === 'quality'} onclick={() => (activeTab = 'quality')}>
			Quality Scoring
		</button>
		<button class:active={activeTab === 'mixer'} onclick={() => (activeTab = 'mixer')}>
			Data Mixing
		</button>
		<button class:active={activeTab === 'eval'} onclick={() => (activeTab = 'eval')}>
			Model Evaluation
		</button>
	</nav>

	<main>
		{#if activeTab === 'quality'}
			<div class="tab-content">
				<p class="section-desc">
					Score and filter training examples across 8 quality dimensions. The hardest problem in post-training
					is data quality — 10K high-quality examples can outperform 100K unfiltered ones.
				</p>
				<QualityScorer />
			</div>
		{:else if activeTab === 'mixer'}
			<div class="tab-content">
				<p class="section-desc">
					Adjust data source mixing ratios and see how they affect downstream alignment metrics.
					The HHH (Helpful, Harmless, Honest) criteria guide the tradeoffs.
				</p>
				<DataMixer />
			</div>
		{:else if activeTab === 'eval'}
			<div class="tab-content">
				<p class="section-desc">
					Elo-based model evaluation with pairwise comparisons. Simulate matches between model
					checkpoints to build a leaderboard with per-category breakdowns.
				</p>
				<EvalPanel />
			</div>
		{/if}
	</main>

	<footer>
		<p>Built with SvelteKit + D3.js | All computations run locally in the browser | No API calls</p>
	</footer>
</div>

<style>
	:global(body) {
		margin: 0;
		background: #1a1a2e;
		color: #e0e0e0;
		font-family: 'Inter', 'Segoe UI', sans-serif;
	}
	.app { max-width: 1200px; margin: 0 auto; padding: 0 20px; }

	header {
		padding: 24px 0 16px;
		border-bottom: 2px solid #e94560;
		margin-bottom: 20px;
	}
	header h1 {
		margin: 0; font-size: 28px; font-weight: 700;
		background: linear-gradient(135deg, #4ade80, #00d2ff);
		-webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
	}
	.subtitle { margin: 4px 0 0; color: #8892a4; font-size: 14px; }

	nav.tabs { display: flex; gap: 0; border-bottom: 2px solid #2a2a4a; margin-bottom: 20px; }
	nav.tabs button {
		padding: 12px 24px; border: none; border-bottom: 3px solid transparent;
		background: transparent; color: #8892a4; font-size: 14px; font-weight: 500;
		cursor: pointer; transition: all 0.2s;
	}
	nav.tabs button:hover { color: #e0e0e0; }
	nav.tabs button.active { color: #00d2ff; border-bottom-color: #00d2ff; }

	main { min-height: 60vh; }
	.section-desc { color: #8892a4; font-size: 14px; line-height: 1.6; margin: 0 0 20px; }

	footer { margin-top: 40px; padding: 20px 0; border-top: 1px solid #2a2a4a; text-align: center; }
	footer p { color: #8892a4; font-size: 12px; }
</style>
