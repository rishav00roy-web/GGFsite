# GGF Media & Entertainment: Rural Cinema Network

Website for GGF's rural cinema network in Assam. *Bringing cinema to every village.*

This is the **frontend** (phase 1). Forms validate but are not connected yet; the backend, database
and admin dashboard come next.

## Stack

- Next.js 16 (App Router, TypeScript), Tailwind CSS 4
- GSAP + ScrollTrigger (`@gsap/react`) for scroll animation
- [liquidGL](https://github.com/naughtyduk/liquidGL) for the liquid-glass nav (desktop; CSS blur fallback on phones)
- Fonts: Cormorant Garamond (display) and Manrope (text) via `next/font`

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Pages

| Route | What it is |
| --- | --- |
| `/` | Home: ink projector hero, statement, storyboard "how it works", partner, screenings, producers |
| `/partner` | Local cinema partner application (main conversion) |
| `/producers` | Producer and distributor enquiry |
| `/screenings` | Schedule, currently "first season coming soon" with a notify form |
| `/about` | Mission and business model |
| `/contact` | Contact details and form |
| `/privacy`, `/terms` | Placeholders until the final texts are ready |

## Art direction

One dark theme, one gold accent (the projector beam, primary buttons, small labels). Big editorial
type, lots of space, few sections. No real film posters, no invented statistics, partners or venues.

The illustrations are drawn in code (`art-source/*.py`, Python + Pillow + NumPy) and exported to
`public/art/`:

- `projector-ink.png`, `projector-wash.png`: ink line and wash layers of the hero projector
- `projector-arrival.png`: brush arrival map (when the brush reaches each pixel), used by
  `src/components/InkReveal.tsx` to paint the ink first and the wash after, in brush passes
  (technique from the *animate-ink-landscapes* skill)
- `projector-beam.png`: the gold beam, painted outwards from the lens once the drawing is done
- `story-*-ink.png` / `story-*-wash.png`: the four storyboard frames

Regenerate with `python3 art-source/projector.py public/art` (and `storyboard.py`).

## Motion

- Hero: ink brush reveal, then the beam; on scroll the hero pins while the headline rolls away
- Storyboard: pinned horizontal pan (`start: "top top"`, scrubbed), each frame's ink wipes in
- Statement: lines brighten like rolling credits
- Everything respects `prefers-reduced-motion` (finished drawings shown, no pinning)

## Before launch

- Replace the WhatsApp link in `src/lib/site.ts`
- Final privacy policy and terms
- Connect forms to the backend
