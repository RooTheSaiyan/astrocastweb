/* The Astrocast merch catalogue.
   Each card gets a Shopify Buy Button (size/color picker + Add to cart).
   The cart opens as a drawer on this site, and checkout runs through Shopify.
   Printify prints and ships every order. */
var SHOPIFY = {
  sdk: "https://sdks.shopifycdn.com/buy-button/latest/buy-button-storefront.min.js",
  domain: "4ws9ga-bn.myshopify.com",
  token: "c9bc140f065c43ff6dece5abcd3148f6" // public storefront token, made to sit in web pages
};

var MERCH = [
  {
    id: "hoodie",
    shopifyId: "15661860946285",
    name: "Fight Light Pollution Hoodie",
    tag: "Bortle 1 skies for all",
    price: "$57.99",
    img: "hoodie.jpg",
    views: [["Front, worn by Roo", "hoodie.jpg"], ["Back", "hoodie-back-real.jpg"]],
    blurb: "Heavy black fleece hoodie with the Bortle 1 for Earth equation and FIGHT LIGHT POLLUTION on the chest, and The Astrocast lettering on the back.",
    options: "Black · XS to 3XL",
    featured: true
  },
  {
    id: "terminology-tee",
    shopifyId: "15661860127085",
    name: "Astro-Terminology Tee",
    tag: "Every word you hear on the show",
    price: "from $39.99",
    img: "terminology-tee.jpg?v=2",
    views: [["Back", "terminology-tee.jpg?v=2"], ["Front", "terminology-tee-front.jpg"], ["Neck", "terminology-tee-neck.jpg"], ["Worn in orange", "terminology-tee-real.jpg"]],
    blurb: "Soft jersey tee with the logo over the heart and a retro back print framed by astronomy terms.",
    options: "10 colors to 4XL · black and white to 5XL"
  },
  {
    id: "dark-tee",
    shopifyId: "15661861929325",
    name: "Astronomers Do It in the Dark Tee",
    tag: "Softstyle crew neck",
    price: "from $39.99",
    img: "dark-tee.jpg?v=2",
    views: [["Back", "dark-tee.jpg?v=2"], ["Front", "dark-tee-front.jpg"], ["Neck", "dark-tee-neck.jpg"], ["Worn by Roo at the telescope", "dark-tee-real.jpg"]],
    blurb: "Lightweight ring-spun cotton tee with The Astrocast on the front and a Captain Cumulus quote on the back.",
    options: "Black · XS to 5XL"
  },
  {
    id: "dad-cap",
    hidden: true, // off the site for now: costs too much to make. Delete this line to bring it back.
    shopifyId: "15661859012973",
    name: "The Astrocast Dad Cap",
    tag: "Telescope on the back",
    price: "$39.99",
    img: "dad-cap.jpg",
    blurb: "Low-profile cotton cap with embroidered logo, brass buckle and a small telescope stitched on the back.",
    options: "9 colors · one size"
  },
  {
    id: "flat-bill-cap",
    shopifyId: "15661859766637",
    name: "Embroidered Flat Bill Cap",
    tag: "Snapback",
    price: "$34.99",
    img: "flat-bill-cap.jpg",
    views: [["Front", "flat-bill-cap.jpg"], ["Worn by Roo", "flat-bill-cap-real.jpg"]],
    start: { Color: "Black/Grey" }, // the one in the photo
    blurb: "Structured five-panel cap in cotton twill with the full-color Astrocast logo and a green undervisor.",
    options: "3 colors · one size, fits 18.9 to 23.6 in"
  },
  {
    id: "beanie",
    shopifyId: "15661861339501",
    name: "The Astrocast Beanie",
    tag: "For cold nights at the scope",
    price: "$29.99",
    img: "beanie.jpg",
    views: [["Royal", "beanie.jpg"], ["Black, worn by Roo", "beanie-real.jpg"]],
    start: { Color: "Royal" }, // the one in the photo
    blurb: "Cuffed knit beanie with embroidered Astrocast lettering. Warm, stretchy and made for long sessions.",
    options: "Royal, black or baby pink"
  },
  {
    id: "sticker",
    shopifyId: "15661478216045",
    name: "Just Say No to Light Pollution Bumper Sticker",
    tag: "With a QR code to the show",
    price: "$11.99",
    img: "sticker-night.jpg",
    views: [["Design", "sticker-night.jpg"], ["On a truck bumper", "sticker-real.jpg"]],
    blurb: "11 by 3 inch matte vinyl sticker for your car. The QR code sends people straight to the podcast.",
    options: "11 × 3 in · weatherproof"
  }
];

/* Size charts, in inches, from Printify's size guide for each garment.
   Rows are [size, width, length, sleeve]. */
var SIZE_CHARTS = {
  hoodie: {
    tolerance: "1 inch",
    rows: [["XS", 18, 26, 23.5], ["S", 20, 27, 24], ["M", 22, 28, 24.5], ["L", 24, 29, 25], ["XL", 26, 30, 25.5], ["2XL", 28, 31, 26], ["3XL", 30, 32, 26.5]]
  },
  "terminology-tee": { // Bella+Canvas 3001
    tolerance: "1.5 inches",
    rows: [["XS", 16.5, 27, 8.6], ["S", 18, 28, 8.9], ["M", 20, 29, 9.2], ["L", 22, 30, 9.5], ["XL", 24, 31, 9.7], ["2XL", 26, 32, 10], ["3XL", 28, 33, 10.4], ["4XL", 30, 34, 10.8], ["5XL", 32, 35, 11.2]]
  },
  "dark-tee": { // Gildan 64000
    tolerance: "1.5 inches",
    rows: [["XS", 16, 27, 8], ["S", 18, 28, 8.2], ["M", 20, 29, 8.5], ["L", 22, 30, 8.7], ["XL", 24, 31, 9], ["2XL", 26, 32, 9.3], ["3XL", 28, 33, 9.5], ["4XL", 30, 34, 9.7], ["5XL", 32, 35, 10]]
  }
};

function openSizeChart(id, policies) {
  var chart = SIZE_CHARTS[id];
  var item = MERCH.filter(function (p) { return p.id === id; })[0];
  if (!chart || !item) return;
  var box = document.getElementById("sizeChart");
  if (!box) {
    box = document.createElement("dialog");
    box.id = "sizeChart";
    box.className = "size-dialog";
    box.setAttribute("aria-labelledby", "sizeChartTitle");
    box.addEventListener("click", function (e) {
      if (e.target === box || e.target.closest(".size-close")) box.close();
    });
    document.body.appendChild(box);
  }
  box.innerHTML = '<div class="size-inner">' +
    '<div class="size-head"><h2 id="sizeChartTitle">' + merchEscape(item.name) + '</h2>' +
    '<button type="button" class="size-close" aria-label="Close size chart">×</button></div>' +
    '<table><thead><tr><th scope="col">Size</th><th scope="col">Width</th><th scope="col">Length</th><th scope="col">Sleeve</th></tr></thead><tbody>' +
    chart.rows.map(function (r) {
      return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '″</td><td>' + r[2] + '″</td><td>' + r[3] + '″</td></tr>';
    }).join("") + '</tbody></table>' +
    '<p>These are measurements of the garment lying flat, in inches. Width is armpit to armpit. Expect up to ' + chart.tolerance + ' of variation.</p>' +
    '<p><b>Easy way to pick:</b> lay a favorite shirt or hoodie flat, measure across the chest, and match the width.</p>' +
    '<p>Each one is printed just for you, so we can\'t exchange wrong sizes. <a href="' + policies + '">See our policies</a></p>' +
  '</div>';
  box.showModal();
}

function merchEscape(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

/* Renders the catalogue into every element with data-merch="grid".
   data-base points at the images folder, data-detail="1" adds descriptions. */
function renderMerch() {
  var grids = document.querySelectorAll('[data-merch="grid"]');
  Array.prototype.forEach.call(grids, function (grid) {
    var base = grid.getAttribute("data-base") || "images/merch/";
    var detail = grid.getAttribute("data-detail") === "1";
    var policies = (grid.getAttribute("data-policies") || "policies/") + "#returns";
    grid.addEventListener("click", function (e) {
      var b = e.target.closest(".size-btn");
      if (b) openSizeChart(b.getAttribute("data-size-chart"), policies);
      var v = e.target.closest(".thumb");
      if (v) {
        var card = v.closest(".product");
        var photo = card.querySelector(".product-img img");
        photo.src = v.getAttribute("data-src");
        photo.alt = v.getAttribute("data-alt");
        Array.prototype.forEach.call(card.querySelectorAll(".thumb"), function (o) { o.setAttribute("aria-pressed", String(o === v)); });
      }
    });
    grid.innerHTML = MERCH.filter(function (p) { return !p.hidden; }).map(function (p) {
      return '<article class="product' + (p.featured ? " featured" : "") + '" id="' + merchEscape(p.id) + '">' +
        '<div class="product-img">' +
          '<img src="' + base + merchEscape(p.img) + '" alt="' + merchEscape(p.name) + '" loading="lazy" width="720" height="720">' +
        '</div>' +
        '<div class="product-body">' +
          (p.views ? '<div class="thumbs" role="group" aria-label="Photos of ' + merchEscape(p.name) + '">' + p.views.map(function (v, i) {
            return '<button type="button" class="thumb" data-src="' + base + merchEscape(v[1]) + '" data-alt="' + merchEscape(p.name + ": " + v[0]) + '" aria-label="' + merchEscape(v[0]) + '" title="' + merchEscape(v[0]) + '" aria-pressed="' + (i === 0) + '">' +
              '<img src="' + base + "thumbs/" + merchEscape(v[1]) + '" alt="" loading="lazy" width="120" height="120"></button>';
          }).join("") + '</div>' : '') +
          '<p class="product-tag">' + merchEscape(p.tag) + '</p>' +
          '<h3>' + merchEscape(p.name) + '</h3>' +
          (detail ? '<p class="product-blurb">' + merchEscape(p.blurb) + '</p>' : '') +
          (detail ? '<p class="product-options">' + merchEscape(p.options) + '</p>' : '') +
          '<p class="price" aria-live="polite">' + merchEscape(p.price) + '</p>' +
          (SIZE_CHARTS[p.id] ? '<p class="fit-note"><button type="button" class="size-btn" data-size-chart="' + merchEscape(p.id) + '" aria-label="Size chart for ' + merchEscape(p.name) + '">Size chart</button> <span>No size exchanges</span></p>' : '') +
          '<div class="buy-slot" data-shopify-id="' + merchEscape(p.shopifyId) + '">' +
            '<span class="buy-wait">Loading sizes…</span>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join("");
  });
  loadBuyButtons();
}

/* Shopify Buy Button styles: the site's neon pink/blue on deep space. */
var NEON_FONT = "Orbitron, Rajdhani, system-ui, sans-serif";
var BTN = {
  "font-family": NEON_FONT,
  "font-weight": "700",
  "font-size": "13px",
  "letter-spacing": "0.4px",
  "border-radius": "40px",
  "background-color": "#ff3ec8",
  "background-image": "linear-gradient(90deg, #ff3ec8, #b96bff)",
  "color": "#ffffff",
  "padding-top": "13px",
  "padding-bottom": "13px",
  ":hover": { "background-color": "#e02db0", "color": "#ffffff" },
  ":focus": { "background-color": "#e02db0" }
};

function buyOptions() {
  return {
    product: {
      iframe: false,
      layout: "vertical",
      contents: { img: false, title: false, price: false, options: true, quantity: false, button: true },
      text: { button: "Add to cart", outOfStock: "Sold out", unavailable: "Pick another option" },
      buttonDestination: "cart"
    },
    cart: {
      googleFonts: ["Orbitron", "Rajdhani"],
      popup: false,
      text: { title: "Your cart", total: "Subtotal", button: "Checkout", empty: "Your cart is empty.", notice: "Shipping and taxes are added at checkout." },
      styles: {
        cart: { "background-color": "#0d0620" },
        header: { "color": "#eaf6ff" },
        title: { "color": "#eaf6ff", "font-family": NEON_FONT },
        lineItems: { "color": "#eaf6ff" },
        subtotalText: { "color": "#b9c8e0" },
        subtotal: { "color": "#eaf6ff" },
        notice: { "color": "#8ea3c4" },
        currency: { "color": "#eaf6ff" },
        close: { "color": "#eaf6ff", ":hover": { "color": "#ff3ec8" } },
        empty: { "color": "#b9c8e0" },
        noteDescription: { "color": "#b9c8e0" },
        discountText: { "color": "#b9c8e0" },
        discountIcon: { "fill": "#b9c8e0" },
        discountAmount: { "color": "#b9c8e0" },
        footer: { "background-color": "#0d0620" },
        button: BTN
      }
    },
    lineItem: {
      styles: {
        variantTitle: { "color": "#b9c8e0" },
        title: { "color": "#eaf6ff" },
        price: { "color": "#eaf6ff" },
        fullPrice: { "color": "#eaf6ff" },
        discount: { "color": "#b9c8e0" },
        discountIcon: { "fill": "#b9c8e0" },
        quantity: { "color": "#eaf6ff" },
        quantityIncrement: { "color": "#eaf6ff", "border-color": "#3a2a5c" },
        quantityDecrement: { "color": "#eaf6ff", "border-color": "#3a2a5c" },
        quantityInput: { "color": "#eaf6ff", "border-color": "#3a2a5c", "background-color": "#05010e" }
      }
    },
    toggle: {
      googleFonts: ["Orbitron"],
      styles: {
        toggle: {
          "font-family": NEON_FONT,
          "background-color": "#ff3ec8",
          ":hover": { "background-color": "#e02db0" },
          ":focus": { "background-color": "#e02db0" }
        },
        count: { "font-size": "14px", "color": "#ffffff" },
        iconPath: { "fill": "#ffffff" }
      }
    }
  };
}

/* Shopify's picker starts on the first size, so a rushed shopper could order an XS
   by accident. This makes them choose: the Size box starts on "Choose a size" and
   Add to cart won't work until they do. One-size items are left alone. */
var SIZE_PROMPT = "Choose a size";

function requireSize(slot, onChoose) {
  var chosen = false;

  function sizeSelect() {
    var selects = slot.querySelectorAll("select");
    for (var i = 0; i < selects.length; i++) {
      var label = selects[i].id && slot.querySelector('label[for="' + selects[i].id + '"]');
      var name = (selects[i].name || "") + " " + (label ? label.textContent : "");
      var real = selects[i].querySelectorAll("option:not([data-prompt])").length;
      if (/\bsize\b/i.test(name) && real > 1) return selects[i];
    }
    return null;
  }

  // Shopify redraws the picker after every change, so this runs again each time.
  function sync() {
    var select = sizeSelect();
    var button = slot.querySelector(".shopify-buy__btn");
    if (!select || !button) return;
    var prompt = select.querySelector("option[data-prompt]");
    if (chosen) {
      if (prompt) prompt.remove();
      if (button.textContent.trim() === SIZE_PROMPT) button.textContent = "Add to cart";
      return;
    }
    if (!prompt) {
      prompt = document.createElement("option");
      prompt.setAttribute("data-prompt", "");
      prompt.value = "";
      prompt.disabled = true;
      prompt.textContent = SIZE_PROMPT;
      select.insertBefore(prompt, select.firstChild);
    }
    if (select.value !== "") prompt.selected = true;
    if (button.textContent.trim() !== SIZE_PROMPT) button.textContent = SIZE_PROMPT;
  }

  slot.addEventListener("change", function (e) {
    if (e.target !== sizeSelect() || !e.target.value) return;
    chosen = true;
    slot.classList.remove("needs-size");
    setTimeout(function () { sync(); onChoose(); }, 0);
  }, true);

  // Runs before Shopify's own click handler, so nothing reaches the cart without a size.
  slot.addEventListener("click", function (e) {
    var select = sizeSelect();
    if (chosen || !select || !e.target.closest(".shopify-buy__btn")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    slot.classList.add("needs-size");
    select.focus();
  }, true);

  new MutationObserver(sync).observe(slot, { childList: true, subtree: true });
  sync();
  return function () { return chosen || !sizeSelect(); };
}

/* Shows the price of the size and color picked. Until there's a size, or if that
   combination isn't made, the card keeps its own price ("from $39.99"). */
function showPrice(slot, item, component, ready) {
  var el = slot.closest(".product").querySelector(".price");
  var variant = component && component.selectedVariant;
  var money = variant && variant.price && (variant.price.amount || variant.price);
  var text = ready && money ? "$" + Number(money).toFixed(2) : item.price;
  if (el.textContent !== text) el.textContent = text;
}

function buyFallback(slot) {
  slot.innerHTML = '<span class="buy-wait">Coming to the shop soon</span>';
}

function loadBuyButtons() {
  var slots = document.querySelectorAll(".buy-slot");
  if (!slots.length) return;
  function start() {
    if (!window.ShopifyBuy || !window.ShopifyBuy.UI) {
      Array.prototype.forEach.call(slots, buyFallback);
      return;
    }
    var client = window.ShopifyBuy.buildClient({ domain: SHOPIFY.domain, storefrontAccessToken: SHOPIFY.token });
    window.ShopifyBuy.UI.onReady(client).then(function (ui) {
      Array.prototype.forEach.call(slots, function (slot) {
        var id = slot.getAttribute("data-shopify-id");
        slot.innerHTML = "";
        var item = MERCH.filter(function (p) { return p.shopifyId === id; })[0];
        var component = null;
        var started = false;
        var update = function () { showPrice(slot, item, component, hasSize()); };
        var hasSize = requireSize(slot, update);
        var options = buyOptions();
        options.product.events = {
          afterRender: function (c) {
            component = c;
            update();
            if (started) return;
            started = true;
            Object.keys(item.start || {}).forEach(function (name) {
              setTimeout(function () { c.updateVariant(name, item.start[name]); }, 0);
            });
          }
        };
        var done = ui.createComponent("product", {
          id: id,
          node: slot,
          moneyFormat: "%24%7B%7Bamount%7D%7D",
          options: options
        });
        if (done && done.catch) done.catch(function () { buyFallback(slot); });
        // a product that isn't on the Buy Button channel yet renders nothing
        setTimeout(function () { if (!slot.querySelector("button")) buyFallback(slot); }, 8000);
      });
    }).catch(function () { Array.prototype.forEach.call(slots, buyFallback); });
  }
  if (window.ShopifyBuy && window.ShopifyBuy.UI) { start(); return; }
  var s = document.createElement("script");
  s.async = true;
  s.src = SHOPIFY.sdk;
  s.onload = start;
  s.onerror = function () { Array.prototype.forEach.call(slots, buyFallback); };
  (document.head || document.body).appendChild(s);
}

document.addEventListener("DOMContentLoaded", renderMerch);
