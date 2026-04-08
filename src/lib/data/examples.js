/**
 * 100 simulated training examples with pre-computed quality signals.
 * Each example is an instruction-response pair scored on multiple dimensions.
 */

const INSTRUCTIONS = [
	'Explain quantum entanglement in simple terms.',
	'Write a Python function to sort a list.',
	'What are the benefits of exercise?',
	'Describe the water cycle.',
	'How does a neural network learn?',
	'What is the difference between TCP and UDP?',
	'Explain recursion with an example.',
	'What causes seasons on Earth?',
	'How does HTTPS encryption work?',
	'Describe the process of photosynthesis.',
	'What is gradient descent?',
	'Explain the CAP theorem.',
	'How do vaccines work?',
	'What is the halting problem?',
	'Describe how a compiler works.',
	'What is the difference between supervised and unsupervised learning?',
	'Explain the concept of entropy in information theory.',
	'How does garbage collection work in Java?',
	'What is a Turing machine?',
	'Describe the OSI model layers.',
];

function seededRandom(seed) {
	let s = seed;
	return () => {
		s = (s * 1664525 + 1013904223) & 0xffffffff;
		return (s >>> 0) / 0xffffffff;
	};
}

export function generateExamples(count = 100) {
	const rng = seededRandom(42);
	const examples = [];

	for (let i = 0; i < count; i++) {
		const instruction = INSTRUCTIONS[i % INSTRUCTIONS.length];
		const quality = rng();
		const isToxic = rng() < 0.08;
		const isContaminated = rng() < 0.05;
		const lengthRatio = 0.3 + rng() * 2.5;

		examples.push({
			id: i + 1,
			instruction,
			response: `[Simulated response #${i + 1} — quality: ${quality > 0.7 ? 'high' : quality > 0.4 ? 'medium' : 'low'}]`,
			signals: {
				perplexity: Math.round(5 + rng() * 95),
				instructionFollowing: Math.round((0.3 + rng() * 0.7) * 100) / 100,
				toxicity: isToxic ? Math.round((0.5 + rng() * 0.5) * 100) / 100 : Math.round(rng() * 0.15 * 100) / 100,
				lengthRatio: Math.round(lengthRatio * 100) / 100,
				formatting: Math.round((0.4 + rng() * 0.6) * 100) / 100,
				selfConsistency: Math.round((0.5 + rng() * 0.5) * 100) / 100,
				coherence: Math.round((0.3 + rng() * 0.7) * 100) / 100,
				specificity: Math.round((0.2 + rng() * 0.8) * 100) / 100,
			},
			isToxic,
			isContaminated,
			overallQuality: Math.round(quality * 100) / 100,
			category: ['general', 'coding', 'science', 'reasoning'][Math.floor(rng() * 4)],
			source: ['web', 'curated', 'synthetic', 'user-generated'][Math.floor(rng() * 4)],
		});
	}
	return examples;
}

/** Simulated benchmark questions for contamination detection */
export const BENCHMARKS = [
	'Explain quantum entanglement in simple terms.',
	'Write a function to compute the nth Fibonacci number.',
	'What is the trolley problem?',
	'Describe the water cycle.',
	'How does a neural network learn?',
	'What is the P vs NP problem?',
	'Explain the greenhouse effect.',
	'What is dynamic programming?',
];

/** Compute n-gram overlap between two strings */
export function ngramOverlap(a, b, n = 3) {
	const getNgrams = (s) => {
		const ngrams = new Set();
		const words = s.toLowerCase().split(/\s+/);
		for (let i = 0; i <= words.length - n; i++) {
			ngrams.add(words.slice(i, i + n).join(' '));
		}
		return ngrams;
	};
	const ngramsA = getNgrams(a);
	const ngramsB = getNgrams(b);
	if (ngramsA.size === 0 || ngramsB.size === 0) return 0;
	let overlap = 0;
	for (const ng of ngramsA) {
		if (ngramsB.has(ng)) overlap++;
	}
	return overlap / Math.min(ngramsA.size, ngramsB.size);
}

/** Data mixing sources */
export const SOURCES = ['conversation', 'instruction', 'safety', 'code', 'reasoning'];
