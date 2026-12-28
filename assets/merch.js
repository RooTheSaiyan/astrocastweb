/* The Astrocast merch catalogue.
   Checkout happens on the Printify Pop-Up Store at shop.theastrocast.com.
   Once the store is live, paste each product's own store link into "url".
   Until then every button opens the store's front page. */
var SHOP_URL = "https://shop.theastrocast.com";

var MERCH = [
  {
    id: "hoodie",
    name: "Fight Light Pollution Hoodie",
    tag: "Bortle 1 skies for all",
    price: "$57.99",
    img: "hoodie.jpg",
    blurb: "Heavy black fleece hoodie with the Bortle 1 for Earth equation and FIGHT LIGHT POLLUTION on the chest, and The Astrocast lettering on the back.",
    options: "Black · XS to 3XL",
    featured: true,
    url: ""
  },
  {
    id: "terminology-tee",
    name: "Astro-Terminology Tee",
    tag: "Every word you hear on the show",
    price: "from $39.99",
    img: "terminology-tee.jpg",
    blurb: "Soft jersey tee with the logo over the heart and a retro back print framed by astronomy terms.",
    options: "10 colors · XS to 5XL",
    url: ""
  },
  {
    id: "dark-tee",
    name: "Astronomers Do It in the Dark Tee",
    tag: "Softstyle crew neck",
    price: "from $39.99",
    img: "dark-tee.jpg",
    blurb: "Lightweight ring-spun cotton tee with The Astrocast on the front and a space quote on the back.",
    options: "Black · XS to 5XL",
    url: ""
  },
  {
    id: "dad-cap",
    name: "The Astrocast Dad Cap",
    tag: "Telescope on the back",
    price: "$39.99",
    img: "dad-cap.jpg",
    blurb: "Low-profile cotton cap with embroidered logo, brass buckle and a small telescope stitched on the back.",
    options: "9 colors · one size",
    url: ""
  },
  {
    id: "flat-bill-cap",
    name: "Embroidered Flat Bill Cap",
    tag: "Snapback",
    price: "$34.99",
    img: "flat-bill-cap.jpg",
    blurb: "Structured five-panel cap in cotton twill with the full-color Astrocast logo and a green undervisor.",
    options: "3 colors · one size",
    url: ""
  },
  {
    id: "beanie",
    name: "The Astrocast Beanie",
    tag: "For cold nights at the scope",
    price: "$29.99",
    img: "beanie.jpg",
    blurb: "Cuffed knit beanie with embroidered Astrocast lettering. Warm, stretchy and made for long sessions.",
    options: "Royal, black or baby pink",
    url: ""
  },
  {
    id: "sticker",
    name: "Just Say No to Light Pollution Bumper Sticker",
    tag: "With a QR code to the show",
    price: "$14.99",
    img: "sticker.jpg",
    blurb: "11 by 3 inch matte vinyl sticker for your car. The QR code sends people straight to the podcast.",
    options: "11 × 3 in · weatherproof",
    url: ""
  }
];

function merchEscape(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function merchLink(p) {
  return p.url || SHOP_URL;
}

/* Renders the catalogue into every element with data-merch="grid".
   data-base points at the images folder, data-detail="1" adds descriptions. */
function renderMerch() {
  var grids = document.querySelectorAll('[data-merch="grid"]');
  Array.prototype.forEach.call(grids, function (grid) {
    var base = grid.getAttribute("data-base") || "images/merch/";
    var detail = grid.getAttribute("data-detail") === "1";
    grid.innerHTML = MERCH.map(function (p) {
      return '<article class="product' + (p.featured ? " featured" : "") + '">' +
        '<a class="product-img" href="' + merchEscape(merchLink(p)) + '" target="_blank" rel="noopener">' +
          '<img src="' + base + merchEscape(p.img) + '" alt="' + merchEscape(p.name) + '" loading="lazy" width="720" height="720">' +
        '</a>' +
        '<div class="product-body">' +
          '<p class="product-tag">' + merchEscape(p.tag) + '</p>' +
          '<h3>' + merchEscape(p.name) + '</h3>' +
          (detail ? '<p class="product-blurb">' + merchEscape(p.blurb) + '</p>' : '') +
          (detail ? '<p class="product-options">' + merchEscape(p.options) + '</p>' : '') +
          '<div class="product-foot">' +
            '<span class="price">' + merchEscape(p.price) + '</span>' +
            '<a class="btn btn-small" href="' + merchEscape(merchLink(p)) + '" target="_blank" rel="noopener">Shop</a>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join("");
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-shop]"), function (a) {
    a.href = SHOP_URL;
  });
}

document.addEventListener("DOMContentLoaded", renderMerch);
