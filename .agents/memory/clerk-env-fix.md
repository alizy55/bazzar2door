---
name: Clerk env var mapping for Expo
description: The Expo dev script maps the wrong env var for Clerk — fix documented here.
---

The Replit shared env var is `VITE_CLERK_PUBLISHABLE_KEY` (set by Replit Clerk integration).
The Expo dev script in `artifacts/bazaar2door/package.json` must use:
`EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=$VITE_CLERK_PUBLISHABLE_KEY`

**Why:** The original script used `$CLERK_PUBLISHABLE_KEY` which was never set. This caused `hasClerk` to be false, falling back to `GuestAuthProvider` with `isSignedIn: true` always — login/signup never showed.

**How to apply:** If Clerk auth stops working again, check `package.json` dev script maps `$VITE_CLERK_PUBLISHABLE_KEY`, not `$CLERK_PUBLISHABLE_KEY`.
