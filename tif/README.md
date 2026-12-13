# Trabajo Integrador Final (TIF) - API REST & Web App en Spring Boot

Aplicación web integral desarrollada con **Spring Boot** (Java 25) y **MySQL**, estructurada bajo una arquitectura por capas desacopladas (**Controller**, **Service**, **Model/Entidades**, **Repository** y **DTOs**). Expone una API JSON completa con operaciones CRUD sobre 3 entidades principales (`Producto`, `Cliente`, `Venta`), valida reglas de negocio distribuidas estratégicamente y ofrece una interfaz gráfica web para su uso y pruebas directas.

---

# Capa Backend (`tif/`)

## 1. Arquitectura por Capas y Componentes

El proyecto sigue las mejores prácticas de diseño de software empresarial:

1. **Controller (`ar.edu.centro8.daw.tif.controller`)**:
   - `ProductoController`: Expone endpoints `/api/productos`.
   - `ClienteController`: Expone endpoints `/api/clientes`.
   - `VentaController`: Expone endpoints `/api/ventas`.
   - Todos los endpoints validan entradas con `@Valid` y devuelven códigos HTTP REST (`200 OK`, `201 CREATED`, `204 NO CONTENT`, `400 BAD REQUEST`, `404 NOT FOUND`).

2. **DTOs (`ar.edu.centro8.daw.tif.dto`)**:
   - Desacoplan el modelo de persistencia del contrato de transporte expuesto en la API.
   - Request DTOs: `ProductoRequestDTO`, `ClienteRequestDTO`, `VentaRequestDTO`.
   - Response DTOs: `ProductoResponseDTO`, `ClienteResponseDTO`, `VentaResponseDTO`.

3. **Service (`ar.edu.centro8.daw.tif.service`)**:
   - `ProductoService`, `ClienteService`, `VentaService`.
   - Contienen la lógica de orquestación, gestión de transacciones (`@Transactional`) y mapeo entre DTOs y entidades.

4. **Model / Entidades (`ar.edu.centro8.daw.tif.model`)**:
   - `Producto`: `id`, `nombre`, `descripcion`, `categoria`, `marca`, `imagen`, `precio`, `stock`.
   - `Cliente`: Id, nombre, apellido, dni, email, telefono.
   - `Venta`: Id, relacion con Cliente, relacion con Producto, cantidad, medioPago, precioUnitario, descuentoAplicado, total, fecha.

5. **Repository (`ar.edu.centro8.daw.tif.repository`)**:
   - `ProductoRepository`, `ClienteRepository`, `VentaRepository` extendiendo `JpaRepository`.
   - `VentaRepository` utiliza `@EntityGraph` para evitar problemas de consultas N+1 sobre cliente y producto.

6. **Manejo Global de Excepciones (`ar.edu.centro8.daw.tif.exception`)**:
   - `GlobalExceptionHandler` con `@RestControllerAdvice` estandariza todas las respuestas de error bajo el DTO `ErrorResponseDTO`.

7. **Capa Web Front-End (`src/main/resources/static/index.html`)**:
   - Interfaz web responsiva con tabs para gestionar visualmente Productos, Clientes y Ventas interactuando en vivo con la API.

---

## 2. Reglas de Negocio Implementadas

El sistema implementa de forma explícita las 4 reglas solicitadas:

| Nivel / Capa | Ubicación Exacta | Descripción de la Regla |
| :--- | :--- | :--- |
| **RequestDTO** | `VentaRequestDTO.isCantidadValidaParaMedioPago()` | Para operaciones con medio de pago **`EFECTIVO`**, la cantidad máxima permitida por venta es de **20 unidades**. Si se supera, Bean Validation rechaza la petición con `400 Bad Request`. |
| **ResponseDTO** | `ProductoResponseDTO.calcularEstadoStock()` | Calcula dinámicamente el estado del inventario para la respuesta JSON: `SIN_STOCK` (stock &le; 0), `STOCK_BAJO` (stock &le; 5) o `DISPONIBLE` (stock > 5). |
| **Dominio (Model)** | `Producto.descontarStock(int cantidad)` | Garantiza la invariante del modelo de que el stock nunca sea negativo. Lanza `BusinessRuleException` si la cantidad solicitada supera las existencias disponibles o si la cantidad es &le; 0. |
| **Capa Service** | `VentaService.calcularDescuentoPorVolumen()` | Única regla en la capa de servicios: si una venta es de **10 o más unidades**, se aplica automáticamente un **10% de descuento por volumen** sobre el subtotal de la compra. |

---

## 3. Requisitos y Configuración de Base de Datos (MySQL)

En `src/main/resources/application.properties` se encuentra configurada la conexión a MySQL:

```properties
spring.application.name=tif
server.port=8080

# Configuracion de MySQL
spring.datasource.url=jdbc:mysql://localhost:3306/tif_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=America/Argentina/Buenos_Aires&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD:root}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# Configuracion de JPA / Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.open-in-view=false
```

> **Nota:** La base de datos `tif_db` se crea automáticamente gracias al parámetro `createDatabaseIfNotExist=true`. Si su contraseña de MySQL es distinta a `root`, puede definir la variable de entorno `DB_PASSWORD=su_password` o editar el archivo.

---

## 4. Paso a Paso de Construcción del Proyecto

1. **Análisis del esqueleto inicial**:
   - Inspección del `pom.xml`, dependencias de Spring Boot y estructura de paquetes (`ar.edu.centro8.daw.tif`).
2. **Configuración de Dependencias y Build**:
   - Se agregó `spring-boot-starter-validation` para el soporte de anotaciones como `@Valid`, `@NotBlank`, `@Min`, `@AssertTrue`.
   - Se configuró H2 en `scope: test` con `src/test/resources/application.properties` para permitir la ejecución autónoma de pruebas unitarias y de integración sin depender del servidor MySQL levantado.
3. **Definición del Modelo de Datos (Dominio)**:
   - Creación de las entidades JPA `Producto`, `Cliente` y `Venta` con mapeos relacionales, validaciones de columnas y la regla de dominio `Producto.descontarStock()`.
4. **Implementación de Repositorios**:
   - Definición de interfaces `ProductoRepository`, `ClienteRepository` y `VentaRepository` basadas en Spring Data JPA con `@EntityGraph`.
5. **Creación de Excepciones Personalizadas y Handler Global**:
   - `BusinessRuleException`, `ResourceNotFoundException`, `ErrorResponseDTO` y `@RestControllerAdvice` en `GlobalExceptionHandler`.
6. **Diseño de los DTOs con Reglas de Entrada y Salida**:
   - `ProductoRequestDTO`, `ProductoResponseDTO` (con cálculo de `estadoStock`).
   - `ClienteRequestDTO`, `ClienteResponseDTO`.
   - `VentaRequestDTO` (con regla `@AssertTrue` de tope de 20 unidades en EFECTIVO) y `VentaResponseDTO`.
7. **Desarrollo de la Lógica de Negocio (Service Layer)**:
   - `ProductoService` y `ClienteService` para operaciones CRUD completas.
   - `VentaService` con orquestación transaccional, descuento de stock delegando al dominio y la regla de negocio del 10% de descuento por compras de 10+ unidades.
8. **Exposición de la API REST (Controllers)**:
   - `ProductoController`, `ClienteController` y `VentaController` con todos los verbos HTTP: `GET` (listar y por id), `POST` (crear), `PUT` (actualizar) y `DELETE` (eliminar).
9. **Desarrollo del Front-End Web**:
   - `src/main/resources/static/index.html` con interfaz visual completa en HTML5/CSS3/Vanilla JS conectada a `http://localhost:8080/api`.
10. **Generación de Pruebas Automatizadas y Colección Bruno**:
    - Pruebas de integración JUnit 5 verificando exhaustivamente las 4 reglas de negocio.
    - Colección de Bruno en la carpeta `bruno/` sin variables de entorno (`http://localhost:8080`).

---

## 5. Endpoints de la API REST

### Productos (`/api/productos`)
- `GET http://localhost:8080/api/productos` - Listar todos los productos.
- `GET http://localhost:8080/api/productos/{id}` - Obtener un producto por ID.
- `POST http://localhost:8080/api/productos` - Crear nuevo producto.
- `PUT http://localhost:8080/api/productos/{id}` - Actualizar producto existente.
- `DELETE http://localhost:8080/api/productos/{id}` - Eliminar producto.

### Clientes (`/api/clientes`)
- `GET http://localhost:8080/api/clientes` - Listar todos los clientes.
- `GET http://localhost:8080/api/clientes/{id}` - Obtener un cliente por ID.
- `POST http://localhost:8080/api/clientes` - Registrar nuevo cliente.
- `PUT http://localhost:8080/api/clientes/{id}` - Actualizar datos del cliente.
- `DELETE http://localhost:8080/api/clientes/{id}` - Eliminar cliente.

### Ventas (`/api/ventas`)
- `GET http://localhost:8080/api/ventas` - Listar historial de ventas.
- `GET http://localhost:8080/api/ventas/{id}` - Obtener venta por ID.
- `POST http://localhost:8080/api/ventas` - Registrar nueva venta.
- `PUT http://localhost:8080/api/ventas/{id}` - Modificar venta existente.
- `DELETE http://localhost:8080/api/ventas/{id}` - Eliminar venta (restaura el stock del producto).

---

## 6. Pruebas con Bruno

La carpeta `bruno/` contiene la colección completa lista para importar en el cliente [Bruno](https://www.usebruno.com/). No utiliza variables de entorno ni `baseUrl`, sino URLs directas con `http://localhost:8080`:

```
bruno/
├── bruno.json
├── Productos/
│   ├── 01 - Listar Productos.bru
│   ├── 02 - Crear Producto.bru
│   ├── 03 - Obtener Producto por ID.bru
│   ├── 04 - Actualizar Producto.bru
│   └── 05 - Eliminar Producto.bru
├── Clientes/
│   ├── 01 - Listar Clientes.bru
│   ├── 02 - Crear Cliente.bru
│   ├── 03 - Obtener Cliente por ID.bru
│   ├── 04 - Actualizar Cliente.bru
│   └── 05 - Eliminar Cliente.bru
└── Ventas/
    ├── 01 - Listar Ventas.bru
    ├── 02 - Crear Venta (Normal).bru
    ├── 03 - Crear Venta Con Descuento Vol.bru
    ├── 04 - Crear Venta Error Efectivo Mayor 20.bru
    ├── 05 - Obtener Venta por ID.bru
    ├── 06 - Actualizar Venta.bru
    └── 07 - Eliminar Venta.bru
```

---

## 7. Compilación, Pruebas y Ejecución

### Ejecutar pruebas automatizadas:
```powershell
./mvnw test
```

### Iniciar la aplicación:
```powershell
./mvnw spring-boot:run
```

Una vez iniciada la aplicación, acceda desde su navegador web a:
- **Interfaz Web**: [http://localhost:8080](http://localhost:8080)
- **API Base**: [http://localhost:8080/api](http://localhost:8080/api)

---

# Capa Frontend (`frontend/`) — Tienda Evolve

## 8. Componentes y Lenguajes Utilizados

El frontend de **Evolve** (e-commerce de electrónicos) está construido con las siguientes tecnologías, lenguajes y componentes:

- **Lenguajes y Estilos**:
  - **HTML5 / JSX**: Estructura semántica de páginas y componentes en React (`src/app/layout.js`, `src/app/**/page.js`).
  - **CSS3 + Tailwind CSS 4**: Hojas de estilo globales (`src/app/globals.css`) y clases utilitarias para el diseño responsivo en tonos oscuros (`zinc-950`, `zinc-900`, `zinc-800`).
  - **JavaScript (ES6+)**: Lógica de interfaz, filtrado dinámico, manejo de estado y consumo asíncrono de APIs.
- **Framework y Librerías**:
  - **Next.js 16 (App Router)**: Enrutamiento, renderizado de páginas y Route Handlers (`/api/*`) que actúan como proxy y endpoints propios.
  - **React 19**: Construcción de la interfaz basada en componentes y manejo de estado global con Context API (`src/context/StoreContext.js`).
  - **Axios (`axios`)**: Cliente HTTP configurado en `src/lib/apiAxios.js` para consumir productos, ventas y clientes del backend Spring Boot.
  - **Fetch API nativa (`fetch()`)**: Cliente HTTP nativo en `src/lib/apiFetch.js` para autenticación y gestión de consultas de clientes.
- **Componentes Reutilizables (`frontend/src/components/`)**:
  - `Navbar.js`: Barra de navegación unificada en español con marca **Evolve**, buscador global, **Productos**, **Contacto**, **Carrito** (visible en todas las secciones), **Iniciar sesión / Registrarse** y botón **Admin** (visible solo para administradores, apunta a `/admin`).
  - `Footer.js`: Pie de página con iconos de redes sociales placeholder (sin redirección) y leyenda `"Evolve todos los derechos reservados"`.
  - `ContactModal.js`: Popup activado desde **Contacto** para enviar consultas de clientes hacia la sección **Consultas**.
  - `AuthModal.js`: Modal de inicio de sesión y registro de usuarios.
  - `ProductVisual.js`: Ilustraciones SVG por categoría cuando un producto no tiene imagen cargada.

---

## 9. Arquitectura por Capas del Frontend

1. **Capa de Presentación / Páginas (`frontend/src/app/`)**:
   - **Inicio (`src/app/page.js`)**: Banner de publicidad placeholder y **6 carruseles interactivos** que redirigen al catálogo filtrado por sección (`netbooks`, `celulares`, `consolas`, `perifericos`, `electronicos`, `videojuegos`).
   - **Catálogo (`src/app/catalogo/page.js`)**: Búsqueda por texto, ordenamiento (*Novedades*, *Precio: menor a mayor*, *Precio: mayor a menor*), tarjetas con espacio para foto (`imagen`), nombre y precio, rango de precios dinámico (ajustado automáticamente al precio máximo de los productos cargados) y **filtro dinámico de marcas/plataformas** según la categoría seleccionada.
   - **Carrito (`src/app/carrito/page.js`)**: Control de cantidades, cálculo de descuento por volumen (10% en 10+ unidades), selector de medio de pago (validando el límite de 20 unidades en `EFECTIVO`) y confirmación de compra.
   - **Administración (`/admin` en `src/app/admin/page.js`)**: Panel exclusivo para administradores dividido en **2 secciones**:
     1. **Ventas y Consultas**: Vista en dos columnas (**Registro de Ventas** y **Consultas de Clientes**) con indicadores de estado (**Verde** = Concretada, **Amarillo** = Pendiente, **Rojo** = Cancelada) y cambio de estado de consultas.
     2. **Administración de Productos**: Catálogo moderable para crear (`+ Nuevo Producto` con URL o subida de imagen), editar atributos (`nombre`, `categoria`, `marca`, `precio`, `stock`, `descripcion`, `imagen`) y eliminar productos existentes (`POST`, `PUT`, `DELETE` hacia `/api/productos`).

2. **Capa de Estado Global (`frontend/src/context/StoreContext.js`)**:
   - Administra la sesión de usuario/administrador, el carrito de compras, productos/ventas locales y notificaciones toast persistiendo en `localStorage`.

3. **Capa de Consumo de APIs (`frontend/src/lib/` y `frontend/src/app/api/`)**:
   - **Axios (`src/lib/apiAxios.js`)**: Consume `/api/backend/productos`, `/api/backend/ventas` y `/api/backend/clientes` a través del proxy Next.js (`src/app/api/backend/[...path]/route.js` -> `http://localhost:8080/api`). Si el backend no está encendido, utiliza `src/lib/catalogData.js` y `localStorage` como respaldo.
   - **Fetch nativo (`src/lib/apiFetch.js`)**: Consume `/api/consultas` (`GET`, `POST`, `PATCH` en `src/app/api/consultas/route.js`) y `/api/auth` (`POST` en `src/app/api/auth/route.js`).

---

## 10. Credenciales de Administrador y Cómo Modificarlas

### Credenciales por defecto
- **Usuario:** `admin`
- **Contraseña:** `root`

### Cómo modificar las credenciales del administrador
1. **Mediante variables de entorno (recomendado)** creando `frontend/.env.local`:
   ```env
   ADMIN_USERNAME=nuevo_admin
   ADMIN_PASSWORD=nueva_clave_segura
   ADMIN_CREATION_KEY=CLAVE_SECRETA_ADMIN
   ```
2. **Directamente en el código**: editando `DEFAULT_ADMIN_USER` y `DEFAULT_ADMIN_PASSWORD` en `frontend/src/app/api/auth/route.js`.

### Cómo crear un nuevo Administrador
El endpoint `POST /api/auth` permite registrar nuevos administradores enviando `action: "register"` junto con `createAdminKey` (por defecto `EVOLVE-ADMIN-2026` o el valor de `ADMIN_CREATION_KEY`):

```json
{
  "action": "register",
  "username": "admin2",
  "password": "mi_password",
  "nombre": "Segundo Administrador",
  "email": "admin2@evolve.com",
  "createAdminKey": "EVOLVE-ADMIN-2026"
}
```

También se pueden agregar administradores iniciales en el `Map` `registeredUsers` dentro de `frontend/src/app/api/auth/route.js`.

---

## 11. Ejecución del Frontend

```powershell
cd frontend
npm install
npm run dev
```

Una vez iniciado, accedé desde el navegador a [http://localhost:3000](http://localhost:3000).
