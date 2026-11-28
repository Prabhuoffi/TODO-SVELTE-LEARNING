// [.svelte.js files] The ".svelte.js" ending lets us use runes ($state, $derived)
// outside a component. Any page or component can import `todos` and share the same data.

const STORAGE_KEY = 'svelte-todos';

/**
 * The shape of one todo. Other files can use it with:
 * import('#lib/state/todos.svelte.js').Todo
 * @typedef {{ id: string, text: string, done: boolean }} Todo
 */

class TodoList {
	// [$state] Reactive list: changing it updates every page that shows it
	items = $state(/** @type {Todo[]} */ ([]));

	// [$derived] Values calculated from `items`; they update automatically
	remaining = $derived(this.items.filter((t) => !t.done).length);
	done = $derived(this.items.length - this.remaining);

	// Called once in the browser (localStorage doesn't exist on the server)
	load() {
		try {
			this.items = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
		} catch {
			this.items = [];
		}
	}

	save() {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
	}

	/** @param {string} text */
	add(text) {
		this.items.push({ id: crypto.randomUUID(), text, done: false });
		this.save();
	}

	/** @param {string} id */
	toggle(id) {
		const todo = this.items.find((t) => t.id === id);
		if (todo) todo.done = !todo.done;
		this.save();
	}

	/**
	 * @param {string} id
	 * @param {string} text
	 */
	edit(id, text) {
		const todo = this.items.find((t) => t.id === id);
		if (todo) todo.text = text;
		this.save();
	}

	/** @param {string} id */
	remove(id) {
		this.items = this.items.filter((t) => t.id !== id);
		this.save();
	}

	clearCompleted() {
		this.items = this.items.filter((t) => !t.done);
		this.save();
	}
}

export const todos = new TodoList();
