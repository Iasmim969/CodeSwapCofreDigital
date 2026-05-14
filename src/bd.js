const sqlite3 = require("sqlite3").verbose();

const bd = new sqlite3.Database("./banco.sqlite");

bd.serialize(() => {
  bd.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      senha TEXT NOT NULL
    )
  `);

  bd.run(`
    CREATE TABLE IF NOT EXISTS segredos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      conteudo_secreto TEXT NOT NULL,
      usuario_id INTEGER NOT NULL,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);
});

module.exports = bd;