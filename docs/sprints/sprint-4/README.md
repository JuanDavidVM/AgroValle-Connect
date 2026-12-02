# Sprint 4 (cierre)

Incremento final antes de la entrega del 3 de diciembre de 2026.

## Esquema gestionado con Flyway

El esquema de la base dejó de crearse a mano: Flyway lo aplica al arrancar desde
`src/main/resources/db/migration/`, y Hibernate solo lo valida (`ddl-auto: validate`).

| Migración | Contenido |
|-----------|-----------|
| `V1__esquema_inicial.sql` | Esquema base (ya aplicado en Supabase; no se renombra). |
| `V2__mensajes_sobre_oferta.sql` | Mensajes sobre una oferta (HU-05). |
| `V3__eliminar_tabla_huerfana_usuarios.sql` | Retiro de la tabla `usuarios` huérfana. |
| `V4__corregir_columnas_heredadas_de_perfiles.sql` | Retiro de las columnas heredadas de los perfiles. |
| `V5__despachos_y_estado_en_despacho.sql` | Tabla `despachos` y estado `EN_DESPACHO` (llega con HU-14). |

## Endpoint de estado y perfil de producción

- `GET /api/v1/estado` es público y responde 200 si la aplicación arrancó con Flyway aplicado y el esquema validado.
  El pipeline de CD lo usa para verificar cada despliegue.
- El servicio en Render corre con el perfil `prod` (`application-prod.yml`); `staging` se conserva como alias.
  La decisión de plataforma está en
  [ADR-001](../../architecture-decisions/ADR-001-despliegue-produccion-paas.md).

## Historias de usuario cerradas

- **HU-03, precios regionales:** `GET /api/v1/precios/promedio` calcula el precio promedio regional por producto.
- **HU-14, ruta de despacho:** `GET /api/v1/despachos/cotizacion` cotiza el flete por municipio con el patrón
  Strategy y `POST /api/v1/despachos` programa el despacho de una orden. El patrón está documentado en
  [`patrones.md`](../../diseno/patrones.md) y [`arquitectura-mvc-gof.md`](../../diseno/arquitectura-mvc-gof.md).

Criterios de terminado: [`docs/dod.md`](../../dod.md). Backlog: [`product-backlog-bdd.md`](../../requirements/product-backlog-bdd.md).
