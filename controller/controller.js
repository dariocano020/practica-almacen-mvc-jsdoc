/**
 * @file Controlador MVC que coordina el modelo ({@link Store}), la vista ({@link View}) y las peticiones a `json-server`.
 * @author Darío Caño Molina
 */

import { View } from "../view/view.js"
import { Store } from "../model/Store.js"
import { getProductos, addProducto, updateProducto, patchUnidades, deleteProducto } from "../server/fetch.js"

/**
 * Controlador principal de la aplicación Almacén.
 * @class
 */
export class Controller {

    /**
     * Inicializa el almacén con ID `1`, la vista asociada y pinta el importe inicial.
     */
    constructor() {
        /**
         * Instancia del modelo de almacén.
         * @type {Store}
         */
        this.store = new Store(1)

        /**
         * Instancia de la vista del DOM.
         * @type {View}
         */
        this.view = new View()

        this.view.renderStoreImport(this.store.totalImport())
    }

    /**
     * Carga los productos iniciales desde la API REST y los añade al modelo y a la vista.
     * @async
     * @returns {Promise<void>}
     */
    async loadProduct() {
        try {
            const productos = await getProductos()
            for (let prod of productos) {
                this.addProductToStore(prod)
            }
        } catch (error) {
            console.error("Error al cargar productos:", error)
            this.view.renderErrorMessage("No se pudieron cargar los productos del servidor (http://localhost:3000/productos). Asegúrate de que json-server esté en ejecución.")
        }
    }

    /**
     * Alias asíncrono de {@link Controller#loadProduct} para cargar todos los productos del servidor.
     * @async
     * @returns {Promise<void>}
     */
    async loadProducts() {
        return this.loadProduct()
    }

    /**
     * Añade un producto localmente al modelo {@link Store} y actualiza la tabla y el importe en {@link View}.
     * @param {DatosProducto} productData - Datos del producto a registrar en memoria y pintar.
     * @returns {Product} Instancia del producto añadido.
     */
    addProductToStore({ name, price, units, cod, id }) {
        const uds = Number(units) || 0
        const newProd = this.store.addProduct(name, Number(price), uds, cod, id)
        this.view.renderNewProduct(newProd)
        this.view.renderStoreImport(this.store.totalImport())
        return newProd
    }

    /**
     * Da de alta un nuevo producto en el servidor (`POST`) y, si tiene éxito, lo añade al almacén y a la vista.
     * @async
     * @param {DatosProducto} productData - Datos del producto procedentes del formulario.
     * @returns {Promise<(Product|null)>} El producto creado o `null` si ocurre un error.
     */
    async createProductInServer(productData) {
        try {
            const res = await addProducto(productData)
            if (!res.ok) {
                this.view.renderErrorMessage("Error al guardar el producto en el servidor")
                return null
            }
            const prodCreado = await res.json()
            return this.addProductToStore(prodCreado)
        } catch (error) {
            console.error("Error al añadir producto:", error)
            this.view.renderErrorMessage("No se pudo conectar con el servidor para añadir el producto")
            return null
        }
    }

    /**
     * Actualiza un producto existente en el servidor (`PUT`) y sincroniza los cambios en el modelo y la vista.
     * @async
     * @param {(number|string)} productId - Identificador del producto a editar.
     * @param {DatosProducto} productData - Nuevos valores del producto.
     * @returns {Promise<(Product|null)>} El producto actualizado o `null` si ocurre un error.
     */
    async updateProductInServer(productId, productData) {
        const id = Number.isNaN(Number(productId)) ? productId : Number(productId)
        try {
            const res = await updateProducto(id, { id, ...productData })
            if (!res.ok) {
                this.view.renderErrorMessage("Error al actualizar el producto en el servidor")
                return null
            }
            const prodActualizado = await res.json()
            return this.changeProductInStore(prodActualizado)
        } catch (error) {
            console.error("Error al actualizar producto:", error)
            this.view.renderErrorMessage("No se pudo conectar con el servidor para modificar el producto")
            return null
        }
    }

    /**
     * Incrementa o decrementa en el servidor (`PATCH`) las unidades de un producto y actualiza la interfaz.
     * @async
     * @param {(number|string)} productId - Identificador del producto.
     * @param {number} amount - Variación de unidades (por ejemplo, `1` o `-1`).
     * @returns {Promise<(Product|null)>} El producto con el nuevo stock o `null` si no es válido o falla la petición.
     */
    async patchProductStockInServer(productId, amount) {
        const id = Number.isNaN(Number(productId)) ? productId : Number(productId)
        const prod = this.store.findProduct(id)
        if (!prod) {
            this.view.renderErrorMessage("No se ha encontrado el producto")
            return null
        }

        const newUnits = prod.getUnits + Number(amount)
        if (newUnits < 0) {
            return null
        }

        try {
            const res = await patchUnidades(id, newUnits)
            if (!res.ok) {
                this.view.renderErrorMessage("Error al actualizar el stock en el servidor")
                return null
            }
            return this.changeProductStock({ productId: id, amount: Number(amount) })
        } catch (error) {
            console.error("Error al cambiar stock:", error)
            this.view.renderErrorMessage("No se pudo conectar con el servidor para actualizar las unidades")
            return null
        }
    }

    /**
     * Solicita confirmación al usuario (doble confirmación si hay stock), elimina el producto en el servidor (`DELETE`)
     * y lo borra del modelo y de la tabla.
     * @async
     * @param {(number|string)} productId - Identificador del producto a eliminar.
     * @returns {Promise<boolean>} `true` si el producto fue eliminado, `false` si se canceló o hubo error.
     */
    async deleteProductFromStore(productId) {
        const id = Number.isNaN(Number(productId)) ? productId : Number(productId)
        const productToDelete = this.store.findProduct(id)

        if (!productToDelete) {
            this.view.renderErrorMessage('No se ha encontrado ningún producto asociado con el ID de producto introducido')
            return false
        }

        const firstConfirm = window.confirm(`Se va a proceder a la eliminación del producto: ${productToDelete.getId} - ${productToDelete.getName}. ¿Desea continuar? `)
        if (!firstConfirm) {
            return false
        }

        if (productToDelete.getUnits > 0) {
            const secondConfirm = window.confirm(`El producto ${productToDelete.getId} tiene ${productToDelete.getUnits} unidades en el almacén. Si continúa con la operación, desaparecerán también las unidades. ¿Confirma la eliminación del producto?`)
            if (!secondConfirm) {
                return false
            }
        }

        try {
            const res = await deleteProducto(id)

            if (res.ok) {
                this.store.delProduct(id)
                this.view.renderDelProduct(id)
                this.view.renderStoreImport(this.store.totalImport())
                return true
            } else {
                this.view.renderErrorMessage('Error al eliminar el producto en el servidor')
                return false
            }
        } catch (error) {
            this.view.renderErrorMessage('No se pudo conectar con el servidor para eliminar el producto')
            return false
        }
    }

    /**
     * Modifica localmente el stock de un producto en {@link Store} y refresca su fila e importe total en {@link View}.
     * @param {Object} params - Parámetros de modificación de stock.
     * @param {(number|string)} params.productId - Identificador del producto.
     * @param {number} params.amount - Cantidad de unidades a sumar o restar.
     * @returns {(Product|null)} El producto actualizado o `null` si la operación no es válida.
     */
    changeProductStock({ productId, amount }) {
        const id = Number.isNaN(Number(productId)) ? productId : Number(productId)
        const units = Number(amount)
        const updatedProduct = this.store.changeProductUnits(id, units)

        if (updatedProduct) {
            this.view.renderChangeStock(updatedProduct)
            this.view.renderStoreImport(this.store.totalImport())
            return updatedProduct
        }
        return null
    }

    /**
     * Modifica localmente los datos de un producto en {@link Store} y actualiza su fila e importe total en {@link View}.
     * @param {DatosProducto} productData - Objeto con el `id` y los campos actualizados del producto.
     * @returns {(Product|null)} El producto editado o `null` si no se encontró.
     */
    changeProductInStore(productData) {
        const updated = this.store.changeProduct(productData)
        if (updated) {
            this.view.renderEditProduct(updated)
            this.view.renderStoreImport(this.store.totalImport())
            return updated
        }
        return null
    }
}
