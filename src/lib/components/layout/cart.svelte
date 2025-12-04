<script>
	import { Apple, ChevronLeft, ChevronRight, XIcon } from '@lucide/svelte';
	import { fade, slide } from 'svelte/transition';
	import Button from '../ui/button/button.svelte';
	import { cart } from '$lib/stores/cart.js';
	import { onMount, onDestroy } from 'svelte';

	let cartItems = [];
	let unsubscribe;

	let { isCartActive = $bindable(false) } = $props();

	onMount(() => {
		unsubscribe = cart.subscribe(items => {
			cartItems = items;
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

	const total = $derived(cartItems.reduce((sum, item) => sum + item.price * item.qty, 0));
	const itemCount = $derived(cartItems.reduce((sum, item) => sum + item.qty, 0));

	function formatCurrency(n) {
		return n.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
	}
</script>

{#if isCartActive}
	<div
		in:slide={{ duration: 500, axis: 'x' }}
		out:slide={{ duration: 300, axis: 'x' }}
		class={`fixed top-0 right-0 z-60 flex h-full w-full flex-col bg-gray-50 transition-all duration-700 ease-in-out sm:max-w-md`}
	>
		<div class="relative flex h-18 w-full items-center justify-between px-4">
			<p class="text-sm font-light">My Bag</p>
			<button
				class="cursor-pointer rounded-full p-2 transition hover:bg-gray-200"
				aria-label="Close cart"
				onclick={() => (isCartActive = false)}
			>
				<XIcon class="size-6" strokeWidth={1} />
			</button>
		</div>
		<span class="h-0.5 w-full bg-gray-400/30"></span>
		<div in:fade={{ duration: 700, delay: 100 }} class="flex flex-1 flex-col overflow-y-auto">
			{#each cartItems as item (item.variant)}
				<div class="px-6 py-4 border-b border-gray-200 hover:bg-gray-100 transition">
					<div class="flex gap-4">
						<img
							src={item.image}
							alt={item.name}
							class="w-20 h-20 object-cover rounded"
						/>
						<div class="flex-1">
							<p class="text-sm font-semibold">{item.name}</p>
							<p class="text-xs text-gray-600 mt-1">
								{formatCurrency(item.price)}
							</p>
							<div class="flex items-center gap-2 mt-3">
								<button
									class="px-2 py-1 border border-gray-300 rounded text-xs hover:bg-gray-200"
									onclick={() => decrement(item.variant)}
								>
									−
								</button>
								<span class="text-xs font-medium">{item.qty}</span>
								<button
									class="px-2 py-1 border border-gray-300 rounded text-xs hover:bg-gray-200"
									onclick={() => increment(item.variant)}
								>
									+
								</button>
								<button
									class="ml-auto px-2 py-1 text-xs text-red-600 hover:text-red-800"
									onclick={() => removeItem(item.variant)}
								>
									Remove
								</button>
							</div>
							<p class="text-sm font-semibold mt-2">
								{formatCurrency(item.price * item.qty)}
							</p>
						</div>
					</div>
				</div>
			{/each}
		</div>
		<div class="px-4 py-2 pb-4">
			<div class="relative flex w-full flex-col bg-gray-100">
				<div class="flex items-center justify-between px-4 py-3">
					<p class="text-xs font-light">Order Summary</p>
					<p class="text-xs font-light">
						{itemCount} {itemCount === 1 ? 'Item' : 'Items'}
					</p>
				</div>
				<span class="mx-auto block h-0.5 w-[calc(100%-2rem)] bg-gray-400/30"></span>
				<div class="flex items-center justify-between px-4 py-3">
					<p class="text-xs font-light">Total</p>
					<p class="text-xs font-light">{formatCurrency(total)}</p>
				</div>
			</div>
			<Button class="mt-4 h-12 w-full cursor-pointer rounded-none">
				Checkout
			</Button>
			<Button
				variant="outline"
				class="mt-2 flex h-12 w-full cursor-pointer items-center justify-center rounded-none"
			>
				<Apple class="mr-2 size-5" strokeWidth={1} />
				Apple Pay
			</Button>
		</div>
	</div>
{/if}

{#if isCartActive}
	<button
		aria-label="Close cart"
		class="bg-opacity-50 fixed top-0 left-0 z-50 h-full w-full cursor-pointer bg-black/70"
		onclick={() => (isCartActive = false)}
	></button>
{/if}
