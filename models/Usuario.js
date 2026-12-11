const conexion = require("../config/db");

// Buscar un usuario por su nombre
const buscarUsuario = (usuario, callback) => {

    const sql = "SELECT * FROM usuarios WHERE usuario = ?";

    conexion.query(sql, [usuario], callback);

};

// Registrar un nuevo usuario
const registrarUsuario = (usuario, password, callback) => {

    const sql = "INSERT INTO usuarios (usuario, password) VALUES (?, ?)";

    conexion.query(sql, [usuario, password], callback);

};

module.exports = {
    buscarUsuario,
    registrarUsuario
};