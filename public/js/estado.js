/**
 * Función compartida para calcular el estado del inventario.
 * Úsala en todas las páginas que muestren productos.
 */
function calcularEstado(cantidad) {
    const c = Number(cantidad) || 0;
    if (c <= 0) return { texto: "Agotado", clase: "out" };
    if (c <= 5) return { texto: "Stock bajo", clase: "out" };
    if (c <= 10) return { texto: "Stock medio", clase: "low" };
    return { texto: "En stock", clase: "ok" };
}
