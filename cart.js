let cart = JSON.parse(localStorage.getItem("cart")) || [];

// ✅ Step 1: Fix missing qty
cart = cart.map(item => {
  if (!item.qty) item.qty = 1;
  return item;
});

// ✅ Step 2: Merge duplicate products by ID
let mergedCart = [];

cart.forEach(item => {
  let existing = mergedCart.find(p => p.ID === item.ID);

  if (existing) {
    existing.qty += item.qty; // Add quantities together
  } else {
    mergedCart.push(item);
  }
});

// Replace cart with merged version
cart = mergedCart;

// Save cleaned cart
localStorage.setItem("cart", JSON.stringify(cart));

function displayCart() {
  const cartDiv = document.getElementById("cart-items");
  const totalSpan = document.getElementById("total");

  cartDiv.innerHTML = "";

  let total = 0;

  cart.forEach((item, index) => {
    let qty = item.qty || 1;
    let itemTotal = Number(item.Price) * qty;
    total += itemTotal;

    cartDiv.innerHTML += `
      <div class="cart-item">

        <!-- Thumbnail -->
        <img 
          src="https://drive.google.com/thumbnail?id=${item.Image_ID}&sz=w100"
          class="cart-thumb"
        >

        <!-- Info -->
        <div class="cart-info">
          <h3>${item.Name}</h3>
          <p>₹${item.Price} × ${qty}</p>
          <p><b>Subtotal:</b> ₹${itemTotal}</p>
        </div>

        <!-- Quantity Controls -->
        <div class="qty-controls">
          <button onclick="decreaseQty(${index})">−</button>
            <input class="qty-input" type="number" inputmode="numeric" min="0"
            value="${qty}" aria-label="Quantity" onchange="setQty(${index}, this.value)">
          <button onclick="increaseQty(${index})">+</button>
        </div>

        <!-- Remove -->
        <button class="remove-btn" onclick="removeItem(${index})">
          🗑 Remove
        </button>

      </div>
    `;
  });

  totalSpan.innerText = total;
}

// Increase Quantity
function increaseQty(index) {
  setQty(index, cart[index].qty + 1);
}

// Set Quantity (limited to stock; 0 removes the item)
function setQty(index, value) {
  let qty = value === "" ? cart[index].qty : Math.max(0, Math.floor(Number(value)));
  const stock = Number(cart[index].Stock);
  if (qty > stock) {
    alert("Only " + stock + " available.");
    qty = stock;
  }
  if (qty) cart[index].qty = qty;
  else cart.splice(index, 1);
  saveCart();
}

// Decrease Quantity
function decreaseQty(index) {
  if (cart[index].qty > 1) {
    cart[index].qty -= 1;
  } else {
    cart.splice(index, 1);
  }
  saveCart();
}

// Remove Item
function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
}

// Save + Refresh
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
}

displayCart();

// Reset Entire Cart
function resetCart() {
  if (confirm("Are you sure you want to empty the cart?")) {
    cart = [];
    localStorage.removeItem("cart");
    displayCart();
  }
}

// Block checkout when the cart is empty
document.querySelector('a[href="customer-details.html"]').addEventListener("click", e => {
  if (!cart.length) {
    e.preventDefault();
    alert("The cart is empty, please add the items to the cart.");
  }
});
