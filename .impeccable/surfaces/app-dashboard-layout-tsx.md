---
version: 1
slug: "app-dashboard-layout-tsx"
primary_target: "app/dashboard/layout.tsx"
related_targets: ["app/auth/layout.tsx","app/steps/layout.tsx"]
---

# Surface: Planejar.me app shell (dashboard, auth, steps)

Mode: Operate. Audience: university students checking today, grades, absences, deadlines, files. Light theme only; blue brand kept and refined (user-confirmed). User-pinned aesthetic: clean iOS / desktop-software, continuous squircle corners, glassy cards, eye-catching but calm.

## Direction contract

THESIS: The semester under a clear sky. Frosted-glass panels float over a living blue sky field whose light follows the student's day. Refuses the flat grey-card admin dashboard with pale low-contrast text.

OWN-WORLD: Ground is a vertical sky gradient (cerulean top to near-white) with soft light blooms. Panels are white glass: translucent white fill, 1px white top-lit edge fading down, soft navy-tinted offset drop shadow, SmoothBox squircle (28 cards, 18 inner tiles), pill controls. Ink navy #0B1530, secondary #4E5A78, brand blue #2F6BFF with soft tint #E3ECFF. Status green/amber/red only where meaningful. Figtree throughout, tight-tracked semibold headings, tabular numerals for grades and counts. Nav groups wear iOS-Settings tinted icon tiles (blue, indigo, amber, teal).

STORY: The student sees today first, reads each course at a glance, acts in one tap.

FIRST VIEWPORT: Left: floating glass sidebar panel (logo, tile-iconed groups, white active pill). Right: glass header (greeting, date, actions), then the Visão hoje card grid on the sky.

FORM: user-pinned (iOS desktop glass); the concept-seed roll was not run because a pinned direction beats the roll; seed: none (roll not run, user-pinned). Signature move: sky ground shifts manhã / tarde / noite by local time, all light.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
