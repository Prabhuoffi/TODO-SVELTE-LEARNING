<script>
	// [$props] Get data from the parent. Here: a function to call when a todo is added.
	/** @type {{ onAdd: (text: string) => void }} */
	let { onAdd } = $props();

	// [$state] Reactive variable: when it changes, the screen updates
	let text = $state('');

	/** @param {SubmitEvent} event */
	function handleSubmit(event) {
		event.preventDefault(); // stop the browser from reloading the page
		const trimmed = text.trim();
		if (!trimmed) return;
		onAdd(trimmed);
		text = ''; // clear the input; the screen updates automatically
	}
</script>

<!-- [Basic markup] Events are normal attributes: onsubmit, onclick, oninput... -->
<form class="todo-form" onsubmit={handleSubmit}>
	<!-- [bind:] bind:value keeps `text` and the input in sync both ways -->
	<input type="text" placeholder="What needs to be done?" bind:value={text} aria-label="New todo" />
	<button type="submit" disabled={!text.trim()}>Add</button>
</form>

<!-- [Scoped styles] These styles only affect THIS component -->
<style>
	.todo-form {
		display: flex;
		gap: 8px;
	}

	input {
		flex: 1;
		min-width: 0;
		padding: 12px 14px;
		font: inherit;
		color: var(--text-h);
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: 8px;
	}

	input:focus {
		outline: 2px solid var(--accent);
		outline-offset: -1px;
	}

	button {
		padding: 0 20px;
		font: inherit;
		color: #fff;
		background: var(--accent);
		border: none;
		border-radius: 8px;
		cursor: pointer;
	}

	button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
</style>
