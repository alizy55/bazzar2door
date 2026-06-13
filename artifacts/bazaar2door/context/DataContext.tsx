import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { api } from "@/lib/apiClient";

export type CategoryKey = "grocery" | "hotelling" | "medicine" | "consultation";

export interface Product {
  id: string;
  category: "grocery" | "hotelling" | "medicine";
  subCategory: string;
  name: string;
  description: string;
  price: number;
  unit: string;
  stock: number;
  imageUrl?: string;
}

export interface MedicineRecord {
  id: string;
  name: string;
  substitute0: string;
  substitute1: string;
  substitute2: string;
  substitute3: string;
  substitute4: string;
  sideEffect0: string;
  sideEffect1: string;
  sideEffect2: string;
  sideEffect3: string;
  sideEffect4: string;
  sideEffect5: string;
  sideEffect6: string;
  sideEffect7: string;
  sideEffect8: string;
  sideEffect9: string;
  sideEffect10: string;
  sideEffect11: string;
  sideEffect12: string;
  sideEffect13: string;
  sideEffect14: string;
  sideEffect15: string;
  sideEffect16: string;
  sideEffect17: string;
  sideEffect18: string;
  sideEffect19: string;
  sideEffect20: string;
  sideEffect21: string;
  sideEffect22: string;
  sideEffect23: string;
  sideEffect24: string;
  sideEffect25: string;
  sideEffect26: string;
  sideEffect27: string;
  sideEffect28: string;
  sideEffect29: string;
  sideEffect30: string;
  sideEffect31: string;
  use0: string;
  use1: string;
  use2: string;
  use3: string;
  use4: string;
  use5: string;
  use6: string;
  use7: string;
  use8: string;
  sideEffect32: string;
  sideEffect33: string;
  sideEffect34: string;
  sideEffect35: string;
  sideEffect36: string;
  sideEffect37: string;
  sideEffect38: string;
  sideEffect39: string;
  sideEffect40: string;
  sideEffect41: string;
  chemicalClass: string;
  habitForming: string;
  therapeuticClass: string;
  actionClass: string;
  price: number;
}

export interface HotelRoom {
  id: string;
  name: string;
  type: string;
  description: string;
  pricePerNight: number;
  capacity: number;
  available: boolean;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  experienceYears: number;
  fee: number;
  availableDays: string;
  availableTime: string;
}

export interface Tutor {
  id: string;
  name: string;
  subject: string;
  grade: string;
  experienceYears: number;
  hourlyRate: number;
  mode: string;
  rating: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus = "Pending" | "Confirmed" | "Processing" | "Out for Delivery" | "Delivered" | "Cancelled";

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  items: { productId: string; name: string; quantity: number; price: number }[];
  totalPrice: number;
  status: OrderStatus;
  deliveryAddress: string;
  area: string;
  phone: string;
  latitude?: string | null;
  longitude?: string | null;
  createdAt: string;
}

export type BookingType = "doctor" | "tutor" | "room";
export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

export type RiderStatus = "Pending" | "Accepted" | "On the Way" | "Delivered" | "Cancelled";

export interface RiderBooking {
  id: string;
  userId: string;
  userEmail: string;
  phone: string;
  pickupAddress: string;
  deliveryAddress: string;
  description: string;
  status: RiderStatus;
  fee: number;
  createdAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  userEmail: string;
  type: BookingType;
  resourceId: string;
  resourceName: string;
  date: string;
  notes: string;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "order" | "booking" | "general";
  read: boolean;
  createdAt: string;
}

export interface CartItemMeta {
  name: string;
  price: number;
  unit: string;
  category: string;
}

interface DataState {
  products: Product[];
  medicines: MedicineRecord[];
  rooms: HotelRoom[];
  doctors: Doctor[];
  tutors: Tutor[];
  cart: CartItem[];
  cartMeta: Record<string, CartItemMeta>;
  orders: Order[];
  bookings: Booking[];
  riderBookings: RiderBooking[];
  notifications: AppNotification[];
  allOrders: Order[];
  allBookings: Booking[];
  ready: boolean;
  apiError: boolean;

  addToCart: (productId: string, quantity?: number, meta?: CartItemMeta) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;

  placeOrder: (input: { userId: string; userEmail: string; deliveryAddress: string; area: string; phone: string; latitude?: string | null; longitude?: string | null }) => Promise<Order | null>;

  createBooking: (input: Omit<Booking, "id" | "createdAt" | "status">) => Promise<Booking>;
  cancelBooking: (id: string) => Promise<void>;

  bookRider: (input: Omit<RiderBooking, "id" | "createdAt" | "status" | "fee">) => Promise<RiderBooking>;
  cancelRiderBooking: (id: string) => Promise<void>;

  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: (userId: string) => Promise<void>;
  unreadCount: (userId: string) => number;

  saveProduct: (p: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  saveMedicine: (m: MedicineRecord & { price?: number; description?: string; unit?: string; stock?: number }) => Promise<void>;
  deleteMedicine: (id: string) => Promise<void>;

  saveDoctor: (d: Doctor) => Promise<void>;
  deleteDoctor: (id: string) => Promise<void>;

  saveTutor: (t: Tutor) => Promise<void>;
  deleteTutor: (id: string) => Promise<void>;

  saveRoom: (r: HotelRoom) => Promise<void>;
  deleteRoom: (id: string) => Promise<void>;

  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  updateBookingStatus: (id: string, status: BookingStatus) => Promise<void>;

  refreshUserData: (userId: string) => Promise<void>;
  refreshAdminData: () => Promise<void>;
  refreshCatalog: () => Promise<void>;

  newOrderCount: number;
  clearNewOrderCount: () => void;
}

const CART_KEY = "bazaar2door_cart_v1";
const CART_META_KEY = "bazaar2door_cart_meta_v1";

const DataContext = createContext<DataState | undefined>(undefined);

function mapProduct(r: Record<string, unknown>): Product {
  const rawImg = r.imageUrl ?? r.image_url;
  return {
    id: String(r.id),
    category: r.category as Product["category"],
    subCategory: String(r.subCategory ?? r.sub_category ?? ""),
    name: String(r.name),
    description: String(r.description ?? ""),
    price: Number(r.price),
    unit: String(r.unit ?? "piece"),
    stock: Number(r.stock ?? 0),
    imageUrl: rawImg ? String(rawImg) : undefined,
  };
}

function mapMedicine(r: Record<string, unknown>): MedicineRecord {
  return {
    id: String(r.id),
    name: String(r.name),
    substitute0: String(r.substitute0 ?? r.substitute_0 ?? ""),
    substitute1: String(r.substitute1 ?? r.substitute_1 ?? ""),
    substitute2: String(r.substitute2 ?? r.substitute_2 ?? ""),
    substitute3: String(r.substitute3 ?? r.substitute_3 ?? ""),
    substitute4: String(r.substitute4 ?? r.substitute_4 ?? ""),
    sideEffect0: String(r.sideEffect0 ?? r.side_effect_0 ?? ""),
    sideEffect1: String(r.sideEffect1 ?? r.side_effect_1 ?? ""),
    sideEffect2: String(r.sideEffect2 ?? r.side_effect_2 ?? ""),
    sideEffect3: String(r.sideEffect3 ?? r.side_effect_3 ?? ""),
    sideEffect4: String(r.sideEffect4 ?? r.side_effect_4 ?? ""),
    sideEffect5: String(r.sideEffect5 ?? r.side_effect_5 ?? ""),
    sideEffect6: String(r.sideEffect6 ?? r.side_effect_6 ?? ""),
    sideEffect7: String(r.sideEffect7 ?? r.side_effect_7 ?? ""),
    sideEffect8: String(r.sideEffect8 ?? r.side_effect_8 ?? ""),
    sideEffect9: String(r.sideEffect9 ?? r.side_effect_9 ?? ""),
    sideEffect10: String(r.sideEffect10 ?? r.side_effect_10 ?? ""),
    sideEffect11: String(r.sideEffect11 ?? r.side_effect_11 ?? ""),
    sideEffect12: String(r.sideEffect12 ?? r.side_effect_12 ?? ""),
    sideEffect13: String(r.sideEffect13 ?? r.side_effect_13 ?? ""),
    sideEffect14: String(r.sideEffect14 ?? r.side_effect_14 ?? ""),
    sideEffect15: String(r.sideEffect15 ?? r.side_effect_15 ?? ""),
    sideEffect16: String(r.sideEffect16 ?? r.side_effect_16 ?? ""),
    sideEffect17: String(r.sideEffect17 ?? r.side_effect_17 ?? ""),
    sideEffect18: String(r.sideEffect18 ?? r.side_effect_18 ?? ""),
    sideEffect19: String(r.sideEffect19 ?? r.side_effect_19 ?? ""),
    sideEffect20: String(r.sideEffect20 ?? r.side_effect_20 ?? ""),
    sideEffect21: String(r.sideEffect21 ?? r.side_effect_21 ?? ""),
    sideEffect22: String(r.sideEffect22 ?? r.side_effect_22 ?? ""),
    sideEffect23: String(r.sideEffect23 ?? r.side_effect_23 ?? ""),
    sideEffect24: String(r.sideEffect24 ?? r.side_effect_24 ?? ""),
    sideEffect25: String(r.sideEffect25 ?? r.side_effect_25 ?? ""),
    sideEffect26: String(r.sideEffect26 ?? r.side_effect_26 ?? ""),
    sideEffect27: String(r.sideEffect27 ?? r.side_effect_27 ?? ""),
    sideEffect28: String(r.sideEffect28 ?? r.side_effect_28 ?? ""),
    sideEffect29: String(r.sideEffect29 ?? r.side_effect_29 ?? ""),
    sideEffect30: String(r.sideEffect30 ?? r.side_effect_30 ?? ""),
    sideEffect31: String(r.sideEffect31 ?? r.side_effect_31 ?? ""),
    use0: String(r.use0 ?? ""),
    use1: String(r.use1 ?? ""),
    use2: String(r.use2 ?? ""),
    use3: String(r.use3 ?? ""),
    use4: String(r.use4 ?? ""),
    use5: String(r.use5 ?? ""),
    use6: String(r.use6 ?? ""),
    use7: String(r.use7 ?? ""),
    use8: String(r.use8 ?? ""),
    sideEffect32: String(r.sideEffect32 ?? ""),
    sideEffect33: String(r.sideEffect33 ?? ""),
    sideEffect34: String(r.sideEffect34 ?? ""),
    sideEffect35: String(r.sideEffect35 ?? ""),
    sideEffect36: String(r.sideEffect36 ?? ""),
    sideEffect37: String(r.sideEffect37 ?? ""),
    sideEffect38: String(r.sideEffect38 ?? ""),
    sideEffect39: String(r.sideEffect39 ?? ""),
    sideEffect40: String(r.sideEffect40 ?? ""),
    sideEffect41: String(r.sideEffect41 ?? ""),
    chemicalClass: String(r.chemicalClass ?? r.chemical_class ?? ""),
    habitForming: String(r.habitForming ?? r.habit_forming ?? ""),
    therapeuticClass: String(r.therapeuticClass ?? r.therapeutic_class ?? ""),
    actionClass: String(r.actionClass ?? r.action_class ?? ""),
    price: Number(r.price ?? 0),
  };
}

function mapDoctor(r: Record<string, unknown>): Doctor {
  return {
    id: String(r.id),
    name: String(r.name),
    specialty: String(r.specialty ?? ""),
    hospital: String(r.hospital ?? ""),
    experienceYears: Number(r.experienceYears ?? r.experience_years ?? 0),
    fee: Number(r.fee),
    availableDays: String(r.availableDays ?? r.available_days ?? ""),
    availableTime: String(r.availableTime ?? r.available_time ?? ""),
  };
}

function mapTutor(r: Record<string, unknown>): Tutor {
  return {
    id: String(r.id),
    name: String(r.name),
    subject: String(r.subject ?? ""),
    grade: String(r.grade ?? ""),
    experienceYears: Number(r.experienceYears ?? r.experience_years ?? 0),
    hourlyRate: Number(r.hourlyRate ?? r.hourly_rate ?? 0),
    mode: String(r.mode ?? "Online"),
    rating: Number(r.rating ?? 0),
  };
}

function mapRoom(r: Record<string, unknown>): HotelRoom {
  return {
    id: String(r.id),
    name: String(r.name),
    type: String(r.type ?? ""),
    description: String(r.description ?? ""),
    pricePerNight: Number(r.pricePerNight ?? r.price_per_night ?? 0),
    capacity: Number(r.capacity ?? 1),
    available: Boolean(r.available ?? true),
  };
}

function mapOrder(r: Record<string, unknown>): Order {
  return {
    id: String(r.id),
    userId: String(r.userId ?? r.user_id),
    userEmail: String(r.userEmail ?? r.user_email),
    items: (r.items as Order["items"]) ?? [],
    totalPrice: Number(r.totalPrice ?? r.total_price),
    status: (r.status as OrderStatus) ?? "Processing",
    deliveryAddress: String(r.deliveryAddress ?? r.delivery_address ?? ""),
    area: String(r.area ?? ""),
    phone: String(r.phone ?? ""),
    latitude: r.latitude != null ? String(r.latitude) : null,
    longitude: r.longitude != null ? String(r.longitude) : null,
    createdAt: String(r.createdAt ?? r.created_at ?? new Date().toISOString()),
  };
}

function mapBooking(r: Record<string, unknown>): Booking {
  return {
    id: String(r.id),
    userId: String(r.userId ?? r.user_id),
    userEmail: String(r.userEmail ?? r.user_email),
    type: (r.type as BookingType) ?? "doctor",
    resourceId: String(r.resourceId ?? r.resource_id),
    resourceName: String(r.resourceName ?? r.resource_name),
    date: String(r.date ?? ""),
    notes: String(r.notes ?? ""),
    totalPrice: Number(r.totalPrice ?? r.total_price ?? 0),
    status: (r.status as BookingStatus) ?? "Pending",
    createdAt: String(r.createdAt ?? r.created_at ?? new Date().toISOString()),
  };
}

function mapRiderBooking(r: Record<string, unknown>): RiderBooking {
  return {
    id: String(r.id),
    userId: String(r.userId ?? r.user_id),
    userEmail: String(r.userEmail ?? r.user_email),
    phone: String(r.phone ?? ""),
    pickupAddress: String(r.pickupAddress ?? r.pickup_address ?? ""),
    deliveryAddress: String(r.deliveryAddress ?? r.delivery_address ?? ""),
    description: String(r.description ?? ""),
    status: (r.status as RiderStatus) ?? "Pending",
    fee: Number(r.fee ?? 50),
    createdAt: String(r.createdAt ?? r.created_at ?? new Date().toISOString()),
  };
}

function mapNotification(r: Record<string, unknown>): AppNotification {
  return {
    id: String(r.id),
    userId: String(r.userId ?? r.user_id),
    title: String(r.title),
    message: String(r.message),
    type: (r.type as AppNotification["type"]) ?? "general",
    read: Boolean(r.read),
    createdAt: String(r.createdAt ?? r.created_at ?? new Date().toISOString()),
  };
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [medicines, setMedicines] = useState<MedicineRecord[]>([]);
  const [rooms, setRooms] = useState<HotelRoom[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartMeta, setCartMeta] = useState<Record<string, CartItemMeta>>({});
  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [riderBookings, setRiderBookings] = useState<RiderBooking[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [newOrderCount, setNewOrderCount] = useState(0);
  const lastKnownOrderCount = useRef(-1);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [ready, setReady] = useState(false);
  const [apiError, setApiError] = useState(false);
  const currentUserRef = useRef<string>("");

  const refreshCatalog = useCallback(async () => {
    try {
      const [prods, docs, tuts, rms, meds] = await Promise.all([
        api.products.list(),
        api.doctors.list(),
        api.tutors.list(),
        api.rooms.list(),
        api.medicines.list(),
      ]);
      setProducts((prods as Record<string, unknown>[]).map(mapProduct));
      setDoctors((docs as Record<string, unknown>[]).map(mapDoctor));
      setTutors((tuts as Record<string, unknown>[]).map(mapTutor));
      setRooms((rms as Record<string, unknown>[]).map(mapRoom));
      setMedicines(((meds as { data: Record<string, unknown>[] }).data ?? []).map(mapMedicine));
      setApiError(false);
    } catch {
      setApiError(true);
    }
  }, []);

  const refreshUserData = useCallback(async (userId: string) => {
    if (!userId) return;
    currentUserRef.current = userId;
    try {
      const [ords, bks, notifs, rbs] = await Promise.all([
        api.orders.list(userId),
        api.bookings.list(userId),
        api.notifications.list(userId),
        api.riderBookings.list(userId),
      ]);
      setOrders((ords as Record<string, unknown>[]).map(mapOrder));
      setBookings((bks as Record<string, unknown>[]).map(mapBooking));
      setNotifications((notifs as Record<string, unknown>[]).map(mapNotification));
      setRiderBookings((rbs as Record<string, unknown>[]).map(mapRiderBooking));
    } catch {
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    try {
      const [ords, bks] = await Promise.all([
        api.orders.listAll(),
        api.bookings.listAll(),
      ]);
      const mapped = (ords as Record<string, unknown>[]).map(mapOrder);
      setAllOrders(mapped);
      setAllBookings((bks as Record<string, unknown>[]).map(mapBooking));
      const count = mapped.length;
      if (lastKnownOrderCount.current === -1) {
        lastKnownOrderCount.current = count;
      } else if (count > lastKnownOrderCount.current) {
        const diff = count - lastKnownOrderCount.current;
        setNewOrderCount((prev) => prev + diff);
        lastKnownOrderCount.current = count;
      }
    } catch (e) {
      console.error("refreshAdminData failed", e);
    }
  }, []);

  const clearNewOrderCount = useCallback(() => {
    setNewOrderCount(0);
    lastKnownOrderCount.current = allOrders.length;
  }, [allOrders.length]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(CART_KEY);
        if (raw) setCart(JSON.parse(raw));
        const metaRaw = await AsyncStorage.getItem(CART_META_KEY);
        if (metaRaw) setCartMeta(JSON.parse(metaRaw));
      } catch {}
      await refreshCatalog();
      setReady(true);
    })();
  }, [refreshCatalog]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(CART_KEY, JSON.stringify(cart)).catch(() => {});
    AsyncStorage.setItem(CART_META_KEY, JSON.stringify(cartMeta)).catch(() => {});
  }, [cart, cartMeta, ready]);

  const addToCart = useCallback((productId: string, quantity: number = 1, meta?: CartItemMeta) => {
    if (meta) {
      setCartMeta((prev) => ({ ...prev, [productId]: meta }));
    }
    setCart((prev) => {
      const existing = prev.find((x) => x.productId === productId);
      if (existing) {
        return prev.map((x) => x.productId === productId ? { ...x, quantity: x.quantity + quantity } : x);
      }
      return [...prev, { productId, quantity }];
    });
  }, []);

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((x) => x.productId !== productId);
      return prev.map((x) => (x.productId === productId ? { ...x, quantity } : x));
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((x) => x.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(() => cart.reduce((s, x) => s + x.quantity, 0), [cart]);
  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      const price = product?.price ?? cartMeta[item.productId]?.price ?? 0;
      return sum + price * item.quantity;
    }, 0);
  }, [cart, products, cartMeta]);

  const placeOrder = useCallback(
    async (input: { userId: string; userEmail: string; deliveryAddress: string; area: string; phone: string; latitude?: string | null; longitude?: string | null }) => {
      if (cart.length === 0) return null;
      const items = cart.map((item) => {
        const product = products.find((p) => p.id === item.productId);
        const meta = cartMeta[item.productId];
        return { productId: item.productId, name: product?.name ?? meta?.name ?? "Unknown", quantity: item.quantity, price: product?.price ?? meta?.price ?? 0 };
      });
      try {
        const raw = await api.orders.create({
          id: `ord_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
          userId: input.userId,
          userEmail: input.userEmail,
          items,
          totalPrice: String(cartTotal),
          deliveryAddress: input.deliveryAddress,
          area: input.area,
          phone: input.phone,
          status: "Processing",
          latitude: input.latitude ?? null,
          longitude: input.longitude ?? null,
        });
        const order = mapOrder(raw as Record<string, unknown>);
        setCart([]);
        await refreshUserData(input.userId);
        return order;
      } catch {
        return null;
      }
    },
    [cart, products, cartMeta, cartTotal, refreshUserData]
  );

  const createBooking = useCallback(
    async (input: Omit<Booking, "id" | "createdAt" | "status">) => {
      const raw = await api.bookings.create({
        id: `bk_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
        ...input,
        totalPrice: String(input.totalPrice),
        status: "Pending",
      });
      const booking = mapBooking(raw as Record<string, unknown>);
      await refreshUserData(input.userId);
      return booking;
    },
    [refreshUserData]
  );

  const cancelBooking = useCallback(async (id: string) => {
    await api.bookings.updateStatus(id, "Cancelled");
    if (currentUserRef.current) await refreshUserData(currentUserRef.current);
  }, [refreshUserData]);

  const bookRider = useCallback(
    async (input: Omit<RiderBooking, "id" | "createdAt" | "status" | "fee">) => {
      const raw = await api.riderBookings.create({
        id: `rb_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
        ...input,
        fee: "50",
        status: "Pending",
      });
      const rb = mapRiderBooking(raw as Record<string, unknown>);
      await refreshUserData(input.userId);
      return rb;
    },
    [refreshUserData]
  );

  const cancelRiderBooking = useCallback(async (id: string) => {
    await api.riderBookings.cancel(id);
    if (currentUserRef.current) await refreshUserData(currentUserRef.current);
  }, [refreshUserData]);

  const markNotificationRead = useCallback(async (id: string) => {
    await api.notifications.markRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(async (userId: string) => {
    await api.notifications.markAllRead(userId);
    setNotifications((prev) => prev.map((n) => (n.userId === userId ? { ...n, read: true } : n)));
  }, []);

  const unreadCount = useCallback(
    (userId: string) => notifications.filter((n) => n.userId === userId && !n.read).length,
    [notifications]
  );

  const saveProduct = useCallback(async (p: Product) => {
    const existing = products.find((x) => x.id === p.id);
    const body = { ...p, price: String(p.price) };
    if (existing) {
      await api.products.update(p.id, body);
    } else {
      await api.products.create(body);
    }
    await refreshCatalog();
  }, [products, refreshCatalog]);

  const deleteProduct = useCallback(async (id: string) => {
    await api.products.remove(id);
    await refreshCatalog();
  }, [refreshCatalog]);

  const saveMedicine = useCallback(async (m: MedicineRecord & { price?: number; description?: string; unit?: string; stock?: number }) => {
    const body = {
      id: m.id,
      name: m.name,
      substitute0: m.substitute0 ?? "",
      substitute1: m.substitute1 ?? "",
      substitute2: m.substitute2 ?? "",
      substitute3: m.substitute3 ?? "",
      substitute4: m.substitute4 ?? "",
      sideEffect0: m.sideEffect0 ?? "",
      sideEffect1: m.sideEffect1 ?? "",
      sideEffect2: m.sideEffect2 ?? "",
      sideEffect3: m.sideEffect3 ?? "",
      sideEffect4: m.sideEffect4 ?? "",
      sideEffect5: m.sideEffect5 ?? "",
      sideEffect6: m.sideEffect6 ?? "",
      sideEffect7: m.sideEffect7 ?? "",
      sideEffect8: m.sideEffect8 ?? "",
      sideEffect9: m.sideEffect9 ?? "",
      sideEffect10: m.sideEffect10 ?? "",
      sideEffect11: m.sideEffect11 ?? "",
      sideEffect12: m.sideEffect12 ?? "",
      sideEffect13: m.sideEffect13 ?? "",
      sideEffect14: m.sideEffect14 ?? "",
      sideEffect15: m.sideEffect15 ?? "",
      sideEffect16: m.sideEffect16 ?? "",
      sideEffect17: m.sideEffect17 ?? "",
      sideEffect18: m.sideEffect18 ?? "",
      sideEffect19: m.sideEffect19 ?? "",
      sideEffect20: m.sideEffect20 ?? "",
      sideEffect21: m.sideEffect21 ?? "",
      sideEffect22: m.sideEffect22 ?? "",
      sideEffect23: m.sideEffect23 ?? "",
      sideEffect24: m.sideEffect24 ?? "",
      sideEffect25: m.sideEffect25 ?? "",
      sideEffect26: m.sideEffect26 ?? "",
      sideEffect27: m.sideEffect27 ?? "",
      sideEffect28: m.sideEffect28 ?? "",
      sideEffect29: m.sideEffect29 ?? "",
      sideEffect30: m.sideEffect30 ?? "",
      sideEffect31: m.sideEffect31 ?? "",
      use0: m.use0 ?? "",
      use1: m.use1 ?? "",
      use2: m.use2 ?? "",
      use3: m.use3 ?? "",
      use4: m.use4 ?? "",
      use5: m.use5 ?? "",
      use6: m.use6 ?? "",
      use7: m.use7 ?? "",
      use8: m.use8 ?? "",
    };
    const exists = medicines.find((x) => x.id === m.id);
    if (exists) {
      await api.medicines.update(m.id, body);
    } else {
      await api.medicines.create(body);
    }
    await refreshCatalog();
  }, [medicines, refreshCatalog]);

  const deleteMedicine = useCallback(async (id: string) => {
    await api.medicines.remove(id);
    await refreshCatalog();
  }, [refreshCatalog]);

  const saveDoctor = useCallback(async (d: Doctor) => {
    const existing = doctors.find((x) => x.id === d.id);
    const body = { ...d, fee: String(d.fee) };
    if (existing) {
      await api.doctors.update(d.id, body);
    } else {
      await api.doctors.create(body);
    }
    await refreshCatalog();
  }, [doctors, refreshCatalog]);

  const deleteDoctor = useCallback(async (id: string) => {
    await api.doctors.remove(id);
    await refreshCatalog();
  }, [refreshCatalog]);

  const saveTutor = useCallback(async (t: Tutor) => {
    const existing = tutors.find((x) => x.id === t.id);
    const body = { ...t, hourlyRate: String(t.hourlyRate), rating: String(t.rating) };
    if (existing) {
      await api.tutors.update(t.id, body);
    } else {
      await api.tutors.create(body);
    }
    await refreshCatalog();
  }, [tutors, refreshCatalog]);

  const deleteTutor = useCallback(async (id: string) => {
    await api.tutors.remove(id);
    await refreshCatalog();
  }, [refreshCatalog]);

  const saveRoom = useCallback(async (r: HotelRoom) => {
    const existing = rooms.find((x) => x.id === r.id);
    const body = { ...r, pricePerNight: String(r.pricePerNight) };
    if (existing) {
      await api.rooms.update(r.id, body);
    } else {
      await api.rooms.create(body);
    }
    await refreshCatalog();
  }, [rooms, refreshCatalog]);

  const deleteRoom = useCallback(async (id: string) => {
    await api.rooms.remove(id);
    await refreshCatalog();
  }, [refreshCatalog]);

  const updateOrderStatus = useCallback(async (id: string, status: OrderStatus) => {
    await api.orders.updateStatus(id, status);
    setAllOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o));
    if (currentUserRef.current) await refreshUserData(currentUserRef.current);
  }, [refreshUserData]);

  const updateBookingStatus = useCallback(async (id: string, status: BookingStatus) => {
    await api.bookings.updateStatus(id, status);
    setAllBookings((prev) => prev.map((b) => b.id === id ? { ...b, status } : b));
    if (currentUserRef.current) await refreshUserData(currentUserRef.current);
  }, [refreshUserData]);

  const value: DataState = {
    products, medicines, rooms, doctors, tutors,
    cart, cartMeta, orders, bookings, riderBookings, notifications,
    allOrders, allBookings,
    ready, apiError,
    addToCart, updateCartQty, removeFromCart, clearCart,
    cartCount, cartTotal,
    placeOrder, createBooking, cancelBooking,
    bookRider, cancelRiderBooking,
    markNotificationRead, markAllNotificationsRead, unreadCount,
    saveProduct, deleteProduct,
    saveMedicine, deleteMedicine,
    saveDoctor, deleteDoctor,
    saveTutor, deleteTutor,
    saveRoom, deleteRoom,
    updateOrderStatus, updateBookingStatus,
    refreshUserData, refreshAdminData, refreshCatalog,
    newOrderCount, clearNewOrderCount,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}

export function newProductId() {
  return `p_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}
export function newDoctorId() {
  return `doc_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}
export function newTutorId() {
  return `tut_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}
export function newRoomId() {
  return `room_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}
