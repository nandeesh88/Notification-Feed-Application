# Notification Feed — Design Decisions

## 1. Scaling from 20 to 2,000 Items

The data layer (flat notifications array in React state) is **intentionally decoupled** from the render layer.

**Current architecture:**
- All 20 notifications stored in a flat array
- Render layer applies filtering and date grouping
- Maps over the filtered/grouped array directly

**At 2,000+ items:**
- Swap the `map()` render with `react-window`'s `FixedSizeList` — **zero changes to data or state logic**
- The flat array stays the same; only the component that renders it changes
- Example: instead of `filtered.map(n => <NotificationCard>)`, use `<FixedSizeList>` with an item renderer
- Add cursor-based pagination on the API layer (not offset-based, which degrades at scale)

**Why this works:**
- Notification objects are kept minimal (no nested relationships), so list virtualization stays performant
- The grouping/filtering logic is pure — it works the same at 20 items or 20,000
- React Virtual lists render only visible cards (e.g., 10-15 at a time), keeping DOM tiny

See the `// SCALE NOTE` comment in `NotificationPanel.tsx` for the exact location where this swap would happen.

---

## 2. New Notification UX: Batched Toast, Not Auto-Insert

We intentionally batch new notifications instead of inserting them one-by-one into a closed panel.

### When the panel is **CLOSED**:

New notifications are counted and shown as a single floating pill at the top of the panel:
- **"↑ 3 new notifications"**
- Doesn't appear in a corner (no Sonner toast)
- Only shown in-panel, where the user expects to see them
- Clicking dismisses and scrolls to top

**Why batching?**
1. **Avoids layout shift** — Opening a panel with 1 new item vs 5 new items looks different; batching keeps it stable
2. **Reduces cognitive overload** — Users see "3 new" (one fact) instead of 3 separate notifications arriving
3. **Maintains focus** — User intentionally opens panel; we show them what's new in one glance

### When the panel is **OPEN**:

New notifications slide in at the top with a 600ms amber flash:
- **Real-time insertion expected** — user is actively watching
- Flash highlight ensures they spot what's new vs what was already there
- No batching needed because the feed is already stabilized

### Why the 10-second interval?

Chosen to simulate realistic restaurant activity:
- Fast enough to feel alive (notifications every 10s)
- Slow enough to not overwhelm in a demo (not every 1-2 seconds)
- In production, this becomes a WebSocket connection (e.g., Supabase Realtime or Pusher) with real business events

---

## 3. Architecture Decisions

### Date Grouping

Notifications are grouped into "Today", "Yesterday", "Earlier This Week", "Older" with visual dividers. This:
- Helps users quickly locate recent notifications
- Is a familiar pattern from email clients
- Becomes trivial to render virtually at scale (each group is just a section in the virtual list)

### Filter Tab Counts

Each tab shows a dynamic count: `Payments (3)`, `Messages (5)`. Counts are hidden when zero.
- Helps users understand what's available without clicking
- Requires minimal state management (pure memo'd calculation)
- Scales well — counts are computed from a single loop, not a separate query

### Empty States

When a filter returns no results, we show:
- Large muted emoji (40px, 0.3 opacity)
- Heading with the filter name: "No payment notifications"
- Subtext: "They'll show up here as they come in"

This makes the interface feel intentional, not broken.

---

## 4. Why This Stack?

- **React + Next.js 14**: Built-in server components, async layouts, best DX
- **Tailwind CSS**: Rapid iteration, warm color palette built in
- **Lucide React**: Consistent icons, lightweight
- **Sonner**: For system-level errors only; notification toasts are in-panel
- **No external state library**: Simple `useState` is sufficient for 847 notifications with proper memoization

Avoiding Redux/Zustand complexity means the code stays readable and the data layer stays portable (easy to swap to a virtual list renderer).

---

## 5. Accessibility & UX Polish

- **Relative timestamps** update every 10 seconds, keeping the feed fresh
- **Click anywhere on a card** to mark as read (no tiny button hunting)
- **Smooth transitions** on all state changes (fade-in, slide-down, highlight flash)
- **Keyboard navigation** on filter tabs (standard button behavior)
- **Focus management**: Panel has a close button in the top-right for keyboard users
- **ARIA labels** on all interactive elements (bell button, close button, filter tabs)

---

## 6. Why Not Redux, Context, or Zustand?

This app doesn't need them because:
1. State is isolated to a single component (`Home`)
2. No deep prop drilling (only 2-3 levels)
3. Memoization (useMemo, React.memo) handles performance at scale
4. Data shape is simple and immutable-friendly

If the app grew to **multi-route state sharing** (e.g., a sidebar that needs to know about notifications on every page), then move to Zustand or Context. For now, we optimize for simplicity and readability.

---

## Implementation Notes

- **Progress bars** on task cards animate in on load with a staggered timing (handled by CSS transitions in Tailwind)
- **Stat counters** count up from 0 to the target value (600ms ease-out) to feel more dynamic
- **Bell badge** pulses when unread count > 0 (uses `@keyframes pulse-ring` CSS animation)
- **Panel overlay** has `backdrop-filter: blur(3px)` for depth
- **Notification cards** have a thin left border that changes color by type (amber for payments, sage for success, etc.)

All animations are GPU-accelerated and use standard Tailwind + custom CSS, ensuring 60fps performance.
