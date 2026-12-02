# Colección de Postman: demo de producción

`AgroValle-Connect-demo.postman_collection.json` es el cliente consumidor de la API (§1 de la especificación:
"cliente HTTP / Postman") y el guion de la demo en vivo. Recorre, en el orden de la sustentación:

| Carpeta | Qué demuestra |
|---------|---------------|
| 0. Servicio | `GET /api/v1/estado` en 200 (y despierta la instancia de Render) |
| 1. Registro y login JWT | HU-01, HU-07, HU-06 y un 401 sin token |
| 2. Publicación de cosecha | HU-08, HU-02 con `CosechaPublicadaEvent` (Observer) |
| 3. Catálogo, filtros y precios | HU-04 por municipio y categoría, HU-09, HU-03 precio promedio |
| 4. Compra y orden | HU-10 reserva, HU-11 carrito, HU-12 orden (Factory), HU-13 alistamiento |
| 5. Despacho | Cotización por municipio (Strategy) y HU-14 con `DespachoProgramadoEvent` (Observer) |

## Uso

1. En Postman: **Import** → este archivo.
2. **Run collection** (o ejecutar las peticiones en orden). Cada petición trae pruebas que verifican el código
   HTTP y guardan en variables de la colección los tokens, `fincaId`, `productoId` y `numeroOrden`.
3. Para apuntar a una copia local, cambie la variable `baseUrl` a `http://localhost:8080`.

La primera petición genera datos únicos para la corrida (correos `@agrovalle.test`, documento, NIT y una contraseña
aleatoria), así que la colección se puede repetir sin choques y el repositorio no guarda ninguna contraseña.

**Antes de sustentar:** el plan gratuito de Render duerme la instancia y la primera respuesta puede tardar hasta
dos minutos. Ejecute `0.1 Estado del servicio` unos minutos antes de empezar.
