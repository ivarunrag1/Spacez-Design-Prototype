# Spacez · Group Wishlist (working prototype)

Concept for the Spacez Associate Product Designer assignment (problem 1: choosing a villa as a group).
Friends save villas to one shared list, see live per-person prices for the same dates, pick with
"Count me in / Not for me" + notes, and recover when the favourite sells out.

Everything runs in the browser (no backend). Data resets on refresh.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
```

## Deploy (Vercel)
```bash
npx vercel login   # once
npx vercel --prod  # framework: Vite, output: dist (auto-detected)
```
Netlify works too: build command `npm run build`, publish directory `dist`.

## Demo controls
On desktop the panel sits left of the phone; on mobile tap **Demo ⚙**.
- **Viewing as**: Varun (organiser) or Arjun (friend who opened the WhatsApp link, no sign-in)
- **The group's pick sells out**: triggers the failure + recovery moment
- **Friends pick the new option**: simulates the group re-picking (also happens automatically after "Notify group")

## Rules implemented
- Group's pick = available villa that fits the group, most "Count me in", at least half the group in; ties are flagged
- Prices: total for the list's dates (2 nights) + ≈ per person; "↑/↓ since saved" when the price moved
- Villas too small for the group can't be the pick; sold-out villas keep their picks and show alternatives + other dates
- Anyone in the list can add villas; the adder or organiser can remove them; only the organiser edits dates/guests
- Picking needs no account; booking needs sign-in; the booker pays the full amount; splitting happens outside the app

Built with Claude Code (AI) from Varun R's Figma designs. Villa photos and logo are from the Spacez assignment file.
