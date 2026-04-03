# RestoHub — Notifications Feed

A production-grade restaurant management app with a real-time notification feed. Built as part of the Falcrise Full Stack Developer assessment.

**Live Demo → [notification-feed-application.vercel.app](https://notification-feed-application.vercel.app)**

![RestoHub Preview](https://notification-feed-application.vercel.app/og-preview.png)

---

## What's inside

A warm editorial-designed interface that feels like real restaurant software — not a demo. The core is a notification feed panel, layered on top of a live-looking operations dashboard.

### Notification feed
- Right-side slide-in panel with smooth Framer Motion transitions
- Date-grouped feed — Today / Yesterday / Earlier This Week
- Filter tabs with live unread counts (All · Unread · Payments · Messages · Overdue · Completed)
- Color-coded type pills — amber for payments, sage for completed, coral for overdue, teal for messages
- Unread state: left accent border + dot indicator per card
- Click any card to mark as read with a smooth transition
- New notifications arrive every 10s via `setInterval` — batched toast when panel is closed, live slide-in when open
- Mark all read with 50ms staggered flash animation across cards
- Load more pagination (20 at a time) — data layer is already architected for `react-window` virtualization
- Escape key closes panel

### Dashboard
- Personalized greeting with live date
- 4 stat cards — Tables Active, Orders Today, Staff In, Revenue — with 0→value counter animation on load
- 6 restaurant task cards with color-coded progress bars, assignees, and staggered entrance animations
- Bell icon rotates on each new notification arrival

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 App Router + TypeScript |
| Styling | Tailwind CSS v4 + OKLCH color system |
| Animations | CSS keyframes + Framer Motion |
| Icons | Lucide React |
| Toasts | Sonner |
| Typography | Playfair Display (headings) · Geist Sans (body) |
| Deploy | Vercel |

---

## Run locally

```bash
git clone https://github.com/nandeesh88/Notification-Feed-Application
cd Notification-Feed-Application
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Color palette

| Token | Value | Used for |
|---|---|---|
| Amber | `oklch(0.65 0.18 65)` | Primary accent, payments, unread dots |
| Sage | `oklch(0.62 0.08 140)` | Completed, success states |
| Coral | `oklch(0.62 0.16 40)` | Overdue, alerts, badge |
| Cream | `oklch(0.97 0.01 60)` | Page background |
| Ink | `oklch(0.15 0.01 60)` | Headings, body text |

---

## Project structure

```
├── app/
│   ├── layout.tsx           # Fonts + Sonner setup
│   ├── globals.css          # Design tokens + animations
│   └── page.tsx             # Dashboard + state management
├── components/
│   ├── Navbar.tsx           # Bell icon + badge + ring animation
│   ├── NotificationPanel.tsx # Slide-in drawer + filters + toast
│   ├── NotificationCard.tsx  # Individual card with read/unread state
│   ├── StatCard.tsx          # Animated counter card
│   └── TaskCard.tsx          # Progress bar + status pill
└── lib/
    ├── types.ts             # TypeScript interfaces
    └── mock-data.ts         # Seeded notifications + tasks
```

---

## Key decisions

See [DECISIONS.md](./DECISIONS.md) for the full reasoning. Short version:

**Scaling to 2,000+ items** — the data layer is a flat array intentionally. Only the render layer needs to swap: replace the current `map()` with `react-window`'s `FixedSizeList`. Zero changes to state or data logic.

**Batched toast vs auto-insert** — when the panel is closed, new notifications batch into a single "↑ N new" pill instead of inserting one by one. This avoids layout shift on open and cognitive overload. When the panel is open, real-time insert makes sense because the user is actively watching.

---

## Built by

[Nandeesh](https://github.com/nandeesh88) · 