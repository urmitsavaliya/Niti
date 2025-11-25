// --- Configuration ---
const WHATSAPP_NUMBER = "919909167793"; // Your WhatsApp number
const CURRENCY = "₹";
const SHIPPING_COST = 50; // Flat shipping rate
const FREE_SHIPPING_THRESHOLD = 500; // Free shipping above this
const apiKey = ""; // API Key handled by environment

// --- Store Settings State ---
let storeSettings = {
    name: "ProAngler Tackle",
    logo: "fa-solid fa-fish-fins" // Fishing theme icon
};

// --- Categories Data ---
let categories = ["Rods", "Reels", "Lures", "Lines", "Accessories"];

// --- Product Data ---
// Updated structure to support multiple images + categories
let products = [
    { id: 1, code: "ROD-001", category: "Rods", name: "Carbon Fiber Spinning Rod", price: 2499, discount: 10, images: ["https://images.unsplash.com/photo-1544322620-4dfdb1df049e?auto=format&fit=crop&w=500&q=60"], desc: "7ft medium-heavy action, lightweight graphite." },
    { id: 2, code: "REEL-002", category: "Reels", name: "Pro Series Spinning Reel", price: 1899, discount: 15, images: ["https://plus.unsplash.com/premium_photo-1661963045647-334006762613?auto=format&fit=crop&w=500&q=60"], desc: "Smooth drag system, 12 ball bearings." },
    { id: 3, code: "LURE-003", category: "Lures", name: "Master Bass Lure Kit", price: 499, discount: 0, images: ["https://images.unsplash.com/photo-1536522077979-e9e270cb203d?auto=format&fit=crop&w=500&q=60"], desc: "Set of 5 top-water and diving lures." },
    { id: 4, code: "LINE-004", category: "Lines", name: "Braided Fishing Line", price: 299, discount: 5, images: ["https://images.unsplash.com/photo-1529230117710-06883d8d133c?auto=format&fit=crop&w=500&q=60"], desc: "300m green braided line, 20lb test." },
    { id: 5, code: "BOX-005", category: "Accessories", name: "Waterproof Tackle Box", price: 850, discount: 20, images: ["https://images.unsplash.com/photo-1622399273661-12829002c3c2?auto=format&fit=crop&w=500&q=60"], desc: "Double-sided organization with clear lids." },
    { id: 6, code: "NET-006", category: "Accessories", name: "Landing Net", price: 650, discount: 0, images: ["https://images.unsplash.com/photo-1534599239587-422210ce2b26?auto=format&fit=crop&w=500&q=60"], desc: "Rubber mesh net, telescopic handle." }
];

// --- Coupon Data ---
let coupons = [
    { code: "FISHON20", value: 20 }, // Fishing themed coupon
    { code: "WELCOME10", value: 10 }  // Default coupon
];

// --- State Management ---
let cart = [];
let appliedCoupon = null;
let isAdminLoggedIn = false;
let editingProductId = null; // Track which product is being edited
let searchQuery = "";
let searchCategory = "All";

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    loadStoreSettings();
    loadCategories();
    loadProducts();
    loadCoupons();

    renderSearchCategoryOptions(); // Populate search dropdown
    renderProducts(); // Initial Render
    renderBranding();

    loadCart();
    checkAdminSession();
    startCarousel();
    updateCarousel();
});

// --- Store Settings Logic ---
function loadStoreSettings() {
    const saved = localStorage.getItem('quickShopSettings');
    if (saved) storeSettings = JSON.parse(saved);
    document.getElementById('settings-store-name').value = storeSettings.name;
    document.getElementById('settings-store-logo').value = storeSettings.logo;
}

function saveStoreSettings() {
    localStorage.setItem('quickShopSettings', JSON.stringify(storeSettings));
}

function handleStoreSettings(e) {
    e.preventDefault();
    const name = document.getElementById('settings-store-name').value.trim();
    const logo = document.getElementById('settings-store-logo').value.trim();
    if(name && logo) {
        storeSettings = { name, logo };
        saveStoreSettings();
        renderBranding();
        showToast("Store branding updated!");
    }
}

function renderBranding() {
    document.title = `${storeSettings.name} - Order via WhatsApp`;
    document.getElementById('store-branding-name').innerText = storeSettings.name;
    const iconContainer = document.getElementById('store-branding-icon');
    const isUrl = storeSettings.logo.match(/^(http|https|data:)/);
    if (isUrl) {
        iconContainer.innerHTML = `<img src="${storeSettings.logo}" alt="Logo" class="w-full h-full object-contain">`;
    } else {
        iconContainer.innerHTML = `<i class="${storeSettings.logo} text-green-600 text-2xl"></i>`;
    }
}

// --- Category Logic ---
function loadCategories() {
    const saved = localStorage.getItem('quickShopCategories');
    if (saved) categories = JSON.parse(saved);
}

function saveCategories() {
    localStorage.setItem('quickShopCategories', JSON.stringify(categories));
}

// Populate Search Dropdown in Storefront
function renderSearchCategoryOptions() {
    const select = document.getElementById('search-category');
    select.innerHTML = '<option value="All">All Categories</option>' +
        categories.map(c => `<option value="${c}">${c}</option>`).join('');
}

// Unified Search & Filter Handler
function handleSearch() {
    searchQuery = document.getElementById('search-input').value.trim().toLowerCase();
    searchCategory = document.getElementById('search-category').value;
    renderProducts();
}

// --- Helper: Get Discounted Price ---
function getDiscountedPrice(product) {
    const discount = product.discount || 0;
    return Math.round(product.price * (1 - discount / 100));
}

// Helper: Get Main Image
function getMainImage(product) {
    if (Array.isArray(product.images) && product.images.length > 0) return product.images[0];
    return product.image || "https://placehold.co/400x300?text=No+Image";
}

// --- Product Detail View Logic ---
function openProductDetail(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const discountedPrice = getDiscountedPrice(product);
    const images = Array.isArray(product.images) ? product.images : [product.image];

    document.getElementById('detail-title').innerText = product.name;
    document.getElementById('detail-code').innerText = `SKU: ${product.code || 'N/A'}`;
    document.getElementById('detail-category').innerText = product.category || 'General';
    document.getElementById('detail-desc').innerText = product.desc;

    const finalPriceElem = document.getElementById('detail-price-final');
    const origPriceElem = document.getElementById('detail-price-original');

    finalPriceElem.innerText = `${CURRENCY}${discountedPrice}`;

    if (product.discount > 0) {
        origPriceElem.innerText = `${CURRENCY}${product.price}`;
        origPriceElem.classList.remove('hidden');
        const badge = document.getElementById('detail-badge');
        badge.innerText = `${product.discount}% OFF`;
        badge.classList.remove('hidden');
    } else {
        origPriceElem.classList.add('hidden');
        document.getElementById('detail-badge').classList.add('hidden');
    }

    const btn = document.getElementById('detail-add-btn');
    btn.onclick = () => { addToCart(id); showToast("Added to cart"); };

    const mainImg = document.getElementById('detail-main-image');
    const thumbContainer = document.getElementById('detail-thumbnails');
    mainImg.src = images[0];
    thumbContainer.innerHTML = '';

    images.forEach((img, idx) => {
        const thumb = document.createElement('button');
        thumb.className = `w-20 h-20 rounded-lg overflow-hidden border-2 transition flex-shrink-0 ${idx === 0 ? 'thumb-active' : 'border-transparent'}`;
        thumb.innerHTML = `<img src="${img}" class="w-full h-full object-cover">`;
        thumb.onclick = () => {
            mainImg.src = img;
            Array.from(thumbContainer.children).forEach(c => c.classList.remove('thumb-active', 'border-green-600'));
            thumb.classList.add('thumb-active', 'border-green-600');
            thumb.classList.remove('border-transparent');
        };
        thumbContainer.appendChild(thumb);
    });

    // --- Related Products Logic ---
    const relatedContainer = document.getElementById('related-products-container');
    const relatedGrid = document.getElementById('related-products-grid');

    // Filter products: Same category, not the current one
    const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

    if (related.length > 0) {
        relatedContainer.classList.remove('hidden');
        relatedGrid.innerHTML = related.map(p => {
            const pDiscounted = getDiscountedPrice(p);
            const pImg = getMainImage(p);
            return `
                <div onclick="openProductDetail(${p.id}); window.scrollTo(0,0);" class="cursor-pointer bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition border border-gray-100 group">
                    <div class="relative h-40 bg-gray-200 overflow-hidden">
                        <img src="${pImg}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
                        ${p.discount > 0 ? `<div class="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">${p.discount}% OFF</div>` : ''}
                    </div>
                    <div class="p-3">
                        <h4 class="font-bold text-gray-900 text-sm truncate">${p.name}</h4>
                        <div class="flex items-center gap-2 mt-1">
                            <span class="font-bold text-green-700 text-sm">${CURRENCY}${pDiscounted}</span>
                            ${p.discount > 0 ? `<span class="text-[10px] text-gray-400 line-through">${CURRENCY}${p.price}</span>` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    } else {
        relatedContainer.classList.add('hidden');
    }

    document.getElementById('view-storefront').classList.add('hidden');
    document.getElementById('view-product-detail').classList.remove('hidden');
    window.scrollTo(0, 0);
}

function closeProductDetail() {
    document.getElementById('view-product-detail').classList.add('hidden');
    document.getElementById('view-storefront').classList.remove('hidden');
}

// --- Render Functions ---
function renderProducts() {
    const grid = document.getElementById('product-grid');
    const countSpan = document.getElementById('result-count');

    // Filter Logic
    let filtered = products;

    // 1. Filter by Category
    if (searchCategory !== 'All') {
        filtered = filtered.filter(p => p.category === searchCategory);
    }

    // 2. Filter by Search Text
    if (searchQuery) {
        filtered = filtered.filter(p =>
            p.name.toLowerCase().includes(searchQuery) ||
            (p.desc && p.desc.toLowerCase().includes(searchQuery))
        );
    }

    // Update count text
    if (searchQuery || searchCategory !== 'All') {
        countSpan.innerText = `Found ${filtered.length} items`;
    } else {
        countSpan.innerText = 'Showing all items';
    }

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-20 text-gray-400 flex flex-col items-center">
            <i class="fa-solid fa-box-open text-4xl mb-2"></i>
            <p>No products found matching your criteria.</p>
        </div>`;
        return;
    }

    grid.innerHTML = filtered.map(product => {
        const discountedPrice = getDiscountedPrice(product);
        const hasDiscount = product.discount > 0;
        const mainImage = getMainImage(product);

        return `
        <div onclick="openProductDetail(${product.id})" class="cursor-pointer bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition duration-300 group flex flex-col relative">
            ${hasDiscount ? `<div class="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded shadow-md z-10">${product.discount}% OFF</div>` : ''}

            <div class="relative overflow-hidden aspect-[3/4] bg-gray-200">
                <img src="${mainImage}" alt="${product.name}" class="w-full h-full object-cover transform group-hover:scale-110 transition duration-500" onerror="this.src='https://placehold.co/400x300?text=Product+Image'">
            </div>
            <div class="p-3 md:p-5 flex-1 flex flex-col">
                <div class="text-xs text-gray-500 mb-1">${product.category || 'General'}</div>
                <h3 class="text-sm md:text-lg font-bold text-gray-900 mb-1 leading-tight line-clamp-2">${product.name}</h3>
                <p class="text-gray-500 text-xs md:text-sm mb-2 md:mb-4 truncate">${product.desc}</p>
                <div class="flex items-center justify-between mt-auto gap-2">
                    <div class="flex flex-col">
                        ${hasDiscount ? `<span class="text-xs text-gray-400 line-through">${CURRENCY}${product.price}</span>` : ''}
                        <span class="text-base md:text-xl font-bold text-green-700">${CURRENCY}${discountedPrice}</span>
                    </div>
                    <button onclick="event.stopPropagation(); addToCart(${product.id})" class="bg-black text-white px-3 py-1.5 md:px-4 md:py-2 rounded-lg text-xs md:text-sm font-medium hover:bg-gray-800 transition flex items-center gap-1 md:gap-2 active:scale-95 shrink-0">
                        <i class="fa-solid fa-plus"></i> <span class="hidden sm:inline">Add</span><span class="sm:hidden">Add</span>
                    </button>
                </div>
            </div>
        </div>
    `}).join('');
}

function renderCart() {
    const listContainer = document.getElementById('cart-items-list');
    const emptyMsg = document.getElementById('empty-cart-msg');
    const wrapper = document.getElementById('cart-content-wrapper');
    const badge = document.getElementById('cart-badge');

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    badge.innerText = totalItems;
    badge.classList.toggle('scale-0', totalItems === 0);

    if (cart.length === 0) {
        emptyMsg.classList.remove('hidden');
        wrapper.classList.add('hidden');
        return;
    }

    emptyMsg.classList.add('hidden');
    wrapper.classList.remove('hidden');

    listContainer.innerHTML = cart.map(item => {
        const finalPrice = getDiscountedPrice(item);
        const itemImg = getMainImage(item);

        return `
        <div class="flex gap-4 p-3 bg-white border rounded-lg shadow-sm fade-in">
            <img src="${itemImg}" class="w-16 h-16 object-cover rounded-md bg-gray-100" alt="${item.name}">
            <div class="flex-1 flex flex-col justify-between">
                <div>
                    <h4 class="font-bold text-sm text-gray-800 line-clamp-1">${item.name}</h4>
                    <p class="text-xs text-gray-500">${CURRENCY}${finalPrice} x ${item.qty}</p>
                </div>
                <div class="flex items-center justify-between">
                    <div class="flex items-center bg-gray-100 rounded-md">
                        <button onclick="updateQty(${item.id}, -1)" class="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-black">-</button>
                        <span class="text-xs font-bold w-4 text-center">${item.qty}</span>
                        <button onclick="updateQty(${item.id}, 1)" class="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-black">+</button>
                    </div>
                    <span class="font-bold text-sm">${CURRENCY}${finalPrice * item.qty}</span>
                </div>
            </div>
            <button onclick="removeFromCart(${item.id})" class="text-gray-400 hover:text-red-500 self-start p-1">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        </div>
    `}).join('');

    updateSummary();
}

function updateSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (getDiscountedPrice(item) * item.qty), 0);
    const originalValue = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const productSavings = originalValue - subtotal;

    let couponDiscount = 0;
    if (appliedCoupon) {
        couponDiscount = Math.round(subtotal * (appliedCoupon.value / 100));
        document.getElementById('row-coupon-discount').classList.remove('hidden');
        document.getElementById('coupon-code-display').innerText = appliedCoupon.code;
        document.getElementById('summary-coupon-discount').innerText = `-${CURRENCY}${couponDiscount}`;
    } else {
        document.getElementById('row-coupon-discount').classList.add('hidden');
    }

    const shipping = subtotal > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
    const total = Math.max(0, subtotal - couponDiscount + shipping);

    document.getElementById('summary-subtotal').innerText = `${CURRENCY}${subtotal}`;
    document.getElementById('summary-savings').innerText = `You saved ${CURRENCY}${productSavings}`;
    document.getElementById('summary-shipping').innerText = shipping === 0 ? 'Free' : `${CURRENCY}${shipping}`;
    document.getElementById('summary-total').innerText = `${CURRENCY}${total}`;

    return { subtotal, couponDiscount, shipping, total };
}

// --- Cart & Coupon Actions ---
function applyCoupon() {
    const input = document.getElementById('coupon-input');
    const code = input.value.trim().toUpperCase();
    const msg = document.getElementById('coupon-msg');
    if (!code) return;
    const found = coupons.find(c => c.code === code);
    if (found) {
        appliedCoupon = found;
        msg.innerText = `Success! ${found.value}% discount applied.`;
        msg.className = "text-xs mt-1 text-green-600 font-bold";
    } else {
        appliedCoupon = null;
        msg.innerText = "Invalid coupon code.";
        msg.className = "text-xs mt-1 text-red-500 font-bold";
    }
    msg.classList.remove('hidden');
    updateSummary();
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(i => i.id === productId);
    if (existingItem) {
        existingItem.qty++;
        existingItem.price = product.price;
        existingItem.discount = product.discount;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    saveCart();
    renderCart();
    showToast(`Added ${product.name} to cart`);
}

function updateQty(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    item.qty += change;
    if (item.qty <= 0) removeFromCart(productId);
    else { saveCart(); renderCart(); }
}

function removeFromCart(productId) {
    cart = cart.filter(i => i.id !== productId);
    saveCart();
    renderCart();
}

function toggleCart() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    const isClosed = sidebar.classList.contains('translate-x-full');
    if (isClosed) {
        sidebar.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
        setTimeout(() => overlay.classList.remove('opacity-0'), 10);
    } else {
        sidebar.classList.add('translate-x-full');
        overlay.classList.add('opacity-0');
        setTimeout(() => overlay.classList.add('hidden'), 300);
    }
}

// --- Carousel Logic (Existing) ---
let currentSlide = 0;
const totalSlides = 3;
let slideInterval;

function updateCarousel() {
    const track = document.getElementById('carousel-track');
    if(track) {
        track.style.transform = `translateX(-${currentSlide * 100}%)`;
        document.querySelectorAll('.carousel-dot').forEach((dot, idx) => {
            if (idx === currentSlide) {
                dot.classList.remove('bg-white/50');
                dot.classList.add('bg-white');
            } else {
                dot.classList.add('bg-white/50');
                dot.classList.remove('bg-white');
            }
        });
    }
}

function nextSlide() { currentSlide = (currentSlide + 1) % totalSlides; updateCarousel(); resetTimer(); }
function prevSlide() { currentSlide = (currentSlide - 1 + totalSlides) % totalSlides; updateCarousel(); resetTimer(); }
function goToSlide(index) { currentSlide = index; updateCarousel(); resetTimer(); }
function startCarousel() { slideInterval = setInterval(nextSlide, 5000); }
function resetTimer() { clearInterval(slideInterval); startCarousel(); }

// --- Checkout Logic ---
function processOrder(e) {
    e.preventDefault();
    const name = document.getElementById('cust-name').value;
    const phone = document.getElementById('cust-phone').value;
    const address = document.getElementById('cust-address').value;
    const pincode = document.getElementById('cust-pincode').value;
    const city = document.getElementById('cust-city').value;
    const giftMessage = document.getElementById('gift-message').value;
    const includeNote = document.getElementById('include-gift-note').checked;
    const { subtotal, couponDiscount, shipping, total } = updateSummary();

    let message = `*🛒 New Order from ${storeSettings.name}*\n`;
    message += `----------------------------\n`;
    message += `*👤 Customer Details:*\n`;
    message += `Name: ${name}\n`;
    message += `Phone: ${phone}\n`;
    message += `Address: ${address}, ${city} - ${pincode}\n\n`;

    message += `*📦 Order Items:*\n`;
    cart.forEach((item, index) => {
        const finalPrice = getDiscountedPrice(item);
        message += `${index + 1}. ${item.name} [${item.code || 'N/A'}]\n`;
        message += `   Price: ${CURRENCY}${finalPrice} (Qty: ${item.qty}) = ${CURRENCY}${finalPrice * item.qty}\n`;
    });

    message += `----------------------------\n`;
    message += `*Subtotal:* ${CURRENCY}${subtotal}\n`;
    if (appliedCoupon) message += `*Coupon (${appliedCoupon.code}):* -${CURRENCY}${couponDiscount}\n`;
    message += `*Shipping:* ${shipping === 0 ? 'Free' : CURRENCY + shipping}\n`;
    message += `*💰 Grand Total: ${CURRENCY}${total}*\n`;

    if (includeNote && giftMessage.trim()) {
        message += `----------------------------\n`;
        message += `*🎁 Gift Note:*\n${giftMessage}\n`;
    }

    message += `----------------------------\n`;
    message += `Please confirm this order.`;

    const encodedMessage = encodeURIComponent(message);
    const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
    window.open(waLink, '_blank');
}

// --- Utilities ---
function showToast(message) {
    const toast = document.getElementById('toast');
    const msgSpan = document.getElementById('toast-message');
    msgSpan.innerText = message;
    toast.classList.remove('translate-y-20');
    setTimeout(() => { toast.classList.add('translate-y-20'); }, 3000);
}

function saveCart() { localStorage.setItem('quickShopCart', JSON.stringify(cart)); }
function loadCart() {
    const saved = localStorage.getItem('quickShopCart');
    if (saved) { cart = JSON.parse(saved); renderCart(); }
}
function saveProducts() { localStorage.setItem('quickShopProducts', JSON.stringify(products)); }
function loadProducts() {
    const savedProds = localStorage.getItem('quickShopProducts');
    if (savedProds) { products = JSON.parse(savedProds); }
}
function saveCoupons() { localStorage.setItem('quickShopCoupons', JSON.stringify(coupons)); }
function loadCoupons() {
    const savedCoupons = localStorage.getItem('quickShopCoupons');
    if (savedCoupons) { coupons = JSON.parse(savedCoupons); }
}

// --- ADMIN PANEL LOGIC ---
function openAdminLogin() {
    if (isAdminLoggedIn) { openAdminPanel(); } else { document.getElementById('admin-login-modal').classList.remove('hidden'); }
}
function closeAdminLogin() {
    document.getElementById('admin-login-modal').classList.add('hidden');
    document.getElementById('login-error').classList.add('hidden');
}
function handleAdminLogin(e) {
    e.preventDefault();
    const u = document.getElementById('admin-user').value;
    const p = document.getElementById('admin-pass').value;
    if (u === 'uds' && p === 'uds4789') {
        isAdminLoggedIn = true;
        localStorage.setItem('quickShopAdmin', 'true');
        closeAdminLogin();
        openAdminPanel();
        showToast("Welcome back, Admin!");
    } else {
        document.getElementById('login-error').classList.remove('hidden');
    }
}
function checkAdminSession() { if (localStorage.getItem('quickShopAdmin') === 'true') { isAdminLoggedIn = true; } }
function adminLogout() {
    isAdminLoggedIn = false;
    localStorage.removeItem('quickShopAdmin');
    closeAdminPanel();
    showToast("Logged out successfully");
}
function openAdminPanel() {
    document.getElementById('admin-panel').classList.remove('hidden');
    renderAdminProductList();
    renderAdminCouponList();
    renderAdminCategoryList();
    populateCategoryDropdown();
    loadStoreSettings();
}
function closeAdminPanel() { document.getElementById('admin-panel').classList.add('hidden'); }

// Admin: Category Management
function renderAdminCategoryList() {
    const container = document.getElementById('admin-category-list');
    container.innerHTML = categories.map(cat => `
        <span class="bg-white px-3 py-1 rounded-full border shadow-sm flex items-center gap-2 text-sm">
            ${cat}
            <button onclick="deleteCategory('${cat}')" class="text-red-500 hover:text-red-700"><i class="fa-solid fa-times"></i></button>
        </span>
    `).join('');
}

function handleAddCategory(e) {
    e.preventDefault();
    const input = document.getElementById('new-cat-name');
    const name = input.value.trim();
    if (name && !categories.includes(name)) {
        categories.push(name);
        saveCategories();
        renderAdminCategoryList();
        populateCategoryDropdown();
        renderSearchCategoryOptions(); // Update Storefront Search
        input.value = '';
        showToast(`Category "${name}" added`);
    }
}

function deleteCategory(name) {
    if (confirm(`Delete category "${name}"?`)) {
        categories = categories.filter(c => c !== name);
        saveCategories();
        renderAdminCategoryList();
        populateCategoryDropdown();
        renderSearchCategoryOptions(); // Update Storefront Search
    }
}

function populateCategoryDropdown() {
    const select = document.getElementById('new-prod-category');
    select.innerHTML = '<option value="">Select Category</option>' +
        categories.map(c => `<option value="${c}">${c}</option>`).join('');
}

// Admin: Product Management
function renderAdminProductList() {
    const container = document.getElementById('admin-product-list');
    container.innerHTML = products.map(p => {
        const mainImg = getMainImage(p);
        return `
        <div class="flex justify-between items-center bg-white p-3 border rounded shadow-sm">
            <div class="flex items-center gap-3">
                <img src="${mainImg}" class="w-10 h-10 object-cover rounded bg-gray-100">
                <div>
                    <div class="font-bold text-sm">${p.name}</div>
                    <div class="text-xs text-gray-500">
                        <span class="font-mono bg-gray-100 px-1 rounded text-gray-700 mr-1">${p.code || 'N/A'}</span>
                        <span class="bg-blue-100 text-blue-600 px-1 rounded">${p.category || 'No Cat'}</span>
                    </div>
                </div>
            </div>
            <div class="flex gap-2">
                <button onclick="startEditProduct(${p.id})" class="text-blue-500 hover:text-blue-700 text-sm px-2 py-1 border border-blue-200 rounded hover:bg-blue-50">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button onclick="deleteProduct(${p.id})" class="text-red-500 hover:text-red-700 text-sm px-2 py-1 border border-red-200 rounded hover:bg-red-50">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        </div>
    `}).join('');
}

function startEditProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    editingProductId = id;
    document.getElementById('form-title').innerHTML = '<i class="fa-solid fa-pen-to-square mr-2"></i>Edit Product';
    document.getElementById('submit-prod-btn').innerText = 'Update Product';
    document.getElementById('cancel-edit-btn').classList.remove('hidden');

    document.getElementById('new-prod-name').value = product.name;
    document.getElementById('new-prod-code').value = product.code || '';
    document.getElementById('new-prod-category').value = product.category || '';
    document.getElementById('new-prod-price').value = product.price;
    document.getElementById('new-prod-discount').value = product.discount || 0;

    const images = Array.isArray(product.images) ? product.images : (product.image ? [product.image] : []);
    document.getElementById('new-prod-images').value = images.join('\n');

    document.getElementById('new-prod-desc').value = product.desc;
}

function cancelEdit() {
    editingProductId = null;
    document.getElementById('form-title').innerHTML = '<i class="fa-solid fa-box mr-2"></i>Add New Product';
    document.getElementById('submit-prod-btn').innerHTML = '<i class="fa-solid fa-plus mr-2"></i> Add Product';
    document.getElementById('cancel-edit-btn').classList.add('hidden');
    document.querySelector('#admin-panel form').reset();
}

function handleProductSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('new-prod-name').value;
    const code = document.getElementById('new-prod-code').value.trim().toUpperCase();
    const category = document.getElementById('new-prod-category').value;
    const price = parseFloat(document.getElementById('new-prod-price').value);
    let discount = parseFloat(document.getElementById('new-prod-discount').value);

    const imageText = document.getElementById('new-prod-images').value;
    const images = imageText.split('\n').map(u => u.trim()).filter(u => u.length > 0);
    const desc = document.getElementById('new-prod-desc').value;

    if (discount > 50) discount = 50;
    if (discount < 0) discount = 0;

    if (editingProductId) {
        const index = products.findIndex(p => p.id === editingProductId);
        if (index !== -1) {
            products[index] = { ...products[index], name, code, category, price, discount, images, desc };
            showToast("Product updated successfully");
        }
        cancelEdit();
    } else {
        const maxId = products.reduce((max, p) => p.id > max ? p.id : max, 0);
        const newId = maxId + 1;
        products.push({ id: newId, code, category, name, price, discount, images, desc });
        showToast("Product added successfully");
        e.target.reset();
    }

    saveProducts();
    renderProducts();
    renderAdminProductList();
}

function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        products = products.filter(p => p.id !== id);
        if (editingProductId === id) cancelEdit();
        saveProducts();
        renderProducts();
        renderAdminProductList();
        showToast("Product deleted");
    }
}

// Admin: Coupon Logic (Existing)
function renderAdminCouponList() {
    const container = document.getElementById('admin-coupon-list');
    if (coupons.length === 0) { container.innerHTML = '<p class="text-gray-400 text-sm italic">No active coupons.</p>'; return; }
    container.innerHTML = coupons.map(c => `
        <div class="flex justify-between items-center bg-white p-3 border rounded shadow-sm border-l-4 border-l-purple-500">
            <div><div class="font-bold text-sm text-purple-900">${c.code}</div><div class="text-xs text-gray-500">${c.value}% Off</div></div>
            <button onclick="deleteCoupon('${c.code}')" class="text-red-500 hover:text-red-700"><i class="fa-solid fa-trash"></i></button>
        </div>
    `).join('');
}
function handleNewCoupon(e) {
    e.preventDefault();
    const code = document.getElementById('new-coupon-code').value.trim().toUpperCase();
    const val = parseInt(document.getElementById('new-coupon-val').value);
    if (!code || isNaN(val) || val <= 0 || val > 100) { alert("Invalid coupon details."); return; }
    if (coupons.some(c => c.code === code)) { alert("Coupon exists!"); return; }
    coupons.push({ code, value: val });
    saveCoupons(); e.target.reset(); renderAdminCouponList(); showToast(`Coupon ${code} created`);
}
function deleteCoupon(code) {
    if (confirm(`Delete coupon ${code}?`)) { coupons = coupons.filter(c => c.code !== code); saveCoupons(); renderAdminCouponList(); showToast("Coupon deleted"); }
}

// --- Gemini AI Features ---
function toggleChatWidget() {
    const win = document.getElementById('ai-chat-window');
    win.classList.toggle('chat-hidden');
    if (!win.classList.contains('chat-hidden')) { document.getElementById('ai-input').focus(); }
}
async function sendAiMessage() {
    const input = document.getElementById('ai-input');
    const container = document.getElementById('ai-messages');
    const text = input.value.trim();
    if (!text) return;
    container.innerHTML += `<div class="message user">${text}</div>`;
    input.value = '';
    container.scrollTop = container.scrollHeight;
    const loadingId = 'loading-' + Date.now();
    container.innerHTML += `<div id="${loadingId}" class="message ai typing-indicator">Thinking</div>`;
    container.scrollTop = container.scrollHeight;
    const inventoryContext = products.map(p => `${p.name} (${p.category || 'General'}) - ${CURRENCY}${getDiscountedPrice(p)}`).join("; ");
    const systemPrompt = `You are a sales assistant for ${storeSettings.name}. We sell: ${inventoryContext}. Answer succinctly.`;
    try {
        const responseText = await callGeminiAPI(systemPrompt, text);
        document.getElementById(loadingId).remove();
        container.innerHTML += `<div class="message ai">${responseText}</div>`;
    } catch (error) {
        document.getElementById(loadingId).remove();
        container.innerHTML += `<div class="message ai text-red-500">Oops, I had trouble thinking.</div>`;
    }
    container.scrollTop = container.scrollHeight;
}
async function generateGiftNote() {
    const recipient = document.getElementById('gift-recipient').value;
    const occasion = document.getElementById('gift-occasion').value;
    const area = document.getElementById('gift-message');
    const btn = document.querySelector('button[onclick="generateGiftNote()"]');
    if (!recipient || !occasion) { alert("Please fill in details!"); return; }
    const originalBtnText = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Writing...';
    btn.disabled = true;
    try {
        const note = await callGeminiAPI("You are a creative writer.", `Write a short gift msg for ${recipient} for ${occasion}. No quotes.`);
        area.value = note;
    } catch (e) { area.value = `Happy ${occasion}, ${recipient}!`; }
    btn.innerHTML = originalBtnText;
    btn.disabled = false;
}
async function callGeminiAPI(systemInstruction, userQuery) {
    if (!apiKey) { console.warn("API Key is missing."); return "I'm offline (API Key missing)."; }
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
    const payload = { contents: [{ parts: [{ text: userQuery }] }], systemInstruction: { parts: [{ text: systemInstruction }] } };
    const delays = [1000, 2000, 4000];
    for (let i = 0; i <= delays.length; i++) {
        try {
            const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response.";
        } catch (error) { if (i === delays.length) throw error; await new Promise(r => setTimeout(r, delays[i])); }
    }
}