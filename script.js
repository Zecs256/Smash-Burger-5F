const burgers = {
  "double-smash": {
    title: "Double Smash",
    price: "9 EUR",
    image: "assets/double-smash-small.jpg",
    description:
      "Due patties di manzo con bordi croccanti, doppio cheddar, cipolla caramellata, cetriolini e salsa della casa.",
    note: "Intenso, succoso e perfetto per chi vuole il gusto classico dello smash burger a livello serio.",
    tags: ["Manzo", "Doppio cheddar", "Salsa della casa"],
    ingredients: [
      "2 patties di manzo smash",
      "Doppio cheddar fuso",
      "Cipolla caramellata",
      "Cetriolini",
      "Salsa della casa",
    ],
  },
  "crispy-pollo": {
    title: "Crispy Pollo",
    price: "8 EUR",
    image: "assets/crispy-pollo-small.jpg",
    description:
      "Pollo croccante, cheddar, insalata fresca, cetriolini e salsa cremosa con aglio delicato.",
    note: "La variante più leggera, ma con tutta l'energia di un piatto principale.",
    tags: ["Pollo", "Croccante", "Salsa all'aglio"],
    ingredients: [
      "Pollo croccante",
      "Cheddar fuso",
      "Insalata fresca",
      "Cetriolini",
      "Salsa all'aglio",
    ],
  },
  "hot-smasher": {
    title: "Hot Smasher",
    price: "9 EUR",
    image: "assets/hot-smasher-small.jpg",
    description:
      "Manzo smash, cheddar, jalapeño, cipolla crispy e salsa piccante con finale affumicato.",
    note: "Quando vuoi qualcosa di più deciso, senza perdere la parte migliore di uno smash burger.",
    tags: ["Manzo", "Piccante", "Jalapeño"],
    ingredients: [
      "Smash di manzo",
      "Cheddar fuso",
      "Jalapeño",
      "Cipolla crispy",
      "Salsa piccante affumicata",
    ],
  },
  "cheese-classic": {
    title: "Cheese Classic",
    price: "8 EUR",
    image: "assets/cheese-classic-small.jpg",
    description:
      "Smash di manzo, cheddar fuso, ketchup artigianale, senape, cipolla e cetriolini.",
    note: "Il più semplice e pulito della lista, esattamente quello che serve in un locale di burger.",
    tags: ["Manzo", "Classico", "Cheddar"],
    ingredients: [
      "Smash di manzo",
      "Cheddar fuso",
      "Ketchup artigianale",
      "Senape",
      "Cetriolini",
    ],
  },
  "spicy-chicken": {
    title: "Spicy Chicken",
    price: "10 EUR",
    image: "assets/spicy-chicken-small.jpg",
    description:
      "Pollo croccante piccante, coleslaw, cheddar, cetriolini e salsa rossa intensa.",
    note: "Se vuoi crunch, fuoco e un po' più di contrasto in ogni morso.",
    tags: ["Pollo", "Piccante", "Coleslaw"],
    ingredients: [
      "Pollo croccante piccante",
      "Coleslaw",
      "Cheddar fuso",
      "Cetriolini",
      "Salsa rossa intensa",
    ],
  },
};

const params = () => new URLSearchParams(window.location.search);
const getBurgerId = () => params().get("item") || params().get("burger") || "double-smash";

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    throw new Error(`API error ${response.status}`);
  }

  return response.json();
}

function revealOnScroll() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  }, { threshold: 0.18 });

  items.forEach((item) => observer.observe(item));
}

function applyMenuFilter() {
  const menuPage = document.querySelector("[data-menu-page]");
  if (!menuPage) return;

  const allowedFilters = new Set(["tutti", "manzo", "pollo", "piccante"]);
  const requestedFilter = params().get("filter") || "tutti";
  const filter = allowedFilters.has(requestedFilter) ? requestedFilter : "tutti";
  const cards = document.querySelectorAll("[data-category]");

  cards.forEach((card) => {
    const categories = card.dataset.category.split(" ");
    card.classList.toggle("hidden", filter !== "tutti" && !categories.includes(filter));
  });

  document.querySelectorAll("[data-filter-link]").forEach((link) => {
    const current = new URL(link.href, window.location.href).searchParams.get("filter") || "tutti";
    link.classList.toggle("active", current === filter);
  });
}

function renderBurgerPage() {
  const page = document.querySelector("[data-burger-page]");
  if (!page) return;

  const requestedId = getBurgerId();
  const burgerId = burgers[requestedId] ? requestedId : "double-smash";
  const burger = burgers[burgerId];

  page.querySelectorAll("[data-burger-title]").forEach((node) => {
    node.textContent = burger.title;
  });
  page.querySelectorAll("[data-burger-price]").forEach((node) => {
    node.textContent = burger.price;
  });
  page.querySelectorAll("[data-burger-description]").forEach((node) => {
    node.textContent = burger.description;
  });
  page.querySelectorAll("[data-burger-note]").forEach((node) => {
    node.textContent = burger.note;
  });

  const image = page.querySelector("[data-burger-image]");
  if (image) {
    image.src = burger.image;
    image.alt = burger.title;
  }

  const tags = page.querySelector("[data-burger-tags]");
  if (tags) {
    tags.innerHTML = burger.tags.map((tag) => `<li>${tag}</li>`).join("");
  }

  const ingredients = page.querySelector("[data-burger-ingredients]");
  if (ingredients) {
    ingredients.innerHTML = burger.ingredients.map((item) => `<li>${item}</li>`).join("");
  }

  const orderLink = page.querySelector("[data-burger-order]");
  if (orderLink) {
    orderLink.href = `order.html?burger=${burgerId}`;
  }

  document.title = `${burger.title} | Smash Burger`;
}

function prefillOrderPage() {
  const page = document.querySelector("[data-order-page]");
  if (!page) return;

  const requestedId = getBurgerId();
  let burgerId = burgers[requestedId] ? requestedId : "double-smash";

  const select = page.querySelector('select[name="burger"]');
  const orderIdInput = page.querySelector("[data-order-id]");

  if (orderIdInput && !orderIdInput.value) {
    orderIdInput.value = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }

  const renderOrderBurger = (id) => {
    burgerId = burgers[id] ? id : "double-smash";
    const burger = burgers[burgerId];

    if (select) {
      select.value = burgerId;
    }

    const image = page.querySelector("[data-order-image]");
    if (image) {
      image.src = burger.image;
      image.alt = burger.title;
    }

    page.querySelectorAll("[data-order-title]").forEach((node) => {
      node.textContent = burger.title;
    });
    page.querySelectorAll("[data-order-description]").forEach((node) => {
      node.textContent = burger.description;
    });
    page.querySelectorAll("[data-order-price]").forEach((node) => {
      node.textContent = burger.price;
    });

    document.title = `Ordina ${burger.title} | Smash Burger`;
  };

  renderOrderBurger(burgerId);

  if (select) {
    select.addEventListener("change", () => renderOrderBurger(select.value));
  }

  const modeInput = page.querySelector("[data-order-mode-value]");
  page.querySelectorAll("[data-order-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      page.querySelectorAll("[data-order-mode]").forEach((item) => {
        const isActive = item === button;
        item.classList.toggle("active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });

      if (modeInput) {
        modeInput.value = button.dataset.orderMode;
      }
    });
  });

  const form = page.querySelector("[data-order-form]");
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const activeBurgerId = select?.value || burgerId;
    const burger = burgers[activeBurgerId] || burgers["double-smash"];
    const payload = {
      id: orderIdInput?.value || `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      name: form.elements["name"]?.value || "Cliente",
      burgerId: activeBurgerId,
      burgerTitle: burger.title,
      price: burger.price,
      mode: modeInput?.value || "Ritiro",
      notes: form.elements["notes"]?.value || "",
    };

    try {
      const savedOrder = await apiRequest("/api/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      window.location.href = `thanks.html?order_id=${encodeURIComponent(savedOrder.id)}`;
    } catch {
      form.submit();
    }
  });
}

function renderThanksPage() {
  const page = document.querySelector("[data-thanks-page]");
  if (!page) return;

  const requestedId = getBurgerId();
  const burgerId = burgers[requestedId] ? requestedId : "double-smash";
  const burger = burgers[burgerId];
  const customerName = (params().get("name") || "Cliente").trim() || "Cliente";
  const orderMode = params().get("mode") || "Ritiro";
  const orderId = params().get("order_id") || `${Date.now()}-${burgerId}`;
  const orderNumberKey = `smash-order-number:${orderId}`;
  const existingOrder = getSavedOrders().find((order) => order.id === orderId);
  let orderNumber = existingOrder?.number || window.sessionStorage?.getItem(orderNumberKey);

  if (!orderNumber) {
    orderNumber = String(Math.floor(Math.random() * 100) + 1);
    window.sessionStorage?.setItem(orderNumberKey, orderNumber);
  }

  const applyThanksOrder = (order) => {
    page.querySelectorAll("[data-thanks-title]").forEach((node) => {
      node.textContent = order.burgerTitle;
    });
    page.querySelectorAll("[data-thanks-price]").forEach((node) => {
      node.textContent = order.price;
    });
    page.querySelectorAll("[data-thanks-name]").forEach((node) => {
      node.textContent = order.name;
    });
    page.querySelectorAll("[data-thanks-mode]").forEach((node) => {
      node.textContent = order.mode;
    });
    page.querySelectorAll("[data-thanks-number]").forEach((node) => {
      node.textContent = order.number;
    });

    document.title = `Grazie | ${order.burgerTitle}`;
  };

  const fallbackOrder = {
    id: orderId,
    number: orderNumber,
    name: customerName,
    burgerId,
    burgerTitle: burger.title,
    price: burger.price,
    mode: orderMode,
    notes: params().get("notes") || "",
    createdAt: new Date().toISOString(),
  };

  applyThanksOrder(fallbackOrder);

  const expectsServerOrder = Boolean(params().get("order_id")) && !params().get("burger") && !params().get("name");
  if (!expectsServerOrder) {
    saveOrder(fallbackOrder);
  }

  if (params().get("order_id")) {
    apiRequest(`/api/orders/${encodeURIComponent(orderId)}`)
      .then((serverOrder) => {
        applyThanksOrder(serverOrder);
        saveOrder(serverOrder);
      })
      .catch(() => {
        if (expectsServerOrder) {
          saveOrder(fallbackOrder);
        }
      });
  }
}

function getSavedOrders() {
  try {
    return JSON.parse(localStorage.getItem("smash-orders") || "[]");
  } catch {
    return [];
  }
}

function saveOrder(order) {
  const orders = getSavedOrders();
  const existingIndex = orders.findIndex((item) => item.id === order.id);

  if (existingIndex >= 0) {
    orders[existingIndex] = order;
  } else {
    orders.unshift(order);
  }

  localStorage.setItem("smash-orders", JSON.stringify(orders));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderAdminPage() {
  const page = document.querySelector("[data-admin-page]");
  if (!page) return;

  const login = page.querySelector("[data-admin-login]");
  const panel = page.querySelector("[data-admin-panel]");
  const form = page.querySelector("[data-admin-form]");
  const codeInput = page.querySelector("[data-admin-code]");
  const error = page.querySelector("[data-admin-error]");
  const list = page.querySelector("[data-admin-orders]");
  const empty = page.querySelector("[data-admin-empty]");
  const count = page.querySelector("[data-admin-count]");
  const clearButton = page.querySelector("[data-admin-clear]");

  let adminCode = "";

  const drawOrders = async () => {
    let orders = getSavedOrders();

    if (adminCode) {
      try {
        orders = await apiRequest(`/api/orders?code=${encodeURIComponent(adminCode)}`);
        localStorage.setItem("smash-orders", JSON.stringify(orders));
      } catch {
        orders = getSavedOrders();
      }
    }

    if (count) {
      count.textContent = String(orders.length);
    }

    if (empty) {
      empty.classList.toggle("hidden", orders.length > 0);
    }

    if (list) {
      list.innerHTML = orders.map((order) => {
        const date = new Date(order.createdAt).toLocaleString("it-IT", {
          dateStyle: "short",
          timeStyle: "short",
        });

        return `
          <article class="admin-order">
            <div class="admin-order-number">#${escapeHtml(order.number)}</div>
            <div>
              <span>Cliente</span>
              <strong>${escapeHtml(order.name)}</strong>
            </div>
            <div>
              <span>Burger</span>
              <strong>${escapeHtml(order.burgerTitle)}</strong>
            </div>
            <div>
              <span>Prezzo</span>
              <strong>${escapeHtml(order.price)}</strong>
            </div>
            <div>
              <span>Modalita</span>
              <strong>${escapeHtml(order.mode)}</strong>
            </div>
            <p>${escapeHtml(order.notes || "Nessuna nota")}<small>${escapeHtml(date)}</small></p>
          </article>
        `;
      }).join("");
    }
  };

  const unlock = async (code = adminCode) => {
    adminCode = code;
    login?.classList.add("hidden");
    panel?.classList.remove("hidden");
    panel?.classList.add("visible");
    sessionStorage.setItem("smash-admin-ok", "true");
    sessionStorage.setItem("smash-admin-code", adminCode);
    await drawOrders();
  };

  if (sessionStorage.getItem("smash-admin-ok") === "true") {
    unlock(sessionStorage.getItem("smash-admin-code") || "1234");
  }

  form?.addEventListener("submit", (event) => {
    event.preventDefault();

    if (codeInput?.value === "1234") {
      unlock(codeInput.value);
      return;
    }

    if (error) {
      error.textContent = "Codice sbagliato.";
    }
  });

  clearButton?.addEventListener("click", async () => {
    if (adminCode) {
      try {
        await apiRequest(`/api/orders?code=${encodeURIComponent(adminCode)}`, {
          method: "DELETE",
        });
      } catch {
        // Keep the local fallback below.
      }
    }

    localStorage.removeItem("smash-orders");
    await drawOrders();
  });
}

revealOnScroll();
applyMenuFilter();
renderBurgerPage();
prefillOrderPage();
renderThanksPage();
renderAdminPage();
