<script>
	import { onMount } from 'svelte';
	import * as d3 from 'd3';
	import { SOURCES } from '$lib/data/examples.js';

	let ratios = $state({ conversation: 30, instruction: 25, safety: 20, code: 15, reasoning: 10 });
	let chartContainer = $state(null);

	// Simulated downstream metrics based on mix ratios
	let metrics = $derived(() => {
		const r = ratios;
		const total = Object.values(r).reduce((a, b) => a + b, 0) || 1;
		const norm = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v / total]));

		return {
			helpfulness: Math.min(0.95, 0.4 + norm.conversation * 0.3 + norm.instruction * 0.35 + norm.reasoning * 0.15),
			harmlessness: Math.min(0.98, 0.5 + norm.safety * 0.45 + norm.instruction * 0.1),
			honesty: Math.min(0.93, 0.45 + norm.reasoning * 0.3 + norm.instruction * 0.2 + norm.safety * 0.1),
			codeQuality: Math.min(0.92, 0.3 + norm.code * 0.55 + norm.reasoning * 0.15),
			creativity: Math.min(0.90, 0.35 + norm.conversation * 0.25 + norm.reasoning * 0.2),
		};
	});

	$effect(() => {
		if (chartContainer) drawRadar(metrics());
	});

	function drawRadar(m) {
		d3.select(chartContainer).selectAll('*').remove();
		const size = Math.min(chartContainer.clientWidth, 300);
		const cx = size / 2, cy = size / 2, radius = size / 2 - 40;

		const svg = d3.select(chartContainer).append('svg').attr('width', size).attr('height', size);
		const keys = Object.keys(m);
		const n = keys.length;
		const angleSlice = (Math.PI * 2) / n;

		// Grid circles
		for (let level = 1; level <= 4; level++) {
			const r = (radius / 4) * level;
			svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', r)
				.attr('fill', 'none').attr('stroke', '#2a2a4a').attr('stroke-width', 1);
		}

		// Axes
		keys.forEach((key, i) => {
			const angle = angleSlice * i - Math.PI / 2;
			const x = cx + radius * Math.cos(angle);
			const y = cy + radius * Math.sin(angle);
			svg.append('line').attr('x1', cx).attr('y1', cy).attr('x2', x).attr('y2', y)
				.attr('stroke', '#2a2a4a').attr('stroke-width', 1);
			const labelX = cx + (radius + 20) * Math.cos(angle);
			const labelY = cy + (radius + 20) * Math.sin(angle);
			svg.append('text').attr('x', labelX).attr('y', labelY)
				.attr('text-anchor', 'middle').attr('dy', '0.35em')
				.attr('fill', '#8892a4').attr('font-size', '11px')
				.text(key.replace(/([A-Z])/g, ' $1').trim());
		});

		// Data polygon
		const points = keys.map((key, i) => {
			const angle = angleSlice * i - Math.PI / 2;
			const r = radius * m[key];
			return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
		});
		const pathData = points.map((p) => p.join(',')).join(' ');
		svg.append('polygon').attr('points', pathData)
			.attr('fill', '#00d2ff').attr('fill-opacity', 0.2)
			.attr('stroke', '#00d2ff').attr('stroke-width', 2);

		// Data points
		points.forEach(([x, y]) => {
			svg.append('circle').attr('cx', x).attr('cy', y).attr('r', 4)
				.attr('fill', '#00d2ff');
		});
	}
</script>

<div class="mixer">
	<div class="sliders">
		<h4>Data Source Mix Ratios</h4>
		{#each SOURCES as source}
			<div class="slider-row">
				<span class="source-label">{source}</span>
				<input type="range" min="0" max="50" bind:value={ratios[source]} />
				<span class="val">{ratios[source]}%</span>
			</div>
		{/each}
	</div>

	<div class="radar-section">
		<h4>HHH Alignment Impact</h4>
		<div bind:this={chartContainer} class="radar-chart"></div>
		<div class="metric-cards">
			{#each Object.entries(metrics()) as [key, val]}
				<div class="metric-card">
					<span class="metric-label">{key.replace(/([A-Z])/g, ' $1')}</span>
					<span class="metric-value" style="color: {val > 0.8 ? '#4ade80' : val > 0.6 ? '#ffd700' : '#e94560'}">
						{(val * 100).toFixed(1)}%
					</span>
				</div>
			{/each}
		</div>
	</div>
</div>

<style>
	.mixer { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
	.sliders h4, .radar-section h4 { color: #e0e0e0; margin: 0 0 12px; font-size: 14px; }
	.slider-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
	.source-label { min-width: 100px; font-size: 13px; color: #8892a4; text-transform: capitalize; }
	input[type='range'] { flex: 1; accent-color: #00d2ff; }
	.val { min-width: 35px; text-align: right; color: #00d2ff; font-family: 'Fira Code', monospace; font-size: 13px; font-weight: 700; }
	.radar-chart { background: #0d1b2a; border: 1px solid #2a2a4a; border-radius: 8px; padding: 10px; min-height: 300px; display: flex; justify-content: center; }
	.metric-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 8px; margin-top: 12px; }
	.metric-card { background: #16213e; border: 1px solid #2a2a4a; border-radius: 6px; padding: 8px; text-align: center; }
	.metric-label { display: block; font-size: 10px; color: #8892a4; text-transform: capitalize; }
	.metric-value { font-size: 16px; font-weight: 700; font-family: 'Fira Code', monospace; }

	@media (max-width: 768px) { .mixer { grid-template-columns: 1fr; } }
</style>
