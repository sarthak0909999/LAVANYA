# Lavanya — Couture Atelier (Concept 01 · "Ivory & Ink")

Raw structure, Stage 1. All sections, tokens, interactions and responsive behavior are
built; every image is a **labeled placeholder slot** ready for your photography.

## Run it

No build step, no dependencies.

```
cd C:\Users\sarth\fashion-demo
python -m http.server 5173
# open http://127.0.0.1:5173/
```

## Stack

Static HTML5 + CSS + vanilla JS. Zero npm packages. Fonts (Cormorant Garamond, Jost)
load from Google Fonts with `display=swap`.

## File map

```
fashion-demo/
├── index.html          # full page: header, hero, atelier, collections, arrivals,
│                       #   campaign, about, visit + appointment form, footer
├── css/
│   ├── tokens.css      # palette, type scale, spacing, motion easings
│   ├── base.css        # reset, typography defaults, focus, .ph placeholder marker
│   ├── layout.css      # shells, grids, section bands
│   ├── components.css  # header, buttons, cards, index rows, forms, footer, rail
│   └── main.css        # reduced-motion overrides, anchor offsets
├── js/main.js          # header state, reveals, chapter rail, search, forms, hero video
├── assets/
│   ├── img/            # image slots + hero-poster.jpg + logo.png (drop-in)
│   └── video/          # hero.mp4 + hero.webm — compressed from the supplied source
```

## Hero — frame slideshow (live)

`<video autoplay>` was refused by the operator's browser's autoplay policy
across several builds, so the hero is now deterministic: **13 frames cut from
the campaign film and crossfaded** (1.2s dissolve every 2.8s, slow Ken Burns
drift per frame). Nothing here can be blocked by autoplay policy — it's images.

- `assets/img/hero-frames/frame-{0,22,…,264}.webp` — 1600×900, 80q, 1.0 MB total
- `assets/img/hero-poster.jpg` — first frame (LCP base image)
- The original encoded film is kept in `assets/video/` (6.4 MB MP4) if a real
  video hero is ever wanted again — on a hosted deploy with reliable autoplay
  it can be swapped back; locally the slideshow wins.

`prefers-reduced-motion: reduce` → first frame only, no drift, no cycling.

## Brand logo

The header/footer currently show a text wordmark — "Lavanya — the essence of
fashion". The logo itself was pasted in chat but has not been saved as a file
yet. Save it as **`assets/img/logo.png`** and say the word — I'll swap the
markup to the image (`.wordmark__logo` styles are already in place, 40px
header / 36px footer). One-line change, no layout rework.

## Imagery (live)

- `assets/img/collections/cat-*` — six category images (WebP + JPEG, 1200×1500, 4:5).
- `assets/img/sections/campaign-volume-I.*` — your "Elegant South Asian Couture
  Collage" cropped to 21:9 for the Veiled-in-Ivory band.
- `assets/img/sections/house-store.*` — `lavanya_store_display.jpg`, The House (4:5).
- `assets/img/arrivals/arrival-01…06.*` — New-Arrivals rows (900×1200, 3:4). Filled
  with your best available imagery + stills cut from the campaign film:
  01 lehenga video still · 02 boutique-film saree · 03 ivory column ·
  04 Butter Yellow palazzo suit · 05 ivory gown · 06 boutique-film still.
  Swap any `arrival-NN.webp/.jpg` — the markup doesn't change.
- Hero — frame slideshow (13 frames from your film, see above).

## Still open

- **One image slot left**: `atelier-hands.jpg` (The Atelier portrait, 4:5, ~1200×1500).
- **Logo**: save as `assets/img/logo.png`, say the word.

## Content still needing sign-off (marked in-page as dotted placeholders)

The dotted `.ph` spans on the live page are: founder quote + name, house history,
fitting/karigar numbers, address, hours, phone, Instagram handle, campaign copy,
style names (Ila, Rosaline…). Newsletter + appointment validate in-browser and
draft an email — no backend yet.

## Image slot map — give me these files and I'll wire them

Drop files into `assets/img/` with these exact names (or tell me your naming and
I'll map it). Every slot in the HTML carries its intended pixel size and ratio.

| Slot id (in HTML)            | Suggested file          | Ratio  | Size      | Where it appears            |
|------------------------------|-------------------------|--------|-----------|-----------------------------|
| *(hero is now the supplied video)* | — | — | — | Full-bleed hero — `assets/video/hero.mp4` live |
| `atelier-hands.jpg`          | 1200×1500               | 4:5    | ≤ 250 KB  | The Atelier intro           |
| `cat-lehenga.jpg`            | 1200×1500               | 4:5    | ≤ 250 KB  | Collections card 1          |
| `cat-saree.jpg`              | 1200×1500               | 4:5    | ≤ 250 KB  | Collections card 2          |
| `cat-column-skirt.jpg`       | 1200×1500               | 4:5    | ≤ 250 KB  | Collections card 3          |
| `cat-coord-set.jpg`          | 1200×1500               | 4:5    | ≤ 250 KB  | Collections card 4          |
| `cat-gown.jpg`               | 1200×1500               | 4:5    | ≤ 250 KB  | Collections card 5          |
| `cat-sherwani.jpg`           | 1200×1500               | 4:5    | ≤ 250 KB  | Collections card 6          |
| `arrival-01…06.jpg`          | 900×1200                | 3:4    | ≤ 180 KB  | New Arrivals index rows 1–6 |
| `campaign-volume-I.jpg`      | 2400×1030               | 21:9   | ≤ 450 KB  | Campaign full-bleed band    |
| `founder-fitting.jpg`        | 1200×1500               | 4:5    | ≤ 250 KB  | About the House             |

When real images land I will: convert to WebP (+JPEG fallback), add `srcset`,
`loading="lazy"` below the fold, keep the hero eager with `fetchpriority=high`,
and size the LCP hero under 2.5s on throttled connections.

## Content needing your sign-off (marked in-page as dotted placeholders)

1. Brand name — "Lavanya" is now live across the page; the logo file itself is still pending (see "Brand logo (drop-in)").
2. Founder quote and designer name (atelier section).
3. House history, karigar count, fitting counts (about section stats).
4. Flagship address, hours, phone, Instagram handle (visit section).
5. Campaign copy and style names (Ila, Rosaline, Marjorie… are placeholders).
6. Newsletter + appointment form: currently validate in-browser and draft an
   email via `mailto:`. No backend yet — say the word and I'll wire a real
   endpoint (Formspree/Resend/Supabase) or a Shopify-style catalogue.

## Interactions built (all honor `prefers-reduced-motion`)

- Sticky header: transparent over the hero, paper-solid after the fold.
- Chapter rail (right edge): section dots + names + scroll-progress hairline —
  the site's signature interaction. Desktop only; hidden under 768px.
- Search panel (header icon): filters the on-page index, results link to real
  sections. Esc closes, focus is managed.
- Scroll reveals via IntersectionObserver — opacity + translateY only.
- Collection/arrival hover: slow scale on the media frame.
- Enquire links pre-select the category in the appointment form.
- Appointment + newsletter forms: client-side validation, inline errors,
  `role="alert"` messages, `mailto:` draft on success. No fake submissions.

## Verified against

Cormorant Garamond + Jost via Google Fonts; WCAG AA contrast on paper (#F5F1E8)
for ink (#16130E), ink-soft (#453F33), gold-deep (#7A5F30); breakpoints at
480/768/1024/1440; `prefers-reduced-motion` honored globally.