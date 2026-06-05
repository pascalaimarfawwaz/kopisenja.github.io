// 1. TOGGLE CLASS ACTIVE UNTUK HAMBURGER MENU
const navbarNav = document.querySelector(".navbar-nav");
document.querySelector("#hamburger-menu").onclick = (e) => {
  navbarNav.classList.toggle("active");
  e.preventDefault();
};

// 2. TOGGLE CLASS ACTIVE UNTUK SEARCH FORM
const searchForm = document.querySelector(".search-form");
const searchBox = document.querySelector("#search-box");
document.querySelector("#search-button").onclick = (e) => {
  searchForm.classList.toggle("active");
  searchBox.focus();
  e.preventDefault();
};

// 3. TOGGLE CLASS ACTIVE UNTUK SHOPPING CART
const shoppingCart = document.querySelector(".shopping-cart");
document.querySelector("#shopping-cart-button").onclick = (e) => {
  shoppingCart.classList.toggle("active");
  e.preventDefault();
};

// 4. KLIK DI LUAR ELEMEN UNTUK MENUTUP MENU OTOMATIS
const hm = document.querySelector("#hamburger-menu");
const sb = document.querySelector("#search-button");
const sc = document.querySelector("#shopping-cart-button");

document.addEventListener("click", function (e) {
  if (!hm.contains(e.target) && !navbarNav.contains(e.target)) {
    navbarNav.classList.remove("active");
  }
  if (!sb.contains(e.target) && !searchForm.contains(e.target)) {
    searchForm.classList.remove("active");
  }
  // Sidebar tidak menutup jika klik dilakukan di elemen keranjang atau tombol hapus
  if (
    !sc.contains(e.target) &&
    !shoppingCart.contains(e.target) &&
    !e.target.closest(".remove-item")
  ) {
    shoppingCart.classList.remove("active");
  }
});

// --- LOGIKA UTAMA: MODAL, KERANJANG & NOTIFIKASI ---
const itemDetailModal = document.querySelector("#item-detail-modal");
const shoppingCartContainer = document.querySelector(".shopping-cart");
const toast = document.querySelector("#toast-notification");
const cartBadge = document.querySelector(".shopping-bag-badge");

let toastTimer; // Variabel untuk kontrol notifikasi agar tidak nabrak

function updateCartBadge() {
  if (shoppingCartContainer && cartBadge) {
    const totalItems =
      shoppingCartContainer.querySelectorAll(".cart-item").length;
    cartBadge.classList.toggle("active", totalItems > 0);
  }
}

function updateItemPrice(cartItem) {
  const quantitySpan = cartItem.querySelector(".item-quantity");
  const priceDisplay = cartItem.querySelector(".item-price");
  const basePrice = parseInt(cartItem.getAttribute("data-base-price"));
  const totalPrice = basePrice * parseInt(quantitySpan.textContent);
  priceDisplay.textContent = `IDR ${totalPrice.toLocaleString("id-ID")}`;
}

// FUNGSI TOAST PINTAR (DIPERBAIKI: Muncul satu-satu)
function showToast(message) {
  if (!toast) return;

  // Hapus timer lama dan reset animasi
  clearTimeout(toastTimer);
  toast.classList.remove("show", "multiline");
  void toast.offsetWidth; // Force reflow agar animasi reset

  toast.textContent = message;

  if (message.includes("Berhasil") || message.includes("ditambahkan")) {
    toast.classList.add("multiline");
  } else {
    toast.classList.remove("multiline");
  }

  toast.classList.add("show");

  // Timer untuk menghilangkan notifikasi
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

document.addEventListener("click", function (e) {
  // A. KETIKA TOMBOL DETAIL MATA DIKLIK
  const detailBtn = e.target.closest(".item-detail-button");
  if (detailBtn) {
    e.preventDefault();
    const name = detailBtn.getAttribute("data-name");
    const img = detailBtn.getAttribute("data-img");
    const price = detailBtn.getAttribute("data-price");

    if (itemDetailModal) {
      itemDetailModal.querySelector(".modal-content img").src =
        `img/products/${img}`;
      itemDetailModal.querySelector(".product-content h3").textContent = name;
      itemDetailModal.querySelector(
        ".product-content .product-price",
      ).innerHTML = `IDR ${Number(price).toLocaleString("id-ID")}`;
      itemDetailModal
        .querySelector(".add-to-cart-button")
        .setAttribute("data-name", name);
      itemDetailModal.style.display = "flex";
    }
  }

  // B. KETIKA TOMBOL KERANJANG DIKLIK
  const cartBtn = e.target.closest(".add-to-cart-button");
  if (cartBtn) {
    e.preventDefault();
    let name = cartBtn.getAttribute("data-name");
    let img = "img/products/1.jpeg";
    let priceText = "IDR 50.000";

    if (cartBtn.closest(".modal-content")) {
      name = itemDetailModal.querySelector(".product-content h3").textContent;
      img = itemDetailModal
        .querySelector(".modal-content img")
        .getAttribute("src");
      priceText = itemDetailModal.querySelector(
        ".product-content .product-price",
      ).textContent;
    } else {
      const card = cartBtn.closest(".product-card");
      if (card) {
        const cardImg = card.querySelector(".product-image img");
        const cardPrice = card.querySelector(".product-price");
        if (cardImg) img = cardImg.getAttribute("src");
        if (cardPrice) priceText = cardPrice.textContent;
      }
    }

    const numericPrice = parseInt(priceText.replace(/[^0-9]/g, ""));
    let existingItem = Array.from(
      shoppingCartContainer.querySelectorAll(".cart-item"),
    ).find((item) => item.querySelector("h3").textContent === name);

    if (existingItem) {
      const quantitySpan = existingItem.querySelector(".item-quantity");
      quantitySpan.textContent = parseInt(quantitySpan.textContent) + 1;
      updateItemPrice(existingItem);
      showToast(
        `Jumlah "${name}" ditambah menjadi ${quantitySpan.textContent}!`,
      );
    } else {
      shoppingCartContainer.insertAdjacentHTML(
        "afterbegin",
        `
        <div class="cart-item" data-base-price="${numericPrice}">
          <img src="${img}" alt="${name}">
          <div class="item-detail">
            <h3>${name}</h3>
            <div class="item-price">${priceText}</div>
            <div class="quantity-control" style="display: flex; align-items: center; gap: 1rem; margin-top: 0.5rem;">
              <button class="btn-minus">-</button>
              <span class="item-quantity">1</span>
              <button class="btn-plus">+</button>
            </div>
          </div>
          <i data-feather="trash-2" class="remove-item"></i>
        </div>`,
      );
      if (typeof feather !== "undefined") feather.replace();
      showToast(`Berhasil menambahkan "${name}" ke keranjang!`);
      updateCartBadge();
    }
  }
});

// MANAGEMENT KLIK DI KERANJANG
if (shoppingCartContainer) {
  shoppingCartContainer.addEventListener("click", function (e) {
    const cartItem = e.target.closest(".cart-item");
    if (!cartItem) return;

    if (
      e.target.classList.contains("remove-item") ||
      e.target.closest(".remove-item")
    ) {
      cartItem.remove();
      updateCartBadge();
      // Auto tutup sidebar jika item habis
      if (shoppingCartContainer.querySelectorAll(".cart-item").length === 0) {
        shoppingCart.classList.remove("active");
      }
    }
    if (e.target.classList.contains("btn-plus")) {
      const qty = cartItem.querySelector(".item-quantity");
      qty.textContent = parseInt(qty.textContent) + 1;
      updateItemPrice(cartItem);
    }
    if (e.target.classList.contains("btn-minus")) {
      const qty = cartItem.querySelector(".item-quantity");
      if (parseInt(qty.textContent) > 1) {
        qty.textContent = parseInt(qty.textContent) - 1;
        updateItemPrice(cartItem);
      } else {
        showToast("Batas minimal jumlah produk adalah 1!");
      }
    }
  });
}

// CLOSE MODAL
const closeIcon = document.querySelector(".modal .close-icon");
if (closeIcon) {
  closeIcon.onclick = (e) => {
    itemDetailModal.style.display = "none";
    e.preventDefault();
  };
}

updateCartBadge();
