<script>
	/**
	 * @typedef {Object} Props
	 * @property {string} filter
	 * @property {Record<string, number>} counts
	 */

	// [$bindable] `filter` is a two-way prop: the parent writes bind:filter,
	// and when we change it here, the parent's value changes too
	/** @type {Props} */
	let { filter = $bindable(), counts } = $props();

	const filters = ['all', 'active', 'completed'];
</script>

<div class="filters">
	<!-- [{#each}] Loop over the array; (name) is the key -->
	{#each filters as name (name)}
		<!-- [{@const}] A small helper value inside a block -->
		{@const count = counts[name]}

		<!-- [class:] Adds "selected" only when this is the current filter -->
		<button class:selected={filter === name} onclick={() => (filter = name)}>
			{name} ({count})
		</button>
	{/each}
</div>

<style>
	.filters {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 4px;
		padding-top: 16px;
		font-size: 14px;
	}

	button {
		padding: 4px 10px;
		font: inherit;
		color: var(--text);
		text-transform: capitalize;
		background: none;
		border: 1px solid transparent;
		border-radius: 6px;
		cursor: pointer;
	}

	button:hover {
		color: var(--text-h);
	}

	/* [Custom properties] --selected-color is passed in by the parent: */
	/* <TodoFilters --selected-color="..." />. If not passed, use --accent. */
	.selected {
		color: var(--selected-color, var(--accent));
		border-color: var(--selected-color, var(--accent-border));
	}
</style>
