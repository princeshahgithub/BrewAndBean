import { readFileSync, existsSync } from "node:fs";
const html = readFileSync(new URL("../docs/index.html", import.meta.url), "utf8");
const iconDir = new URL("../docs/icons/", import.meta.url);
const checks = [
  ["cream color", html.includes("#fff6ee")],
  ["orange color", html.includes("#ff6b35")],
  ["amber color", html.includes("#ffb347")],
  ["brown color", html.includes("#3b2a1a")],
  ["brand renamed", html.includes("BrewAndBean") && !/kettle/i.test(html)],
  ["nav pages", ["Home", "Menu", "Reservation", "About Us", "Admin", "Cart"].every((s) => html.includes(s))],
  ["hero", html.includes("Bright Taste • Pure Veg • Fresh Vibes") && html.includes("Order Now") && html.includes("Book a Table")],
  ["why brand", html.includes("Why BrewAndBean?") && html.includes("Music Mood") && html.includes("Pure Veg")],
  ["reviews", html.includes("What Our Guests Say") && html.includes("Sample review")],
  ["menu title", html.includes("Our Menu") && html.includes("Choose your favourite vegetarian items") && html.includes("Add to Cart")],
  ["categories", ["Pizza", "Burger", "Pasta", "Fries", "Drinks", "Dessert", "Nachos"].every((s) => html.includes(s))],
  ["seed items", html.includes("Classic Margherita") && html.includes("Signature BrewAndBean Pizza") && html.includes("American Mud Pie")],
  ["menu count data", (html.match(/id:"m\d+"/g) || []).length === 18],
  ["reservation options", ["Window Table", "Rooftop Seating", "Private Booth", "Group / Party Table"].every((s) => html.includes(s))],
  ["offers", html.includes("Active Offers") && html.includes("Bulk Booking Offer") && html.includes("Full Café Buyout")],
  ["my bookings", html.includes("My Bookings") && html.includes("Show My Bookings") && html.includes("9876543210")],
  ["about", html.includes("About BrewAndBean") && html.includes("Our Story") && html.includes("Opening Hours") && html.includes("BrewAndBean, Food Street, Surat")],
  ["cart drawer", html.includes("Your Cart") && html.includes("Proceed to Checkout")],
  ["checkout service", html.includes("Dine In") && html.includes("Parcel") && html.includes("Customer Details")],
  ["payment methods", html.includes("GPay / PhonePe / Paytm") && html.includes("Swipe at the counter") && html.includes("Pay at the counter")],
  ["gst bill", html.includes("GST (5%)") && html.includes("bill-box") && html.includes("Order Placed")],
  ["unverified payment", html.includes("Unverified")],
  ["upi not configured", html.includes("UPI is not configured. Choose Card or Cash at the counter.")],
  ["no upi id value", !/@(okhdfcbank|okaxis|okicici|oksbi|paytm|ybl|upi)\b/i.test(html) && !html.includes("upi://pay")],
  ["no qr leak", !html.includes("qrserver")],
  ["no card fields", !/cvv|card number/i.test(html)],
  ["admin demo", html.includes("Admin Login") && html.includes("Open Sample Admin (Demo)") && html.includes("Admin Panel")],
  ["no default admin", html.includes("no default admin password") && html.includes("ADMIN_PASSWORD")],
  ["admin crud", html.includes("Add Menu Item") && html.includes("Menu Items (") && html.includes("Orders (") && html.includes("Reviews (")],
  ["static label", html.includes("Static demo with sample data")],
  ["server limits", html.includes("Express server, MongoDB and payment processing do not run on GitHub Pages")],
  ["session only", html.includes("stay in this browser session only")],
  ["escaping", html.includes("function esc(")],
  ["iife scope", html.includes("(function(){") && html.includes('"use strict"')],
  ["no html comments", !html.includes("<!--")],
  ["no js line comments", !/^\s*\/\//m.test(html)],
  ["no console", !html.includes("console.")],
  ["icons present", ["logo", "music", "vegetarian", "fast", "menu", "upi", "card", "cash", "success"].every((n) => existsSync(new URL(n + ".svg", iconDir)))],
  ["responsive", html.includes("@media (max-width:760px)")]
];
let failed = 0;
for (const [name, ok] of checks) {
  if (!ok) { console.log("FAIL " + name); failed++; }
}
console.log(checks.length + " checks, " + failed + " failures");
process.exit(failed ? 1 : 0);
