const express = require("express");
const bcrypt = require("bcrypt");
const conn = require("../database");

const router = express.Router();
router.get("/admin/login", (req, res) => {

    const usuario = req.session.usuario;
    const admin = req.session.admin;

    // Já está autenticado como administrador
    if (admin || (usuario && Number(usuario.tipo_usuario) === 1)) {

        // Se ainda não tiver sessão administrativa, cria
        if (!admin) {
            req.session.admin = {
                id: usuario.id_usuario,
                nome: usuario.nome,
                email: usuario.email
            };
        }

        return res.redirect("/admin");
    }

    // Não é administrador: solicita login
    res.render("administrador/loginAdmin", {
        layout: "layouts/simples",
        query: req.query
    });
});

module.exports = router;