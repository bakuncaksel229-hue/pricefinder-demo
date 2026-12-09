/* =================================
   PRICEFINDER - LIVE PRICES (browser side) v2.1
   Load AFTER script.js and BEFORE features.js. Works with server.js.
   Adds: live price updates, price-drop badges, "Lowest in 30 days"
   tag and "Go to store" links in the compare window.
   (The price history chart and alerts are in features.js.)
   Without the server the site keeps working with demo prices.
================================= */

(function () {

    const API = window.PRICEFINDER_API || "";   // "" = same server

    let lastToast = 0;
    let currentModalProduct = null;

    let affiliateStores = new Set();
    let lows = {};                       // product id -> lowest daily price, last 30 days (before today)


    /* 0. SMALL TRANSLATIONS FOR THE TEXTS THIS FILE ADDS */

    const LABELS = {
        lowest30: { en: "Lowest in 30 days", ru: "Минимум за 30 дней", ar: "الأدنى خلال 30 يوماً" },
        goStore:  { en: "Go to store ↗",     ru: "В магазин ↗",        ar: "اذهب إلى المتجر ↗" }
    };

    function label(key) {
        const lang = document.documentElement.lang;
        return LABELS[key][lang] || LABELS[key].en;
    }

    function relabel() {
        document.querySelectorAll("[data-live-label]").forEach(el => {
            const key = el.dataset.liveLabel;
            el.textContent = (el.dataset.prefix || "") + label(key);
        });
    }

    new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });


    /* 1. STATUS PILL (in the header) */

    const pill = document.createElement("span");
    pill.className = "live-pill off";
    pill.textContent = "● Offline demo";
    pill.title = "Start server.js to get live prices";

    document.querySelector(".nav-actions").prepend(pill);

    function setStatus(mode, text) {
        pill.className = "live-pill " + mode;
        pill.textContent = text;
    }

    function clock() {
        return new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    }


    /* 2. KEEP THE PRE-COMPUTED VALUES IN SYNC */

    function recompute(product) {
        product.best          = getBestOffer(product);
        product.bestTotal     = product.best ? getTotal(product.best) : Infinity;
        product.savings       = getSavings(product);
        product.stockedStores = product.offers.filter(o => o.inStock).length;
        product.storeNames    = new Set(product.offers.map(o => o.store));
    }


    /* 3. EXTRAS ON PRODUCT CARDS */

    const originalCreateCard = createProductCard;

    createProductCard = function (product) {

        const card = originalCreateCard(product);
        const best = product.best;

        if (best && best.oldPrice && best.oldPrice > best.price) {

            const oldTotal = best.oldPrice + best.delivery;
            const percent = Math.round((1 - best.price / best.oldPrice) * 100);

            const badge = document.createElement("span");
            badge.className = "drop-badge";
            badge.textContent = `↓ ${percent}% price drop`;
            card.appendChild(badge);

            const priceEl = card.querySelector(".product-price");

            if (priceEl) {
                priceEl.insertAdjacentHTML(
                    "beforeend",
                    ` <s class="old-price">AED ${formatPrice(oldTotal)}</s>`
                );
            }
        }

        // lowest price of the last 30 days
        if (best && lows[product.id] !== undefined && product.bestTotal <= lows[product.id]) {
            const title = card.querySelector("h3");
            if (title) {
                title.insertAdjacentHTML(
                    "beforebegin",
                    `<p class="low-tag" data-live-label="lowest30" data-prefix="📉 ">📉 ${label("lowest30")}</p>`
                );
            }
        }

        return card;
    };


    /* 4. COMPARE WINDOW: "Go to store" links */

    const originalOpenComparison = openComparison;

    openComparison = function (product) {
        currentModalProduct = product;
        originalOpenComparison(product);
        addStoreLinks(product);
    };

    function addStoreLinks(product) {

        comparisonContent.querySelectorAll(".offer-add").forEach(button => {

            const store = button.dataset.store;

            if (!affiliateStores.has(store)) return;
            if (button.parentNode.querySelector(".offer-go")) return;

            const link = document.createElement("a");
            link.className = "offer-go";
            link.dataset.liveLabel = "goStore";
            link.textContent = label("goStore");
            link.target = "_blank";
            link.rel = "sponsored noopener noreferrer";
            link.href = `${API}/go?id=${encodeURIComponent(product.id)}&store=${encodeURIComponent(store)}`;

            button.after(link);
        });
    }


    /* 5. APPLY ONE PRICE UPDATE */

    function applyUpdate(update, animate) {

        const product = getProduct(update.id);

        if (!product) return;

        let offer = getOffer(product, update.store);

        if (!offer) {
            offer = {
                store: update.store,
                price: update.price,
                delivery: update.delivery || 0,
                rating: update.rating || 4.0,
                inStock: update.inStock !== false
            };
            product.offers.push(offer);
        }

        const previousPrice = offer.price;

        offer.price    = update.price;
        offer.delivery = update.delivery;
        offer.inStock  = update.inStock;
        offer.oldPrice = update.oldPrice || null;

        recompute(product);

        if (animate) refreshUI(product, update, previousPrice);
    }

    function refreshUI(product, update, previousPrice) {

        // product card on the page
        const button = productGrid.querySelector(`[data-id="${CSS.escape(product.id)}"]`);
        const oldCard = button ? button.closest(".product-card") : null;

        if (oldCard) {
            const newCard = createProductCard(product);
            newCard.classList.add("flash");
            oldCard.replaceWith(newCard);
        }

        // comparison window that is open right now
        if (modal.classList.contains("active") && currentModalProduct === product) {
            openComparison(product);
        }

        // cart
        const inCart = cart.some(i => i.id === product.id && i.store === update.store);

        if (inCart) renderCart();

        // notification for real discounts the visitor can see
        const isDrop = update.price < previousPrice * 0.95;

        if (isDrop && (oldCard || inCart) && Date.now() - lastToast > 3000) {
            lastToast = Date.now();
            showToast(`🔥 ${update.store}: ${product.name} now AED ${formatPrice(update.price)}`);
        }

        setStatus("on", `● Live · ${clock()}`);
    }


    /* 6. LOAD SNAPSHOT + LISTEN FOR LIVE UPDATES */

    let firstLoad = true;

    async function loadSnapshot() {

        const response = await fetch(API + "/api/prices", { cache: "no-store" });

        if (!response.ok) throw new Error("HTTP " + response.status);

        const data = await response.json();

        data.changes.forEach(change => applyUpdate(change, false));

        affiliateStores = new Set(data.affiliateStores || []);
        lows = data.lows || {};

        window.PRICEFINDER_SIMULATED = Boolean(data.simulated);

        if (firstLoad) {
            firstLoad = false;
            displayProducts();      // draw again with the live prices
            renderCart();
        }

        setStatus("on", data.simulated
            ? `● Live (demo simulation) · ${clock()}`
            : `● Live · ${clock()}`);
    }

    function connect() {

        const source = new EventSource(API + "/api/stream");

        source.onopen = function () {
            loadSnapshot().catch(() => setStatus("off", "● Offline demo"));
        };

        source.onmessage = function (event) {
            try {
                applyUpdate(JSON.parse(event.data), true);
            } catch (error) {
                // ignore a broken message
            }
        };

        source.onerror = function () {
            setStatus("off", "● Reconnecting…");
        };
    }

    loadSnapshot()
        .then(connect)
        .catch(() => {
            setStatus("off", "● Offline demo");
        });

})();