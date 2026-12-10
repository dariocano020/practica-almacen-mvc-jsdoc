/**
 * @file Módulo de acceso a datos mediante `fetch` contra la API REST de `json-server`.
 * @author Darío Caño Molina
 */

/**
 * URL base del recurso `productos` en `json-server`.
 * @constant {string}
 */
const API_URL = "http://localhost:3000/productos"

/**
 * Obtiene la lista completa de productos almacenados en el servidor (`GET /productos`).
 * @async
 * @returns {Promise<Array<DatosProducto>>} Promesa que resuelve con el array de productos del servidor.
 * @throws {Error} Si la respuesta HTTP no es satisfactoria (`!respuesta.ok`).
 */
export async function getProductos() {
    const respuesta = await fetch(API_URL)
    if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status} al obtener los productos`)
    }
    return await respuesta.json()
}

/**
 * Envía un nuevo producto al servidor para darlo de alta (`POST /productos`).
 * @async
 * @param {DatosProducto} producto - Datos del nuevo producto a crear.
 * @returns {Promise<Response>} Respuesta HTTP del servidor con el producto creado.
 */
export async function addProducto(producto) {
    const respuesta = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(producto)
    })
    return respuesta
}

/**
 * Reemplaza todos los datos de un producto existente en el servidor (`PUT /productos/:id`).
 * @async
 * @param {(number|string)} id - Identificador del producto a modificar.
 * @param {DatosProducto} producto - Nuevos datos completos del producto.
 * @returns {Promise<Response>} Respuesta HTTP del servidor.
 */
export async function updateProducto(id, producto) {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(producto)
    })
    return respuesta
}

/**
 * Actualiza parcialmente únicamente las unidades en stock de un producto (`PATCH /productos/:id`).
 * @async
 * @param {(number|string)} id - Identificador del producto.
 * @param {number} units - Nuevo número total de unidades.
 * @returns {Promise<Response>} Respuesta HTTP del servidor.
 */
export async function patchUnidades(id, units) {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            units: units
        })
    })
    return respuesta
}

/**
 * Elimina un producto del servidor por su identificador (`DELETE /productos/:id`).
 * @async
 * @param {(number|string)} id - Identificador del producto a eliminar.
 * @returns {Promise<Response>} Respuesta HTTP del servidor.
 */
export async function deleteProducto(id) {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    })
    return respuesta
}
