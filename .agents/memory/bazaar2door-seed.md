---
name: Bazaar2Door Seed Data & Admin
description: Admin credentials, seeded data counts, and API field naming rules for Bazaar2Door
---

## Admin Credentials
- Phone: `923279122759`
- Password: `Admin@1234`
- Name: Admin Bazaar2Door
- Admin detection: phone matches `whatsappNumber` in siteSettings

## Seeded Data (as of June 2026)
- 100+ hotelling products (Desi Food, Fast Food, BBQ, Cakes & Bakes, Lunch Box, Sweets) with Unsplash image URLs
- 156+ grocery products (Food, Meat, Cleaning, Beauty Care)
- 5 doctors, 4 tutors, 3 rooms
- 213 medicines (12 hardcoded + 201 bulk-imported from `artifacts/api-server/data/medicines_import.json`)

## To Re-seed
- POST /api/seed — seeds all products, doctors, tutors, medicines
- Medicines bulk import reads from `artifacts/api-server/data/medicines_import.json` if it exists
- The JSON file at `exports/medicines_full.json` is the source; copy to `data/medicines_import.json` if needed

## API Field Naming
- POST /api/products expects camelCase: `subCategory`, `imageUrl` (NOT `sub_category`, `image_url`)
- mapProduct() in DataContext handles both cases: `r.imageUrl ?? r.image_url`

## Session Key
- Current session key: `bazaar2door_phone_session_v3` (includes profileImage)

## Profile Image Upload (Admin)
- Admin sees camera icon overlay on their avatar in profile.tsx
- Taps → expo-image-picker → base64 → POST /api/upload → saves URL to phoneUsers.profileImage via PATCH /api/auth/user/:id
- Non-admins see read-only avatar (letter or image)

## Rules of Hooks Bug Fixed
- TabsLayout: early `return <Redirect>` was placed BEFORE `useEffect` — violates Rules of Hooks
- Fix: move all hooks before any conditional return

**Why:** The Expo Router TabsLayout had `if (!isSignedIn) return <Redirect>` before `useEffect`, causing "Invalid hook call" crash on web.
