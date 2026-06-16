# 🛒 Sistema de Gestión de Productos

Aplicación full-stack construida con **.NET 8** (Backend) y **Next.js 15** (Frontend), con autenticación JWT, CRUD de productos y generación de reportes en PDF.

---

## 🧰 Prerrequisitos

Instala estas herramientas antes de comenzar:

| Herramienta | Versión | Descarga |
|---|---|---|
| Docker Desktop | Última | https://www.docker.com/products/docker-desktop |
| .NET SDK | 8.0+ | https://dotnet.microsoft.com/download/dotnet/8.0 |
| Node.js | 18.0+ | https://nodejs.org |

---

## 🚀 Instalación y Ejecución

### 1️⃣ Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd proyecto
```

---

### 2️⃣ Levantar la base de datos

```bash
docker compose up -d
```

Espera hasta que el contenedor muestre estado **healthy** (puede tardar 30-60 segundos en Windows):

```bash
docker ps
```

✅ Debes ver algo como:
```
CONTAINER ID   IMAGE                                        STATUS
abc123         mcr.microsoft.com/mssql/server:2022-latest  Up 45 seconds (healthy)
```

> ⚠️ **Importante:** No continúes al siguiente paso hasta ver `(healthy)`. Si ves `(health: starting)` espera unos segundos más.

---

### 3️⃣ Ejecutar el Backend

Abre una terminal en la carpeta `backend`:

```bash
cd backend
dotnet restore
dotnet run
```

Al iniciar correctamente verás en consola:

```
Aplicando migraciones...
Migraciones aplicadas correctamente.
Insertando usuario administrador inicial...
Usuario admin creado: admin@productos.com / Admin@2026
5 productos de ejemplo creados.
Now listening on: http://localhost:5000
```

✅ El backend aplica las migraciones y carga los datos iniciales automáticamente.

---

### 4️⃣ Ejecutar el Frontend

Abre **una nueva terminal** en la carpeta `frontend`:

```bash
cd frontend
npm install
npm run dev
```

Al iniciar verás:

```
▲ Next.js 15
- Local: http://localhost:3000
✓ Ready
```

---

## 🌐 URLs del sistema

| Servicio | URL |
|---|---|
| 🖥️ Aplicación web | http://localhost:3000 |
| 📋 API Swagger | http://localhost:5000/swagger |

---

## 🔐 Credenciales de acceso

| Campo | Valor |
|---|---|
| Email | admin@productos.com |
| Contraseña | Admin@2026 |

---

## 🎮 Funcionalidades

### Aplicación web (localhost:3000)
- **Login y Registro** de usuarios
- **Tabla de productos** con filtros por nombre, estado y precio
- **Ordenamiento** por columnas (nombre, precio, estado, fecha)
- **Paginación** con selector de filas por página
- **Crear y editar** productos con toggle de estado activo/inactivo
- **Eliminar** productos con confirmación
- **Panel de auditoría** — muestra quién creó y quién modificó cada producto
- **Exportar PDF** — reporte con todos los productos y filtros activos

### API Swagger (localhost:5000/swagger)
- Documentación interactiva de todos los endpoints
- Autenticación con JWT Bearer token
- Prueba de endpoints directamente desde el navegador

---

## 📁 Estructura del proyecto

```
proyecto/
├── backend/                  # API REST .NET 8
│   ├── src/
│   │   ├── Controllers/      # AuthController, ProductosController
│   │   ├── Data/             # AppDbContext (Entity Framework)
│   │   ├── DTOs/             # Objetos de transferencia de datos
│   │   ├── Migrations/       # Migraciones de base de datos
│   │   ├── Models/           # Producto, Usuario
│   │   └── Services/         # Auth, JWT, Productos, PDF, DataSeeder
│   ├── Program.cs
│   └── appsettings.json
├── frontend/                 # Next.js 15 + TypeScript
│   └── src/
│       ├── app/
│       │   ├── login/        # Pantalla de inicio de sesión
│       │   ├── register/     # Pantalla de registro
│       │   └── products/     # Lista y formulario de productos
│       ├── components/       # Button, Input, Modal, Spinner, Navbar
│       ├── hooks/            # useAuth
│       ├── lib/              # Cliente API (axios) y manejo de sesión
│       └── types/            # Interfaces TypeScript
└── docker-compose.yml        # SQL Server 2022
```

---

## 🛠️ Tecnologías utilizadas

| Capa | Tecnología |
|---|---|
| Backend | .NET 8, ASP.NET Core, Entity Framework Core 8 |
| Base de datos | SQL Server 2022 (Docker) |
| Autenticación | JWT Bearer Tokens + BCrypt |
| Reporte PDF | QuestPDF (Community License) |
| Documentación API | Swagger / OpenAPI |
| Frontend | Next.js 15, React 19, TypeScript |
| Estilos | Tailwind CSS 3 |
| Formularios | React Hook Form + Zod |
| HTTP Client | Axios |
| Notificaciones | React Hot Toast |
| Contenedor BD | Docker / Docker Compose |

---

## 🗄️ Configuración de base de datos

| Parámetro | Valor |
|---|---|
| Motor | SQL Server 2022 |
| Puerto | 1433 |
| Base de datos | ProductosDB |
| Usuario | SA |
| Contraseña | Productos@2024! |

> La cadena de conexión se configura en `backend/appsettings.json`.

---

## 🔌 Endpoints principales de la API

### Autenticación (públicos)
| Método | Endpoint | Descripción |
|---|---|---|
| POST | /api/auth/login | Iniciar sesión |
| POST | /api/auth/register | Registrar usuario |

### Productos (requieren JWT)
| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/productos | Listar con filtros y paginación |
| GET | /api/productos/{id} | Obtener producto por ID |
| POST | /api/productos | Crear producto |
| PUT | /api/productos/{id} | Actualizar producto |
| DELETE | /api/productos/{id} | Eliminar producto |
| GET | /api/productos/reporte/pdf | Descargar reporte PDF |

---

## 🛑 Detener el sistema

```bash
# Detener backend: Ctrl+C en su terminal
# Detener frontend: Ctrl+C en su terminal

# Detener y eliminar contenedor de base de datos
docker compose down

# Para eliminar también los datos de la BD (reset completo)
docker compose down -v
```

---

## ⚙️ Variables de entorno

**Frontend** — `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

**Backend** — `backend/appsettings.json`:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost,1433;Database=ProductosDB;..."
  },
  "JwtSettings": {
    "SecretKey": "...",
    "ExpirationHours": 24
  }
}
```
