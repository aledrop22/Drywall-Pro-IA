import path from "path";
import { createServer as createViteServer } from "vite";
import { app } from "./apiApp";

const PORT = 3000;

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(expressStatic(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor Drywall Pro IA rodando em http://0.0.0.0:${PORT}`);
  });
}

function expressStatic(distPath: string) {
  const express = require("express");
  return express.static(distPath);
}

startServer();
