// Block direct access with an empty cart
if (!(JSON.parse(localStorage.getItem("cart")) || []).length) {
  alert("The cart is empty, please add the items to the cart.");
  location.replace("index.html");
}

/**************************************
 * CONFIG
 **************************************/
const DELIVERY_API =
  "https://script.google.com/macros/s/AKfycbzXfcMV13Pwr49rqcR1GXCl_xDbr8HN4uTm1nwQlJcKPa-NUJgVTVSme7XI-GDHENnQ/exec?action=getDeliveryAreas";

/**************************************
 * GLOBAL
 **************************************/
let deliveryMap = {};

/**************************************
 * LOAD AREA + DELIVERY CHARGES
 **************************************/
async function loadDeliveryCharges() {
  try {
    console.log("📡 Fetching delivery areas...");

    const res = await fetch(DELIVERY_API, { cache: "no-store" });

    if (!res.ok) {
      throw new Error("HTTP error " + res.status);
    }

    const data = await res.json();
    console.log("✅ Delivery API data:", data);

    if (!Array.isArray(data)) {
      throw new Error("Invalid API response format");
    }

    const areaSelect = document.getElementById("area");

    // reset dropdown
    areaSelect.innerHTML =
      `<option value="">Select Area / Road *</option>`;

    deliveryMap = {};

    data.forEach(item => {
      if (!item.area) return;

      const areaName = item.area.trim();
      const charge = Number(item.deliveryCharge);

      if (isNaN(charge)) return;

      deliveryMap[areaName.toLowerCase()] = charge;

      const opt = document.createElement("option");
      opt.value = areaName;
      opt.textContent = areaName;
      areaSelect.appendChild(opt);
    });

    console.log("🗺️ Loaded Areas:", Object.keys(deliveryMap).length);

  } catch (err) {
    console.error("❌ Failed to load delivery areas:", err);
    alert("❌ Unable to load delivery areas. Please refresh.");
  }
}

// MUST be called immediately (no dependency on inputs)
loadDeliveryCharges();

/**************************************
 * CALCULATE DELIVERY & SAVE DETAILS
 **************************************/
function calculateDelivery() {
  const name = document.getElementById("cust-name").value.trim();
  const phone = document.getElementById("cust-phone").value.trim();
  const addr1 = document.getElementById("addr1").value.trim();
  const addr2 = document.getElementById("addr2").value.trim();
  const area = document.getElementById("area").value;

  if (!name || !phone || !addr1 || !addr2 || !area) {
    alert("❌ Please fill all mandatory fields.");
    return;
  }

  if (!/^[6-9]\d{9}$/.test(phone)) {
    alert("❌ Please enter a valid 10-digit mobile number.");
    return;
  }

  const charge = deliveryMap[area.toLowerCase()];

  if (charge === undefined) {
    alert("❌ Delivery not available for selected area.");
    return;
  }

  document.getElementById("delivery-info").innerHTML =
    `🚚 Delivery Charges: <b>₹${charge}</b> will be added`;

  localStorage.setItem("deliveryCharge", charge);

  const email = document.getElementById("cust-email").value.trim();

  if (!email) {
    alert("❌ Please enter your email address.");
    return;
  }
  
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    alert("❌ Please enter a valid email address.");
    return;
  }
  
  localStorage.setItem(
    "customerDetails",
    JSON.stringify({
      name,
      phone,
      email,
      addressLine1: addr1,
      addressLine2: addr2,
      area,
      city: "Vadodara",
      state: "Gujarat",
      country: "India",
      fullAddress: `${addr1}, ${addr2}, ${area}, Vadodara, Gujarat, India`
    })
  );

  document.getElementById("proceed-btn").style.display = "inline-block";
}

/**************************************
 * NAVIGATION
 **************************************/
function goCheckout() {
  window.location.href = "checkout.html";
}

/************************************************
 * AUTO APPLY DELIVERY ON AREA SELECT
 * (SAFE - DOES NOT MODIFY EXISTING FUNCTION)
 ************************************************/

(function () {

  const areaDropdown = document.getElementById("area");

  if (!areaDropdown) return;

  areaDropdown.addEventListener("change", function () {

    const area = this.value;

    // Do nothing if no area selected
    if (!area) return;

    const charge = deliveryMap[area.toLowerCase()];

    if (charge === undefined) return;

    // ✅ Show delivery instantly
    document.getElementById("delivery-info").innerHTML =
      `🚚 Delivery Charges: <b>₹${charge}</b> will be added`;

    // ✅ Save charge immediately
    localStorage.setItem("deliveryCharge", charge);

    // Show proceed button (optional UX improvement)
    document.getElementById("proceed-btn").style.display = "inline-block";

  });

})();

/************************************************
 * AUTO DELIVERY + AUTO SAVE + AUTO VALIDATION
 * (FULLY REPLACES "NEXT" BUTTON FLOW)
 ************************************************/

(function () {

  const fields = [
    "cust-name",
    "cust-phone",
    "cust-email",
    "addr1",
    "addr2",
    "area"
  ];

  const proceedBtn = document.getElementById("proceed-btn");

  function validateAndSave() {

    const name = document.getElementById("cust-name").value.trim();
    const phone = document.getElementById("cust-phone").value.trim();
    const email = document.getElementById("cust-email").value.trim();
    const addr1 = document.getElementById("addr1").value.trim();
    const addr2 = document.getElementById("addr2").value.trim();
    const area = document.getElementById("area").value;

    // Basic validation
    if (!name || !phone || !email || !addr1 || !addr2 || !area) {
      proceedBtn.disabled = true;
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      proceedBtn.disabled = true;
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      proceedBtn.disabled = true;
      return;
    }

    const charge = deliveryMap[area.toLowerCase()];

    if (charge === undefined) {
      proceedBtn.disabled = true;
      return;
    }

    // ✅ Show delivery instantly
    document.getElementById("delivery-info").innerHTML =
      `🚚 Delivery Charges: <b>₹${charge}</b> will be added`;

    // ✅ Save delivery charge
    localStorage.setItem("deliveryCharge", charge);

    // ✅ Save customer details
    localStorage.setItem(
      "customerDetails",
      JSON.stringify({
        name,
        phone,
        email,
        addressLine1: addr1,
        addressLine2: addr2,
        area,
        city: "Vadodara",
        state: "Gujarat",
        country: "India",
        fullAddress: `${addr1}, ${addr2}, ${area}, Vadodara, Gujarat, India`
      })
    );

    // ✅ Enable Proceed button
    proceedBtn.disabled = false;
  }

  // Attach listeners to all fields
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;

    el.addEventListener("input", validateAndSave);
    el.addEventListener("change", validateAndSave);
  });

})();

// Show why the Proceed button is disabled
(function () {
  const btn = document.getElementById("proceed-btn");
  const msg = document.createElement("p");
  msg.style.color = "#c0392b";
  document.getElementById("action-buttons").before(msg);

  function showHint() {
    const val = id => document.getElementById(id).value.trim();
    const phone = val("cust-phone"), email = val("cust-email");
    let text = "";
    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      text = "Enter a 10-digit mobile number starting with 6, 7, 8 or 9.";
    } else if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      text = "Enter a valid email address.";
    } else if (btn.disabled) {
      text = "Please fill all fields marked *.";
    }
    msg.textContent = text;
  }

  ["cust-name", "cust-phone", "cust-email", "addr1", "addr2", "area"].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener("input", showHint);
    el.addEventListener("change", showHint);
  });
})();
