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
- 16 hotelling products (Desi Food, Fast Food, BBQ, Cakes & Bakes, Lunch Box, Sweets) with Unsplash image URLs
- 11 grocery products (Food, Meat, Cleaning, Beauty Care)
- 5 doctors, 4 tutors, 3 rooms
- 5 medicines

## API Field Naming
- POST /api/products expects camelCase: `subCategory`, `imageUrl` (NOT `sub_category`, `image_url`)
- mapProduct() in DataContext handles both cases: `r.imageUrl ?? r.image_url`

## Rules of Hooks Bug Fixed
- TabsLayout: early `return <Redirect>` was placed BEFORE `useEffect` — violates Rules of Hooks
- Fix: move all hooks before any conditional return

**Why:** The Expo Router TabsLayout had `if (!isSignedIn) return <Redirect>` before `useEffect`, causing "Invalid hook call" crash on web.
