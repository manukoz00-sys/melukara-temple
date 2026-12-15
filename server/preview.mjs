import express from "express";
import { access } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// This separate entry point never imports the live API or opens a database.
const root = fileURLToPath(new URL("../dist-preview/", import.meta.url));
await access(root + "index.html");
const app = express();
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.set({
    "X-Robots-Tag": "noindex, nofollow, noarchive",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy":
      "default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'",
  });
  next();
});
app.get("/healthz", (_req, res) => res.json({ ok: true, preview: true }));
app.use(express.static(root));
app.use((_req, res) => res.sendStatus(404));
app.listen(Number(process.env.PORT || 8080), "0.0.0.0", () =>
  console.log("Temple preview ready. No database or API enabled."),
);
