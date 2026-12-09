/* =================================
   PRICEFINDER - JAVASCRIPT (v2)
   Requires catalog.js to be loaded first
   (it defines: products, STORES, CATEGORY_META)
================================= */


/* 1. HTML ELEMENTS */

const searchForm      = document.getElementById("searchForm");
const searchInput     = document.getElementById("searchInput");
const productGrid     = document.getElementById("productGrid");
const categoryButtons = document.querySelectorAll(".category-card");
const showAllButton   = document.getElementById("showAll");
const sortSelect      = document.getElementById("sortSelect");
const resultCount     = document.getElementById("resultCount");

const cartButton   = document.getElementById("cartButton");
const cartCountEl  = document.getElementById("cartCount");
const cartDrawer   = document.getElementById("cartDrawer");
const cartOverlay  = document.getElementById("cartOverlay");
const cartClose    = document.getElementById("cartClose");
const cartItemsEl  = document.getElementById("cartItems");
const cartFooter   = document.getElementById("cartFooter");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartDelivery = document.getElementById("cartDelivery");
const cartTotal    = document.getElementById("cartTotal");
const clearCartBtn = document.getElementById("clearCart");
const checkoutBtn  = document.getElementById("checkoutButton");
const toastEl      = document.getElementById("toast");


/* 2. EXTRA CONTROLS (created here, so index.html stays the same) */

// extra sort options
[
    ["newest", "Newest models first"],
    ["oldest", "Oldest models first"],
    ["stores", "Most stores"]
].forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    sortSelect.appendChild(option);
});

// store filter
const storeSelect = document.createElement("select");
storeSelect.id = "storeSelect";
storeSelect.className = "sort-select store-select";
storeSelect.setAttribute("aria-label", "Filter by store");
storeSelect.innerHTML =
    `<option value="">All stores</option>` +
    STORES.map(s => `<option value="${s.name}">${s.name}</option>`).join("");

document.querySelector(".heading-actions").prepend(storeSelect);

// "show more" button under the grid
const loadMoreWrap = document.createElement("div");
loadMoreWrap.className = "load-more-wrap";
loadMoreWrap.innerHTML = `<button class="load-more" id="loadMore" type="button">Show more</button>`;
productGrid.after(loadMoreWrap);

const loadMoreButton = document.getElementById("loadMore");


/* 3. STATE */

const PAGE_SIZE = 24;

const state = {
    query: "",
    category: "",
    store: "",
    sort: "default",
    visible: PAGE_SIZE
};

const CART_KEY = "pricefinder_cart_v2";

// cart item: { id: productId, store: "Noon", qty: 1 }
let cart = loadCart();


/* 4. HELPER FUNCTIONS */

function formatPrice(price) {
    return price.toLocaleString("en-AE");
}

function esc(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

const productById = new Map(products.map(p => [p.id, p]));

function getProduct(id) {
    return productById.get(id);
}

function getOffer(product, store) {
    return product.offers.find(o => o.store === store);
}

// Total cost of one offer = price + delivery
function getTotal(offer) {
    return offer.price + offer.delivery;
}

// BEST OFFER: in stock, lowest total (price + delivery), tie -> higher rating
function getBestOffer(product) {

    const available = product.offers.filter(o => o.inStock);

    if (available.length === 0) return null;

    return [...available].sort((a, b) => {
        const diff = getTotal(a) - getTotal(b);
        return diff !== 0 ? diff : b.rating - a.rating;
    })[0];
}

// Top rated among in-stock offers
function getTopRatedOffer(product) {

    const available = product.offers.filter(o => o.inStock);

    if (available.length === 0) return null;

    return [...available].sort((a, b) => b.rating - a.rating)[0];
}

// How much you save vs the most expensive in-stock offer
function getSavings(product) {

    const available = product.offers.filter(o => o.inStock);

    if (available.length < 2) return 0;

    const totals = available.map(getTotal);

    return Math.max(...totals) - Math.min(...totals);
}

function deliveryText(offer) {
    return offer.delivery === 0
        ? "Free delivery"
        : `+ AED ${formatPrice(offer.delivery)} delivery`;
}

function showToast(message) {

    toastEl.textContent = message;
    toastEl.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toastEl.classList.remove("show");
    }, 2200);
}

// Pre-compute everything once, so search / sort stay fast with a big catalog
products.forEach(product => {
    product.best      = getBestOffer(product);
    product.bestTotal = product.best ? getTotal(product.best) : Infinity;
    product.savings   = getSavings(product);
    product.stockedStores = product.offers.filter(o => o.inStock).length;
    product.storeNames = new Set(product.offers.map(o => o.store));
    product.search = [
        product.name, product.brand, product.category, product.year
    ].join(" ").toLowerCase();
});


/* 5. DISPLAY PRODUCTS */

let currentList = [];
let renderedCount = 0;

function getVisibleProducts() {

    const words = state.query.split(/\s+/).filter(Boolean);

    const list = products.filter(product => {

        if (state.category && product.category !== state.category) return false;
        if (state.store && !product.storeNames.has(state.store)) return false;

        return words.every(word => product.search.includes(word));
    });

    switch (state.sort) {
        case "price-asc":
            list.sort((a, b) => a.bestTotal - b.bestTotal);
            break;
        case "price-desc":
            list.sort((a, b) => {
                const pa = a.bestTotal === Infinity ? -1 : a.bestTotal;
                const pb = b.bestTotal === Infinity ? -1 : b.bestTotal;
                return pb - pa;
            });
            break;
        case "savings":
            list.sort((a, b) => b.savings - a.savings);
            break;
        case "name":
            list.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case "newest":
            list.sort((a, b) => b.year - a.year || b.pop - a.pop);
            break;
        case "oldest":
            list.sort((a, b) => a.year - b.year || b.pop - a.pop);
            break;
        case "stores":
            list.sort((a, b) => b.offers.length - a.offers.length || b.pop - a.pop);
            break;
        default:
            list.sort((a, b) => b.pop - a.pop);   // featured
    }

    return list;
}

function createProductCard(product) {

    const best = product.best;
    const savings = product.savings;

    const card = document.createElement("article");
    card.className = "product-card";

    const priceBlock = best
        ? `
            <p class="product-price">
                <small>AED</small> ${formatPrice(product.bestTotal)}
            </p>
            <p class="store-name">Best deal at ${esc(best.store)}</p>
            <p class="delivery-note ${best.delivery === 0 ? "free" : "paid"}">
                ${best.delivery === 0
                    ? "✓ Free delivery"
                    : `Includes AED ${formatPrice(best.delivery)} delivery`}
            </p>
        `
        : `
            <p class="product-price"><small>Out of stock</small></p>
            <p class="store-name">Not available in any store</p>
            <p class="delivery-note paid">&nbsp;</p>
        `;

    const imageBlock = product.image
        ? `<img src="${product.image}" alt="${esc(product.name)}" loading="lazy">
           <span class="product-placeholder">${product.icon}</span>`
        : `<span class="product-placeholder" style="display:block">${product.icon}</span>`;

    card.innerHTML = `

        ${savings > 0 ? `<span class="save-badge">Save AED ${formatPrice(savings)}</span>` : ""}

        <div class="product-image">
            ${imageBlock}
        </div>

        <div class="product-info">

            <p class="product-category">${esc(product.category)} · ${product.year}</p>

            <h3>${esc(product.name)}</h3>

            ${priceBlock}

            <p class="stock-note">${product.stockedStores} of ${product.offers.length} stores in stock</p>

            <div class="card-actions">
                <button class="compare-btn" data-action="compare" data-id="${product.id}" type="button">
                    Compare
                </button>
                <button class="add-btn" data-action="add-best" data-id="${product.id}" type="button" ${best ? "" : "disabled"}>
                    Add to Cart
                </button>
            </div>

        </div>
    `;

    const image = card.querySelector("img");

    if (image) {
        const placeholder = card.querySelector(".product-placeholder");

        image.addEventListener("error", function () {
            image.style.display = "none";
            placeholder.style.display = "block";
        });
    }

    return card;
}

// reset = true -> rebuild the grid from the first page
// reset = false -> only append the next page ("Show more")
function displayProducts(reset = true) {

    if (reset) {
        state.visible = PAGE_SIZE;
        currentList = getVisibleProducts();
        renderedCount = 0;
        productGrid.innerHTML = "";
    }

    const total = currentList.length;
    const filtered = state.query || state.category || state.store;

    if (total === 0) {

        productGrid.innerHTML = `
            <p class="no-results">
                No products found. Try another search.
            </p>
        `;

        resultCount.textContent = "0 products found";
        loadMoreWrap.style.display = "none";
        return;
    }

    const fragment = document.createDocumentFragment();

    currentList.slice(renderedCount, state.visible).forEach(product => {
        fragment.appendChild(createProductCard(product));
    });

    productGrid.appendChild(fragment);

    renderedCount = Math.min(state.visible, total);

    resultCount.textContent = filtered
        ? `${total.toLocaleString("en-AE")} product${total === 1 ? "" : "s"} found · showing ${renderedCount.toLocaleString("en-AE")}`
        : `${total.toLocaleString("en-AE")} electronics from old to latest models · showing ${renderedCount.toLocaleString("en-AE")}`;

    const left = total - renderedCount;

    loadMoreWrap.style.display = left > 0 ? "block" : "none";
    loadMoreButton.textContent = `Show more (${left.toLocaleString("en-AE")} left)`;
}

loadMoreButton.addEventListener("click", function () {
    state.visible += PAGE_SIZE;
    displayProducts(false);
});


/* 6. COMPARISON MODAL */

const modal = document.createElement("div");

modal.className = "comparison-overlay";

modal.innerHTML = `
    <div class="comparison-modal">
        <button class="modal-close" type="button" aria-label="Close">&times;</button>
        <div id="comparisonContent"></div>
    </div>
`;

document.body.appendChild(modal);

const comparisonContent = document.getElementById("comparisonContent");
const closeModalButton  = modal.querySelector(".modal-close");

function openComparison(product) {

    const best = product.best;
    const topRated = getTopRatedOffer(product);

    // in stock first (cheapest total), then out of stock
    const sortedOffers = [...product.offers].sort((a, b) => {
        if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
        const diff = getTotal(a) - getTotal(b);
        return diff !== 0 ? diff : b.rating - a.rating;
    });

    comparisonContent.innerHTML = `

        <p class="comparison-label">PRICE COMPARISON</p>

        <h2>${esc(product.name)}</h2>

        <p class="comparison-subtitle">
            ${esc(product.brand)} · ${product.year} model · ${product.offers.length} stores ·
            ranked by total cost (price + delivery)
        </p>

        <div class="comparison-list">

            ${sortedOffers.map(offer => {

                const isBest = best && offer.store === best.store;
                const isTop  = topRated && offer.store === topRated.store && offer.inStock;

                return `
                    <div class="comparison-row ${isBest ? "best-offer" : ""} ${offer.inStock ? "" : "unavailable"}">

                        <div class="offer-details">
                            <strong>${esc(offer.store)}</strong>
                            <span class="offer-meta">
                                ⭐ ${offer.rating.toFixed(1)} · ${deliveryText(offer)}
                            </span>
                            <div class="badges">
                                ${isBest ? `<span class="badge best">BEST DEAL</span>` : ""}
                                ${isTop ? `<span class="badge top">TOP RATED</span>` : ""}
                                ${offer.inStock ? "" : `<span class="badge out">OUT OF STOCK</span>`}
                            </div>
                        </div>

                        <div class="offer-right">
                            <strong class="offer-price">AED ${formatPrice(getTotal(offer))}</strong>
                            <button
                                class="offer-add"
                                data-id="${product.id}"
                                data-store="${esc(offer.store)}"
                                type="button"
                                ${offer.inStock ? "" : "disabled"}
                            >Add to Cart</button>
                        </div>

                    </div>
                `;
            }).join("")}

        </div>

        ${best ? `
            <div class="comparison-footer">
                <p>Best offer: <strong>${esc(best.store)}</strong></p>
                <h3>AED ${formatPrice(getTotal(best))}</h3>
            </div>
        ` : ""}

        <p class="demo-notice">
            Demo prices for development purposes only.
        </p>
    `;

    modal.classList.add("active");
    document.body.classList.add("no-scroll");
}

function closeComparison() {

    modal.classList.remove("active");

    if (!cartDrawer.classList.contains("active")) {
        document.body.classList.remove("no-scroll");
    }
}

closeModalButton.addEventListener("click", closeComparison);

modal.addEventListener("click", function (event) {

    if (event.target === modal) {
        closeComparison();
        return;
    }

    const addBtn = event.target.closest(".offer-add");

    if (addBtn) {
        addToCart(addBtn.dataset.id, addBtn.dataset.store);
    }
});


/* 7. PRODUCT CARD BUTTONS */

productGrid.addEventListener("click", function (event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const product = getProduct(button.dataset.id);

    if (!product) return;

    if (button.dataset.action === "compare") {
        openComparison(product);
    }

    if (button.dataset.action === "add-best") {
        if (product.best) addToCart(product.id, product.best.store);
    }
});


/* 8. CART */

function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

function saveCart() {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
        // storage unavailable - cart still works for this visit
    }
}

function addToCart(productId, store) {

    const product = getProduct(productId);
    const offer = product && getOffer(product, store);

    if (!offer || !offer.inStock) return;

    const existing = cart.find(i => i.id === productId && i.store === store);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id: productId, store: store, qty: 1 });
    }

    saveCart();
    renderCart();

    cartCountEl.classList.add("bump");
    setTimeout(() => cartCountEl.classList.remove("bump"), 200);

    showToast(`${product.name} added to cart`);
}

function changeQty(productId, store, delta) {

    const item = cart.find(i => i.id === productId && i.store === store);

    if (!item) return;

    item.qty += delta;

    if (item.qty <= 0) {
        removeFromCart(productId, store);
        return;
    }

    saveCart();
    renderCart();
}

function removeFromCart(productId, store) {

    cart = cart.filter(i => !(i.id === productId && i.store === store));

    saveCart();
    renderCart();
}

function clearCart() {

    cart = [];

    saveCart();
    renderCart();
}

function renderCart() {

    // drop items whose product/offer no longer exists
    cart = cart.filter(item => {
        const product = getProduct(item.id);
        return product && getOffer(product, item.store);
    });

    const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);

    cartCountEl.textContent = totalQty;
    cartCountEl.style.display = totalQty > 0 ? "flex" : "none";

    if (cart.length === 0) {

        cartItemsEl.innerHTML = `
            <div class="cart-empty">
                <span>🛒</span>
                <p>Your cart is empty.</p>
                <p>Add products to compare and buy them here.</p>
            </div>
        `;

        cartFooter.style.display = "none";
        return;
    }

    cartFooter.style.display = "block";

    let subtotal = 0;
    let delivery = 0;

    cartItemsEl.innerHTML = cart.map(item => {

        const product = getProduct(item.id);
        const offer = getOffer(product, item.store);

        const lineSubtotal = offer.price * item.qty;

        subtotal += lineSubtotal;
        delivery += offer.delivery;   // delivery counted once per cart line

        const imageHtml = product.image
            ? `<img
                    src="${product.image}"
                    alt="${esc(product.name)}"
                    onerror="this.replaceWith(document.createTextNode('${product.icon}'))"
               >`
            : product.icon;

        return `
            <div class="cart-item">

                <div class="cart-item-img">${imageHtml}</div>

                <div class="cart-item-info">

                    <h4>${esc(product.name)}</h4>

                    <p class="cart-item-store">
                        ${esc(item.store)} · ${deliveryText(offer)}
                    </p>

                    <div class="cart-item-row">

                        <div class="qty">
                            <button type="button" data-cart="minus" data-id="${item.id}" data-store="${esc(item.store)}">−</button>
                            <span>${item.qty}</span>
                            <button type="button" data-cart="plus" data-id="${item.id}" data-store="${esc(item.store)}">+</button>
                        </div>

                        <strong class="cart-item-price">AED ${formatPrice(lineSubtotal)}</strong>

                    </div>

                    <button class="cart-remove" type="button" data-cart="remove" data-id="${item.id}" data-store="${esc(item.store)}">
                        Remove
                    </button>

                </div>

            </div>
        `;
    }).join("");

    cartSubtotal.textContent = `AED ${formatPrice(subtotal)}`;
    cartDelivery.textContent = delivery === 0 ? "Free" : `AED ${formatPrice(delivery)}`;
    cartTotal.textContent    = `AED ${formatPrice(subtotal + delivery)}`;
}

function openCart() {
    cartDrawer.classList.add("active");
    cartOverlay.classList.add("active");
    document.body.classList.add("no-scroll");
}

function closeCart() {
    cartDrawer.classList.remove("active");
    cartOverlay.classList.remove("active");

    if (!modal.classList.contains("active")) {
        document.body.classList.remove("no-scroll");
    }
}

cartButton.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

cartItemsEl.addEventListener("click", function (event) {

    const button = event.target.closest("button[data-cart]");

    if (!button) return;

    const { id, store, cart: action } = button.dataset;

    if (action === "plus")   changeQty(id, store, 1);
    if (action === "minus")  changeQty(id, store, -1);
    if (action === "remove") removeFromCart(id, store);
});

clearCartBtn.addEventListener("click", clearCart);

checkoutBtn.addEventListener("click", function () {

    // checkout requires an account
    if (!currentUser) {
        closeCart();
        openAuth("signin");
        showToast("Please sign in to continue to checkout");
        return;
    }

    showToast(`Thanks ${currentUser.name.split(" ")[0]}! Checkout is not connected yet (demo)`);
});


/* 9. KEYBOARD */

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        closeComparison();
        closeCart();
        closeAuth();
        closeUserDropdown();
    }
});


/* 10. SEARCH (live + submit) */

function applySearch() {

    state.query = searchInput.value.trim().toLowerCase();

    // typing a search clears the category filter
    if (state.query) {
        state.category = "";
        categoryButtons.forEach(b => b.classList.remove("active"));
    }

    displayProducts();
}

searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    applySearch();
    document.getElementById("products").scrollIntoView({ behavior: "smooth" });
});

searchInput.addEventListener("input", applySearch);


/* 11. CATEGORY FILTER (click again to unselect) */

categoryButtons.forEach(button => {

    button.addEventListener("click", function () {

        const category = this.dataset.category;
        const alreadyActive = state.category === category;

        searchInput.value = "";
        state.query = "";

        categoryButtons.forEach(item => item.classList.remove("active"));

        if (alreadyActive) {
            state.category = "";
        } else {
            state.category = category;
            this.classList.add("active");
        }

        displayProducts();

        document.getElementById("products").scrollIntoView({
            behavior: "smooth"
        });
    });
});


/* 12. SORT + STORE FILTER + SHOW ALL */

sortSelect.addEventListener("change", function () {
    state.sort = this.value;
    displayProducts();
});

storeSelect.addEventListener("change", function () {
    state.store = this.value;
    displayProducts();
});

showAllButton.addEventListener("click", function () {

    searchInput.value = "";
    state.query = "";
    state.category = "";
    state.store = "";
    state.sort = "default";
    sortSelect.value = "default";
    storeSelect.value = "";

    categoryButtons.forEach(button => button.classList.remove("active"));

    displayProducts();
});


/* 13. ACCOUNTS (sign up / sign in / log out)
   DEMO: accounts live in this browser's localStorage only.
   Passwords are salted + hashed (PBKDF2), never stored as plain text.
   A real website needs a backend + database for this.
*/

const USERS_KEY   = "pricefinder_users_v1";
const SESSION_KEY = "pricefinder_session_v1";

const signInButton  = document.getElementById("signInButton");
const userMenu      = document.getElementById("userMenu");
const userButton    = document.getElementById("userButton");
const userDropdown  = document.getElementById("userDropdown");
const userAvatar    = document.getElementById("userAvatar");
const userNameEl    = document.getElementById("userName");
const userFullName  = document.getElementById("userFullName");
const userEmailEl   = document.getElementById("userEmail");
const logoutButton  = document.getElementById("logoutButton");

const authOverlay = document.getElementById("authOverlay");
const authClose   = document.getElementById("authClose");
const authTitle   = document.getElementById("authTitle");
const authSub     = document.getElementById("authSub");
const authError   = document.getElementById("authError");
const signinForm  = document.getElementById("signinForm");
const signupForm  = document.getElementById("signupForm");
const authTabs    = document.querySelectorAll(".auth-tab");

let currentUser = null;


/* --- storage --- */

function loadUsers() {
    try {
        const saved = JSON.parse(localStorage.getItem(USERS_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function loadSessionUser() {
    try {
        const id = localStorage.getItem(SESSION_KEY);
        return id ? loadUsers().find(u => u.id === id) || null : null;
    } catch (error) {
        return null;
    }
}


/* --- password hashing --- */

function randomHex(bytes) {

    const array = new Uint8Array(bytes);

    if (window.crypto && crypto.getRandomValues) {
        crypto.getRandomValues(array);
    } else {
        for (let i = 0; i < bytes; i++) {
            array[i] = Math.floor(Math.random() * 256);
        }
    }

    return Array.from(array).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password, salt) {

    try {

        const encoder = new TextEncoder();

        const key = await crypto.subtle.importKey(
            "raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]
        );

        const bits = await crypto.subtle.deriveBits(
            { name: "PBKDF2", salt: encoder.encode(salt), iterations: 100000, hash: "SHA-256" },
            key,
            256
        );

        return Array.from(new Uint8Array(bits))
            .map(b => b.toString(16).padStart(2, "0"))
            .join("");

    } catch (error) {

        // fallback if the browser blocks crypto.subtle (e.g. non-secure context)
        let hash = 5381;
        const text = salt + password;

        for (let i = 0; i < text.length; i++) {
            hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
        }

        return "fallback-" + hash;
    }
}


/* --- validation --- */

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function validatePassword(password) {

    if (password.length < 8) {
        return "Password must be at least 8 characters.";
    }

    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        return "Password must contain letters and numbers.";
    }

    return "";
}


/* --- modal UI --- */

function setAuthError(message, fieldIds) {

    authError.textContent = message || "";
    authError.classList.toggle("show", Boolean(message));

    authOverlay.querySelectorAll("input").forEach(input => input.classList.remove("invalid"));

    (fieldIds || []).forEach(id => {
        document.getElementById(id).classList.add("invalid");
    });
}

function setAuthTab(tab) {

    const isSignIn = tab === "signin";

    authTabs.forEach(t => t.classList.toggle("active", t.dataset.tab === tab));

    signinForm.hidden = !isSignIn;
    signupForm.hidden = isSignIn;

    authTitle.textContent = isSignIn ? "Welcome back" : "Create your account";
    authSub.textContent = isSignIn
        ? "Sign in to check out and save your cart."
        : "It takes less than a minute.";

    setAuthError("");
}

function openAuth(tab) {

    setAuthTab(tab || "signin");

    authOverlay.classList.add("active");
    document.body.classList.add("no-scroll");

    const firstInput = (tab === "signup" ? signupForm : signinForm).querySelector("input");
    setTimeout(() => firstInput.focus(), 50);
}

function closeAuth() {

    authOverlay.classList.remove("active");

    if (!cartDrawer.classList.contains("active") && !modal.classList.contains("active")) {
        document.body.classList.remove("no-scroll");
    }
}

authClose.addEventListener("click", closeAuth);

authOverlay.addEventListener("click", function (event) {

    if (event.target === authOverlay) {
        closeAuth();
        return;
    }

    // tab buttons + "Create one" / "Sign in" links
    const tabButton = event.target.closest("[data-tab]");

    if (tabButton) {
        setAuthTab(tabButton.dataset.tab);
    }
});

// show / hide password checkboxes
authOverlay.addEventListener("change", function (event) {

    const toggle = event.target.closest("[data-toggle-pass]");

    if (!toggle) return;

    toggle.dataset.togglePass.split(",").forEach(id => {
        document.getElementById(id).type = toggle.checked ? "text" : "password";
    });
});


/* --- header user menu --- */

function renderUser() {

    if (currentUser) {

        signInButton.hidden = true;
        userMenu.hidden = false;

        const firstName = currentUser.name.split(" ")[0];

        userAvatar.textContent = firstName.charAt(0);
        userNameEl.textContent = firstName;
        userFullName.textContent = currentUser.name;
        userEmailEl.textContent = currentUser.email;

    } else {

        signInButton.hidden = false;
        userMenu.hidden = true;
        closeUserDropdown();
    }
}

function closeUserDropdown() {
    userDropdown.hidden = true;
}

userButton.addEventListener("click", function (event) {
    event.stopPropagation();
    userDropdown.hidden = !userDropdown.hidden;
});

document.addEventListener("click", function (event) {
    if (!userMenu.contains(event.target)) {
        closeUserDropdown();
    }
});

signInButton.addEventListener("click", function () {
    openAuth("signin");
});


/* --- sign up --- */

signupForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const name     = document.getElementById("signupName").value.trim();
    const email    = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;
    const confirm  = document.getElementById("signupConfirm").value;

    if (name.length < 2) {
        setAuthError("Please enter your full name.", ["signupName"]);
        return;
    }

    if (!isValidEmail(email)) {
        setAuthError("Please enter a valid email address.", ["signupEmail"]);
        return;
    }

    const passwordProblem = validatePassword(password);

    if (passwordProblem) {
        setAuthError(passwordProblem, ["signupPassword"]);
        return;
    }

    if (password !== confirm) {
        setAuthError("Passwords do not match.", ["signupPassword", "signupConfirm"]);
        return;
    }

    const users = loadUsers();

    if (users.some(u => u.email === email)) {
        setAuthError("An account with this email already exists. Try signing in.", ["signupEmail"]);
        return;
    }

    const submitButton = signupForm.querySelector(".auth-submit");
    submitButton.disabled = true;

    try {

        const salt = randomHex(16);
        const hash = await hashPassword(password, salt);

        const user = {
            id: randomHex(8),
            name: name,
            email: email,
            salt: salt,
            hash: hash,
            createdAt: new Date().toISOString()
        };

        users.push(user);
        saveUsers(users);

        localStorage.setItem(SESSION_KEY, user.id);

        currentUser = user;

        signupForm.reset();
        renderUser();
        closeAuth();

        showToast(`Welcome, ${name.split(" ")[0]}! Your account is ready.`);

    } catch (error) {

        setAuthError("Could not save your account (browser storage is unavailable).");

    } finally {

        submitButton.disabled = false;
    }
});


/* --- sign in --- */

signinForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email    = document.getElementById("signinEmail").value.trim().toLowerCase();
    const password = document.getElementById("signinPassword").value;

    if (!isValidEmail(email) || !password) {
        setAuthError("Enter your email and password.", ["signinEmail", "signinPassword"]);
        return;
    }

    const submitButton = signinForm.querySelector(".auth-submit");
    submitButton.disabled = true;

    try {

        const user = loadUsers().find(u => u.email === email);

        const hash = user ? await hashPassword(password, user.salt) : null;

        if (!user || hash !== user.hash) {
            setAuthError("Incorrect email or password.", ["signinEmail", "signinPassword"]);
            return;
        }

        localStorage.setItem(SESSION_KEY, user.id);

        currentUser = user;

        signinForm.reset();
        renderUser();
        closeAuth();

        showToast(`Welcome back, ${user.name.split(" ")[0]}!`);

    } finally {

        submitButton.disabled = false;
    }
});


/* --- log out --- */

logoutButton.addEventListener("click", function () {

    localStorage.removeItem(SESSION_KEY);

    currentUser = null;

    renderUser();
    showToast("You have been logged out.");
});


/* 14. START WEBSITE */

document.getElementById("statProducts").textContent =
    products.length.toLocaleString("en-AE");

document.getElementById("statOffers").textContent =
    products.reduce((sum, p) => sum + p.offers.length, 0).toLocaleString("en-AE");

// Count each retailer once across all product offers.
const uniqueStores = new Set(
    products.flatMap(product => product.offers.map(offer => offer.store))
);
document.getElementById("statStores").textContent = uniqueStores.size;

currentUser = loadSessionUser();

displayProducts();
renderCart();
renderUser();

console.log(
    `PriceFinder is running: ${products.length} products, ${uniqueStores.size} stores`
);