# ContabNaw — Sistema de Contabilidad y Gestión de Clientes

Sistema semi-ERP contable para centralizar la administración contable y financiera de clientes. Construido con **React + Node.js + SQLite**.

## 🚀 Stack Tecnológico

### Frontend
- **React 18** + Vite
- **Tailwind CSS** — Estilos utilitarios
- **React Router** — Navegación SPA
- **Axios** — Cliente HTTP
- **Recharts** — Gráficos del Dashboard

### Backend
- **Node.js** + Express
- **Sequelize** ORM
- **SQLite** — Base de datos embebida (cero configuración)
- **JWT** — Autenticación
- **bcryptjs** — Hash de contraseñas
- **AES-256-CBC** — Encriptación de credenciales de clientes

## 📦 Estructura del Proyecto

```
ContabNaw/
├── backend/
│   ├── src/
│   │   ├── config/        # Configuración de base de datos
│   │   ├── controllers/   # Lógica de rutas (CRUD)
│   │   ├── middlewares/    # Auth, error handler
│   │   ├── models/        # Modelos Sequelize
│   │   ├── routes/        # Definición de rutas Express
│   │   ├── utils/         # Encriptación, validación
│   │   ├── app.js         # Entry point del servidor
│   │   └── seed.js        # Datos iniciales (admin, roles, servicios)
│   └── .env               # Variables de entorno
├── frontend/
│   ├── src/
│   │   ├── components/    # Componentes reutilizables
│   │   ├── context/       # Contextos React (Auth)
│   │   ├── layouts/       # Layout principal con sidebar
│   │   ├── pages/         # Páginas de la aplicación
│   │   ├── services/      # API service (Axios)
│   │   └── App.jsx        # Router principal
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── package.json           # Monorepo root (pnpm workspace)
├── pnpm-workspace.yaml
└── .gitignore
```

## ✨ Módulos Implementados (MVP)

| Módulo | Descripción |
|---|---|
| **Autenticación** | Login JWT con roles (admin, contador, asistente, solo_lectura) |
| **Dashboard** | KPIs, gráficos de ingresos, estado de clientes, pagos por mes, servicios más contratados, alertas |
| **Clientes** | CRUD completo con búsqueda, filtros, paginación. Soporte para Persona Natural y Empresa |
| **Pagos** | Registro de pagos, historial por cliente, filtros por estado y mes |
| **Servicios** | Catálogo de servicios (Contabilidad, IVA, Remuneraciones, etc.) con asignación a clientes |
| **Credenciales** | Almacenamiento encriptado (AES-256) de claves SII, Previred, Bancos, etc. |
| **Notas** | Registro de llamadas, reuniones, acuerdos y seguimiento por cliente |

## 🔒 Seguridad

- **Autenticación JWT** — Tokens con expiración
- **Contraseñas hasheadas** con bcryptjs (salt rounds = 10)
- **Credenciales encriptadas** con AES-256-CBC
- **Clave Maestra** — Se requiere ingresar la clave maestra para desencriptar y revelar contraseñas de clientes (protección adicional aunque la BD sea comprometida)
- **Control de acceso** por roles de usuario

## 🖥️ Capturas de Pantalla

*(pendiente)*

## 🛠️ Instalación y Uso

### Prerrequisitos

- **Node.js** >= 18
- **pnpm** >= 8 (o npm)

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/contabnaw.git
cd contabnaw

# 2. Instalar dependencias
pnpm install

# 3. Configurar variables de entorno
cp backend/.env.example backend/.env
# Editar backend/.env con tus valores

# 4. Sembrar la base de datos (crea admin y datos iniciales)
pnpm --filter backend seed

# 5. Iniciar en desarrollo
pnpm run backend   # Terminal 1: http://localhost:4000
pnpm run frontend  # Terminal 2: http://localhost:5173

# O todo junto:
pnpm run dev
```

### Credenciales por defecto

- **Email:** `admin@contabnaw.com`
- **Contraseña:** `admin123`

## 🔧 Variables de Entorno

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `PORT` | Puerto del backend | `4000` |
| `JWT_SECRET` | Secreto para firmar tokens JWT | — |
| `JWT_EXPIRES_IN` | Tiempo de expiración del token | `8h` |
| `MASTER_KEY` | Clave maestra para encriptar/desencriptar credenciales | — |

## 🌐 API Endpoints

### Autenticación
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/login` | Iniciar sesión |
| POST | `/api/auth/register` | Registrar usuario |
| GET | `/api/auth/profile` | Perfil del usuario autenticado |

### Clientes
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/clientes` | Listar clientes (filtros: estado, tipo, search, page) |
| GET | `/api/clientes/:id` | Obtener cliente con servicios, credenciales, historial |
| POST | `/api/clientes` | Crear cliente |
| PUT | `/api/clientes/:id` | Actualizar cliente |
| DELETE | `/api/clientes/:id` | Desactivar cliente |

### Pagos
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/pagos` | Listar pagos (filtros: idCliente, estado, mes) |
| POST | `/api/pagos` | Registrar pago |
| GET | `/api/clientes/:id/pagos` | Historial de pagos del cliente |

### Credenciales *(requieren clave maestra)*
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/clientes/:id/credenciales` | Guardar credencial encriptada |
| POST | `/api/credenciales/:id/reveal` | Desencriptar y revelar contraseña |
| PUT | `/api/credenciales/:id` | Actualizar credencial |

### Dashboard
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/dashboard/kpis` | KPIs principales |
| GET | `/api/dashboard/ingresos-mensuales` | Ingresos por mes |
| GET | `/api/dashboard/estado-clientes` | Distribución de estados |
| GET | `/api/dashboard/pagos-por-mes` | Pagos agrupados por mes |
| GET | `/api/dashboard/servicios-mas-contratados` | Ranking de servicios |
| GET | `/api/dashboard/alertas` | Alertas recientes |
| GET | `/api/dashboard/ultimos-pagos` | Últimos 10 pagos |
| GET | `/api/dashboard/clientes-morosos` | Clientes con deuda |

## 🗺️ Roadmap

### Versión 1 (MVP) ✅
- [x] Login y autenticación
- [x] CRUD de clientes
- [x] Registro de pagos
- [x] Notas y seguimiento
- [x] Dashboard básico con KPIs y gráficos
- [x] Gestión de servicios
- [x] Credenciales encriptadas con clave maestra

### Versión 2 🚧
- [ ] Reportes descargables (PDF/Excel)
- [ ] Alertas automáticas (pagos atrasados, claves próximas a vencer)
- [ ] Recuperación de contraseña
- [ ] Bloqueo por intentos fallidos de login
- [ ] Logs de acceso
- [ ] Página de configuración

### Versión 3 🔮
- [ ] Integración API SII
- [ ] Facturación electrónica
- [ ] WebPay / MercadoPago
- [ ] WhatsApp API
- [ ] Cobros automáticos y recordatorios
- [ ] Generación de PDF

## 📄 Licencia

MIT
