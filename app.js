(() => {
  'use strict';

  const STORAGE_KEYS = {
    users: 'ysl_users',
    session: 'ysl_session',
    cart: 'ysl_cart',
    lastOrder: 'ysl_last_order',
    favorites: 'ysl_favorites',
    recentlyViewed: 'ysl_recently_viewed',
    reviews: 'ysl_reviews'

  };
  const DELIVERY_FEE = 15.00;
  const CURRENCY = '$';

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }
  function saveJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
  function getUsers() {
     return loadJSON(STORAGE_KEYS.users, []);
     }
  function saveUsers(users) { 
    saveJSON(STORAGE_KEYS.users, users);
   }
  function getSession() {
     return loadJSON(STORAGE_KEYS.session, null);
     }
  function setSession(session) { 
    saveJSON(STORAGE_KEYS.session, session); 
  }
  function clearSession() {
     localStorage.removeItem(STORAGE_KEYS.session); 
    }
  function getCart() {
     return loadJSON(STORAGE_KEYS.cart, []); 
    }
  function saveCart(cart) {
     saveJSON(STORAGE_KEYS.cart, cart); 
    }
  function getLastOrder() {
     return loadJSON(STORAGE_KEYS.lastOrder, null);
     }
  function saveLastOrder(order) {
     saveJSON(STORAGE_KEYS.lastOrder, order);
     }
  function getFavorites() {
     return loadJSON(STORAGE_KEYS.favorites, []); 
    }
  function saveFavorites(favs) {
     saveJSON(STORAGE_KEYS.favorites, favs);
     }
  function getRecentlyViewed() {
     return loadJSON(STORAGE_KEYS.recentlyViewed, []);
     }
  function saveRecentlyViewed(items) {
     saveJSON(STORAGE_KEYS.recentlyViewed, items); 
    }
  function getReviewsMap() {
     return loadJSON(STORAGE_KEYS.reviews, {});
     }
  function saveReviewsMap(map) {
     saveJSON(STORAGE_KEYS.reviews, map);
     }
  function formatPrice(num) {
    return CURRENCY + Number(num).toFixed(2);
  }
  function parsePrice(text) {
    const m = String(text || '').replace(/,/g, '').match(/([0-9]+(?:\.[0-9]+)?)/);
    return m ? parseFloat(m[1]) : 0;
  }
  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function cartCount(cart) {
    return cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  }
  function cartSubtotal(cart) {
    return cart.reduce((sum, item) => sum + (Number(item.priceNum) || 0) * (Number(item.qty) || 0), 0);
  }
  function getCurrentPageName() {
    const p = (location.pathname || '').split('/').pop();
    return p || 'index.html';
  }
  function isLoggedIn() {
    const s = getSession();
    return !!(s && s.email);
  }
  function hasRegisteredUsers() {
    return getUsers().length > 0;
  }
  function getDisplayName() {
    const s = getSession();
    if (!s) return '';
    if (s.name && s.name.trim()) return s.name.trim().split(/\s+/)[0];
    return s.email;
  }

  function initNavbarScroll() {
   
    const navbar = document.querySelector('.site-header .navbar');
    if (!navbar) return;
    let ticking = false;
    function update() {
      navbar.classList.toggle('scrolled', window.scrollY > 8);
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }


  function showToast(message, type) {
    let el = document.querySelector('.ysl-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'ysl-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.className = 'ysl-toast show ' + (type || 'success');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.classList.remove('show'); }, 2600);
  }

  function setInlineMessage(target, message, type) {
    if (!target) return;
    target.textContent = message;
    target.className = 'ysl-inline-msg ' + (type || 'error');
    target.style.display = message ? 'block' : 'none';
  }

  function buildAuthMarkup() {
    const loggedIn = isLoggedIn();
    const registered = hasRegisteredUsers();
    const count = cartCount(getCart());
    const cartLabel = `Cart (${count})`;
    if (loggedIn) {
      const name = escapeHTML(getDisplayName());
      return {
        authHTML: `<span class="nav-user-name" aria-label="Signed in">Hi, ${name}</span><a href="#" class="nav-logout-link" data-logout="true">Log Out</a>`,
        cartLabel: cartLabel,
        loggedIn: true
      };
    }
    if (registered) {
      return {
        authHTML: `<a href="login.html" class="nav-login-link">Log In</a>`,
        cartLabel: cartLabel,
        loggedIn: false
      };
    }
    return {
      authHTML: `<a href="signup.html" class="nav-signup-link">Sign Up</a><a href="login.html" class="nav-login-link">Log In</a>`,
      cartLabel: cartLabel,
      loggedIn: false
    };
  }

  function updateNavLinks(container) {
    if (!container) return;
    const { authHTML, cartLabel } = buildAuthMarkup();
  
    const links = Array.from(container.querySelectorAll('a, span.nav-user-name'));
    links.forEach(el => {
      const href = (el.getAttribute('href') || '').toLowerCase();
      const text = (el.textContent || '').trim().toLowerCase();
      const isAuth = href.endsWith('signup.html') || href.endsWith('login.html') || el.hasAttribute('data-logout') || el.classList.contains('nav-user-name');
      const isCart = href.endsWith('cart.html') || text.startsWith('cart');
      const isFav = href.endsWith('favorites.html') || el.classList.contains('nav-favorites-link');
      if (isAuth || isCart || isFav) el.remove();
    });

  
    const favLink = document.createElement('a');
    favLink.href = 'favorites.html';
    favLink.className = 'nav-favorites-link';
    favLink.textContent = `Favorites (${getFavorites().length})`;
    favLink.setAttribute('aria-label', `Favorites, ${getFavorites().length} items`);
    container.appendChild(favLink);

    const authWrap = document.createElement('span');
    authWrap.className = 'nav-auth-wrap';
    authWrap.innerHTML = authHTML;
    
    while (authWrap.firstChild) container.appendChild(authWrap.firstChild);

    const cartLink = document.createElement('a');
    cartLink.href = 'cart.html';
    cartLink.className = 'nav-cart-link';
    cartLink.textContent = cartLabel;
    cartLink.setAttribute('aria-label', `Cart, ${cartCount(getCart())} items`);
    container.appendChild(cartLink);


    container.querySelectorAll('[data-logout]').forEach(a => {
      if (a.dataset.logout !== 'true') return;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        clearSession();
        updateAllNavbars();
        showToast('You have been logged out.', 'success');
        
      });
    });
  }

  function updateStaticNav(nav) {
    if (!nav) return;
  
    const { authHTML, cartLabel } = buildAuthMarkup();
    const links = Array.from(nav.querySelectorAll('a, span.nav-user-name'));
    links.forEach(el => {
      const href = (el.getAttribute('href') || '').toLowerCase();
      const text = (el.textContent || '').trim().toLowerCase();
      const isAuth = href.endsWith('signup.html') || href.endsWith('login.html') || el.hasAttribute('data-logout') || el.classList.contains('nav-user-name');
      const isCart = href.endsWith('cart.html') || text === 'cart' || text.startsWith('cart (');
      const isFav = href.endsWith('favorites.html') || el.classList.contains('nav-favorites-link');
      if (isAuth || isCart || isFav) el.remove();
    });
    const favLink = document.createElement('a');
    favLink.href = 'favorites.html';
    favLink.className = 'nav-favorites-link';
    favLink.textContent = `Favorites (${getFavorites().length})`;
    nav.appendChild(favLink);
    const temp = document.createElement('span');
    temp.innerHTML = authHTML;
    while (temp.firstChild) nav.appendChild(temp.firstChild);
    const cartLink = document.createElement('a');
    cartLink.href = 'cart.html';
    cartLink.className = 'nav-cart-link';
    cartLink.textContent = cartLabel;
    nav.appendChild(cartLink);
    nav.querySelectorAll('[data-logout]').forEach(a => {
      if (a.dataset.logout !== 'true') return;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        clearSession();
        updateAllNavbars();
        showToast('You have been logged out.', 'success');
      });
    });
  }

  function updateAllNavbars() {
    document.querySelectorAll('.nav-links').forEach(updateNavLinks);
    document.querySelectorAll('.static-nav').forEach(updateStaticNav);
  }


  function initSignupPage() {
    const form = document.getElementById('signup-form');
    if (!form) return;
    const msg = document.getElementById('signup-message');


    if (isLoggedIn()) {
      window.location.href = 'index.html';
      return;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('signup-name')?.value || '').trim();
      const email = (document.getElementById('signup-email')?.value || '').trim().toLowerCase();
      const phone = (document.getElementById('signup-phone')?.value || '').trim();
      const password = (document.getElementById('signup-password')?.value || '');
      const confirm = (document.getElementById('signup-confirm-password')?.value || '');

      if (!name || !email || !phone || !password || !confirm) {
        setInlineMessage(msg, 'Please fill in all required fields.', 'error');
        return;
      }
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        setInlineMessage(msg, 'Please enter a valid email address.', 'error');
        return;
      }
      if (password.length < 6) {
        setInlineMessage(msg, 'Password must be at least 6 characters long.', 'error');
        return;
      }
      if (password !== confirm) {
        setInlineMessage(msg, 'Password and Confirm Password do not match.', 'error');
        return;
      }
      const phoneDigits = phone.replace(/[\s\-()+]/g, '');
      if (phoneDigits.length < 7 || !/^\+?[0-9\s\-()]+$/.test(phone)) {
        setInlineMessage(msg, 'Please enter a valid phone number.', 'error');
        return;
      }

      const users = getUsers();
      const exists = users.find(u => (u.email || '').toLowerCase() === email);
      if (exists) {
        setInlineMessage(msg, 'An account with this email already exists. Please log in.', 'error');
        return;
      }

      users.push({ name, email, phone, password });
      saveUsers(users);
    
      clearSession();
      setInlineMessage(msg, '', 'error');
     
      window.location.href = 'index.html';
    });
  }


  function initLoginPage() {
    const form = document.getElementById('login-form');
    if (!form) return;
    const msg = document.getElementById('login-message');

    if (isLoggedIn()) {
      window.location.href = 'index.html';
      return;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = (document.getElementById('login-email')?.value || '').trim().toLowerCase();
      const password = (document.getElementById('login-password')?.value || '');

      if (!email || !password) {
        setInlineMessage(msg, 'Please enter your email and password.', 'error');
        return;
      }
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        setInlineMessage(msg, 'Please enter a valid email address.', 'error');
        return;
      }

      const users = getUsers();
      const user = users.find(u => (u.email || '').toLowerCase() === email && u.password === password);
      if (!user) {
        setInlineMessage(msg, 'Incorrect email or password. Please try again.', 'error');
        return;
      }

      setSession({ email: user.email, name: user.name, phone: user.phone || '' });
      setInlineMessage(msg, '', 'error');
      window.location.href = 'index.html';
    });
  }

  function getSelectedShadeInfo() {
    const shadeSection = document.querySelector('.shade-selection');
    const choices = Array.from(document.querySelectorAll('input.gallery-choice[name]'));
    const checked = choices.find(c => c.checked);
    if (!shadeSection) {
    
      return { required: false, shade: null, checked: checked || null, valid: true };
    }
    if (!checked) {
      return { required: true, shade: null, checked: null, valid: false };
    }

    const label = document.querySelector(`label.shade-swatch[for="${CSS.escape(checked.id)}"]`);
    let shadeName = '';
    if (label) {
     
      const spans = Array.from(label.querySelectorAll('span'));
      const textSpan = spans.find(s => !s.classList.contains('shade-dot'));
      shadeName = (textSpan ? textSpan.textContent : label.textContent).trim();
    }
    if (!shadeName) shadeName = checked.getAttribute('aria-label') || 'Selected shade';
    return { required: true, shade: shadeName, checked, valid: true };
  }

  function getSelectedImage() {
    const choices = Array.from(document.querySelectorAll('input.gallery-choice[name]'));
    const images = Array.from(document.querySelectorAll('.detail-main-images img.detail-main-view'));
    const checkedIndex = choices.findIndex(c => c.checked);
    if (checkedIndex >= 0 && images[checkedIndex]) {
      return images[checkedIndex].getAttribute('src') || '';
    }
    if (images[0]) return images[0].getAttribute('src') || '';
  
    const any = document.querySelector('.detail-main-images img');
    return any ? (any.getAttribute('src') || '') : '';
  }

  function initProductPage() {
    const btn = document.querySelector('.detail-add-cart');
    if (!btn) return;
    const titleEl = document.querySelector('.detail-title');
    const priceEl = document.querySelector('.detail-price');
    if (!titleEl || !priceEl) return;

  
    let msg = document.querySelector('.ysl-addcart-msg');
    if (!msg) {
      msg = document.createElement('p');
      msg.className = 'ysl-addcart-msg ysl-inline-msg';
      msg.style.display = 'none';
      btn.insertAdjacentElement('afterend', msg);
    }

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const name = titleEl.textContent.trim();
      const priceNum = parsePrice(priceEl.textContent);
      const page = getCurrentPageName();
     
      const id = btn.dataset.productId || page.replace(/\.html$/i, '') || 'product';
      const shadeInfo = getSelectedShadeInfo();

      if (!shadeInfo.valid) {
        setInlineMessage(msg, 'Please select a shade before adding to cart.', 'error');
        return;
      }

      const image = getSelectedImage();
      if (!name || !priceNum || !image) {
        setInlineMessage(msg, 'Unable to add this product right now. Please refresh and try again.', 'error');
        return;
      }

      const shade = shadeInfo.shade || '';
      const key = id + '::' + (shade || 'default');
      const cart = getCart();
      const existing = cart.find(item => item.key === key);
      if (existing) {
        existing.qty = (Number(existing.qty) || 0) + 1;

        existing.name = name;
        existing.priceNum = priceNum;
        existing.image = image;
      } else {
        cart.push({
          key,
          id,
          name,
          priceNum,
          image,
          shade,
          qty: 1,
          page
        });
      }
      saveCart(cart);
      updateAllNavbars();
      setInlineMessage(msg, 'Added to cart.', 'success');
      showToast('Added to cart', 'success');
    });
  }


  function initCartPage() {
    const root = document.getElementById('cart-root');
    if (!root) return;
    renderCart();


    root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cart-action]');
      if (!btn) return;
  
      const action = btn.dataset.cartAction;
      const key = btn.dataset.key;
      let cart = getCart();
      const idx = cart.findIndex(i => i.key === key);
      if (idx === -1) return;


      const qtyControl = btn.parentElement;
      if (qtyControl && qtyControl.classList.contains('cart-qty-control')) {
        const qtyValueEl = qtyControl.children[1];
        if (qtyValueEl) {
          qtyValueEl.textContent = String(cart[idx].qty || 0);
        }
      }

      if (action === 'increase') {
        cart[idx].qty = (Number(cart[idx].qty) || 0) + 1;
      } else if (action === 'decrease') {
        const next = (Number(cart[idx].qty) || 0) - 1;
        if (next <= 0) {
          cart.splice(idx, 1);
        } else {
          cart[idx].qty = next;
        }
      } else if (action === 'remove') {
        cart.splice(idx, 1);
      }
      saveCart(cart);
      updateAllNavbars();
      renderCart();
    });

    root.addEventListener('click', (e) => {
      const checkoutBtn = e.target.closest('[data-checkout-btn]');
      if (!checkoutBtn) return;
      e.preventDefault();
      const cart = getCart();
      if (!cart.length) return;
      window.location.href = 'checkout.html';
    });
  }

  function buildCartItemsFragment(cart) {

    const fragment = document.createDocumentFragment();

    cart.forEach(item => {
      const qty = Number(item.qty) || 0;
      const unit = Number(item.priceNum) || 0;
      const line = unit * qty;
      const shadeLine = item.shade
        ? `<p class="cart-item-shade"><span class="cart-meta-label">Shade:</span> ${escapeHTML(item.shade)}</p>`
        : `<p class="cart-item-shade cart-item-shade--muted"><span class="cart-meta-label">Variant:</span> No shade</p>`;
      const imgSrc = escapeHTML(item.image || '');
      const name = escapeHTML(item.name || 'Product');
      const page = escapeHTML(item.page || 'index.html');

      const article = document.createElement('article');
      article.className = 'cart-item';
      article.dataset.key = item.key || '';
      article.innerHTML = `
          <a class="cart-item-image-link" href="${page}" aria-label="View ${name}">
            <img src="${imgSrc}" alt="${name}" class="cart-item-image">
          </a>
          <div class="cart-item-details">
            <div class="cart-item-top">
              <div>
                <h2 class="cart-item-name"><a href="${page}">${name}</a></h2>
                ${shadeLine}
                <p class="cart-item-unit"><span class="cart-meta-label">Unit price:</span> ${formatPrice(unit)}</p>
              </div>
              <button type="button" class="cart-remove-btn" data-cart-action="remove" data-key="${escapeHTML(item.key)}" aria-label="Remove ${name}">Remove</button>
            </div>
            <div class="cart-item-bottom">
              <div class="cart-qty-control" aria-label="Quantity controls for ${name}">
                <button type="button" class="cart-qty-btn" data-cart-action="decrease" data-key="${escapeHTML(item.key)}" aria-label="Decrease quantity">-</button>
                <span class="cart-qty-value" aria-live="polite">${qty}</span>
                <button type="button" class="cart-qty-btn" data-cart-action="increase" data-key="${escapeHTML(item.key)}" aria-label="Increase quantity">+</button>
              </div>
              <p class="cart-item-subtotal"><span class="cart-meta-label">Subtotal:</span> ${formatPrice(line)}</p>
            </div>
          </div>`;
      fragment.appendChild(article);
    });

    return fragment;
  }

  function renderCart() {
    const root = document.getElementById('cart-root');
    if (!root) return;
    const cart = getCart();

    if (!cart.length) {
      root.innerHTML = `
        <div class="cart-empty-state">
          <p class="eyebrow">YOUR CART</p>
          <h2 class="cart-empty-title">Your cart is empty</h2>
          <p class="cart-empty-copy">Discover the world of YSL Beauty and find your next signature piece.</p>
          <a class="btn btn-gold" href="index.html#makeup">Continue Shopping</a>
        </div>`;
      return;
    }

    const subtotal = cartSubtotal(cart);
    const delivery = DELIVERY_FEE;
    const total = subtotal + delivery;

    root.innerHTML = `
      <div class="cart-layout">
        <div class="cart-items" aria-label="Cart items"></div>
        <aside class="cart-summary checkout-card" aria-label="Order summary">
          <h2 class="form-section-title">Order Summary</h2>
          <div class="summary-row">
            <span>Subtotal</span>
            <span>${formatPrice(subtotal)}</span>
          </div>
          <div class="summary-row">
            <span>Delivery Fee</span>
            <span>${formatPrice(delivery)}</span>
          </div>
          <div class="summary-row summary-row-total">
            <span>Total</span>
            <span>${formatPrice(total)}</span>
          </div>
          <p class="summary-note">Delivery fee is a flat ${formatPrice(DELIVERY_FEE)} and is included in your total.</p>
          <a href="checkout.html" class="btn btn-gold w-100 mt-3" data-checkout-btn="true">Proceed to Checkout</a>
          <a href="index.html#makeup" class="text-link d-inline-block mt-3">Continue Shopping</a>
        </aside>
      </div>`;

    const itemsContainer = root.querySelector('.cart-items');
    if (itemsContainer) {
    
      const countNote = document.createElement('p');
      countNote.className = 'cart-item-unit';
      countNote.textContent = `Items in cart: ${cartCount(cart)}`;
      itemsContainer.prepend(countNote);

     
      itemsContainer.append(buildCartItemsFragment(cart));

     
      if (itemsContainer.children.length < 2) {
        console.warn('Cart items did not render as expected.');
      }
    }
  }

  function initCheckoutPage() {
    const root = document.getElementById('checkout-root');
    const form = document.getElementById('checkout-form');
    if (!root || !form) return;

    const cart = getCart();
    if (!cart.length) {
      root.innerHTML = `
        <div class="cart-empty-state">
          <p class="eyebrow">CHECKOUT</p>
          <h2 class="cart-empty-title">Your cart is empty</h2>
          <p class="cart-empty-copy">Add products to your cart before proceeding to checkout.</p>
          <a class="btn btn-gold" href="index.html#makeup">Continue Shopping</a>
        </div>`;
      const formCard = document.getElementById('checkout-form-card');
      if (formCard) formCard.style.display = 'none';
      return;
    }

    renderCheckoutSummary();
    prefillCheckout();

    const paymentRadios = form.querySelectorAll('input[name="paymentMethod"]');
    const cardFields = document.getElementById('card-fields');
    function syncPayment() {
      const selected = form.querySelector('input[name="paymentMethod"]:checked');
      const isCard = selected && selected.value === 'card';
      if (cardFields) {
        cardFields.style.display = isCard ? 'block' : 'none';
  
        cardFields.classList.toggle('is-visible', isCard);
      }
      const cardInputs = form.querySelectorAll('[data-card-field]');
      cardInputs.forEach(inp => {
        inp.required = !!isCard;
        if (!isCard) {
          inp.value = '';
          inp.classList.remove('is-invalid');
        }
      });
    }
    paymentRadios.forEach(r => r.addEventListener('change', syncPayment));
    syncPayment();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = document.getElementById('checkout-message');
      const currentCart = getCart();
      if (!currentCart.length) {
        setInlineMessage(msg, 'Your cart is empty. Please add products before placing an order.', 'error');
        renderCheckoutSummary();
        return;
      }

      const fullName = (document.getElementById('checkout-full-name')?.value || '').trim();
      const email = (document.getElementById('checkout-email')?.value || '').trim().toLowerCase();
      const phone = (document.getElementById('checkout-phone')?.value || '').trim();
      const country = (document.getElementById('checkout-country')?.value || '').trim();
      const city = (document.getElementById('checkout-city')?.value || '').trim();
      const area = (document.getElementById('checkout-area')?.value || '').trim();
      const street = (document.getElementById('checkout-street')?.value || '').trim();
      const building = (document.getElementById('checkout-building')?.value || '').trim();
      const apartment = (document.getElementById('checkout-apartment')?.value || '').trim();
      const instructions = (document.getElementById('checkout-instructions')?.value || '').trim();
      const payment = form.querySelector('input[name="paymentMethod"]:checked')?.value || '';

      if (!fullName || !email || !phone || !country || !city || !area || !street || !building) {
        setInlineMessage(msg, 'Please fill in all required fields.', 'error'); return;
      }
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) { setInlineMessage(msg, 'Please enter a valid email address.', 'error'); return; }
      const phoneDigits = phone.replace(/[\s\-()+]/g, '');
      if (phoneDigits.length < 7 || !/^\+?[0-9\s\-()]+$/.test(phone)) { setInlineMessage(msg, 'Please enter a valid phone number.', 'error'); return; }
      if (!payment) { setInlineMessage(msg, 'Please select a payment method.', 'error'); return; }

      let paymentLabel = 'Cash on Delivery';
      if (payment === 'card') {
        const cardName = (document.getElementById('card-name')?.value || '').trim();
        const cardNumber = (document.getElementById('card-number')?.value || '').trim();
        const cardExpiry = (document.getElementById('card-expiry')?.value || '').trim();
        const cardCvv = (document.getElementById('card-cvv')?.value || '').trim();
        if (!cardName || !cardNumber || !cardExpiry || !cardCvv) { setInlineMessage(msg, 'Please complete all card details for the simulated card payment.', 'error'); return; }
        const digits = cardNumber.replace(/\s+/g, '');
        if (!/^\d{12,19}$/.test(digits)) { setInlineMessage(msg, 'Please enter a valid card number (12 to 19 digits).', 'error'); return; }
        if (!/^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(cardExpiry)) { setInlineMessage(msg, 'Please enter a valid expiry date (MM/YY).', 'error'); return; }
        const mm = parseInt(cardExpiry.slice(0,2), 10);
        const yy = parseInt(cardExpiry.slice(-2), 10);
        const now = new Date();
        const curYY = now.getFullYear() % 100;
        const curMM = now.getMonth() + 1;
        if (yy < curYY || (yy === curYY && mm < curMM)) { setInlineMessage(msg, 'The card expiry date appears to be in the past.', 'error'); return; }
        if (!/^\d{3,4}$/.test(cardCvv)) { setInlineMessage(msg, 'Please enter a valid CVV (3 to 4 digits).', 'error'); return; }
        paymentLabel = 'Card Payment (Front-End Simulation)';
      }

      const subtotal = cartSubtotal(currentCart);
      const delivery = DELIVERY_FEE;
      const total = subtotal + delivery;
      const order = {
        reference: generateOrderReference(),
        createdAt: new Date().toISOString(),
        customer: { fullName, email, phone },
        delivery: { country, city, area, street, building, apartment, instructions },
        paymentMethod: paymentLabel,
        items: currentCart.map(item => ({
          id: item.id, name: item.name, shade: item.shade || '', priceNum: Number(item.priceNum) || 0,
          qty: Number(item.qty) || 0, image: item.image, page: item.page
        })),
        subtotal, deliveryFee: delivery, total
      };

      saveLastOrder(order);
      saveCart([]);
      updateAllNavbars();
      window.location.href = 'order-confirmation.html';
    });
  }

  function generateOrderReference() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    return `YSL-${y}${m}${day}-${rand}`;
  }

  function prefillCheckout() {
    const session = getSession();
    if (!session) return;
    const users = getUsers();
    const user = users.find(u => (u.email || '').toLowerCase() === (session.email || '').toLowerCase());
    const source = user || session;
    const nameEl = document.getElementById('checkout-full-name');
    const emailEl = document.getElementById('checkout-email');
    const phoneEl = document.getElementById('checkout-phone');
    if (nameEl && !nameEl.value) nameEl.value = source.name || '';
    if (emailEl && !emailEl.value) emailEl.value = source.email || '';
    if (phoneEl && !phoneEl.value) phoneEl.value = source.phone || '';
  }

  function renderCheckoutSummary() {
    const container = document.getElementById('checkout-summary-items');
    if (!container) return;
    const cart = getCart();
    const sub = document.getElementById('checkout-subtotal');
    const del = document.getElementById('checkout-delivery');
    const tot = document.getElementById('checkout-total');
    if (!cart.length) {
      container.innerHTML = '<p class="cart-empty-copy">Your cart is empty.</p>';
      if (sub) sub.textContent = formatPrice(0);
      if (del) del.textContent = formatPrice(DELIVERY_FEE);
      if (tot) tot.textContent = formatPrice(DELIVERY_FEE);
      return;
    }
    const subtotal = cartSubtotal(cart);
    const delivery = DELIVERY_FEE;
    const total = subtotal + delivery;
    container.innerHTML = cart.map(item => {
      const qty = Number(item.qty) || 0;
      const unit = Number(item.priceNum) || 0;
      const line = unit * qty;
      return `
        <div class="checkout-summary-item">
          <img src="${escapeHTML(item.image || '')}" alt="${escapeHTML(item.name || '')}" class="checkout-summary-img">
          <div class="checkout-summary-info">
            <p class="checkout-summary-name">${escapeHTML(item.name || '')}</p>
            ${item.shade ? `<p class="checkout-summary-meta">Shade: ${escapeHTML(item.shade)}</p>` : ''}
            <p class="checkout-summary-meta">Qty: ${qty} &times; ${formatPrice(unit)}</p>
          </div>
          <div class="checkout-summary-line">${formatPrice(line)}</div>
        </div>`;
    }).join('');
    if (sub) sub.textContent = formatPrice(subtotal);
    if (del) del.textContent = formatPrice(delivery);
    if (tot) tot.textContent = formatPrice(total);
  }

 
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    const msg = document.getElementById('contact-message');

    function getOrCreateFieldError(field) {
      const wrapper = field.parentElement; 
      if (!wrapper) return null;
      let errorEl = wrapper.querySelector('.field-error-msg');
      if (!errorEl) {
        errorEl = document.createElement('p');
        errorEl.className = 'field-error-msg ysl-inline-msg error';
        errorEl.style.display = 'none';
       
        wrapper.append(errorEl);
      }
      return errorEl;
    }

    function clearFieldError(field) {
      const wrapper = field.parentElement;
      if (!wrapper) return;
      const errorEl = wrapper.querySelector('.field-error-msg');
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.style.display = 'none';
      }
      field.classList.remove('is-invalid');
    }

    function showFieldError(field, message) {
      const wrapper = field.parentElement;
      if (!wrapper) return;
      const label = wrapper.children[0]; 
      const inputEl = label ? label.nextElementSibling : field;
      const target = inputEl || field;
      const errorEl = getOrCreateFieldError(target);
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
      }
      target.classList.toggle('is-invalid', true);
    }

  
    form.addEventListener('input', (e) => {
      const field = e.target;
      if (field && (field.matches('input, select, textarea'))) {
        clearFieldError(field);
        setInlineMessage(msg, '', 'error');
      }
    });


    form.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setInlineMessage(msg, 'Form message cleared.', 'success');
        const firstField = form.querySelector('input, select, textarea');
        if (firstField) firstField.focus();
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();


      const formData = new FormData(form);
      const firstName = String(formData.get('first-name') || '').trim();
      const lastName = String(formData.get('last-name') || '').trim();
      const email = String(formData.get('email') || '').trim().toLowerCase();
      const subject = String(formData.get('subject') || '').trim();
      const message = String(formData.get('message') || '').trim();

      const fields = Array.from(form.querySelectorAll('input, select, textarea'));
      fields.forEach(clearFieldError);

      let isValid = true;
      const firstNameEl = document.getElementById('first-name');
      const lastNameEl = document.getElementById('last-name');
      const emailEl = document.getElementById('email');
      const subjectEl = document.getElementById('subject');
      const messageEl = document.getElementById('message');

      if (!firstName && firstNameEl) { showFieldError(firstNameEl, 'First name is required.'); isValid = false; }
      if (!lastName && lastNameEl) { showFieldError(lastNameEl, 'Last name is required.'); isValid = false; }
      if (!email && emailEl) {
        showFieldError(emailEl, 'Email is required.');
        isValid = false;
      } else if (emailEl && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFieldError(emailEl, 'Please enter a valid email address.');
        isValid = false;
      }
      if (!subject && subjectEl) { showFieldError(subjectEl, 'Please select a subject.'); isValid = false; }
      if (!message && messageEl) { showFieldError(messageEl, 'Message is required.'); isValid = false; }

      if (!isValid) {
        setInlineMessage(msg, 'Please fix the highlighted fields before sending.', 'error');
        return;
      }

     
      form.reset();
      fields.forEach(clearFieldError);
      setInlineMessage(msg, `Thank you, ${firstName}. Your message was received (front-end demo only).`, 'success');
      showToast('Message sent successfully.', 'success');
    });
  }


  let confirmationRedirectTimer = null;
  function initConfirmationPage() {
    const root = document.getElementById('confirmation-root');
    if (!root) return;
    const order = getLastOrder();
    if (!order || !order.reference || !Array.isArray(order.items) || !order.items.length) {
      root.innerHTML = `
        <section class="confirmation-card">
          <p class="eyebrow">YSL BEAUTY</p>
          <h1 class="static-page-title">No Recent Order Found</h1>
          <p class="confirmation-copy">We couldn't find a recent order to display. This can happen if you opened this page directly or the order details are no longer available on this device.</p>
          <a class="btn btn-gold" href="index.html">Continue Shopping</a>
        </section>`;
      return;
    }

    const addr = order.delivery || {};
    const addressParts = [addr.street, addr.building ? `Building ${addr.building}` : '', addr.apartment ? `Apt ${addr.apartment}` : '', addr.area, addr.city, addr.country].filter(Boolean);
    const addressLine = addressParts.join(', ');
    const instructions = addr.instructions ? `<p class="confirmation-meta"><span class="cart-meta-label">Delivery instructions:</span> ${escapeHTML(addr.instructions)}</p>` : '';

    const itemsHTML = order.items.map(item => {
      const qty = Number(item.qty) || 0;
      const unit = Number(item.priceNum) || 0;
      const line = unit * qty;
      return `
        <div class="checkout-summary-item">
          <img src="${escapeHTML(item.image || '')}" alt="${escapeHTML(item.name || '')}" class="checkout-summary-img">
          <div class="checkout-summary-info">
            <p class="checkout-summary-name">${escapeHTML(item.name || '')}</p>
            ${item.shade ? `<p class="checkout-summary-meta">Shade: ${escapeHTML(item.shade)}</p>` : ''}
            <p class="checkout-summary-meta">Qty: ${qty}</p>
          </div>
          <div class="checkout-summary-line">${formatPrice(line)}</div>
        </div>`;
    }).join('');

    root.innerHTML = `
      <section class="confirmation-card confirmation-card--detailed">
        <p class="eyebrow">YSL BEAUTY</p>
        <h1 class="static-page-title">Thank You</h1>
        <div class="alert alert-success confirmation-alert" role="status"><strong>Your order has been confirmed.</strong> Thank you for shopping with YSL Beauty.</div>
        <p class="confirmation-copy">Your order details are shown below. A real email service is not connected in this front-end project, so no email was sent.</p>

        <div class="confirmation-grid">
          <div class="confirmation-block">
            <h2 class="form-section-title">Order Details</h2>
            <p class="confirmation-meta"><span class="cart-meta-label">Order reference:</span> ${escapeHTML(order.reference)}</p>
            <p class="confirmation-meta"><span class="cart-meta-label">Customer name:</span> ${escapeHTML(order.customer?.fullName || '')}</p>
            <p class="confirmation-meta"><span class="cart-meta-label">Email:</span> ${escapeHTML(order.customer?.email || '')}</p>
            <p class="confirmation-meta"><span class="cart-meta-label">Phone:</span> ${escapeHTML(order.customer?.phone || '')}</p>
          </div>
          <div class="confirmation-block">
            <h2 class="form-section-title">Delivery & Payment</h2>
            <p class="confirmation-meta"><span class="cart-meta-label">Delivery address:</span> ${escapeHTML(addressLine)}</p>
            ${instructions}
            <p class="confirmation-meta"><span class="cart-meta-label">Payment method:</span> ${escapeHTML(order.paymentMethod || '')}</p>
          </div>
        </div>

        <div class="confirmation-block confirmation-items-block">
          <h2 class="form-section-title">Purchased Products</h2>
          <div class="checkout-summary-items">${itemsHTML}</div>
        </div>

        <div class="confirmation-totals">
          <div class="summary-row"><span>Subtotal</span><span>${formatPrice(order.subtotal || 0)}</span></div>
          <div class="summary-row"><span>Delivery Fee</span><span>${formatPrice(order.deliveryFee || 0)}</span></div>
          <div class="summary-row summary-row-total"><span>Total</span><span>${formatPrice(order.total || 0)}</span></div>
        </div>

        <p class="confirmation-return" id="confirmation-redirect-msg">You will be redirected to the Home page in <span id="confirmation-countdown">5</span> seconds.</p>
        <a class="btn btn-gold" href="index.html" id="continue-shopping-btn">Continue Shopping</a>
      </section>`;

    let remaining = 5;
    const countdown = document.getElementById('confirmation-countdown');
    confirmationRedirectTimer = setInterval(() => {
      remaining -= 1;
      if (countdown) countdown.textContent = String(Math.max(0, remaining));
      if (remaining <= 0) {
        clearInterval(confirmationRedirectTimer);
        confirmationRedirectTimer = null;
        window.location.href = 'index.html';
      }
    }, 1000);
  }



  function initListingAddToCart() {
  
    if (document.body.dataset.listingCartBound === 'true') return;
    document.body.dataset.listingCartBound = 'true';
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.add-cart:not(.detail-add-cart)');
      if (!btn) return;
      const card = btn.closest('.product-card');
      if (!card) return;
      e.preventDefault();
      const nameEl = card.querySelector('.card-title');
      const priceEl = card.querySelector('.card-text');
      const name = nameEl ? nameEl.textContent.trim() : '';
      const priceNum = parsePrice(priceEl ? priceEl.textContent : '');
      const href = btn.getAttribute('href') || '';
      const m = href.match(/item-(\d+)/i);
      const id = m ? `product-${m[1].padStart(2,'0')}` : (getProductIdFromHref(card.querySelector('a[href*="product-"]')?.getAttribute('href') || '') || name.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,30) || 'product');
      const page = id + '.html';
      const radios = Array.from(card.querySelectorAll('input[type="radio"]'));
      let shade = '';
      let image = '';
      if (radios.length) {
        const checkedIdx = radios.findIndex(r => r.checked);
        const idx = checkedIdx >= 0 ? checkedIdx : 0;
        shade = `Shade ${String(idx + 1).padStart(2,'0')}`;
        const imgs = Array.from(card.querySelectorAll('.lip-images img, .face-images img, .eye-images img, .women-images img, .men-images img, .product-image-link img'));
        if (imgs[idx]) image = imgs[idx].getAttribute('src') || '';
        if (!image && imgs[0]) image = imgs[0].getAttribute('src') || '';
      } else {
        const img = card.querySelector('.lip-images img, .face-images img, .eye-images img, .women-images img, .men-images img, .product-image-link img, img');
        image = img ? (img.getAttribute('src') || '') : '';
      }
      if (!name || !priceNum || !image) {
        showToast('Unable to add this product. Please open the product page.', 'error');
        return;
      }
      const key = id + '::' + (shade || 'default');
      const cart = getCart();
      const existing = cart.find(item => item.key === key);
      if (existing) {
        existing.qty = (Number(existing.qty) || 0) + 1;
        existing.name = name; existing.priceNum = priceNum; existing.image = image;
      } else {
        cart.push({ key, id, name, priceNum, image, shade, qty: 1, page });
      }
      saveCart(cart);
      updateAllNavbars();
      showToast('Added to cart', 'success');
    });
  }
 
  function ensureFooter() {
    if (document.querySelector('.site-footer')) return;
    const footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.innerHTML = `
      <div class="footer-inner">
        <div class="footer-brand">
          <p class="footer-logo">YVES SAINT LAURENT</p>
          <p class="footer-tagline">Beauty that dares. Luxury that lasts.</p>
          <p class="footer-copy-note">An independent front-end student project inspired by YSL Beauty. Not an official YSL website.</p>
        </div>
        <div class="footer-col">
          <h3 class="footer-heading">Quick Links</h3>
          <ul class="footer-links">
            <li><a href="index.html">Home</a></li>
            <li><a href="index.html#makeup">Makeup</a></li>
            <li><a href="index.html#fregrance">Fragrance</a></li>
            <li><a href="cart.html">Cart</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h3 class="footer-heading">Customer Service</h3>
          <ul class="footer-links">
            <li><a href="login.html">Log In</a></li>
            <li><a href="signup.html">Sign Up</a></li>
            <li><a href="checkout.html">Checkout</a></li>
            <li><a href="index.html#contact">Contact Us</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h3 class="footer-heading">Contact</h3>
          <ul class="footer-links footer-contact">
            <li><span class="footer-label">Email:</span> <span>support@yslbeauty-placeholder.com</span></li>
            <li><span class="footer-label">Phone:</span> <span>+1 (000) 000-0000</span></li>
            <li><span class="footer-label">Hours:</span> <span>Mon - Fri, 9:00 AM - 6:00 PM</span></li>
          </ul>
          <div class="footer-socials" aria-label="Social media placeholders">
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram (placeholder)">Instagram</a>
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook (placeholder)">Facebook</a>
            <a href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer" aria-label="TikTok (placeholder)">TikTok</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; ${new Date().getFullYear()} YSL Beauty Project. All rights reserved.</p>
        <p class="footer-bottom-note">Prices shown are for demonstration purposes.</p>
      </div>`;

    const main = document.querySelector('main');
    if (main && main.parentNode === document.body) {
      main.insertAdjacentElement('afterend', footer);
    } else {
      document.body.appendChild(footer);
    }
  }

  function ensurePageLayout() {
    document.body.classList.add('ysl-page-layout');
  }



  function getProductIdFromHref(href) {
    const m = String(href || '').match(/product-(\d+)\.html/i);
    return m ? `product-${m[1].padStart(2,'0')}` : '';
  }
  function getCardProductData(card) {
    if (!card) return null;
    const nameEl = card.querySelector('.card-title');
    const priceEl = card.querySelector('.card-text');
    const linkEl = card.querySelector('a.product-detail-link[href*="product-"]') || card.querySelector('a[href*="product-"]');
    const imgEl = card.querySelector('.product-image-link img, .lip-images img, .face-images img, .eye-images img, .women-images img, .men-images img, img');
    const href = linkEl ? (linkEl.getAttribute('href') || '') : '';
    const id = getProductIdFromHref(href) || (nameEl ? nameEl.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-') : 'product');
    const name = nameEl ? nameEl.textContent.trim() : '';
    const priceNum = parsePrice(priceEl ? priceEl.textContent : '');
    const priceText = priceEl ? priceEl.textContent.trim() : formatPrice(priceNum);
    const image = imgEl ? (imgEl.getAttribute('src') || '') : '';
    const page = href || (id + '.html');
    const section = card.closest('section');
    const sectionId = section ? (section.id || '') : '';
    let category = 'Makeup';
    if (/fregrance|fragrance|women|men/i.test(sectionId) || card.querySelector('.women-images, .men-images, .women-fregrance-image, .men-fregrance-image')) category = 'Fragrance';
    return { id, name, priceNum, priceText, image, page, category };
  }
  function getCatalogFromHome() {
    const cards = Array.from(document.querySelectorAll('.product-card'));
    const map = new Map();
    cards.forEach(card => {
      const p = getCardProductData(card);
      if (p && p.id && p.name && !map.has(p.id)) map.set(p.id, p);
    });
    return Array.from(map.values());
  }

  
  function isFavorite(id) { return getFavorites().some(item => item.id === id); }
  function toggleFavorite(product) {
    if (!product || !product.id) return false;
    const favs = getFavorites();
    const idx = favs.findIndex(item => item.id === product.id);
    if (idx >= 0) {
      favs.splice(idx, 1);
      saveFavorites(favs);
      return false;
    }
    favs.push({ id: product.id, name: product.name, priceNum: product.priceNum, priceText: product.priceText || formatPrice(product.priceNum || 0), image: product.image, page: product.page, category: product.category || '' });
    saveFavorites(favs);
    return true;
  }
  function syncFavoriteButtons() {
    document.querySelectorAll('.favorite-btn[data-product-id], .detail-favorite-btn[data-product-id]').forEach(btn => {
      const id = btn.dataset.productId;
      const active = isFavorite(id);
      btn.classList.toggle('is-favorited', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.setAttribute('aria-label', active ? 'Remove from favorites' : 'Add to favorites');
      if (btn.classList.contains('detail-favorite-btn')) {
        btn.textContent = active ? '♥ Saved to Favorites' : '♡ Add to Favorites';
      } else {
        btn.textContent = active ? '♥' : '♡';
      }
    });
  }
  function ensureFavoriteButtons() {
    document.querySelectorAll('.product-card').forEach(card => {
      if (card.querySelector('.favorite-btn')) return;
      const product = getCardProductData(card);
      if (!product || !product.id) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'favorite-btn';
      btn.dataset.productId = product.id;
      btn.dataset.favoriteToggle = 'true';
      btn.textContent = '♡';
      card.appendChild(btn);
    });
    const detailTitle = document.querySelector('.detail-title');
    const detailPrice = document.querySelector('.detail-price');
    const detailImg = document.querySelector('.detail-main-images img.detail-main-view');
    const detailAddCart = document.querySelector('.add-cart.detail-add-cart') || document.querySelector('.detail-add-cart');
    const detailBtnTarget = document.querySelector('.product-info') || (detailAddCart ? detailAddCart.parentElement : null) || (detailTitle ? detailTitle.parentElement : null);
    if (detailBtnTarget && detailTitle && !document.querySelector('.detail-favorite-btn')) {
      const page = getCurrentPageName();
      const id = getProductIdFromHref(page) || page.replace(/\.html$/i,'');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'detail-favorite-btn';
      btn.dataset.productId = id;
      btn.dataset.favoriteToggle = 'true';
      btn.dataset.productName = detailTitle.textContent.trim();
      btn.dataset.productPrice = detailPrice ? detailPrice.textContent.trim() : '';
      btn.dataset.productImage = detailImg ? (detailImg.getAttribute('src') || '') : '';
      btn.dataset.productPage = page;
      btn.textContent = '♡ Add to Favorites';
      const addCart = detailBtnTarget.querySelector('.detail-add-cart') || detailAddCart;
      if (addCart && addCart.parentElement) addCart.insertAdjacentElement('afterend', btn);
      else detailBtnTarget.appendChild(btn);
    }
    syncFavoriteButtons();
  }
  function initFavoritesDelegation() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-favorite-toggle="true"]');
      if (!btn) return;
      e.preventDefault();
      const id = btn.dataset.productId;
      let product = null;
      const card = btn.closest('.product-card');
      if (card) {
        product = getCardProductData(card);
      } else {
        product = {
          id: id,
          name: btn.dataset.productName || document.querySelector('.detail-title')?.textContent.trim() || '',
          priceNum: parsePrice(btn.dataset.productPrice || document.querySelector('.detail-price')?.textContent || ''),
          priceText: btn.dataset.productPrice || document.querySelector('.detail-price')?.textContent.trim() || '',
          image: btn.dataset.productImage || document.querySelector('.detail-main-images img.detail-main-view')?.getAttribute('src') || '',
          page: btn.dataset.productPage || getCurrentPageName(),
          category: (document.querySelector('.eyebrow')?.textContent || '').includes('Fragrance') ? 'Fragrance' : 'Makeup'
        };
      }
      if (!product || !product.id) return;
      const nowFav = toggleFavorite(product);
      syncFavoriteButtons();
      updateAllNavbars();
      showToast(nowFav ? 'Saved to favorites.' : 'Removed from favorites.', 'success');
      if (document.getElementById('favorites-root')) renderFavoritesPage();
    });
  }
  function renderFavoritesPage() {
    const root = document.getElementById('favorites-root');
    if (!root) return;
    const favs = getFavorites();
    root.innerHTML = '';
    if (!favs.length) {
      root.innerHTML = '<div class="cart-empty-state favorites-empty"><p class="eyebrow">YOUR FAVORITES</p><h2 class="cart-empty-title">No favorites yet</h2><p class="cart-empty-copy">Save the YSL Beauty pieces you love and find them here anytime.</p><a class="btn btn-gold" href="index.html#makeup">Discover Products</a></div>';
      return;
    }
    const grid = document.createElement('div');
    grid.className = 'favorites-page-grid';
    const fragment = document.createDocumentFragment();
    favs.forEach(item => {
      const card = document.createElement('article');
      card.className = 'product-card favorite-card';
      card.innerHTML = '<button type="button" class="favorite-btn is-favorited" data-favorite-toggle="true" data-product-id="' + escapeHTML(item.id) + '" aria-label="Remove from favorites" aria-pressed="true">♥</button>' +
        '<a class="product-detail-link product-image-link" href="' + escapeHTML(item.page || (item.id + '.html')) + '" aria-label="View ' + escapeHTML(item.name || '') + '">' +
        '<div class="lip-images"><img src="' + escapeHTML(item.image || '') + '" class="lip-shade-image shade-image-1" alt="' + escapeHTML(item.name || 'Product') + '" style="display:block;opacity:1;position:relative;"></div></a>' +
        '<div class="card-body"><h5 class="card-title"><a class="product-detail-link" href="' + escapeHTML(item.page || (item.id + '.html')) + '">' + escapeHTML(item.name || '') + '</a></h5>' +
        '<p class="card-text">' + escapeHTML(item.priceText || formatPrice(item.priceNum || 0)) + '</p></div>' +
        '<a class="add-cart" href="cart.html">ADD TO CART</a>';
      const favBtn = card.querySelector('.favorite-btn');
      favBtn.dataset.productName = item.name || '';
      favBtn.dataset.productPrice = item.priceText || formatPrice(item.priceNum || 0);
      favBtn.dataset.productImage = item.image || '';
      favBtn.dataset.productPage = item.page || (item.id + '.html');
      fragment.appendChild(card);
    });
    grid.appendChild(fragment);
    root.appendChild(grid);
  }


  
  function initBackToTop() {
    if (document.querySelector('.back-to-top-btn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'back-to-top-btn';
    btn.setAttribute('aria-label', 'Back to top');
    btn.textContent = '↑';
    document.body.appendChild(btn);

    function toggleBtn() {
      const show = window.scrollY > 400;
      btn.classList.toggle('show', show);
      btn.style.display = show ? 'flex' : 'none';
    }
    window.addEventListener('scroll', toggleBtn, { passive: true });
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    toggleBtn();
  }

 
  function initShopSearch() {
    const searchInput = document.getElementById('product-search');
    const clearBtn = document.getElementById('search-clear-btn');
    const resultsMsg = document.getElementById('search-results-msg');
    if (!searchInput) return;

    function normalize(text) { return String(text || '').toLowerCase().trim(); }

    function applyFilters() {
      const query = normalize(searchInput ? searchInput.value : '');
      const cards = Array.from(document.querySelectorAll('#makeup .product-card, #lip .product-card, #face .product-card, #eye .product-card, #fregrance .product-card, #women .product-card, #men .product-card'));
      let visibleCount = 0;
      cards.forEach(card => {
        const data = getCardProductData(card);
        const name = normalize(data?.name || card.querySelector('.card-title')?.textContent);
        const show = !query || name.includes(query);
        card.style.display = show ? '' : 'none';
        if (show) visibleCount++;
      });

  
      document.querySelectorAll('#makeup, #lip, #face, #eye, #fregrance, #women, #men, .fregrance-section').forEach(section => {
        if (!(section instanceof HTMLElement)) return;
        const sectionCards = Array.from(section.querySelectorAll('.product-card'));
        if (!sectionCards.length) return;
        const anyVisible = sectionCards.some(c => c.style.display !== 'none');
        // Don't hide the main makeup/fregrance container aggressively; hide sub-sections.
        if (section.id === 'lip' || section.id === 'face' || section.id === 'eye' || section.id === 'women' || section.id === 'men') {
          section.style.display = anyVisible ? '' : 'none';
        }
      });

      if (resultsMsg) {
        if (!query) {
          resultsMsg.textContent = '';
        } else if (visibleCount === 0) {
          resultsMsg.textContent = 'No products match your search. Try a different name.';
        } else {
          resultsMsg.textContent = `Showing ${visibleCount} product${visibleCount === 1 ? '' : 's'}.`;
        }
      }
      if (clearBtn && searchInput) {
        clearBtn.classList.toggle('show', searchInput.value.length > 0);
      }
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
      
        if (e.target) applyFilters();
      });
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          searchInput.value = '';
          applyFilters();
          searchInput.blur();
        }
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        applyFilters();
        searchInput.focus();
      });
    }

    applyFilters();
  }

  function ensureQuickViewModal() {
    let overlay = document.getElementById('quick-view-overlay');
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'quick-view-overlay';
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="quick-view-modal" role="dialog" aria-modal="true" aria-label="Product quick view">
        <button type="button" class="quick-view-close" id="quick-view-close" aria-label="Close quick view">&times;</button>
        <div class="quick-view-layout">
          <div class="quick-view-media"><img id="quick-view-image" src="" alt="" /></div>
          <div class="quick-view-body">
            <p class="eyebrow" id="quick-view-category">YSL BEAUTY</p>
            <h2 class="detail-title" id="quick-view-title"></h2>
            <p class="detail-price" id="quick-view-price"></p>
            <p class="quick-view-desc" id="quick-view-desc"></p>
            <p class="cart-item-shade" id="quick-view-shade" style="display:none;"></p>
            <div class="quick-view-actions">
              <a class="btn btn-gold" id="quick-view-link" href="#">View Full Details</a>
              <button type="button" class="quick-view-btn" id="quick-view-fav" style="width:auto;padding:10px 16px;">♡ Favorite</button>
            </div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    return overlay;
  }
  function openQuickView(product) {
    const overlay = ensureQuickViewModal();
    const img = document.getElementById('quick-view-image');
    const title = document.getElementById('quick-view-title');
    const price = document.getElementById('quick-view-price');
    const desc = document.getElementById('quick-view-desc');
    const link = document.getElementById('quick-view-link');
    const cat = document.getElementById('quick-view-category');
    const shade = document.getElementById('quick-view-shade');
    const favBtn = document.getElementById('quick-view-fav');
    if (img) { img.src = product.image || ''; img.alt = product.name || 'Product'; }
    if (title) title.textContent = product.name || '';
    if (price) price.textContent = product.priceText || formatPrice(product.priceNum || 0);
    if (desc) desc.textContent = product.description || 'A luxury YSL Beauty piece crafted for bold expression. Open the full product page for details and shade selection.';
    if (link) link.href = product.page || '#';
    if (cat) cat.textContent = product.category || 'YSL Beauty';
    const shades = product.shades || [];
    if (shade) {
      if (shades.length) { shade.style.display = 'block'; shade.textContent = 'Available options: ' + shades.join(', '); }
      else { shade.style.display = 'none'; shade.textContent = ''; }
    }
    if (favBtn) {
      favBtn.dataset.productId = product.id || '';
      favBtn.dataset.favoriteToggle = 'true';
      favBtn.dataset.productName = product.name || '';
      favBtn.dataset.productPrice = product.priceText || formatPrice(product.priceNum || 0);
      favBtn.dataset.productImage = product.image || '';
      favBtn.dataset.productPage = product.page || '';
      const active = isFavorite(product.id);
      favBtn.classList.toggle('is-favorited', active);
      favBtn.textContent = active ? '♥ Saved' : '♡ Favorite';
    }
    overlay.classList.add('show');
    overlay.style.display = 'flex';
    document.body.classList.add('modal-open');
  }
  function closeQuickView() {
    const overlay = document.getElementById('quick-view-overlay');
    if (!overlay) return;
    overlay.classList.remove('show');
    overlay.style.display = 'none';
    document.body.classList.remove('modal-open');
  }
  function initQuickView() {
    ensureQuickViewModal();
   
    document.querySelectorAll('.product-card').forEach(card => {
      if (card.querySelector('.quick-view-btn')) return;
      const product = getCardProductData(card);
      if (!product || !product.id) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quick-view-btn';
      btn.dataset.quickView = 'true';
      btn.dataset.productId = product.id;
      btn.textContent = 'QUICK VIEW';
      const cartBtn = card.querySelector('.add-cart');
      if (cartBtn) cartBtn.insertAdjacentElement('beforebegin', btn);
      else card.appendChild(btn);
    });

    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('#quick-view-close');
      if (closeBtn) { closeQuickView(); return; }
      const overlay = document.getElementById('quick-view-overlay');
      if (overlay && e.target === overlay) { closeQuickView(); return; }
      const qv = e.target.closest('[data-quick-view="true"]');
      if (!qv) return;
      e.preventDefault();
      const card = qv.closest('.product-card');
      const product = card ? getCardProductData(card) : null;
      if (!product) return;
      
      const shadeLabels = card ? Array.from(card.querySelectorAll('.shade')).map((s, i) => `Shade ${i + 1}`).filter((_, i) => i < 5) : [];
      const uniqueShades = shadeLabels.length ? shadeLabels : [];
      product.shades = uniqueShades;
      
      product.description = product.category === 'Fragrance'
        ? 'A signature YSL fragrance from the existing collection. View the full product page for the complete presentation.'
        : 'A YSL Beauty makeup essential from the existing collection. View the full product page for shades and details.';
      openQuickView(product);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeQuickView();
    });
  }

 
  function trackRecentlyViewed() {
    const titleEl = document.querySelector('.detail-title');
    const priceEl = document.querySelector('.detail-price');
    const imgEl = document.querySelector('.detail-main-images img.detail-main-view');
    if (!titleEl || !priceEl) return;
    const page = getCurrentPageName();
    const id = getProductIdFromHref(page) || page.replace(/\.html$/i,'');
    if (!id.startsWith('product-')) return;
    const item = {
      id,
      name: titleEl.textContent.trim(),
      priceNum: parsePrice(priceEl.textContent),
      priceText: priceEl.textContent.trim(),
      image: imgEl ? (imgEl.getAttribute('src') || '') : '',
      page
    };
    let items = getRecentlyViewed().filter(x => x && x.id !== id);
    items.unshift(item);
    if (items.length > 8) items = items.slice(0, 8);
    saveRecentlyViewed(items);
  }
  function renderRecentlyViewed() {
    const root = document.getElementById('recently-viewed-root');
    if (!root) return;
    const items = getRecentlyViewed().slice(0, 8);
    root.innerHTML = '';
    if (!items.length) {
      root.innerHTML = '<p class="cart-empty-copy">No recently viewed products yet. Explore the collection to see them here.</p>';
      return;
    }
    const grid = document.createElement('div');
    grid.className = 'recently-viewed-grid';
    const fragment = document.createDocumentFragment();
    items.forEach(item => {
      const card = document.createElement('article');
      card.className = 'product-card';
      card.innerHTML = `
        <button type="button" class="favorite-btn ${isFavorite(item.id) ? 'is-favorited' : ''}" data-favorite-toggle="true" data-product-id="${escapeHTML(item.id)}" aria-label="${isFavorite(item.id) ? 'Remove from favorites' : 'Add to favorites'}" aria-pressed="${isFavorite(item.id) ? 'true' : 'false'}">${isFavorite(item.id) ? '♥' : '♡'}</button>
        <a class="product-detail-link product-image-link" href="${escapeHTML(item.page)}" aria-label="View ${escapeHTML(item.name)}">
          <div class="lip-images"><img src="${escapeHTML(item.image || '')}" class="lip-shade-image shade-image-1" alt="${escapeHTML(item.name || '')}" style="display:block;opacity:1;position:relative;"></div>
        </a>
        <div class="card-body">
          <h5 class="card-title"><a class="product-detail-link" href="${escapeHTML(item.page)}">${escapeHTML(item.name)}</a></h5>
          <p class="card-text">${escapeHTML(item.priceText || formatPrice(item.priceNum || 0))}</p>
        </div>
        <button type="button" class="quick-view-btn" data-quick-view="true" data-product-id="${escapeHTML(item.id)}">QUICK VIEW</button>
        <a class="add-cart" href="cart.html">ADD TO CART</a>`;
      const favBtn = card.querySelector('.favorite-btn');
      favBtn.dataset.productName = item.name || '';
      favBtn.dataset.productPrice = item.priceText || formatPrice(item.priceNum || 0);
      favBtn.dataset.productImage = item.image || '';
      favBtn.dataset.productPage = item.page || '';
      fragment.appendChild(card);
    });
    grid.appendChild(fragment);
    root.appendChild(grid);
  }

  function renderRecentlyAdded() {
    const root = document.getElementById('recently-added-root');
    if (!root) return;
    const catalog = getCatalogFromHome();
    if (!catalog.length) return;
   
    const items = catalog
      .slice()
      .sort((a,b) => {
        const na = parseInt((a.id.match(/(\d+)/)||[])[1] || '0', 10);
        const nb = parseInt((b.id.match(/(\d+)/)||[])[1] || '0', 10);
        return nb - na;
      })
      .slice(0, 8);
    root.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'recently-added-grid';
    const fragment = document.createDocumentFragment();
    items.forEach(item => {
      const card = document.createElement('article');
      card.className = 'product-card';
      card.innerHTML = `
        <button type="button" class="favorite-btn ${isFavorite(item.id) ? 'is-favorited' : ''}" data-favorite-toggle="true" data-product-id="${escapeHTML(item.id)}" aria-label="${isFavorite(item.id) ? 'Remove from favorites' : 'Add to favorites'}" aria-pressed="${isFavorite(item.id) ? 'true' : 'false'}">${isFavorite(item.id) ? '♥' : '♡'}</button>
        <a class="product-detail-link product-image-link" href="${escapeHTML(item.page)}" aria-label="View ${escapeHTML(item.name)}">
          <div class="lip-images"><img src="${escapeHTML(item.image || '')}" class="lip-shade-image shade-image-1" alt="${escapeHTML(item.name || '')}" style="display:block;opacity:1;position:relative;"></div>
        </a>
        <div class="card-body">
          <h5 class="card-title"><a class="product-detail-link" href="${escapeHTML(item.page)}">${escapeHTML(item.name)}</a></h5>
          <p class="card-text">${escapeHTML(item.priceText || formatPrice(item.priceNum || 0))}</p>
        </div>
        <button type="button" class="quick-view-btn" data-quick-view="true" data-product-id="${escapeHTML(item.id)}">QUICK VIEW</button>
        <a class="add-cart" href="cart.html">ADD TO CART</a>`;
      const favBtn = card.querySelector('.favorite-btn');
      favBtn.dataset.productName = item.name || '';
      favBtn.dataset.productPrice = item.priceText || formatPrice(item.priceNum || 0);
      favBtn.dataset.productImage = item.image || '';
      favBtn.dataset.productPage = item.page || '';
      fragment.appendChild(card);
    });
    grid.appendChild(fragment);
    root.appendChild(grid);
  }


  function getProductReviews(productId) {
    const map = getReviewsMap();
    const list = map[productId];
    return Array.isArray(list) ? list : [];
  }
  function saveProductReviews(productId, reviews) {
    const map = getReviewsMap();
    map[productId] = reviews;
    saveReviewsMap(map);
  }
  function renderReviews(productId) {
    const listEl = document.getElementById('reviews-list');
    const summaryEl = document.getElementById('reviews-summary');
    if (!listEl || !summaryEl) return;
    const reviews = getProductReviews(productId);
    listEl.innerHTML = '';
    if (!reviews.length) {
      summaryEl.textContent = 'No reviews yet. Be the first to share your thoughts.';
    } else {
      const avg = reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length;
      summaryEl.textContent = `Average rating: ${avg.toFixed(1)} / 5 (${reviews.length} review${reviews.length === 1 ? '' : 's'})`;
    }
    const fragment = document.createDocumentFragment();
    reviews.slice().reverse().forEach(r => {
      const card = document.createElement('div');
      card.className = 'review-card';
      const stars = '★'.repeat(Math.max(1, Math.min(5, Number(r.rating) || 0))) + '☆'.repeat(5 - Math.max(1, Math.min(5, Number(r.rating) || 0)));
      card.innerHTML = `<div class="review-stars" aria-label="Rating ${escapeHTML(String(r.rating))} out of 5">${stars}</div>
        <div class="review-meta">${escapeHTML(r.date || '')}</div>
        <p>${escapeHTML(r.text || '')}</p>`;
      fragment.appendChild(card);
    });
    listEl.appendChild(fragment);
  }
  function initReviews() {
    const form = document.getElementById('review-form');
    const mount = document.getElementById('reviews-section');
    if (!form || !mount) return;
    const page = getCurrentPageName();
    const productId = getProductIdFromHref(page) || page.replace(/\.html$/i, '');
    renderReviews(productId);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ratingEl = document.getElementById('review-rating');
      const textEl = document.getElementById('review-text');
      const msg = document.getElementById('review-message');
      const rating = Number(ratingEl ? ratingEl.value : 0);
      const text = String(textEl ? textEl.value : '').trim();
      if (!rating || rating < 1 || rating > 5) { setInlineMessage(msg, 'Please select a rating from 1 to 5.', 'error'); return; }
      if (!text) { setInlineMessage(msg, 'Please write a review before submitting.', 'error'); return; }
      if (text.length < 8) { setInlineMessage(msg, 'Please write a slightly longer review (at least 8 characters).', 'error'); return; }
      const reviews = getProductReviews(productId);
      reviews.push({ rating, text, date: new Date().toLocaleDateString() });
      saveProductReviews(productId, reviews);
      form.reset();
      setInlineMessage(msg, 'Thank you. Your review was saved on this device.', 'success');
      renderReviews(productId);
    });
  }


  function initFaqAccordion() {
    const container = document.getElementById('faq-list');
    if (!container) return;
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('.faq-question');
      if (!btn || !container.contains(btn)) return;
      const item = btn.parentElement;
      if (!item) return;
      const isOpen = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      const icon = btn.querySelector('.faq-icon');
      if (icon) icon.textContent = isOpen ? '−' : '+';
      // close others for clean accordion
      Array.from(container.children).forEach(child => {
        if (child !== item && child.classList.contains('is-open')) {
          child.classList.remove('is-open');
          const b = child.querySelector('.faq-question');
          const i = child.querySelector('.faq-icon');
          if (b) b.setAttribute('aria-expanded', 'false');
          if (i) i.textContent = '+';
        }
      });
    });

    container.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        Array.from(container.children).forEach(child => {
          child.classList.remove('is-open');
          const b = child.querySelector('.faq-question');
          const i = child.querySelector('.faq-icon');
          if (b) b.setAttribute('aria-expanded', 'false');
          if (i) i.textContent = '+';
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNavbarScroll();
    ensurePageLayout();
    ensureFooter();
    updateAllNavbars();
    ensureFavoriteButtons();
    initFavoritesDelegation();
    initQuickView();
    initShopSearch();
    initBackToTop();
    initFaqAccordion();
    renderRecentlyAdded();
    renderRecentlyViewed();
    initReviews();
    trackRecentlyViewed();
    initSignupPage();
    initLoginPage();
    initProductPage();
    initListingAddToCart();
    initCartPage();
    initCheckoutPage();
    initConfirmationPage();
    initContactForm();
    renderFavoritesPage();
    syncFavoriteButtons();

    const page = getCurrentPageName().toLowerCase();
    document.querySelectorAll('.nav-links a[href], .static-nav a[href]').forEach(a => {
      const href = (a.getAttribute('href') || '').toLowerCase();
      if (!href || href === '#') return;
      const hrefPage = href.split('#')[0].split('?')[0];
      if (hrefPage && hrefPage === page) { a.classList.add('is-current-page'); }
    });
  });
})();

