require("dotenv").config();

const { Hono } = require("hono");
const { serve } = require("@hono/node-server");

require("./bd");

const { registrar, login, verificarToken } = require("./auth");
const { criarSegredo, buscarSegredoPorId } = require("./segredo");

const app = new Hono();

app.get("/", (c) => {
  return c.json({
    mensagem: "API O Cofre Digital rodando com Hono!"
  });
});

app.post("/api/register", registrar);
app.post("/api/login", login);

app.post("/api/secrets", verificarToken, criarSegredo);
app.get("/api/secrets/:id", verificarToken, buscarSegredoPorId);

const PORT = Number(process.env.PORT) || 3000;

serve({
  fetch: app.fetch,
  port: PORT
});

console.log(`Servidor rodando em http://localhost:${PORT}`);