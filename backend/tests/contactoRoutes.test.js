const assert = require("node:assert/strict");
const { test } = require("node:test");
const express = require("express");
const jwt = require("jsonwebtoken");
const Contacto = require("../models/contacto.model");
const contactoRoutes = require("../routes/contactoRoutes");
const errorHandler = require("../middlewares/errorHandler");

test("los mensajes de contacto solo pueden ser consultados o eliminados por administradores", async (t) => {
  const previousSecret = process.env.JWT_SECRET;
  const originalCreate = Contacto.create;
  const originalFind = Contacto.find;
  const originalDelete = Contacto.findByIdAndDelete;
  const secret = "contacto-test-secret";
  process.env.JWT_SECRET = secret;

  const messages = [{ nombre: "Ejemplo" }];
  const createdMessages = [];
  const deletedIds = [];
  Contacto.create = async (message) => {
    createdMessages.push(message);
    return message;
  };
  Contacto.find = () => ({ sort: async () => messages });
  Contacto.findByIdAndDelete = async (id) => {
    deletedIds.push(id);
    return { _id: id };
  };

  const app = express();
  app.use(express.json());
  app.use("/api/contacto", contactoRoutes);
  app.use(errorHandler);
  const server = await new Promise((resolve) => {
    const listeningServer = app.listen(0, "127.0.0.1", () => resolve(listeningServer));
  });
  t.after(() => {
    server.close();
    Contacto.create = originalCreate;
    Contacto.find = originalFind;
    Contacto.findByIdAndDelete = originalDelete;
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}/api/contacto`;
  const clientToken = jwt.sign({ sub: "cliente-id", role: "cliente" }, secret);
  const adminToken = jwt.sign({ sub: "admin-id", role: "admin" }, secret);

  for (const [method, path] of [["GET", ""], ["DELETE", "/mensaje-id"]]) {
    assert.equal((await fetch(baseUrl + path, { method })).status, 401);
    assert.equal((await fetch(baseUrl + path, {
      method,
      headers: { Authorization: "Bearer token-invalido" },
    })).status, 401);
    assert.equal((await fetch(baseUrl + path, {
      method,
      headers: { Authorization: `Bearer ${clientToken}` },
    })).status, 403);
  }
  assert.deepEqual(deletedIds, []);

  const listResponse = await fetch(baseUrl, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(listResponse.status, 200);
  assert.deepEqual((await listResponse.json()).data, messages);
  const deleteResponse = await fetch(`${baseUrl}/mensaje-id`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(deleteResponse.status, 200);
  assert.deepEqual(deletedIds, ["mensaje-id"]);

  const postResponse = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre: "Ejemplo", email: "ejemplo@example.com", mensaje: "Consulta" }),
  });
  assert.equal(postResponse.status, 201);
  assert.equal(createdMessages.length, 1);
});
