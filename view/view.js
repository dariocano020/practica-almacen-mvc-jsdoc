/**
 * @file Vista encargada de manipular el DOM para mostrar los productos, importes y alertas de error.
 * @author Darío Caño Molina
 */

/**
 * Gestiona la representación visual del almacén en la página HTML.
 * @class
 */
export class View {

    /**
     * Inicializa las referencias a los contenedores principales del DOM (`#messages`, `#total` y `#store tbody`).
     */
    constructor() {
        /**
         * Contenedor de mensajes y alertas para el usuario.
         * @type {HTMLElement}
         */
        this.msg = document.getElementById('messages')

        /**
         * Elemento donde se muestra el importe total del almacén.
         * @type {HTMLElement}
         */
        this.total = document.getElementById('total')

        /**
         * Cuerpo (`<tbody>`) de la tabla de productos.
         * @type {HTMLTableSectionElement}
         */
        this.table = document.getElementById('store').getElementsByTagName('tbody')[0]
    }

    /**
     * Inserta una nueva fila al final de la tabla HTML con los datos del producto y sus botones de acción.
     * @param {Product} prod - Instancia del producto a renderizar.
     */
    renderNewProduct(prod) {
        let newRow = this.table.insertRow()
        newRow.setAttribute('id', prod.getId)
        newRow.insertCell().textContent = prod.getId
        newRow.insertCell().textContent = prod.getName
        newRow.insertCell().textContent = prod.getUnits
        newRow.insertCell().textContent = Number(prod.getPrice).toFixed(2) + " €"
        newRow.insertCell().textContent = prod.productImport().toFixed(2) + " €"

        const actionsCell = newRow.insertCell()
        actionsCell.className = "actions-cell"
        actionsCell.innerHTML = `
            <button type="button" class="action-btn" data-action="up" title="Aumentar">⬆️</button>
            <button type="button" class="action-btn btn-down" data-action="down" title="Disminuir" ${prod.getUnits <= 0 ? 'disabled' : ''}>⬇️</button>
            <button type="button" class="action-btn" data-action="edit" title="Editar">✏️</button>
            <button type="button" class="action-btn" data-action="delete" title="Eliminar">❌</button>
        `
    }

    /**
     * Elimina del DOM la fila de la tabla correspondiente al identificador del producto.
     * @param {(number|string)} productId - Identificador del producto cuya fila se eliminará.
     */
    renderDelProduct(productId) {
        const rowToDelete = document.getElementById(String(productId))

        if (rowToDelete) {
            rowToDelete.remove()
        }
    }

    /**
     * Actualiza en la fila del producto las celdas de unidades e importe y el estado del botón disminuir.
     * @param {Product} prod - Producto con el stock actualizado.
     */
    renderChangeStock(prod) {
        const row = document.getElementById(String(prod.getId))
        if (row) {
            row.cells[2].textContent = prod.getUnits
            row.cells[4].textContent = prod.productImport().toFixed(2) + " €"
            const btnDown = row.querySelector('.btn-down')
            if (btnDown) {
                btnDown.disabled = (prod.getUnits <= 0)
            }
        }
    }

    /**
     * Actualiza en el DOM los datos visibles de la fila de un producto editado.
     * @param {Product} prod - Producto con sus propiedades modificadas.
     */
    renderEditProduct(prod) {
        const row = document.getElementById(String(prod.getId))
        if (row) {
            row.cells[1].textContent = prod.getName
            row.cells[2].textContent = prod.getUnits
            row.cells[3].textContent = Number(prod.getPrice).toFixed(2) + " €"
            row.cells[4].textContent = prod.productImport().toFixed(2) + " €"
            const btnDown = row.querySelector('.btn-down')
            if (btnDown) {
                btnDown.disabled = (prod.getUnits <= 0)
            }
        }
    }

    /**
     * Muestra el importe total acumulado del almacén.
     * @param {(string|number)} num - Importe total del almacén.
     */
    renderStoreImport(num) {
        if (this.total) {
            this.total.textContent = "Importe total del almacén: " + num + " €"
        }
    }

    /**
     * Crea y muestra una alerta Bootstrap de error cerrable dentro del contenedor `#messages`.
     * @param {string} message - Texto descriptivo del error a mostrar.
     * @returns {HTMLDivElement} El elemento `<div>` de la alerta creada.
     */
    renderErrorMessage(message) {
        const errorDiv = document.createElement('div')
        errorDiv.className = 'col-sm-12 alert alert-danger alert-dismissible fade show my-2'
        errorDiv.innerHTML = `
            <span>${message}</span>
            <button type="button" class="btn-close" aria-label="Close"></button>
        `
        const closeBtn = errorDiv.querySelector('.btn-close')
        closeBtn.addEventListener('click', () => {
            errorDiv.remove()
        })
        this.msg.append(errorDiv)
        return errorDiv
    }

    /**
     * Muestra un mensaje de error temporal que desaparece automáticamente tras 3 segundos.
     * @param {string} message - Texto descriptivo del error a mostrar.
     */
    renderErrorMessageTemporal(message) {
        const errorDiv = this.renderErrorMessage(message)
        setTimeout(() => {
            if (errorDiv && errorDiv.parentNode) {
                errorDiv.remove()
            }
        }, 3000)
    }

    /**
     * Alias de compatibilidad para {@link View#renderErrorMessageTemporal}.
     * @param {string} message - Texto descriptivo del error a mostrar.
     */
    rederErrorMessageTemporal(message) {
        this.renderErrorMessageTemporal(message)
    }
}
