const BASE = process.env.EXPO_PUBLIC_API_URL ?? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options?.headers ?? {}) },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  products: {
    list: () => req<unknown[]>("/products"),
    listByCategory: (category: string) => req<unknown[]>(`/products?category=${encodeURIComponent(category)}`),
    create: (body: unknown) => req<unknown>("/products", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: unknown) => req<unknown>(`/products/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    remove: (id: string) => req<unknown>(`/products/${id}`, { method: "DELETE" }),
  },
  medicines: {
    list: () =>
      req<{ data: unknown[]; total: number; page: number; limit: number }>("/medicines?limit=50"),
    search: (q: string, page: number, limit: number) =>
      req<{ data: unknown[]; total: number; page: number; limit: number }>(
        `/medicines?q=${encodeURIComponent(q)}&page=${page}&limit=${limit}`
      ),
    create: (body: unknown) => req<unknown>("/medicines", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: unknown) => req<unknown>(`/medicines/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    remove: (id: string) => req<unknown>(`/medicines/${id}`, { method: "DELETE" }),
  },
  doctors: {
    list: () => req<unknown[]>("/doctors"),
    create: (body: unknown) => req<unknown>("/doctors", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: unknown) => req<unknown>(`/doctors/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    remove: (id: string) => req<unknown>(`/doctors/${id}`, { method: "DELETE" }),
  },
  tutors: {
    list: () => req<unknown[]>("/tutors"),
    create: (body: unknown) => req<unknown>("/tutors", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: unknown) => req<unknown>(`/tutors/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    remove: (id: string) => req<unknown>(`/tutors/${id}`, { method: "DELETE" }),
  },
  rooms: {
    list: () => req<unknown[]>("/rooms"),
    create: (body: unknown) => req<unknown>("/rooms", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: unknown) => req<unknown>(`/rooms/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    remove: (id: string) => req<unknown>(`/rooms/${id}`, { method: "DELETE" }),
  },
  orders: {
    list: (userId: string) => req<unknown[]>(`/orders?userId=${encodeURIComponent(userId)}`),
    listAll: () => req<unknown[]>("/orders"),
    create: (body: unknown) => req<unknown>("/orders", { method: "POST", body: JSON.stringify(body) }),
    updateStatus: (id: string, status: string) =>
      req<unknown>(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  },
  bookings: {
    list: (userId: string) => req<unknown[]>(`/bookings?userId=${encodeURIComponent(userId)}`),
    listAll: () => req<unknown[]>("/bookings"),
    create: (body: unknown) => req<unknown>("/bookings", { method: "POST", body: JSON.stringify(body) }),
    updateStatus: (id: string, status: string) =>
      req<unknown>(`/bookings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  },
  notifications: {
    list: (userId: string) => req<unknown[]>(`/notifications?userId=${encodeURIComponent(userId)}`),
    markRead: (id: string) => req<unknown>(`/notifications/${id}/read`, { method: "PATCH" }),
    markAllRead: (userId: string) => req<unknown>("/notifications/read-all", { method: "PATCH", body: JSON.stringify({ userId }) }),
    send: (userId: string, title: string, message: string, type = "info") =>
      req<unknown>("/notifications", { method: "POST", body: JSON.stringify({ userId, title, message, type }) }),
    broadcast: (userIds: string[], title: string, message: string, type = "info") =>
      req<unknown>("/notifications/broadcast", { method: "POST", body: JSON.stringify({ userIds, title, message, type }) }),
  },
  settings: {
    get: () => req<Record<string, string>>("/settings"),
    save: (body: Record<string, string>) =>
      req<Record<string, string>>("/settings", { method: "POST", body: JSON.stringify(body) }),
  },
  auth: {
    signup: (name: string, phone: string, password: string) =>
      req<unknown>("/auth/signup", { method: "POST", body: JSON.stringify({ name, phone, password }) }),
    login: (phone: string, password: string) =>
      req<unknown>("/auth/login", { method: "POST", body: JSON.stringify({ phone, password }) }),
    getUser: (phone: string) => req<unknown>(`/auth/user/${encodeURIComponent(phone)}`),
    listUsers: () => req<{ id: string; name: string; phone: string; createdAt: string }[]>("/auth/users"),
    updateUser: (id: string, name: string) =>
      req<unknown>(`/auth/user/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ name }) }),
  },
  upload: {
    image: (data: string, mimeType: string) =>
      req<{ url: string }>("/upload", { method: "POST", body: JSON.stringify({ data, mimeType }) }),
  },
  seed: {
    run: () => req<unknown>("/seed", { method: "POST" }),
  },
  riderBookings: {
    list: (userId: string) => req<unknown[]>(`/rider-bookings?userId=${encodeURIComponent(userId)}`),
    listAll: () => req<unknown[]>("/rider-bookings"),
    create: (body: unknown) => req<unknown>("/rider-bookings", { method: "POST", body: JSON.stringify(body) }),
    updateStatus: (id: string, status: string) =>
      req<unknown>(`/rider-bookings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    cancel: (id: string) =>
      req<unknown>(`/rider-bookings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status: "Cancelled" }) }),
  },
};
