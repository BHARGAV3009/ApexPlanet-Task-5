const qs = (s) => document.querySelector(s);
const qsa = (s) => document.querySelectorAll(s);

const overlay = qs("#overlay");
const modalContent = qs("#modal-content");
const cartCount = qs("#cart-items");
const searchIcon = qs("#search-icon");
const searchInput = qs("#search-input");
const closeSearch = qs("#close-search");

let cart = [];
let allProducts = [];

searchIcon.onclick = () => {
  searchIcon.classList.add("hide");
  searchInput.classList.remove("hide");
  closeSearch.classList.remove("hide");
  searchInput.focus();
};

closeSearch.onclick = () => {
  searchIcon.classList.remove("hide");
  searchInput.classList.add("hide");
  closeSearch.classList.add("hide");
  searchInput.value = "";
  searchProducts("");
};

qs("#cart-button").onclick = openCart;

overlay.onclick = (e) => e.target === overlay && closeModal();

qsa(".items").forEach((tab) => {
  tab.onclick = () => {
    qsa(".items").forEach((t) => t.classList.remove("active"));
    qsa(".section").forEach((s) => s.classList.add("hide"));
    tab.classList.add("active");
    qs(`#${tab.dataset.tab}`).classList.remove("hide");
  };
});

searchInput.onkeyup = (e) => searchProducts(e.target.value);

fetch("./data.json")
  .then((r) => r.json())
  .then((d) => init(d.data.categories));

function init(categories) {
  categories.forEach((c) => c.products.forEach((p) => allProducts.push(p)));
  renderBest(categories);
  renderSections(categories);
}

function renderBest(categories) {
  const box = qs("#best-products");
  categories.forEach((c) => {
    const best = c.products.filter((p) => p.rating > 4.2);
    if (!best.length) return;
    box.innerHTML += `
      <h2>${c.title}</h2>
      <div class="category">${best.map(card).join("")}</div>
    `;
  });
}

function renderSections(categories) {
  categories.forEach((c) => {
    const sec = qs(`#${c.id}-section`);
    if (!sec) return;
    sec.innerHTML = `
      <h2>${c.title}</h2>
      <div class="category">${c.products.map(card).join("")}</div>
    `;
  });
}

function card(p) {
  return `
    <div class="product-card" data-id="${p.id}">
      <img src="${p.image}" class="product-image" loading="lazy">
      <h3 class="product-name">${p.name}</h3>
      <div class="star-rating">
        <p class="rating">★ ${p.rating}</p>
        <p class="users_rating">(${p.users})</p>
      </div>
      <p class="price">₹${p.price.toLocaleString()}</p>
      <button class="add-to-cart-button">Add to cart</button>
    </div>
  `;
}

document.body.onclick = (e) => {
  const cardEl = e.target.closest(".product-card");

  if (cardEl && !e.target.matches("button")) {
    showProduct(cardEl.dataset.id);
  }

  if (e.target.matches(".add-to-cart-button")) {
    e.stopPropagation();
    addToCart(cardEl.dataset.id);
  }
};

function showProduct(id) {
  const p = allProducts.find((x) => x.id === id);

  modalContent.innerHTML = `
    <div class="product-modal">
      <span class="modal-close" onclick="closeModal()">×</span>
      <img src="${p.image}" loading= "lazy">
      <h2>${p.name}</h2>
      <p>★ ${p.rating} (${p.users})</p>
      <p>₹${p.price.toLocaleString()}</p>
      <p class="description">${p.description}</p>
      <button class="add-to-cart-button" onclick="addToCart('${p.id}')">
        Add to cart
      </button>
    </div>
  `;

  overlay.classList.remove("hide");
}

function addToCart(id) {
  const item = cart.find((p) => p.id === id);

  if (item) {
    item.qty += 1;
  } else {
    const product = allProducts.find((p) => p.id === id);
    cart.push({ ...product, qty: 1 });
  }

  updateCartCount();
}

function changeQty(id, delta) {
  const item = cart.find((p) => p.id === id);
  if (!item) return;

  item.qty += delta;

  if (item.qty <= 0) {
    cart = cart.filter((p) => p.id !== id);
  }

  openCart();
  updateCartCount();
}

function updateCartCount() {
  cartCount.textContent = cart.reduce((sum, i) => sum + i.qty, 0);
}

function getCartTotal() {
  return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
}

function openCart() {
  modalContent.innerHTML = cart.length
    ? `
      ${cart
        .map(
          (i) => `
        <div class="cart-item">
          <img src="${i.image}" loading="lazy">
          <div>
            <h3>${i.name}</h3>
            <p>₹${i.price.toLocaleString()}</p>
            <div class="quantity-controls">
              <button onclick="changeQty('${i.id}', -1)">−</button>
              <span>${i.qty}</span>
              <button onclick="changeQty('${i.id}', 1)">+</button>
            </div>
          </div>
        </div>
      `
        )
        .join("")}
      <hr>
      <h3>Total: ₹${getCartTotal().toLocaleString()}</h3>
      <button class="add-to-cart-button" onclick="placeOrder()">
        Place Order
      </button>
    `
    : "<p>Your cart is empty</p>";

  overlay.classList.remove("hide");
}

function placeOrder() {
  modalContent.innerHTML = `
    <h1>Order Placed Successfully 🎉</h1>
    <p>Total Paid: ₹${getCartTotal().toLocaleString()}</p>
    <button class="add-to-cart-button" onclick="closeModal()">
      Continue Shopping
    </button>
  `;

  cart = [];
  updateCartCount();
}

function closeModal() {
  overlay.classList.add("hide");
}

function searchProducts(q) {
  q = q.toLowerCase().trim();
  const searching = q.length > 0;

  qs("#products-container").classList.toggle("hide", searching);

  qsa(".section").forEach((s) => s.classList.remove("hide"));
  qsa("h2").forEach((h) => h.classList.toggle("hide", searching));

  qsa(".product-card").forEach((card) => {
    const name = card.querySelector(".product-name").textContent.toLowerCase();
    card.classList.toggle("hide", searching && !name.includes(q));
  });
}
