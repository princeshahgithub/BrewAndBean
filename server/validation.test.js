const test = require("node:test");
const assert = require("node:assert");
const { validateMenu, validateOrderInput, priceOrder, validateReservation, validateReview } = require("./validation");

test("menu validation rejects unsafe image and bad price", () => {
  assert.throws(() => validateMenu({ name: "X", price: 10, category: "Drinks", img: "javascript:alert(1)" }));
  assert.throws(() => validateMenu({ name: "X", price: 10.999, category: "Drinks" }));
  assert.strictEqual(validateMenu({ name: " Coffee ", price: 150, category: "Drinks" }).name, "Coffee");
});

test("order pricing ignores client totals", () => {
  const input = validateOrderInput({
    items: [{ menuId: "1", qty: 2, price: 1 }],
    customer: { name: "A", mobile: "9876543210", service: "Dine In" },
    paymentMethod: "UPI",
    grand: 1
  });
  const priced = priceOrder(input, [{ _id: "1", name: "Classic Margherita", price: 260 }]);
  assert.deepStrictEqual([priced.subtotal, priced.tax, priced.grand, priced.paymentStatus], [520, 26, 546, "Unverified"]);
});

test("reservation whitelist and date window", () => {
  const future = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const ok = validateReservation({ optionId: "window", optionName: "Forged", name: "A", mobile: "9876543210", date: future, time: "19:00", guests: 2, status: "Cancelled" });
  assert.strictEqual(ok.optionName, "Window Table");
  assert.strictEqual(ok.status, "Confirmed");
  assert.throws(() => validateReservation({ optionId: "window", name: "A", mobile: "9876543210", date: "2000-01-01", time: "19:00", guests: 2 }));
  assert.throws(() => validateReservation({ optionId: "window", name: "A", mobile: "123", date: future, time: "19:00", guests: 2 }));
});

test("review bounds", () => {
  assert.strictEqual(validateReview({ orderId: "o1", rating: 5, comment: "Great" }).rating, 5);
  assert.throws(() => validateReview({ orderId: "o1", rating: 4.5 }));
  assert.throws(() => validateReview({ rating: 5 }));
  assert.throws(() => validateReview({ orderId: "o1", rating: 5, comment: "x".repeat(501) }));
});
