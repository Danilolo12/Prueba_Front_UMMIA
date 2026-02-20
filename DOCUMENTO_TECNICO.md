# Documento Tecnico — Prueba Frontend Senior UMMIA

**Autor:** Daniel Ramos
**Fecha:** 2026-02-19

---

## EJERCICIO 2 — Modelado y Arquitectura (25%)

### 1. Propuesta de Single Table Design para OA

UMMIA opera como plataforma multi-tenant donde cada pais es un tenant independiente. El modelado en DynamoDB debe reflejar esta segregacion desde las claves primarias.

#### Estructura de claves propuesta

| Campo | Patron | Ejemplo |
|-------|--------|---------|
| **PK (Partition Key)** | `PAIS#<codigo_pais>` | `PAIS#CL` |
| **SK (Sort Key)** | `OA#<codigo>#V#<version_padded>` | `OA#MAT-1B-01#V#0002` |

**Justificacion:**

- **PK como tenant:** Al usar `PAIS#CL` como PK, todas las queries se ejecutan dentro de una particion especifica del pais. Esto garantiza segregacion de datos a nivel de particion y evita cross-tenant reads accidentales.
- **SK compuesta:** Incluir el `codigo` en la SK permite hacer `begins_with(SK, "OA#MAT-1B-01")` para obtener todas las versiones de un OA. El padding de version (`0002` en vez de `2`) permite ordering natural en DynamoDB ya que ordena strings lexicograficamente.
- **Eficiencia:** Obtener la ultima version ACTIVA de un codigo se resuelve con una Query de la particion + filtro `estado = ACTIVO` + ScanIndexForward=false + Limit=1.

#### Estrategia multi-tenant

```
// Acceso directo a todos los OAs de Chile
PK = "PAIS#CL"  →  devuelve todos los OAs de Chile

// Acceso a todas las versiones de un OA especifico
PK = "PAIS#CL", SK begins_with "OA#MAT-1B-01"  →  devuelve v1, v2, v3...

// Item unico
PK = "PAIS#CL", SK = "OA#MAT-1B-01#V#0002"  →  version 2 exacta
```

El pais se inyecta en cada query desde el contexto de autenticacion (Cognito), **nunca desde el frontend**.

#### GSIs necesarios

| GSI | PK | SK | Uso |
|-----|----|----|-----|
| **GSI1-Asignatura** | `PAIS#<pais>#ASIG#<asignatura>` | `OA#<codigo>#V#<version>` | Filtrar OAs por asignatura dentro de un pais |
| **GSI2-Nivel** | `PAIS#<pais>#NIVEL#<nivel>` | `OA#<codigo>#V#<version>` | Filtrar OAs por nivel dentro de un pais |
| **GSI3-Estado** | `PAIS#<pais>#ESTADO#<estado>` | `updatedAt` | Obtener solo OAs activos, ordenados por fecha de actualizacion |

**Justificacion de cada GSI:**

- **GSI1 y GSI2**: Evitan table scans cuando el usuario filtra por asignatura o nivel. Sin estos GSIs, habria que hacer un Query con FilterExpression, que lee items innecesarios y consume RCU.
- **GSI3**: Permite obtener directamente los OAs activos sin filtrar post-query. La SK como `updatedAt` permite ordenar cronologicamente.

### 2. Estrategia de versionamiento en DynamoDB

La estrategia utiliza la SK como mecanismo de versionamiento natural:

```
PK: PAIS#CL
SK: OA#MAT-1B-01#V#0001  →  version 1 (INACTIVO)
SK: OA#MAT-1B-01#V#0002  →  version 2 (ACTIVO)
SK: OA#MAT-1B-01#V#0003  →  version 3 (borrador, INACTIVO)
```

**Reglas de gestion:**

1. **Crear nueva version:** Insertar un nuevo item con version incrementada. Usar un `ConditionExpression` para evitar conflictos de concurrencia:

   ```
   PutItem con condition: attribute_not_exists(SK)
   ```

2. **Publicar version (activar):** TransactWriteItems que:
   - Actualiza la version anterior ACTIVA → INACTIVO
   - Actualiza la nueva version → ACTIVO
   Esto garantiza atomicidad: siempre hay exactamente una version ACTIVA.
3. **Latest version pointer (opcional):** Mantener un item con SK = `OA#MAT-1B-01#LATEST` que apunta a la version activa actual. Esto evita el query de busqueda de "ultima activa" pero requiere mantener consistencia transaccional.

#### Flujo de actualizacion desde la Interfaz de Usuario (UI)

Aunque el Ejercicio 1 solo solicita un "Formulario de creacion", el flujo de edicion o actualizacion desde la interfaz de usuario se implementaria apoyandose totalmente en este esquema inmutable de versionamiento:

1. **Seleccion para Edicion:** Cuando un usuario intenta "actualizar" un OA de la tabla, no se modifica su registro. En cambio, el formulario de "Nuevo OA" se abre pre-llenado con los datos de esa ultima version activa y su codigo queda bloqueado (no editable).
2. **Post de Actualizacion:** Al enviar el formulario, el cliente simplemente hace una mutacion `CreateOA` con los datos editados pero enviando el mismo `codigo`.
3. **Manejo en Backend:** El backend detecta la colision de codigo, crea automaticamente una copia completa incrementando la version (ej. de v2 a v3), la inserta como ACTIVA, y marca por transaccion la anterior (v2) como INACTIVA.
Esto implica que, desde la UI, **Actualizar y Crear son casi la misma operacion**, simplificando todo el flujo de frontend y garantizando una auditoria historica impecable sin mutar datos.

### 3. Restriccion de acceso por pais usando AppSync (@auth rules)

En un esquema multi-tenant con Cognito, el acceso se controla mediante **grupos de Cognito por pais:**

```graphql
type OA
  @model
  @auth(rules: [
    # Admins globales: acceso total
    { allow: groups, groups: ["ADMIN_GLOBAL"], operations: [create, read, update, delete] }
    # Admins de pais: acceso limitado a su pais via claim dinamico
    { allow: groups, groupsField: "paisGroup", operations: [create, read, update] }
    # Lectores: solo lectura
    { allow: groups, groups: ["LECTORES"], operations: [read] }
  ]) {
  id: ID!
  codigo: String!
  descripcion: String!
  nivel: String!
  asignatura: String!
  pais: String!
  paisGroup: String!  # Valor: "ADMIN_CL", "ADMIN_CO", etc.
  estado: OAEstado!
  version: Int!
  updatedAt: AWSDateTime!
  createdBy: String!
}
```

**Flujo:**

1. El usuario se autentica con Cognito y recibe un token JWT con sus grupos (ej: `["ADMIN_CL"]`).
2. AppSync valida el token y verifica que el grupo del usuario coincida con el `paisGroup` del registro.
3. Un `admin_cl` solo puede crear/leer/editar items donde `paisGroup = "ADMIN_CL"`.
4. Para reads, un **VTL resolver** adicional inyecta automaticamente `pais` desde el claim del token, asegurando que el Query siempre filtre por el pais del usuario:

```velocity
#set($pais = $ctx.identity.claims.get("custom:pais"))
{
  "version": "2017-02-28",
  "operation": "Query",
  "query": {
    "expression": "PK = :pk",
    "expressionValues": { ":pk": { "S": "PAIS#${pais}" } }
  }
}
```

### 4. Riesgos de controlar acceso solo en frontend

Controlar acceso unicamente en el frontend es una vulnerabilidad critica:

1. **Manipulacion del cliente:** Un usuario puede modificar el JavaScript del navegador, alterar requests con herramientas como DevTools o Postman, y enviar queries con `pais` diferente al suyo. El frontend no es un perimetro de seguridad.

2. **Exposicion de datos sensibles:** Si las queries de AppSync no tienen `@auth`, cualquier token valido puede leer datos de otros paises. Un usuario de Chile podria obtener datos de Colombia cambiando el parametro `pais` en la query.

3. **Escalacion de privilegios:** Sin validacion en el backend, un lector podria ejecutar mutations de creacion/eliminacion simplemente enviando la request correcta al endpoint GraphQL.

4. **Auditoria imposible:** Si el backend no valida quien accede a que, no hay logs confiables para auditoria. El frontend puede falsificar cualquier metadato.

5. **Cumplimiento normativo:** En una plataforma educativa multi-tenant con datos de distintos paises, el incumplimiento de segregacion de datos puede violar regulaciones locales de proteccion de datos (ej: GDPR-like en diferentes jurisdicciones).

**Principio:** El frontend valida para UX (feedback rapido), el backend valida para seguridad (nunca confia en el cliente).

---

## EJERCICIO 3 — Escalabilidad y Performance (10%)

### 1. Que haria si hay 100.000 OA por pais?

Con 100K items por pais, la estrategia actual de cargar todo en el frontend no escala. Las medidas serian:

1. **Paginacion server-side obligatoria:** Limitar cada respuesta a 50-100 items. Nunca cargar todos los items en memoria.
2. **Filtrado server-side:** Los filtros por asignatura y nivel deben ejecutarse como Queries en DynamoDB usando los GSIs propuestos — no como FilterExpression post-query. Un FilterExpression sigue consumiendo RCU por cada item leido.
3. **Busqueda full-text:** Para busquedas por descripcion, integrar **Amazon OpenSearch** (ElasticSearch) sincronizado con DynamoDB Streams. DynamoDB no soporta busquedas textuales eficientes.
4. **Virtual scrolling en el frontend:** Usar librerias como `@tanstack/react-virtual` para renderizar solo las filas visibles en el viewport, evitando montar miles de nodos DOM.
5. **Pre-computar "ultima version activa":** Mantener un item con SK = `OA#<codigo>#LATEST` que se actualiza atomicamente con TransactWriteItems cada vez que se publica una version. Esto elimina la necesidad de filtrar versiones en cada lectura.

### 2. Como optimizaria consultas en DynamoDB?

1. **Proyecciones (ProjectionExpression):** Solo retornar los atributos necesarios para el listado. El formulario de detalle puede hacer un GetItem completo cuando el usuario navega.
2. **GSIs con proyecciones proyectadas:** Configurar los GSIs para incluir solo los atributos necesarios (KEYS_ONLY o INCLUDE), reduciendo tamano del indice y costo de RCU.
3. **Sparse indexes:** Si la mayoria de OAs estan ACTIVOS, el GSI3 por estado es eficiente (indice disperso donde solo se indexan items con el atributo presente).
4. **Batch operations:** Para pre-cargar datos de multiples codigos, usar `BatchGetItem` (hasta 100 items por batch) en lugar de queries individuales.
5. **PartiQL para queries complejas:** Evaluar si PartiQL puede simplificar queries multi-condicion sin perder eficiencia.
6. **Hot partition mitigation:** Si un pais tiene mucho mas trafico que otros (ej: CL), considerar una estrategia de sharding donde `PK = PAIS#CL#SHARD#<N>` distribuye la carga entre multiples particiones.

### 3. Donde implementaria caching?

El caching debe implementarse en multiples capas:

| Capa | Tecnologia | TTL | Que cachear |
|------|-----------|-----|-------------|
| **DynamoDB** | DAX (DynamoDB Accelerator) | 5min | Reads de items individuales y queries frecuentes |
| **API/AppSync** | AppSync Response Cache | 1-5min | Resultados de la query `listOA` por pais (datos que no cambian frecuentemente) |
| **Frontend** | React Query / TanStack Query | 30s-2min | Respuestas de la API con stale-while-revalidate |
| **CDN** | CloudFront | 1min | Assets estaticos y responses de API publica |

**Invalidacion:**

- Usar DynamoDB Streams + Lambda para invalidar cache en DAX/AppSync cuando un OA se actualiza.
- En el frontend, React Query maneja invalidacion automatica con `queryKey` y `refetchOnMount/refetchOnFocus`.
- Para optimistic updates, React Query soporta `onMutate/onError/onSettled` para sincronizar cache local.

### 4. Que herramientas usaria para detectar re-renders innecesarios?

1. **React DevTools Profiler:** Herramienta nativa para grabar sesiones de renderizado, identificar componentes que re-renderizan frecuentemente, y medir tiempos de commit.
2. **`React.memo()` + `useMemo()`/`useCallback()`:** Ya implementados en el proyecto. `memo()` previene re-renders cuando las props no cambian; `useMemo()` memoiza calculos costosos (como la deduplicacion de OAs); `useCallback()` estabiliza referencias de funciones.
3. **React Compiler (React 19+):** El compilador automatiza la memoizacion, detectando dependencias y generando `memo/useMemo/useCallback` en tiempo de compilacion.
4. **Performance API del navegador:** `performance.mark()` y `performance.measure()` para medir tiempos de operaciones criticas (ej: deduplicacion de 100K items).
5. **Lighthouse / Web Vitals:** Monitoreo continuo de metricas como LCP, INP, y CLS para detectar regresiones de performance en CI/CD.

**Estrategia aplicada en este proyecto:**

- Todos los componentes de presentacion estan envueltos en `React.memo()`.
- Los datos derivados (`activeItems`, `filteredItems`, `filterOptions`) se computan con `useMemo()`.
- Los event handlers se estabilizan con `useCallback()`.
- El hook `useOA` usa `useRef` para race condition prevention (no causa re-renders).
- La deduplicacion con `Map` es O(n), optima para procesamiento en el cliente.
- Link del repositorio: <https://github.com/Danilolo12/Prueba_Front_UMMIA>
