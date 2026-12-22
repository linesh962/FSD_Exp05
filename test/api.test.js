const test = require("node:test");
const assert = require("node:assert");
const app = require("../server");

test("customer support ticket API", async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://localhost:${server.address().port}`;

  async function call(method, path, body) {
    const res = await fetch(base + path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: typeof body === "string" ? body : body && JSON.stringify(body)
    });
    const data = await res.json();
    console.log(`RESULT|${method}|${path}|${res.status}|${JSON.stringify(data)}`);
    return { status: res.status, data };
  }

  const check = async (expected, ...args) => {
    const res = await call(...args);
    assert.strictEqual(res.status, expected);
    return res.data;
  };

  await check(200, "GET", "/api/tickets");
  const made = await check(201, "POST", "/api/tickets", { customer: "Ravi", issue: "Payment failed" });
  assert.strictEqual(made.id, 2);
  await check(200, "GET", "/api/tickets/2");
  const updated = await check(200, "PUT", "/api/tickets/2", { status: "Closed" });
  assert.strictEqual(updated.status, "Closed");
  await check(400, "POST", "/api/tickets", { customer: "Ravi" });
  await check(400, "POST", "/api/tickets", "{bad json");
  await check(400, "PUT", "/api/tickets/2", { status: "Done" });
  await check(404, "PUT", "/api/tickets/99", { status: "Closed" });
  await check(200, "DELETE", "/api/tickets/2");
  await check(404, "DELETE", "/api/tickets/2");
  const again = await check(201, "POST", "/api/tickets", { customer: "Meera", issue: "Refund pending" });
  assert.strictEqual(again.id, 3);
});
