// [use:] Actions are functions that run when an element is added to the page.
// Use them in markup like this: <span use:tooltip={'Hello'}>

/**
 * [use:] Shows a native tooltip (the `title` attribute) and keeps it updated.
 * @param {HTMLElement} node
 * @param {string} text
 */
export function tooltip(node, text) {
	node.title = text;

	return {
		// runs when `text` changes
		/** @param {string} newText */
		update(newText) {
			node.title = newText;
		}
	};
}

/**
 * [use:] Adds a class to the element (used on <svelte:body> to style the whole page).
 * @param {HTMLElement} node
 * @param {string} className
 */
export function bodyClass(node, className) {
	if (className) node.classList.add(className);

	return {
		/** @param {string} newClass */
		update(newClass) {
			if (className) node.classList.remove(className);
			className = newClass;
			if (className) node.classList.add(className);
		},
		// runs when the element is removed
		destroy() {
			if (className) node.classList.remove(className);
		}
	};
}
