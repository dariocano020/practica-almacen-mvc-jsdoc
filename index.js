/**
 * @file Punto de entrada principal de la aplicación Almacén F3.
 * Inicializa el {@link Controller}, gestiona la validación del formulario mediante Constraint Validation API
 * y registra los manejadores de eventos para alta, edición, cambio de stock y borrado de productos.
 * @author Darío Caño Molina
 */

import { Controller } from "./controller/controller.js"

/**
 * Instancia principal del controlador de la aplicación.
 * @type {Controller}
 */
const storeApp = new Controller()

const formNewProd = document.getElementById("newProd")
const idInput = document.getElementById("newprod-id")
const codInput = document.getElementById("newprod-cod")
const nameInput = document.getElementById("newprod-name")
const udsInput = document.getElementById("newprod-uds")
const priceInput = document.getElementById("newprod-price")
const btnSubmit = document.getElementById("newProd-add")
const table = document.getElementById("store")

/**
 * Identificador del producto actualmente en edición, o `null` cuando el formulario está en modo alta.
 * @type {(number|string|null)}
 */
let editandoId = null

/**
 * Valida un campo del formulario utilizando la API de validación HTML5 (`ValidityState`)
 * y muestra u oculta el mensaje de error correspondiente en su contenedor `#err-<name>`.
 * @param {HTMLInputElement} input - Campo de formulario a validar.
 * @returns {boolean} `true` si el valor del campo es válido, `false` en caso contrario.
 */
function validar(input) {
    const div = document.getElementById("err-" + input.name)
    let mensaje = ""

    if (input.validity.badInput) {
        mensaje = "Debes introducir un valor numérico válido"
    } else if (input.validity.valueMissing) {
        mensaje = "El campo es obligatorio"
    } else if (input.validity.patternMismatch) {
        mensaje = "El formato debe ser AAA-0000 (3 mayúsculas, guion y 4 dígitos)"
    } else if (input.validity.typeMismatch) {
        mensaje = "El tipo de dato introducido no es válido"
    } else if (input.validity.rangeUnderflow) {
        mensaje = "El valor mínimo es " + input.min
    } else if (input.validity.rangeOverflow) {
        mensaje = "El valor máximo es " + input.max
    } else if (input.validity.stepMismatch) {
        mensaje = input.step === "1"
            ? "Debes introducir un número entero"
            : "Máximo 2 decimales permitidos"
    } else if (input.validity.tooShort) {
        mensaje = "Debes introducir al menos " + input.minLength + " caracteres"
    } else if (input.validity.tooLong) {
        mensaje = "Debes introducir como máximo " + input.maxLength + " caracteres"
    } else if (!input.validity.valid) {
        mensaje = input.validationMessage || "Valor no válido"
    }

    if (mensaje !== "") {
        input.style.border = "1px solid red"
        div.textContent = mensaje
        return false
    } else {
        input.style.border = ""
        div.textContent = ""
        return true
    }
}

/**
 * Limpia los bordes de error y los textos de validación de todos los campos del formulario `#newProd`.
 * @returns {void}
 */
function limpiarErrores() {
    codInput.style.border = ""
    nameInput.style.border = ""
    udsInput.style.border = ""
    priceInput.style.border = ""
    document.getElementById("err-cod").textContent = ""
    document.getElementById("err-name").textContent = ""
    document.getElementById("err-units").textContent = ""
    document.getElementById("err-price").textContent = ""
}

codInput.addEventListener("blur", () => validar(codInput))
nameInput.addEventListener("blur", () => validar(nameInput))
udsInput.addEventListener("blur", () => validar(udsInput))
priceInput.addEventListener("blur", () => validar(priceInput))

formNewProd.addEventListener("submit", async function (event) {
    event.preventDefault()

    const v1 = validar(codInput)
    const v2 = validar(nameInput)
    const v3 = validar(udsInput)
    const v4 = validar(priceInput)

    if (!v1 || !v2 || !v3 || !v4) {
        return
    }

    const datosProducto = {
        cod: codInput.value.trim(),
        name: nameInput.value.trim(),
        price: Number(priceInput.value),
        units: Number(udsInput.value)
    }

    if (editandoId !== null) {
        const actualizado = await storeApp.updateProductInServer(editandoId, datosProducto)

        if (actualizado) {
            editandoId = null
            formNewProd.reset()
            idInput.value = ""
            btnSubmit.textContent = "Añadir"
            limpiarErrores()
        }
    } else {
        const creado = await storeApp.createProductInServer(datosProducto)

        if (creado) {
            formNewProd.reset()
            idInput.value = ""
            limpiarErrores()
        }
    }
})

formNewProd.addEventListener("reset", function (event) {
    limpiarErrores()

    if (editandoId !== null) {
        event.preventDefault()
        const prod = storeApp.store.findProduct(editandoId)
        if (prod) {
            idInput.value = prod.getId
            codInput.value = prod.getCod || ""
            nameInput.value = prod.getName
            priceInput.value = prod.getPrice
            udsInput.value = prod.getUnits
        }
    } else {
        idInput.value = ""
    }
})

table.addEventListener("click", async function (event) {
    const btn = event.target.closest("button")
    if (!btn) return

    const fila = btn.closest("tr")
    if (!fila) return

    const id = Number.isNaN(Number(fila.id)) ? fila.id : Number(fila.id)
    const accion = btn.dataset.action

    if (accion === "up") {
        const actualizado = await storeApp.patchProductStockInServer(id, 1)
        if (actualizado && String(editandoId) === String(id)) {
            udsInput.value = actualizado.getUnits
        }
    } else if (accion === "down") {
        const actualizado = await storeApp.patchProductStockInServer(id, -1)
        if (actualizado && String(editandoId) === String(id)) {
            udsInput.value = actualizado.getUnits
        }
    } else if (accion === "edit") {
        const prod = storeApp.store.findProduct(id)
        if (prod) {
            editandoId = prod.getId
            idInput.value = prod.getId
            codInput.value = prod.getCod || ""
            nameInput.value = prod.getName
            priceInput.value = prod.getPrice
            udsInput.value = prod.getUnits
            btnSubmit.textContent = "Cambiar"
            limpiarErrores()
        }
    } else if (accion === "delete") {
        const borrado = await storeApp.deleteProductFromStore(id)
        if (borrado && String(editandoId) === String(id)) {
            editandoId = null
            formNewProd.reset()
            idInput.value = ""
            btnSubmit.textContent = "Añadir"
            limpiarErrores()
        }
    }
})

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => storeApp.loadProducts())
} else {
    storeApp.loadProducts()
}
