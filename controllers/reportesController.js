const {
    obtenerResumen,
    obtenerProductosPorCategoria,
    obtenerProductosPorProveedor,
    obtenerProductosStockBajo,
    obtenerProductosAgotados,
    obtenerValorTotalInventario,
    buscarProductosFiltrados
} = require("../models/Producto");
const ExcelJS = require("exceljs");
const PDFDocument = require("pdfkit");

function calcularEstado(cantidad) {
    if (cantidad <= 0) return "Agotado";
    if (cantidad <= 5) return "Stock bajo";
    if (cantidad <= 10) return "Stock medio";
    return "En stock";
}

function panelPrincipal(req, res) {
    obtenerResumen((error, resultados) => {
        if (error) return res.status(500).json({ mensaje: "Error al obtener el resumen" });
        res.json({ exito: true, resumen: resultados[0] });
    });
}

function inventarioGeneral(req, res) {
    buscarProductosFiltrados({}, (error, resultados) => {
        if (error) return res.status(500).json({ mensaje: "Error al obtener el inventario" });
        res.json({ exito: true, productos: resultados });
    });
}

function productosPorCategoria(req, res) {
    obtenerProductosPorCategoria((error, resultados) => {
        if (error) return res.status(500).json({ mensaje: "Error al obtener productos por categoría" });
        res.json({ exito: true, por_categoria: resultados });
    });
}

function productosPorProveedor(req, res) {
    obtenerProductosPorProveedor((error, resultados) => {
        if (error) return res.status(500).json({ mensaje: "Error al obtener productos por proveedor" });
        res.json({ exito: true, por_proveedor: resultados });
    });
}

function stockBajo(req, res) {
    obtenerProductosStockBajo((error, resultados) => {
        if (error) return res.status(500).json({ mensaje: "Error al obtener productos con stock bajo" });
        res.json({ exito: true, stock_bajo: resultados });
    });
}

function agotados(req, res) {
    obtenerProductosAgotados((error, resultados) => {
        if (error) return res.status(500).json({ mensaje: "Error al obtener productos agotados" });
        res.json({ exito: true, agotados: resultados });
    });
}

function valorInventario(req, res) {
    obtenerValorTotalInventario((error, resultados) => {
        if (error) return res.status(500).json({ mensaje: "Error al obtener el valor total" });
        res.json({ exito: true, valor_total: resultados[0].valor_total || 0 });
    });
}

function productosFiltrados(req, res) {
    const filtros = {
        nombre: req.query.nombre || undefined,
        categoria: req.query.categoria || undefined,
        proveedor: req.query.proveedor || undefined,
        min_cantidad: req.query.min_cantidad !== undefined ? Number(req.query.min_cantidad) : undefined,
        max_cantidad: req.query.max_cantidad !== undefined ? Number(req.query.max_cantidad) : undefined
    };
    buscarProductosFiltrados(filtros, (error, resultados) => {
        if (error) return res.status(500).json({ mensaje: "Error al buscar productos filtrados" });
        res.json({ exito: true, productos: resultados, total: resultados.length });
    });
}

function exportarReporte(req, res) {
    const tipo = req.query.tipo || 'csv';
    const filtros = {
        nombre: req.query.nombre || undefined,
        categoria: req.query.categoria || undefined,
        proveedor: req.query.proveedor || undefined,
        min_cantidad: req.query.min_cantidad !== undefined ? Number(req.query.min_cantidad) : undefined,
        max_cantidad: req.query.max_cantidad !== undefined ? Number(req.query.max_cantidad) : undefined
    };
    buscarProductosFiltrados(filtros, (error, productos) => {
        if (error) return res.status(500).json({ mensaje: "Error al obtener datos para exportar" });
        const hoy = new Date();
        const nombreArchivo = `reporte_inventario_${hoy.getFullYear()}${(hoy.getMonth()+1).toString().padStart(2,'0')}${hoy.getDate().toString().padStart(2,'0')}`;
        if (tipo === 'csv') {
            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}.csv"`);
            const encabezados = ['ID', 'Nombre', 'Categoría', 'Cantidad', 'Precio', 'Proveedor', 'Estado'];
            let csv = encabezados.join(',') + '\n';
            productos.forEach(p => {
                const fila = [
                    p.id || '',
                    `"${(p.nombre || '').replace(/"/g, '""')}"`,
                    `"${(p.categoria || '').replace(/"/g, '""')}"`,
                    p.cantidad || 0,
                    Number(p.precio || 0).toFixed(2),
                    `"${(p.proveedor || '').replace(/"/g, '""')}"`,
                    calcularEstado(p.cantidad)
                ];
                csv += fila.join(',') + '\n';
            });
            const valorTotal = productos.reduce((sum, p) => sum + (Number(p.cantidad || 0) * Number(p.precio || 0)), 0);
            csv += `,,,,,Valor Total,${valorTotal.toFixed(2)}\n`;
            res.status(200).send(csv);
        } else if (tipo === 'xlsx') {
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}.xlsx"`);
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Inventario');
            worksheet.columns = [
                { header: 'ID', key: 'id', width: 10 },
                { header: 'Nombre', key: 'nombre', width: 30 },
                { header: 'Categoría', key: 'categoria', width: 20 },
                { header: 'Cantidad', key: 'cantidad', width: 15 },
                { header: 'Precio', key: 'precio', width: 15 },
                { header: 'Proveedor', key: 'proveedor', width: 30 },
                { header: 'Estado', key: 'estado', width: 15 }
            ];
            productos.forEach(p => worksheet.addRow({ id: p.id || '', nombre: p.nombre || '', categoria: p.categoria || '', cantidad: Number(p.cantidad || 0), precio: Number(p.precio || 0), proveedor: p.proveedor || '', estado: calcularEstado(p.cantidad) }));
            const valorTotal = productos.reduce((sum, p) => sum + (Number(p.cantidad || 0) * Number(p.precio || 0)), 0);
            worksheet.addRow({ id: '', nombre: '', categoria: '', cantidad: '', precio: '', proveedor: 'Valor Total', estado: valorTotal.toFixed(2) });
            return workbook.xlsx.write(res).then(() => res.end());
        } else if (tipo === 'pdf') {
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}.pdf"`);
            const doc = new PDFDocument();
            doc.pipe(res);
            doc.fontSize(16).text('REPORTE DE INVENTARIO', { align: 'center' });
            doc.fontSize(10).text(`Fecha: ${hoy.toLocaleDateString()}`, { align: 'center' });
            doc.moveDown(2);
            doc.fontSize(9);
            const headers = ['ID', 'Producto', 'Categoría', 'Cant.', 'Precio', 'Proveedor', 'Estado'];
            const colWidths = [25, 80, 70, 30, 50, 70, 50];
            let y = 140;

            function dibujarCabeceraPDF() {
                doc.fontSize(9);
                let x = 50;
                headers.forEach((h, i) => { doc.text(h, x, y); x += colWidths[i]; });
                y += 15;
            }

            dibujarCabeceraPDF();
            productos.forEach(p => {
                let xPos = 50;
                const valores = [p.id || '', (p.nombre || '').substring(0, 25), (p.categoria || '').substring(0, 18), String(p.cantidad || 0), `$${Number(p.precio || 0).toFixed(2)}`, (p.proveedor || '').substring(0, 18), calcularEstado(p.cantidad)];
                valores.forEach((v, i) => { doc.text(v, xPos, y); xPos += colWidths[i]; });
                y += 15;
                if (y > 700) {
                    doc.addPage();
                    dibujarCabeceraPDF();
                }
            });
            const valorTotal = productos.reduce((sum, p) => sum + (Number(p.cantidad || 0) * Number(p.precio || 0)), 0);
            doc.moveDown(1);
            doc.fontSize(11).text(`Valor Total del Inventario: $${valorTotal.toLocaleString()}`, { align: 'right' });
            doc.end();
        } else {
            res.status(400).json({ mensaje: "Tipo de formato no soportado" });
        }
    });
}

function importarDatos(req, res) {
    res.json({ exito: true, mensaje: "Importación recibida", nuevos: 0, actualizados: 0 });
}

module.exports = { panelPrincipal, inventarioGeneral, productosPorCategoria, productosPorProveedor, stockBajo, agotados, valorInventario, productosFiltrados, exportarReporte, importarDatos };
