import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { rateLimit } from "express-rate-limit";
import {
  randomBytes,
  randomUUID,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { empty, samples, today, isEmail, isPhone } from "../app/temple.ts";

type Database = {
  query(sql: string, args?: unknown[]): Promise<{ rows: any[] }>;
};
export async function initialize(db: Database) {
  await db.query(
    "CREATE TABLE IF NOT EXISTS requests(id uuid PRIMARY KEY, category text NOT NULL, details text NOT NULL, status text NOT NULL, created timestamptz NOT NULL DEFAULT now())",
  );
  await db.query(
    "CREATE TABLE IF NOT EXISTS media(id uuid PRIMARY KEY, caption text NOT NULL, mime text NOT NULL, content bytea NOT NULL, created timestamptz NOT NULL DEFAULT now())",
  );
  await db.query(
    "CREATE TABLE IF NOT EXISTS settings(id int PRIMARY KEY, details text NOT NULL)",
  );
}
const digest = (value: string) => createHash("sha256").update(value).digest();
const validId = (id: string) =>
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id);
export function createApp(db: Database, password: string, secure = true) {
  if (password.length < 16) throw Error("Choose a stronger office password.");
  const app = express();
  app.disable("x-powered-by");
  if (secure) app.set("trust proxy", 1);
  app.use((_req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "same-origin",
      "Content-Security-Policy":
        "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    });
    next();
  });
  app.use(express.static("dist", { dotfiles: "deny" }));
  // Health probes must not continuously wake a sleeping database.
  app.get("/healthz", (_req, res) => {
    res.sendStatus(200);
  });
  const sessions = new Map<string, number>();
  const cookie = secure ? "__Host-temple" : "temple";
  const key = (req: Request) =>
    req.headers.cookie
      ?.split(";")
      .map((x) => x.trim())
      .find((x) => x.startsWith(cookie + "="))
      ?.slice(cookie.length + 1) || "";
  const admin = (req: Request) => (sessions.get(key(req)) || 0) > Date.now();
  const cookieOptions = {
    httpOnly: true,
    secure,
    sameSite: "strict" as const,
    path: "/",
  };
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    if (
      req.method === "POST" &&
      (req.get("X-Temple") !== "1" ||
        req.get("Sec-Fetch-Site") === "cross-site")
    )
      return res.sendStatus(403);
    next();
  });
  app.post(
    "/api/login",
    rateLimit({ windowMs: 15 * 60000, limit: 8, skipSuccessfulRequests: true }),
    express.json({ limit: "2kb" }),
    (req, res) => {
      if (
        typeof req.body?.password !== "string" ||
        !timingSafeEqual(digest(password), digest(req.body.password))
      )
        return res.sendStatus(401);
      for (const [k, expires] of sessions)
        if (expires <= Date.now()) sessions.delete(k);
      sessions.delete(key(req));
      const token = randomBytes(32).toString("hex");
      const maxAge = 3600000;
      sessions.set(token, Date.now() + maxAge);
      res.cookie(cookie, token, { ...cookieOptions, maxAge }).sendStatus(204);
    },
  );
  app.post("/api/logout", (req, res) => {
    sessions.delete(key(req));
    res.clearCookie(cookie, cookieOptions).sendStatus(204);
  });
  async function settings(): Promise<typeof empty> {
    const row = (await db.query("SELECT details FROM settings WHERE id=1"))
      .rows[0];
    return row ? JSON.parse(row.details) : empty;
  }
  app.get("/api/temple", async (req, res) => {
    const id = req.query.image;
    if (id !== undefined) {
      if (typeof id !== "string" || !validId(id)) return res.sendStatus(404);
      const row = (
        await db.query("SELECT mime,content FROM media WHERE id=$1", [id])
      ).rows[0];
      if (!row) return res.sendStatus(404);
      // IDs are immutable. Cache only the public gallery media.
      res.set("Cache-Control", "public, max-age=3600");
      return res.type(row.mime).send(Buffer.from(row.content));
    }
    if ("requests" in req.query) {
      if (!admin(req)) return res.sendStatus(403);
      return res.json(
        (await db.query("SELECT * FROM requests ORDER BY created DESC")).rows,
      );
    }
    const media = (
      await db.query("SELECT id,caption FROM media ORDER BY created DESC")
    ).rows;
    res.json({ settings: await settings(), media, admin: admin(req) });
  });
  const small = express.raw({ type: "multipart/form-data", limit: "32kb" });
  const large = express.raw({ type: "multipart/form-data", limit: "9mb" });
  app.post(
    "/api/temple",
    rateLimit({ windowMs: 60000, limit: 30 }),
    (req, res, next) => (admin(req) ? large : small)(req, res, next),
    async (req, res) => {
      const bad = () => res.status(400).json({ error: "invalid" });
      if (!Buffer.isBuffer(req.body)) return bad();
      let form: FormData;
      try {
        form = await new globalThis.Response(new Uint8Array(req.body), {
          headers: { "Content-Type": req.get("Content-Type") || "" },
        }).formData();
      } catch {
        return bad();
      }
      const val = (k: string) => String(form.get(k) || "").trim();
      const action = val("action"),
        id = randomUUID();
      if (["pooja", "pledge", "contact"].includes(action)) {
        const name = val("name"),
          contact = val("contact");
        if (
          !name ||
          name.length > 100 ||
          contact.length > 150 ||
          (!isEmail(contact) && !isPhone(contact))
        )
          return bad();
        const details: Record<string, string> = { name, contact };
        if (action === "pooja") {
          const date = val("date"),
            pooja = val("pooja"),
            star = val("star");
          const { offerings } = await settings();
          if (
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            date < today() ||
            isNaN(Date.parse(date)) ||
            new Date(date).toISOString().slice(0, 10) !== date ||
            star.length > 60 ||
            !(offerings.length ? offerings : samples).some(
              (p) => p.en === pooja,
            )
          )
            return bad();
          Object.assign(details, { pooja, date, star });
        } else if (action === "pledge") {
          const amount = val("amount");
          if (!/^[1-9][0-9]{0,7}$/.test(amount)) return bad();
          details.amount = "₹" + amount;
        } else {
          const message = val("message");
          if (!message || message.length > 1500) return bad();
          details.message = message;
        }
        await db.query(
          "INSERT INTO requests(id,category,details,status) VALUES($1,$2,$3,$4)",
          [id, action, JSON.stringify(details), "New"],
        );
        return res.json({ id: id.slice(0, 8).toUpperCase() });
      }
      if (!admin(req)) return res.sendStatus(403);
      if (action === "upload") {
        const file = form.get("file"),
          caption = val("caption");
        if (
          !(file instanceof File) ||
          file.size > 8388608 ||
          !caption ||
          caption.length > 100
        )
          return bad();
        const bytes = new Uint8Array(await file.arrayBuffer());
        const sig = Array.from(bytes.slice(0, 12), (b) =>
          b.toString(16).padStart(2, "0"),
        ).join("");
        const type = sig.startsWith("ffd8ff")
          ? "image/jpeg"
          : sig.startsWith("89504e470d0a1a0a")
            ? "image/png"
            : /^47494638(37|39)61/.test(sig)
              ? "image/gif"
              : /^52494646.{8}57454250/.test(sig)
                ? "image/webp"
                : "";
        if (!type) return bad();
        await db.query(
          "INSERT INTO media(id,caption,mime,content) VALUES($1,$2,$3,$4)",
          [id, caption, type, Buffer.from(bytes)],
        );
      } else if (action === "remove") {
        if (!validId(val("id"))) return bad();
        await db.query("DELETE FROM media WHERE id=$1", [val("id")]);
      } else if (action === "update") {
        if (
          !validId(val("id")) ||
          !["New", "Confirmed", "Closed", "Declined"].includes(val("status"))
        )
          return bad();
        await db.query("UPDATE requests SET status=$1 WHERE id=$2", [
          val("status"),
          val("id"),
        ]);
      } else if (action === "settings") {
        const phone = val("phone"),
          email = val("email"),
          payment = val("payment");
        if (
          (phone && !isPhone(phone)) ||
          (email && !isEmail(email)) ||
          email.length > 150 ||
          payment.length > 500
        )
          return bad();
        if (payment) {
          try {
            const url = new URL(payment);
            if (url.protocol !== "https:" || url.username || url.password)
              return bad();
          } catch {
            return bad();
          }
        }
        const offerings = val("offerings")
          .split("\n")
          .filter((l) => l.trim())
          .map((l) => {
            const [en, ml] = l.split("|").map((t) => t.trim());
            return { en, ml: ml || en };
          });
        if (
          offerings.length > 40 ||
          offerings.some(
            (p) => !p.en || p.en.length > 80 || p.ml.length > 80,
          ) ||
          new Set(offerings.map((p) => p.en)).size !== offerings.length
        )
          return bad();
        await db.query(
          "INSERT INTO settings(id,details) VALUES(1,$1) ON CONFLICT(id) DO UPDATE SET details=excluded.details",
          [JSON.stringify({ phone, email, payment, offerings })],
        );
      } else return bad();
      return res.json({ ok: true });
    },
  );
  app.use(
    (
      err: { status?: number },
      _req: Request,
      res: Response,
      _next: NextFunction,
    ) => {
      res.sendStatus(err.status === 413 ? 413 : err.status === 400 ? 400 : 500);
    },
  );
  return app;
}
