---
name: Phone OTP Auth
description: Custom phone+OTP auth system replacing Clerk in Bazaar2Door
---

# Phone + OTP Auth System

Clerk was fully removed from runtime code (package stays installed, just unused).

## Architecture
- **DB tables**: `phone_users` (id, name, phone, createdAt), `phone_otp` (id, phone, otp, expiresAt, createdAt) — in `lib/db/src/schema/index.ts`
- **API routes**: POST `/api/auth/send-otp`, POST `/api/auth/verify-otp`, GET `/api/auth/user/:phone` — in `artifacts/api-server/src/routes/auth.ts`
- **Session**: AsyncStorage key `bazaar2door_phone_session_v2`, value `{ id, name, phone }`
- **Context**: `artifacts/bazaar2door/context/AppAuthContext.tsx` — `PhoneAuthProvider` exports `useAuth()` and `useUser()`

## Backward Compat
- `AppUser.emailAddresses[0].emailAddress` = phone number (so all existing order/booking attribution code works unchanged)
- `ClerkAuthProvider` is aliased to `PhoneAuthProvider` for any legacy references

## OTP Flow
- Server generates 4-digit OTP, stores in DB with 10-min expiry
- OTP returned in response body (shown in Alert since no SMS API)
- After verify: user created/found, session stored → redirected to tabs

## Admin Detection
- Admin = phone matching `settings.whatsappNumber` (siteSettings)
- `useIsAdmin(phone)` in `lib/admin.ts` normalises both sides (strips spaces/dashes, handles 0 vs 92 prefix)
- Admin phone changed via Admin → Settings → "Admin WhatsApp / Phone Number"

**Why:** User requested full Clerk removal for local delivery app without internet SMS dependency.
