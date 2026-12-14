import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { createApp, initialize } from "../server/temple.ts";

test("Public website and private temple office", async (t) => {
  const database = new PGlite();
  const db = {
    query: (sql: string, args?: unknown[]) => database.query(sql, args),
  };
  await initialize(db);
  const password = randomBytes(24).toString("hex");
  const server = createApp(db, password, false).listen(0, "127.0.0.1");
  t.after(async () => {
    server.close();
    await database.close();
  });
  await once(server, "listening");
  const address = server.address();
  assert(address && typeof address === "object");
  const origin = "http://127.0.0.1:" + address.port;
  const api = origin + "/api/temple";
  let cookie = "";
  const send = (fields: Record<string, string | File>, session = "") => {
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) body.append(k, v);
    return fetch(api, {
      method: "POST",
      headers: { "X-Temple": "1", cookie: session },
      body,
    });
  };
  const get = (suffix = "", session = "") =>
    fetch(api + suffix, { headers: { cookie: session } });
  const login = (password: string) =>
    fetch(origin + "/api/login", {
      method: "POST",
      headers: { "X-Temple": "1", "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
  const visitor = { name: "Test devotee", contact: "test@example.org" };
  await t.test("Health and public access", async () => {
    assert.equal((await fetch(origin + "/healthz")).status, 200);
    assert.equal((await (await get()).json()).admin, false);
    assert.equal((await get("?requests")).status, 403);
    assert.equal((await send({ action: "settings" })).status, 403);
    assert.equal((await login("wrong")).status, 401);
  });
  await t.test("Booking, pledge, message and validation", async () => {
    for (const fields of [
      { action: "pooja", pooja: "Pushpanjali", date: "2099-04-14" },
      { action: "pledge", amount: "101" },
      { action: "contact", message: "വഴിപാടുകൾ" },
    ] as Record<string, string>[]) {
      const result = await send({ ...visitor, ...fields });
      assert.equal(result.status, 200);
      assert.match((await result.json()).id, /^[A-F0-9]{8}$/);
    }
    assert.equal(
      (
        await send({
          ...visitor,
          action: "pooja",
          pooja: "Pushpanjali",
          date: "2020-01-01",
        })
      ).status,
      400,
    );
    assert.equal(
      (await send({ ...visitor, action: "pledge", amount: "-10" })).status,
      400,
    );
    assert.equal(
      (await send({ ...visitor, action: "contact", message: " " })).status,
      400,
    );
  });
  await t.test("Authenticated inbox and configuration", async () => {
    const res = await login(password);
    assert.equal(res.status, 204);
    cookie = res.headers.get("set-cookie")!.split(";")[0];
    assert.equal((await (await get("", cookie)).json()).admin, true);
    const inbox = await (await get("?requests", cookie)).json();
    assert.equal(inbox.length, 3);
    const pooja = inbox.find(
      (x: { category: string }) => x.category === "pooja",
    );
    assert.equal(
      (
        await send(
          { action: "update", id: pooja.id, status: "Confirmed" },
          cookie,
        )
      ).status,
      200,
    );
    assert.equal(
      (await (await get("?requests", cookie)).json()).find(
        (x: { id: string }) => x.id === pooja.id,
      ).status,
      "Confirmed",
    );
    assert.equal(
      (
        await send(
          { action: "settings", payment: "http://example.com" },
          cookie,
        )
      ).status,
      400,
    );
    assert.equal(
      (await send({ action: "settings", offerings: "Lamps | വിളക്ക്" }, cookie))
        .status,
      200,
    );
    await initialize(db);
    assert.equal(
      (await (await get()).json()).settings.offerings[0].ml,
      "വിളക്ക്",
    );
  });
  await t.test("Upload, read and remove a GIF", async () => {
    const bytes = Buffer.from(
      "R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==",
      "base64",
    );
    const file = new File([bytes], "one.gif");
    assert.equal(
      (await send({ action: "upload", file, caption: "Lamp" })).status,
      403,
    );
    assert.equal(
      (await send({ action: "upload", file, caption: "Lamp" }, cookie)).status,
      200,
    );
    const id = (await (await get()).json()).media[0].id;
    const image = await get("?image=" + id);
    assert.equal(image.headers.get("content-type"), "image/gif");
    assert.deepEqual(Buffer.from(await image.arrayBuffer()), bytes);
    assert.equal((await send({ action: "remove", id }, cookie)).status, 200);
    assert.equal((await get("?image=" + id)).status, 404);
  });
  await t.test("Sign out invalidates the session", async () => {
    assert.equal(
      (
        await fetch(origin + "/api/logout", {
          method: "POST",
          headers: { "X-Temple": "1", cookie },
        })
      ).status,
      204,
    );
    assert.equal((await get("?requests", cookie)).status, 403);
  });
});
