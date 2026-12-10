/**
 * @file Modelo de negocio que define la clase {@link Store} encargada de gestionar los productos del almacén.
 * @author Darío Caño Molina
 */

import { Product } from "./Product.js"

/**
 * Objeto con los datos de un producto recibido del formulario o de la API REST.
 * @typedef {Object} DatosProducto
 * @property {(number|string)} [id] - Identificador del producto.
 * @property {(number|string)} [productId] - Identificador alternativo del producto.
 * @property {string} [cod] - Código del producto (formato AAA-0000).
 * @property {string} name - Nombre del producto.
 * @property {number} price - Precio unitario del producto.
 * @property {number} units - Cantidad de unidades en stock.
 */

/**
 * Gestiona la colección de productos de un almacén y sus operaciones de negocio.
 * @class
 */
export class Store {

    /**
     * Identificador del almacén.
     * @type {number}
     */
    id = 0

    /**
     * Lista de productos registrados en el almacén.
     * @type {Array<Product>}
     */
    products = []

    /**
     * Último identificador numérico asignado automáticamente.
     * @type {number}
     */
    lastProductId = 0

    /**
     * Crea una nueva instancia de {@link Store}.
     * @param {number} id - Identificador único del almacén.
     */
    constructor(id) {
        this.id = id
        this.products = []
        this.lastProductId = 0
    }

    /**
     * Obtiene el identificador del almacén.
     * @returns {number} Identificador del almacén.
     */
    get getId() {
        return this.id
    }

    /**
     * Obtiene el listado completo de productos del almacén.
     * @returns {Array<Product>} Array de instancias {@link Product}.
     */
    get getProducts() {
        return this.products
    }

    /**
     * Modifica el identificador del almacén.
     * @param {number} id - Nuevo identificador.
     */
    set setId(id) {
        this.id = id
    }

    /**
     * Busca un producto en el almacén por su identificador.
     * @param {(number|string)} productId - Identificador del producto a buscar.
     * @returns {(Product|undefined)} El producto encontrado o `undefined` si no existe.
     */
    findProduct(productId) {
        return this.products.find(product => String(product.id) === String(productId))
    }

    /**
     * Crea un nuevo {@link Product} y lo añade a la lista del almacén.
     * @param {string} name - Nombre del producto.
     * @param {number} price - Precio unitario.
     * @param {number} [units=0] - Unidades iniciales.
     * @param {string} [cod=''] - Código del producto.
     * @param {(number|string|null)} [id=null] - Identificador opcional asignado por el servidor.
     * @returns {Product} La instancia de producto recién añadida.
     */
    addProduct(name, price, units = 0, cod = '', id = null) {
        let nuevoId
        if (id !== null && id !== undefined && id !== '') {
            const numId = Number(id)
            if (!Number.isNaN(numId)) {
                nuevoId = numId
                if (numId > this.lastProductId) {
                    this.lastProductId = numId
                }
            } else {
                nuevoId = id
            }
        } else {
            nuevoId = ++this.lastProductId
        }

        const newProduct = new Product(nuevoId, name, price, units, cod)
        this.products.push(newProduct)
        return newProduct
    }

    /**
     * Elimina un producto del almacén a partir de su identificador.
     * @param {(number|string)} productId - Identificador del producto a eliminar.
     * @returns {(Array<Product>|null)} Array con el producto eliminado o `null` si no se encontró.
     */
    delProduct(productId) {
        const index = this.products.findIndex(p => String(p.id) === String(productId))
        if (index !== -1) {
            return this.products.splice(index, 1)
        }
        return null
    }

    /**
     * Modifica las unidades en stock de un producto existente.
     * @param {(number|string)} productId - Identificador del producto.
     * @param {number} amount - Cantidad a incrementar o decrementar.
     * @returns {(Product|null)} El producto actualizado o `null` si no existe o el stock sería negativo.
     */
    changeProductUnits(productId, amount) {
        const productToChange = this.findProduct(productId)
        if (productToChange && productToChange.changeUnits(amount)) {
            return productToChange
        }
        return null
    }

    /**
     * Actualiza los campos de un producto existente en el almacén.
     * @param {DatosProducto} productData - Objeto con el `id` y las propiedades a modificar.
     * @returns {(Product|null)} El producto modificado o `null` si no existe.
     */
    changeProduct(productData) {
        const rawId = productData.id ?? productData.productId
        const prod = this.findProduct(rawId)
        if (prod) {
            if (productData.cod !== undefined) prod.cod = productData.cod
            if (productData.name !== undefined) prod.name = productData.name
            if (productData.price !== undefined) prod.price = Number(productData.price)
            if (productData.units !== undefined) prod.units = Number(productData.units)
            return prod
        }
        return null
    }

    /**
     * Calcula el importe económico total de todos los productos del almacén con 2 decimales.
     * @returns {string} Importe total formateado con dos decimales.
     */
    totalImport() {
        return this.products.reduce((sum, product) => sum + product.productImport(), 0).toFixed(2)
    }

    /**
     * Filtra los productos cuyo stock es inferior al número de unidades indicado.
     * @param {number} numUnits - Umbral de unidades.
     * @returns {Array<Product>} Productos con menos unidades que `numUnits`.
     */
    underStock(numUnits) {
        return this.products.filter(product => product.units < numUnits)
    }

    /**
     * Devuelve una copia de los productos ordenada de mayor a menor número de unidades.
     * @returns {Array<Product>} Array de productos ordenado por stock descendente.
     */
    orderByUnits() {
        const arrayOrderByUnits = [...this.products]
        return arrayOrderByUnits.sort((prod1, prod2) => prod2.getUnits - prod1.getUnits)
    }

    /**
     * Devuelve una copia de los productos ordenada alfabéticamente por nombre.
     * @returns {Array<Product>} Array de productos ordenado alfabéticamente.
     */
    orderByName() {
        const arrayOrderByName = [...this.products]
        return arrayOrderByName.sort((prod1, prod2) => prod1.getName.localeCompare(prod2.getName))
    }
}
