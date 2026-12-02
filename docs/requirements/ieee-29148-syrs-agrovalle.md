# Especificación de requisitos de HU-01 según ISO/IEC/IEEE 29148:2018

**Historia de origen:** HU-01 — Registro de Agricultores · **Prioridad:** Must Have · **Estimación:** 5 Story Points (BACKLOG)
**Estado:** implementada en el Sprint 1 · **Proyecto:** AgroValle Connect · **Documento:** `docs/requirements/ieee-29148-syrs-agrovalle.md`

## 1. Introducción

### 1.1 Propósito
Este documento especifica de forma prescriptiva y verificable el requisito de registrar agricultores en AgroValle
Connect, y lo contrasta con la historia de usuario ágil con escenarios BDD (Given-When-Then) que la origina.

### 1.2 Alcance
Cubre el registro público de un agricultor: la creación de su cuenta de acceso y de su perfil asociado a un municipio
del Valle del Cauca. No cubre el inicio de sesión (HU-06) ni el registro de fincas (HU-08).

### 1.3 Definiciones

| Término | Definición |
|---------|------------|
| Agricultor | Persona que ofrece cosechas en la plataforma. |
| Cuenta de acceso | Registro `usuario` con correo, contraseña cifrada y rol. |
| Perfil | Registro `agricultores` con los datos del titular. |
| Catálogo de municipios | Los 42 municipios del Valle del Cauca (tabla `municipios`). |

### 1.4 Partes interesadas

| Parte interesada | Interés |
|------------------|---------|
| Agricultor | Poder registrarse y ofrecer sus productos directamente. |
| Product Owner | Que el registro cumpla el valor de negocio de la plataforma. |
| Equipo de desarrollo y QA | Requisitos sin ambigüedad y verificables. |

## 2. Requisitos funcionales

Formato de cada requisito: identificador, enunciado normativo («El sistema deberá…»), justificación, método de
verificación y estado.

| ID | Enunciado | Justificación | Verificación | Estado |
|----|-----------|---------------|--------------|--------|
| REQ-AGR-001 | El sistema deberá permitir a un visitante sin sesión registrarse como agricultor mediante `POST /api/v1/agricultores`. | Punto de entrada del agricultor a la plataforma. | Prueba | Implementado |
| REQ-AGR-002 | El sistema deberá exigir nombre completo (máximo 120 caracteres), documento (6 a 12 dígitos), correo electrónico válido (máximo 150 caracteres), teléfono (7 a 15 dígitos, con «+» opcional), municipio y contraseña, y rechazar con `400 Bad Request` y el detalle por campo la solicitud que incumpla alguna regla de formato. | Garantizar datos completos y consistentes. | Prueba | Implementado |
| REQ-AGR-003 | El sistema deberá exigir que la contraseña tenga entre 8 y 72 caracteres. | Evitar contraseñas triviales y respetar el límite del algoritmo de cifrado. | Prueba | Implementado |
| REQ-AGR-004 | El sistema deberá rechazar con `409 Conflict` el registro de un documento de identidad ya registrado. | Un agricultor no puede tener dos perfiles. | Prueba | Implementado |
| REQ-AGR-005 | El sistema deberá rechazar con `409 Conflict` el registro de un correo electrónico ya registrado, sin distinguir mayúsculas. | El correo identifica la cuenta de acceso. | Prueba | Implementado |
| REQ-AGR-006 | El sistema deberá aceptar únicamente un municipio perteneciente al catálogo del Valle del Cauca, ignorando mayúsculas y tildes, y responder `400 Bad Request` en caso contrario. | Dar trazabilidad del origen de la oferta. | Prueba | Implementado |
| REQ-AGR-007 | El sistema deberá crear la cuenta de acceso con el rol `AGRICULTOR` y asociarla al perfil registrado. | El rol determina los permisos posteriores (fincas y productos). | Prueba e inspección | Implementado |
| REQ-AGR-008 | El sistema deberá responder `201 Created` con el identificador del agricultor y sus datos de perfil. | Confirmar el registro al cliente. | Prueba | Implementado |

## 3. Requisitos no funcionales

| ID | Enunciado | Atributo (ISO/IEC 25010) | Verificación | Estado |
|----|-----------|--------------------------|--------------|--------|
| REQ-AGR-NF01 | El sistema deberá almacenar la contraseña únicamente cifrada con BCrypt. | Seguridad (confidencialidad) | Prueba e inspección (`SecurityConfig` usa `BCryptPasswordEncoder`) | Implementado |
| REQ-AGR-NF02 | El sistema no deberá devolver la contraseña ni su hash en ninguna respuesta. | Seguridad (confidencialidad) | Prueba | Implementado |
| REQ-AGR-NF03 | El sistema deberá crear la cuenta de acceso y el perfil en una sola transacción: si alguno falla, no se guarda ninguno. | Fiabilidad (integridad) | Inspección (`@Transactional`) | Implementado |
| REQ-AGR-NF04 | El sistema deberá persistir los datos en PostgreSQL con restricciones de unicidad y llaves foráneas. | Fiabilidad (integridad) | Inspección de `schema.sql` y de las entidades | Implementado |
| REQ-AGR-NF05 | Los errores deberán tener un formato JSON uniforme con marca de tiempo, estado, mensaje, ruta y detalle por campo. | Usabilidad de la API | Prueba | Implementado |

## 4. Interfaz externa

**Solicitud:** `POST /api/v1/agricultores` · `Content-Type: application/json` · sin autenticación.

| Campo | Tipo | Regla |
|-------|------|-------|
| `nombreCompleto` | texto | Obligatorio, máximo 120 caracteres. |
| `documento` | texto | Obligatorio; entre 6 y 12 dígitos; único. |
| `correo` | texto | Obligatorio; correo válido, máximo 150 caracteres; único. |
| `telefono` | texto | Obligatorio; entre 7 y 15 dígitos, con «+» inicial opcional. |
| `municipio` | texto | Obligatorio; debe pertenecer al catálogo del Valle. |
| `contrasena` | texto | Obligatorio; entre 8 y 72 caracteres. |

**Respuestas:**

| Estado | Condición |
|--------|-----------|
| `201 Created` | Registro exitoso; incluye `id`, datos del perfil y `fechaRegistro`. |
| `400 Bad Request` | Datos inválidos, campos faltantes, cuerpo ilegible o municipio fuera del catálogo. |
| `409 Conflict` | Documento o correo ya registrados. |

## 5. Restricciones y supuestos

- El correo se normaliza a minúsculas antes de guardarse.
- El municipio se resuelve contra el catálogo y se guarda como llave foránea (`id_municipio`).
- El registro de compradores sigue una especificación análoga (HU-07) y no forma parte de este documento.

## 6. Matriz de trazabilidad requisito → pruebas

| Requisito | Pruebas que lo verifican |
|-----------|--------------------------|
| REQ-AGR-001, REQ-AGR-008 | `AgricultorApiTest.registrar_datosValidos_devuelve201YPersiste`, `AgricultorServiceTest.registrar_datosValidos_persisteYDevuelveRespuesta` |
| REQ-AGR-002, REQ-AGR-003, REQ-AGR-NF05 | `AgricultorApiTest.registrar_datosInvalidos_devuelve400ConDetalle`, `AgricultorApiTest.registrar_camposFaltantes_devuelve400` |
| REQ-AGR-004 | `AgricultorApiTest.registrar_documentoDuplicado_devuelve409`, `AgricultorServiceTest.registrar_documentoDuplicado_lanzaConflicto` |
| REQ-AGR-005 | `AgricultorApiTest.registrar_correoDuplicado_devuelve409`, `AgricultorServiceTest.registrar_correoDuplicado_lanzaConflictoYNoGuarda` |
| REQ-AGR-006 | `AgricultorApiTest.registrar_municipioFueraDelCatalogo_devuelve400`, `AgricultorApiTest.registrar_municipioSinTildesNiMayusculas_seNormalizaAlNombreOficial`, `CatalogoServiceTest` |
| REQ-AGR-007 | `AgricultorServiceTest.registrar_datosValidos_persisteYDevuelveRespuesta` y `AuthApiTest.login_credencialesValidas_devuelveJwt` (el rol `AGRICULTOR` viaja en el token) |
| REQ-AGR-NF01 | `AuthApiTest.contrasena_seGuardaConHash_noEnTextoPlano` (el hash guardado empieza por `$2`, formato BCrypt, y difiere de la contraseña) |
| REQ-AGR-NF02 | `AgricultorApiTest.registrar_datosValidos_devuelve201YPersiste` (verifica que no aparezcan `contrasena` ni `passwordHash`) |

## 7. Matriz comparativa: ISO/IEC/IEEE 29148 frente a historia de usuario con BDD

| Criterio de ingeniería | Especificación formal IEEE 29148 (SyRS) | Historia de usuario ágil con BDD | Cómo se vio en HU-01 |
|------------------------|------------------------------------------|----------------------------------|----------------------|
| Propósito y enfoque | Documentación prescriptiva, exhaustiva e inmutable para acuerdos contractuales. | Carta de conversación ágil, ejecutable y enfocada en el valor continuo del usuario. | La historia basta para empezar a construir; este documento fija el contrato exacto (campos, estados HTTP, restricciones). |
| Sintaxis y estructura | Cláusulas normativas numeradas («El sistema deberá…»). | «Como [rol] quiero [acción] para [beneficio]» más escenarios Given-When-Then. | De la historia salieron 3 frases; de la especificación salieron 8 requisitos funcionales y 5 no funcionales. |
| Validación y pruebas | Matriz de trazabilidad entre requisitos y casos de prueba. | Especificación ejecutable, traducible directamente a métodos `@Test` en JUnit 5. | Cada cláusula BDD se convirtió en una prueba automatizada; la matriz de la sección 6 conecta ambos mundos. |
| Gestión del cambio | Comités formales de control de cambios y revisiones rígidas. | Refinamiento continuo del backlog al inicio de cada Sprint, a cargo del Product Owner. | Al implementar, el contrato cambió (endpoint y nombres de campo); en un proceso formal habría requerido un cambio aprobado, en el ágil se resolvió en el Sprint. |
| Ambigüedad | Baja: cada requisito es atómico y verificable. | Media: el escenario cubre el camino principal y deja huecos (duplicados, formatos). | Los casos de documento duplicado, correo duplicado y municipio inválido no estaban en el BDD y salieron al formalizar. |
| Costo y velocidad | Alto: más tiempo de redacción y revisión. | Bajo: la conversación y la prueba sustituyen parte del documento. | El equipo entregó HU-01 en el Sprint 1 sin este documento; formalizarla después reveló los requisitos no funcionales. |

**Conclusión.** Ambos enfoques se complementan: el BDD acelera la construcción y deja pruebas ejecutables, y la
especificación formal obliga a explicitar lo que la conversación dejó implícito (unicidad, seguridad de la
contraseña, atomicidad). Para un proyecto con un cliente contractual convendría la segunda; para un equipo que
descubre el producto Sprint a Sprint, el BDD aporta más valor por menos esfuerzo.

## 8. Escenario BDD original frente a la implementación

**Escenario del BACKLOG (HU-01).**
*Given* un usuario no registrado ingresa al endpoint de registro; *When* envía nombre, ubicación y cédula válida
(numérica, entre 6 y 10 dígitos, no existente); *Then* el sistema responde `201 Created`, retorna el identificador
generado y persiste el registro con la contraseña cifrada.

**Diferencias con lo implementado** (conviene reflejarlas en el BACKLOG al refinarlo):

| BACKLOG | Implementación |
|---------|----------------|
| `POST /api/v1/auth/register` | `POST /api/v1/agricultores` |
| `nombre`, `ubicacion_valle`, `cedula` | `nombreCompleto`, `municipio`, `documento` |
| No incluye correo ni teléfono | `correo` (identifica la cuenta) y `telefono` |
| Cédula de 6 a 10 dígitos | Documento de 6 a 12 dígitos, único |
