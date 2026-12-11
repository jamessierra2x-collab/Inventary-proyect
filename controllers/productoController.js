const {
    obtenerProductos,
    registrarProducto,
    actualizarProducto,
    eliminarProducto
} = require("../models/Producto");

function validarCampos(nombre, categoria, cantidad, precio) {
    const errores = [];
    if (!nombre || typeof nombre !== 'string' || nombre.trim().length === 0) {
        errores.push('Nombre es requerido');
    }
    if (!categoria || typeof categoria !== 'string' || categoria.trim().length === 0) {
        errores.push('Categoría es requerida');
    }
    const cantidadNum = Number(cantidad);
    if (!Number.isInteger(cantidadNum) || cantidadNum < 0) {
        errores.push('Cantidad debe ser un número entero mayor o igual a 0');
    }
    const precioNum = Number(precio);
    if (!Number.isFinite(precioNum) || precioNum < 0) {
        errores.push('Precio debe ser un número mayor o igual a 0');
    }
    return { valido: errores.length === 0, errores, cantidad: cantidadNum, precio: precioNum };
}

// Obtener todos los productos
const listarProductos = (req, res) => {
    obtenerProductos((error, resultados) => {
        if (error) {
            return res.status(500).json({ mensaje: "Error al obtener los productos" });
        }
        res.json(resultados);
    });
};

// Registrar producto
const crearProducto = (req, res) => {
    const { nombre, categoria, cantidad, precio, proveedor } = req.body;
    const v = validarCampos(nombre, categoria, cantidad, precio);
    if (!v.valido) {
        return res.status(400).json({ mensaje: v.errores.join(', ') });
    }
    registrarProducto(
        nombre.trim(),
        categoria.trim(),
        v.cantidad,
        v.precio,
        proveedor || '',
        (error) => {
            if (error) {
                return res.status(500).json({ mensaje: "Error al registrar el producto" });
            }
            res.status(201).json({ mensaje: "Producto registrado correctamente" });
        }
    );
};

// Actualizar producto
const editarProducto = (req, res) => {
    const { id } = req.params;
    const { nombre, categoria, cantidad, precio, proveedor } = req.body;
    const v = validarCampos(nombre, categoria, cantidad, precio);
    if (!v.valido) {
        return res.status(400).json({ mensaje: v.errores.join(', ') });
    }
    actualizarProducto(
        id,
        nombre.trim(),
        categoria.trim(),
        v.cantidad,
        v.precio,
        proveedor || '',
        (error) => {
            if (error) {
                if (error.message === 'no_existe') {
                    return res.status(404).json({ mensaje: "Producto no encontrado" });
                }
                return res.status(500).json({ mensaje: "Error al actualizar el producto" });
            }
            res.json({ mensaje: "Producto actualizado correctamente" });
        }
    );
};

// Eliminar producto
const borrarProducto = (req, res) => {
    const { id } = req.params;
    eliminarProducto(id, (error) => {
        if (error) {
            if (error.message === 'no_existe') {
                return res.status(404).json({ mensaje: "Producto no encontrado" });
            }
            return res.status(500).json({ mensaje: "Error al eliminar el producto" });
        }
        res.json({ mensaje: "Producto eliminado correctamente" });
    });
};

module.exports = {
    listarProductos,
    crearProducto,
    editarProducto,
    borrarProducto
};
