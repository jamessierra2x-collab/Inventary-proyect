require("dotenv").config();
const express = require("express");
require("./config/db");
const path = require("path");
const authRoutes = require("./routes/authRoutes");
const productoRoutes = require("./routes/productos");
const reporteRoutes = require("./routes/reportes");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("¡Mi API está funcionando correctamente!");
});

app.use("/api", authRoutes);
app.use("/api/productos", productoRoutes);
app.use("/api/reportes", reporteRoutes);

app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;

console.log("Valor de PORT:", process.env.PORT);

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});