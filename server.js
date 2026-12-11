const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
let contadorPeticiones = 0;

const server = http.createServer((req, res) => {
  contadorPeticiones++;
  const inicio = process.hrtime.bigint();

  // 1. Endpoint de información general y telemetría del servidor
  if (req.url === "/api/info" && req.method === "GET") {
    const tiempoNs = Number(process.hrtime.bigint() - inicio);
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify(
        {
          proyecto: "Node.js — Arquitectura y Desarrollo Moderno",
          asignatura: "Tecnología 2",
          institucion: "Universidad Boliviana de Informática (UBI) - La Paz",
          versionNode: process.version,
          plataforma: `${process.platform} (${process.arch})`,
          memoriaUsoMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
          uptimeSegundos: Math.floor(process.uptime()),
          peticionesAtendidas: contadorPeticiones,
          latenciaMicrosegundos: Math.round(tiempoNs / 1000)
        },
        null,
        2
      )
    );
    return;
  }

  // 2. Endpoint POST para simular procesamiento asíncrono desde el formulario web
  if (req.url === "/api/simular" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      let datos = {};
      try {
        datos = JSON.parse(body || "{}");
      } catch (e) {
        datos = { mensaje: body };
      }

      setTimeout(() => {
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(
          JSON.stringify(
            {
              estado: "200 OK — Procesado sin bloquear el Event Loop",
              recibido: datos,
              hiloPrincipal: "Single-Threaded Event Loop (libuv)",
              timestamp: new Date().toLocaleTimeString("es-BO")
            },
            null,
            2
          )
        );
      }, 250);
    });
    return;
  }

  // 3. Servir la página principal index.html
  if (req.url === "/" || req.url === "/index.html") {
    const filePath = path.join(__dirname, "index.html");

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Error interno al leer index.html");
        return;
      }

      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(content);
    });
    return;
  }

  // 4. Ruta 404
  res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ error: "404 - Recurso no encontrado", ruta: req.url }));
});

server.listen(PORT, () => {
  console.log(`Servidor profesional Node.js activo en http://localhost:${PORT}`);
});