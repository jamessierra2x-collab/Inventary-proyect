const formulario = document.getElementById("formProducto");
let productos = [];
let idEditar = null;
const API = "/api";
const HIST_KEY = "historial_inventario";
const MAX_HIST = 5;

function histGet() { try { return JSON.parse(localStorage.getItem(HIST_KEY) || "[]"); } catch { return []; } }
function histSave(p) { let h = histGet(); h = h.filter(x => x.id !== p.id); h.unshift({ id: p.id, nombre: p.nombre, categoria: p.categoria, fecha: new Date().toLocaleDateString() }); h = h.slice(0, MAX_HIST); localStorage.setItem(HIST_KEY, JSON.stringify(h)); renderHist(); }
function renderHist() { const c = document.getElementById("historialList"); const h = histGet(); c.innerHTML = ""; if (h.length === 0) { c.innerHTML = '<div style="text-align:center;color:var(--text-light);padding:20px;">Sin historial aún</div>'; return; } h.forEach((x,i)=>{ c.innerHTML += `<div class="historial-item"><div class="number">${i+1}</div><div><div style="font-weight:600;">${x.nombre}</div><div style="font-size:13px;color:var(--text-light);">${x.categoria || "-"} · ${x.fecha}</div></div></div>`; }); }

async function cargar() {
  try {
    const res = await fetch(`${API}/productos`, { headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` } });
    if (res.status === 401 || res.status === 403) { window.location.href = "login.html"; return; }
    productos = await res.json();
    productos = productos.filter(p => p && p.nombre).sort((a,b) => b.id - a.id);
    const tabla = document.getElementById("tablaProductos");
    tabla.innerHTML = "";
    const recientes = productos.slice(0, 6);
    if (recientes.length === 0) { tabla.innerHTML = `<tr><td colspan="7" class="empty-state"><span class="icon">📦</span><h3>Sin productos</h3></td></tr>`; return; }
    recientes.forEach(p => {
      const cant = Number(p.cantidad) || 0;
      const precio = Number(p.precio) || 0;
      const e = calcularEstado(cant);
      tabla.innerHTML += `<tr><td>${p.id}</td><td><strong>${p.nombre}</strong></td><td>${p.categoria || "-"}</td><td>${cant}</td><td>$${precio.toLocaleString()}</td><td><span class="badge ${e.clase}">${e.texto}</span></td><td class="text-center"><button class="btn btn-sm btn-primary" onclick="editar(${p.id})">Editar</button> <button class="btn btn-sm btn-danger" onclick="eliminar(${p.id})">Eliminar</button></td></tr>`;
    });
  } catch (e) { console.error(e); }
}

formulario.addEventListener("submit", async (e) => {
  e.preventDefault();
  const p = { nombre: document.getElementById("nombre").value, categoria: document.getElementById("categoria").value, cantidad: document.getElementById("cantidad").value, precio: document.getElementById("precio").value, proveedor: document.getElementById("proveedor").value };
  const token = localStorage.getItem("token");
  try {
    const url = idEditar ? `${API}/productos/${idEditar}` : `${API}/productos`;
    const res = await fetch(url, { method: idEditar ? "PUT" : "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }, body: JSON.stringify(p) });
    if (res.ok) { alert(idEditar ? "Producto actualizado" : "Producto registrado"); formulario.reset(); idEditar = null; cargar(); histSave(p); }
    else { const d = await res.json(); alert(d.mensaje || "Error"); }
  } catch (err) { alert("Error al conectar"); }
});

async function eliminar(id) { if (!confirm("¿Eliminar?")) return; const res = await fetch(`${API}/productos/${id}`, { method: "DELETE", headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` } }); if (res.ok) { alert("Eliminado"); cargar(); } else alert("Error al eliminar"); }

function editar(id) { const p = productos.find(x => x.id === id); if (!p) return; idEditar = id; document.getElementById("nombre").value = p.nombre; document.getElementById("categoria").value = p.categoria; document.getElementById("cantidad").value = p.cantidad; document.getElementById("precio").value = p.precio; document.getElementById("proveedor").value = p.proveedor || ""; window.scrollTo(0,0); }

const prodEditar = localStorage.getItem("prodEditar");
if (prodEditar) { try { const p = JSON.parse(prodEditar); idEditar = p.id; document.getElementById("nombre").value = p.nombre; document.getElementById("categoria").value = p.categoria; document.getElementById("cantidad").value = p.cantidad; document.getElementById("precio").value = p.precio; document.getElementById("proveedor").value = p.proveedor || ""; localStorage.removeItem("prodEditar"); } catch {} }

document.addEventListener("DOMContentLoaded", () => { cargar(); renderHist(); });
