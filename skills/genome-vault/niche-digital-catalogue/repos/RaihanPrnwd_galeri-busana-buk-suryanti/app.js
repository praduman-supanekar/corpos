(function () {
  "use strict";

  const CFG = window.STORE_CONFIG || {};
  const PRODUCTS = window.PRODUCTS || [];
  const FEED_DATA = window.ACTIVITY_FEED_DATA || [];
  const CATEGORIES = ["Semua", "Dress & Abaya", "Atasan", "Celana & Kulot", "Mukena"];
  const CART_KEY = "galeri_buk_suryanti_cart_v2";

  const state = {
    category: "Semua",
    search: "",
    sort: "newest",
    cart: loadCart(),
    activeProduct: null,
    activeGalleryIdx: 0,
    selectedVariant: null,
    selectedSize: null,
    csOpen: false,
    csGreeted: false
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore storage quota errors
    }
  }

  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function waUrl(message) {
    const phone = String(CFG.whatsappNumber || "").replace(/\D/g, "");
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  function initBranding() {
    const name = CFG.storeName || "Galeri Busana Buk Suryanti";
    document.title = `${name} — Butik Busana Muslim & Fashion Wanita`;
    document.querySelectorAll("[data-brand-name]").forEach((el) => {
      el.textContent = name;
    });
    const heroImg = $("#heroImage");
    if (heroImg && CFG.heroImage) heroImg.src = CFG.heroImage;
    const generalWa = waUrl(`Halo ${name}, saya ingin berkonsultasi mengenai koleksi busana.`);
    $("#heroWaBtn").href = generalWa;
    $("#footerWaLink").href = generalWa;
    $("#footerHours").textContent = CFG.operationalHours || "";
    $("#footerLocation").textContent = CFG.storeLocation || "Indonesia";
    $("#footerShipping").textContent = CFG.shippingInfo || "";
    $("#footerIgLink").href = (CFG.socials && CFG.socials.instagram) || "#";
    $("#footerTiktokLink").href = (CFG.socials && CFG.socials.tiktok) || "#";
    $("#footerYear").textContent = new Date().getFullYear();
  }

  // Visual Lookbook Category Cards
  function renderLookbook() {
    const wrap = $("#catLookbook");
    if (!wrap) return;
    const tiles = [
      { cat: "Dress & Abaya", sub: "Anggun & Busui Friendly", img: "Assets/Melina Abaya Dress.jpg" },
      { cat: "Atasan", sub: "Motif & Kasual Adem", img: "Assets/Atasan/77d4eb8b-16dc-4109-af37-e1b576ea60ce.jpg" },
      { cat: "Celana & Kulot", sub: "Mocci & Kulot Barel", img: "Assets/Kulot Barel/18c15276-765e-47ea-a159-44c92c973016.jpg" },
      { cat: "Mukena", sub: "Rayon Halus + Pouch", img: "Assets/Mukena Lisa Princes/0a06967c-62d3-42a1-a251-d9a6a5c366fa.jpg" }
    ];
    wrap.innerHTML = "";
    tiles.forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-tile";
      btn.innerHTML = `
        <img src="${t.img}" alt="${t.cat}" loading="lazy">
        <div class="cat-tile-label">
          <strong>${t.cat}</strong>
          <span>${t.sub}</span>
        </div>
      `;
      btn.addEventListener("click", () => {
        state.category = t.cat;
        renderCategories();
        renderProducts();
        $("#katalog").scrollIntoView({ behavior: "smooth" });
      });
      wrap.appendChild(btn);
    });
  }

  function renderCategories() {
    const wrap = $("#categoryPills");
    wrap.innerHTML = "";
    CATEGORIES.forEach((cat) => {
      const count = cat === "Semua" ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === cat).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill" + (state.category === cat ? " active" : "");
      btn.textContent = `${cat} (${count})`;
      btn.addEventListener("click", () => {
        state.category = cat;
        renderCategories();
        renderProducts();
      });
      wrap.appendChild(btn);
    });
  }

  function getFilteredProducts() {
    const q = state.search.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      const matchCat = state.category === "Semua" || p.category === state.category;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return list;
  }

  function renderProducts() {
    const grid = $("#productGrid");
    const list = getFilteredProducts();
    $("#resultMeta").textContent = `Menampilkan ${list.length} dari ${PRODUCTS.length} koleksi`;
    grid.innerHTML = "";

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state">Produk tidak ditemukan. Coba kata kunci atau kategori lain.</div>`;
      return;
    }

    list.forEach((p) => {
      const card = document.createElement("article");
      card.className = "product-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Lihat detail ${p.name}`);

      const badgeClass =
        p.badge === "Baru"
          ? "badge-baru"
          : p.badge === "Terlaris"
            ? "badge-terlaris"
            : p.badge === "Diskon"
              ? "badge-diskon"
              : "";

      const discountPct =
        p.originalPrice && p.originalPrice > p.price
          ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
          : 0;

      const dotsHtml = p.variants
        .map(
          (v) =>
            `<span class="color-dot" title="${v.name}" data-img-idx="${v.imageIndex ?? 0}" style="background:${v.hex}"></span>`
        )
        .join("");

      card.innerHTML = `
        <div class="product-media">
          ${p.badge ? `<span class="badge ${badgeClass}">${p.badge}</span>` : ""}
          <img class="img-primary" src="${p.images[0]}" alt="${p.name}" loading="lazy">
          ${p.images[1] ? `<img class="img-secondary" src="${p.images[1]}" alt="${p.name} varian lain" loading="lazy">` : ""}
          ${p.images.length > 1 ? `<span class="photo-count">${p.images.length} foto</span>` : ""}
          <span class="quick-view-pill">Lihat Detail &amp; Ukuran</span>
        </div>
        <div class="product-body">
          <span class="product-cat">${p.category}</span>
          <h3 class="product-title">${p.name}</h3>
          <div class="price-row">
            <span class="price">${rupiah(p.price)}</span>
            ${p.originalPrice ? `<span class="price-old">${rupiah(p.originalPrice)}</span>` : ""}
            ${discountPct ? `<span class="discount-tag">-${discountPct}%</span>` : ""}
          </div>
          <div class="color-dots" aria-label="Pilihan varian">${dotsHtml}</div>
        </div>
      `;

      // Interactive swatch preview on desktop hover
      const primaryImg = card.querySelector(".img-primary");
      card.querySelectorAll(".color-dot").forEach((dot) => {
        dot.addEventListener("mouseenter", () => {
          const idx = Number(dot.dataset.imgIdx);
          if (p.images[idx]) primaryImg.src = p.images[idx];
        });
      });

      card.addEventListener("click", () => openProductModal(p));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProductModal(p);
        }
      });
      grid.appendChild(card);
    });
  }

  function openProductModal(product) {
    state.activeProduct = product;
    state.activeGalleryIdx = 0;
    state.selectedVariant = null;
    state.selectedSize = null;

    const modalBody = $("#modalContent");
    const hasMulti = product.images.length > 1;
    const thumbsHtml = product.images
      .map(
        (src, i) => `
        <button type="button" class="thumb-btn ${i === 0 ? "active" : ""}" data-idx="${i}" aria-label="Foto ${i + 1}">
          <img src="${src}" alt="${product.name} ${i + 1}">
        </button>`
      )
      .join("");

    const variantsHtml = product.variants
      .map(
        (v) => `
        <button type="button" class="opt-btn" data-variant="${v.name}" data-img-idx="${v.imageIndex ?? 0}">
          <span class="color-dot" style="background:${v.hex}"></span>${v.name}
        </button>`
      )
      .join("");

    const sizesHtml = product.sizes
      .map((s) => `<button type="button" class="opt-btn" data-size="${s}">${s}</button>`)
      .join("");

    const chartRows = product.sizeChart
      .map((r) => `<tr><td><strong>${r.size}</strong></td><td>${r.ld}</td><td>${r.lp}</td><td>${r.panjang}</td></tr>`)
      .join("");

    modalBody.innerHTML = `
      <div>
        <div class="gallery-main">
          <img id="modalMainImg" src="${product.images[0]}" alt="${product.name}">
          ${
            hasMulti
              ? `<button type="button" class="gallery-nav-btn prev" id="galPrev" aria-label="Foto sebelumnya">&#8249;</button>
                 <button type="button" class="gallery-nav-btn next" id="galNext" aria-label="Foto berikutnya">&#8250;</button>`
              : ""
          }
        </div>
        ${hasMulti ? `<div class="gallery-thumbs">${thumbsHtml}</div>` : ""}
      </div>
      <div class="detail-info">
        <span class="product-cat">${product.category}</span>
        <h2>${product.name}</h2>
        <div class="price-row">
          <span class="price" style="font-size:1.35rem">${rupiah(product.price)}</span>
          ${product.originalPrice ? `<span class="price-old">${rupiah(product.originalPrice)}</span>` : ""}
        </div>
        <div class="detail-material"><strong>Bahan:</strong> ${product.material}</div>
        <p style="margin:0 0 14px;font-size:0.9rem;color:var(--ink-secondary)">${product.description}</p>

        <div class="option-group">
          <span class="option-label">Pilih Varian Warna / Motif *</span>
          <div class="option-list">${variantsHtml}</div>
        </div>

        <div class="option-group">
          <span class="option-label">Pilih Ukuran *</span>
          <div class="option-list">${sizesHtml}</div>
        </div>

        <details open style="margin:12px 0;font-size:0.86rem">
          <summary style="cursor:pointer;font-weight:600">Panduan Ukuran (Size Chart)</summary>
          <div class="size-table-wrap">
            <table class="size-table">
              <thead><tr><th>Ukuran</th><th>Lingkar Dada</th><th>Lingkar Pinggang</th><th>Panjang</th></tr></thead>
              <tbody>${chartRows}</tbody>
            </table>
          </div>
        </details>

        <div class="form-error" id="modalError" role="alert"></div>

        <div class="detail-actions">
          <button type="button" class="btn btn-primary btn-full" id="addToCartBtn">Tambah ke Keranjang</button>
          <button type="button" class="btn btn-wa btn-full" id="buyNowWaBtn">Tanya / Pesan Langsung via WhatsApp</button>
        </div>
      </div>
    `;

    const mainImg = $("#modalMainImg", modalBody);

    function setActiveGallery(idx) {
      const len = product.images.length;
      state.activeGalleryIdx = ((idx % len) + len) % len;
      mainImg.src = product.images[state.activeGalleryIdx];
      modalBody.querySelectorAll(".thumb-btn").forEach((b) => {
        b.classList.toggle("active", Number(b.dataset.idx) === state.activeGalleryIdx);
      });
    }

    if (hasMulti) {
      $("#galPrev", modalBody).addEventListener("click", () => setActiveGallery(state.activeGalleryIdx - 1));
      $("#galNext", modalBody).addEventListener("click", () => setActiveGallery(state.activeGalleryIdx + 1));
    }

    modalBody.querySelectorAll(".thumb-btn").forEach((btn) => {
      btn.addEventListener("click", () => setActiveGallery(Number(btn.dataset.idx)));
    });

    modalBody.querySelectorAll("[data-variant]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedVariant = btn.dataset.variant;
        modalBody.querySelectorAll("[data-variant]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        setActiveGallery(Number(btn.dataset.imgIdx));
        $("#modalError").textContent = "";
      });
    });

    modalBody.querySelectorAll("[data-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedSize = btn.dataset.size;
        modalBody.querySelectorAll("[data-size]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        $("#modalError").textContent = "";
      });
    });

    $("#addToCartBtn", modalBody).addEventListener("click", () => {
      if (!validateVariant()) return;
      const vObj = product.variants.find((v) => v.name === state.selectedVariant);
      const img = product.images[(vObj && vObj.imageIndex) || 0] || product.images[0];
      addToCart(product, state.selectedVariant, state.selectedSize, img);
      closeProductModal();
      showToast("Berhasil ditambahkan ke keranjang");
    });

    $("#buyNowWaBtn", modalBody).addEventListener("click", () => {
      if (!validateVariant()) return;
      const msg = [
        `Halo ${CFG.storeName}, saya ingin tanya/pesan:`,
        `- ${product.name}`,
        `  Varian: ${state.selectedVariant}`,
        `  Ukuran: ${state.selectedSize}`,
        `  Harga: ${rupiah(product.price)}`,
        "",
        "Apakah stoknya masih tersedia?"
      ].join("\n");
      window.open(waUrl(msg), "_blank", "noopener");
    });

    $("#productModalBackdrop").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function validateVariant() {
    if (!state.selectedVariant || !state.selectedSize) {
      $("#modalError").textContent = "Silakan pilih varian dan ukuran terlebih dahulu.";
      return false;
    }
    return true;
  }

  function closeProductModal() {
    $("#productModalBackdrop").classList.remove("open");
    document.body.style.overflow = "";
  }

  function addToCart(product, variant, size, image) {
    const key = `${product.id}__${variant}__${size}`;
    const existing = state.cart.find((item) => item.key === key);
    if (existing) existing.qty += 1;
    else {
      state.cart.push({
        key,
        id: product.id,
        name: product.name,
        price: product.price,
        image,
        variant,
        size,
        qty: 1
      });
    }
    saveCart();
    renderCart();
  }

  function updateQty(key, delta) {
    const item = state.cart.find((i) => i.key === key);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) state.cart = state.cart.filter((i) => i.key !== key);
    saveCart();
    renderCart();
  }

  function removeItem(key) {
    state.cart = state.cart.filter((i) => i.key !== key);
    saveCart();
    renderCart();
  }

  function renderCart() {
    const totalQty = state.cart.reduce((s, i) => s + i.qty, 0);
    const totalPrice = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    ["#cartBadge", "#mobileCartBadge"].forEach((sel) => {
      const b = $(sel);
      if (b) {
        b.textContent = totalQty;
        b.dataset.count = totalQty;
      }
    });

    const listEl = $("#cartItems");
    $("#cartTotal").textContent = rupiah(totalPrice);

    if (!state.cart.length) {
      listEl.innerHTML = `<p style="text-align:center;color:var(--ink-muted);padding:28px 0">Keranjang belanja masih kosong.</p>`;
      return;
    }

    listEl.innerHTML = "";
    state.cart.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <img src="${item.image}" alt="${item.name}">
        <div>
          <p class="cart-item-title">${item.name}</p>
          <div class="cart-item-meta">Varian: ${item.variant} · Ukuran: ${item.size}</div>
          <div class="cart-item-row">
            <div class="qty-box">
              <button type="button" data-dec aria-label="Kurangi jumlah">-</button>
              <span>${item.qty}</span>
              <button type="button" data-inc aria-label="Tambah jumlah">+</button>
            </div>
            <strong>${rupiah(item.price * item.qty)}</strong>
          </div>
          <button type="button" class="remove-btn" data-remove>Hapus</button>
        </div>
      `;
      row.querySelector("[data-dec]").addEventListener("click", () => updateQty(item.key, -1));
      row.querySelector("[data-inc]").addEventListener("click", () => updateQty(item.key, 1));
      row.querySelector("[data-remove]").addEventListener("click", () => removeItem(item.key));
      listEl.appendChild(row);
    });
  }

  function openCart() {
    $("#cartDrawerBackdrop").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    $("#cartDrawerBackdrop").classList.remove("open");
    document.body.style.overflow = "";
  }

  function handleCheckoutWa(e) {
    e.preventDefault();
    const errEl = $("#checkoutError");
    errEl.textContent = "";

    if (!state.cart.length) {
      errEl.textContent = "Keranjang masih kosong. Pilih produk terlebih dahulu.";
      return;
    }

    const name = $("#custName").value.trim();
    const phone = $("#custPhone").value.trim();
    const address = $("#custAddress").value.trim();
    const note = $("#custNote").value.trim();

    if (!name || !phone || !address) {
      errEl.textContent = "Mohon isi Nama Pemesan, Nomor HP, dan Alamat Pengiriman Lengkap.";
      return;
    }

    const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    const lines = [
      `Halo ${CFG.storeName}, saya ingin memesan:`,
      "",
      ...state.cart.map(
        (item, idx) =>
          `${idx + 1}. ${item.name} (${item.variant}, Ukuran ${item.size}) x${item.qty} = ${rupiah(item.price * item.qty)}`
      ),
      "",
      `Total Belanja: ${rupiah(total)}`,
      "",
      "Data Pengiriman:",
      `Nama: ${name}`,
      `No. HP: ${phone}`,
      `Alamat: ${address}`,
      note ? `Catatan: ${note}` : null,
      "",
      "Mohon info ongkir & rekening pembayaran ya. Terima kasih."
    ].filter((l) => l !== null);

    window.open(waUrl(lines.join("\n")), "_blank", "noopener");
  }

  // Live Activity Feed
  function initActivityFeed() {
    if (!FEED_DATA.length) return;
    const container = $("#activityFeedContainer");
    const purchases = FEED_DATA.filter((d) => d.type === "purchase");
    const reviews = FEED_DATA.filter((d) => d.type === "review");
    let showPurchaseNext = true;
    let pIdx = 0;
    let rIdx = 0;
    let dismissTimer = null;

    function showNextFeed() {
      if (state.csOpen && window.innerWidth < 768) {
        scheduleNext();
        return;
      }

      const item = showPurchaseNext
        ? purchases[pIdx++ % purchases.length]
        : reviews[rIdx++ % reviews.length];
      showPurchaseNext = !showPurchaseNext;
      if (!item) return;

      container.innerHTML = "";
      const toast = document.createElement("div");
      toast.className = "feed-toast";

      if (item.type === "purchase") {
        toast.innerHTML = `
          <div class="feed-thumb"><img src="${item.image}" alt="${item.productName}"></div>
          <div class="feed-body">
            <div class="feed-header">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>
              Pesanan Baru
            </div>
            <p class="feed-text"><strong>${item.buyer}</strong> (${item.city}) memesan <strong>${item.productName}</strong></p>
            <div class="feed-meta">${item.timeAgo}</div>
          </div>
          <button type="button" class="feed-close" aria-label="Tutup notifikasi">&times;</button>
        `;
      } else {
        toast.innerHTML = `
          <div class="feed-thumb"><img src="${item.image}" alt="${item.productName}"></div>
          <div class="feed-body">
            <div class="feed-header">
              <span class="feed-stars" aria-label="5 bintang">&#9733;&#9733;&#9733;&#9733;&#9733;</span>
              <span>Ulasan Pembeli</span>
            </div>
            <p class="feed-text"><strong>${item.buyer} (${item.city})</strong> — "${item.comment}"</p>
            <div class="feed-meta">${item.productName}</div>
          </div>
          <button type="button" class="feed-close" aria-label="Tutup notifikasi">&times;</button>
        `;
      }

      toast.querySelector(".feed-close").addEventListener("click", (e) => {
        e.stopPropagation();
        hideToast();
      });

      toast.addEventListener("click", () => {
        const prod = PRODUCTS.find((p) => p.id === item.productId);
        if (prod) openProductModal(prod);
      });

      container.appendChild(toast);
      requestAnimationFrame(() => toast.classList.add("show"));

      function hideToast() {
        clearTimeout(dismissTimer);
        toast.classList.remove("show");
        setTimeout(() => {
          if (toast.parentElement) toast.remove();
        }, 350);
      }

      dismissTimer = setTimeout(hideToast, 5000);
      scheduleNext();
    }

    function scheduleNext() {
      const delay = 8000 + Math.floor(Math.random() * 4000);
      setTimeout(showNextFeed, delay);
    }

    setTimeout(showNextFeed, 4500);
  }

  // Smart CS Chat Assistant
  function initCsChat() {
    const win = $("#csChatWindow");
    const toggleBtn = $("#csToggleBtn");
    const mobileCsBtn = $("#mobileCsBtn");
    const closeBtn = $("#csCloseBtn");
    const messagesEl = $("#csMessages");
    const typingEl = $("#csTyping");
    const form = $("#csForm");
    const input = $("#csInput");

    function appendMessage(html, sender = "bot", actionBtn = null) {
      const msg = document.createElement("div");
      msg.className = `cs-msg cs-msg-${sender}`;
      msg.innerHTML = html;

      if (actionBtn) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cs-msg-action-btn";
        btn.textContent = actionBtn.label;
        btn.addEventListener("click", actionBtn.onClick);
        msg.appendChild(document.createElement("br"));
        msg.appendChild(btn);
      }

      messagesEl.insertBefore(msg, typingEl);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function setTyping(show) {
      typingEl.classList.toggle("active", show);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function openCs() {
      state.csOpen = true;
      win.classList.add("open");
      if (!state.csGreeted) {
        state.csGreeted = true;
        appendMessage(
          `Assalamualaikum Kak! Saya <strong>Mbak Nadia</strong>, admin ${CFG.storeName}. Ada yang bisa dibantu soal harga, ukuran, bahan, atau cara pesan?`
        );
      }
      setTimeout(() => input.focus(), 150);
    }

    function closeCs() {
      state.csOpen = false;
      win.classList.remove("open");
    }

    function matchProduct(q) {
      let best = null;
      let bestScore = 0;
      const tokens = q.split(/\s+/).filter((t) => t.length > 2);

      PRODUCTS.forEach((p) => {
        const hay = `${p.name} ${p.category} ${p.material}`.toLowerCase();
        let score = 0;
        if (hay.includes(q)) score += 10;
        tokens.forEach((t) => {
          if (hay.includes(t)) score += 3;
        });
        if (score > bestScore) {
          bestScore = score;
          best = p;
        }
      });
      return bestScore >= 3 ? best : null;
    }

    function generateReply(rawText) {
      const q = rawText.toLowerCase().trim();
      const matched = matchProduct(q);
      if (matched) {
        const variants = matched.variants.map((v) => v.name).join(", ");
        const sizes = matched.sizes.join(", ");
        return {
          html: `<strong>${matched.name}</strong> (${matched.category})<br>• Harga: <strong>${rupiah(matched.price)}</strong><br>• Bahan: ${matched.material}<br>• Ukuran: ${sizes}<br>• Varian: ${variants}`,
          action: {
            label: `Lihat Detail ${matched.name}`,
            onClick: () => {
              openProductModal(matched);
              if (window.innerWidth < 768) closeCs();
            }
          }
        };
      }

      if (/\b(harga|berapa|price|list|daftar|katalog)\b/.test(q)) {
        const list = PRODUCTS.map((p) => `• ${p.name}: <strong>${rupiah(p.price)}</strong>`).join("<br>");
        return {
          html: `Berikut daftar harga koleksi kami:<br>${list}<br><br>Ketik nama produk untuk lihat detail bahan &amp; ukurannya ya Kak.`
        };
      }

      if (/\b(ukuran|size|ld|lingkar|panjang|bb|berat|tinggi|muat|chart)\b/.test(q)) {
        return {
          html: `Panduan ukuran umum:<br>• <strong>Abaya &amp; Atasan:</strong> M (LD 100–104 cm), L (LD 106–110 cm), XL (LD 112–116 cm).<br>• <strong>Celana &amp; Kulot:</strong> All Size karet elastis LP 68–98 cm (BB ±45–70 kg), XL LP hingga 110 cm.<br>• <strong>Mukena:</strong> All Size Dewasa (panjang rok 115 cm).`
        };
      }

      if (/\b(pesan|order|beli|bayar|transfer|cod|checkout|keranjang)\b/.test(q)) {
        return {
          html: `Cara pesannya mudah Kak:<br>1. Klik produk di katalog → pilih Varian &amp; Ukuran.<br>2. Klik <strong>Tambah ke Keranjang</strong> atau <strong>Pesan Langsung via WhatsApp</strong>.<br>3. Isi Nama, No. HP, &amp; Alamat lalu klik <strong>Kirim Pesanan ke WhatsApp</strong>.`
        };
      }

      if (/\b(kirim|ongkir|ekspedisi|lokasi|alamat|jne|jnt|sicepat|berapa hari|lama)\b/.test(q)) {
        return {
          html: `Lokasi kami di <strong>${CFG.storeLocation || "Indonesia"}</strong>.<br>• ${CFG.shippingInfo || "Pengiriman via JNE, J&T, SiCepat, & Kurir Instan"}<br>• Jam operasional: ${CFG.operationalHours || "Senin–Sabtu, 08.00–20.00 WIB"}`
        };
      }

      if (/\b(stok|ready|ada|warna|varian|motif)\b/.test(q)) {
        return {
          html: `Semua koleksi di katalog <strong>ready stock</strong> sesuai varian foto ya Kak. Klik produk untuk melihat semua foto aslinya.`
        };
      }

      if (/\b(halo|hai|hello|assalamualaikum|pagi|siang|sore|malam|permisi|admin)\b/.test(q)) {
        return {
          html: `Waalaikumsalam / Halo Kak! Selamat datang di ${CFG.storeName}. Sedang mencari Abaya, Atasan, Celana Mocci, Kulot Barel, atau Mukena?`
        };
      }

      return {
        html: `Terima kasih atas pertanyaannya Kak. Agar Mbak Nadia bisa membantu lebih detail, yuk lanjutkan lewat WhatsApp resmi ${CFG.storeName}.`,
        action: {
          label: "Chat WhatsApp Admin",
          onClick: () =>
            window.open(
              waUrl(`Halo ${CFG.storeName}, saya ingin bertanya: ${rawText}`),
              "_blank",
              "noopener"
            )
        }
      };
    }

    function handleUserText(text) {
      const clean = text.trim();
      if (!clean) return;
      appendMessage(clean.replace(/</g, "&lt;"), "user");
      input.value = "";
      setTyping(true);

      const delay = 600 + Math.floor(Math.random() * 300);
      setTimeout(() => {
        setTyping(false);
        const reply = generateReply(clean);
        appendMessage(reply.html, "bot", reply.action || null);
      }, delay);
    }

    const toggleCs = () => (state.csOpen ? closeCs() : openCs());
    toggleBtn.addEventListener("click", toggleCs);
    if (mobileCsBtn) mobileCsBtn.addEventListener("click", toggleCs);
    closeBtn.addEventListener("click", closeCs);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      handleUserText(input.value);
    });

    $("#csQuickReplies").querySelectorAll(".quick-chip").forEach((chip) => {
      chip.addEventListener("click", () => handleUserText(chip.dataset.q));
    });
  }

  function syncSearch(val) {
    state.search = val;
    if ($("#searchInput").value !== val) $("#searchInput").value = val;
    if ($("#navSearchInput").value !== val) $("#navSearchInput").value = val;
    renderProducts();
  }

  function initEvents() {
    $("#menuToggle").addEventListener("click", () => $("#mobileMenu").classList.toggle("open"));
    $("#mobileMenu").querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => $("#mobileMenu").classList.remove("open"));
    });

    const heroQuick = $("#heroQuickOpen");
    if (heroQuick && PRODUCTS[0]) {
      heroQuick.addEventListener("click", () => openProductModal(PRODUCTS[0]));
    }

    $("#navSearchInput").addEventListener("input", (e) => {
      syncSearch(e.target.value);
      if (e.target.value.trim()) $("#katalog").scrollIntoView({ behavior: "smooth" });
    });

    $("#searchInput").addEventListener("input", (e) => syncSearch(e.target.value));
    $("#sortSelect").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderProducts();
    });

    $("#cartOpenBtn").addEventListener("click", openCart);
    const mobileCartBtn = $("#mobileCartBtn");
    if (mobileCartBtn) mobileCartBtn.addEventListener("click", openCart);

    $("#cartCloseBtn").addEventListener("click", closeCart);
    $("#cartDrawerBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "cartDrawerBackdrop") closeCart();
    });

    $("#modalCloseBtn").addEventListener("click", closeProductModal);
    $("#productModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "productModalBackdrop") closeProductModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeProductModal();
        closeCart();
      }
    });

    $("#checkoutForm").addEventListener("submit", handleCheckoutWa);
  }

  initBranding();
  renderLookbook();
  renderCategories();
  renderProducts();
  renderCart();
  initEvents();
  initActivityFeed();
  initCsChat();
})();
