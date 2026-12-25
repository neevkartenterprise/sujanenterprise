// Block direct access with an empty cart
if (!(JSON.parse(localStorage.getItem("cart")) || []).length) {
  alert("The cart is empty, please add the items to the cart.");
  location.replace("index.html");
}

// ================== ORDER SETUP ==================
const orderId = "SJ_ORD" + Date.now();

const API_URL =
  "https://script.google.com/macros/s/AKfycbyxZC6YO8XxroADY5MsO-2YBJFmPBN1jqg-tLLigRRcarVqktMTA6yjoCfCwmUB9U-xqw/exec";

// ================== LOAD DATA ==================
const cart = JSON.parse(localStorage.getItem("cart")) || [];
const deliveryCharge = Number(localStorage.getItem("deliveryCharge")) || 0;

// ================== CALCULATIONS ==================
const itemsTotal = cart.reduce(
  (sum, item) => sum + Number(item.Price) * item.qty,
  0
);

const finalPayable = itemsTotal + deliveryCharge;

// ================== UPDATE UI ==================
document.getElementById("delivery-charge").innerText = deliveryCharge;
document.getElementById("final-total").innerText = finalPayable;

// ================== ORDER SUMMARY ==================
function showSummary() {
  const summaryDiv = document.getElementById("order-summary");
  summaryDiv.innerHTML = "";

  cart.forEach(item => {
    const rate = Number(item.Price);
    const qty = item.qty;
    const amount = rate * qty;

    summaryDiv.innerHTML += `
      <div class="summary-line">
        <span>${item.Name}</span>
        <span>₹${rate} × ${qty} = ₹${amount}</span>
      </div>
    `;
  });

  summaryDiv.innerHTML += `
    <hr>
    <div><b>Order Total: ₹${itemsTotal}</b></div>
  `;
}

showSummary();

// ================== SUBMIT ORDER ==================
async function submitOrder() {

  const utrValue = document.getElementById("utr").value.trim();

  if (!cart.length) {
    document.getElementById("status").innerText = "❌ Your cart is empty.";
    return;
  }

  if (!/^\d{12}$/.test(utrValue)) {
    document.getElementById("status").innerText =
      "❌ Please enter the 12-digit UTR number.";
    return;
  }

  const customerDetails =
    JSON.parse(localStorage.getItem("customerDetails"));

  if (!customerDetails) {
    document.getElementById("status").innerText =
      "❌ Customer details missing.";
    return;
  }

  const orderData = {
    action: "submitOrder",
    orderId,
    customer: customerDetails,
    cart,
    orderTotal: itemsTotal,
    deliveryCharge,
    totalAmount: finalPayable,
    utr: utrValue
  };

  document.getElementById("status").innerText =
    "⏳ Submitting order...";
  document.getElementById("submit-btn").disabled = true;

  try {

    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(orderData)
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || "Order failed");
    }

    document.getElementById("status").innerHTML =
      "🎉 Order Submitted Successfully!";

    localStorage.removeItem("cart");
    localStorage.removeItem("deliveryCharge");
    localStorage.removeItem("customerDetails");

    document.getElementById("submit-btn").disabled = true;
    document.getElementById("submit-btn").innerText =
      "Order Placed ✅";

    setTimeout(() => {
      window.location.href = "index.html";
    }, 3000);

  } catch (err) {
    console.error(err);
    document.getElementById("status").innerText =
      "❌ " + err.message;
    document.getElementById("submit-btn").disabled = false;
  }
}

// ================== GENERATE UPI ==================
if (cart.length) generateUPIQRCode(orderId, finalPayable);
