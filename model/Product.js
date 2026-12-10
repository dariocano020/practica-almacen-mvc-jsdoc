/**
 * @file Modelo de datos que define la clase {@link Product} de un almacén.
 * @author Darío Caño Molina
 */

/**
 * Representa un producto individual dentro del almacén.
 * @class
 */
export class Product {

    /**
     * Identificador único del producto.
     * @type {(number|string)}
     */
    id = 0

    /**
     * Nombre descriptivo del producto.
     * @type {string}
     */
    name = ''

    /**
     * Precio unitario del producto en euros.
     * @type {number}
     */
    price = 0

    /**
     * Unidades disponibles en stock.
     * @type {number}
     */
    units = 0

    /**
     * Código de referencia del producto (formato AAA-0000).
     * @type {string}
     */
    cod = ''

    /**
     * Crea una nueva instancia de {@link Product}.
     * @param {(number|string)} [id=0] - Identificador del producto.
     * @param {string} [name=''] - Nombre del producto.
     * @param {number} [price=0] - Precio por unidad.
     * @param {number} [units=0] - Unidades iniciales en stock.
     * @param {string} [cod=''] - Código del producto.
     */
    constructor(id = 0, name = '', price = 0, units = 0, cod = '') {
        this.id = id
        this.name = name
        this.price = price
        this.units = Number(units) || 0
        this.cod = cod
    }

    /**
     * Obtiene el identificador del producto.
     * @returns {(number|string)} Identificador del producto.
     */
    get getId() {
        return this.id
    }

    /**
     * Obtiene el código del producto.
     * @returns {string} Código del producto.
     */
    get getCod() {
        return this.cod
    }

    /**
     * Obtiene el nombre del producto.
     * @returns {string} Nombre del producto.
     */
    get getName() {
        return this.name
    }

    /**
     * Obtiene el precio unitario del producto.
     * @returns {number} Precio unitario.
     */
    get getPrice() {
        return this.price
    }

    /**
     * Obtiene las unidades en stock del producto.
     * @returns {number} Número de unidades actuales.
     */
    get getUnits() {
        return this.units
    }

    /**
     * Establece el identificador del producto.
     * @param {(number|string)} [id=0] - Nuevo identificador.
     */
    set setId(id = 0) {
        this.id = id
    }

    /**
     * Establece el código del producto.
     * @param {string} [cod=''] - Nuevo código.
     */
    set setCod(cod = '') {
        this.cod = cod
    }

    /**
     * Establece el nombre del producto.
     * @param {string} [name=''] - Nuevo nombre.
     */
    set setName(name = '') {
        this.name = name
    }

    /**
     * Establece el precio unitario del producto.
     * @param {number} [price=0] - Nuevo precio unitario.
     */
    set setPrice(price = 0) {
        this.price = price
    }

    /**
     * Establece las unidades en stock del producto.
     * @param {number} [units=0] - Nuevo número de unidades.
     */
    set setUnits(units = 0) {
        this.units = units
    }

    /**
     * Suma o resta unidades al stock del producto, impidiendo que quede en negativo.
     * @param {number} [units=0] - Cantidad de unidades a sumar (o restar si es negativa).
     * @returns {boolean} `true` si se pudo actualizar el stock, `false` si resultaría negativo.
     */
    changeUnits(units = 0) {
        const nuevoStock = this.units + units

        if (nuevoStock < 0) {
            return false
        }

        this.units = nuevoStock
        return true
    }

    /**
     * Calcula el importe total del stock de este producto (`precio * unidades`).
     * @returns {number} Importe total del producto.
     */
    productImport() {
        return this.price * this.units
    }

    /**
     * Devuelve una representación textual formateada del producto.
     * @returns {string} Resumen con nombre, unidades, precio unitario e importe total.
     */
    toString() {
        return `${this.name} (${this.units}): ${this.price.toFixed(2)} €/u => ${this.productImport().toFixed(2)} €`
    }
}
