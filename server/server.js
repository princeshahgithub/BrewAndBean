const path = require("path");
const crypto = require("crypto");
const express = require("express");
const mongoose = require("mongoose");
const menuSeed = require("./menuSeed");
const { CATEGORIES, validateMenu, validateOrderInput, priceOrder, validateReservation, validateReview } = require("./validation");

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/brewandbean";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";

let Menu = mongoose.model("Menu", new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  price: { type: Number, required: true, min: 0.01, max: 100000 },
  category: { type: String, required: true, enum: CATEGORIES },
  img: { type: String, default: "", maxlength: 500 }
}));
let Order = mongoose.model("Order", new mongoose.Schema({
  items: [{ menuId: String, name: String, price: Number, qty: { type: Number, min: 1, max: 20 } }],
  customer: {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    mobile: { type: String, required: true, match: /^\d{10}$/ },
    service: { type: String, enum: ["Dine In", "Parcel"] }
  },
  subtotal: Number, tax: Number, grand: Number,
  paymentMethod: { type: String, enum: ["UPI", "Card", "Cash"] },
  paymentStatus: { type: String, default: "Unverified" }
}, { timestamps: true }));
let Reservation = mongoose.model("Reservation", new mongoose.Schema({
  optionId: String, optionName: String,
  name: { type: String, required: true, trim: true, maxlength: 80 },
  mobile: { type: String, required: true, match: /^\d{10}$/ },
  date: String, time: String,
  guests: { type: Number, required: true, min: 1, max: 20 },
  status: { type: String, default: "Confirmed", enum: ["Confirmed", "Cancelled"] },
  tokenHash: { type: String, select: false }
}, { timestamps: true }));
let Review = mongoose.model("Review", new mongoose.Schema({
  orderId: String,
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: "", maxlength: 500 },
  customerName: { type: String, default: "Guest", maxlength: 60 }
}, { timestamps: true }));

const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer" });
  next();
});
app.use(express.json({ limit: "64kb" }));

const buckets = new Map();
function rateLimit(max) {
  return (req, res, next) => {
    const key = req.ip + ":" + req.method + ":" + req.path.split("/").slice(0, 3).join("/");
    const now = Date.now();
    const hits = (buckets.get(key) || []).filter(t => now - t < 60000);
    if (hits.length >= max) return res.status(429).json({ error: "Too many requests. Try again shortly." });
    hits.push(now);
    buckets.set(key, hits);
    next();
  };
}

function secretEqual(given, expected) {
  const a = crypto.createHash("sha256").update(String(given || "")).digest();
  const b = crypto.createHash("sha256").update(String(expected || "")).digest();
  return crypto.timingSafeEqual(a, b);
}
function isAdmin(req) {
  return ADMIN_PASSWORD.length >= 12 && secretEqual(req.get("x-admin-password"), ADMIN_PASSWORD);
}
function requireAdmin(req, res, next) {
  if (ADMIN_PASSWORD.length < 12) return res.status(503).json({ error: "Admin access is not configured" });
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin login required" });
  next();
}
const h = fn => (req, res) => fn(req, res).catch(e => res.status(e.status || 400).json({ error: e.status ? e.message : "Request could not be completed" }));
const newest = { _id: -1 };
const plain = doc => doc && doc.toObject ? doc.toObject() : doc;
const publicBooking = doc => {
  const out = { ...plain(doc) };
  delete out.tokenHash;
  return out;
};

app.get("/api/menu", h(async (req, res) => res.json(await Menu.find().sort(newest))));
app.post("/api/menu", rateLimit(30), requireAdmin, h(async (req, res) => res.status(201).json(await Menu.create(validateMenu(req.body)))));
app.put("/api/menu/:id", rateLimit(30), requireAdmin, h(async (req, res) => {
  const item = await Menu.findByIdAndUpdate(req.params.id, validateMenu(req.body, true), { new: true, runValidators: true });
  if (!item) return res.status(404).json({ error: "Menu item not found" });
  res.json(item);
}));
app.delete("/api/menu/:id", rateLimit(30), requireAdmin, h(async (req, res) => {
  const item = await Menu.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ error: "Menu item not found" });
  res.json(item);
}));

app.get("/api/orders", rateLimit(30), requireAdmin, h(async (req, res) => res.json(await Order.find().sort(newest))));
app.post("/api/orders", rateLimit(20), h(async (req, res) => {
  const input = validateOrderInput(req.body);
  const menuItems = await Menu.find();
  res.status(201).json(await Order.create(priceOrder(input, menuItems.map(plain))));
}));
app.delete("/api/orders/:id", rateLimit(30), requireAdmin, h(async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json(order);
}));

app.get("/api/reservations", rateLimit(30), h(async (req, res) => {
  if (isAdmin(req)) return res.json((await Reservation.find().sort(newest)).map(publicBooking));
  const mobile = String(req.query.mobile || "");
  if (!/^\d{10}$/.test(mobile)) return res.status(401).json({ error: "Admin login required" });
  const rows = await Reservation.find({ mobile }).sort(newest);
  res.json(rows.map(row => {
    const out = publicBooking(row);
    out.name = out.name ? out.name[0] + "***" : "";
    out.mobile = "******" + mobile.slice(-4);
    return out;
  }));
}));
app.post("/api/reservations", rateLimit(20), h(async (req, res) => {
  const bookingToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(bookingToken).digest("hex");
  const saved = await Reservation.create({ ...validateReservation(req.body), tokenHash });
  res.status(201).json({ ...publicBooking(saved), bookingToken });
}));
async function bookingOwner(req, res, next) {
  try {
    if (isAdmin(req)) return next();
    const booking = await Reservation.findById(req.params.id).select("+tokenHash");
    const given = crypto.createHash("sha256").update(String(req.get("x-booking-token") || "")).digest("hex");
    if (!booking || !booking.tokenHash || !secretEqual(given, booking.tokenHash)) return res.status(401).json({ error: "Booking token required" });
    next();
  } catch (e) {
    res.status(400).json({ error: "Request could not be completed" });
  }
}
app.put("/api/reservations/:id", rateLimit(20), bookingOwner, h(async (req, res) => {
  if (!req.body || req.body.status !== "Cancelled" || Object.keys(req.body).length !== 1) return res.status(400).json({ error: "Only cancellation is supported" });
  const booking = await Reservation.findByIdAndUpdate(req.params.id, { status: "Cancelled" }, { new: true, runValidators: true });
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  res.json(publicBooking(booking));
}));
app.delete("/api/reservations/:id", rateLimit(20), bookingOwner, h(async (req, res) => {
  const booking = await Reservation.findByIdAndDelete(req.params.id);
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  res.json(publicBooking(booking));
}));

app.get("/api/reviews", h(async (req, res) => res.json(await Review.find().sort(newest))));
app.post("/api/reviews", rateLimit(20), h(async (req, res) => {
  const review = validateReview(req.body);
  const order = await Order.findById(review.orderId);
  if (!order) return res.status(400).json({ error: "Review must belong to a real order" });
  const existing = await Review.find({ orderId: review.orderId });
  if (existing.length) return res.status(409).json({ error: "This order already has a review" });
  const customer = plain(order).customer || {};
  res.status(201).json(await Review.create({ ...review, customerName: customer.name || "Guest" }));
}));

const dist = path.join(__dirname, "..", "client", "dist");
app.use(express.static(dist));
app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(dist, "index.html"), () => res.status(404).end()));

function memoryCollection(seed = []) {
  const docs = seed.map((d, i) => ({ ...d, _id: "mem" + (i + 1), createdAt: new Date().toISOString() }));
  let n = docs.length;
  const matches = (doc, filter) => Object.entries(filter).every(([k, v]) => String(doc[k]) === String(v));
  return {
    find(filter = {}) {
      const result = docs.filter(d => matches(d, filter)).slice().reverse();
      const q = Promise.resolve(result);
      q.sort = () => q;
      q.select = () => q;
      return q;
    },
    findById(id) {
      const q = Promise.resolve(docs.find(d => d._id === id) || null);
      q.select = () => q;
      return q;
    },
    countDocuments: async () => docs.length,
    insertMany: async items => { items.forEach(i => docs.push({ ...i, _id: "mem" + (++n), createdAt: new Date().toISOString() })); },
    create: async body => {
      const doc = JSON.parse(JSON.stringify(body));
      doc._id = "mem" + (++n);
      doc.createdAt = new Date().toISOString();
      docs.push(doc);
      return doc;
    },
    findByIdAndUpdate: async (id, body) => {
      const i = docs.findIndex(d => d._id === id);
      if (i < 0) return null;
      Object.assign(docs[i], body);
      return docs[i];
    },
    findByIdAndDelete: async id => {
      const i = docs.findIndex(d => d._id === id);
      return i < 0 ? null : docs.splice(i, 1)[0];
    }
  };
}

function useMemory() {
  Menu = memoryCollection(menuSeed);
  Order = memoryCollection();
  Reservation = memoryCollection();
  Review = memoryCollection();
}

async function start() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 });
    if (await Menu.countDocuments() === 0) await Menu.insertMany(menuSeed);
  } catch (e) {
    useMemory();
  }
  return app.listen(PORT);
}

if (require.main === module) start();

module.exports = { app, start, useMemory };
