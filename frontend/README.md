# AgroValle Connect · cliente web

Interfaz web (React 18 + Vite) que consume la API REST de AgroValle Connect. Cada llamada de
[`src/api.js`](src/api.js) corresponde 1:1 a un endpoint y usa los DTO JSON tal como los entrega el backend.

## Pantallas

| Ruta | Pantalla | Historias | Acceso |
|------|----------|-----------|--------|
| `/` | Catálogo con filtros por municipio y categoría | HU-04 | Público |
| `/oferta/:id` | Detalle de la oferta, referencia de precio y compra (reserva + carrito) | HU-09, HU-03, HU-10, HU-11 | Público; comprar exige cuenta de comprador |
| `/precios` | Precio promedio regional por producto | HU-03 | Público |
| `/registro`, `/ingresar` | Registro de agricultor o comprador e inicio de sesión con JWT | HU-01, HU-07, HU-06 | Público |
| `/carrito` | Carrito con subtotal por agricultor y emisión de órdenes | HU-11, HU-12 | Comprador |
| `/ordenes` | Mis órdenes; el agricultor confirma el alistamiento y programa el despacho con cotización de flete | HU-13, HU-14 | Comprador y agricultor |
| `/panel` | Mis fincas, mis ofertas y publicación de cosechas | HU-08, HU-02 | Agricultor |

## Imágenes de producto

La API no guarda fotos de producto, así que cada tarjeta muestra la imagen de su **categoría**
([`ImagenCategoria.jsx`](src/componentes/ImagenCategoria.jsx)). Por defecto es una ilustración con el
color de la categoría. Para usar una foto real:

1. Copie la imagen en `frontend/public/categorias/`, por ejemplo `cafe.webp` (recomendado: 800×500, WebP).
2. Regístrela en `FOTOS_CATEGORIA` de [`src/catalogos.js`](src/catalogos.js): `'Café': '/categorias/cafe.webp'`.

Use solo imágenes propias o con licencia que permita su uso.

## Desarrollo local

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

Por defecto el cliente apunta a la API de producción. Para otra API, copie `.env.example` como `.env`
y cambie `VITE_API_URL`. La API acepta peticiones de `http://localhost:5173` (variable `CORS_ORIGINS` en Render).

## Despliegue en Vercel

- **Root Directory:** `frontend` (el repositorio también contiene el backend).
- **Framework:** Vite. Build `npm run build`, salida `dist`. `vercel.json` reescribe todas las rutas a
  `index.html` para que el enrutador del cliente funcione al recargar.
- **Variable de entorno:** `VITE_API_URL=https://agrovalle-connect-1.onrender.com`.
- **CORS:** agregue el dominio de Vercel a `CORS_ORIGINS` en Render, separado por coma, por ejemplo
  `http://localhost:5173,https://agrovalle-connect.vercel.app`. Sin ese paso el navegador bloquea las peticiones.
