# `/me`: the whole site with a 3D character

## Intent

A new page that carries **everything on the homepage**, with full-screen moments where
a 3D character of Maurice fills the screen between groups of sections. Purpose
(assumed): the same site, told in a more memorable way. Inspired by
about.senbuzy.com; no code, model or content is copied from it.

## Goals

- New route `/me`, live 3D in the browser.
- All 13 homepage sections, in the homepage order, with nothing removed or rewritten.
- Three character screens, each with its own camera angle.
- Room to add eye-follow and stickers later.

## Non-goals (this round)

- Character animation, rigging or poses. The model stays still.
- Eye-follow, stickers, depth of field, bloom.
- The homepage's pinned scroll transitions. Sections on `/me` scroll normally.
- Any change to the homepage, including a link to `/me`. The page is reached by URL.

## Anti-goals

- Any homepage content missing from `/me`.
- The character covering or squeezing a section.
- The 3D library ending up in the homepage download.
- Camera angles that show the weak side profile.

## Approaches

| Where the character goes | Trade-off |
|---|---|
| **Full-screen moments (chosen)** | Big, nothing covered. Not visible while reading. |
| Corner companion | Always visible, small, may cover content. |
| Side column | Always large, but full-width sections get cramped. |

Rendering: live 3D (chosen) over pre-rendered frames, so eye-follow stays possible.

## Page

| Order | Content | Camera |
|---|---|---|
| Character screen 1 | the character | full body, front |
| Sections 1-4 | hero, offer, case studies, TrueQuill | |
| Character screen 2 | the character | head and chest, 25° to one side |
| Sections 5-9 | who, work, philosophy, showcase, ecosystem | |
| Character screen 3 | the character | waist up, 25° to the other side |
| Sections 10-13 | Woodland360, studio, radio, contact | |

- The camera moves slightly with scroll inside each character screen, never past 30°
  from the front. With "reduce motion" on, it holds still.
- Character screens carry only a short label naming what comes next. No new claims.
- Links to `/skills`, `/certificates`, `/feed` and `/blog` appear near the end.
- Navigation bar, sound toggle, cookie banner and legal footer behave as on the
  homepage, and in-page buttons jump to the matching section.

## Build

- The **same section components** as the homepage, not copies, so later text edits
  show on both. `TransitionSection` already has a `stacked` mode for normal scrolling.
- In-page jumps work through the existing `section-anchor-N` fallback in `scrollNav`.
- If a section needs a change to work here, it must leave the homepage identical.
- Dependencies: `three`, `@react-three/fiber`, and `@types/three` for development.
- `src/pages/MePage.tsx`, lazy-loaded in `App.tsx`. The 3D view is its own lazy part.
- Model: `assets/me-face-v2.glb` (about 620 KB) copied to `src/assets/models/me.glb`,
  re-centred on load, drawn unlit to match the approved Blender look.
- Page title set; `/me` added to `public/sitemap.xml`. `vercel.json` needs no change.

## Failure handling

While loading, or if WebGL or the model fails, the character screens show
`me-fullbody.webp`. All sections work either way.

## Done when

- `npm run lint` and `npm run build` pass.
- `/me` checked at desktop and mobile width: 13 sections present, three character
  screens, navigation jumps, links, and the fallback image.
- Homepage looks and behaves as before, and `three` is only in the 3D chunk.

## Note on publishing

Once deployed, anyone can download the model file, which carries your likeness.

## Change: neon stage (approved in chat, 2026-12-31)

This replaces the earlier statements about short labels only, slight camera movement, a front full-body first screen and the screen height.

- Dark stage, accent glow, sparks and floor rings; giant words.
- More scrolling: opening screen 1000dvh, later screens 400dvh, wide gaps between sections, quiet stretches between cards. Camera flies between face close-ups and full body.
- Floating cards on the opening screen: the four areas and both case studies. Each card is a link.
- Reduced motion: camera and words hold still, screens are shorter.
- The model still does not animate.
