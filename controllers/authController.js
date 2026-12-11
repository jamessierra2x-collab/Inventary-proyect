const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { buscarUsuario, registrarUsuario } = require("../models/Usuario");

function validarCredenciales(usuario, password) {
    const errores = [];
    if (!usuario || typeof usuario !== "string" || usuario.trim().length < 3) errores.push("El usuario debe tener al menos 3 caracteres");
    if (!password || typeof password !== "string" || password.trim().length < 6) errores.push("La contraseña debe tener al menos 6 caracteres");
    return errores;
}

const registrar = async (req, res) => {
    const { usuario, password } = req.body;
    if (!usuario || !password) return res.status(400).json({ mensaje: "Debe ingresar usuario y contraseña" });
    const errores = validarCredenciales(usuario, password);
    if (errores.length > 0) return res.status(400).json({ mensaje: errores.join(". ") });
    buscarUsuario(usuario, async (error, resultados) => {
        if (error) return res.status(500).json({ mensaje: "Error en la base de datos" });
        if (resultados.length > 0) return res.status(409).json({ mensaje: "El usuario ya existe" });
        try {
            const passwordHash = await bcrypt.hash(password, 10);
            registrarUsuario(usuario, passwordHash, (error) => {
                if (error) return res.status(500).json({ mensaje: "No se pudo registrar el usuario" });
                return res.status(201).json({ mensaje: "Usuario registrado correctamente" });
            });
        } catch (error) { return res.status(500).json({ mensaje: "Error del servidor" }); }
    });
};

const login = (req, res) => {
    const { usuario, password } = req.body;
    if (!usuario || !password) return res.status(401).json({ mensaje: "Usuario o contraseña incorrectos" });
    const errores = validarCredenciales(usuario, password);
    if (errores.length > 0) return res.status(401).json({ mensaje: "Usuario o contraseña incorrectos" });
    buscarUsuario(usuario, async (error, resultados) => {
        if (error) return res.status(401).json({ mensaje: "Usuario o contraseña incorrectos" });
        if (resultados.length === 0) return res.status(401).json({ mensaje: "Usuario o contraseña incorrectos" });
        const usuarioEncontrado = resultados[0];
        const passwordCorrecta = await bcrypt.compare(password, usuarioEncontrado.password);
        if (!passwordCorrecta) return res.status(401).json({ mensaje: "Usuario o contraseña incorrectos" });
        const token = jwt.sign({ usuario: usuarioEncontrado.usuario, id: usuarioEncontrado.id }, process.env.JWT_SECRET, { expiresIn: "1h" });
        return res.json({ mensaje: "Login exitoso", token: token });
    });
};

module.exports = { registrar, login };