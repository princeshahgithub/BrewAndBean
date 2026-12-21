export const getAdminPassword = () => sessionStorage.getItem("bnb_admin") || "";
export const setAdminPassword = (p) => sessionStorage.setItem("bnb_admin", p);
export const clearAdminPassword = () => sessionStorage.removeItem("bnb_admin");

async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json" };
  const admin = getAdminPassword();
  if (admin) headers["x-admin-password"] = admin;
  if (options.bookingToken) headers["x-booking-token"] = options.bookingToken;
  const res = await fetch("/api/" + path, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const list = (c, query) => request(c + (query ? "?" + new URLSearchParams(query) : ""));
export const create = (c, doc) => request(c, { method: "POST", body: doc });
export const update = (c, id, doc, bookingToken) => request(`${c}/${id}`, { method: "PUT", body: doc, bookingToken });
export const remove = (c, id, bookingToken) => request(`${c}/${id}`, { method: "DELETE", bookingToken });
