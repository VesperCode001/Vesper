// ============================================================
// SHALOM SHOP - PANEL DE ADMINISTRACIÓN
// ============================================================

const API_URL = window.location.origin;
let currentPage = 'dashboard';
let products = [];
let categories = [];
let news = [];
let editingId = null;

// Verificar autenticación
const token = localStorage.getItem('shalom_admin_token');
if (!token) {
  window.location.href = '/login';
}

// Headers para fetch
const headers = {
  'Authorization': `Bearer ${token}`
};

// Referencias
const contentArea = document.getElementById('contentArea');
const pageTitle = document.getElementById('pageTitle');
const modal = document.getElementById('modal');
const modalContent = document.getElementById('modalContent');

// ============================================================
// INICIALIZACIÓN
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
  // Verificar token válido
  try {
    const res = await fetch(`${API_URL}/api/auth/profile`, { headers });
    if (!res.ok) throw new Error('Token inválido');
    const user = await res.json();
    document.getElementById('adminEmail').textContent = user.email;
  } catch {
    localStorage.removeItem('shalom_admin_token');
    window.location.href = '/login';
    return;
  }

  // Navegación
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      currentPage = item.getAttribute('data-page');
      loadPage(currentPage);
    });
  });

  // Logout
  document.getElementById('btnLogout').addEventListener('click', () => {
    localStorage.removeItem('shalom_admin_token');
    window.location.href = '/login';
  });

  // Cerrar modal
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Cargar página inicial
  await loadData();
  loadPage('dashboard');
});

// ============================================================
// CARGAR DATOS
// ============================================================
async function loadData() {
  try {
    const [pRes, cRes, nRes] = await Promise.all([
      fetch(`${API_URL}/api/products`).then(r => r.json()),
      fetch(`${API_URL}/api/categories`).then(r => r.json()),
      fetch(`${API_URL}/api/news`).then(r => r.json())
    ]);
    products = pRes;
    categories = cRes;
    news = nRes;
  } catch (error) {
    showAlert('Error cargando datos', 'error');
  }
}

// ============================================================
// NAVEGACIÓN DE PÁGINAS
// ============================================================
function loadPage(page) {
  currentPage = page;
  pageTitle.textContent = getPageTitle(page);
  
  switch(page) {
    case 'dashboard': renderDashboard(); break;
    case 'products': renderProducts(); break;
    case 'categories': renderCategories(); break;
    case 'news': renderNews(); break;
    case 'stock': renderStock(); break;
  }
}

function getPageTitle(page) {
  const titles = {
    dashboard: 'Dashboard',
    products: 'Gestión de Productos',
    categories: 'Categorías',
    news: 'Noticias y Publicaciones',
    stock: 'Control de Stock'
  };
  return titles[page] || 'Panel';
}

// ============================================================
// DASHBOARD
// ============================================================
function renderDashboard() {
  const lowStock = products.filter(p => p.stock <= 5 && p.stock > 0).length;
  const outOfStock = products.filter(p => p.stock === 0).length;

  contentArea.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon products"><i class="fas fa-box"></i></div>
        <div class="stat-info">
          <h4>${products.length}</h4>
          <p>Productos</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon categories"><i class="fas fa-tags"></i></div>
        <div class="stat-info">
          <h4>${categories.length}</h4>
          <p>Categorías</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon news"><i class="fas fa-newspaper"></i></div>
        <div class="stat-info">
          <h4>${news.length}</h4>
          <p>Noticias</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon stock"><i class="fas fa-exclamation-triangle"></i></div>
        <div class="stat-info">
          <h4>${outOfStock}</h4>
          <p>Sin Stock</p>
        </div>
      </div>
    </div>

    <div class="table-container">
      <div class="page-header" style="padding: 20px;">
        <h3>Productos con Stock Bajo</h3>
      </div>
      ${lowStock + outOfStock === 0 ? `
        <div class="empty-state">
          <i class="fas fa-check-circle"></i>
          <p>Todos los productos tienen stock suficiente</p>
        </div>
      ` : `
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Stock</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            ${products.filter(p => p.stock <= 5).map(p => `
              <tr>
                <td>${p.name}</td>
                <td>${p.category?.name || '-'}</td>
                <td>${p.stock}</td>
                <td><span class="status-badge ${p.stock === 0 ? 'status-inactive' : 'status-active'}">${p.stock === 0 ? 'Agotado' : 'Bajo'}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `}
    </div>
  `;
}

// ============================================================
// PRODUCTOS
// ============================================================
function renderProducts() {
  contentArea.innerHTML = `
    <div class="page-header">
      <h3>Lista de Productos</h3>
      <button class="btn btn-primary" onclick="openProductModal()">
        <i class="fas fa-plus"></i> Nuevo Producto
      </button>
    </div>
    <div id="alertContainer"></div>
    <div class="table-container">
      ${products.length === 0 ? `
        <div class="empty-state">
          <i class="fas fa-box-open"></i>
          <p>No hay productos registrados</p>
        </div>
      ` : `
        <table>
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            ${products.map(p => `
              <tr>
                <td><img src="${API_URL}${p.image}" alt="${p.name}"></td>
                <td>${p.name}</td>
                <td>${p.category?.name || '-'}</td>
                <td>S/ ${p.price.toFixed(2)}</td>
                <td>${p.stock}</td>
                <td><span class="status-badge ${p.status === 'active' ? 'status-active' : 'status-inactive'}">${p.status === 'active' ? 'Activo' : 'Inactivo'}</span></td>
                <td>
                  <div class="actions">
                    <button class="btn-edit" onclick="editProduct('${p._id}')" title="Editar"><i class="fas fa-edit"></i></button>
                    <button class="btn-delete" onclick="deleteProduct('${p._id}')" title="Eliminar"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `}
    </div>
  `;
}

function openProductModal(productId = null) {
  editingId = productId;
  const product = productId ? products.find(p => p._id === productId) : null;

  modalContent.innerHTML = `
    <div class="modal-header">
      <h3>${product ? 'Editar' : 'Nuevo'} Producto</h3>
      <button class="close-modal" onclick="closeModal()"><i class="fas fa-times"></i></button>
    </div>
    <form id="productForm" onsubmit="saveProduct(event)">
      <div class="modal-body">
        <div class="form-group">
          <label>Nombre del producto</label>
          <input type="text" name="name" value="${product ? product.name : ''}" required>
        </div>
        <div class="form-group">
          <label>Descripción</label>
          <textarea name="description" required>${product ? product.description : ''}</textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Precio (S/)</label>
            <input type="number" name="price" step="0.01" min="0" value="${product ? product.price : ''}" required>
          </div>
          <div class="form-group">
            <label>Stock</label>
            <input type="number" name="stock" min="0" value="${product ? product.stock : '0'}" required>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Categoría</label>
            <select name="category" required>
              <option value="">Seleccionar...</option>
              ${categories.map(c => `
                <option value="${c._id}" ${product && product.category?._id === c._id ? 'selected' : ''}>${c.name}</option>
              `).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Estado</label>
            <select name="status">
              <option value="active" ${product && product.status === 'active' ? 'selected' : ''}>Activo</option>
              <option value="inactive" ${product && product.status === 'inactive' ? 'selected' : ''}>Inactivo</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Imagen ${product ? '(dejar vacío para mantener actual)' : ''}</label>
          <input type="file" name="image" accept="image/*" ${product ? '' : 'required'} onchange="previewImage(this)">
          <img id="imagePreview" class="image-preview" style="display: none;">
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">${product ? 'Actualizar' : 'Guardar'}</button>
      </div>
    </form>
  `;

  modal.classList.add('active');
}

async function saveProduct(e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);

  if (!editingId && !form.image.files[0]) {
    showAlert('Por favor selecciona una imagen', 'error');
    return;
  }

  try {
    const url = editingId 
      ? `${API_URL}/api/products/${editingId}` 
      : `${API_URL}/api/products`;
    
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });

    if (res.ok) {
      closeModal();
      await loadData();
      loadPage('products');
      showAlert(`Producto ${editingId ? 'actualizado' : 'creado'} correctamente`, 'success');
    } else {
      const data = await res.json();
      showAlert(data.message || 'Error al guardar', 'error');
    }
  } catch (error) {
    showAlert('Error de conexión', 'error');
  }
}

function editProduct(id) {
  openProductModal(id);
}

async function deleteProduct(id) {
  if (!confirm('¿Estás seguro de eliminar este producto?')) return;

  try {
    const res = await fetch(`${API_URL}/api/products/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (res.ok) {
      await loadData();
      loadPage('products');
      showAlert('Producto eliminado correctamente', 'success');
    } else {
      showAlert('Error al eliminar', 'error');
    }
  } catch (error) {
    showAlert('Error de conexión', 'error');
  }
}

// ============================================================
// CATEGORÍAS
// ============================================================
function renderCategories() {
  contentArea.innerHTML = `
    <div class="page-header">
      <h3>Lista de Categorías</h3>
      <button class="btn btn-primary" onclick="openCategoryModal()">
        <i class="fas fa-plus"></i> Nueva Categoría
      </button>
    </div>
    <div id="alertContainer"></div>
    <div class="table-container">
      ${categories.length === 0 ? `
        <div class="empty-state">
          <i class="fas fa-tags"></i>
          <p>No hay categorías registradas</p>
        </div>
      ` : `
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            ${categories.map(c => `
              <tr>
                <td>${c.name}</td>
                <td>${c.description || '-'}</td>
                <td>
                  <div class="actions">
                    <button class="btn-edit" onclick="editCategory('${c._id}')" title="Editar"><i class="fas fa-edit"></i></button>
                    <button class="btn-delete" onclick="deleteCategory('${c._id}')" title="Eliminar"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `}
    </div>
  `;
}

function openCategoryModal(categoryId = null) {
  editingId = categoryId;
  const category = categoryId ? categories.find(c => c._id === categoryId) : null;

  modalContent.innerHTML = `
    <div class="modal-header">
      <h3>${category ? 'Editar' : 'Nueva'} Categoría</h3>
      <button class="close-modal" onclick="closeModal()"><i class="fas fa-times"></i></button>
    </div>
    <form id="categoryForm" onsubmit="saveCategory(event)">
      <div class="modal-body">
        <div class="form-group">
          <label>Nombre</label>
          <input type="text" name="name" value="${category ? category.name : ''}" required>
        </div>
        <div class="form-group">
          <label>Descripción</label>
          <textarea name="description">${category ? category.description : ''}</textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">Guardar</button>
      </div>
    </form>
  `;

  modal.classList.add('active');
}

async function saveCategory(e) {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);

  try {
    const url = editingId 
      ? `${API_URL}/api/categories/${editingId}` 
      : `${API_URL}/api/categories`;
    
    const res = await fetch(url, {
      method: editingId ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });

    if (res.ok) {
      closeModal();
      await loadData();
      loadPage('categories');
      showAlert(`Categoría ${editingId ? 'actualizada' : 'creada'} correctamente`, 'success');
    } else {
      const err = await res.json();
      showAlert(err.message || 'Error al guardar', 'error');
    }
  } catch (error) {
    showAlert('Error de conexión', 'error');
  }
}

function editCategory(id) {
  openCategoryModal(id);
}

async function deleteCategory(id) {
  if (!confirm('¿Eliminar esta categoría? Los productos asociados quedarán sin categoría.')) return;

  try {
    const res = await fetch(`${API_URL}/api/categories/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (res.ok) {
      await loadData();
      loadPage('categories');
      showAlert('Categoría eliminada', 'success');
    } else {
      showAlert('Error al eliminar', 'error');
    }
  } catch (error) {
    showAlert('Error de conexión', 'error');
  }
}

// ============================================================
// NOTICIAS / PUBLICACIONES
// ============================================================
function renderNews() {
  contentArea.innerHTML = `
    <div class="page-header">
      <h3>Noticias y Publicaciones</h3>
      <button class="btn btn-primary" onclick="openNewsModal()">
        <i class="fas fa-plus"></i> Nueva Entrada
      </button>
    </div>
    <div id="alertContainer"></div>
    <div class="table-container">
      ${news.length === 0 ? `
        <div class="empty-state">
          <i class="fas fa-newspaper"></i>
          <p>No hay noticias registradas</p>
        </div>
      ` : `
        <table>
          <thead>
            <tr>
              <th>Título</th>
              <th>Tipo</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            ${news.map(n => `
              <tr>
                <td>${n.title}</td>
                <td>${n.type === 'news' ? 'Noticia' : 'Publicación'}</td>
                <td><span class="status-badge ${n.status === 'published' ? 'status-active' : 'status-inactive'}">${n.status === 'published' ? 'Publicado' : 'Borrador'}</span></td>
                <td>${new Date(n.createdAt).toLocaleDateString()}</td>
                <td>
                  <div class="actions">
                    <button class="btn-edit" onclick="editNews('${n._id}')" title="Editar"><i class="fas fa-edit"></i></button>
                    <button class="btn-delete" onclick="deleteNews('${n._id}')" title="Eliminar"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `}
    </div>
  `;
}

function openNewsModal(newsId = null) {
  editingId = newsId;
  const item = newsId ? news.find(n => n._id === newsId) : null;

  modalContent.innerHTML = `
    <div class="modal-header">
      <h3>${item ? 'Editar' : 'Nueva'} Entrada</h3>
      <button class="close-modal" onclick="closeModal()"><i class="fas fa-times"></i></button>
    </div>
    <form id="newsForm" onsubmit="saveNews(event)">
      <div class="modal-body">
        <div class="form-group">
          <label>Título</label>
          <input type="text" name="title" value="${item ? item.title : ''}" required>
        </div>
        <div class="form-group">
          <label>Contenido</label>
          <textarea name="content" rows="5" required>${item ? item.content : ''}</textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Tipo</label>
            <select name="type">
              <option value="news" ${item && item.type === 'news' ? 'selected' : ''}>Noticia</option>
              <option value="post" ${item && item.type === 'post' ? 'selected' : ''}>Publicación</option>
            </select>
          </div>
          <div class="form-group">
            <label>Estado</label>
            <select name="status">
              <option value="published" ${item && item.status === 'published' ? 'selected' : ''}>Publicado</option>
              <option value="draft" ${item && item.status === 'draft' ? 'selected' : ''}>Borrador</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Imagen ${item ? '(opcional)' : ''}</label>
          <input type="file" name="image" accept="image/*" onchange="previewImage(this)">
          <img id="imagePreview" class="image-preview" style="display: none;">
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">Guardar</button>
      </div>
    </form>
  `;

  modal.classList.add('active');
}

async function saveNews(e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);

  try {
    const url = editingId 
      ? `${API_URL}/api/news/${editingId}` 
      : `${API_URL}/api/news`;
    
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });

    if (res.ok) {
      closeModal();
      await loadData();
      loadPage('news');
      showAlert(`Entrada ${editingId ? 'actualizada' : 'creada'} correctamente`, 'success');
    } else {
      const data = await res.json();
      showAlert(data.message || 'Error al guardar', 'error');
    }
  } catch (error) {
    showAlert('Error de conexión', 'error');
  }
}

function editNews(id) {
  openNewsModal(id);
}

async function deleteNews(id) {
  if (!confirm('¿Eliminar esta entrada?')) return;

  try {
    const res = await fetch(`${API_URL}/api/news/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (res.ok) {
      await loadData();
      loadPage('news');
      showAlert('Entrada eliminada', 'success');
    } else {
      showAlert('Error al eliminar', 'error');
    }
  } catch (error) {
    showAlert('Error de conexión', 'error');
  }
}

// ============================================================
// CONTROL DE STOCK
// ============================================================
function renderStock() {
  contentArea.innerHTML = `
    <div class="page-header">
      <h3>Control de Stock</h3>
      <button class="btn btn-primary" onclick="loadData(); renderStock();">
        <i class="fas fa-sync"></i> Actualizar
      </button>
    </div>
    <div id="alertContainer"></div>
    <div class="table-container">
      ${products.length === 0 ? `
        <div class="empty-state">
          <i class="fas fa-warehouse"></i>
          <p>No hay productos</p>
        </div>
      ` : `
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Stock Actual</th>
              <th>Nuevo Stock</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            ${products.map(p => `
              <tr>
                <td>${p.name}</td>
                <td>${p.category?.name || '-'}</td>
                <td>
                  <span class="status-badge ${p.stock === 0 ? 'status-inactive' : p.stock <= 5 ? 'status-active' : ''}" 
                        style="${p.stock > 5 ? 'background: rgba(201,169,110,0.15); color: var(--primary);' : ''}">
                    ${p.stock}
                  </span>
                </td>
                <td>
                  <div class="stock-control">
                    <input type="number" id="stock-${p._id}" min="0" value="${p.stock}">
                  </div>
                </td>
                <td>
                  <button class="btn btn-primary btn-sm" onclick="updateStock('${p._id}')">
                    <i class="fas fa-save"></i> Actualizar
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `}
    </div>
  `;
}

async function updateStock(productId) {
  const input = document.getElementById(`stock-${productId}`);
  const stock = parseInt(input.value);

  if (isNaN(stock) || stock < 0) {
    showAlert('Stock inválido', 'error');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/api/products/${productId}/stock`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ stock })
    });

    if (res.ok) {
      await loadData();
      renderStock();
      showAlert('Stock actualizado correctamente', 'success');
    } else {
      showAlert('Error al actualizar stock', 'error');
    }
  } catch (error) {
    showAlert('Error de conexión', 'error');
  }
}

// ============================================================
// UTILIDADES
// ============================================================
function previewImage(input) {
  const preview = document.getElementById('imagePreview');
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = (e) => {
      preview.src = e.target.result;
      preview.style.display = 'block';
    };
    reader.readAsDataURL(input.files[0]);
  }
}

function closeModal() {
  modal.classList.remove('active');
  editingId = null;
}

function showAlert(message, type = 'success') {
  const container = document.getElementById('alertContainer');
  if (!container) return;
  
  container.innerHTML = `
    <div class="alert alert-${type} active">
      <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
      <span>${message}</span>
    </div>
  `;

  setTimeout(() => {
    const alert = container.querySelector('.alert');
    if (alert) alert.classList.remove('active');
  }, 3000);
}

// Cerrar modal con ESC
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});
