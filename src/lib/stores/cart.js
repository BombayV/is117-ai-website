import { writable } from 'svelte/store';

function createCartStore() {
	const { subscribe, set, update } = writable([]);

	return {
		subscribe,
		set,
		update,
		addItem: (item) => update(items => {
			const idx = items.findIndex(i => i.variant === item.variant);
			if (idx === -1) {
				return [...items, { ...item, qty: 1 }];
			} else {
				return items.map((it, i) => i === idx ? { ...it, qty: it.qty + 1 } : it);
			}
		}),
		removeItem: (variant) => update(items => items.filter(i => i.variant !== variant))
	};
}

export const cart = createCartStore();
