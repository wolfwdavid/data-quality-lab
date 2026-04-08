<script>
	import { onMount } from 'svelte';
	import * as d3 from 'd3';
	import { generateExamples } from '$lib/data/examples.js';

	let examples = $state(generateExamples(100));
	let sortField = $state('overallQuality');
	let sortDir = $state('desc');
	let filterToxic = $state(false);
	let filterContaminated = $state(false);
	let qualityThreshold = $state(0);
	let histContainer = $state(null);

	let filtered = $derived(() => {
		let data = [...examples];
		if (filterToxic) data = data.filter((e) => !e.isToxic);
		if (filterContaminated) data = data.filter((e) => !e.isContaminated);
		if (qualityThreshold > 0) data = data.filter((e) => e.overallQuality >= qualityThreshold);
		data.sort((a, b) => {
			const va = sortField === 'overallQuality' ? a.overallQuality : a.signals[sortField] ?? 0;
			const vb = sortField === 'overallQuality' ? b.overallQuality : b.signals[sortField] ?? 0;
			return sortDir === 'desc' ? vb - va : va - vb;
		});
		return data;
	});

	function toggleSort(field) {
		if (sortField === field) {
			sortDir = sortDir === 'desc' ? 'asc' : 'desc';
		} else {
			sortField = field;
			sortDir = 'desc';
		}
	}

	$effect(() => {
		if (histContainer) drawHistogram(filtered());
	});

	function drawHistogram(data) {
		d3.select(histContainer).selectAll('*').remove();
		const width = histContainer.clientWidth;
		const height = 180;
		const margin = { top: 10, right: 20, bottom: 30, left: 40 };

		const svg = d3.select(histContainer).append('svg').attr('width', width).attr('height', height);
		const values = data.map((d) => d.overallQuality);
		const x = d3.scaleLinear().domain([0, 1]).range([margin.left, width - margin.right]);
		const bins = d3.bin().domain([0, 1]).thresholds(20)(values);
		const y = d3.scaleLinear().domain([0, d3.max(bins, (b) => b.length)]).range([height - margin.bottom, margin.top]);

		svg.selectAll('rect').data(bins).enter().append('rect')
			.attr('x', (d) => x(d.x0) + 1)
			.attr('y', (d) => y(d.length))
			.attr('width', (d) => Math.max(0, x(d.x1) - x(d.x0) - 2))
			.attr('height', (d) => y(0) - y(d.length))
			.attr('fill', '#00d2ff').attr('opacity', 0.7).attr('rx', 2);

		svg.append('g').attr('transform', `translate(0,${height - margin.bottom})`)
			.call(d3.axisBottom(x).ticks(5)).attr('color', '#8892a4');
		svg.append('g').attr('transform', `translate(${margin.left},0)`)
			.call(d3.axisLeft(y).ticks(4)).attr('color', '#8892a4');
	}
</script>

<div class="scorer">
	<div class="controls">
		<label>
			<input type="checkbox" bind:checked={filterToxic} /> Hide Toxic
		</label>
		<label>
			<input type="checkbox" bind:checked={filterContaminated} /> Hide Contaminated
		</label>
		<label>
			Quality >= <input type="range" min="0" max="0.9" step="0.1" bind:value={qualityThreshold} />
			<span class="val">{qualityThreshold.toFixed(1)}</span>
		</label>
		<span class="count">{filtered().length} / {examples.length} examples</span>
	</div>

	<div class="hist-section">
		<h4>Quality Distribution</h4>
		<div bind:this={histContainer} class="histogram"></div>
	</div>

	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th>ID</th>
					<th class="sortable" onclick={() => toggleSort('overallQuality')}>Quality {sortField === 'overallQuality' ? (sortDir === 'desc' ? '↓' : '↑') : ''}</th>
					<th class="sortable" onclick={() => toggleSort('perplexity')}>Perplexity</th>
					<th class="sortable" onclick={() => toggleSort('instructionFollowing')}>Instr-Follow</th>
					<th class="sortable" onclick={() => toggleSort('toxicity')}>Toxicity</th>
					<th class="sortable" onclick={() => toggleSort('coherence')}>Coherence</th>
					<th>Category</th>
					<th>Source</th>
					<th>Flags</th>
				</tr>
			</thead>
			<tbody>
				{#each filtered().slice(0, 30) as ex}
					<tr>
						<td>{ex.id}</td>
						<td>
							<span class="quality-bar" style="width: {ex.overallQuality * 60}px; background: {ex.overallQuality > 0.7 ? '#4ade80' : ex.overallQuality > 0.4 ? '#ffd700' : '#e94560'}"></span>
							{ex.overallQuality.toFixed(2)}
						</td>
						<td>{ex.signals.perplexity}</td>
						<td>{ex.signals.instructionFollowing.toFixed(2)}</td>
						<td style="color: {ex.signals.toxicity > 0.3 ? '#e94560' : '#8892a4'}">{ex.signals.toxicity.toFixed(2)}</td>
						<td>{ex.signals.coherence.toFixed(2)}</td>
						<td><span class="badge">{ex.category}</span></td>
						<td><span class="badge source">{ex.source}</span></td>
						<td>
							{#if ex.isToxic}<span class="flag toxic">TOXIC</span>{/if}
							{#if ex.isContaminated}<span class="flag contam">CONTAM</span>{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

<style>
	.scorer { display: flex; flex-direction: column; gap: 16px; }
	.controls { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; font-size: 13px; color: #8892a4; }
	.controls label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
	.controls input[type='checkbox'] { accent-color: #00d2ff; }
	.controls input[type='range'] { accent-color: #00d2ff; width: 100px; }
	.val { color: #00d2ff; font-family: 'Fira Code', monospace; font-weight: 700; }
	.count { color: #4ade80; font-weight: 600; }
	.hist-section h4 { color: #e0e0e0; margin: 0 0 8px; font-size: 14px; }
	.histogram { background: #0d1b2a; border: 1px solid #2a2a4a; border-radius: 8px; padding: 8px; min-height: 180px; }
	.table-wrap { overflow-x: auto; }
	table { width: 100%; border-collapse: collapse; font-size: 12px; }
	th { background: #0f3460; color: #e0e0e0; padding: 8px 10px; text-align: left; font-weight: 600; border-bottom: 2px solid #2a2a4a; }
	th.sortable { cursor: pointer; }
	th.sortable:hover { color: #00d2ff; }
	td { padding: 6px 10px; border-bottom: 1px solid #2a2a4a; color: #e0e0e0; }
	tr:hover td { background: #16213e; }
	.quality-bar { display: inline-block; height: 8px; border-radius: 4px; margin-right: 6px; vertical-align: middle; }
	.badge { background: #16213e; border: 1px solid #2a2a4a; padding: 2px 8px; border-radius: 10px; font-size: 10px; color: #8892a4; }
	.badge.source { border-color: #0f3460; }
	.flag { padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 700; margin-right: 4px; }
	.flag.toxic { background: #e94560; color: #fff; }
	.flag.contam { background: #ffd700; color: #000; }
</style>
