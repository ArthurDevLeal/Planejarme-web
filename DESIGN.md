---
name: Planejar.me
description: The student's semester as frosted-glass panels floating over a sky that follows the time of day. Light theme only.
colors:
  brand-blue: "#2E5ED5"
  brand-tint: "#E2E9F9"
  brand-tint-ink: "#2548AE"
  navy-ink: "#0B1530"
  slate-ink: "#56617D"
  slate-ink-steps: "#4E5A78"
  sky-wash: "#E4EDFF"
  mist-well: "#EAF0FC"
  hairline: "#D9E2F4"
  glass-card: "#FFFFFF"
  glass-sidebar: "#FFFFFF"
  glass-window: "rgb(255 255 255 / 0.72)"
  glass-overlay: "rgb(255 255 255 / 0.9)"
  glass-field: "rgb(255 255 255 / 0.92)"
  white: "#FFFFFF"
  tile-indigo: "#6E5BF2"
  tile-amber: "#F08A00"
  tile-teal: "#0E9F8E"
  affirmative-green: "#17884A"
  alert-red: "#E5484D"
  alert-red-ink: "#C62F35"
  amber-ink: "#9A5300"
typography:
  headline:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.02em"
  stat:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "-0.025em"
    fontFeature: "tnum"
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  body-strong:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.43
  label:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
rounded:
  icon-tile: "9px"
  inner-tile: "18px"
  well: "22px"
  card: "28px"
  panel: "30px"
  window: "32px"
  pill: "9999px"
spacing:
  hairline-gap: "2px"
  well-gap: "12px"
  shell: "16px"
  card-gap: "20px"
  card-pad: "24px"
  shell-wide: "24px"
  card-pad-wide: "32px"
components:
  button-primary:
    backgroundColor: "{colors.brand-blue}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "48px"
    typography: "{typography.body-strong}"
  button-primary-hover:
    backgroundColor: "{colors.brand-blue}" # 90% de opacidade
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.pill}"
    height: "48px"
  button-secondary-icon:
    backgroundColor: "{colors.white}"
    textColor: "{colors.brand-blue}"
    rounded: "{rounded.pill}"
    size: "32px"
  input:
    backgroundColor: "{colors.glass-field}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.pill}"
    padding: "4px 16px"
    height: "48px"
  card:
    backgroundColor: "{colors.glass-card}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.card}"
    padding: "24px"
  stat-well:
    rounded: "{rounded.well}"
    padding: "16px"
  sidebar-panel:
    backgroundColor: "{colors.glass-sidebar}"
    rounded: "{rounded.panel}"
    padding: "20px 12px"
    width: "256px"
  sidebar-item-active:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy-ink}"
    height: "40px"
  segmented-thumb:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.pill}"
  overlay-dialog:
    backgroundColor: "{colors.glass-overlay}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.card}"
    padding: "24px"
---

# Design System: Planejar.me

## Overview

**Creative North Star: "The Semester Under a Clear Sky"**

Planejar.me is a light, calm, iOS-desktop-feeling workspace for university students. The ground is one solid pale color that follows the day: an inline clock script sets it to manhã, tarde or noite by the student's local hour before first paint. No gradients, glows or blur anywhere in the app shell (the one exception is the Sky Shader on auth and onboarding, see Layout); menus, dialogs and toasts are solid white. Everything the student works with floats on that sky as clean white panels. Each panel has a solid white fill (no gradient, the sky does not bleed through), a flat 1px navy hairline edge, a soft navy-tinted lift, and continuous squircle corners.

Density is that of an operating tool: a sidebar and a header that sit directly on the sky, then a grid of glass cards. Inside the cards, information sits in quiet tinted wells with large tabular numerals. Color is disciplined. Brand blue carries the one primary action, the links and the key numbers. Status green, amber and red appear only where a grade, an absence or a deadline actually means something. One background and one accent everywhere: every surface is the same white, every inner item is the same faint grey well, and every navigation icon, active item and highlight uses brand blue. Icons stand loose, never inside tinted tiles or bubbles.

The system rejects the flat grey-card admin dashboard with pale, low-contrast secondary text. Secondary ink is held at AA contrast on glass. There is no dark theme. Even the night sky stays light and lavender.

**Key Characteristics:**
- A time-of-day sky field (manhã / tarde / noite), always light.
- White glass panels with a top-lit gradient edge and a drop-shadow lift.
- Continuous squircle corners (SmoothBox) on every panel; pills on every control.
- One face, Figtree, tight-tracked bold headings, tabular numerals for grades and counts.
- Blue as the single brand voice; status tints only where meaningful.

## Colors

A cool, airy palette: navy ink and one saturated cerulean-blue voice on white glass over a blue sky, plus a small, rule-bound set of status and navigation tints.

### Primary
- **Card Blue** (brand-blue): Solid primary buttons, links, card footer links, the highlighted name in the greeting, current-average numerals, focus rings, caret, selection tint (22% mix), chart series 1, and the blue nav tile. It is the blue the sky card shows, so it changes with the clock: #326AC2 in the morning, #2E5ED5 in the afternoon, #3F52C0 at night (`--primary` in the `data-sky` blocks of `app/globals.css`). Hover is the same blue at 90%.
- **Morning Tint** (brand-tint) with **Deep Brand Ink** (brand-tint-ink), both mixed from `--primary`: Soft selected or focused states, such as the focused menu item in select and context menus.

### Secondary
- **Navigation tiles**: Indigo Tile (tile-indigo), Amber Tile (tile-amber), Teal Tile (tile-teal), alongside the blue tile. These are only the solid backgrounds of the 28px icon tiles in the sidebar groups, each carrying a white icon.

### Tertiary (status)
- **Affirmative Green** (affirmative-green): "Aprovado", normal attendance, success. It is used as text and as 12% to 30% tints.
- **Alert Red** (alert-red): Destructive actions and overdue or failing states, as 10% to 12% tints and the notification count dot. On a tint, the text uses **Alert Red Ink** (alert-red-ink) for legibility.
- **Amber Ink** (amber-ink): Text on an amber tile tint (14%) for "Alta" priority.

### Neutral
- **Navy Ink** (navy-ink): All primary text, card and popover foreground, and the dialog scrim base at 30%.
- **Slate Ink** (slate-ink): Secondary text everywhere, including descriptions, labels, inactive nav items and placeholders. It is held at about 5.9:1 on glass.
- **Steps Slate** (slate-ink-steps): The secondary ink of the onboarding steps flow only.
- **Sky Wash** (sky-wash): The page background token. In practice the body paints the current sky's bottom stop, with the sky gradient on a fixed layer above it.
- **Mist Well** (mist-well): Muted surface fills.
- **Hairline** (hairline): Default borders and dividers. Inside panels, dividers are usually navy ink at 6%.
- **Glass fills**: glass-card for cards and header, glass-sidebar for the sidebar panel, glass-window for the auth and onboarding windows, glass-overlay for dialogs, popovers, menus and toasts, and glass-field for inputs and select triggers.

### Sky field (sidecar tokens)
The sky is three stops (top, mid, bottom) plus two blooms, redefined per `data-sky`. Manhã is a pale cyan dawn with a white sun bloom. Tarde is the deepest, clearest blue. Noite is a lavender dusk. Exact values live in `app/globals.css` and the sidecar.

### Named Rules
**The One Blue Voice Rule.** Brand blue is the only saturated hue in the content area that is not reporting a status. A header gets at most one solid blue button. Everything else is white, ghost or tinted.

**The Status Means Something Rule.** Green, amber and red appear only on a grade result, attendance risk, priority or deadline. Never use them as decoration. On a status tint, text uses the darker ink step (alert-red-ink, amber-ink), not the raw hue.

**The Tiles Stay in the Nav Rule.** The indigo, amber and teal tile colors exist for sidebar group icons only. Indigo and teal do not appear in content.

**The Subject Pastel Exception.** The unified calendar is the one surface where color identifies a course, not a status. Each discipline takes a fixed pastel background with a darker ink of the same hue (`SUBJECT_TONES` in `components/dashboard/tarefas/calendario/utils.ts`, AA on its pastel). Classes and tasks use the pastel; exams use the ink as a solid fill with white text, so they stand out in the week. Tasks carry a checkbox. The same tones color discipline folders in Meus arquivos, so a course keeps its color across both screens. A student may pick the tone and an icon when creating a discipline (`Discipline.color`, `Discipline.icon`); without a choice the tone follows the list order. On the discipline card the choice shows only as a loose icon in the tone ink before the name: no tinted tile, no colored border. They stay out of everything else.

## Typography

**Display Font:** none (no separate display face)
**Body Font:** Figtree (with ui-sans-serif, system-ui)
**Label/Mono Font:** Figtree. Geist Mono is wired as `--font-mono` but is not part of the visible system.

**Character:** One friendly, geometric-humanist sans used across the whole product. Hierarchy comes from weight and tight tracking, not from switching faces.

### Hierarchy
- **Headline** (700, 1.625rem from sm up and 1.25rem below, leading tight): The page greeting or title in the glass header. A brand-blue span is allowed on the student's name.
- **Title** (700, 1.125rem): Card titles.
- **Stat** (700, 1.5rem, tabular numerals, tracking tight): Averages, absence counts and other headline numbers inside wells. Units follow at 0.875rem medium in slate ink.
- **Body** (400 to 500, 0.875rem): Descriptions, list rows, nav items (500), and the date line in the header (date at 600 in navy).
- **Label** (500, 0.75rem, sentence case): The `dt` labels above stats, badges, and progress values (tabular).
- **Footer link** (600, 13px, brand blue, centered): The card footer call to the full page.

### Named Rules
**The Tight Heading Rule.** Every heading uses -0.02em letter-spacing and balanced wrapping.

**The Tabular Numbers Rule.** Any grade, count, time or percentage that can change or be compared is set with tabular numerals.

## Layout

The app shell is a full-height flex row. On md and up, a 240px sidebar sits directly on the sky, and the content column scrolls on its own with no visible scrollbar. The gap between sidebar and content is 16px (24px at xl). Below md, the sidebar becomes a drawer. A 44px round icon button opens an opaque white squircle panel (radius 30) over a 10% navy scrim with a 2px blur, and the header keeps that button and the notifications bell inside the sky. Actions never hide behind a toggle or sit in a white panel.

Content is a container-query grid. Cards auto-fill at a minimum of 20rem, and card internals switch columns on the card's own container width (wells go to two columns at the card's `@lg` size). Card padding steps from 16px/20px (mobile) to 24px (sm) to 32px horizontal (xl), with a 20px gap between card sections. Wells use 16px padding and a 12px gap between them. On touch or under 768px, every control has a minimum height of 44px, and inputs go to 16px text so iOS does not zoom.

The unified calendar opens on the week: a 64px-per-hour timeline from 06:00 to 23:59 where a block's position is its time and its height is its duration. Overlapping events cascade with an 18% offset instead of splitting the column, because a split is unreadable in a narrow column. Events without a time sit in a "Sem hora" row under the day headers. Clicking an empty hour creates an event there. A 320px rail (mini month, day agenda, upcoming deliveries) sits beside the grid when the content is at least 1024px wide and below it otherwise. Under 672px of card width the grid shows only the selected day, and the seven day headers switch days.

**The Sky Statement Rule.** Every screen outside the dashboard uses `SkySplit` (`components/ui/sky-shader.tsx`): content on white, and the Sky Shader panel with one large white statement and one small line under it. It is the platform's signature. Write the statement about this visitor when the screen knows something, as in "Arthur compartilhou isto com você.", and fall back to the default statement otherwise. Never rebuild the panel by hand. Inside the dashboard every screen gets the panel from `DashboardHeader`: on the desktop the actions sit in a slim row above the sky, and below md the sky holds the whole top as one block, with menu and notifications in a first row, then the title, then the page's actions as white buttons. The subtitle stays on the desktop; on the phone only the Visão hoje greeting, which is taller and follows the sky clock, keeps its line. There is no date in the header.

Auth and onboarding share one split window that fills the viewport (radius 32, 8px inset): content on the left, an inset Sky Shader panel (radius 26) on the right; below `lg` the shader moves to the top on auth and on the share link, still carrying its statement plus a white logo, and stacks under the form on onboarding. The Sky Shader (`components/ui/sky-shader.tsx`) is a Paper Shaders GrainGradient in the brand blues, picks its palette from `data-sky`, is dark at the bottom so white text stays legible, and stops moving under reduced motion. On auth it carries one large white statement. On onboarding it holds a white card with the semester assembling live as the student types; the card persists across the three steps, with the current step at full opacity and the others at 60%.

## Elevation & Depth

Depth is layered glass, not tonal fill. Panels separate from the sky through translucency, a gradient edge, and one shared two-part drop-shadow lift. The lift is a `filter: drop-shadow`, not a `box-shadow`, because the squircle clip path would cut a box-shadow off. Controls on glass rise with small navy-tinted shadows. Overlays use a deeper lift plus a backdrop blur.

### Shadow Vocabulary
- **Glass lift** (`filter: drop-shadow(0 1px 1px rgb(20 40 100 / 0.03)) drop-shadow(0 8px 20px rgb(20 40 100 / 0.05))`): Every SmoothBox panel with `lift` (cards, drawer, windows).
- **Glass edge** (1px gradient from white at 90% to white at 12%, top to bottom): The rim of every SmoothBox panel.
- **Primary glow** (`box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.22), 0 1px 2px rgb(20 40 100 / 0.12), 0 8px 18px -8px rgb(47 107 255 / 0.65)`): The solid blue button only.
- **White control lift** (`box-shadow: 0 1px 2px rgb(20 40 100 / 0.08), 0 4px 12px -6px rgb(20 40 100 / 0.18)`): White secondary buttons. The active sidebar pill and the segmented thumb use near-identical variants.
- **Overlay lift** (`box-shadow: 0 2px 6px rgb(20 40 100 / 0.06), 0 24px 48px -16px rgb(20 40 100 / 0.28)`, plus a 1px white ring at 70%, a 40px backdrop blur and 150% saturation): Dialogs, popovers, select menus, toasts.
- **Field inset** (`box-shadow: inset 0 1px 2px rgb(20 40 100 / 0.05)`, plus a 1px ring of navy ink at 7%): Inputs.
- **Tile bevel** (`box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.35), 0 1px 2px rgb(20 40 100 / 0.2)`): Nav icon tiles.

### Named Rules
**The Navy Shadow Rule.** Every shadow is tinted with navy rgb(20 40 100), soft and offset downward. Neutral black or hard-edged shadows do not exist in this world.

**The Lift Through Filter Rule.** A clipped squircle gets its shadow from a wrapper `drop-shadow`, never from `box-shadow` on the clipped element.

## Shapes

Shapes use two families. Panels are continuous-curvature squircles drawn by SmoothBox: the arc starts at 1.28 times the radius and the handles sit at 0.22 of that, matching the Kotlin SmoothShape used in the native app. Controls are full pills. Radius grows with the size of the surface: icon tile (icon-tile), onboarding inner tile (inner-tile), stat well and calendar month panel (well), card, header and dialog (card), sidebar and mobile drawer (panel), auth and onboarding window (window). Menu rows and nav items use about 20px rounded rectangles. Popovers and select menus use about 25 to 31px rounded rectangles. Stat wells are plain CSS rounded rectangles filled with navy ink at 3.5%. They have no border and no shadow, because they sit inside glass.

## Components

### Buttons
Tactile pills that press in (scale 0.97 on active).
- **Shape:** Full pill (pill), 48px default height, 44px minimum on touch.
- **Primary:** Brand blue fill, white text, weight 600, no glow. Hover goes to pressed blue. Use one per header.
- **Secondary:** White fill, navy text, white control lift. Hover mixes in 4% navy. As 32px icon circles with a blue icon, these are the per-row actions in wells.
- **Outline:** White at 75% with a 1px ring of navy ink at 7%. Hover goes to solid white.
- **Ghost:** Transparent. Hover fills with navy ink at 5%.
- **Destructive:** Alert red at 10% with red text. Hover goes to 20%.
- **Focus:** A 3px ring in brand blue at 50%. Globally, focusable elements get a 2px brand-blue outline offset by 3px.

### Chips / Badges
- **Style:** A 20px pill in 0.75rem medium text. The neutral badge is navy ink at 6%.
- **State:** Status badges use a 12% to 14% tint of the status hue with its ink step for text (see the Status Means Something Rule).

### Cards / Containers
- **Corner Style:** SmoothBox squircle (card).
- **Background:** glass-card.
- **Shadow Strategy:** Glass edge plus glass lift (see Elevation & Depth).
- **Internal Padding:** 16px/20px to 24px to 32px horizontal (xl), with a 20px section gap.
- **Anatomy:** Title (Title type), optional description in slate ink, content, then an optional centered blue footer link. Loading shows shimmering skeletons, and the real content fades in at 320ms with the expo ease-out.

### Stat Wells (signature)
Quiet tinted rounded rectangles (well) inside a card that each hold one subject's numbers: name in body-strong, white icon circles at the top right, then a two-column `dl` of label over stat numeral.

### Day Verdict (Visão hoje)
With little data a Visão hoje card never just says "nada aqui". It opens with a verdict computed from real data (`todayView`): a loose 24px status icon, a 1.25rem bold phrase, one slate line and at most one outline action. Green means nothing is needed, amber ink means something must be updated or done, and red means a grade or absence is at risk. Aulas de hoje adds the week strip, a Segmented Switch over today plus the next 6 days, where each day shows up to three blue dots for its classes and selecting it lists them below. It opens on the first day with a class.

### Inputs / Fields
- **Style:** Pill, 48px, glass-field fill, 1px ring of navy ink at 7%, field inset, 16px horizontal padding. Placeholders are slate ink. The caret is brand blue.
- **Focus:** A 3px ring in brand blue at 50%.
- **Error / Disabled:** `aria-invalid` adds a red ring at 20%. Disabled controls drop to 50% opacity.

### Segmented Switch
A pill track (navy ink at 6%, 4px inset, 48px tall) with a white thumb that glides between options on a spring (stiffness 500, damping 35). The active label is 600 navy and inactive labels are slate ink. Use it for named options, not on/off toggles.

### Navigation
- **Panel:** No panel on desktop. The 240px sidebar sits directly on the sky, and the header does the same, so only the content rises as white cards. The logo is on top and the footer sits behind a 6% navy divider. The bottom edge of an overflowing list fades with a mask, never a painted gradient. Below md it is a white drawer opened by a 44px round icon button.
- **Groups:** Always open, never accordions, so every destination stays one click away. A group is a quiet 0.75rem slate label over its items.
- **Items:** 36px rows (44px on touch) in 0.875rem 500 slate ink, each with an 18px outline icon. Hover adds navy ink at 4%. The active item is navy with a blue icon on a white pill (Morning Tint inside the white drawer), and that pill glides between items through a shared layout animation (spring 500/38, instant under reduced motion).

### Overlays
Dialogs (card radius, 24px padding), popovers, select menus and toasts are glass-overlay with the overlay lift and a backdrop blur. They open with fade plus zoom (95%) on the expo ease-out (150 to 200ms) and close faster on the quick ease-in (100ms). The dialog scrim is navy ink at 30% with a small blur.

### File Drive
Meus arquivos is a drive. Below md its sky holds the search field in place of action buttons, with one plus button at the end of the field for sending a file, creating a folder or adding a material, and the type filters showing once the field is touched. Disciplines are automatic folders in their subject pastel, free folders are white tiles, and both sit directly on the sky. Files stay in one white card as a list. Every item action lives in a three-dot menu, so the same path works with mouse, touch and keyboard. A small people icon marks what is shared. The public share page uses the same split as login: content on white, Sky Shader with one statement about who shared it, and it never asks for an account.

### File Preview
Files open in a large white dialog (full screen on phones), never in a new tab by default. The header holds the file name, its details, previous and next, open in a new tab, download and close. The body is a faint navy well (4%) with the document on white pages. PDF pages render only near the viewport, with a floating pill for zoom and the page count. Converted Word HTML always stays inside an empty-sandbox iframe. Formats without a preview show the file icon, one sentence and a download button.

### Motion
Entrances use the expo ease-out (cubic-bezier(0.16, 1, 0.3, 1)) and exits use the quick ease-in (cubic-bezier(0.4, 0, 1, 1)). Titles enter over 200ms (6px rise) and content over 160ms (3px rise); the page itself does not animate, so the sky stays put between screens. Reduced motion collapses all CSS animation and transition to 1ms.

## Do's and Don'ts

### Do:
- **Do** build every panel with SmoothBox: squircle radius from the scale, glass fill, glass edge, and `lift` for the drop-shadow.
- **Do** keep controls as full pills, 48px tall by default and never under 44px on touch.
- **Do** set grades, counts, times and percentages in tabular numerals, using the Stat style inside a well (well radius, navy ink at 3.5%).
- **Do** tint every shadow navy rgb(20 40 100) and keep it soft and downward.
- **Do** keep secondary text in slate ink (slate-ink) so it holds AA on glass.
- **Do** let the sky clock choose manhã, tarde or noite. Any new full-page surface sits over the same fixed sky layer.

### Don't:
- **Don't** ship a dark theme or a dark sky. Noite is lavender and stays light.
- **Don't** put a `box-shadow` on a clipped squircle. Use the wrapper drop-shadow.
- **Don't** use more than one solid brand-blue button in a header, or use blue for decoration.
- **Don't** use green, amber or red unless a grade, attendance, priority or deadline calls for it.
- **Don't** reuse the indigo, amber or teal nav tile colors in content.
- **Don't** use flat grey cards or pale grey secondary text. That is the dashboard this system replaces.

## Add-record dialogs

The "Novo registro" dialogs (`components/dashboard/new-record`) share one shell. The header is a still Sky Shader band (`SkyShader still`, 35% navy scrim) with a loose white icon, the title and one line of description, and a white round close button. The body is white. Fields sit in sections: a navy 3.5% well (radius 22) with a 0.75rem slate legend, entering in a short stagger (60ms apart, 280ms, expo ease-out). Inputs use the standard field style; errors show a red ring plus an alert icon and message that fade in. The submit button is the single blue pill and shows a spinner with "Salvando…" while saving. Difficulty uses status tints (green, amber, red) because priority is a status. The record picker is a 2×2 grid of wells with a loose blue icon, the label and one line of description.

## Charts

Charts use Recharts through `components/ui/chart.tsx` with `--chart-1` to `--chart-5`. A grade bar or number is green or red only against the passing score. Every chart has an `aria-label` that states its numbers and a "Ver os dados em tabela" disclosure with the same data. A chart with no data is not rendered. Entry animation is 500ms and off under reduced motion.

## Landing page (`/` for visitors)

Reading: the home page of Planejar.me for university students arriving on a phone or laptop, a page meant to convince, in the app's own language (white sheets over the sky), built with Next 16, Tailwind v4 and motion. Intensity: Variation high, Motion high, Density medium.

```design-tokens
fonts: Figtree
colors: #2E5ED5, #0B1530, #56617D, #FFFFFF, #EAF0FC, #123A9E, #10308F, #1B2478, #17884A, #E5484D
radii: 22px, 28px, 48px, 9999px
```

**The page is one student day.** One sky canvas sits fixed behind the page (`components/landing/sky.tsx`). Scroll interpolates the three `SKIES` palettes: morning at the top, afternoon over the features, night for the single dark section, morning again at the final call. No new colors. White sheets (radius 48, 32 on phones) slide over the sky; the sky shows only in the hero, the night section and the final call.

- **Hero.** Display headline `clamp(2.5rem, 6.4vw, 5.5rem)`, weight 700, leading 1.02, tracking -0.03em, white, three lines on desktop and four on a phone, with the primary action visible without scrolling. Tabler icons sit inside the sentence in a lighter sky disc the height of the letters. The real "Visão hoje" screenshot breaks the bottom edge and overlaps the first white sheet.
- **Window frame and notches.** The hero is a window cut out of a white frame: 14px borders, 40px concave corners, and from 1280px up a centered white notch where the header pill rests. Concave corners are drawn by `Fillet` (a radial-gradient quarter circle), never an image. Two feature tiles reuse the notch for their icon.
- **Header.** A floating pill: logo, five anchor links, "Entrar" outlined and "Criar conta" filled. Past 24px of scroll it shrinks from 64 to 56px and gains a 78% white fill with backdrop blur. This is the one glass surface in the product, by owner decision. Below 1024px the links move to a full-screen menu.
- **One blue per screen.** On the sky the primary button is white with a soft white halo (`0 0 0 6px rgb(255 255 255 / 0.14), 0 12px 40px -8px rgb(255 255 255 / 0.55)`). On a white sheet it is the blue pill.
- **Motion.** Signature: the sky moving through the day. Supports: the hero entering in reading order (CSS, 500ms, 100ms apart), one block of sentences that light up with scroll (from 45% navy, 3.2:1, to full ink), one-time reveals (16px rise, 450ms), and the calculator and affiliate figures responding to input. Under reduced motion the sentences are fully lit and nothing slides.
- **Content rules.** Screenshots are captured from the real app with the example account (`scripts/capture-landing.mjs`). Prices, limits and affiliate terms come from `GET /public/plans`. No testimonials, logos, user counts or stock images. A missing photo is a red block naming its file (`MissingAsset`), listed in `ASSETS-NEEDED.md`.
- **Not on this page.** A headline word in another color, an eyebrow above titles, a three-step "how it works", a row of statistics.

## Decision log

### 2026-11-10 — Landing follows one day, with one sky
- Context: the owner supplied six references (dark hero, sheets with large corners, scroll-lit lines, floating pill header, notched containers) and asked to keep the app identity.
- Decision: take the composition logic from the references and keep the app palette; a single fixed sky canvas driven by scroll is the page signature, with exactly one night section.
- Why: the sky that follows the clock is the one element only this product has.
- Don't: add a second dark section, a second scroll-lit block, or new sky colors.
- Pages: marketing.

### 2026-11-10 — Discipline color and icon chosen by the student
- Decision: optional `color` (index into the six subject tones) and `icon` on a discipline; shown on the card as a loose tinted icon, and used by the calendar and folders.
- Why: owner request for the add-discipline dialog (color, icon and live card preview).
- Don't: tint the card, add a colored border, or use the tones outside calendar, folders and the card icon.
- Pages: app.

### 2026-11-10 — Add-record dialogs get a sky header
- Decision: still Sky Shader band with loose icon, title and description; white body with sectioned wells.
- Why: the old solid blue card broke the One Blue Voice rule and looked unlike the rest of the app.
- Pages: app.

### 2026-11-16 — Risco por disciplina ("nunca reprove")
- Decision: cada disciplina mostra duas wells, "Pode faltar mais" e "Precisa na <próxima prova>", mais uma linha de veredito (ícone solto de status + frase da API). Lista de Minhas disciplinas ordenada por risco. O detalhe mostra "Como chegamos nisso" (regra em uma frase, notas, faltas) e o diálogo "Regra de aprovação" com presets e a regra escrita ao vivo.
- Why: a promessa do produto é responder essas duas perguntas; confiança vem de mostrar a conta.
- Don't: gauge, anel de progresso, porcentagem gigante sozinha, selo de status repetindo a linha de veredito. Número fica navy; a cor do status vai no ícone e na palavra do veredito.
- Pages: app.

### 2026-11-16 — Simulado com IA sem cara de IA
- Decision: o simulado é uma ação da disciplina, no azul da marca, oferecido numa linha perto da prova. Sem roxo, faísca, varinha ou selo "IA".
- Pages: app.

### 2026-11-16 — Wrapped do semestre
- Decision: única tela de expressão alta; um fato e um número por cartão sobre o Sky Shader, o céu indo da manhã à noite ao longo dos cartões. Cartão sem dado some.
- Don't: confete, emoji, dado inventado.
- Pages: app.
