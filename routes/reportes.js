const express = require("express");
const router = express.Router();
const { panelPrincipal, inventarioGeneral, productosPorCategoria, productosPorProveedor, stockBajo, agotados, valorInventario, productosFiltrados, exportarReporte, importarDatos } = require("../controllers/reportesController");
const verificarToken = require("../middleware/authMiddleware");

router.get("/panel", verificarToken, panelPrincipal);
router.get("/inventario-general", verificarToken, inventarioGeneral);
router.get("/productos-categoria", verificarToken, productosPorCategoria);
router.get("/productos-proveedor", verificarToken, productosPorProveedor);
router.get("/stock-bajo", verificarToken, stockBajo);
router.get("/agotados", verificarToken, agotados);
router.get("/valor-total", verificarToken, valorInventario);
router.get("/buscar", verificarToken, productosFiltrados);
router.get("/exportar", verificarToken, exportarReporte);
router.post("/importar", verificarToken, importarDatos);

module.exports = router;