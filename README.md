# Almacén F3 — DOM, MVC, Fetch, JSON-Server y JSDoc

Aplicación web de gestión de productos de un almacén desarrollada con **JavaScript ES Modules** siguiendo el patrón **Modelo-Vista-Controlador (MVC)**, persistencia mediante API REST con **JSON-Server** (`fetch`) y documentación generada con **JSDoc**.

## Estructura del proyecto

- `index.html` — Interfaz principal con formulario validado y tabla dinámica del almacén.
- `index.js` — Punto de entrada de la aplicación, validación del formulario y manejadores de eventos del DOM.
- `model/Product.js` — Clase `Product` que representa un producto del almacén.
- `model/Store.js` — Clase `Store` que gestiona la colección de productos y cálculos de stock/importe.
- `view/view.js` — Clase `View` encargada de actualizar el DOM (filas de la tabla, importe total y mensajes de error).
- `controller/controller.js` — Clase `Controller` que coordina el modelo, la vista y las peticiones al servidor.
- `server/fetch.js` — Funciones asíncronas de comunicación HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) con `json-server`.
- `datos.json` — Base de datos JSON utilizada por `json-server`.
- `jsdoc.json` — Archivo de configuración de JSDoc.
- `docs/` — Documentación web HTML generada automáticamente con JSDoc.

## Ejecución del proyecto

Arrancar el servidor REST y servidor estático en `http://localhost:3000`:

```bash
npm start
```

- Aplicación web: `http://localhost:3000/index.html`
- API REST de productos: `http://localhost:3000/productos`
- Documentación JSDoc: `http://localhost:3000/docs/index.html`

## Generación de la documentación con JSDoc

Para regenerar la documentación web en la carpeta `./docs`:

```bash
npm run docs
```
