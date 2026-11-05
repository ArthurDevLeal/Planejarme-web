# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

University students (in-person, distance and hybrid) juggling several courses per semester. They open Planejar.me between classes, on a laptop or phone, to see what is due today, log an absence, check how much they need on the next exam, or find a professor's link or file.

## Product Purpose

Planejar.me centralizes a student's semester: courses (disciplinas), schedules, grades and evaluations, absences, tasks and deadlines, materials, links and an inbox. It exists because course information is scattered across WhatsApp, institution systems, Drive and Classroom, which causes missed deadlines and anxiety. Success: onboarding a whole semester in under 3 minutes, any link, file or deadline reachable in at most 3 clicks, and students staying active the whole semester.

## Positioning

One calm place that puts what matters today first ("Visão hoje"), with a grade calculator that tells exactly how much is still needed to pass, including final/substitute exams.

## Operating Context

Short, frequent sessions throughout the day. Core routes: Visão hoje, Estatísticas, Minhas disciplinas, Calculadora média, Registro de faltas, Pendências, Calendário unificado, Central de arquivos (visão geral, materiais, atalhos, caixa de entrada), Configurações, Lixeira. Auth (login, cadastro, recuperação de senha, OAuth Google/GitHub) and a 3-step semester onboarding (`/steps`).

## Capabilities and Constraints

- Next.js 16 + React 19, Tailwind CSS v4, shadcn-style components on Base UI, Tabler icons, motion, SWR. API in `planejarme-api`.
- All copy in pt-BR.
- Light theme only (confirmed for the redesign); no dark theme yet.
- Existing `SmoothBox` squircle component (iOS-style continuous corners) is part of the shipped look.

## Brand Commitments

- Name: Planejar.me. Blue accent stays as the brand color (user confirmed: refine, do not replace).
- User-pinned aesthetic for the redesign: clean iOS / desktop-software feel, soft continuous rounded corners, glassy cards, modern and eye-catching but calm and clean. References supplied by the user: ZenHabits glass widgets, a dark bike-shop app, Nebula music app, an orange meditation app, a glass analytics dashboard.

## Evidence on Hand

No testimonials, customers, metrics or press. Avatar currently a placeholder image. Do not fabricate claims.

## Product Principles

1. Extreme simplicity: if the first visit is hard, the student leaves.
2. Urgency first: today and this week lead every view.
3. Practical centralization: connect where professors actually send content.
4. Student owns their data: privacy and autonomy.

## Accessibility & Inclusion

WCAG AA contrast for text; 44px touch targets on coarse pointers; respects `prefers-reduced-motion` (already implemented in globals.css).
