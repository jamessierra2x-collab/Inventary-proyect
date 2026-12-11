/**
 * Protección compartida para páginas internas.
 * Se ejecuta automáticamente al cargar cada página interna.
 * Si no hay token o el servidor rechaza (401), borra el token y redirige a login.html.
 */
(function() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "login.html";
    return;
  }
  fetch("/api/productos", {
    headers: { "Authorization": `Bearer ${token}` }
  })
    .then(res => {
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
      }
    })
    .catch(() => {
      localStorage.removeItem("token");
      window.location.href = "login.html";
    });
})();

/* Menú móvil */
window.toggleSidebar = function() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");
  if (sidebar) sidebar.classList.toggle("open");
  if (overlay) overlay.classList.toggle("open");
};

/* Cerrar sesión - se asigna al botón con id btnLogout cuando existe */
document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("btnLogout");
  if (btn) {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (confirm("¿Está seguro de que desea cerrar sesión?")) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
      }
    });
  }
});
