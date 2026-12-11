// Importar las librerías
const mysql = require("mysql2");
require("dotenv").config();

// Crear un pool de conexiones más robusto
const conexion = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 10000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

conexion.on("error", (error) => {
    console.error("Error en el pool de MySQL:", error.message);
});

// Verificar la conexión al iniciar
conexion.getConnection((error, connection) => {
    if (error) {
        console.error("Error al conectar con MySQL:", error.message);
        return;
    }

    connection.release();
    console.log("Conexión a MySQL establecida correctamente.");
});

// Exportar la conexión
module.exports = conexion;