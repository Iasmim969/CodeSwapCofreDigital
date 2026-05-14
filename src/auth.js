const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const bd = require("./bd");

const JWT_SECRET = process.env.JWT_SECRET;

function registrar(c) {
  return new Promise(async (resolve) => {
    const body = await c.req.json();
    const { nome, email, senha } = body;

    if (!nome || !email || !senha) {
      return resolve(c.json({ mensagem: "Nome, email e senha são obrigatórios." }, 400));
    }

    const senhaCriptografada = bcrypt.hashSync(senha, 10);

    bd.run(
      "INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)",
      [nome, email, senhaCriptografada],
      function (erro) {
        if (erro) {
          return resolve(c.json({ mensagem: "Email já cadastrado." }, 400));
        }

        return resolve(c.json({
          mensagem: "Usuário cadastrado com sucesso.",
          usuarioId: this.lastID
        }, 201));
      }
    );
  });
}

function login(c) {
  return new Promise(async (resolve) => {
    const body = await c.req.json();
    const { email, senha } = body;

    if (!email || !senha) {
      return resolve(c.json({ mensagem: "Email e senha são obrigatórios." }, 400));
    }

    bd.get(
      "SELECT * FROM usuarios WHERE email = ?",
      [email],
      function (erro, usuario) {
        if (erro) {
          return resolve(c.json({ mensagem: "Erro ao buscar usuário." }, 500));
        }

        if (!usuario) {
          return resolve(c.json({ mensagem: "Email ou senha inválidos." }, 401));
        }

        const senhaValida = bcrypt.compareSync(senha, usuario.senha);

        if (!senhaValida) {
          return resolve(c.json({ mensagem: "Email ou senha inválidos." }, 401));
        }

        const token = jwt.sign(
          {
            usuarioId: usuario.id,
            email: usuario.email
          },
          JWT_SECRET,
          { expiresIn: "1h" }
        );

        return resolve(c.json({
          mensagem: "Login realizado com sucesso.",
          token
        }));
      }
    );
  });
}

async function verificarToken(c, next) {
  const authHeader = c.req.header("Authorization");

  if (!authHeader) {
    return c.json({ mensagem: "Token não informado." }, 401);
  }

  const partes = authHeader.split(" ");

  if (partes.length !== 2 || partes[0] !== "Bearer") {
    return c.json({ mensagem: "Token inválido." }, 401);
  }

  try {
    const token = partes[1];
    const dados = jwt.verify(token, JWT_SECRET);

    c.set("usuario", dados);

    await next();
  } catch (erro) {
    return c.json({ mensagem: "Token inválido ou expirado." }, 401);
  }
}

module.exports = {
  registrar,
  login,
  verificarToken
};