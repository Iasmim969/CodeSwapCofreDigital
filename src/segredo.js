const bd = require("./bd");

function criarSegredo(c) {
  return new Promise(async (resolve) => {
    const body = await c.req.json();
    const { titulo, conteudo_secreto } = body;

    const usuario = c.get("usuario");
    const usuarioId = usuario.usuarioId;

    if (!titulo || !conteudo_secreto) {
      return resolve(c.json({
        mensagem: "Título e conteúdo secreto são obrigatórios."
      }, 400));
    }

    bd.run(
      "INSERT INTO segredos (titulo, conteudo_secreto, usuario_id) VALUES (?, ?, ?)",
      [titulo, conteudo_secreto, usuarioId],
      function (erro) {
        if (erro) {
          return resolve(c.json({ mensagem: "Erro ao criar segredo." }, 500));
        }

        return resolve(c.json({
          mensagem: "Segredo criado com sucesso.",
          segredoId: this.lastID
        }, 201));
      }
    );
  });
}

function buscarSegredoPorId(c) {
  return new Promise((resolve) => {
    const id = c.req.param("id");

    const usuario = c.get("usuario");
    const usuarioId = usuario.usuarioId;

    bd.get(
      "SELECT id, titulo, conteudo_secreto FROM segredos WHERE id = ? AND usuario_id = ?",
      [id, usuarioId],
      function (erro, segredo) {
        if (erro) {
          return resolve(c.json({ mensagem: "Erro ao buscar segredo." }, 500));
        }

        if (!segredo) {
          return resolve(c.json({ mensagem: "Segredo não encontrado." }, 404));
        }

        return resolve(c.json(segredo));
      }
    );
  });
}

module.exports = {
  criarSegredo,
  buscarSegredoPorId
};