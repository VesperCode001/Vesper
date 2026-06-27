# Shalom Shop - Tienda Online

Tienda online completa con catálogo de productos (perfumes y zapatillas), carrito de compras con checkout por WhatsApp/Yape, y panel de administración privado.

---

## Requisitos Previos

- **Node.js** (v16 o superior): https://nodejs.org
- **MongoDB** (local o en la nube):
  - Local: https://www.mongodb.com/try/download/community
  - Nube (gratis): https://www.mongodb.com/atlas
- **Git** (opcional): https://git-scm.com

---

## Estructura del Proyecto

```
ecommerce/
  backend/
    config/         # Configuración de base de datos
    controllers/    # Lógica de negocio
    middleware/     # Autenticación y subida de archivos
    models/         # Modelos MongoDB
    routes/         # Rutas de la API
    uploads/        # Imágenes subidas
    .env            # Variables de entorno
    package.json    # Dependencias
    server.js       # Servidor principal
  frontend/
    css/            # Estilos
    js/             # Lógica del frontend
    index.html      # Tienda
    login.html      # Login admin
    admin.html      # Panel de administración
  README.md
```

---

## Instalación Paso a Paso

### 1. Configurar MongoDB

**Opción A - MongoDB Local:**
- Instala MongoDB Community Server
- Inicia el servicio: `mongod`
- La URI por defecto es: `mongodb://127.0.0.1:27017/shalomshop`

**Opción B - MongoDB Atlas (Nube Gratis):**
- Crea una cuenta en https://www.mongodb.com/atlas
- Crea un cluster gratuito
- Obtén tu URI de conexión y reemplázala en `backend/.env`

### 2. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 3. Configurar variables de entorno

Edita el archivo `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/shalomshop
JWT_SECRET=cambia_esto_por_una_clave_segura_larga_y_aleatoria
ADMIN_EMAIL=valenahx@gmail.com
ADMIN_PASSWORD=tu_contraseña_segura_aqui
WHATSAPP_NUMBER=51978624661
```

### 4. Iniciar el servidor

```bash
# Modo producción
npm start

# Modo desarrollo (con auto-reload)
npm run dev
```

El servidor iniciará en: **http://localhost:5000**

### 5. Acceder a la aplicación

| URL | Descripción |
|-----|-------------|
| http://localhost:5000 | Tienda online |
| http://localhost:5000/login | Login de administrador |
| http://localhost:5000/admin | Panel de administración |

---

## Cuenta de Administrador

El sistema crea automáticamente la cuenta de admin al iniciar el servidor por primera vez:

- **Email:** `valenahx@gmail.com` (configurable en .env)
- **Contraseña:** La que definas en `ADMIN_PASSWORD` del .env

---

## Características

### Tienda Online (Frontend)
- Diseño **Mobile-First** totalmente responsive
- **Tema oscuro/claro** con persistencia en localStorage
- Logo en blanco y negro con header negro
- Banner fijo con promoción del 20% de descuento
- Menú hamburguesa con categorías
- Búsqueda en tiempo real de productos
- Catálogo con filtros por categoría
- Control de stock automático ("Agotado" cuando stock = 0)
- Precios con descuento del 20% visual (precio original tachado)
- Modal de detalle de producto
- Carrito de compras con localStorage
- Checkout por WhatsApp con mensaje pre-armado
- Botón flotante de WhatsApp
- Envíos GRATIS por Shalom a todo el Perú

### Panel de Administración
- Login seguro con JWT
- Dashboard con estadísticas
- **CRUD de Productos:** Crear, editar, eliminar con subida de imágenes
- **CRUD de Categorías:** Gestión completa de categorías
- **CRUD de Noticias/Publicaciones:** Crear contenido para la tienda
- **Control de Stock:** Actualización rápida de inventario
- API REST completa

### Backend (API REST)
- Node.js + Express
- MongoDB + Mongoose
- JWT para autenticación
- Multer para subida de imágenes
- Bcrypt para hash de contraseñas
- CORS habilitado

---

## API Endpoints

### Autenticación
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /api/auth/login | Iniciar sesión |
| GET | /api/auth/profile | Obtener perfil |

### Productos
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/products | Listar productos |
| GET | /api/products/:id | Obtener producto |
| POST | /api/products | Crear producto (admin) |
| PUT | /api/products/:id | Actualizar producto (admin) |
| DELETE | /api/products/:id | Eliminar producto (admin) |
| PATCH | /api/products/:id/stock | Actualizar stock (admin) |

### Categorías
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/categories | Listar categorías |
| POST | /api/categories | Crear categoría (admin) |
| PUT | /api/categories/:id | Actualizar categoría (admin) |
| DELETE | /api/categories/:id | Eliminar categoría (admin) |

### Noticias
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/news | Listar noticias |
| POST | /api/news | Crear noticia (admin) |
| PUT | /api/news/:id | Actualizar noticia (admin) |
| DELETE | /api/news/:id | Eliminar noticia (admin) |

---

## Flujo de Compra (WhatsApp/Yape)

1. Cliente añade productos al carrito
2. Presiona "Comprar por WhatsApp"
3. Aparece modal con:
   - Resumen del pedido
   - Monto total
   - Número de Yape para pago
   - Advertencia sobre captura de pantalla obligatoria
4. Al confirmar, se abre WhatsApp con mensaje pre-armado
5. Cliente envía captura del Yape para confirmar pedido

---

## Personalización

### Cambiar número de WhatsApp
Edita `backend/.env`:
```env
WHATSAPP_NUMBER=51978624661
```

### Cambiar cuenta de admin
Edita `backend/.env`:
```env
ADMIN_EMAIL=tu_email@gmail.com
ADMIN_PASSWORD=tu_contraseña
```

### Cambiar porcentaje de descuento
Edita `frontend/js/app.js`, busca `0.8` y cámbialo por el factor deseado:
- 20% descuento = 0.8
- 30% descuento = 0.7
- 10% descuento = 0.9

---

## Solución de Problemas

### Error de conexión a MongoDB
- Verifica que MongoDB esté corriendo: `mongod --version`
- Revisa la URI en `backend/.env`
- Si usas Atlas, asegúrate de whitelistear tu IP

### Puerto 5000 ocupado
Cambia el puerto en `backend/.env`:
```env
PORT=3000
```

### Las imágenes no se ven
- Verifica que la carpeta `backend/uploads/` exista y tenga permisos de escritura
- Asegúrate de que Multer esté instalado: `npm install multer`

---

## Tecnologías Utilizadas

**Frontend:** HTML5, CSS3, JavaScript Vanilla, Font Awesome
**Backend:** Node.js, Express.js
**Base de datos:** MongoDB, Mongoose
**Autenticación:** JWT, bcryptjs
**Subida de archivos:** Multer
**Otros:** CORS, dotenv

---

Desarrollado para Shalom Shop.
