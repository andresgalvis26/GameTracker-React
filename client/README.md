# Game Tracker — Cliente

Frontend de **Game Tracker**, una aplicación React + Vite + TailwindCSS para gestionar y hacer seguimiento de una colección de videojuegos.

La documentación completa (características, API REST, modelo de datos e integración de IA) está en el [README principal](../README.md).

## Requisitos

- Node.js 18 o superior
- Una API REST accesible mediante `VITE_API_URL`

## Configuración

Crea `client/.env` con la URL de la API:

```env
VITE_API_URL=https://localhost:7213/api
```

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo con HMR en `http://localhost:5173` |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Previsualiza el build de producción |
| `npm run lint` | Ejecuta ESLint |
| `npm run test` | Ejecuta las pruebas con Vitest |
| `npm run test:watch` | Pruebas en modo observador |

## Estructura

```text
src/
├── components/   # UI: tarjetas, filtros, formularios, modales, estadísticas
├── constants/    # Estados, plataformas, géneros, portadas y presets de IA
├── hooks/        # Estado y lógica reutilizable (juegos, filtros, tema, meta)
├── services/     # Cliente Axios y llamadas a la API de IA
└── utils/        # Búsqueda normalizada y exportación/importación de datos
```

## Temas y UI

- El tema claro/oscuro se controla con `data-theme` en `<html>` y el hook `useTheme`.
- Los overrides del modo claro viven en `src/index.css`; los colores `text-always-*` se reservan para overlays, imágenes y elementos sobre fondos oscuros.
- Los chips y badges usan fondos neutros con borde definido para mantener contraste en ambos temas.
- En la tarjeta, un juego **Completado** muestra una cinta diagonal `COMPLETADO` sobre la portada y oculta el chip de estado para evitar información duplicada.
