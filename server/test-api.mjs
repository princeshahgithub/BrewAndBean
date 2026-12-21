import assert from "node:assert";
import { createRequire } from "node:module";

process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "test-admin-password-123";
const require = createRequire(import.meta.url);
const { app, useMemory } = require("./server.js");
useMemory();
const server = app.listen(0);
await new Promise(resolve => server.once("listening", resolve));
const BASE = "http://127.0.0.1:" + server.address().port + "/api";
const PASSWORD = process.env.ADMIN_PASSWORD;

const req = async (method, url, body, admin = true, extraHeaders = {}) => {
  const r = await fetch(BASE + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(admin ? { "x-admin-password": PASSWORD } : {}),
      ...extraHeaders
    },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: r.status, data: await r.json() };
};
const guest = (m, u, b, h) => req(m, u, b, false, h);

try {
  const made = await req("POST", "/menu", { name: "Test Item", price: 99, category: "Drinks" });
  assert.strictEqual(made.status, 201);
  const id = made.data._id;
  const all = await guest("GET", "/menu");
  assert.ok(all.data.some(i => i._id === id));
  const upd = await req("PUT", "/menu/" + id, { price: 149 });
  assert.strictEqual(upd.data.price, 149);
  assert.strictEqual((await req("POST", "/menu", { name: "Bad", price: 10, category: "Sushi" })).status, 400);
  await req("DELETE", "/menu/" + id);

  const menu = (await guest("GET", "/menu")).data;
  const margherita = menu.find(i => i.name === "Classic Margherita");
  const order = await guest("POST", "/orders", {
    items: [{ menuId: margherita._id, qty: 2, price: 1 }],
    customer: { name: "Test User", mobile: "9876543210", service: "Dine In" },
    subtotal: 2, tax: 0, grand: 2, paymentMethod: "UPI"
  });
  assert.strictEqual(order.status, 201);
  assert.deepStrictEqual([order.data.subtotal, order.data.tax, order.data.grand, order.data.paymentStatus], [520, 26, 546, "Unverified"]);
  assert.strictEqual((await guest("POST", "/orders", {
    items: [{ menuId: margherita._id, qty: 1 }],
    customer: { name: "X", mobile: "12345", service: "Dine In" },
    paymentMethod: "Cash"
  })).status, 400);

  const review = await guest("POST", "/reviews", { orderId: order.data._id, rating: 5, comment: "Test review", customerName: "Forged" });
  assert.strictEqual(review.status, 201);
  assert.strictEqual(review.data.customerName, "Test User");
  assert.strictEqual((await guest("POST", "/reviews", { orderId: order.data._id, rating: 5 })).status, 409);
  assert.strictEqual((await guest("POST", "/reviews", { orderId: "missing", rating: 5 })).status, 400);

  const future = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const res = await guest("POST", "/reservations", {
    optionId: "window", optionName: "Forged", name: "Test User", mobile: "9876543210", date: future, time: "19:00", guests: 4
  });
  assert.strictEqual(res.data.status, "Confirmed");
  assert.strictEqual(res.data.optionName, "Window Table");
  assert.ok(res.data.bookingToken);
  assert.strictEqual((await guest("PUT", "/reservations/" + res.data._id, { status: "Cancelled" })).status, 401);
  const cancelled = await guest("PUT", "/reservations/" + res.data._id, { status: "Cancelled" }, { "x-booking-token": res.data.bookingToken });
  assert.strictEqual(cancelled.data.status, "Cancelled");
  const mine = await guest("GET", "/reservations?mobile=9876543210");
  assert.strictEqual(mine.status, 200);
  assert.ok(mine.data.every(r => r.mobile === "******3210" && !r.tokenHash));
  await guest("DELETE", "/reservations/" + res.data._id, null, { "x-booking-token": res.data.bookingToken });
  await req("DELETE", "/orders/" + order.data._id);

  assert.strictEqual((await guest("GET", "/orders")).status, 401);
  assert.strictEqual((await guest("GET", "/reservations")).status, 401);
  assert.strictEqual((await guest("POST", "/menu", { name: "Hack", price: 1, category: "Fries" })).status, 401);
  assert.strictEqual((await guest("GET", "/reviews")).status, 200);
  assert.strictEqual((await req("GET", "/orders")).status, 200);
} finally {
  server.close();
}
