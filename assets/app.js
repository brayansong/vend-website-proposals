// VEND Marketplace — Shared Interactive Behavior (Cart, Filters, Store, Product, FAQ, Forms)
(function () {
  const DATA = window.VEND_DATA;
  if (!DATA) return;

  const CART_KEY = "vend_design_cart_v1";
  const fmtAUD = (n) => "$" + Number(n).toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // --- Cart State ---
  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); }
    catch { return []; }
  }
  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadges();
    renderCartDrawer();
  }
  function addToCart(productId, qty = 1) {
    const prod = DATA.products.find(p => p.id === productId);
    if (!prod) return;
    const cart = getCart();
    const existing = cart.find(i => i.id === productId);
    if (existing) existing.qty += qty;
    else cart.push({ id: prod.id, qty });
    saveCart(cart);
    showToast(`Added “${prod.name}” to your bag`);
  }
  function updateCartQty(productId, delta) {
    const cart = getCart();
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    item.qty += delta;
    const next = item.qty <= 0 ? cart.filter(i => i.id !== productId) : cart;
    saveCart(next);
    if (document.getElementById("cart-page-root")) renderCartPage();
  }
  function removeCartItem(productId) {
    saveCart(getCart().filter(i => i.id !== productId));
    if (document.getElementById("cart-page-root")) renderCartPage();
  }
  function updateCartBadges() {
    const count = getCart().reduce((s, i) => s + i.qty, 0);
    document.querySelectorAll("[data-cart-count]").forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? "inline-flex" : "none";
    });
  }

  // --- Toast ---
  function showToast(msg) {
    let t = document.getElementById("vend-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "vend-toast";
      t.className = "vend-toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // --- Cart Drawer (optional slide-over if present) ---
  function renderCartDrawer() {
    const body = document.getElementById("cart-drawer-body");
    const subtotalEl = document.getElementById("cart-drawer-subtotal");
    if (!body) return;
    const cart = getCart();
    if (!cart.length) {
      body.innerHTML = `<div class="empty-state"><p>Your bag is currently empty.</p><a href="shop.html" class="btn btn-primary">Explore the Marketplace</a></div>`;
      if (subtotalEl) subtotalEl.textContent = fmtAUD(0);
      return;
    }
    let total = 0;
    body.innerHTML = cart.map(item => {
      const p = DATA.products.find(x => x.id === item.id);
      if (!p) return "";
      total += p.price * item.qty;
      return `
        <div class="drawer-item">
          <img src="${p.image}" alt="${p.name}">
          <div class="drawer-item-info">
            <a href="product.html?id=${p.id}" class="drawer-item-title">${p.name}</a>
            <div class="drawer-item-meta">${p.brandName} · ${fmtAUD(p.price)}</div>
            <div class="qty-row">
              <button type="button" data-qty-dec="${p.id}" aria-label="Decrease">−</button>
              <span>${item.qty}</span>
              <button type="button" data-qty-inc="${p.id}" aria-label="Increase">+</button>
              <button type="button" class="link-remove" data-remove-item="${p.id}">Remove</button>
            </div>
          </div>
        </div>`;
    }).join("");
    if (subtotalEl) subtotalEl.textContent = fmtAUD(total);
  }

  // --- Product Card Template ---
  function productCardHTML(p) {
    const isModernEcom = /option-[45]\//.test(location.pathname);
    if (isModernEcom) {
      return `
      <article class="product-card">
        <div class="product-media">
          ${p.isNew ? '<span class="badge-new">New</span>' : ''}
          <a href="product.html?id=${p.id}"><img src="${p.image}" alt="${p.name}"></a>
          <button type="button" class="quick-add-btn" data-add-cart="${p.id}">+ Quick Add</button>
        </div>
        <div class="product-body">
          <div class="product-meta"><a href="store.html?brand=${p.brand}" class="product-brand">${p.brandName}</a><span>${p.categoryName}</span></div>
          <h3 class="product-title"><a href="product.html?id=${p.id}">${p.name}</a></h3>
          <div class="product-footer">
            <span class="product-price">${fmtAUD(p.price)} <small>AUD</small></span>
          </div>
        </div>
      </article>`;
    }
    return `
      <article class="product-card">
        <a href="product.html?id=${p.id}" class="product-media">
          ${p.isNew ? '<span class="badge-new">New</span>' : ''}
          <img src="${p.image}" alt="${p.name}">
        </a>
        <div class="product-body">
          <div class="product-meta">
            <a href="store.html?brand=${p.brand}" class="product-brand">${p.brandName}</a>
            <span class="product-cat">${p.categoryName}</span>
          </div>
          <h3 class="product-title"><a href="product.html?id=${p.id}">${p.name}</a></h3>
          <div class="product-footer">
            <span class="product-price">${fmtAUD(p.price)} <small>AUD</small></span>
            <button type="button" class="btn-add" data-add-cart="${p.id}">Add to cart</button>
          </div>
        </div>
      </article>`;
  }

  // --- Shop Page (Filters, Price, Sort, Search, Pagination) ---
  function initShopPage() {
    const grid = document.getElementById("shop-grid");
    if (!grid) return;

    const params = new URLSearchParams(location.search);
    const initialCat = params.get("category") || "";
    const initialSearch = params.get("q") || "";

    const catList = document.getElementById("filter-categories");
    const searchInput = document.getElementById("shop-search");
    const sortSelect = document.getElementById("shop-sort");
    const minInput = document.getElementById("price-min");
    const maxInput = document.getElementById("price-max");
    const countEl = document.getElementById("shop-count");
    const clearBtn = document.getElementById("clear-filters");

    if (searchInput && initialSearch) searchInput.value = initialSearch;

    if (catList) {
      catList.innerHTML = DATA.categories.filter(c => c.count > 0).map(c => `
        <label class="check-item">
          <input type="checkbox" name="cat" value="${c.slug}" ${initialCat === c.slug ? "checked" : ""}>
          <span>${c.name}</span>
          <span class="muted">${c.count}</span>
        </label>`).join("");
    }

    function render() {
      const checkedCats = [...document.querySelectorAll('input[name="cat"]:checked')].map(i => i.value);
      const q = (searchInput?.value || "").trim().toLowerCase();
      const min = parseFloat(minInput?.value);
      const max = parseFloat(maxInput?.value);
      const sort = sortSelect?.value || "newest";

      let list = DATA.products.filter(p => {
        if (checkedCats.length && !checkedCats.includes(p.category)) return false;
        if (q && !(p.name.toLowerCase().includes(q) || p.brandName.toLowerCase().includes(q) || p.categoryName.toLowerCase().includes(q))) return false;
        if (!isNaN(min) && p.price < min) return false;
        if (!isNaN(max) && p.price > max) return false;
        return true;
      });

      if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
      else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
      else if (sort === "popularity") list.sort((a, b) => b.popularity - a.popularity);
      else if (sort === "rating") list.sort((a, b) => b.rating - a.rating);

      if (countEl) countEl.textContent = `Showing ${list.length} of ${DATA.products.length} products`;
      grid.innerHTML = list.length
        ? list.map(productCardHTML).join("")
        : `<div class="empty-state"><p>No products match your current filters.</p><button type="button" class="btn btn-secondary" id="reset-empty">Clear Filters</button></div>`;
      const resetEmpty = document.getElementById("reset-empty");
      if (resetEmpty) resetEmpty.addEventListener("click", resetAll);
    }

    function resetAll() {
      document.querySelectorAll('input[name="cat"]').forEach(i => i.checked = false);
      if (searchInput) searchInput.value = "";
      if (minInput) minInput.value = "";
      if (maxInput) maxInput.value = "";
      if (sortSelect) sortSelect.value = "newest";
      render();
    }

    catList?.addEventListener("change", render);
    searchInput?.addEventListener("input", render);
    sortSelect?.addEventListener("change", render);
    document.getElementById("apply-price")?.addEventListener("click", render);
    clearBtn?.addEventListener("click", resetAll);
    render();
  }

  // --- New Arrivals Page ---
  function initNewArrivalsPage() {
    const grid = document.getElementById("arrivals-grid");
    if (!grid) return;
    const btn = document.getElementById("load-more-arrivals");
    let shown = 8;
    function render() {
      const items = DATA.products.slice(0, shown);
      grid.innerHTML = items.map(productCardHTML).join("");
      if (btn) btn.style.display = shown >= DATA.products.length ? "none" : "inline-flex";
    }
    btn?.addEventListener("click", () => { shown = DATA.products.length; render(); });
    render();
  }

  // --- Categories Page (Search + A-Z) ---
  function initCategoriesPage() {
    const grid = document.getElementById("categories-grid");
    if (!grid) return;
    const search = document.getElementById("cat-search");
    const alphaWrap = document.getElementById("cat-alpha");
    let activeLetter = "ALL";

    if (alphaWrap) {
      const letters = ["ALL", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")];
      alphaWrap.innerHTML = letters.map(l => `<button type="button" class="alpha-btn ${l === "ALL" ? "active" : ""}" data-letter="${l}">${l}</button>`).join("");
      alphaWrap.addEventListener("click", (e) => {
        const b = e.target.closest("[data-letter]");
        if (!b) return;
        activeLetter = b.dataset.letter;
        alphaWrap.querySelectorAll(".alpha-btn").forEach(x => x.classList.toggle("active", x === b));
        render();
      });
    }

    function render() {
      const q = (search?.value || "").trim().toLowerCase();
      const list = DATA.categories.filter(c => {
        if (activeLetter !== "ALL" && !c.name.toUpperCase().startsWith(activeLetter)) return false;
        if (q && !c.name.toLowerCase().includes(q) && !c.desc.toLowerCase().includes(q)) return false;
        return true;
      });
      grid.innerHTML = list.length ? list.map(c => `
        <a href="shop.html?category=${c.slug}" class="category-card">
          <div class="category-media"><img src="${c.image}" alt="${c.name}" loading="lazy"></div>
          <div class="category-body">
            <div class="category-head">
              <h3>${c.name}</h3>
              <span class="cat-count">${c.count} ${c.count === 1 ? "item" : "items"}</span>
            </div>
            <p>${c.desc}</p>
            ${c.sub.length ? `<div class="cat-sub">Includes: ${c.sub.join(", ")}</div>` : ""}
            <span class="text-link">Explore category →</span>
          </div>
        </a>`).join("") : `<div class="empty-state"><p>No categories found matching that filter.</p></div>`;
    }
    search?.addEventListener("input", render);
    render();
  }

  // --- Vendor Store Page (Properly Filtered by Brand!) ---
  function initStorePage() {
    const root = document.getElementById("store-page-root");
    if (!root) return;
    const params = new URLSearchParams(location.search);
    const slug = params.get("brand") || "vend-store";
    const brand = DATA.brands.find(b => b.slug === slug) || DATA.brands[0];
    const items = DATA.products.filter(p => p.brand === brand.slug);

    document.title = `${brand.name} — VEND Marketplace`;
    const nameEl = document.getElementById("store-name");
    const bioEl = document.getElementById("store-bio");
    const initEl = document.getElementById("store-initials");
    const metaEl = document.getElementById("store-meta");
    const grid = document.getElementById("store-products-grid");

    if (nameEl) nameEl.textContent = brand.name;
    if (bioEl) bioEl.textContent = brand.bio;
    if (initEl) initEl.textContent = brand.initials;
    if (metaEl) metaEl.innerHTML = `<span>${items.length} ${items.length === 1 ? "Product" : "Products"} Listed</span><span>${brand.email}</span><span>${brand.phone}</span>`;
    if (grid) {
      grid.innerHTML = items.length
        ? items.map(productCardHTML).join("")
        : `<div class="empty-state"><p>${brand.name} hasn't listed online products yet. Explore more independent makers in our marketplace.</p><a href="shop.html" class="btn btn-primary">Shop All Products</a></div>`;
    }
  }

  // --- Product Detail Page ---
  function initProductPage() {
    const root = document.getElementById("product-page-root");
    if (!root) return;
    const params = new URLSearchParams(location.search);
    const id = params.get("id") || DATA.products[0].id;
    const p = DATA.products.find(x => x.id === id) || DATA.products[0];

    document.title = `${p.name} — VEND Marketplace`;
    document.getElementById("pd-breadcrumb").innerHTML = `<a href="index.html">Home</a> <span>/</span> <a href="shop.html?category=${p.category}">${p.categoryName}</a> <span>/</span> <span>${p.name}</span>`;
    document.getElementById("pd-image").src = p.image;
    document.getElementById("pd-image").alt = p.name;
    document.getElementById("pd-brand").innerHTML = `<a href="store.html?brand=${p.brand}">${p.brandName}</a>`;
    document.getElementById("pd-title").textContent = p.name;
    document.getElementById("pd-price").innerHTML = `${fmtAUD(p.price)} <small>AUD · Incl. GST where applicable</small>`;
    document.getElementById("pd-desc").textContent = p.desc;
    document.getElementById("pd-tab-desc").textContent = p.desc + " Shipped directly by " + p.brandName + " after VEND order confirmation.";

    let qty = 1;
    const qtyVal = document.getElementById("pd-qty");
    document.getElementById("pd-dec")?.addEventListener("click", () => { if (qty > 1) { qty--; qtyVal.textContent = qty; } });
    document.getElementById("pd-inc")?.addEventListener("click", () => { qty++; qtyVal.textContent = qty; });
    document.getElementById("pd-add")?.addEventListener("click", () => addToCart(p.id, qty));

    const related = DATA.products.filter(x => x.id !== p.id).slice(0, 4);
    const relGrid = document.getElementById("pd-related");
    if (relGrid) relGrid.innerHTML = related.map(productCardHTML).join("");
  }

  // --- Cart Page ---
  function renderCartPage() {
    const root = document.getElementById("cart-page-root");
    if (!root) return;
    const cart = getCart();
    if (!cart.length) {
      root.innerHTML = `
        <div class="empty-state large">
          <h2>Your shopping bag is empty</h2>
          <p>Explore handmade pieces, local art and independent Australian brands across VEND Marketplace.</p>
          <a href="shop.html" class="btn btn-primary">Continue Shopping</a>
        </div>`;
      return;
    }
    let subtotal = 0;
    const rows = cart.map(item => {
      const p = DATA.products.find(x => x.id === item.id);
      if (!p) return "";
      const line = p.price * item.qty;
      subtotal += line;
      return `
        <div class="cart-row">
          <img src="${p.image}" alt="${p.name}">
          <div class="cart-row-info">
            <a href="product.html?id=${p.id}" class="cart-row-title">${p.name}</a>
            <div class="muted">Sold by <a href="store.html?brand=${p.brand}">${p.brandName}</a> · ${p.categoryName}</div>
            <div class="cart-row-unit">${fmtAUD(p.price)} AUD</div>
          </div>
          <div class="qty-row">
            <button type="button" data-qty-dec="${p.id}">−</button>
            <span>${item.qty}</span>
            <button type="button" data-qty-inc="${p.id}">+</button>
          </div>
          <div class="cart-row-total">${fmtAUD(line)}</div>
          <button type="button" class="link-remove" data-remove-item="${p.id}">Remove</button>
        </div>`;
    }).join("");

    root.innerHTML = `
      <div class="cart-layout">
        <div class="cart-items">${rows}</div>
        <aside class="cart-summary">
          <h3>Order Summary</h3>
          <div class="summary-line"><span>Items (${cart.reduce((s,i)=>s+i.qty,0)})</span><span>${fmtAUD(subtotal)}</span></div>
          <div class="summary-line"><span>Shipping</span><span class="muted">Calculated by vendor</span></div>
          <div class="summary-total"><span>Estimated Total</span><span>${fmtAUD(subtotal)} AUD</span></div>
          <p class="summary-note">Orders from multiple independent makers may arrive in separate parcels.</p>
          <button type="button" class="btn btn-primary full-width" id="demo-checkout-btn">Proceed to Checkout</button>
          <a href="shop.html" class="btn btn-secondary full-width">Continue Shopping</a>
        </aside>
      </div>`;

    document.getElementById("demo-checkout-btn")?.addEventListener("click", () => {
      showToast("Design preview: Checkout flow ready for WooCommerce integration.");
    });
  }

  // --- FAQ Page ---
  function initFaqPage() {
    const listEl = document.getElementById("faq-list");
    if (!listEl) return;
    const tabs = document.getElementById("faq-tabs");
    let activeCat = "all";

    function render() {
      const items = activeCat === "all" ? DATA.faqs : DATA.faqs.filter(f => f.cat === activeCat);
      listEl.innerHTML = items.map((f, idx) => `
        <details class="faq-item" ${idx === 0 ? "open" : ""}>
          <summary><span>${f.q}</span><span class="faq-tag">${f.catLabel}</span></summary>
          <div class="faq-answer"><p>${f.a}</p></div>
        </details>`).join("");
    }

    tabs?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-faq-cat]");
      if (!btn) return;
      activeCat = btn.dataset.faqCat;
      tabs.querySelectorAll("[data-faq-cat]").forEach(b => b.classList.toggle("active", b === btn));
      render();
    });
    render();
  }

  // --- Global Event Delegation ---
  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add-cart]");
    if (addBtn) { addToCart(addBtn.dataset.addCart, 1); return; }

    const dec = e.target.closest("[data-qty-dec]");
    if (dec) { updateCartQty(dec.dataset.qtyDec, -1); return; }

    const inc = e.target.closest("[data-qty-inc]");
    if (inc) { updateCartQty(inc.dataset.qtyInc, 1); return; }

    const rem = e.target.closest("[data-remove-item]");
    if (rem) { removeCartItem(rem.dataset.removeItem); return; }

    // Tabs (Product / Account)
    const tabBtn = e.target.closest("[data-tab-target]");
    if (tabBtn) {
      const group = tabBtn.closest("[data-tab-group]");
      if (group) {
        group.querySelectorAll("[data-tab-target]").forEach(b => b.classList.toggle("active", b === tabBtn));
        group.querySelectorAll("[data-tab-panel]").forEach(p => p.classList.toggle("active", p.dataset.tabPanel === tabBtn.dataset.tabTarget));
      }
      return;
    }

    // Drawer open/close
    if (e.target.closest("[data-open-drawer]")) {
      e.preventDefault();
      document.getElementById("cart-drawer")?.classList.add("open");
      return;
    }
    if (e.target.closest("[data-close-drawer]") || e.target.id === "cart-drawer") {
      document.getElementById("cart-drawer")?.classList.remove("open");
      return;
    }

    // Mobile Nav
    if (e.target.closest("[data-menu-toggle]")) {
      document.getElementById("mobile-nav")?.classList.toggle("open");
      return;
    }

    // Search Drawer Toggle (Option 5)
    if (e.target.closest("[data-search-toggle]")) {
      const sd = document.getElementById("search-drawer");
      if (sd) {
        sd.classList.toggle("open");
        if (sd.classList.contains("open")) sd.querySelector("input")?.focus();
      }
      return;
    }
  });

  // --- Demo Forms ---
  document.querySelectorAll("form[data-demo-form]").forEach(form => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = form.dataset.demoForm || "Thanks — your submission has been received.";
      showToast(msg);
      form.reset();
    });
  });

  // Store URL live preview on vendor-register.html
  const storeInput = document.getElementById("vendor-store-name");
  const storePreview = document.getElementById("vendor-store-preview");
  if (storeInput && storePreview) {
    storeInput.addEventListener("input", () => {
      const slug = storeInput.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "your-store";
      storePreview.textContent = `vendmarketplace.com.au/store/${slug}`;
    });
  }

  // --- Floating Design Switcher (Switch between Option 1..5 on the exact same page!) ---
  function injectDesignSwitcher() {
    const path = location.pathname;
    const match = path.match(/option-([12345])\/([^/]+\.html)$/);
    if (!match) return;
    const currentOpt = match[1];
    const currentFile = match[2];
    const bar = document.createElement("div");
    bar.className = "design-switcher";
    bar.innerHTML = `
      <span class="ds-label">Version</span>
      <a href="../option-1/${currentFile}" class="${currentOpt === "1" ? "active" : ""}">V1 Classic</a>
      <a href="../option-2/${currentFile}" class="${currentOpt === "2" ? "active" : ""}">V2 Editorial</a>
      <a href="../option-3/${currentFile}" class="${currentOpt === "3" ? "active" : ""}">V3 Quick Shop</a>
      <a href="../option-4/${currentFile}" class="${currentOpt === "4" ? "active" : ""}">V4 Market Direct</a>
      <a href="../option-5/${currentFile}" class="${currentOpt === "5" ? "active" : ""}">V5 Pure Minimal</a>
      <a href="../index.html" class="ds-hub">All 5 ↗</a>
    `;
    document.body.appendChild(bar);
  }

  // --- Option 4 Homepage Quick Category Filter Pills ---
  function initHomeQuickFilter() {
    const pills = document.getElementById("home-quick-pills");
    const grid = document.getElementById("home-ecom-grid");
    if (!pills || !grid) return;
    function render(cat) {
      const items = (cat === "all" ? DATA.products : DATA.products.filter(p => p.category === cat)).slice(0, 8);
      grid.innerHTML = items.map(p => `
        <article class="product-card">
          <div class="product-media">
            ${p.isNew ? '<span class="badge-new">New</span>' : ''}
            <a href="product.html?id=${p.id}"><img src="${p.image}" alt="${p.name}" loading="lazy"></a>
            <button type="button" class="quick-add-btn" data-add-cart="${p.id}">+ Quick Add</button>
          </div>
          <div class="product-body">
            <div class="product-meta"><a href="store.html?brand=${p.brand}" class="product-brand">${p.brandName}</a></div>
            <h3 class="product-title"><a href="product.html?id=${p.id}">${p.name}</a></h3>
            <div class="product-footer">
              <span class="product-price">${fmtAUD(p.price)} <small>AUD</small></span>
            </div>
          </div>
        </article>`).join("");
    }
    pills.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-home-cat]");
      if (!btn) return;
      pills.querySelectorAll("[data-home-cat]").forEach(b => b.classList.toggle("active", b === btn));
      render(btn.dataset.homeCat);
    });
    render("all");
  }

  // --- Init ---
  updateCartBadges();
  renderCartDrawer();
  initShopPage();
  initNewArrivalsPage();
  initCategoriesPage();
  initStorePage();
  initProductPage();
  renderCartPage();
  initFaqPage();
  initHomeQuickFilter();
  injectDesignSwitcher();
})();
