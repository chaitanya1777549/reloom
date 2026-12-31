# RELOOM — Community Recycling Exchange

> **Waste Less. Live Better. Build Tomorrow.**  
> Built for **SPIRIT 2027 · Vibe Coding (ANITS — Dept. of CSD)** · Problem Statement **`PS064`**  
> **Team `VC016` FORCE:** Jankala Chaitanya · Samudrala Gnaneswar · Gadipilli Sravanthi

RELOOM is an eco-luxury, 3D-interactive community recycling platform tailored for **Visakhapatnam** neighborhoods (`Sangivalasa`, `Bheemunipatnam`, `Tagarapuvalasa`, `Madhurawada`, `Rushikonda`, `Yendada`, `MVP Colony`, `Seethammadhara`). It enforces real **Postgres RLS privacy**, separates **Resident** and **Collector** workspaces, generates scannable **QR deep-links & Verified Green Impact Certificates**, and computes all environmental analytics live from **Supabase Postgres**.

## Key Features

- **Color-Reactive 3D Earth Globe (`Three.js`):** Procedural dot-matrix Earth with custom GLSL Fresnel atmosphere, Visakhapatnam beacon & glowing arcs with traveling packets, 5 orbiting material totems, cursor parallax, drag inertia, and interactive **Globe Aura** material chips.
- **Privacy-First Postgres RLS & Collector Verification:**
  - `public.collectors`, `public.recyclable_listings`, and `public.status_events` block direct anonymous REST access.
  - Residents never see other households' listings — they track **only** their own requests using unguessable random codes (`RLM-7F3K9Q`) with 6-second live auto-sync.
  - Collectors sign in with **Assigned Locality + Collector ID** to access a dedicated **Collector Workspace** (no resident scheduling UI!) containing only their hub's batches, one-click status updates (`Listed → Pickup Scheduled → Collected → Recycled`), and **1-click CSV Route Manifest Export**.
- **Public Community Explorer (`#explore`):** Search, filter by zone/status, sort, and compare up to 3 Visakhapatnam neighborhoods or material streams side by side with zero PII exposed.
- **Schedule Collection Studio (`#schedule`):** Strict validation paired with a live 3D-tilted **RELOOM Pickup Pass** preview, instant CO₂e calculation, celebration eco-spark burst, and auto-opening **QR Pickup Slip** with **Copy ID**, **Track Live**, and **1-page Print**.
- **QR Deep-Link Scan-to-Track (`/?track=RLM-XXXXXX`):** Scanning any Pickup Slip or Certificate QR opens RELOOM directly to that request's live tracking timeline.
- **Verified Green Impact Certificate:** Unlocks automatically once a collector marks a listing **`Recycled`**, with printable 1-page diploma styling, CO₂e prevented, Verified Collector timestamp, and scannable verification QR.
- **Live Impact Dashboard & Vizag Corridor Leaderboard (`#impact`):** Recharts donut & bar charts, **Gold / Silver / Bronze Trophy Podium**, **`Priority EV Dispatch`** badges (`≥ 25 kg` active load), and a glowing **Living Forest Offset** 24-tree visualizer derived strictly from Postgres records.

## Tech Stack

- **Frontend:** React 19, Vite 6, TypeScript, Tailwind CSS v4
- **3D & Motion:** Three.js (custom WebGL + GLSL Fresnel shader), Framer Motion
- **Charts & QR:** Recharts, `qrcode.react`, Lucide React
- **Database:** Supabase Postgres (RLS + hardened RPCs + generated `co2_saved_kg` column)
- **Deployment:** Vercel (`vercel.json` SPA rewrites & security headers)

## Local Development

```bash
npm install
cp .env.example .env   # add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

## Build & Verify

```bash
npm run typecheck
npm run build
```

## Dataset Attribution

All seeded household listings, aliases, and pickup routes are fictional records created for **SPIRIT 2027 (`PS064`)** demonstration purposes with zero confidential or personally identifiable data. CO₂e factors use illustrative lifecycle estimates (`Plastic 2.5`, `Paper 1.3`, `E-waste 4.8`, `Glass 0.6`, `Metal 3.9` kg CO₂e/kg).
