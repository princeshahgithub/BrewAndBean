const CATEGORIES = ["Pizza", "Burger", "Pasta", "Fries", "Drinks", "Dessert", "Nachos"];
const OPTIONS = {
  window: "Window Table",
  rooftop: "Rooftop Seating",
  booth: "Private Booth",
  party: "Group / Party Table"
};
const MOBILE = /^\d{10}$/;

function bad(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}
function bodyObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw bad("Request body must be an object");
  return body;
}
function cleanText(value, label, max, required = true) {
  if (value === undefined || value === null) value = "";
  if (typeof value !== "string") throw bad(label + " must be text");
  const text = value.trim();
  if (required && !text) throw bad(label + " is required");
  if (text.length > max) throw bad(label + " is too long");
  return text;
}
function cleanNumber(value, label, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) throw bad(label + " is out of range");
  return number;
}
function validateMenu(body, partial = false) {
  bodyObject(body);
  const out = {};
  if (!partial || body.name !== undefined) out.name = cleanText(body.name, "Name", 80);
  if (!partial || body.price !== undefined) {
    out.price = cleanNumber(body.price, "Price", 0.01, 100000);
    if (Math.abs(Math.round(out.price * 100) - out.price * 100) > 1e-9) throw bad("Price can have at most two decimal places");
  }
  if (!partial || body.category !== undefined) {
    if (!CATEGORIES.includes(body.category)) throw bad("Category is not supported");
    out.category = body.category;
  }
  if (body.img !== undefined) {
    out.img = cleanText(body.img, "Image URL", 500, false);
    if (out.img && !/^https:\/\//.test(out.img)) throw bad("Image URL must use https");
  } else if (!partial) out.img = "";
  if (partial && Object.keys(out).length === 0) throw bad("Nothing to update");
  return out;
}
function validateOrderInput(body) {
  bodyObject(body);
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30) throw bad("Order must contain between 1 and 30 items");
  const seen = new Set();
  const items = body.items.map(item => {
    if (!item || typeof item !== "object") throw bad("Order item is invalid");
    const menuId = cleanText(item.menuId, "Menu item", 80);
    const qty = Number(item.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) throw bad("Quantity must be a whole number from 1 to 20");
    if (seen.has(menuId)) throw bad("Order contains a duplicate item");
    seen.add(menuId);
    return { menuId, qty };
  });
  const customerIn = bodyObject(body.customer);
  const customer = {
    name: cleanText(customerIn.name, "Customer name", 80),
    mobile: cleanText(customerIn.mobile, "Mobile number", 10),
    service: customerIn.service
  };
  if (!MOBILE.test(customer.mobile)) throw bad("Mobile number must be 10 digits");
  if (!["Dine In", "Parcel"].includes(customer.service)) throw bad("Service type is not supported");
  if (!["UPI", "Card", "Cash"].includes(body.paymentMethod)) throw bad("Payment method is not supported");
  return { items, customer, paymentMethod: body.paymentMethod };
}
function priceOrder(input, menuItems) {
  const byId = new Map(menuItems.map(item => [String(item._id), item]));
  const items = input.items.map(({ menuId, qty }) => {
    const menuItem = byId.get(menuId);
    if (!menuItem) throw bad("An ordered item is no longer on the menu");
    return { menuId, name: menuItem.name, price: menuItem.price, qty };
  });
  const subtotal = Math.round(items.reduce((sum, item) => sum + item.price * item.qty, 0) * 100) / 100;
  const tax = Math.round(subtotal * 0.05);
  return {
    items,
    customer: input.customer,
    subtotal,
    tax,
    grand: subtotal + tax,
    paymentMethod: input.paymentMethod,
    paymentStatus: "Unverified"
  };
}
function validateReservation(body) {
  bodyObject(body);
  if (!OPTIONS[body.optionId]) throw bad("Seating option is not supported");
  const name = cleanText(body.name, "Name", 80);
  const mobile = cleanText(body.mobile, "Mobile number", 10);
  if (!MOBILE.test(mobile)) throw bad("Mobile number must be 10 digits");
  const date = cleanText(body.date, "Date", 10);
  const time = cleanText(body.time, "Time", 5);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date + "T00:00:00Z"))) throw bad("Date is invalid");
  const today = new Date().toISOString().slice(0, 10);
  if (date < today) throw bad("Date cannot be in the past");
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw bad("Time is invalid");
  const guests = Number(body.guests);
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) throw bad("Guests must be a whole number from 1 to 20");
  return { optionId: body.optionId, optionName: OPTIONS[body.optionId], name, mobile, date, time, guests, status: "Confirmed" };
}
function validateReview(body) {
  bodyObject(body);
  const orderId = cleanText(body.orderId, "Order", 80);
  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw bad("Rating must be a whole number from 1 to 5");
  const comment = cleanText(body.comment, "Comment", 500, false);
  return { orderId, rating, comment };
}

module.exports = { CATEGORIES, OPTIONS, MOBILE, validateMenu, validateOrderInput, priceOrder, validateReservation, validateReview };
