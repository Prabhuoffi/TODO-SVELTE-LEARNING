// Fake "API" functions. They wait a moment so you can see loading states
// for {#await ...} and `await` with <svelte:boundary>.

/** @param {number} ms */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// These contain HTML on purpose, to show {@html ...}. They're written by us, so they're safe.
const tips = [
	'<b>Double-click</b> a todo to edit it.',
	'Press <kbd>1</kbd>, <kbd>2</kbd> or <kbd>3</kbd> to switch filters.',
	'Your todos are saved in <b>localStorage</b>, right in your browser.'
];

/** @returns {Promise<string>} a random tip (contains HTML) */
export async function getTip() {
	await wait(800);
	return tips[Math.floor(Math.random() * tips.length)];
}

/** @returns {Promise<string>} today's date, e.g. "Saturday 28 November" */
export async function getToday() {
	await wait(500);
	return new Date().toLocaleDateString(undefined, {
		weekday: 'long',
		day: 'numeric',
		month: 'long'
	});
}
