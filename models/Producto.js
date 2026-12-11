const conexion = require("../config/db");

const obtenerProductos = (callback) => {
    const sql = "SELECT * FROM productos";
    conexion.query(sql, callback);
};

const registrarProducto = (nombre, categoria, cantidad, precio, proveedor, callback) => {
    const sql = `INSERT INTO productos (nombre, categoria, cantidad, precio, proveedor) VALUES (?, ?, ?, ?, ?)`;
    conexion.query(sql, [nombre, categoria, cantidad, precio, proveedor], callback);
};

const buscarProducto = (id, callback) => {
    const sql = "SELECT * FROM productos WHERE id = ?";
    conexion.query(sql, [id], callback);
};

const actualizarProducto = (id, nombre, categoria, cantidad, precio, proveedor, callback) => {
    const sql = `UPDATE productos SET nombre = ?, categoria = ?, cantidad = ?, precio = ?, proveedor = ? WHERE id = ?`;
    conexion.query(sql, [nombre, categoria, cantidad, precio, proveedor, id], (error, resultados) => {
        if (error) return callback(error);
        if (resultados.affectedRows === 0) return callback({ message: 'no_existe' });
        callback(null);
    });
};

const eliminarProducto = (id, callback) => {
    const sql = "DELETE FROM productos WHERE id = ?";
    conexion.query(sql, [id], (error, resultados) => {
        if (error) return callback(error);
        if (resultados.affectedRows === 0) return callback({ message: 'no_existe' });
        callback(null);
    });
};

// --- FASE 5: REPORTES ---
const obtenerResumen = (callback) => {
    const sql = `SELECT 
        (SELECT COUNT(*) FROM productos) as total_productos,
        (SELECT SUM(cantidad) FROM productos) as total_unidades,
        (SELECT COUNT(*) FROM productos WHERE cantidad > 0 AND cantidad <= 5) as stock_bajo,
        (SELECT COUNT(*) FROM productos WHERE cantidad = 0) as agotados,
        (SELECT SUM(cantidad * precio) FROM productos) as valor_total_inventario`;
    conexion.query(sql, callback);
};

const obtenerProductosPorCategoria = (callback) => {
    const sql = `SELECT categoria, COUNT(*) as total_productos, SUM(cantidad) as total_cantidad, SUM(cantidad * precio) as valor_total FROM productos GROUP BY categoria ORDER BY total_productos DESC`;
    conexion.query(sql, callback);
};

const obtenerProductosPorProveedor = (callback) => {
    const sql = `SELECT proveedor, COUNT(*) as total_productos, SUM(cantidad) as total_cantidad, SUM(cantidad * precio) as valor_total FROM productos WHERE proveedor IS NOT NULL AND proveedor != '' GROUP BY proveedor ORDER BY total_productos DESC`;
    conexion.query(sql, callback);
};

const obtenerProductosStockBajo = (callback) => {
    const sql = "SELECT * FROM productos WHERE cantidad > 0 AND cantidad <= 5 ORDER BY cantidad ASC";
    conexion.query(sql, callback);
};

const obtenerProductosAgotados = (callback) => {
    const sql = "SELECT * FROM productos WHERE cantidad = 0";
    conexion.query(sql, callback);
};

const obtenerValorTotalInventario = (callback) => {
    const sql = "SELECT SUM(cantidad * precio) as valor_total FROM productos";
    conexion.query(sql, callback);
};

const buscarProductosFiltrados = (filtros, callback) => {
    let sql = "SELECT * FROM productos WHERE 1=1";
    const parametros = [];
    if (filtros.nombre) { sql += " AND nombre LIKE ?"; parametros.push(`%${filtros.nombre}%`); }
    if (filtros.categoria) { sql += " AND categoria = ?"; parametros.push(filtros.categoria); }
    if (filtros.proveedor) { sql += " AND proveedor = ?"; parametros.push(filtros.proveedor); }
    if (filtros.min_cantidad !== undefined) { sql += " AND cantidad >= ?"; parametros.push(filtros.min_cantidad); }
    if (filtros.max_cantidad !== undefined) { sql += " AND cantidad <= ?"; parametros.push(filtros.max_cantidad); }
    sql += " ORDER BY creado_en DESC";
    conexion.query(sql, parametros, callback);
};

module.exports = {
    obtenerProductos, registrarProducto, buscarProducto, actualizarProducto, eliminarProducto,
    obtenerResumen, obtenerProductosPorCategoria, obtenerProductosPorProveedor,
    obtenerProductosStockBajo, obtenerProductosAgotados, obtenerValorTotalInventario,
    buscarProductosFiltrados
};