document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const usuario = document.getElementById("usuario").value.trim();
    const password = document.getElementById("password").value.trim();
    const mensaje = document.getElementById("mensaje");
    const btnLogin = document.getElementById("btnLogin");
    mensaje.textContent = "";
    mensaje.className = "mensaje";
    if (!usuario || !password) {
        mensaje.textContent = "Ingresa usuario y contraseña";
        mensaje.className = "mensaje error";
        return;
    }
    if (usuario.length < 3) {
        mensaje.textContent = "El usuario debe tener al menos 3 caracteres";
        mensaje.className = "mensaje error";
        return;
    }
    if (password.length < 6) {
        mensaje.textContent = "La contraseña debe tener al menos 6 caracteres";
        mensaje.className = "mensaje error";
        return;
    }
    btnLogin.disabled = true;
    btnLogin.textContent = "Entrando...";
    try {
        const respuesta = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usuario, password })
        });
        let datos = {};
        try { datos = await respuesta.json(); } catch (error) { datos = {}; }
        if (respuesta.ok) {
            localStorage.setItem("token", datos.token);
            window.location.href = "dashboard.html";
        } else {
            mensaje.textContent = datos.mensaje || "Usuario o contraseña incorrectos";
            mensaje.className = "mensaje error";
            btnLogin.disabled = false;
            btnLogin.textContent = "Iniciar sesión";
        }
    } catch (error) {
        mensaje.textContent = "Error al conectar con el servidor";
        mensaje.className = "mensaje error";
        btnLogin.disabled = false;
        btnLogin.textContent = "Iniciar sesión";
    }
});

const btnToggle = document.getElementById("btnTogglePassword");
const inputPassword = document.getElementById("password");
if (btnToggle && inputPassword) {
    btnToggle.addEventListener("click", () => {
        const isPassword = inputPassword.type === "password";
        inputPassword.type = isPassword ? "text" : "password";
        btnToggle.textContent = isPassword ? "🙈" : "👁️";
    });
}

// Al cargar login, borrar cualquier token previo y mostrar siempre el formulario
localStorage.removeItem("token");
