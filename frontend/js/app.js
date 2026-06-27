// ============================================================
// SHALOM SHOP - APP PRINCIPAL (Frontend)
// ============================================================

const API_URL = window.location.origin;
let cart = JSON.parse(localStorage.getItem('shalom_cart')) || [];
let products = [];
let categories = [];
let currentCategory = 'all';
let searchQuery = '';

// ---------- Referencias DOM ----------
const elements = {
  themeToggle: document.getElementById('themeToggle'),
  menuToggle: document.getElementById('menuToggle'),
  sideMenu: document.getElementById('sideMenu'),
  closeMenu: document.getElementById('closeMenu'),
  overlay: document.getElementById('overlay'),
  categoryList: document.getElementById('categoryList'),
  searchInput: document.getElementById('searchInput'),
  searchBtn: document.getElementById('searchBtn'),
  productsGrid: document.getElementById('productsGrid'),
  categoryTitle: document.getElementById('categoryTitle'),
  resultsCount: document.getElementById('resultsCount'),
  cartBtn: document.getElementById('cartBtn'),
  cartCount: document.getElementById('cartCount'),
  cartModal: document.getElementById('cartModal'),
  closeCartModal: document.getElementById('closeCartModal'),
  cartItems: document.getElementById('cartItems'),
  cartFooter: document.getElementById('cartFooter'),
  cartEmpty: document.getElementById('cartEmpty'),
  cartTotal: document.getElementById('cartTotal'),
  btnBuy: document.getElementById('btnBuy'),
  productModal: document.getElementById('productModal'),
  closeProductModal: document.getElementById('closeProductModal'),
  productDetailContent: document.getElementById('productDetailContent'),
  checkoutModal: document.getElementById('checkoutModal'),
  closeCheckoutModal: document.getElementById('closeCheckoutModal'),
  checkoutItems: document.getElementById('checkoutItems'),
  checkoutTotal: document.getElementById('checkoutTotal'),
  btnConfirmWhatsApp: document.getElementById('btnConfirmWhatsApp')
};

// ============================================================
// INICIALIZACIÓN
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initEventListeners();
  loadCategories();
  loadProducts();
  updateCartUI();
});

// ============================================================
// TEMA OSCURO/CLARO
// ============================================================
function initTheme() {
  const savedTheme = localStorage.getItem('shalom_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('shalom_theme', newTheme);
  updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
  const icon = elements.themeToggle.querySelector('i');
  icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
}

// ============================================================
// EVENT LISTENERS
// ============================================================
function initEventListeners() {
  // Tema
  elements.themeToggle.addEventListener('click', toggleTheme);

  // Menú
  elements.menuToggle.addEventListener('click', openMenu);
  elements.closeMenu.addEventListener('click', closeMenu);
  elements.overlay.addEventListener('click', closeMenu);

  // Búsqueda
  elements.searchInput.addEventListener('input', debounce(handleSearch, 300));
  elements.searchBtn.addEventListener('click', handleSearch);

  // Carrito
  elements.cartBtn.addEventListener('click', openCart);
  elements.closeCartModal.addEventListener('click', closeCart);
  elements.btnBuy.addEventListener('click', openCheckout);

  // Producto
  elements.closeProductModal.addEventListener('click', closeProductDetail);

  // Checkout
  elements.closeCheckoutModal.addEventListener('click', closeCheckout);
  elements.btnConfirmWhatsApp.addEventListener('click', sendWhatsAppOrder);

  // Cerrar modales al hacer clic fuera
  [elements.cartModal, elements.productModal, elements.checkoutModal].forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });
  });
}

// ============================================================
// MENÚ LATERAL
// ============================================================
function openMenu() {
  elements.sideMenu.classList.add('active');
  elements.overlay.classList.add('active');
  elements.menuToggle.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  elements.sideMenu.classList.remove('active');
  elements.overlay.classList.remove('active');
  elements.menuToggle.classList.remove('active');
  document.body.style.overflow = '';
}

// ============================================================
// CARGAR CATEGORÍAS
// ============================================================
async function loadCategories() {
  try {
    const response = await fetch(`${API_URL}/api/categories`);
    categories = await response.json();
    renderCategories();
  } catch (error) {
    console.error('Error cargando categorías:', error);
  }
}

function renderCategories() {
  elements.categoryList.innerHTML = `
    <li><a href="#" data-category="all" class="active">Todos los productos</a></li>
  `;

  categories.forEach(cat => {
    const li = document.createElement('li');
    li.innerHTML = `<a href="#" data-category="${cat._id}">${cat.name}</a>`;
    elements.categoryList.appendChild(li);
  });

  // Event listeners para categorías
  elements.categoryList.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const categoryId = link.getAttribute('data-category');
      filterByCategory(categoryId, link.textContent);
      
      // Actualizar clase activa
      elements.categoryList.querySelectorAll('a').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      closeMenu();
    });
  });
}

// ============================================================
// CARGAR PRODUCTOS
// ============================================================
async function loadProducts() {
  try {
    elements.productsGrid.innerHTML = `
      <div class="loading">
        <i class="fas fa-spinner"></i>
        <p>Cargando productos...</p>
      </div>
    `;

    const response = await fetch(`${API_URL}/api/products`);
    products = await response.json();
    renderProducts();
  } catch (error) {
    elements.productsGrid.innerHTML = `
      <div class="no-results">
        <i class="fas fa-exclamation-circle"></i>
        <p>Error al cargar productos</p>
      </div>
    `;
    console.error('Error cargando productos:', error);
  }
}

// ============================================================
// RENDERIZAR PRODUCTOS
// ============================================================
function renderProducts() {
  let filtered = products;

  // Filtrar por categoría
  if (currentCategory !== 'all') {
    filtered = filtered.filter(p => p.category && p.category._id === currentCategory);
  }

  // Filtrar por búsqueda
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(q) || 
      (p.category && p.category.name.toLowerCase().includes(q))
    );
  }

  // Actualizar título y conteo
  const catName = currentCategory === 'all' 
    ? 'Todos los productos' 
    : categories.find(c => c._id === currentCategory)?.name || 'Productos';
  
  elements.categoryTitle.textContent = searchQuery 
    ? `Resultados para "${searchQuery}"` 
    : catName;
  elements.resultsCount.textContent = `${filtered.length} producto(s) encontrado(s)`;

  if (filtered.length === 0) {
    elements.productsGrid.innerHTML = `
      <div class="no-results">
        <i class="fas fa-search"></i>
        <p>No se encontraron productos</p>
      </div>
    `;
    return;
  }

  elements.productsGrid.innerHTML = filtered.map(product => createProductCard(product)).join('');

  // Event listeners para tarjetas
  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (!e.target.closest('.btn-add-cart')) {
        const productId = card.getAttribute('data-id');
        showProductDetail(productId);
      }
    });
  });

  // Event listeners para botones de añadir al carrito
  document.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const productId = btn.getAttribute('data-id');
      addToCart(productId);
    });
  });
}

// ============================================================
// TARJETA DE PRODUCTO
// ============================================================
function createProductCard(product) {
  const isOutOfStock = product.stock <= 0;
  const originalPrice = (product.price / 0.8).toFixed(2);
  const categoryName = product.category ? product.category.name : 'General';

  return `
    <div class="product-card" data-id="${product._id}">
      <div class="product-image">
        <img src="${API_URL}${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-badge">${categoryName}</span>
        ${isOutOfStock ? `
          <div class="sold-out-overlay">
            <span class="sold-out-text">AGOTADO</span>
          </div>
        ` : ''}
      </div>
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <div class="product-prices">
          <span class="price-current">S/ ${product.price.toFixed(2)}</span>
          <span class="price-original">S/ ${originalPrice}</span>
          <span class="discount-badge">-20%</span>
        </div>
        <p class="product-stock ${product.stock <= 5 && product.stock > 0 ? 'low' : ''}">
          ${isOutOfStock ? 'Sin stock' : product.stock <= 5 ? `¡Solo ${product.stock} unidades!` : `${product.stock} disponibles`}
        </p>
        <button class="btn-add-cart" data-id="${product._id}" ${isOutOfStock ? 'disabled' : ''}>
          ${isOutOfStock ? 'Agotado' : '<i class="fas fa-cart-plus"></i> Añadir'}
        </button>
      </div>
    </div>
  `;
}

// ============================================================
// FILTRAR POR CATEGORÍA
// ============================================================
function filterByCategory(categoryId, categoryName) {
  currentCategory = categoryId;
  searchQuery = '';
  elements.searchInput.value = '';
  renderProducts();
}

// ============================================================
// BÚSQUEDA
// ============================================================
function handleSearch() {
  searchQuery = elements.searchInput.value.trim();
  renderProducts();
}

// Debounce para búsqueda
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// ============================================================
// DETALLE DE PRODUCTO (MODAL)
// ============================================================
function showProductDetail(productId) {
  const product = products.find(p => p._id === productId);
  if (!product) return;

  const isOutOfStock = product.stock <= 0;
  const originalPrice = (product.price / 0.8).toFixed(2);
  const categoryName = product.category ? product.category.name : 'General';

  elements.productDetailContent.innerHTML = `
    <img class="detail-image" src="${API_URL}${product.image}" alt="${product.name}">
    <div class="detail-info">
      <span class="detail-category">${categoryName}</span>
      <h2 class="detail-name">${product.name}</h2>
      <div class="detail-prices">
        <span class="detail-price-current">S/ ${product.price.toFixed(2)}</span>
        <span class="detail-price-original">S/ ${originalPrice}</span>
        <span class="discount-badge">-20%</span>
      </div>
      <p class="detail-stock ${isOutOfStock ? 'out-stock' : 'in-stock'}">
        <i class="fas ${isOutOfStock ? 'fa-times-circle' : 'fa-check-circle'}"></i>
        ${isOutOfStock ? 'Agotado' : `${product.stock} unidades disponibles`}
      </p>
      <p class="detail-description">${product.description}</p>
      <button class="btn-add-cart" data-id="${product._id}" ${isOutOfStock ? 'disabled' : ''} 
              style="padding: 14px; font-size: 1rem; margin-top: 15px;">
        ${isOutOfStock ? 'Producto Agotado' : '<i class="fas fa-cart-plus"></i> Añadir al Carrito'}
      </button>
    </div>
  `;

  // Re-attach event listener para el botón del modal
  const btn = elements.productDetailContent.querySelector('.btn-add-cart');
  if (btn && !isOutOfStock) {
    btn.addEventListener('click', () => addToCart(product._id));
  }

  elements.productModal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeProductDetail() {
  elements.productModal.classList.remove('active');
  document.body.style.overflow = '';
}

// ============================================================
// CARRITO
// ============================================================
function addToCart(productId) {
  const product = products.find(p => p._id === productId);
  if (!product || product.stock <= 0) return;

  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    if (existingItem.quantity < product.stock) {
      existingItem.quantity++;
    } else {
      showNotification('No hay más stock disponible', 'warning');
      return;
    }
  } else {
    cart.push({
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1
    });
  }

  saveCart();
  updateCartUI();
  showNotification('Producto añadido al carrito', 'success');
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
}

function updateQuantity(productId, delta) {
  const item = cart.find(item => item.id === productId);
  const product = products.find(p => p._id === productId);
  
  if (!item || !product) return;

  const newQty = item.quantity + delta;
  
  if (newQty <= 0) {
    removeFromCart(productId);
    return;
  }
  
  if (newQty > product.stock) {
    showNotification('No hay más stock disponible', 'warning');
    return;
  }

  item.quantity = newQty;
  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem('shalom_cart', JSON.stringify(cart));
}

function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  elements.cartCount.textContent = totalItems;

  if (cart.length === 0) {
    elements.cartItems.style.display = 'none';
    elements.cartFooter.style.display = 'none';
    elements.cartEmpty.style.display = 'block';
    return;
  }

  elements.cartItems.style.display = 'block';
  elements.cartFooter.style.display = 'block';
  elements.cartEmpty.style.display = 'none';

  elements.cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img class="cart-item-image" src="${API_URL}${item.image}" alt="${item.name}">
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-price">S/ ${(item.price * item.quantity).toFixed(2)}</p>
        <div class="cart-item-actions">
          <button class="qty-btn" onclick="updateQuantity('${item.id}', -1)"><i class="fas fa-minus"></i></button>
          <span class="cart-item-qty">${item.quantity}</span>
          <button class="qty-btn" onclick="updateQuantity('${item.id}', 1)"><i class="fas fa-plus"></i></button>
          <button class="remove-item" onclick="removeFromCart('${item.id}')"><i class="fas fa-trash"></i></button>
        </div>
      </div>
    </div>
  `).join('');

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  elements.cartTotal.textContent = `S/ ${total.toFixed(2)}`;
}

function openCart() {
  elements.cartModal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  elements.cartModal.classList.remove('active');
  document.body.style.overflow = '';
}

// ============================================================
// CHECKOUT / WHATSAPP
// ============================================================
function openCheckout() {
  if (cart.length === 0) return;
  
  closeCart();

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  elements.checkoutItems.innerHTML = cart.map(item => `
    <div class="checkout-item">
      <span>${item.name} x${item.quantity}</span>
      <span>S/ ${(item.price * item.quantity).toFixed(2)}</span>
    </div>
  `).join('');

  elements.checkoutTotal.textContent = `S/ ${total.toFixed(2)}`;

  elements.checkoutModal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCheckout() {
  elements.checkoutModal.classList.remove('active');
  document.body.style.overflow = '';
}

function sendWhatsAppOrder() {
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  let message = '🛒 *NUEVO PEDIDO - SHALOM SHOP*\n\n';
  message += '📋 *Productos:*\n';
  
  cart.forEach((item, index) => {
    message += `${index + 1}. ${item.name} x${item.quantity} - S/ ${(item.price * item.quantity).toFixed(2)}\n`;
  });
  
  message += `\n💰 *Total a pagar: S/ ${total.toFixed(2)}*\n\n`;
  message += '✅ *Ya realicé mi pago por Yape*\n';
  message += '[Adjunta tu captura de pago aquí]\n\n';
  message += 'Por favor confirmar mi pedido. ¡Gracias!';

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/51978624661?text=${encodedMessage}`;
  
  window.open(whatsappUrl, '_blank');
  
  // Limpiar carrito después de enviar
  cart = [];
  saveCart();
  updateCartUI();
  closeCheckout();
  showNotification('Redirigiendo a WhatsApp...', 'success');
}

// ============================================================
// NOTIFICACIONES
// ============================================================
function showNotification(message, type = 'info') {
  // Eliminar notificación anterior si existe
  const existing = document.querySelector('.notification');
  if (existing) existing.remove();

  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle'}"></i>
    <span>${message}</span>
  `;

  notification.style.cssText = `
    position: fixed;
    bottom: 90px;
    left: 50%;
    transform: translateX(-50%);
    background: ${type === 'success' ? '#25d366' : type === 'warning' ? '#f39c12' : '#333'};
    color: #fff;
    padding: 12px 24px;
    border-radius: 25px;
    font-size: 0.9rem;
    z-index: 3000;
    display: flex;
    align-items: center;
    gap: 8px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.3);
    animation: slideUp 0.3s ease;
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideDown 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 2500);
}

// Animaciones CSS para notificaciones
const style = document.createElement('style');
style.textContent = `
  @keyframes slideUp {
    from { transform: translateX(-50%) translateY(20px); opacity: 0; }
    to { transform: translateX(-50%) translateY(0); opacity: 1; }
  }
  @keyframes slideDown {
    from { transform: translateX(-50%) translateY(0); opacity: 1; }
    to { transform: translateX(-50%) translateY(20px); opacity: 0; }
  }
`;
document.head.appendChild(style);
