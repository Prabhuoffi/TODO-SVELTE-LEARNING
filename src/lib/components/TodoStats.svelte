<!-- [<svelte:options>] Settings for this component. Here: turn it into a web component
     called <todo-stats>, which works in any HTML page, even without Svelte. -->
<svelte:options
	customElement={{
		tag: 'todo-stats',
		props: {
			done: { type: 'Number' },
			total: { type: 'Number' }
		}
	}}
/>

<script>
	/** @type {{ done?: number, total?: number }} */
	let { done = 0, total = 0 } = $props();

	function clear() {
		// [$host] Gives you the <todo-stats> element itself.
		// We send a "clear" event from it; the page listens with onclear={...}
		$host().dispatchEvent(new CustomEvent('clear'));
	}
</script>

<div class="stats">
	<span>{done} / {total} done</span>
	{#if done > 0}
		<button onclick={clear}>Clear done</button>
	{/if}
</div>

<style>
	/* Web components use Shadow DOM, so these styles stay inside <todo-stats>. */
	/* CSS custom properties like --accent still come in from the page. */
	.stats {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 14px;
	}

	button {
		padding: 4px 10px;
		font: inherit;
		color: var(--accent);
		background: none;
		border: 1px solid var(--accent-border);
		border-radius: 6px;
		cursor: pointer;
	}
</style>
