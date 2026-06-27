// ============================================================
// SHALOM SHOP - LOGIN ADMIN
// ============================================================

const API_URL = window.location.origin;

// Verificar si ya está logueado
const token = localStorage.getItem('shalom_admin_token');
if (token) {
  // Verificar que el token sea válido
  fetch(`${API_URL}/api/auth/profile`, {
    headers: { 'Authorization': `Bearer ${token}` }
  })
  .then(res => {
    if (res.ok) {
      window.location.href = '/admin';
    } else {
      localStorage.removeItem('shalom_admin_token');
    }
  })
  .catch(() => {
    localStorage.removeItem('shalom_admin_token');
  });
}

// Referencias
const loginForm = document.getElementById('loginForm');
const btnLogin = document.getElementById('btnLogin');
const togglePassword = document.getElementById('togglePassword');
const alertError = document.getElementById('alertError');
const errorMessage = document.getElementById('errorMessage');

// Toggle password visibility
togglePassword.addEventListener('click', () => {
  const input = document.getElementById('password');
  const icon = togglePassword.querySelector('i');
  
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fas fa-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'fas fa-eye';
  }
});

// Login
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  
  btnLogin.disabled = true;
  btnLogin.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Cargando...';
  alertError.classList.remove('active');
  
  try {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      localStorage.setItem('shalom_admin_token', data.token);
      window.location.href = '/admin';
    } else {
      showError(data.message || 'Credenciales inválidas');
    }
  } catch (error) {
    showError('Error de conexión con el servidor');
  } finally {
    btnLogin.disabled = false;
    btnLogin.innerHTML = '<i class="fas fa-sign-in-alt"></i> Iniciar Sesión';
  }
});

function showError(msg) {
  errorMessage.textContent = msg;
  alertError.classList.add('active');
}
