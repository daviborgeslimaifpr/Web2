import express from "express";
import sqlite3 from "sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static("public"));

const db = new sqlite3.Database("banco.db");

// Cria tabela com exclusão lógica
db.run(`
CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    senha TEXT NOT NULL,
    ativo INTEGER DEFAULT 1
)
`);

// ----------- CADASTRAR ----------- //
app.post("/cadastrar", (req, res) => {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha)
        return res.json({ ok: false, msg: "Preencha todos os campos." });

    const sql = `INSERT INTO usuarios (nome, email, senha) VALUES (?,?,?)`;

    db.run(sql, [nome, email, senha], (err) => {
        if (err) return res.json({ ok: false, msg: "E-mail já está cadastrado." });
        res.json({ ok: true, msg: "Usuário cadastrado!" });
    });
});

// ----------- LOGIN ----------- //
app.post("/login", (req, res) => {
    const { email, senha } = req.body;

    const sql = `SELECT * FROM usuarios WHERE email=? AND senha=? AND ativo=1`;

    db.get(sql, [email, senha], (err, row) => {
        if (row) return res.json({ ok: true });
        res.json({ ok: false, msg: "E-mail ou senha inválidos." });
    });
});

// ----------- LISTAR ----------- //
app.get("/usuarios", (req, res) => {
    const sql = `SELECT id, nome, email FROM usuarios WHERE ativo=1`;

    db.all(sql, (err, rows) => {
        res.json(rows);
    });
});

// ----------- EXCLUSÃO LÓGICA ----------- //
app.put("/excluir/:id", (req, res) => {
    const sql = `UPDATE usuarios SET ativo=0 WHERE id=?`;

    db.run(sql, [req.params.id], (err) => {
        res.json({ msg: "Usuário excluído." });
    });
});

app.listen(3000, () =>
    console.log("Servidor rodando em http://localhost:3000")
);
