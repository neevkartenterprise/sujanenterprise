const IS_ADMIN = location.pathname.toLowerCase().includes("admin");

// Header for pages that don't have one
if (!document.querySelector(".header")) {
  document.body.classList.add("has-top");
  document.body.insertAdjacentHTML("afterbegin",
    '<div class="header"><h1><a href="index.html">Sujan Enterprise</a></h1>' +
    (IS_ADMIN ? '' : '<a href="cart.html" class="cart-link">🛍 Cart</a>') +
    '</div>');
}

// Footer for every page
const links = IS_ADMIN ? '' :
  '<strong>Sujan Enterprise</strong>' +
  '<p>Delivery only within Vadodara City, Gujarat</p>' +
  '<p><a href="index.html">Home</a> · <a href="returns.html">Returns & Refunds</a> · ' +
  '<a href="contact.html">Contact Us</a></p>';

document.body.insertAdjacentHTML("beforeend",
  '<footer class="site-footer">' + links +
  '<p>© ' + new Date().getFullYear() + ' Sujan Enterprise</p></footer>');
