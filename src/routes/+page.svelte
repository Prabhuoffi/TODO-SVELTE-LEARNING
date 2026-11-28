<script>
	// src/routes/+page.svelte  →  the "/" page
	// Every Svelte feature is marked with a [feature] comment, so you can search for it.
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fade, fly, slide } from 'svelte/transition';
	import TodoForm from '#lib/components/TodoForm.svelte';
	import TodoItem from '#lib/components/TodoItem.svelte';
	import TodoFilters from '#lib/components/TodoFilters.svelte';
	import { todos } from '#lib/state/todos.svelte.js';
	import { bodyClass } from '#lib/actions.js';
	import { getTip, getToday } from '#lib/tips.js';

	// [$state] Reactive variables: change them and the screen updates
	let filter = $state('all'); // 'all' | 'active' | 'completed'
	let message = $state(''); // small popup message ("toast")
	let online = $state(true);
	let bigText = $state(false);
	let debugMode = $state(false);
	let tipPromise = $state(getTip());

	// [$derived] Calculated from other state; recalculates automatically
	let visibleTodos = $derived(
		filter === 'active'
			? todos.items.filter((t) => !t.done)
			: filter === 'completed'
				? todos.items.filter((t) => t.done)
				: todos.items
	);
	let counts = $derived({
		all: todos.items.length,
		active: todos.remaining,
		completed: todos.done
	});

	// [$effect] Side effect: when a message appears, hide it after 2 seconds.
	// The returned function is "cleanup": it runs before the next effect run.
	$effect(() => {
		if (!message) return;
		const timer = setTimeout(() => (message = ''), 2000);
		return () => clearTimeout(timer);
	});

	// [$inspect] Logs the todos in the browser console every time they change (dev only)
	$inspect(todos.items);

	onMount(() => {
		// Load the <todo-stats> web component only in the browser
		import('#lib/components/TodoStats.svelte');
	});

	/** @param {string} id */
	function deleteTodo(id) {
		todos.remove(id);
		message = 'Todo deleted';
	}

	function clearDone() {
		todos.clearCompleted();
		message = 'Completed todos cleared';
	}

	// Keyboard shortcuts: 1 = all, 2 = active, 3 = completed
	/** @param {KeyboardEvent} event */
	function handleShortcut(event) {
		const target = /** @type {HTMLElement} */ (event.target);
		if (target.matches('input, textarea')) return; // ignore while typing
		if (event.key === '1') filter = 'all';
		if (event.key === '2') filter = 'active';
		if (event.key === '3') filter = 'completed';
	}
</script>

<!-- [<svelte:head>] Change the browser tab title. It shows how many todos are left -->
<svelte:head>
	<title>{todos.remaining ? `(${todos.remaining}) Todos` : 'Todos'}</title>
</svelte:head>

<!-- [<svelte:window>] bind:online is true or false depending on the internet connection -->
<svelte:window bind:online />

<!-- [<svelte:document>] Listen for key presses on the whole page -->
<svelte:document onkeydown={handleShortcut} />

<!-- [<svelte:body>] Add the "big-text" class to <body> when the checkbox is on -->
<svelte:body use:bodyClass={bigText ? 'big-text' : ''} />

<!-- [{#snippet}] A reusable piece of markup, like a small function that returns HTML -->
{#snippet emptyState(/** @type {string} */ text)}
	<p class="empty">{text}</p>
{/snippet}

<!-- [Basic markup] Normal HTML plus {expressions} -->
<h1>Todos</h1>

<!-- [<svelte:boundary>] + [await] Wait for data directly in markup.
     "pending" shows while waiting, "failed" shows if there's an error. -->
<svelte:boundary>
	<p class="today">📅 {await getToday()}</p>

	{#snippet pending()}
		<p class="today">📅 …</p>
	{/snippet}

	{#snippet failed(error, reset)}
		<p class="today">Couldn't load the date. <button onclick={reset}>Retry</button></p>
	{/snippet}
</svelte:boundary>

<!-- [transition:] slide in and out when the connection changes -->
{#if !online}
	<p class="offline" transition:slide>You're offline. Changes are still saved on this device.</p>
{/if}

<TodoForm onAdd={(text) => todos.add(text)} />

{#if todos.items.length === 0}
	<!-- [{@render}] Show the snippet defined above -->
	{@render emptyState('Nothing to do yet. Add your first todo above.')}
{:else}
	<!-- [{let/const}] Declare a value right inside the markup.
	     Use $derived (or $state) so it updates when todos change. -->
	{const percent = $derived(Math.round((todos.done / todos.items.length) * 100))}

	<!-- [style:] Set one CSS property from a value -->
	<div class="progress" aria-label="{percent}% done">
		<div class="bar" style:width="{percent}%"></div>
	</div>

	<!-- [$host] <todo-stats> is a web component (see TodoStats.svelte).
	     It sends a "clear" event, which we catch with onclear -->
	<todo-stats class="stats" done={todos.done} total={todos.items.length} onclear={clearDone}
	></todo-stats>

	<!-- [{#key}] When `filter` changes, this block is rebuilt, so the fade plays again -->
	{#key filter}
		<p class="showing" in:fade>Showing: {filter}</p>
	{/key}

	<ul class="list">
		<!-- [{#each}] Loop over the todos. (todo.id) is the key -->
		{#each visibleTodos as todo (todo.id)}
			<!-- [animate:] flip smoothly moves items when the list order changes -->
			<!-- [in: and out:] fly in when added, fade out when removed -->
			<li animate:flip={{ duration: 250 }} in:fly={{ y: -12 }} out:fade={{ duration: 150 }}>
				<TodoItem
					{todo}
					onToggle={(id) => todos.toggle(id)}
					onDelete={deleteTodo}
					onEdit={(id, text) => todos.edit(id, text)}
				/>
			</li>
		{:else}
			<li>{@render emptyState(`No ${filter} todos.`)}</li>
		{/each}
	</ul>

	<!-- [bind:] + [$bindable] Two-way binding to a component prop -->
	<!-- [Custom properties] Pass a CSS variable into the component -->
	<TodoFilters bind:filter {counts} --selected-color="#22c55e" />
{/if}

<!-- [{#await}] Show a loading message, then the result of a promise -->
<div class="tip">
	{#await tipPromise}
		<p>💡 Loading a tip…</p>
	{:then tip}
		<!-- [{@html}] Show an HTML string. ONLY use it for text you trust, never for user input! -->
		<p>💡 {@html tip}</p>
	{:catch}
		<p>💡 Couldn't load a tip.</p>
	{/await}
	<button class="link" onclick={() => (tipPromise = getTip())}>Another tip</button>
</div>

<!-- [{let/const}] Local state declared in markup -->
{let showHelp = $state(false)}
<button class="link" onclick={() => (showHelp = !showHelp)}>
	{showHelp ? 'Hide' : 'Show'} keyboard shortcuts
</button>
{#if showHelp}
	<ul class="help" transition:slide>
		<li><kbd>1</kbd> All · <kbd>2</kbd> Active · <kbd>3</kbd> Completed</li>
		<li>Double-click a todo to edit · <kbd>Enter</kbd> save · <kbd>Esc</kbd> cancel</li>
	</ul>
{/if}

<!-- [bind:] bind:checked links a checkbox to a true/false variable -->
<div class="settings">
	<label><input type="checkbox" bind:checked={bigText} /> Big text</label>
	<label><input type="checkbox" bind:checked={debugMode} /> Debug mode</label>
</div>

{#if debugMode}
	<!-- [{@debug}] Logs these values in the console when they change.
	     If DevTools is open, the browser also pauses here like a breakpoint. -->
	{@debug filter, visibleTodos}

	<!-- [Nested <style>] A <style> inside an element is NOT scoped: it applies to the
	     whole page, and only while it's on the page. Here: outline every element. -->
	<div>
		<style>
			main * {
				outline: 1px dashed rgba(255, 0, 0, 0.4);
			}
		</style>
	</div>
{/if}

<!-- [transition:] The toast flies in and out -->
{#if message}
	<div class="toast" role="status" transition:fly={{ y: 20 }}>{message}</div>
{/if}

<!-- [Scoped styles] These only affect elements in this file -->
<style>
	h1 {
		margin-bottom: 4px;
		text-align: center;
	}

	.today {
		margin-bottom: 20px;
		font-size: 14px;
		text-align: center;
	}

	.offline {
		margin-bottom: 12px;
		padding: 8px 12px;
		font-size: 14px;
		color: #b45309;
		background: rgba(245, 158, 11, 0.12);
		border-radius: 8px;
	}

	.progress {
		height: 6px;
		margin-top: 20px;
		overflow: hidden;
		background: var(--border);
		border-radius: 3px;
	}

	.bar {
		height: 100%;
		background: var(--accent);
		transition: width 0.3s;
	}

	.stats {
		display: block;
		margin-top: 8px;
	}

	.showing {
		margin-top: 16px;
		font-size: 13px;
		text-transform: capitalize;
	}

	.list {
		list-style: none;
		margin: 4px 0 0;
		padding: 0;
	}

	.empty {
		padding: 32px 0;
		text-align: center;
	}

	.tip {
		margin-top: 32px;
		font-size: 14px;
		text-align: center;
	}

	.link {
		display: block;
		margin: 8px auto 0;
		padding: 0;
		font: inherit;
		font-size: 13px;
		color: var(--accent);
		background: none;
		border: none;
		cursor: pointer;
	}

	.help {
		margin: 8px 0 0;
		padding: 0;
		list-style: none;
		font-size: 13px;
		text-align: center;
	}

	.settings {
		display: flex;
		justify-content: center;
		gap: 20px;
		margin-top: 24px;
		font-size: 13px;
	}

	.toast {
		position: fixed;
		bottom: 24px;
		left: 50%;
		translate: -50% 0;
		padding: 10px 18px;
		color: #fff;
		background: #333;
		border-radius: 8px;
	}

	/* [Global styles] :global(...) escapes scoping. This styles <body> itself,
	   which the "Big text" checkbox changes through <svelte:body>. */
	:global(body.big-text) {
		font-size: 20px;
	}
</style>
