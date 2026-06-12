# Bazaar2Door

Expo (React Native) mobile app for Talagang (PKR) with 4 categories and two panels: Customer (browse, order, book) and Admin (manage everything).

## Stack
- Expo Router + React Native + TypeScript
- Authentication: Clerk (email/password + Google OAuth)
- Backend: Express API server (`artifacts/api-server`) at `/api`
- Database: PostgreSQL (Replit managed) via Drizzle ORM
- Cart: AsyncStorage (local, per-device)
- UI: Inter font, Feather icons, expo-linear-gradient
- Theme: Green (#1f7a3a) primary + Orange (#ff7a1a) accent

## Categories
1. **Grocery** — Food, Cleaning, Meat, Beauty Care
2. **Hotelling** — Desi Food, Fast Food, Cakes & Bakes, Sweets, Lunch Box
3. **Medicine** — Pharmacy items
4. **Consultation** — Medical doctors + Educational tutors

## API Routes (all under `/api`)
- `GET/POST /products` — product catalog
- `PUT/DELETE /products/:id`
- `GET/POST /doctors`, `PUT/DELETE /doctors/:id`
- `GET/POST /tutors`, `PUT/DELETE /tutors/:id`
- `GET/POST /rooms`, `PUT/DELETE /rooms/:id`
- `GET/POST /orders`, `PATCH /orders/:id/status`
- `GET/POST /bookings`, `PATCH /bookings/:id/status`
- `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`
- `POST /seed` — insert seed data (idempotent)
- `GET /healthz` — health check

## DB Schema (Drizzle ORM)
Tables: `products`, `doctors`, `tutors`, `rooms`, `orders`, `bookings`, `notifications`
Schema file: `lib/db/src/schema/index.ts`
Push schema: `pnpm --filter @workspace/db run push-force`

## App Routes
- `/(auth)/sign-in`, `/(auth)/sign-up` — Clerk auth
- `/(tabs)` — Home, Orders, Notifications, Cart, Profile
- `/category/[type]` — browse grocery | hotelling | medicine | consultation
- `/checkout` — place orders (cash on delivery)
- `/book/[type]` — doctor | tutor | room bookings
- `/admin` — admin panel (CRUD for all entities + order/booking status)

## Admin Access
Default admin email: `attiamehwish@gmail.com` (overridable via AsyncStorage key `b2d_admin_email`)
Admin WhatsApp: 923279122759

## DataContext
`artifacts/bazaar2door/context/DataContext.tsx` — fetches catalog from API on mount, user-specific data (orders, bookings, notifications) via `refreshUserData(userId)` called from tabs layout. Cart stays in AsyncStorage.

## Running
- Expo workflow: `pnpm --filter @workspace/bazaar2door run dev`
- API Server workflow: `pnpm --filter @workspace/api-server run dev`
- API server reads `DATABASE_URL`, `PORT` from env
