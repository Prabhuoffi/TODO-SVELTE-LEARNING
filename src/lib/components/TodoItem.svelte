<script>
	import { tooltip } from '#lib/actions.js';

	/**
	 * @typedef {Object} Props
	 * @property {import('#lib/state/todos.svelte.js').Todo} todo
	 * @property {(id: string) => void} onToggle
	 * @property {(id: string) => void} onDelete
	 * @property {(id: string, text: string) => void} onEdit
	 */

	// [$props] The parent passes the todo and the functions to change it
	/** @type {Props} */
	let { todo, onToggle, onDelete, onEdit } = $props();

	// [$state] Local state that only this row uses
	let editing = $state(false);
	let draft = $state('');

	function startEditing() {
		draft = todo.text;
		editing = true;
	}

	function saveEdit() {
		const trimmed = draft.trim();
		if (trimmed) onEdit(todo.id, trimmed);
		editing = false;
	}

	/** @param {KeyboardEvent} event */
	function handleKeydown(event) {
		if (event.key === 'Enter') saveEdit();
		if (event.key === 'Escape') editing = false;
	}

	// [{@attach}] A function that runs when the element appears (used on the edit box below)
	/** @param {HTMLInputElement} node */
	function focusAndSelect(node) {
		node.focus();
		node.select();
	}
</script>

<!-- [class] class can be an array/object: "done" is added only when todo.done is true -->
<div class={['todo-item', { done: todo.done }]}>
	<input
		type="checkbox"
		checked={todo.done}
		onchange={() => onToggle(todo.id)}
		aria-label="Mark as done"
	/>

	<!-- [{#if}] Show the edit box OR the text -->
	{#if editing}
		<input
			class="edit"
			type="text"
			bind:value={draft}
			onkeydown={handleKeydown}
			onblur={saveEdit}
			{@attach focusAndSelect}
		/>
	{:else}
		<!-- [<svelte:element>] The tag is chosen at runtime: <s> (strikethrough) when done, <span> otherwise -->
		<!-- [use:] The tooltip action adds a hover hint -->
		<svelte:element
			this={todo.done ? 's' : 'span'}
			class="text"
			role="button"
			tabindex="0"
			use:tooltip={'Double-click to edit'}
			ondblclick={startEditing}
			onkeydown={(/** @type {KeyboardEvent} */ e) => e.key === 'Enter' && startEditing()}
		>
			{todo.text}
		</svelte:element>
	{/if}

	<button class="delete" onclick={() => onDelete(todo.id)} aria-label="Delete">✕</button>
</div>

<!-- [Scoped styles] Only affect this component -->
<style>
	.todo-item {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 4px;
		border-bottom: 1px solid var(--border);
	}

	input[type='checkbox'] {
		width: 18px;
		height: 18px;
		accent-color: var(--accent);
		cursor: pointer;
	}

	.text {
		flex: 1;
		color: var(--text-h);
		cursor: text;
		word-break: break-word;
	}

	.done .text {
		color: var(--text);
	}

	.edit {
		flex: 1;
		min-width: 0;
		padding: 6px 8px;
		font: inherit;
		color: var(--text-h);
		background: var(--bg);
		border: 1px solid var(--accent);
		border-radius: 6px;
	}

	.delete {
		padding: 4px 8px;
		color: var(--text);
		background: none;
		border: none;
		border-radius: 4px;
		cursor: pointer;
		opacity: 0;
	}

	.todo-item:hover .delete,
	.delete:focus-visible {
		opacity: 1;
	}

	.delete:hover {
		color: #e5484d;
	}

	/* On touch screens there is no hover, so always show the button */
	@media (hover: none) {
		.delete {
			opacity: 1;
		}
	}
</style>
