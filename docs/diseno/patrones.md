# Patrones de diseño y principios SOLID — AgroValle Connect

Documento del taller de la Sesión 9 (Sprint 2). Describe el patrón comportamental implementado, el problema de
negocio que resuelve, su diagrama de clases y la evidencia de los cinco principios SOLID en el código.

## 1. Patrón comportamental: Observer

### Problema de negocio

Cuando un agricultor publica una cosecha (HU-02) deben ocurrir varias cosas: dejar constancia en la base de datos
para la trazabilidad y avisar al agricultor. Si `ProductoServiceImpl` llamara directamente a cada una de esas
acciones, quedaría acoplado a todas ellas, y agregar una nueva (por ejemplo, actualizar el catálogo de búsqueda de
HU-04 o avisar por WhatsApp) obligaría a modificar y volver a probar el servicio.

### Solución

El servicio publica un único evento, `CosechaPublicadaEvent`, con `ApplicationEventPublisher` de Spring. Cada
interesado es un suscriptor independiente que escucha ese evento. El servicio no conoce a sus suscriptores ni
cuántos existen.

| Rol del patrón | Clase |
|----------------|-------|
| Sujeto (quien publica) | `ProductoServiceImpl`, mediante `ApplicationEventPublisher` |
| Evento | `CosechaPublicadaEvent` (registro inmutable con datos simples, sin entidades) |
| Observador 1 | `AuditoriaCosechaListener` (`@EventListener`): guarda un `RegistroAuditoria` |
| Observador 2 | `NotificacionProductorListener` (`@TransactionalEventListener`): avisa al agricultor |

### Diagrama de clases

```mermaid
classDiagram
    class ProductoService {
        <<interface>>
        +publicar(correo, request) ProductoResponse
    }
    class ProductoServiceImpl
    class ApplicationEventPublisher {
        <<interface>>
        +publishEvent(evento)
    }
    class CosechaPublicadaEvent {
        <<record>>
        productoId
        agricultorId
        correoAgricultor
        tipo
        cantidadKg
        municipio
        ocurridoEn
    }
    class AuditoriaCosechaListener {
        +registrar(evento)
    }
    class NotificacionProductorListener {
        +notificar(evento)
    }
    class Notificador {
        <<interface>>
        +notificar(destinatario, mensaje)
    }
    class NotificadorLog
    class PerfilUsuario {
        <<abstract>>
        +getNombreVisible() String
    }
    class Agricultor
    class CompradorComercial

    ProductoService <|.. ProductoServiceImpl
    ProductoServiceImpl --> ApplicationEventPublisher : publica
    ProductoServiceImpl ..> CosechaPublicadaEvent : crea
    AuditoriaCosechaListener ..> CosechaPublicadaEvent : escucha
    NotificacionProductorListener ..> CosechaPublicadaEvent : escucha
    NotificacionProductorListener --> Notificador
    Notificador <|.. NotificadorLog
    Notificador ..> PerfilUsuario
    PerfilUsuario <|-- Agricultor
    PerfilUsuario <|-- CompradorComercial
```

### Semántica transaccional

- **Auditoría (`@EventListener`):** se ejecuta dentro de la transacción de la publicación. Si falla, se revierte
  también la cosecha, así que nunca existe una publicación sin rastro.
- **Notificación (`@TransactionalEventListener`, fase `AFTER_COMMIT`):** se ejecuta solo si la transacción se
  confirmó. Si la publicación se revierte, no se avisa al agricultor.

### Cómo agregar un observador nuevo

1. Crear una clase `@Component` con un método anotado con `@EventListener` que reciba `CosechaPublicadaEvent`.
2. No se modifica `ProductoServiceImpl` ni ningún observador existente.

### Pruebas que lo validan

| Prueba | Qué verifica |
|--------|--------------|
| `ProductoServiceTest` | El servicio emite exactamente un evento con los datos de la cosecha, y ninguno si la finca no es válida. |
| `AuditoriaCosechaListenerTest` | El suscriptor de auditoría guarda el registro con la acción, el usuario y el detalle correctos. |
| `NotificacionProductorListenerTest` | El suscriptor notifica al agricultor y no hace nada si el agricultor no existe. |
| `ProductoApiTest` | De extremo a extremo: `201`, evento publicado (`@RecordApplicationEvents`) y registro de auditoría persistido. |
| `NotificacionDespachoListenerTest` | Al programar un despacho (HU-14) se avisa al comprador con la orden, el origen, la fecha y el flete. |
| `DespachoApiTest` | `POST /api/v1/despachos` publica exactamente un `DespachoProgramadoEvent`, y ninguno si la orden no está alistada. |

### Segundo sujeto: `DespachoProgramadoEvent` (HU-14)

`DespachoServiceImpl` publica el evento al programar la ruta de una orden alistada.
`NotificacionDespachoListener` lo escucha en fase `AFTER_COMMIT` y avisa al comprador por el mismo `Notificador`.
El caso de uso no sabe que existe una notificación: son las "notificaciones desacopladas de despacho" que pide la
especificación.

## 2. Principios SOLID

| Principio | Cómo se aplica | Dónde verlo |
|-----------|----------------|-------------|
| **S**RP | Cada capa tiene una sola responsabilidad: los controladores solo traducen HTTP, los servicios aplican las reglas, los repositorios acceden a datos. Cada suscriptor hace una sola cosa. | `controller/`, `service/impl/`, `repository/`, `listener/` |
| **O**CP | Se agregan comportamientos nuevos sin modificar código probado: un canal de notificación nuevo es otra implementación de `Notificador`; un observador nuevo es otro `@Component`; una tarifa de flete nueva es otra `EstrategiaFlete`. | `Notificador`, `listener/`, `flete/` |
| **L**SP | `Agricultor` y `CompradorComercial` sustituyen a `PerfilUsuario` sin romper su contrato. `Notificador` acepta cualquier `PerfilUsuario`. | `model/PerfilUsuario`, `PerfilUsuarioContratoTest` |
| **I**SP | Interfaces pequeñas y específicas: un repositorio por entidad, una interfaz de servicio por caso de uso y un `Notificador` con un solo método. | `repository/`, `service/`, `notificacion/` |
| **D**IP | Los servicios dependen de interfaces (`AgricultorService`, `ApplicationEventPublisher`, `Notificador`) y reciben sus dependencias por constructor. | `service/impl/*ServiceImpl` |

### Contrato de `PerfilUsuario` (LSP)

- `getNombreVisible()` nunca devuelve un texto vacío en un perfil completo.
- Los subtipos no agregan precondiciones a las operaciones heredadas (teléfono, usuario asociado).
- La superclase es una `@MappedSuperclass`: los campos comunes viven en la tabla de cada subtipo, sin tabla adicional
  ni cambios en el esquema existente.

## 3. Patrón comportamental: Strategy

### Problema de negocio

El costo de llevar una carga a Cali no se calcula igual desde todos los municipios (HU-14). Desde el área
metropolitana manda el viaje y no el peso; desde el resto del valle geográfico el peso pesa tanto como la distancia; y
desde la ladera de las cordilleras las vías terciarias encarecen todo. Un `if` por municipio dentro del servicio de
despachos mezclaría la regla de negocio con la logística, y cada tarifa nueva obligaría a modificar código probado.

### Solución

```mermaid
classDiagram
    direction LR
    class EstrategiaFlete {
        <<interface>>
        +zona() ZonaDespacho
        +calcular(pesoKg) BigDecimal
    }
    class TarifaPlanaMetropolitana
    class TarifaPorPesoRegional
    class TarifaCordillera
    class CalculadoraFlete {
        -Map estrategiasPorZona
        +cotizar(municipio, pesoKg) FleteCotizado
    }
    class ZonificacionValle {
        +zonaDe(municipio) ZonaDespacho
    }
    class DespachoServiceImpl
    EstrategiaFlete <|.. TarifaPlanaMetropolitana
    EstrategiaFlete <|.. TarifaPorPesoRegional
    EstrategiaFlete <|.. TarifaCordillera
    CalculadoraFlete o-- EstrategiaFlete : elige en ejecución
    CalculadoraFlete --> ZonificacionValle
    DespachoServiceImpl --> CalculadoraFlete
```

| Zona | Municipios | Estrategia | Fórmula (COP, tarifa de referencia) |
|------|-----------|------------|-------------------------------------|
| `METROPOLITANA` | Cali, Jamundí, Yumbo, Palmira, Candelaria | `TarifaPlanaMetropolitana` | 90.000 hasta 1.000 kg; 60 por kg adicional |
| `REGIONAL` | Resto del valle geográfico (Buga, Tuluá, Cartago, Zarzal…) | `TarifaPorPesoRegional` | 150.000 + 180 por kg |
| `CORDILLERA` | Dagua, La Cumbre, Calima, Restrepo, Buenaventura, El Cairo, El Águila, Argelia, Versalles, El Dovio, Trujillo, Sevilla, Caicedonia | `TarifaCordillera` | (200.000 + 250 por kg) × 1,20 por vía terciaria |

- **Contexto:** `CalculadoraFlete` recibe por constructor todas las implementaciones de `EstrategiaFlete` que
  Spring encuentra, las indexa por zona y, en cada cotización, delega en la que corresponde al municipio de origen.
- **Abierto/cerrado:** una zona nueva es otra clase `@Component`; ni el servicio ni las tarifas existentes cambian.
- **Falla temprana:** si una zona queda sin estrategia o dos la reclaman, la aplicación no arranca. El error aparece
  al desplegar, no en medio de un despacho.

### Dónde se usa

- `POST /api/v1/despachos` (agricultor): programa la ruta de una orden `ALISTADA`, guarda el flete con la zona y la
  estrategia aplicadas y pasa la orden a `EN_DESPACHO`.
- `GET /api/v1/despachos/cotizacion?municipio=Dagua&kg=100` (público): permite ver en vivo que el mismo peso cuesta
  distinto según el municipio.

### Pruebas que lo validan

| Prueba | Qué verifica |
|--------|--------------|
| `CalculadoraFleteTest` | La fórmula de cada estrategia, la elección por municipio (con y sin tildes) y que el contexto no arranque incompleto o con zonas repetidas. |
| `DespachoApiTest` | De extremo a extremo: despacho `201` con flete de cordillera, orden en `EN_DESPACHO`, y `400`/`403`/`404`/`409` en los casos inválidos. |
