const express = require("express");
const bcrypt = require("bcrypt");
const conn = require("../database");

const router = express.Router();

// ---------- TELA DE LOGIN DO ADMINISTRADOR ----------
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

// ---------- ENVIO DO FORMULÁRIO DE LOGIN ----------
router.post("/admin/login", async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.redirect("/admin/login?error=Informe o e-mail e a senha.");
        }

        const [usuarios] = await conn.query(
            `SELECT id_usuario, nome, email, senha, foto, tipo_usuario
             FROM Usuarios_Administradores_Estudantes
             WHERE email = ?`,
            [email]
        );

        const usuario = usuarios[0];
        const senhaCorreta = usuario
            ? await bcrypt.compare(senha, usuario.senha)
            : false;

        if (!usuario || !senhaCorreta) {
            return res.redirect("/admin/login?error=E-mail ou senha incorretos.");
        }

        if (Number(usuario.tipo_usuario) !== 1) {
            return res.redirect("/admin/login?error=Este usuário não é administrador.");
        }

        req.session.usuario = {
            id: usuario.id_usuario,
            id_usuario: usuario.id_usuario,
            nome: usuario.nome,
            email: usuario.email,
            foto: usuario.foto,
            tipo_usuario: Number(usuario.tipo_usuario)
        };

        req.session.admin = {
            id: usuario.id_usuario,
            nome: usuario.nome,
            email: usuario.email
        };

        return req.session.save((erro) => {
            if (erro) {
                console.error("Erro ao salvar sessão:", erro);
                return res.redirect("/admin/login?error=Erro ao iniciar sessão.");
            }
            return res.redirect("/admin");
        });

    } catch (error) {
        console.error("Erro no login de administrador:", error);
        return res.redirect("/admin/login?error=Erro ao realizar login.");
    }
});

module.exports = router;