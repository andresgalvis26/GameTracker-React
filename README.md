# 🎮 GameTracker

> **Tu colección personal de videojuegos**
> Una aplicación web moderna para gestionar, organizar y hacer seguimiento de tu biblioteca de videojuegos.

[![React](https://img.shields.io/badge/React-19.2.0-61DAFB?style=flat&logo=react&logoColor=white)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-7.2.4-646CFF?style=flat&logo=vite&logoColor=white)](https://vite.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.1.18-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-5.0.1-6E9F18?style=flat&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Version](https://img.shields.io/badge/version-1.1.0-7c9cff?style=flat)](CHANGELOG.md)

---

## 📑 Tabla de Contenidos

- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Uso](#-uso)
- [Scripts útiles](#-scripts-útiles)
- [API REST externa](#-api-rest-externa)
- [Modelo de datos](#-modelo-de-datos)
- [Atajos de teclado](#-atajos-de-teclado)
- [Integración de IA](#-integración-de-ia)
- [Testing](#-testing)
- [Versionado](#️-versionado)
- [Notas y limitaciones](#-notas-y-limitaciones)
- [Contribuir](#-contribuir)
- [Licencia](#-licencia)

---

## ✨ Características

### 🔐 Autenticación
- Login por email y contraseña contra la API (JWT)
- Sesión persistente en `localStorage`
- Cierre de sesión

### 🕹️ Gestión de juegos
- ➕ Agregar, ✏️ editar y 🗑️ eliminar juegos (con confirmación)
- 🖼️ Portada por **biblioteca (R2)**, **subida de archivo** (JPG/PNG/WebP, máx. 5 MB) o **URL externa**
- 🎚️ Estados: **Backlog**, **Jugando**, **Completado**
- 🎗️ Cinta diagonal **COMPLETADO** sobre la portada de los juegos finalizados
- ⭐ Calificación de 0 a 10
- 📝 Descripción larga (hasta 2000 caracteres)

### 📈 Seguimiento ampliado
- **Progreso** del juego (0–100 %) con barra en tarjeta y detalle
- **Horas jugadas** y total agregado en Estadísticas
- **Géneros** (chips multi-selección) con filtro dedicado
- 🎯 **Lista de deseos** (wishlist)
- 🔄 Rejugable y 🏆 Platinado / 100 %
- 🌐 Juegos online (excluidos del progreso jugable)
- 📅 Año objetivo / año de completado

### 🔎 Filtrado y búsqueda avanzada
- Búsqueda por texto en título, descripción, plataforma y géneros (**ignora tildes/mayúsculas**)
- Filtros por estado, plataforma, tienda PC, género, puntuación (mín/máx), año, rejugabilidad, online y lista de deseos
- Orden por fecha, nombre, rating, plataforma, estado o año (asc/desc)
- Chips rápidos de estado y "Deseados", legibles en tema claro y oscuro
- Paginación (12 por página) con reset automático al filtrar
- Vistas en **tarjetas** o **lista**

### 📊 Estadísticas (Recharts)
- Promedio general, tasa de completado, rejugabilidad y tiempo de backlog
- **Horas jugadas totales**
- Distribución por plataformas, estados y calificaciones
- Actividad mensual (últimos 8 meses)
- Rating promedio por plataforma y tiendas PC favoritas
- Top 5 mejor puntuados e insights automáticos
- Resumen de **Almacenamiento por disco** cuando hay datos registrados (ocupación, libre y estados)

### 🤖 Integración de IA (opcional)
- Compatible con cualquier API tipo **OpenAI** (OpenAI, OpenRouter, DeepSeek, Groq, Mistral, xAI, Together, Cerebras, Moonshot, HuggingFace, LM Studio y Ollama)
- Configuración de **URL base + API Key** y **listado de modelos** con selector buscable, filtros Gratis/Pago, contadores y distinción visual por costo
- La conexión queda ligada al proveedor: indica **Conectado a X** y limpia los modelos al cambiar de proveedor o credenciales
- **Generar descripción** con panel de carga animado y efecto máquina de escribir
- **Sugerir título** oficial del juego
- Saneado automático para descartar razonamiento interno del modelo

### 🎨 Interfaz y temas
- **Tema claro/oscuro** conmutable, persistente y con contraste adaptado en superficies, textos y bordes
- Chips y badges legibles en ambos temas (fondo neutro con borde definido y acentos siempre con texto blanco)
- Cinta diagonal **COMPLETADO** sobre la portada; en juegos completados se oculta el chip de estado para evitar duplicidad
- Etiquetas de Deseado, Online, Platino y Rejugable, además de progreso y rating sobre la portada
- Foco visible para navegación por teclado y soporte de `prefers-reduced-motion`

### 💽 Almacenamiento (PlayStation)
- Discos separados por defecto: **SSD interno PS5**, **SSD NVMe externo** y **HDD externo PS4** (y puedes añadir más)
- **Capacidad total**, **espacio reservado** y capacidad útil configurables por el usuario
- Juegos registrados por disco con título, plataforma, tamaño en GB y estado (**Instalado**, **Descargando** o **Pendiente**)
- Barra de ocupación, espacio libre, desglose por estado y avisos si se supera la capacidad
- El HDD externo solo admite juegos PS4; el SSD interno y el NVMe admiten PS5 y PS4
- Búsqueda y filtro por estado; datos persistidos por usuario en la API (importación automática de los datos locales de la v1)
- Listas de juegos por disco con scroll interno para mantener las tarjetas compactas aunque haya muchos juegos
- Ordenamiento por **peso** (mayor ↔ menor) y badge **Más pesado** en cada disco

### 🎲 Extras
- **Sorpresa**: elige un juego al azar del backlog/jugando
- **Meta anual** de juegos completados (visible en la barra superior, editable)
- **Atajos de teclado** para buscar y crear
- **Import / Export** de la colección en JSON y CSV

---

## 🧰 Tecnologías

### Frontend
- **⚛️ React 19.2.0** — hooks modernos y componentes funcionales
- **⚡ Vite 7.2.4** — build tool ultrarrápido
- **🎨 TailwindCSS 4.1.18** — utilidades CSS (tema oscuro por defecto + claro)
- **📡 Axios 1.13.2** — cliente HTTP con interceptor de JWT
- **🔔 SweetAlert2 11.26.17** — alertas y confirmaciones (adaptadas al tema)
- **📊 Recharts 3.7.0** — gráficas de estadísticas
- **🧩 PropTypes 15.8.1** — validación de props
- **🧪 Vitest 5.0.1** — pruebas unitarias

### Backend
- **API REST externa** — la aplicación consume una API mediante `VITE_API_URL`. Este repositorio contiene únicamente el frontend (`client/`).

---

## 🗺️ Arquitectura

Diagrama completo del flujo (frontend, hooks/servicios, API ASP.NET Core, tablas PostgreSQL/R2 y pasos de cada operación):

- **Versión completa** — editable: [`docs/arquitectura-gametracker.excalidraw`](docs/arquitectura-gametracker.excalidraw) · vista previa: [`SVG`](docs/arquitectura-gametracker.svg) · [`PNG`](docs/arquitectura-gametracker.png)
- **Versión resumida** — editable: [`docs/flujo-gametracker-resumen.excalidraw`](docs/flujo-gametracker-resumen.excalidraw) · vista previa: [`SVG`](docs/flujo-gametracker-resumen.svg) · [`PNG`](docs/flujo-gametracker-resumen.png)

---

## 📁 Estructura del Proyecto

```
GameTracker-React/
├── client/
│   ├── public/                     # Íconos, manifest, favicon y logos (brand/)
│   ├── src/
│   │   ├── components/
│   │   │   ├── AiSettings.jsx      # Configuración de proveedor IA y modelos
│   │   │   ├── DataTools.jsx       # Exportar / importar datos
│   │   │   ├── EmptyState.jsx      # Estado vacío reutilizable
│   │   │   ├── GameCard.jsx        # Tarjeta de juego (progreso, chips, cinta COMPLETADO)
│   │   │   ├── GameDetails.jsx     # Modal de detalle
│   │   │   ├── GameFilters.jsx     # Búsqueda, filtros y orden
│   │   │   ├── GameForm.jsx        # Formulario crear/editar + IA
│   │   │   ├── Login.jsx           # Autenticación
│   │   │   ├── Modal.jsx           # Modal genérico y accesible
│   │   │   ├── Navbar.jsx          # Barra superior + meta anual
│   │   │   ├── RandomGameModal.jsx # Selector aleatorio "Sorpresa"
│   │   │   ├── Storage.jsx         # Vista de almacenamiento + modales
│   │   │   ├── StorageDriveCard.jsx # Tarjeta de disco y sus juegos
│   │   │   ├── StorageDriveForm.jsx # Formulario crear/editar disco
│   │   │   ├── StorageGameForm.jsx  # Formulario crear/editar juego instalado
│   │   │   └── Statistics.jsx      # Panel de estadísticas (Recharts)
│   │   ├── constants/
│   │   │   ├── aiOptions.js        # Presets de proveedores IA
│   │   │   ├── coverOptions.js     # Etiquetas de portadas
│   │   │   ├── gameOptions.js      # Estados, plataformas, géneros, helpers
│   │   │   ├── gameOptions.test.js
│   │   │   ├── storageOptions.js   # Discos, estados, cálculos y validaciones
│   │   │   └── storageOptions.test.js
│   │   ├── hooks/
│   │   │   ├── useAiSettings.js    # Persistencia de la config de IA
│   │   │   ├── useCovers.js        # Biblioteca de portadas (R2)
│   │   │   ├── useGameFilters.js   # Filtros, orden y paginación
│   │   │   ├── useGameFilters.test.js
│   │   │   ├── useGames.js         # CRUD contra la API
│   │   │   ├── useStorage.js       # Almacenamiento contra la API + importación local
│   │   │   ├── useTheme.js         # Tema claro/oscuro
│   │   │   └── useYearGoal.js      # Meta anual
│   │   ├── services/
│   │   │   ├── aiService.js        # Llamadas a la API de IA
│   │   │   ├── aiService.test.js
│   │   │   └── api.js              # Instancia Axios + endpoints
│   │   ├── utils/
│   │   │   ├── dataExport.js       # Export/import JSON y CSV
│   │   │   ├── search.js           # Normalización de texto (sin tildes)
│   │   │   └── search.test.js
│   │   ├── App.jsx                 # Orquestador principal
│   │   ├── main.jsx                # Punto de entrada
│   │   ├── index.css               # Tailwind + temas
│   │   └── sweetalert2-custom.css
│   ├── .env                        # VITE_API_URL
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docs/                           # Diagramas de arquitectura (Excalidraw + SVG/PNG)
├── dev.cmd                         # Arranque rápido (Windows CMD)
├── dev.ps1                         # Arranque rápido (PowerShell)
├── gametracker                     # Arranque rápido (Linux/macOS)
└── README.md
```

---

## 🚀 Instalación

### Prerrequisitos
- 🟢 **Node.js** (v18+)
- 📦 **npm** (o yarn/pnpm)
- 🌐 Una **API REST externa** accesible (ver [Configuración](#-configuración))

### 1. Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd GameTracker-React
```

### 2. Instalar dependencias del cliente
```bash
cd client
npm install
```

---

## ⚙️ Configuración

### Variables de entorno

Crea `client/.env` con la URL de tu API:

```env
VITE_API_URL=https://localhost:7213/api
```

> La URL base puede variar según tu entorno (desarrollo local o despliegue). La configuración de IA **no** usa variables de entorno: se gestiona desde la propia app (ver [Integración de IA](#-integración-de-ia)).

---

## ▶️ Uso

### Servidor de desarrollo
```bash
cd client
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

En Windows también puedes usar los scripts de la raíz:

```bash
dev.cmd        # Símbolo del sistema
.\dev.ps1      # PowerShell
```

En Linux/macOS puedes usar el lanzador de la raíz, que instala dependencias si faltan, levanta Vite y abre el navegador si hay entorno gráfico:

```bash
./gametracker
```

Para dejar el comando disponible desde cualquier carpeta (Ubuntu/Linux):

```bash
chmod +x gametracker
ln -sf "$PWD/gametracker" ~/.local/bin/gametracker
gametracker
```

---

## 🛠️ Scripts útiles

### Frontend (`client/`)
```bash
npm run dev         # Servidor de desarrollo (Vite)
npm run build       # Build de producción
npm run preview     # Previsualizar el build
npm run lint        # ESLint
npm run test        # Ejecutar tests (Vitest)
npm run test:watch  # Tests en modo observador
```

---

## 🌐 API REST externa

Endpoints consumidos por el frontend:

### 🔐 Autenticación
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/auth/login` | Iniciar sesión (devuelve token JWT) |

### 🎮 Juegos
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/games` | Obtener todos los juegos |
| `POST` | `/games` | Crear un juego |
| `PUT` | `/games/:id` | Actualizar un juego |
| `DELETE` | `/games/:id` | Eliminar un juego |
| `GET` | `/games/covers` | Listar portadas disponibles (R2) |
| `POST` | `/games/:id/image` | Subir imagen de portada (multipart) |
| `DELETE` | `/games/:id/image` | Eliminar imagen de portada |

### 💽 Almacenamiento (requiere JWT)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/storage` | Obtener discos y juegos del usuario (`{ drives, games }`) |
| `GET` | `/storage/drives` | Listar discos |
| `POST` | `/storage/drives` | Crear disco |
| `PUT` | `/storage/drives/:id` | Actualizar disco |
| `DELETE` | `/storage/drives/:id` | Eliminar disco (elimina sus juegos en cascada) |
| `POST` | `/storage/drives/defaults` | Crear los tres discos PS por defecto si aún no hay discos |
| `GET` | `/storage/games` | Listar juegos registrados (filtro opcional `?driveId=`) |
| `POST` | `/storage/games` | Añadir juego a un disco |
| `PUT` | `/storage/games/:id` | Actualizar juego |
| `DELETE` | `/storage/games/:id` | Eliminar juego |
| `POST` | `/storage/import` | Importar una vez los datos locales de la v1 si la cuenta no tiene discos |

### Ejemplo de cuerpo (POST/PUT)
```json
{
  "title": "Astro Bot",
  "platform": "PS5",
  "pcStore": "",
  "status": "Completado",
  "rating": 10,
  "imageUrl": "",
  "imageKey": "gametracker-react/game-covers/11/image.jpg",
  "description": "Juego de plataformas 3D para PS5...",
  "targetYear": 2026,
  "replayable": false,
  "platinated": true,
  "isOnline": false,
  "wishlist": false,
  "genres": ["Plataformas", "Aventura"],
  "hoursPlayed": 12.5,
  "progress": 100
}
```

---

## 🗃️ Modelo de datos

| Campo | Tipo | Notas |
|-------|------|-------|
| `id` | number | Identificador |
| `title` | string | Nombre del videojuego |
| `platform` | string | PC, Switch, PS5, PS4, Xbox, etc. |
| `pcStore` | string | Tienda de PC (si aplica) |
| `status` | string | Backlog / Jugando / Completado |
| `rating` | number \| null | 0–10 |
| `imageUrl` | string | URL de la portada |
| `imageKey` | string | Clave del objeto en R2 (si aplica) |
| `description` | string | Hasta 2000 caracteres |
| `targetYear` | number \| null | Año objetivo o de completado |
| `replayable` | boolean | ¿Lo volvería a jugar? |
| `platinated` | boolean | Platinado / 100 % |
| `isOnline` | boolean | Juego online (no cuenta al progreso) |
| `wishlist` | boolean | Lista de deseos |
| `genres` | string[] | Géneros |
| `hoursPlayed` | number \| null | Horas jugadas |
| `progress` | number \| null | Progreso 0–100 |
| `createdAt` | string (ISO) | Fecha de alta |

---

## ⌨️ Atajos de teclado

| Tecla | Acción |
|-------|--------|
| `/` | Enfocar la búsqueda |
| `n` | Abrir el formulario de nuevo juego |
| `Esc` | Cerrar el modal abierto |

> Los atajos se desactivan mientras escribes en un campo o hay un modal abierto.

---

## 🤖 Integración de IA

Configúrala desde el botón **⚙️** de la barra superior. La clave y el modelo se guardan **solo en tu navegador** (`localStorage`).

1. Elige un **preset** de proveedor (o escribe tu propia URL base)
2. Introduce tu **API Key**
3. Pulsa **Conectar y listar modelos** (los gratuitos 🟢 aparecen primero y puedes buscarlos o filtrarlos frente a los de pago 💳)
4. Selecciona el **modelo**
5. En el formulario usa **✨ Generar con IA** (descripción) o **✨ Sugerir título**

Proveedores incluidos como preset: OpenAI, OpenRouter, DeepSeek, Groq, Mistral, xAI, Together, Cerebras, Moonshot, HuggingFace, LM Studio (local) y Ollama (local).

> Para mejores resultados usa modelos de **chat**. Los modelos "reasoner" pueden devolver razonamiento interno; la app lo detecta y te lo indica.

---

## 🧪 Testing

Con **Vitest** se cubren las utilidades y la lógica clave:

- Normalización de texto para búsqueda sin tildes
- Opciones de juego: progreso, azar, meta anual y conversión al formulario
- Filtros de wishlist y géneros
- Saneado de respuestas de IA y normalización de URL base

```bash
cd client
npm run test
```

---

## 🏷️ Versionado

GameTracker usa **SemVer** (`MAJOR.MINOR.PATCH`). Versión actual: **`1.1.0`**.

| Cambio | Cuándo usarlo | Ejemplo |
|---|---|---|
| **MAJOR** | Cambios incompatibles: romper API, esquema de datos sin migración compatible o flujos existentes | `2.0.0` |
| **MINOR** | Funcionalidades nuevas compatibles hacia atrás | `1.1.0` |
| **PATCH** | Correcciones, rendimiento, estilos o seguridad sin romper contratos | `1.0.1` |

### Dónde vive la versión

- **Frontend**: `client/package.json` → Vite la inyecta en `import.meta.env.VITE_APP_VERSION`, en `<meta name="app-version">` y en la UI.
- **Backend**: `<Version>` en `FelipeOS.API.csproj` y `GET /api/version`.
- **Visible para el usuario**: badge `v1.1.0` en el sidebar, cabecera móvil y login.

### Cómo publicar una versión

```bash
# 1. Subir versión del frontend (actualiza package.json y package-lock.json)
cd client
npm version patch --no-git-tag-version   # o minor / major

# 2. Actualizar <Version> en FelipeOS.API.csproj (mismo número)

# 3. Commit, tag y push en cada repo
git commit -am "chore(release): v1.0.1"
git tag -a v1.0.1 -m "GameTracker 1.0.1"
git push origin main --tags
```

Los cambios relevantes se pueden documentar en [`CHANGELOG.md`](CHANGELOG.md).

---

## ⚠️ Notas y limitaciones

- La **API Key de IA** se almacena en `localStorage` del navegador (uso personal). Para mayor seguridad, considera un proxy en el backend.
- Algunos proveedores de IA pueden **bloquear CORS** desde el navegador.
- Los campos `wishlist`, `genres`, `hoursPlayed` y `progress` son **opcionales**: si tu API no los soporta, se ignorarán.
- Las portadas de la biblioteca se sirven desde **Cloudflare R2** a través de la API.
- El submódulo de **Almacenamiento** guarda discos y juegos en la API (PostgreSQL) por usuario. Si existen datos de la v1 en `localStorage`, se importan automáticamente la primera vez. No se lee nada directamente de la consola PS5.

---

## 🤝 Contribuir

¡Las contribuciones son bienvenidas!

1. **Fork** del proyecto
2. **Crea** una rama (`git checkout -b feature/NuevaCaracteristica`)
3. **Commit** de tus cambios (`git commit -m 'Agrega NuevaCaracteristica'`)
4. **Push** a la rama (`git push origin feature/NuevaCaracteristica`)
5. **Abre** un Pull Request

### Ideas para contribuir
- 🌍 Internacionalización (i18n)
- 📊 Más estadísticas y gráficos
- 🏆 Sistema de logros
- 📱 PWA instalable / offline
- 🔗 Sincronización con plataformas (Steam, PSN, Xbox)

---

## 📄 Licencia

Este proyecto está bajo la **Licencia MIT**. Ver el archivo `LICENSE` para más detalles.

---

## 👤 Autor

**Andrés Galvis**

---

<div align="center">

**🎮 ¡Hecho con ❤️ para la comunidad gamer! 🕹️**

</div>
