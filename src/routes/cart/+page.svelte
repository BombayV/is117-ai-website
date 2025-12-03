<script>
	import { onMount, onDestroy } from 'svelte';
	import { writable, get } from 'svelte/store';

	// Create or load cart store (shared across pages)
	const cart = writable([]);
	let cartItems = [];
	let unsubscribe;

	onMount(() => {
		try {
			const raw = localStorage.getItem('cart');
			if (raw) cart.set(JSON.parse(raw));
		} catch (e) {
			cart.set([]);
		}

		// Subscribe and persist changes
		unsubscribe = cart.subscribe(items => {
			cartItems = items;
			try {
				localStorage.setItem('cart', JSON.stringify(items));
			} catch (e) {
				// ignore
			}
		});
	});

	onDestroy(() => {
		if (unsubscribe) unsubscribe();
	});

	function increment(variant) {
		cart.update(items =>
			items.map(i => (i.variant === variant ? { ...i, qty: i.qty + 1 } : i))
		);
	}

	function decrement(variant) {
		cart.update(items => {
			const idx = items.findIndex(i => i.variant === variant);
			if (idx === -1) return items;
			const it = items[idx];
			if (it.qty > 1) {
				return items.map(i => (i.variant === variant ? { ...i, qty: i.qty - 1 } : i));
			} else {
				return items.filter(i => i.variant !== variant);
			}
		});
	}

	function removeItem(variant) {
		cart.update(items => items.filter(i => i.variant !== variant));
	}

	$: total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

	function formatCurrency(n) {
		return n.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
	}
</script>

<style>
	.container { padding: 1rem; max-width: 1200px; margin: 0 auto; }
	.cart-item { display: flex; gap: 1rem; padding: 1rem; border-bottom: 1px solid #e6e6e6; align-items: center; }
	.cart-item img { width: 100px; height: 100px; object-fit: cover; border-radius: 6px; }
	.item-details { flex: 1; }
	.item-name { font-weight: 600; font-size: 1rem; }
	.item-price { color: #666; font-size: 0.9rem; margin-top: 0.25rem; }
	.controls { display: flex; gap: 0.5rem; align-items: center; }
	.controls button { padding: 0.25rem 0.5rem; border: 1px solid #ddd; background: #f9f9f9; cursor: pointer; border-radius: 4px; }
	.controls button:hover { background: #f0f0f0; }
	.subtotal { font-weight: 600; min-width: 100px; text-align: right; }
	.remove-btn { padding: 0.5rem 1rem; background: #ff6b6b; color: white; border: none; border-radius: 4px; cursor: pointer; }
	.remove-btn:hover { background: #ff5252; }
	.empty { text-align: center; padding: 2rem; color: #999; }
	.total-section { padding: 1rem; text-align: right; font-size: 1.2rem; font-weight: 700; border-top: 2px solid #e6e6e6; margin-top: 1rem; }
</style>

<div class="container">
	<h1>Shopping Cart</h1>

	{#if cartItems.length === 0}
		<div class="empty">Your cart is empty.</div>
	{:else}
		{#each cartItems as item (item.variant)}
			<div class="cart-item">
				<img src={item.image} alt={item.name} />

				<div class="item-details">
					<div class="item-name">{item.name}</div>
					<div class="item-price">{formatCurrency(item.price)} each</div>
				</div>

				<div class="controls">
					<button on:click={() => decrement(item.variant)}>−</button>
					<span>{item.qty}</span>
					<button on:click={() => increment(item.variant)}>+</button>
				</div>

				<div class="subtotal">{formatCurrency(item.price * item.qty)}</div>

				<button class="remove-btn" on:click={() => removeItem(item.variant)}>Remove</button>
			</div>
		{/each}

		<div class="total-section">Total: {formatCurrency(total)}</div>
	{/if}
</div>
