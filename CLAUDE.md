# Zona Gráfica

Creative agency website for Jesús Herrera (San Miguel de Allende, Mexico). Portfolio, services, blog, and admin CMS.

**Stack**: Next.js 16, React 19, TypeScript 5.9, GSAP, Drizzle ORM (PostgreSQL), MDX, Biome, Playwright, Bun

## Commands

```bash
bun run dev          # Dev server (port 3000)
npx tsc --noEmit     # Type check
bun run lint         # Biome lint + format (biome check .)
npx next build       # Production build
```

## Structure

```
app/
  (site)/            # Public pages: home, portafolio, servicios, nosotros, contacto, blog
  (admin)/admin/     # Admin panel (CMS, analytics)
  api/               # Route handlers: contact, content, newsletter, track
components/
  home/              # Hero, stats, testimonials, CTA, accordion, marquee
  portfolio/         # Gallery, filtering, video embeds
  services/          # Hero, list, cards, process
  about/             # Hero, story, team, values
  blog/              # Cards, headers, grids, MDX components (mdx/)
  case-study/        # Narrative, gallery, testimonial, related
  contact/           # Form, info, hero
  animations/        # ImageReveal, ParallaxDrift, MotionSection
  effects/           # CustomCursor, SmoothScroll, PageTransition
  layout/            # Navbar, Footer, NewsletterForm
  ui/                # MagneticButton, PullQuote, SectionNumber
  admin/             # Charts
data/                # Static content (home, work, services, about, site, clients, blog, faq)
lib/                 # Auth, db, blog, content adapter, jsonld, rate-limit, schema
types/               # TypeScript type definitions
content/blog/        # MDX blog posts
public/fonts/        # Clash Display + Satoshi
e2e/                 # Playwright tests
```

## Organization Rules

- Pages in `app/` with route groups `(site)` and `(admin)`
- Components in `components/` by domain, one per file
- CSS Modules per component, globals in `app/globals.css`
- Static content in `data/*.ts`, blog in `content/*.mdx`
- Utilities in `lib/`, types in `types/`
- Path alias: `@/*` maps to project root

## Design Tokens

```
--bg-paper: #FAF9F6   --bg-cream: #F2EDE7   --bg-ink: #1A1714
--accent: #2AA876     --accent-hover: #34B67A --ochre: #F5A623
--fg-dark: #1A1714    --fg-light: #FAF9F6
--muted: #7A756E      --muted-light: #B0A99F
```

Light default. `data-theme="dark"` for ink sections. `data-theme="cream"` for alternating.

## Design Principles

1. Light dominant — paper/cream default, dark is exception
2. Typography IS the design — mixed sizes, editorial rhythm
3. Every section different — no cookie-cutter layouts
4. Real content only — no placeholders
5. Spanish with personality — conversational, not corporate

## Animation Patterns

Follow established GSAP patterns — don't invent new ones:

- **useGSAP scope**: `components/home/HeroSection.tsx` — sectionRef + timeline, `.animItem` for staggers
- **ScrollTrigger counters**: `components/home/StatsStrip.tsx` — textContent tween with snap
- **Reusable wrappers**: `components/animations/` — ImageReveal, ParallaxDrift, MotionSection
- **Effects**: `components/effects/` — CustomCursor, PageTransition, SmoothScroll (Lenis)
- **MagneticButton**: `components/ui/MagneticButton.tsx`

CSS convention: `.animItem { opacity: 0; }` as initial state, GSAP sets final values.

## Code Quality — Zero Tolerance

After editing ANY file, run:

```bash
npx tsc --noEmit && bun run lint
```

Fix ALL errors/warnings before continuing.

## Current Focus
**CRITICAL BUG: Services page (and likely all pages) render as blank/invisible on production site.**

## Deployment
- Disconnected GitHub integration from Vercel
- Now deploying via CLI: `vercel --prod`
- Vercel project: `marios-projects-8c0d1128/zona-grafica`
- Custom domain: `https://zgdemo.creativeprofitagency.com`
- `.vercel/` directory exists locally (linked to project)

## Session 2026-03-10 — BLANK PAGE BUG FIXED

### The Problem (now resolved)
All pages rendered blank because CSS animation hiding (`opacity: 0`, `clip-path: inset(...)`) was applied via `.js-ready` class, but the inline script that set `.js-ready` executed successfully — meaning the hiding CSS was always active. Then something (likely JS crash during hydration, or CSP blocking) prevented GSAP/IntersectionObserver from ever revealing the content.

### The Fix — Nuclear Option
Removed ALL CSS animation hiding entirely. Content is always visible now. No opacity: 0, no clip-path hiding, no `.js-ready` gating.

**Files changed:**
- `app/globals.css` — Removed entire `[data-animate]` hiding system (opacity: 0, clip-path, stagger delays)
- `app/layout.tsx` — Removed `.js-ready` inline script, removed dead `nonce`/`headers()` plumbing, made layout sync (not async)
- `components/animations/ImageReveal.module.css` — Removed clip-path hiding
- `components/services/ServicesHero.module.css` — Removed `.animItem`/`.accentAnim` opacity: 0
- `components/services/ServiceCard.module.css` — Removed `.animWord` opacity: 0
- `components/services/ServicesProcess.module.css` — Changed `--dot-opacity`, `--dot-scale`, `--line-scale` defaults from 0 to 1
- `components/about/AboutHero.module.css` — Removed opacity: 0 on all hero elements
- `components/blog/BlogHero.module.css` — Removed `.animItem` opacity: 0, fixed `.rule` scaleX(0→1)
- `components/blog/PostHeader.module.css` — Removed `.word` opacity: 0
- `components/case-study/CaseStudyHero.module.css` — Removed `.animItem` opacity: 0
- `components/contact/ContactHero.module.css` — Removed `.animItem` opacity: 0
- `components/portfolio/PortfolioHero.module.css` — Removed `.animItem` opacity: 0
- `components/ui/PullQuote.module.css` — Removed `.animItem` opacity: 0
- `proxy.ts` — DELETED (was dead code, never imported)
- `next.config.ts` — Removed stale proxy.ts comment

**Deployed and verified**: `curl` confirms full content visible on `/servicios` and other pages.

### Previous Session (2026-03-09)
Fixed 4 issues from friend feedback: dark line between sections, body font upgrade to Source Serif 4, blog whitespace reduction, 404 link verification.

## Next Steps
1. **Verify in browser** — confirm all pages render with visible content
2. **Investigate JS execution** — open DevTools console to find why GSAP/hydration was failing
3. **Restore animations incrementally** — once JS issue is identified, re-add animation hiding with proper fallbacks
4. Consider removing old Satoshi font files from `public/fonts/`
5. ScrollColorTransition.tsx can be deleted if confirmed unnecessary

## Session Recovery

If a session crashes mid-work, the next session should:
1. Read this file first (happens automatically)
2. Run `tasks list` to see pending work
3. Check `git status` and `git log --oneline -5` to see what was in progress
4. Check `git diff --stat` for uncommitted changes that may be mid-edit
5. Resume from the "Current Session" section below (if present)

**Convention**: When starting meaningful work, update "Current Session" with what's being done. When work completes, move notes to a dated session log above.

## Current Session
_No active work in progress._

## Polish

### UI/UX hard rule — uimaxxxing only, no exceptions

- **Everything** touching UI or UX in this project goes through the uimaxxxing
  toolchain and methodology: code edits, CSS, layout, motion, copy/microcopy,
  visual reviews, critiques, "what do you think" questions, **brainstorming,
  ideation and direction talks**. No freehand design opinions, ever.
- Before the first such turn of a session — including a pure brainstorm with
  no code — read `01-contract.md`, `02-protocol.md`, `03-eyes.md` and
  `07-voice.md`, plus the topic shards the subject touches. Ground ideas in
  the eyes probes and `.gg/style-pack.md`, not in taste or memory.
- The "explanation-only stays inspection" and "Non-UI work needs none of it"
  lines below never exempt UI/UX discussion from this rule; they only mean no
  app edits without approval.
- **Enforced in code:** the git pre-commit hook (`.git/hooks/pre-commit` →
  `scripts/ui-gate.ts`, logic in `lib/ui-gate.ts`) blocks any commit that
  stages UI files (`components/`, `app/**/*.tsx|css` except `app/api/`,
  `messages/`, `data/`, `public/images|fonts/`, `mdx-components.tsx`) unless
  a passing page-sweep `summary.json` under `.gg/eyes/page-sweep/` is newer
  than every changed file. Always run page-sweep with
  `--out .gg/eyes/page-sweep/<run>`. Check before committing with
  `bun run ui:gate`. Never bypass with `--no-verify`.

This project uses the `uimaxxxing` reference-image-to-UI methodology. The
agent contract lives at `C:/ggcoder-projects/uimaxxxing/AGENTS.md`. Per-project decisions
(material map, palette, fonts, off-limits, density config) live in
`.gg/style-pack.md` — **read it before every CSS turn**. Asset-lane details
live in `.gg/assets/manifest.json` and `.gg/assets/slots/<slot>.md` when
`/polish --assets` is used. Reference-conditioned component work lives in
`.gg/reference-ui/<id>/` when `/ref-ui` is used.

The methodology is **not** auto-loaded into this project. Before the first
UI, CSS, layout, motion, or visual-review turn of a session, read
`C:/ggcoder-projects/uimaxxxing/methodology/01-contract.md`, `02-protocol.md`, `03-eyes.md`,
and `07-voice.md`; they route to the on-demand shards and companions. Non-UI
work in this project needs none of it.

Read a topic file only when the work touches it (all under
`C:/ggcoder-projects/uimaxxxing/methodology/`; links inside the shards resolve there too):

- Animation, motion, scroll, transitions → `08-liveness.md` + `motion-craft.md`
  (described effects or "make it look like X": `effect-vocabulary.md`,
  confirming effect, surfaces and states in one line before building; native
  apps: `native-motion.md`; with a world pack installed, motion comes from the
  pack's motion tokens, checked by `eyes/world-motion.mjs` and page-sweep's
  `motion` check)
- Phone, touch, viewport height, safe areas, translucency → `mobile-craft.md`
- Need a motion or expressive-effect exemplar, or a component pattern (toasts,
  dialogs, skeletons, forms, navigation, tables) → grep `C:/ggcoder-projects/uimaxxxing/library/`
  first (category index → per-source registry; patterns are link-only pointers in
  `library/patterns/`; exemplars, not approval; pass the library's conformance
  checklist before reuse)
- Installed UI library misbehaving, or a new library implied → `library-craft.md`
- Loading / empty / error states → `09-states.md` · hit targets → `10-affordance.md`
- Keyboard, ARIA, contrast → `12-a11y.md` · wording → `11-microcopy.md` · sound → `13-sound.md`
- Navigation, workflow, onboarding, recovery → `14-experience-coherence.md`
- Two plausible directions, no probe settles it → `comparison-preview.md`

**Run eyes with the full path and the no-install env, in the same call, always:**
bash `UIMAXXXING_EYES_NO_INSTALL=1 node "C:/ggcoder-projects/uimaxxxing/eyes/<probe>.mjs"`;
PowerShell `$env:UIMAXXXING_EYES_NO_INSTALL='1'; node "C:/ggcoder-projects/uimaxxxing/eyes/<probe>.mjs"`.
Each shell call starts fresh, so `node eyes/…` (shard shorthand) fails here, and
env exported in an earlier call (including `$EYES_TOOL_ROOT`) is gone; `/polish`
env blocks work only when run in the same call as the probe. Without
the env a probe may silently install Playwright. A missing-Playwright error means
say **not verified** and route to `/setup-polish` — never install.

### Images (ImageMagick-backed eyes)

Whenever a turn involves a reference image, mockup, or UI screenshot — inside
or outside `/polish` — use the eyes instead of eyeballing a raw `read`. The host
shrinks large images (~1568 px long edge) and cannot open `.jfif`.

- Decode first (always for `.jfif`/`.avif`):
  `UIMAXXXING_EYES_NO_INSTALL=1 node "C:/ggcoder-projects/uimaxxxing/eyes/visual.mjs" --reference <path>`, then `read` the PNG.
- Colours: `UIMAXXXING_EYES_NO_INSTALL=1 node "C:/ggcoder-projects/uimaxxxing/eyes/palette.mjs" <path>` — never guess hex.
- Fine detail (text, borders, icons): crop with
  `UIMAXXXING_EYES_NO_INSTALL=1 node "C:/ggcoder-projects/uimaxxxing/eyes/extract-region.mjs" <path> --coords W,H,X,Y`.
- Live vs reference: `UIMAXXXING_EYES_NO_INSTALL=1 node "C:/ggcoder-projects/uimaxxxing/eyes/visual.mjs" --compare <url> <ref>`
  and `UIMAXXXING_EYES_NO_INSTALL=1 node "C:/ggcoder-projects/uimaxxxing/eyes/drift.mjs" <live-png> <ref-png>`.
- Raw ImageMagick is `magick` (v7). Never call bare `convert` — on Windows it is
  the unrelated disk-conversion tool. If `magick` is missing, say so; do not
  claim visual verification.

### Polish command

The `/polish` slash-command at `.gg/commands/polish.md` is tuned to this
project — it knows the dev URL, cascade entry, component dir, and
verification floor for **zona-grafica**. Invoke it for:

- `/polish` — inspect one journey, recommend one improvement (or none), wait for approval.
- `/polish <component>` — scoped to one component.
- `/polish --ref <path>` — reference-image-driven (full 7-step protocol).
- `/polish --ref <path> --assets` — asset-lane audit for non-codeable art.
- `/polish --assets ingest` — register files dropped into `.gg/assets/inbox/`.
- `/polish --assets plan <slot>` — write component anatomy/build-spec for one slot.
- `/ref-ui --registry <url> --mode clone|adapt|remix` — ingest a registry reference.
- `/ref-ui --repo owner/name --component <name> --demo <url> --selector <css>` — source + rendered contract workflow for repo/live components.
- `/ref-ui --refs A=<url>#selector B=<url>#selector --mode remix --traits "..."` — capture one contract per label, gate each selected label, and aggregate the label gates.
- `/ref-ui --contract .gg/reference-ui/<id>/contract.json --verify <dev-url> --selector <css>` — re-run the reference gate.

For missing prerequisites or changed setup facts, read the existing
`C:/ggcoder-projects/uimaxxxing/commands/setup-polish.md` workflow internally: inspect, reuse,
propose missing preparation, approve consequential operations, configure, verify,
and resume the original request. Use its internal-continuation input branch: carry
the inspected project root and setup-relevant facts explicitly; retain the original
request separately for resumption, not as setup arguments. `/setup-polish` remains the explicit setup/refresh
shortcut; no mandatory command sequence. Discover supported host tools rather than
assuming `/setup-eyes` exists. Distinguish configured instructions from render verified
readiness. Setup does not authorize UI edits or adoption; curated refreshes require
a narrow approved diff. Cancellation preserves existing files.

### When to use the polish loop (automatically, without being asked)

Use the same `.gg/commands/polish.md` instructions for normal conversation;
no slash syntax or synthetic argument section is required. Classify by primary outcome
before triggers: blank or vague requests diagnose one bounded journey and recommend
one-or-zero changes; no app or style-pack writes before approval. An explanation-only
question stays inspection and explanation unless changes are requested. Narrow directed
work stays narrow. Reuse valid same-scope approval, including identical journey scope;
planning is not implementation approval. New scope and stricter specialist gates still
need approval. Pass original request, surface, constraints, approval scope, and expected
evidence internally; journey-plus-component work remains journey-led. Read canonical
`C:/ggcoder-projects/uimaxxxing/commands/ref-ui.md` for source-backed components and
`C:/ggcoder-projects/uimaxxxing/commands/asset.md` for ordinary scratch art using local recipes.
Read `C:/ggcoder-projects/uimaxxxing/commands/perf-ui.md` for explicit performance plans and
`C:/ggcoder-projects/uimaxxxing/commands/ingest-spec.md` for supplied-spec planning; neither authorizes
product code. Specialists return result, retained approval scope, artifacts, verification
evidence, and unresolved gates internally. No unrelated source search for asset recipes;
ordinary measured performance fixes requested as implementation stay scoped in polish.

Use installed probes with `UIMAXXXING_EYES_NO_INSTALL=1`, inspect scripts before
starting them, and verify the explicit local target serves the intended root. Missing
browser or target support is a capability gap, not permission to install or claim readiness.

Within those boundaries, reach for the polish instructions or underlying eyes when:

<!-- BEGIN: polish-triggers -->

- `components/` is where CSS lives (CSS Modules beside each component; globals in `app/globals.css`) — the verification floor (tsc, `build`, `visual.mjs` at 390×844 then 1440×900, `a11y.mjs`, `affordance.mjs --pointer coarse`) runs after any edit here.
- Interactive surfaces live under `components/` — touching a `button`, `[role]`, or form control triggers `affordance.mjs`. For touch surfaces add `--pointer coarse`.
- Data-bearing surfaces (card / list / table / panel) live under `components/` — adding or removing one triggers `states.mjs --url <dev url>` (read `verdicts`; grep `hints` never decide).
- Tokens live in `app/globals.css (:root)` — adding or renaming a token triggers `design-system.mjs`.
- Reference imagery lives in `public/og-image-v2.jpg, public/images/portfolio/carteleria-hero-new.jpg, public/images/portfolio/ilustracion-hero-new.jpg` — any image 'matches the reference' claim triggers `visual.mjs --compare`, `drift.mjs`, and `squint.mjs`.
- Repo/registry/live-component references use `/ref-ui` — artifacts live in `.gg/reference-ui/<id>/`; final fidelity claims require `reference-gate.mjs` and `shape-drift.mjs` when a concrete silhouette is present. Scratch icons, ornaments, backgrounds, diagrams, and avatars use `/asset` — DNA + recipe + render + validation live under `.gg/assets/`.

<!-- END: polish-triggers -->

Fixed workflows live in `C:/ggcoder-projects/uimaxxxing/tools/workflows/` (run with the full
path and the no-install env, like the eyes). Run them without being asked:

- after any world pack install or reinstall → `pack-update.mjs`;
- before calling a gallery, component or UI change done → `page-sweep.mjs`
  with `--scale 2 --sharpness --baselines <dir>` (it reads the themes from
  `.gg/style-pack.md` §1a); not done until it exits 0 (`report.md` names each
  failed, new or unmeasured page, theme and check);
- after editing a brief builder or prompt, and after every generated image →
  `brief-loop.mjs`; fix the prompt, never the brief.

### Reference UI

Use `/ref-ui` when the user asks to copy, clone, adapt, remix, install, or take
construction from a repo, registry URL, shadcn-compatible install command, live
demo, or component library. Do not freehand from memory when the source and
rendered contract tools can inspect it.

Required artifacts before fidelity claims: `.gg/reference-ui/<id>/source.json`,
`decision.md`, `contract.json` (unless explicitly degraded) or multi-ref remix
`contracts/<label>.json` files, and `gate.json`. For multi-ref remix, `gate.json`
aggregates `.gg/reference-ui/<id>/gates/<label>.json` for every selected label.
Ask before guessing mode
(`clone`/`adapt`/`remix`), selectors, variants, selected traits,
license/provenance approval, or new dependencies. If the gate is missing or
failing, say **not verified** and ask how to proceed. If the reference contains
a concrete silhouette (logo/icon/book/device/card stack or hardware shape),
`shape-drift.mjs` is mandatory in addition to pixel drift.

### Asset lane

Use `/polish --assets` when a reference contains product renders, logos,
textures, cutouts, 3D objects, or hardware-like interactive controls that
CSS/DOM cannot honestly recreate. Never paste a flat image for an
interactive control; decompose into component anatomy first, then record
source, licensing, dimensions, provenance, files, and verification in the
asset manifest.

### Cascade contract

The CSS cascade entry is **`app/globals.css`**. Read it before adding any new
rule — its `@layer` / `@import` order decides which layer your declaration
belongs in.

### Where to add things

<!-- BEGIN: polish-where-to-add -->

| What you're adding     | Where it goes                                                          |
| ---------------------- | ---------------------------------------------------------------------- |
| New component CSS      | `components/<domain>/<Component>.module.css` (CSS Module beside it)   |
| New component markup   | `components/<domain>/<Component>.tsx`                                 |
| New design token       | `:root` in `app/globals.css`                                          |
| New material / texture | `public/images/textures/` + a CSS Module; cite provenance              |

<!-- END: polish-where-to-add -->

### Off-limits

<!-- BEGIN: polish-off-limits -->

- From CLAUDE.md design principles: no placeholder content (real content only); no cookie-cutter, repeated section layouts; light paper/cream stays dominant (dark ink sections are the exception).
- Follow the established GSAP patterns in CLAUDE.md; don't invent new animation patterns.
- Content must stay visible without JavaScript — no CSS `opacity: 0` / `clip-path` hiding that waits for JS to reveal it (caused the 2026-03-10 blank-page production bug).

<!-- END: polish-off-limits -->

### When NOT to invoke /polish

- Docs-only changes, comments, formatting.
- Refactors covered by tests with no visual surface touched.
- Dev server isn't up AND the task doesn't require runtime verification.

### Capability-gap escalation

If a polish pass needs a probe that doesn't exist, surface the tradeoff
inline (same protocol as `## Eyes` escalation). Don't guess at visual
fidelity — log a `wish` with `ggcoder eyes log wish "<gap>"` and either
build the probe or fall back with the user's approval.
