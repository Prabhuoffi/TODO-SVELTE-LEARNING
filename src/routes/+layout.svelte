<script>
	// +layout.svelte wraps EVERY page. Good place for global CSS and shared setup.
	// [Global styles] app.css applies to every page
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { onMount } from 'svelte';
	import { todos } from '#lib/state/todos.svelte.js';

	// [$props] `children` is the current page (+page.svelte) that goes inside this layout.
	let { children } = $props();

	// onMount runs only in the browser, so it's safe to read localStorage here.
	onMount(() => todos.load());
</script>

<!-- [<svelte:head>] Add things to the page <head> -->
<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<main>
	<!-- [{@render}] Show the current page here -->
	{@render children()}
</main>

<style>
	main {
		width: 100%;
		max-width: 560px;
		margin: 0 auto;
		padding: 48px 16px;
		box-sizing: border-box;
	}
</style>
