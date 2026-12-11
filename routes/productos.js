const express = require("express");

const router = express.Router();

const {
    listarProductos,
    crearProducto,
    editarProducto,
    borrarProducto
} = require("../controllers/productoController");

const verificarToken = require("../middleware/authMiddleware");
// Todas las rutas de productos requieren estar autenticado
router.use(verificarToken);

// Obtener todos los productos
router.get("/", listarProductos);

// Registrar producto
router.post("/", crearProducto);

// Actualizar producto
router.put("/:id", editarProducto);

// Eliminar producto
router.delete("/:id", borrarProducto);

module.exports = router;