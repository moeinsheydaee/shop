class SiteHeader extends HTMLElement {
  connectedCallback() {
    if (this._mounted) return;
    this._mounted = true;
    this.ensureStyles();
    this.render();
    this.bindEvents();
    this.syncUser();
    this.markActiveLinks();
    this.ensurePwa();
    document.body.classList.add("has-site-header");
  }

  ensureStyles() {
    if (document.getElementById("siteHeaderStyles")) return;
    const style = document.createElement("style");
    style.id = "siteHeaderStyles";
    style.textContent = `
      body.has-site-header { padding-top: 88px; }
      .sh-topbar { position: fixed; top: 0; right: 0; left: 0; z-index: 80; backdrop-filter: blur(10px); background: rgba(246, 248, 242, 0.88); border-bottom: 1px solid rgba(47, 125, 78, 0.12); }
      .sh-container { width: min(1120px, 92%); margin-inline: auto; }
      .sh-nav { height: 76px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .sh-main { display: inline-flex; align-items: center; gap: 26px; }
      .sh-logo { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: #203728; font-weight: 800; font-size: 1.15rem; }
      .sh-logo-badge { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; color: #fff; background: linear-gradient(135deg, #2f7d4e, #79ad5b); box-shadow: 0 8px 18px rgba(47, 125, 78, 0.3); }
      .sh-links { display: flex; align-items: center; gap: 22px; list-style: none; margin: 0; padding: 0; }
      .sh-link { text-decoration: none; color: #5c6f63; font-weight: 500; transition: color 0.25s ease; }
      .sh-link:hover, .sh-link.is-active { color: #2f7d4e; }
      .sh-products { position: relative; }
      .sh-products::after { content: ""; position: absolute; top: 100%; right: 0; width: 100%; height: 20px; }
      .sh-products-trigger { display: inline-flex; align-items: center; gap: 6px; border: none; background: transparent; color: #5c6f63; font-family: "RokhFaNum", Tahoma, "Segoe UI", sans-serif; font-size: 1rem; font-weight: 500; cursor: pointer; padding: 6px 0; transition: color 0.25s ease; }
      .sh-products-trigger svg { transition: transform 0.25s ease; }
      .sh-products:hover .sh-products-trigger, .sh-products:focus-within .sh-products-trigger { color: #2f7d4e; }
      .sh-mega { position: absolute; top: calc(100% + 14px); right: -12px; width: min(840px, 90vw); background: #fff; border: 1px solid #d8e3d2; border-radius: 20px; box-shadow: 0 26px 42px rgba(24, 52, 35, 0.16); padding: 18px; display: grid; grid-template-columns: 190px 1fr; gap: 18px; opacity: 0; transform: translateY(8px); pointer-events: none; transition: opacity 220ms ease, transform 220ms ease; }
      .sh-products:hover .sh-mega, .sh-products:focus-within .sh-mega { opacity: 1; transform: translateY(0); pointer-events: auto; }
      .sh-products:hover .sh-products-trigger svg, .sh-products:focus-within .sh-products-trigger svg { transform: rotate(180deg); }
      .sh-categories { border-left: 1px solid #e4ecdf; padding-left: 14px; display: flex; flex-direction: column; gap: 8px; }
      .sh-cat-btn { border: none; background: #f5f9f1; color: #385842; border-radius: 10px; padding: 9px 11px; text-align: right; font-family: "RokhFaNum", Tahoma, "Segoe UI", sans-serif; font-size: 0.9rem; font-weight: 700; cursor: pointer; transition: background 0.2s ease, color 0.2s ease; }
      .sh-cat-btn.is-active { background: linear-gradient(135deg, #2f7d4e, #245f3c); color: #fff; }
      .sh-products-title { font-size: 0.82rem; color: #6b7f70; margin-bottom: 10px; }
      .sh-products-list { list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 20px; }
      .sh-products-list a { text-decoration: none; color: #284937; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; transition: color 0.2s ease, transform 0.2s ease; }
      .sh-products-list a::before { content: "•"; color: #2f7d4e; font-size: 1.05rem; line-height: 1; }
      .sh-products-list a:hover { color: #2f7d4e; transform: translateX(-2px); }
      .sh-actions { display: flex; align-items: center; gap: 10px; }
      .sh-btn { border: none; border-radius: 12px; padding: 11px 18px; display: inline-flex; align-items: center; justify-content: center; text-decoration: none; font-family: "RokhFaNum", Tahoma, "Segoe UI", sans-serif; font-size: 0.95rem; font-weight: 700; cursor: pointer; transition: transform 0.2s ease, box-shadow 0.25s ease; }
      .sh-btn:hover { transform: translateY(-2px); }
      .sh-btn-primary { color: #fff; background: linear-gradient(135deg, #2f7d4e, #25653f); box-shadow: 0 10px 18px rgba(47, 125, 78, 0.32); }
      .sh-btn-secondary { color: #31513d; background: #ecf4e7; border: 1px solid #c8d8bf; }
      @media (max-width: 900px) { .sh-links { display: none; } .sh-nav { height: 70px; } .sh-main { gap: 10px; } body.has-site-header { padding-top: 80px; } .sh-actions { gap: 8px; } .sh-btn { padding: 9px 14px; font-size: 0.88rem; } }
    `;
    document.head.appendChild(style);
  }

  render() {
    this.innerHTML = `
      <header class="sh-topbar">
        <nav class="sh-container sh-nav">
          <div class="sh-main">
            <a class="sh-logo" href="/">
              <span class="sh-logo-badge">🌿</span>
              <span>گلباران</span>
            </a>

            <ul class="sh-links">
              <li><a class="sh-link" data-nav="home" href="/">خانه</a></li>
              <li class="sh-products">
                <button type="button" class="sh-products-trigger" aria-haspopup="true">
                  محصولات
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  </svg>
                </button>
                <div class="sh-mega">
                  <div class="sh-categories">
                    <button type="button" class="sh-cat-btn is-active" data-category="apartment">گیاهان آپارتمانی</button>
                    <button type="button" class="sh-cat-btn" data-category="flower-box">باکس گل</button>
                    <button type="button" class="sh-cat-btn" data-category="bouquet">دسته گل</button>
                    <button type="button" class="sh-cat-btn" data-category="vase">گل گلدانی</button>
                  </div>
                  <div>
                    <p class="sh-products-title">محصولات گیاهان آپارتمانی</p>
                    <ul class="sh-products-list"></ul>
                  </div>
                </div>
              </li>
              <li><a class="sh-link" data-nav="about" href="/#about">چرا ما؟</a></li>
            </ul>
          </div>

          <div class="sh-actions">
            <button type="button" class="sh-btn sh-btn-primary" id="openGiftModal">ثبتنام/ورود</button>
            <a class="sh-btn sh-btn-secondary" id="userPanelBtn" href="/panel.html" style="display:none;">👤 <span id="userPanelName"></span></a>
          </div>
        </nav>
      </header>
    `;
  }

  bindEvents() {
    this.categoryButtons = Array.from(this.querySelectorAll(".sh-cat-btn"));
    this.productsTitle = this.querySelector(".sh-products-title");
    this.productsList = this.querySelector(".sh-products-list");
    this.productsLink = this.querySelector(".sh-products-trigger");
    this.loginButton = this.querySelector("#openGiftModal");
    this.userPanelButton = this.querySelector("#userPanelBtn");
    this.userPanelName = this.querySelector("#userPanelName");

    this.productsData = {
      apartment: {
        title: "محصولات گیاهان آپارتمانی",
        items: [
          { label: "پتوس طلایی", href: "/product-detail.html?id=pothos" },
          { label: "فیکوس الاستیکا", href: "/product-detail.html?id=ficus" },
          { label: "مونسترا برگ پهن", href: "/product-detail.html?id=pothos" },
          { label: "زامیفولیا سبز", href: "/product-detail.html?id=ficus" }
        ]
      },
      "flower-box": {
        title: "محصولات باکس گل",
        items: [
          { label: "باکس رز کلاسیک", href: "/product-detail.html?id=rose-box" },
          { label: "باکس صورتی لوکس", href: "/product-detail.html?id=pink-box" },
          { label: "باکس ترکیبی ویژه", href: "/product-detail.html?id=rose-box" },
          { label: "باکس تبریک خاص", href: "/product-detail.html?id=pink-box" }
        ]
      },
      bouquet: {
        title: "محصولات دسته گل",
        items: [
          { label: "دسته گل عروسی", href: "/product-detail.html?id=bouquet" },
          { label: "دسته گل تولد", href: "/product-detail.html?id=bouquet" },
          { label: "دسته گل عاشقانه", href: "/product-detail.html?id=bouquet" },
          { label: "دسته گل رسمی", href: "/product-detail.html?id=bouquet" }
        ]
      },
      vase: {
        title: "محصولات گل گلدانی",
        items: [
          { label: "گلدان سرامیکی سفید", href: "/product-detail.html?id=vase" },
          { label: "گلدان طلایی دکوراتیو", href: "/product-detail.html?id=vase" },
          { label: "گلدان مینیمال رومیزی", href: "/product-detail.html?id=vase" },
          { label: "ست گلدان هدیه", href: "/product-detail.html?id=vase" }
        ]
      }
    };

    this.renderProducts("apartment");
    this.categoryButtons.forEach((button) => {
      button.addEventListener("mouseenter", () => this.renderProducts(button.dataset.category));
      button.addEventListener("focus", () => this.renderProducts(button.dataset.category));
      button.addEventListener("click", () => this.renderProducts(button.dataset.category));
    });

    if (this.loginButton) {
      this.loginButton.addEventListener("click", () => this.openAuthFlow());
    }

    document.addEventListener("auth-success", (event) => {
      if (!event.detail) return;
      this.setUser(event.detail);
    });

    window.addEventListener("storage", (event) => {
      if (event.key === "golbaran_current_user") this.syncUser();
    });
  }

  renderProducts(categoryKey) {
    const data = this.productsData[categoryKey];
    if (!data || !this.productsTitle || !this.productsList) return;
    this.productsTitle.textContent = data.title;
    this.productsList.innerHTML = data.items
      .map((item) => `<li><a href="${item.href}">${item.label}</a></li>`)
      .join("");
    this.categoryButtons.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.category === categoryKey);
    });
  }

  openAuthFlow() {
    if (typeof window.__openGiftModal === "function") {
      window.__openGiftModal();
      return;
    }
    const modal = document.getElementById("giftModal");
    if (modal && typeof modal.open === "function") {
      modal.open();
      return;
    }
    window.location.href = "/auth.html";
  }

  setUser(user) {
    if (!user || !user.fullName) return;
    if (this.userPanelName) this.userPanelName.textContent = user.fullName;
    if (this.userPanelButton) this.userPanelButton.style.display = "inline-flex";
    if (this.loginButton) this.loginButton.style.display = "none";
  }

  syncUser() {
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem("golbaran_current_user") || "null");
    } catch (_) {
      user = null;
    }
    if (user) {
      this.setUser(user);
      return;
    }
    if (this.userPanelButton) this.userPanelButton.style.display = "none";
    if (this.loginButton) this.loginButton.style.display = "inline-flex";
  }

  markActiveLinks() {
    const path = window.location.pathname;
    const homeLink = this.querySelector('[data-nav="home"]');
    if (path === "/" || path === "/index.html") {
      if (homeLink) homeLink.classList.add("is-active");
      return;
    }

    if (path.includes("/products") || path.includes("/product-detail")) {
      if (this.productsLink) this.productsLink.style.color = "#2f7d4e";
      return;
    }

    if (path.includes("/panel")) {
      if (homeLink) homeLink.classList.add("is-active");
      return;
    }

    const aboutLink = this.querySelector('[data-nav="about"]');
    if (path === "/" || path === "/index.html") return;
    if (window.location.hash === "#about" && aboutLink) aboutLink.classList.add("is-active");
  }

  ensurePwa() {
    if (!document.querySelector('link[rel="manifest"]')) {
      const manifest = document.createElement("link");
      manifest.rel = "manifest";
      manifest.href = "/manifest.webmanifest";
      document.head.appendChild(manifest);
    }

    if (!document.querySelector('meta[name="theme-color"]')) {
      const themeColor = document.createElement("meta");
      themeColor.name = "theme-color";
      themeColor.content = "#2f7d4e";
      document.head.appendChild(themeColor);
    }

    if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
      const appleCapable = document.createElement("meta");
      appleCapable.name = "apple-mobile-web-app-capable";
      appleCapable.content = "yes";
      document.head.appendChild(appleCapable);
    }

    if (!document.querySelector('meta[name="mobile-web-app-capable"]')) {
      const mobileCapable = document.createElement("meta");
      mobileCapable.name = "mobile-web-app-capable";
      mobileCapable.content = "yes";
      document.head.appendChild(mobileCapable);
    }

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      }, { once: true });
    }
  }
}

if (!customElements.get("site-header")) {
  customElements.define("site-header", SiteHeader);
}
