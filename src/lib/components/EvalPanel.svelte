<script>
	import * as d3 from 'd3';

	let models = $state([
		{ name: 'Base-7B', elo: 1200, wins: 0, losses: 0, helpfulness: 72, safety: 65, creativity: 70, consistency: 68 },
		{ name: 'SFT-7B', elo: 1350, wins: 0, losses: 0, helpfulness: 81, safety: 74, creativity: 75, consistency: 77 },
		{ name: 'RLHF-7B', elo: 1520, wins: 0, losses: 0, helpfulness: 88, safety: 89, creativity: 78, consistency: 85 },
		{ name: 'DPO-7B', elo: 1480, wins: 0, losses: 0, helpfulness: 86, safety: 87, creativity: 80, consistency: 82 },
		{ name: 'RLHF-13B', elo: 1600, wins: 0, losses: 0, helpfulness: 91, safety: 91, creativity: 83, consistency: 88 },
	]);

	let matchLog = $state([]);
	let chartContainer = $state(null);

	function eloUpdate(ratingA, ratingB, winner) {
		const K = 32;
		const expectedA = 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
		const expectedB = 1 - expectedA;
		const scoreA = winner === 'A' ? 1 : 0;
		const scoreB = winner === 'B' ? 1 : 0;
		return {
			newA: Math.round(ratingA + K * (scoreA - expectedA)),
			newB: Math.round(ratingB + K * (scoreB - expectedB)),
		};
	}

	function simulateMatch() {
		const i = Math.floor(Math.random() * models.length);
		let j = Math.floor(Math.random() * models.length);
		while (j === i) j = Math.floor(Math.random() * models.length);

		const probAWins = 1 / (1 + Math.pow(10, (models[j].elo - models[i].elo) / 400));
		const winner = Math.random() < probAWins ? 'A' : 'B';
		const result = eloUpdate(models[i].elo, models[j].elo, winner);

		models[i].elo = result.newA;
		models[j].elo = result.newB;
		if (winner === 'A') { models[i].wins++; models[j].losses++; }
		else { models[j].wins++; models[i].losses++; }

		matchLog = [...matchLog, {
			modelA: models[i].name,
			modelB: models[j].name,
			winner: winner === 'A' ? models[i].name : models[j].name,
			eloA: result.newA,
			eloB: result.newB,
		}];
		models = [...models]; // trigger reactivity
	}

	function simulate50() {
		for (let i = 0; i < 50; i++) simulateMatch();
	}

	$effect(() => {
		if (chartContainer && models.length > 0) drawEloChart();
	});

	function drawEloChart() {
		d3.select(chartContainer).selectAll('*').remove();
		const width = chartContainer.clientWidth;
		const height = 200;
		const margin = { top: 10, right: 80, bottom: 30, left: 60 };

		const svg = d3.select(chartContainer).append('svg').attr('width', width).attr('height', height);
		const sorted = [...models].sort((a, b) => b.elo - a.elo);

		const x = d3.scaleLinear().domain([1100, d3.max(sorted, (d) => d.elo) + 50]).range([margin.left, width - margin.right]);
		const y = d3.scaleBand().domain(sorted.map((d) => d.name)).range([margin.top, height - margin.bottom]).padding(0.25);

		const colors = ['#4ade80', '#00d2ff', '#a78bfa', '#ffd700', '#e94560'];

		svg.selectAll('rect').data(sorted).enter().append('rect')
			.attr('x', margin.left).attr('y', (d) => y(d.name))
			.attr('width', (d) => x(d.elo) - margin.left)
			.attr('height', y.bandwidth())
			.attr('fill', (_, i) => colors[i % colors.length]).attr('rx', 4).attr('opacity', 0.8);

		svg.selectAll('.elo-label').data(sorted).enter().append('text')
			.attr('x', (d) => x(d.elo) + 6).attr('y', (d) => y(d.name) + y.bandwidth() / 2)
			.attr('dy', '0.35em').attr('fill', '#e0e0e0').attr('font-size', '12px')
			.attr('font-family', "'Fira Code', monospace").text((d) => d.elo);

		svg.selectAll('.name-label').data(sorted).enter().append('text')
			.attr('x', margin.left - 6).attr('y', (d) => y(d.name) + y.bandwidth() / 2)
			.attr('dy', '0.35em').attr('text-anchor', 'end').attr('fill', '#8892a4').attr('font-size', '12px')
			.text((d) => d.name);
	}
</script>

<div class="eval-panel">
	<div class="actions">
		<button onclick={simulateMatch} class="btn btn-primary">Simulate Match</button>
		<button onclick={simulate50} class="btn btn-secondary">Simulate 50</button>
		<span class="match-count">{matchLog.length} matches</span>
	</div>

	<h4>Elo Leaderboard</h4>
	<div bind:this={chartContainer} class="elo-chart"></div>

	<h4>Category Breakdown</h4>
	<div class="breakdown-table">
		<table>
			<thead>
				<tr>
					<th>Model</th>
					<th>Elo</th>
					<th>W/L</th>
					<th>Helpful</th>
					<th>Safety</th>
					<th>Creative</th>
					<th>Consistent</th>
				</tr>
			</thead>
			<tbody>
				{#each [...models].sort((a, b) => b.elo - a.elo) as model}
					<tr>
						<td class="model-name">{model.name}</td>
						<td class="elo">{model.elo}</td>
						<td>{model.wins}/{model.losses}</td>
						<td style="color: {model.helpfulness > 85 ? '#4ade80' : '#ffd700'}">{model.helpfulness}</td>
						<td style="color: {model.safety > 85 ? '#4ade80' : '#ffd700'}">{model.safety}</td>
						<td style="color: {model.creativity > 80 ? '#4ade80' : '#ffd700'}">{model.creativity}</td>
						<td style="color: {model.consistency > 80 ? '#4ade80' : '#ffd700'}">{model.consistency}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

<style>
	.eval-panel { display: flex; flex-direction: column; gap: 16px; }
	.actions { display: flex; gap: 10px; align-items: center; }
	.btn { padding: 8px 18px; border: none; border-radius: 6px; font-weight: 600; font-size: 13px; cursor: pointer; }
	.btn-primary { background: #00d2ff; color: #000; }
	.btn-secondary { background: #0f3460; color: #e0e0e0; border: 1px solid #2a2a4a; }
	.match-count { color: #8892a4; font-size: 13px; }
	h4 { color: #e0e0e0; margin: 0; font-size: 14px; }
	.elo-chart { background: #0d1b2a; border: 1px solid #2a2a4a; border-radius: 8px; padding: 8px; min-height: 200px; }
	.breakdown-table { overflow-x: auto; }
	table { width: 100%; border-collapse: collapse; font-size: 12px; }
	th { background: #0f3460; color: #e0e0e0; padding: 8px; text-align: left; font-weight: 600; border-bottom: 2px solid #2a2a4a; }
	td { padding: 6px 8px; border-bottom: 1px solid #2a2a4a; color: #e0e0e0; }
	tr:hover td { background: #16213e; }
	.model-name { font-weight: 600; color: #00d2ff; }
	.elo { font-family: 'Fira Code', monospace; font-weight: 700; }
</style>
