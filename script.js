const API_URL = "https://script.google.com/macros/s/AKfycbyxZC6YO8XxroADY5MsO-2YBJFmPBN1jqg-tLLigRRcarVqktMTA6yjoCfCwmUB9U-xqw/exec";

let products = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

const NO_IMAGE = "https://drive.google.com/thumbnail?id=19QBjJZ9UBe4AE3o_vEIj6GOSm35B9Hxp&sz=w300";

const esc = v => String(v).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

// Load Products from Sheet
async function loadProducts() {
  const list = document.getElementById("product-list");
  list.innerHTML = "<p>Loading products...</p>";
  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Invalid product list");
    products = data;
    syncCart();
    showResults();
  } catch (err) {
    console.error(err);
    list.innerHTML = "<p>Unable to load products. Please refresh.</p>";
  }
}

// Update saved cart with latest price and stock
function syncCart() {
  cart = cart.map(item => {
    const p = products.find(x => x.ID === item.ID);
    if (!p) return null;
    const qty = Math.min(item.qty || 1, Number(p.Stock));
    return qty > 0 ? { ...p, qty } : null;
  }).filter(Boolean);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

const rupees = n => "₹" + Number(n).toLocaleString("en-IN");

function displayProducts(items) {
  const list = document.getElementById("product-list");

  // Build all cards first, then put them on the page once
  list.innerHTML = items.map(p => {
    const price = Number(p.Price);
    const mrp = Number(p.MRP) || 0;
    const save = mrp > price ? mrp - price : 0;
    const off = save ? Math.floor(save * 100 / mrp) : 0;

    return `
      <div class="product">
        <img
          loading="lazy"
          decoding="async"
          src="https://drive.google.com/thumbnail?id=${esc(p.Image_ID)}&sz=w300"
          alt="${esc(p.Name)}"
          onerror="this.onerror=null;this.src=NO_IMAGE"
        >
        <h3>${esc(p.Name)}</h3>
        <div class="price-row">
          ${save ? `<span class="mrp">MRP <s>${rupees(mrp)}</s></span>` : ""}
          <span class="price">${rupees(price)}</span>
        </div>
        ${save ? `<div class="save-strip">Save ${rupees(save)}${off >= 1 ? ` · ${off}% off` : ""}</div>` : ""}
        ${Number(p.Stock) > 0 ? getCartButton(p.ID) : "<button disabled>Out of stock</button>"}
      </div>
    `;
  }).join("");
}

function decreaseFromCart(id) {
  let item = cart.find(p => p.ID === id);

  if (!item) return;

  if (item.qty > 1) {
    item.qty -= 1;
  } else {
    // Remove item if qty becomes 0
    cart = cart.filter(p => p.ID !== id);
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  updateCartCount();
  showResults();
}

//If cart is emplty
function toggleCartAccess() {
  const cartLink = document.getElementById("cart-link");
  const tooltip = document.getElementById("cart-tooltip");

  if (cart.length === 0) {
    cartLink.classList.add("disabled-cart");
    cartLink.style.pointerEvents = "none";
    cartLink.style.opacity = "0.6";

    tooltip.style.display = "none"; // shown via hover only
  } else {
    cartLink.classList.remove("disabled-cart");
    cartLink.style.pointerEvents = "auto";
    cartLink.style.opacity = "1";
  }
}


function getCartButton(id) {
  let item = cart.find(p => p.ID === id);

  // If not in cart → show Add button
  if (!item) {
    return `<button onclick="addToCart('${id}')">Add to Cart</button>`;
  }

  // If already in cart → show quantity controls
  return `
    <div class="product-qty">
      <button onclick="decreaseFromCart('${id}')">−</button>
        <input class="qty-input" type="number" inputmode="numeric" min="0"
        value="${item.qty}" aria-label="Quantity" onchange="setQty('${id}', this)">
      <button onclick="addToCart('${id}')">+</button>
    </div>
  `;
}

// Quantity typed by the customer
function setQty(id, input) {
  const item = cart.find(p => p.ID === id);
  if (!item) return;
  const stock = Number(products.find(p => p.ID === id).Stock);
  let qty = input.value === "" ? item.qty : Math.max(0, Math.floor(Number(input.value)));
  if (qty > stock) {
    alert("Only " + stock + " available.");
    qty = stock;
  }
  item.qty = qty;
  if (!qty) cart = cart.filter(p => p.ID !== id);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  if (qty) input.value = qty;
  else showResults();
}

// Add to Cart
function addToCart(id) {
  const product = products.find(p => p.ID === id);

  // Check if product already in cart
  let existing = cart.find(item => item.ID === id);

  if ((existing ? existing.qty : 0) >= Number(product.Stock)) {
    alert("No more stock available.");
    return;
  }

  if (existing) {
    existing.qty += 1; // Increase quantity
  } else {
    product.qty = 1; // Add new item with qty
    cart.push(product);
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();

  // ✅ Refresh Product UI
  showResults();
}

// Update Cart Count
function updateCartCount() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cart-count").innerText = totalItems;

  toggleCartAccess(); // ✅ important. Do not allow access if cart is empty.
}

// Search Feature: every typed word must be in the product name
function showResults() {
  const words = document.getElementById("search").value
    .toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = products.filter(p => {
    const name = String(p.Name).toLowerCase();
    return words.every(word => name.includes(word));
  });
  displayProducts(filtered);
  if (!filtered.length) {
    document.getElementById("product-list").innerHTML = "<p>No matching products found.</p>";
  }
}

document.getElementById("search").addEventListener("input", showResults);

// Initial Load
loadProducts();
updateCartCount();
toggleCartAccess();
