# 🛠️ Ferretería POS

Sistema de Punto de Venta completo para ferreterías, desarrollado con FastAPI y React.

## ✨ Características

- 🛒 **Sistema POS**: Ventas rápidas con soporte para múltiples presentaciones (unidad, caja, etc.)
- 📦 **Gestión de Inventario**: Control de stock con alertas de productos bajos
- 👥 **Gestión de Clientes**: Registro y búsqueda rápida de clientes
- 🔐 **Control de Usuarios**: Sistema de roles (Admin/Empleado)
- 📊 **Dashboard**: Estadísticas en tiempo real
- 🏷️ **Categorías**: Organización de productos por categorías personalizables

## 🚀 Tecnologías

### Backend
- **FastAPI** - Framework web moderno y rápido
- **SQLAlchemy** - ORM para PostgreSQL
- **PostgreSQL** - Base de datos relacional
- **JWT** - Autenticación segura
- **Pydantic** - Validación de datos

### Frontend
- **React + Vite** - UI moderna y reactiva
- **Lucide React** - Iconos
- **Axios** - Cliente HTTP
- **React Router** - Navegación

## 📋 Requisitos Previos

- Python 3.9+
- Node.js 16+
- PostgreSQL 13+
- Git

## 🔧 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/ferreteria-pos.git
cd ferreteria-pos
```

### 2. Configurar Backend

```bash
cd backend

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual (Windows)
venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
# Crear archivo .env con:
# DATABASE_URL=postgresql://usuario:contraseña@localhost/ferreteria_pos
# SECRET_KEY=tu_clave_secreta_aqui

# Crear base de datos (si no existe)
# En PostgreSQL: CREATE DATABASE ferreteria_pos;

# Crear tablas
alembic upgrade head

# Cargar datos iniciales (categorías, unidades)
python seed_catalogs.py

# Iniciar servidor
uvicorn app.main:app --reload
```

El backend estará disponible en: `http://localhost:8000`
Documentación API: `http://localhost:8000/docs`

### 3. Configurar Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

El frontend estará disponible en: `http://localhost:5173`

## 👤 Usuario por Defecto

Al iniciar por primera vez, el sistema crea un usuario administrador:

- **Usuario:** `admin`
- **Contraseña:** `admin123`

⚠️ **IMPORTANTE:** Cambia estas credenciales inmediatamente en producción.

## 📁 Estructura del Proyecto

```
ferreteria-pos/
├── backend/
│   ├── app/
│   │   ├── api/           # Endpoints (products, sales, customers, etc.)
│   │   ├── models/        # Modelos SQLAlchemy
│   │   ├── schemas/       # Schemas Pydantic
│   │   ├── core/          # Configuración
│   │   └── db/            # Conexión a BD
│   ├── alembic/           # Migraciones
│   └── seed_catalogs.py   # Script de datos iniciales
│
├── frontend/
│   ├── src/
│   │   ├── pages/         # Páginas (POS, Inventory, etc.)
│   │   ├── components/    # Componentes reutilizables
│   │   ├── services/      # Servicios API
│   │   ├── hooks/         # Custom hooks
│   │   └── styles/        # CSS global
│   └── package.json
│
└── docker-compose.yml     # Configuración Docker (opcional)
```

## 🎯 Uso Básico

### Realizar una Venta

1. Ve a **Punto de Venta**
2. Busca productos por nombre o código
3. Selecciona la presentación (si tiene múltiples)
4. Agrega al carrito
5. (Opcional) Busca y asigna cliente
6. Click en **Procesar Pago**

### Gestionar Inventario

1. Ve a **Inventario**
2. Click en **Nuevo Producto**
3. Completa los datos básicos (código, nombre, stock)
4. Agrega **Presentaciones de Venta** (ej: Unidad, Caja x 12)
5. Asigna categoría
6. Click en **Guardar**

### Crear Categorías (Solo Admin)

1. Ve a **Configuración → Categorías**
2. Escribe el nombre de la categoría
3. Click en **Agregar**

## 🐳 Docker (Opcional)

```bash
# Iniciar todos los servicios
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down
```

## 📝 Scripts Útiles

```bash
# Backend - Crear nueva migración
cd backend
alembic revision --autogenerate -m "descripcion"

# Backend - Aplicar migraciones
alembic upgrade head

# Frontend - Build de producción
cd frontend
npm run build
```

## 🔒 Seguridad

- Las contraseñas se hashean con bcrypt
- Autenticación JWT con tokens de 60 minutos
- Validación de roles en endpoints críticos
- CORS configurado para dominios específicos

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/NuevaCaracteristica`)
3. Commit tus cambios (`git commit -m 'Agrega NuevaCaracteristica'`)
4. Push a la rama (`git push origin feature/NuevaCaracteristica`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver archivo `LICENSE` para más detalles.

## 📞 Soporte

Para reportar bugs o solicitar features, abre un [Issue](https://github.com/TU_USUARIO/ferreteria-pos/issues).

---

**Desarrollado con ❤️ para ferreterías**
