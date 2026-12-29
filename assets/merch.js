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
    img: "terminology-tee.jpg",
    blurb: "Soft jersey tee with the logo over the heart and a retro back print framed by astronomy terms.",
    options: "10 colors · XS to 5XL"
  },
  {
    id: "dark-tee",
    shopifyId: "15661861929325",
    name: "Astronomers Do It in the Dark Tee",
    tag: "Softstyle crew neck",
    price: "from $39.99",
    img: "dark-tee.jpg",
    blurb: "Lightweight ring-spun cotton tee with The Astrocast on the front and a space quote on the back.",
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
    blurb: "Structured five-panel cap in cotton twill with the full-color Astrocast logo and a green undervisor.",
    options: "3 colors · one size"
  },
  {
    id: "beanie",
    shopifyId: "15661861339501",
    name: "The Astrocast Beanie",
    tag: "For cold nights at the scope",
    price: "$29.99",
    img: "beanie.jpg",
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
    blurb: "11 by 3 inch matte vinyl sticker for your car. The QR code sends people straight to the podcast.",
    options: "11 × 3 in · weatherproof"
  }
];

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
    grid.innerHTML = MERCH.filter(function (p) { return !p.hidden; }).map(function (p) {
      return '<article class="product' + (p.featured ? " featured" : "") + '" id="' + merchEscape(p.id) + '">' +
        '<div class="product-img">' +
          '<img src="' + base + merchEscape(p.img) + '" alt="' + merchEscape(p.name) + '" loading="lazy" width="720" height="720">' +
        '</div>' +
        '<div class="product-body">' +
          '<p class="product-tag">' + merchEscape(p.tag) + '</p>' +
          '<h3>' + merchEscape(p.name) + '</h3>' +
          (detail ? '<p class="product-blurb">' + merchEscape(p.blurb) + '</p>' : '') +
          (detail ? '<p class="product-options">' + merchEscape(p.options) + '</p>' : '') +
          '<p class="price">' + merchEscape(p.price) + '</p>' +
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
        var done = ui.createComponent("product", {
          id: id,
          node: slot,
          moneyFormat: "%24%7B%7Bamount%7D%7D",
          options: buyOptions()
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
