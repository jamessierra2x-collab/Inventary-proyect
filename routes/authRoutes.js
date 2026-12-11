const express = require("express");
const rateLimit = require("express-rate-limit");
const router = express.Router();
const { registrar, login } = require("../controllers/authController");
const verificarToken = require("../middleware/authMiddleware");

const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    message: { mensaje: "Demasiados intentos de inicio de sesión. Intenta de nuevo en 1 minuto." },
    standardHeaders: true,
    legacyHeaders: false
});

router.post("/registro", verificarToken, registrar);
router.post("/login", loginLimiter, login);

module.exports = router;