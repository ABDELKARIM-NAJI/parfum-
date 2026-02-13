(() => {
	const navToggle = document.querySelector('[data-nav-toggle]');
	const nav = document.querySelector('[data-nav]');
	const form = document.querySelector('[data-contact-form]');
	const status = document.querySelector('[data-form-status]');
	const year = document.querySelector('[data-year]');

	const cartRoot = document.querySelector('[data-cart]');
	const cartItemsEl = document.querySelector('[data-cart-items]');
	const cartEmptyEl = document.querySelector('[data-cart-empty]');
	const cartCountEl = document.querySelector('[data-cart-count]');
	const cartTotalEl = document.querySelector('[data-cart-total]');
	const cartClearBtn = document.querySelector('[data-cart-clear]');

	if (year) year.textContent = String(new Date().getFullYear());

	const setNavOpen = (open) => {
		document.body.classList.toggle('nav-open', open);
		if (navToggle) navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
	};

	if (navToggle && nav) {
		navToggle.addEventListener('click', () => {
			const open = !document.body.classList.contains('nav-open');
			setNavOpen(open);
		});

		nav.addEventListener('click', (e) => {
			const target = e.target;
			if (target instanceof HTMLAnchorElement) setNavOpen(false);
		});

		document.addEventListener('keydown', (e) => {
			if (e.key === 'Escape') setNavOpen(false);
		});
	}

	if (form && status) {
		form.addEventListener('submit', (e) => {
			e.preventDefault();
			status.textContent = 'Merci ! Votre message a été envoyé (démo).';
			form.reset();
		});
	}

	// --- Cart (Panier) ---
	const CART_KEY = 'pk_cart_v1';
	/** @type {Record<string, {id: string, name: string, price: number, qty: number}>} */
	let cart = {};

	const formatDH = (amount) => {
		const formatted = new Intl.NumberFormat('fr-FR', {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		}).format(amount);
		return `${formatted} DH`;
	};

	const loadCart = () => {
		try {
			const raw = localStorage.getItem(CART_KEY);
			if (!raw) return {};
			const parsed = JSON.parse(raw);
			if (parsed && typeof parsed === 'object') return parsed;
		} catch {
			// ignore
		}
		return {};
	};

	const saveCart = () => {
		try {
			localStorage.setItem(CART_KEY, JSON.stringify(cart));
		} catch {
			// ignore
		}
	};

	const getCartCount = () => Object.values(cart).reduce((acc, item) => acc + item.qty, 0);
	const getCartTotal = () => Object.values(cart).reduce((acc, item) => acc + item.qty * item.price, 0);

	const setQty = (id, nextQty) => {
		if (!cart[id]) return;
		if (nextQty <= 0) {
			delete cart[id];
		} else {
			cart[id].qty = nextQty;
		}
		saveCart();
		renderCart();
	};

	const addToCart = (product) => {
		const existing = cart[product.id];
		if (existing) {
			existing.qty += 1;
		} else {
			cart[product.id] = { ...product, qty: 1 };
		}
		saveCart();
		renderCart();
	};

	const clearCart = () => {
		cart = {};
		saveCart();
		renderCart();
	};

	const renderCart = () => {
		if (!cartRoot || !cartItemsEl || !cartCountEl || !cartTotalEl) return;

		const count = getCartCount();
		cartCountEl.textContent = count <= 1 ? `${count} article` : `${count} articles`;
		cartTotalEl.textContent = formatDH(getCartTotal());

		cartItemsEl.innerHTML = '';
		const entries = Object.values(cart);

		if (entries.length === 0) {
			if (cartEmptyEl) cartItemsEl.appendChild(cartEmptyEl);
			return;
		}

		entries.forEach((item) => {
			const row = document.createElement('div');
			row.className = 'cart-item';
			row.setAttribute('data-cart-id', item.id);

			const left = document.createElement('div');
			const title = document.createElement('div');
			title.className = 'cart-item-title';
			title.textContent = item.name;
			const sub = document.createElement('div');
			sub.className = 'cart-item-sub muted';
			sub.textContent = `${formatDH(item.price)} • ${formatDH(item.price * item.qty)}`;
			left.appendChild(title);
			left.appendChild(sub);

			const right = document.createElement('div');
			right.className = 'cart-right';

			const qty = document.createElement('div');
			qty.className = 'qty';

			const dec = document.createElement('button');
			dec.type = 'button';
			dec.textContent = '−';
			dec.setAttribute('aria-label', `Diminuer la quantité de ${item.name}`);
			dec.dataset.action = 'dec';

			const qtyValue = document.createElement('span');
			qtyValue.textContent = String(item.qty);

			const inc = document.createElement('button');
			inc.type = 'button';
			inc.textContent = '+';
			inc.setAttribute('aria-label', `Augmenter la quantité de ${item.name}`);
			inc.dataset.action = 'inc';

			qty.appendChild(dec);
			qty.appendChild(qtyValue);
			qty.appendChild(inc);

			const remove = document.createElement('button');
			remove.type = 'button';
			remove.className = 'remove-btn';
			remove.textContent = 'Supprimer';
			remove.dataset.action = 'remove';

			right.appendChild(qty);
			right.appendChild(remove);

			row.appendChild(left);
			row.appendChild(right);
			cartItemsEl.appendChild(row);
		});
	};

	if (cartRoot) {
		cart = loadCart();
		renderCart();

		document.addEventListener('click', (e) => {
			const target = e.target;
			if (!(target instanceof HTMLElement)) return;

			const addBtn = target.closest('[data-add-to-cart]');
			if (addBtn) {
				const card = addBtn.closest('[data-product-id]');
				if (!(card instanceof HTMLElement)) return;
				const id = card.dataset.productId;
				const name = card.dataset.productName;
				const priceRaw = card.dataset.productPrice;
				const price = priceRaw ? Number(priceRaw) : NaN;
				if (!id || !name || Number.isNaN(price)) return;
				addToCart({ id, name, price });
				return;
			}

			const cartItem = target.closest('[data-cart-id]');
			if (!cartItem) return;
			if (!(cartItem instanceof HTMLElement)) return;
			const id = cartItem.getAttribute('data-cart-id');
			if (!id || !cart[id]) return;

			const action = target.getAttribute('data-action');
			if (action === 'dec') setQty(id, cart[id].qty - 1);
			if (action === 'inc') setQty(id, cart[id].qty + 1);
			if (action === 'remove') setQty(id, 0);
		});

		if (cartClearBtn) cartClearBtn.addEventListener('click', clearCart);
	}
})();

