

export const CATEGORIES = ["Pizza", "Burger", "Pasta", "Fries", "Drinks", "Dessert", "Nachos"];

export const cafeInfo = {
  address: "BrewAndBean, Food Street, Surat",
  phone: "+91 7567671036",
  email: "hello@brewandbean.example",
  timing: "8:00 AM – 10:00 PM, All Days",
  ambience: "A pure-veg café with cozy indoor seating, warm fairy lights, live music evenings and a breezy rooftop area."
};

export const hoursData = [
  ["Monday - Friday", "8:00 AM - 10:00 PM"],
  ["Saturday",        "8:00 AM - 11:00 PM"],
  ["Sunday",          "9:00 AM - 11:00 PM"]
];

export const cafeFeatures = [
  { icon: "parking", title: "Parking Available", desc: "Dedicated two-wheeler and car parking nearby." },
  { icon: "music",   title: "Live Music",        desc: "Live acoustic sessions every weekend evening." },
  { icon: "outdoor", title: "Outdoor Seating",   desc: "Open rooftop and garden seating options." },
  { icon: "pet",     title: "Pet Friendly",      desc: "Well-behaved pets are always welcome." },
  { icon: "party",   title: "Party Bookings",    desc: "Birthday and celebration setups on request." }
];

export const offersData = [
  { icon: "group",       title: "Bulk Booking Offer",        desc: "Reserve a table for 10 or more guests and get 15% off your total food bill.", tag: "10+ Guests" },
  { icon: "celebration", title: "Group Celebration Special", desc: "Book 15 or more seats for a birthday or party and get a free dessert platter.", tag: "15+ Guests" },
  { icon: "cafe",        title: "Full Café Buyout",          desc: "Reserve the entire café for private events and get complimentary decor setup.", tag: "Full Cafe" }
];

export const reservationOptions = [
  { id: "window", name: "Window Table", icon: "window", capacity: "2 - 4 Guests",
    img: "https://images.pexels.com/photos/1581384/pexels-photo-1581384.jpeg?auto=compress&cs=tinysrgb&w=800",
    desc: "A cozy two-to-four seater right by the window, great for a relaxed coffee or casual catch-up.",
    features: ["Natural daylight", "Street view", "Quiet corner"] },
  { id: "rooftop", name: "Rooftop Seating", icon: "rooftop", capacity: "2 - 6 Guests",
    img: "https://images.pexels.com/photos/2544829/pexels-photo-2544829.jpeg?auto=compress&cs=tinysrgb&w=800",
    desc: "Open-air rooftop seating with string lights, perfect for evenings and sunset views.",
    features: ["Open air", "Evening string lights", "Great for photos"] },
  { id: "booth", name: "Private Booth", icon: "sofa", capacity: "4 - 8 Guests",
    img: "https://images.pexels.com/photos/1058277/pexels-photo-1058277.jpeg?auto=compress&cs=tinysrgb&w=800",
    desc: "A semi-private booth ideal for family meals or small get-togethers.",
    features: ["Semi-private", "Comfortable sofas", "Good for families"] },
  { id: "party", name: "Group / Party Table", icon: "celebration", capacity: "8 - 15 Guests",
    img: "https://images.pexels.com/photos/587741/pexels-photo-587741.jpeg?auto=compress&cs=tinysrgb&w=800",
    desc: "Large combined seating for birthdays, celebrations and group hangouts, with optional decoration setup.",
    features: ["Large group seating", "Birthday setup available", "Music on request"] }
];

export const CAFE_UPI_ID = import.meta.env.VITE_CAFE_UPI_ID || "";
const TAX_RATE = 0.05;

export function billBreakdown(subtotal) {
  const tax = Math.round(subtotal * TAX_RATE);
  return { subtotal, tax, grand: subtotal + tax };
}
