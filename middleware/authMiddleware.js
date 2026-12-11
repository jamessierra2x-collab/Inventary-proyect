const jwt = require("jsonwebtoken");

// Verifica que la peticion traiga un token valido en el header Authorization
const verificarToken = (req, res, next) => {

    const authHeader = req.headers["authorization"];

    if (!authHeader) {
        return res.status(401).json({
            mensaje: "Token no proporcionado"
        });
    }

    // Se espera el formato: "Bearer <token>"
    const partes = authHeader.split(" ");

    if (partes.length !== 2 || partes[0] !== "Bearer") {
        return res.status(401).json({
            mensaje: "Formato de token invalido"
        });
    }

    const token = partes[1];

    jwt.verify(token, process.env.JWT_SECRET, (error, decoded) => {

        if (error) {
            return res.status(401).json({
                mensaje: "Token invalido o expirado"
            });
        }

        // Guardamos los datos del usuario en la request para uso posterior
        req.usuario = decoded;
        next();

    });

};

module.exports = verificarToken;