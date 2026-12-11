const STORAGE_KEYS = {
    PRODUCTS: "koucha_products_v1",
    CART: "koucha_cart_v1",
    SETTINGS: "koucha_settings_v1",
    AUTH: "koucha_admin_auth_v1"
};

const DEFAULT_PRODUCTS = [
    {
        id: 1,
        name: "Baguette Tradition",
        category: "pain",
        price: 0.350,
        available: true,
        desc: "Croûte dorée et croustillante, mie légère et parfumée.",
        image: "https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 2,
        name: "Khobz Tabouna",
        category: "pain",
        price: 0.800,
        available: true,
        desc: "Pain traditionnel cuit sur paroi chaude avec graines de sésame.",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 3,
        name: "Croissant Pur Beurre",
        category: "viennoiserie",
        price: 1.500,
        available: true,
        desc: "Feuilletage aérien et fondant préparé au beurre frais.",
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 4,
        name: "Pain au Chocolat",
        category: "viennoiserie",
        price: 1.700,
        available: true,
        desc: "Pâte feuilletée croustillante et chocolat intense.",
        image: "https://images.unsplash.com/photo-1608198093002-ad4e005484ec?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 5,
        name: "Pain Complet Céréales",
        category: "pain",
        price: 1.200,
        available: true,
        desc: "Riche en fibres, graines de lin, tournesol et sésame.",
        image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 6,
        name: "Mille-Feuille Vanille",
        category: "patisserie",
        price: 3.500,
        available: true,
        desc: "Feuilletage caramélisé et crème pâtissière légère.",
        image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=700&q=80"
    }
];

const DEFAULT_SETTINGS = {
    brandName: "Koucha El Baraka",
    whatsapp: "21620000000",
    address: "Avenue Habib Bourguiba, Centre-Ville",
    hours: "Tous les jours : 05h30 – 21h00",
    adminUser: "admin",
    adminPass: "1234"
};

const CATEGORY_LABELS = {
    pain: "Pain",
    viennoiserie: "Viennoiserie",
    patisserie: "Pâtisserie"
};

// State
let products = loadFromStorage(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
let cart = loadFromStorage(STORAGE_KEYS.CART, []);
let settings = loadFromStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
let isAdminLoggedIn = sessionStorage.getItem(STORAGE_KEYS.AUTH) === "true";

let currentCategory = "all";
let currentSearch = "";

// Helpers
function loadFromStorage(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : structuredClone(fallback);
    } catch {
        return structuredClone(fallback);
    }
}

function saveToStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function formatPrice(val) {
    return `${Number(val || 0).toFixed(3)} DT`;
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

// Apply Settings to UI
function applySettingsUI() {
    document.getElementById("pageTitle").textContent = `${settings.brandName} | Boulangerie & Pâtisserie`;
    document.getElementById("brandNameText").innerHTML = `${escapeHtml(settings.brandName)}`;
    document.getElementById("footerBrand").textContent = settings.brandName;
    document.getElementById("displayAddress").textContent = settings.address;
    document.getElementById("displayHours").textContent = settings.hours;
    document.getElementById("displayPhone").textContent = `+${settings.whatsapp}`;
    document.getElementById("year").textContent = new Date().getFullYear();

    // Populate settings form
    document.getElementById("setBrandName").value = settings.brandName;
    document.getElementById("setWhatsapp").value = settings.whatsapp;
    document.getElementById("setAddress").value = settings.address;
    document.getElementById("setHours").value = settings.hours;
    document.getElementById("setAdminUser").value = settings.adminUser;
    document.getElementById("setAdminPass").value = settings.adminPass;
}

function escapeHtml(str) {
    return String(str)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

// Render Public Products
function renderProducts() {
    const grid = document.getElementById("productGrid");
    const filtered = products.filter((p) => {
        const matchCat = currentCategory === "all" || p.category === currentCategory;
        const matchText =
            p.name.toLowerCase().includes(currentSearch.toLowerCase()) ||
            p.desc.toLowerCase().includes(currentSearch.toLowerCase());
        return matchCat && matchText;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-cookie-bite" style="font-size:2rem;margin-bottom:0.6rem;display:block;"></i>
                <p>Aucun produit ne correspond à votre recherche.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered
        .map(
            (p) => `
        <article class="product-card">
            <div class="product-img-wrap">
                <img src="${escapeHtml(p.image || DEFAULT_PRODUCTS[0].image)}" alt="${escapeHtml(p.name)}" loading="lazy">
                <span class="cat-badge">${CATEGORY_LABELS[p.category] || p.category}</span>
                ${!p.available ? `<span class="stock-badge">Indisponible</span>` : ""}
            </div>
            <div class="product-body">
                <h3>${escapeHtml(p.name)}</h3>
                <p>${escapeHtml(p.desc)}</p>
                <div class="product-footer">
                    <span class="product-price">${formatPrice(p.price)}</span>
                    <button class="add-btn" onclick="addToCart(${p.id})" ${!p.available ? "disabled" : ""}>
                        <i class="fas fa-plus"></i> Ajouter
                    </button>
                </div>
            </div>
        </article>
    `
        )
        .join("");
}

// Cart Functions
function addToCart(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product || !product.available) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id: product.id, qty: 1 });
    }

    saveToStorage(STORAGE_KEYS.CART, cart);
    renderCart();
    showToast(`"${product.name}" ajouté au panier`);
}

function changeCartQty(productId, delta) {
    const item = cart.find((i) => i.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        cart = cart.filter((i) => i.id !== productId);
    }

    saveToStorage(STORAGE_KEYS.CART, cart);
    renderCart();
}

function removeFromCart(productId) {
    cart = cart.filter((i) => i.id !== productId);
    saveToStorage(STORAGE_KEYS.CART, cart);
    renderCart();
}

function renderCart() {
    const container = document.getElementById("cartItemsContainer");
    const countEl = document.getElementById("cartCount");
    const totalEl = document.getElementById("cartTotal");

    let total = 0;
    let totalCount = 0;

    // Clean removed products from cart
    cart = cart.filter((item) => products.some((p) => p.id === item.id));
    saveToStorage(STORAGE_KEYS.CART, cart);

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-basket-shopping"></i>
                <p>Votre panier est vide pour le moment.</p>
            </div>
        `;
        countEl.textContent = "0";
        totalEl.textContent = formatPrice(0);
        return;
    }

    container.innerHTML = cart
        .map((item) => {
            const prod = products.find((p) => p.id === item.id);
            const lineTotal = prod.price * item.qty;
            total += lineTotal;
            totalCount += item.qty;

            return `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${escapeHtml(prod.name)}</h4>
                        <small>${formatPrice(prod.price)} • Sous-total : ${formatPrice(lineTotal)}</small>
                    </div>
                    <div class="qty-controls">
                        <button class="qty-btn" onclick="changeCartQty(${prod.id}, -1)">-</button>
                        <strong>${item.qty}</strong>
                        <button class="qty-btn" onclick="changeCartQty(${prod.id}, 1)">+</button>
                        <button class="remove-item-btn" onclick="removeFromCart(${prod.id})" title="Supprimer">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        })
        .join("");

    countEl.textContent = String(totalCount);
    totalEl.textContent = formatPrice(total);
}

// Cart Drawer Controls
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");

function openCart() {
    cartDrawer.classList.add("active");
    cartOverlay.classList.add("active");
}

function closeCart() {
    cartDrawer.classList.remove("active");
    cartOverlay.classList.remove("active");
}

document.getElementById("openCartBtn").addEventListener("click", openCart);
document.getElementById("closeCartBtn").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.getElementById("clearCartBtn").addEventListener("click", () => {
    cart = [];
    saveToStorage(STORAGE_KEYS.CART, cart);
    renderCart();
    showToast("Panier vidé");
});

document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (cart.length === 0) {
        showToast("Ajoutez des produits avant de commander");
        return;
    }

    let total = 0;
    const lines = cart.map((item) => {
        const prod = products.find((p) => p.id === item.id);
        const sub = prod.price * item.qty;
        total += sub;
        return `- ${item.qty}x ${prod.name} (${formatPrice(sub)})`;
    });

    const message =
        `Bonjour ${settings.brandName}, je souhaite commander :\n\n` +
        lines.join("\n") +
        `\n\nTotal : ${formatPrice(total)}`;

    const phoneClean = settings.whatsapp.replace(/\D/g, "");
    const url = `https://wa.me/${phoneClean}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
});

// Filters & Search
document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelector(".filter-btn.active").classList.remove("active");
        btn.classList.add("active");
        currentCategory = btn.dataset.filter;
        renderProducts();
    });
});

document.getElementById("searchInput").addEventListener("input", (e) => {
    currentSearch = e.target.value.trim();
    renderProducts();
});

// Mobile Menu & Scroll
const navLinks = document.getElementById("navLinks");
document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    navLinks.classList.toggle("active");
});

document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => navLinks.classList.remove("active"));
});

window.addEventListener("scroll", () => {
    document.getElementById("navbar").classList.toggle("scrolled", window.scrollY > 20);
});

// Special Order Form
document.getElementById("specialOrderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("clientName").value.trim();
    showToast(`Merci ${name}, votre demande a bien été enregistrée !`);
    e.target.reset();
});

// ================= ADMIN SYSTEM =================
const adminModal = document.getElementById("adminModal");
const adminOverlay = document.getElementById("adminOverlay");
const adminLoginView = document.getElementById("adminLoginView");
const adminDashboard = document.getElementById("adminDashboard");
const logoutAdminBtn = document.getElementById("logoutAdminBtn");
const adminStatusText = document.getElementById("adminStatusText");

function openAdminModal() {
    adminModal.classList.add("active");
    adminOverlay.classList.add("active");
    syncAdminView();
}

function closeAdminModal() {
    adminModal.classList.remove("active");
    adminOverlay.classList.remove("active");
}

function syncAdminView() {
    if (isAdminLoggedIn) {
        adminLoginView.classList.add("hidden");
        adminDashboard.classList.remove("hidden");
        logoutAdminBtn.classList.remove("hidden");
        adminStatusText.textContent = `Connecté en tant que ${settings.adminUser}`;
        renderAdminDashboard();
    } else {
        adminLoginView.classList.remove("hidden");
        adminDashboard.classList.add("hidden");
        logoutAdminBtn.classList.add("hidden");
        adminStatusText.textContent = "Connexion requise";
    }
}

document.getElementById("openAdminBtn").addEventListener("click", openAdminModal);
document.getElementById("heroAdminBtn").addEventListener("click", openAdminModal);
document.getElementById("footerAdminBtn").addEventListener("click", openAdminModal);
document.getElementById("closeAdminBtn").addEventListener("click", closeAdminModal);
adminOverlay.addEventListener("click", closeAdminModal);

// Login
document.getElementById("adminLoginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const user = document.getElementById("adminUserInput").value.trim();
    const pass = document.getElementById("adminPassInput").value;
    const errorEl = document.getElementById("loginError");

    if (user === settings.adminUser && pass === settings.adminPass) {
        isAdminLoggedIn = true;
        sessionStorage.setItem(STORAGE_KEYS.AUTH, "true");
        errorEl.textContent = "";
        e.target.reset();
        syncAdminView();
        showToast("Bienvenue dans l'espace Admin");
    } else {
        errorEl.textContent = "Identifiant ou mot de passe incorrect.";
    }
});

logoutAdminBtn.addEventListener("click", () => {
    isAdminLoggedIn = false;
    sessionStorage.removeItem(STORAGE_KEYS.AUTH);
    resetProductForm();
    syncAdminView();
    showToast("Déconnecté");
});

// Admin Tabs
document.querySelectorAll(".admin-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
        document.querySelector(".admin-tab.active").classList.remove("active");
        document.querySelectorAll(".admin-tab-content").forEach((c) => c.classList.remove("active"));

        tab.classList.add("active");
        document.getElementById(tab.dataset.tab).classList.add("active");
    });
});

// Render Admin Dashboard (KPIs + Table)
function renderAdminDashboard() {
    const totalCount = products.length;
    const availableCount = products.filter((p) => p.available).length;
    const avgPrice =
        totalCount > 0 ? products.reduce((sum, p) => sum + Number(p.price), 0) / totalCount : 0;

    document.getElementById("kpiTotalProducts").textContent = String(totalCount);
    document.getElementById("kpiAvailableProducts").textContent = String(availableCount);
    document.getElementById("kpiAvgPrice").textContent = formatPrice(avgPrice);
    document.getElementById("adminProdCount").textContent = String(totalCount);

    const tbody = document.getElementById("adminProductsTbody");
    tbody.innerHTML = products
        .map(
            (p) => `
        <tr>
            <td><strong>${escapeHtml(p.name)}</strong></td>
            <td>${CATEGORY_LABELS[p.category] || p.category}</td>
            <td><strong>${formatPrice(p.price)}</strong></td>
            <td>
                <span class="status-pill ${p.available ? "ok" : "off"}">
                    ${p.available ? "Disponible" : "Indisponible"}
                </span>
            </td>
            <td>
                <div class="action-btns">
                    <button class="action-icon-btn edit" onclick="startEditProduct(${p.id})" title="Modifier">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button class="action-icon-btn delete" onclick="deleteProduct(${p.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `
        )
        .join("");
}

// Add / Edit Product
const productForm = document.getElementById("productForm");
const cancelEditBtn = document.getElementById("cancelEditBtn");

function resetProductForm() {
    productForm.reset();
    document.getElementById("editProductId").value = "";
    document.getElementById("productFormTitle").innerHTML =
        `<i class="fas fa-plus-circle"></i> Ajouter un nouveau produit`;
    cancelEditBtn.classList.add("hidden");
}

cancelEditBtn.addEventListener("click", resetProductForm);

function startEditProduct(id) {
    const prod = products.find((p) => p.id === id);
    if (!prod) return;

    document.getElementById("editProductId").value = String(prod.id);
    document.getElementById("prodName").value = prod.name;
    document.getElementById("prodCategory").value = prod.category;
    document.getElementById("prodPrice").value = prod.price;
    document.getElementById("prodAvailable").value = String(prod.available);
    document.getElementById("prodImage").value = prod.image || "";
    document.getElementById("prodDesc").value = prod.desc;

    document.getElementById("productFormTitle").innerHTML =
        `<i class="fas fa-pen-to-square"></i> Modifier : ${escapeHtml(prod.name)}`;
    cancelEditBtn.classList.remove("hidden");
    productForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function deleteProduct(id) {
    const prod = products.find((p) => p.id === id);
    if (!prod) return;
    if (!confirm(`Supprimer "${prod.name}" ?`)) return;

    products = products.filter((p) => p.id !== id);
    saveToStorage(STORAGE_KEYS.PRODUCTS, products);
    renderProducts();
    renderCart();
    renderAdminDashboard();
    showToast(`"${prod.name}" supprimé`);
}

productForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const editId = document.getElementById("editProductId").value;
    const name = document.getElementById("prodName").value.trim();
    const category = document.getElementById("prodCategory").value;
    const price = parseFloat(document.getElementById("prodPrice").value);
    const available = document.getElementById("prodAvailable").value === "true";
    const image =
        document.getElementById("prodImage").value.trim() ||
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80";
    const desc = document.getElementById("prodDesc").value.trim();

    if (!name || Number.isNaN(price) || price <= 0) {
        showToast("Vérifiez le nom et le prix du produit");
        return;
    }

    if (editId) {
        const idx = products.findIndex((p) => p.id === Number(editId));
        if (idx !== -1) {
            products[idx] = { ...products[idx], name, category, price, available, image, desc };
            showToast(`"${name}" mis à jour`);
        }
    } else {
        const nextId = products.length ? Math.max(...products.map((p) => p.id)) + 1 : 1;
        products.unshift({ id: nextId, name, category, price, available, image, desc });
        showToast(`"${name}" ajouté avec succès`);
    }

    saveToStorage(STORAGE_KEYS.PRODUCTS, products);
    resetProductForm();
    renderProducts();
    renderCart();
    renderAdminDashboard();
});

document.getElementById("resetDemoDataBtn").addEventListener("click", () => {
    if (!confirm("Recharger les produits par défaut ? Vos modifications de produits seront remplacées.")) return;
    products = structuredClone(DEFAULT_PRODUCTS);
    saveToStorage(STORAGE_KEYS.PRODUCTS, products);
    resetProductForm();
    renderProducts();
    renderCart();
    renderAdminDashboard();
    showToast("Produits par défaut restaurés");
});

// Save Store Settings
document.getElementById("settingsForm").addEventListener("submit", (e) => {
    e.preventDefault();

    settings = {
        brandName: document.getElementById("setBrandName").value.trim() || DEFAULT_SETTINGS.brandName,
        whatsapp: document.getElementById("setWhatsapp").value.trim() || DEFAULT_SETTINGS.whatsapp,
        address: document.getElementById("setAddress").value.trim() || DEFAULT_SETTINGS.address,
        hours: document.getElementById("setHours").value.trim() || DEFAULT_SETTINGS.hours,
        adminUser: document.getElementById("setAdminUser").value.trim() || DEFAULT_SETTINGS.adminUser,
        adminPass: document.getElementById("setAdminPass").value || DEFAULT_SETTINGS.adminPass
    };

    saveToStorage(STORAGE_KEYS.SETTINGS, settings);
    applySettingsUI();
    syncAdminView();
    showToast("Paramètres sauvegardés");
});

// Init
applySettingsUI();
renderProducts();
renderCart();