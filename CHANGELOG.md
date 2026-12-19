# Changelog

Todos los cambios notables de GameTracker se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [SemVer](https://semver.org/lang/es/).

## [1.1.0] - 2026-12-19

### Añadido

- Ordenamiento de juegos por disco en Almacenamiento: estado/nombre o peso (mayor ↔ menor) con flechas de dirección.
- Badge **Más pesado** sobre el juego de mayor tamaño de cada disco.

## [1.0.0] - 2026-12-19

### Añadido

- Módulo **Almacenamiento** para discos y juegos de PlayStation (SSD interno PS5, SSD NVMe externo y HDD externo PS4), conectado a la API por usuario.
- Tablas `VIVERO_storage_drives` y `VIVERO_storage_games` con migración, validaciones, relaciones y borrado en cascada.
- API `/api/storage`: discos, juegos, discos por defecto e importación única de la versión legacy en `localStorage`.
- Identidad visual renovada: logo claro/oscuro, favicon, íconos PWA y maskable.
- Selector de modelos de IA con búsqueda, filtros Gratis/Pago, contadores y estado de conexión por proveedor.
- Diagramas de arquitectura en `docs/` (Excalidraw + SVG + PNG).
- Lanzador `gametracker` para Linux/macOS.
- Versionado visible en la interfaz y endpoint `GET /api/version`.
- Resumen de Almacenamiento integrado en Estadísticas cuando existen discos/juegos registrados.

### Cambiado

- Branding unificado como **GameTracker**.
- Estadísticas y colección optimizadas para scroll fluido (sin `backdrop-filter` en tarjetas repetidas).
- Configuración de IA desacoplada del estado global de la app y persistencia con debounce.
- Los modelos de IA se invalidan al cambiar de proveedor o credenciales.
- Navegación reordenada: Mi colección → Almacenamiento → Estadísticas.
- Listas de juegos por disco con altura máxima y scroll interno.
- Los formularios de Almacenamiento usan el selector propio de la app en lugar de selects nativos.

### Corregido

- Importación de datos legacy de Almacenamiento al contrato correcto del backend.
- Rendimiento al abrir el modal de IA y al escribir en sus campos.
- Conteos y listas de modelos de IA obsoletos tras cambiar de proveedor.
- Textos duplicados de nombres de disco y limpieza de assets sin uso.
