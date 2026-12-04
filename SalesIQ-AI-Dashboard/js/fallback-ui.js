(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const adminLinks = [
    ["dashboard", "Dashboard", "dashboard.html", "📊"],
    ["products", "Products & Inventory", "products.html", "📦"],
    ["sales", "Sales Records", "sales.html", "🧾"],
    ["add-sale", "Billing", "add-sale.html", "💳"],
    ["forecasting", "Forecasting", "forecasting.html", "🔮"],
    ["ai-insights", "AI Insights", "ai-insights.html", "🤖"],
    ["analytics", "Analytics", "analytics.html", "📈"],
    ["contacts", "Contacts & Directory", "contacts.html", "👥"],
    ["purchases", "Restock", "purchases.html", "➕"],
    ["reports", "Reports", "reports.html", "📄"],
    ["users", "Admin & Staff", "users.html", "🛡️"],
    ["notifications", "Notifications", "notifications.html", "🔔"],
    ["settings", "Settings", "settings.html", "⚙️"],
  ];
  const staffLinks = [
    ["dashboard", "Dashboard", "dashboard.html", "📊"],
    ["add-sale", "Add Sale", "add-sale.html", "💳"],
    ["my-sales", "My Sales", "my-sales.html", "🧾"],
    ["stock-view", "Stock View", "stock-view.html", "📦"],
  ];
  function theme() {
    return localStorage.getItem("salesiq_theme") || "dark";
  }
  function applyTheme() {
    if (
      document.documentElement.getAttribute("data-force-dark") === "true" ||
      document.body?.getAttribute("data-force-dark") === "true" ||
      location.pathname.endsWith("/login.html") ||
      location.pathname.endsWith("login.html") ||
      location.pathname.endsWith("/register.html") ||
      location.pathname.endsWith("register.html")
    ) {
      document.documentElement.classList.remove("light");
      if (document.body) document.body.classList.remove("light");
      return;
    }
    document.body.classList.toggle("light", theme() === "light");
    document.documentElement.classList.toggle("light", theme() === "light");
  }
  function empty(title, text) {
    return `<div class="empty-state"><strong>${title}</strong><span>${text}</span></div>`;
  }
  const FALLBACK_CONFIG = {
    INR: { symbol: "₹", locale: "en-IN", rate: 1 },
    "₹": { symbol: "₹", locale: "en-IN", rate: 1 },
    USD: { symbol: "$", locale: "en-US", rate: 0.01032 },
    "$": { symbol: "$", locale: "en-US", rate: 0.01032 },
    EUR: { symbol: "€", locale: "en-IE", rate: 0.00922 },
    "€": { symbol: "€", locale: "en-IE", rate: 0.00922 },
    GBP: { symbol: "£", locale: "en-GB", rate: 0.00781 },
    "£": { symbol: "£", locale: "en-GB", rate: 0.00781 },
    AED: { symbol: "AED ", locale: "en-AE", rate: 0.0379 },
    CAD: { symbol: "CA$ ", locale: "en-CA", rate: 0.0147 },
    AUD: { symbol: "A$ ", locale: "en-AU", rate: 0.0148 },
    SGD: { symbol: "SG$ ", locale: "en-SG", rate: 0.0132 },
  };

  function money(n) {
    const rawCurr = localStorage.getItem("salesiq_currency") || "₹";
    const clean = String(rawCurr).trim();
    const cfg = FALLBACK_CONFIG[clean] || { symbol: clean, locale: "en-IN", rate: 1 };

    let rate = cfg.rate;
    try {
      const stored = JSON.parse(localStorage.getItem("salesiq_inr_exchange_rates") || "null");
      const code = clean === "$" ? "USD" : clean === "€" ? "EUR" : clean === "£" ? "GBP" : clean;
      if (stored?.rates?.[code]) rate = stored.rates[code];
    } catch (_) {}

    const val = Number(n || 0) * rate;
    const formatted = Math.abs(val).toLocaleString(cfg.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const sign = val < 0 ? "-" : "";
    return `${sign}${cfg.symbol}${formatted}`;
  }
  function initials(name) {
    return (
      String(name || "User")
        .split(" ")
        .map((x) => x[0])
        .slice(0, 2)
        .join("")
        .toUpperCase() || "U"
    );
  }
  function avatarHTML(profile) {
    profile = profile || {};
    const photo = String(profile.photoURL || "").trim();
    const label = initials(profile.name || profile.email);
    if (!photo) return `<span class="profile-avatar">${label}</span>`;
    const safe = photo.replace(/"/g, "&quot;");
    return `<img class="profile-avatar" src="${safe}" alt="${label}" referrerpolicy="no-referrer" onerror="this.outerHTML='<span class=&quot;profile-avatar&quot;>${label}</span>'" />`;
  }
  function initShell() {
    if (document.querySelector("#appSidebar")?.dataset.mounted) return;
    applyTheme();
    const role =
      document.body.dataset.role ||
      (location.pathname.includes("/sales/") ? "sales" : "admin");
    const active = document.body.dataset.active || "dashboard";
    const links = role === "sales" ? staffLinks : adminLinks;
    let profile = null;
    try {
      profile = JSON.parse(localStorage.getItem("salesiq_user") || "null");
    } catch (_) {}
    const isSubDir =
      location.pathname.includes("/admin/") ||
      location.pathname.includes("/sales/");
    const prefix = isSubDir ? "../" : "";
    const isLoggedIn = Boolean(profile && (profile.name || profile.email));

    const sidebar = $("#appSidebar");
    if (sidebar && !sidebar.innerHTML.trim() && !sidebar.dataset.mounted) {
      sidebar.innerHTML = `<div class="sidebar-inner"><div class="sidebar-logo"><div class="flex items-center gap-2.5"><div class="logo-mark">SIQ</div><div><div class="font-black text-xl tracking-tight">SalesIQ</div><div class="text-xs text-slate-400 font-bold">${role === "sales" ? "Sales Staff" : "Admin"} Workspace</div></div></div><button id="fallbackSidebarCloseBtn" class="sidebar-close-btn" aria-label="Close menu">✕</button></div><nav>${links.map(([key, label, href, icon]) => `<a class="nav-link ${active === key ? "active" : ""}" href="${href}"><span>${icon}</span><span>${label}</span></a>`).join("")}</nav><div class="mt-4 p-3 glass rounded-2xl"><div class="text-xs text-slate-400 font-bold">Logged in</div><div class="flex items-center gap-2 mt-1 min-w-0">${avatarHTML(profile)}<div class="font-black truncate min-w-0 flex-1">${profile?.name || profile?.email || "Waiting for Firebase..."}</div></div><a href="${prefix}profile.html" class="text-sky-300 text-sm font-bold hover:underline">Open Profile</a></div></div>`;
      $("#fallbackSidebarCloseBtn")?.addEventListener("click", () => {
        $("#appSidebar")?.classList.remove("open");
        document.body.classList.remove("sidebar-open");
        $("#sidebarBackdrop")?.classList.remove("active");
      });
    }
    const header = $("#appHeader");
    if (header && !header.innerHTML.trim() && !header.dataset.mounted) {
      const authAction = isLoggedIn
        ? `<button id="fallbackLogoutBtn" class="btn btn-ghost btn-sm">Logout</button>`
        : `<a class="btn btn-primary btn-sm" href="${prefix}login.html">Login</a>`;
      header.innerHTML = `<div class="header-inner"><div class="flex items-center gap-3"><button id="fallbackSidebarToggle" class="mobile-menu-btn btn btn-ghost btn-sm">☰</button><div><div class="text-sm text-slate-400 font-bold">${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div><h1 class="text-xl md:text-2xl font-black tracking-tight">${document.title.replace("SalesIQ - ", "")}</h1></div></div><div class="flex items-center gap-2"><button id="fallbackThemeToggle" class="btn btn-ghost btn-sm">${theme() === "light" ? "🌙 Dark" : "☀️ Light"}</button><a class="btn btn-ghost btn-sm hide-mobile" href="${prefix}profile.html">${avatarHTML(profile)}Profile</a>${authAction}</div></div>`;
      $("#fallbackSidebarToggle")?.addEventListener("click", () => {
        const sb = $("#appSidebar");
        if (!sb) return;
        const willOpen = !sb.classList.contains("open");
        sb.classList.toggle("open", willOpen);
        document.body.classList.toggle("sidebar-open", willOpen);
        let backdrop = $("#sidebarBackdrop");
        if (!backdrop) {
          backdrop = document.createElement("div");
          backdrop.id = "sidebarBackdrop";
          backdrop.className = "sidebar-backdrop";
          document.body.appendChild(backdrop);
          backdrop.addEventListener("click", () => {
            sb.classList.remove("open");
            document.body.classList.remove("sidebar-open");
            backdrop.classList.remove("active");
          });
        }
        backdrop.classList.toggle("active", willOpen);
      });
      $("#fallbackThemeToggle")?.addEventListener("click", async (e) => {
        const next = theme() === "light" ? "dark" : "light";
        const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!document.startViewTransition || prefersReduced) {
          localStorage.setItem("salesiq_theme", next);
          applyTheme();
          e.currentTarget.textContent = next === "light" ? "🌙 Dark" : "☀️ Light";
          return;
        }
        const btn = e.currentTarget || document.getElementById("fallbackThemeToggle");
        const rect = btn && btn.getBoundingClientRect ? btn.getBoundingClientRect() : null;
        const x = rect ? rect.left + rect.width / 2 : (e.clientX || window.innerWidth - 80);
        const y = rect ? rect.top + rect.height / 2 : (e.clientY || 35);
        const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        document.documentElement.style.setProperty("--vt-x", `${x.toFixed(1)}px`);
        document.documentElement.style.setProperty("--vt-y", `${y.toFixed(1)}px`);
        document.documentElement.style.setProperty("--vt-r", `${endRadius.toFixed(1)}px`);
        document.documentElement.classList.add("theme-transitioning");

        const transition = document.startViewTransition(() => {
          localStorage.setItem("salesiq_theme", next);
          applyTheme();
          e.currentTarget.textContent = next === "light" ? "🌙 Dark" : "☀️ Light";
        });
        try {
          await transition.finished;
        } catch (_) {
        } finally {
          document.documentElement.classList.remove("theme-transitioning");
        }
      });
      $("#fallbackLogoutBtn")?.addEventListener("click", () => {
        localStorage.removeItem("salesiq_user");
        location.href = prefix + "login.html";
      });
    }
  }
  function initDashboardPlaceholders() {
    const adminStats = $("#adminStats");
    if (adminStats && !adminStats.innerHTML.trim()) {
      const rows = [
        ["Total sales today", money(0), "0 orders"],
        ["Monthly revenue", money(0), "0 monthly orders"],
        ["Total products", "0", "0 low stock"],
        ["Out of stock", "0", "0 customers"],
      ];
      adminStats.innerHTML = rows
        .map(
          (x) =>
            `<div class="glass stat-card glass-card-hover"><div class="stat-label">${x[0]}</div><div class="stat-value">${x[1]}</div><div class="stat-hint">${x[2]}</div></div>`,
        )
        .join("");
    }
    const salesStats = $("#staffStats");
    if (salesStats && !salesStats.innerHTML.trim()) {
      const rows = [
        ["Today’s sales", money(0), "0 orders"],
        ["Orders created", "0", "Your sales only"],
        ["Assigned products", "0", "From inventory"],
        ["Performance", "0%", "Add sales to calculate"],
      ];
      salesStats.innerHTML = rows
        .map(
          (x) =>
            `<div class="glass stat-card glass-card-hover"><div class="stat-label">${x[0]}</div><div class="stat-value">${x[1]}</div><div class="stat-hint">${x[2]}</div></div>`,
        )
        .join("");
    }
    if ($("#recentSales") && !$("#recentSales").innerHTML.trim())
      $("#recentSales").innerHTML = empty(
        "No recent sales",
        "Create your first sale from Billing.",
      );
    if ($("#aiSummary") && !$("#aiSummary").innerHTML.trim())
      $("#aiSummary").innerHTML = empty(
        "No AI summary yet",
        "Add products and sales to generate a real business summary.",
      );
    if ($("#staffStock") && !$("#staffStock").innerHTML.trim())
      $("#staffStock").innerHTML = empty(
        "No stock data",
        "Admin has not added products yet.",
      );
    if ($("#staffRecentSales") && !$("#staffRecentSales").innerHTML.trim())
      $("#staffRecentSales").innerHTML = empty(
        "No sales yet",
        "Create your first sale.",
      );
  }

  function initGenericEmptyStates() {
    const map = {
      productsTable: [
        "No products yet",
        "Click Add Product and save your first product.",
      ],
      inventoryTable: [
        "No inventory yet",
        "Products will appear here after you add them.",
      ],
      salesTable: [
        "No sales records yet",
        "Use Billing / Add Sale to create sales.",
      ],
      customersTable: [
        "No customers yet",
        "Customers will appear after billing or manual entry.",
      ],
      suppliersTable: [
        "No suppliers yet",
        "Click Add Supplier to save supplier data.",
      ],
      purchasesTable: [
        "No restock history yet",
        "Restock a product to create purchase history.",
      ],
      usersTable: [
        "No accounts found",
        "Admin and staff accounts will appear here after Firestore is connected.",
      ],
      adminsTable: [
        "No admins yet",
        "Create an Admin account, or connect Firestore to load admins.",
      ],
      staffTable: [
        "No sales staff yet",
        "Create a Sales Staff account, or connect Firestore to load staff.",
      ],
      unassignedTable: [
        "No unassigned accounts",
        "Accounts with mismatched role/collection appear here.",
      ],
      notificationsList: [
        "No notifications yet",
        "Low stock, out-of-stock and sale alerts appear here.",
      ],
      mySalesTable: ["No sales yet", "Your sales history will appear here."],
      stockViewTable: ["No stock data", "Admin has not added products yet."],
      reportCards: [
        "Reports ready",
        "Add sales/products, then export PDF, CSV, Excel or JSON.",
      ],
      reportPreview: [
        "No report preview yet",
        "Choose a report option to preview/export data.",
      ],
      forecastOutput: [
        "No forecast yet",
        "Select a product and click Run Forecast.",
      ],
      forecastStats: [
        "Forecast values empty",
        "Forecast needs product stock and past sales.",
      ],
      exampleQuestions: [
        "AI example questions loading",
        "Gemini questions will appear here.",
      ],
      aiAnswer: [
        "Ask AI a business question",
        "AI answer will appear here after you ask.",
      ],
      movementList: [
        "No stock movement yet",
        "Fast/slow moving products appear after sales are added.",
      ],
      leastProducts: [
        "No least-selling data",
        "Add sales data to calculate least-selling products.",
      ],
      invoicePreview: [
        "Invoice preview",
        "Select a product and quantity to generate preview.",
      ],
    };
    Object.entries(map).forEach(([id, [title, text]]) => {
      const el = $("#" + id);
      if (el && !el.innerHTML.trim()) el.innerHTML = empty(title, text);
    });
  }

  function isChartCanvas(c) {
    if (!c || c.tagName !== "CANVAS") return false;
    if (c.id === "clickSparkCanvas") return true;
    if (c._chart) return true;
    try {
      if (
        window.Chart &&
        typeof window.Chart.getChart === "function" &&
        window.Chart.getChart(c)
      )
        return true;
    } catch (_) {}
    const id = (c.id || "").toLowerCase();
    if (id.includes("chart")) return true;
    if (c.closest && c.closest(".chart-wrap, .chart-box")) return true;
    return false;
  }

  function initCanvasPlaceholders() {
    document.querySelectorAll("canvas").forEach((c) => {
      if (c.dataset.fallbackDrawn) return;
      if (isChartCanvas(c)) return;
      const ctx = c.getContext && c.getContext("2d");
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = c.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) return;
      c.width = rect.width * dpr;
      c.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.strokeStyle = "rgba(148,163,184,.28)";
      ctx.lineWidth = 1;
      for (let i = 1; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(24, (rect.height / 5) * i);
        ctx.lineTo(rect.width - 20, (rect.height / 5) * i);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(148,163,184,.75)";
      ctx.font = "700 14px Inter, Arial";
      ctx.textAlign = "center";
      ctx.fillText(
        "No chart data yet — add products and sales",
        rect.width / 2,
        rect.height / 2,
      );
      c.dataset.fallbackDrawn = "1";
    });
  }
  document.addEventListener("DOMContentLoaded", () => {
    initShell();
    initDashboardPlaceholders();
    initGenericEmptyStates();
    setTimeout(initCanvasPlaceholders, 250);
    // Second pass only fills gaps if module scripts fail or don't mount shell.
    const secondPass = () => {
      if (document.querySelector("#appSidebar")?.dataset.mounted) return;
      initShell();
      initDashboardPlaceholders();
      initGenericEmptyStates();
      initCanvasPlaceholders();
    };
    if ("requestIdleCallback" in window) {
      requestIdleCallback(secondPass, { timeout: 2000 });
    } else {
      setTimeout(secondPass, 1800);
    }
  });
})();