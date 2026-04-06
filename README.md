# Monis Move-In Studio

## Overview
Monis Move-In Studio is a canvas-first workspace builder for the Monis website.

The current MVP is intentionally built as a focused product feature, not a long wizard:

`Builder -> Optional Autofill Tuning -> Review Checkout -> Continue on Monis`

The goal is simple:
- let users understand the setup fast
- let them change it without friction
- keep pricing visible while they edit
- make the handoff into rent feel believable and deliberate

## Product Rationale
This repo does not treat recommendation as the main interaction.

Instead:
- the workspace opens directly into the builder
- recommendation exists as autofill only
- the board remains editable after any autofill
- checkout is not a dead-end button anymore; it opens an internal review step first

This was chosen because the challenge rewards user-centric thinking and a polished MVP more than a long feature list.

## Current Experience
### Builder
- `/` opens straight into the workspace builder
- the main surface is a structured workspace board
- users can click into desk, chair, displays, lighting, accessories, and premium extras
- the basket is independent from the board
- users can buy standalone quantities without fully composing a workspace

### Optional setup route
- `/setup` is a four-question tuning route
- it improves the autofill, then sends users back into the builder
- it is deliberately optional, not required

### Checkout review
- `/summary` is now a real rental review page
- it shows a workspace snapshot, grouped line items, totals, and the final Monis handoff
- the external Monis rent flow happens after the internal review step

## Project Structure
- `app/` contains the Next.js routes and global shell
- `components/` contains the builder, summary, setup, and shared UI surfaces
- `lib/` contains catalog data, pricing helpers, recommendation logic, state, and utilities
- `tests/` contains unit and end-to-end verification

The core product surfaces are:
- [studio-page.tsx](/Users/adi/Code/frontend-test/components/studio-page.tsx)
- [workspace-stage.tsx](/Users/adi/Code/frontend-test/components/workspace-stage.tsx)
- [summary-page.tsx](/Users/adi/Code/frontend-test/components/summary-page.tsx)

## Why The Board Comes First
The structured board is not positioned as a fallback.

It is the foundational layer of the product vision.

The builder needs a stable interaction model first:
- clear slot and item ownership
- visible setup state
- modular basket logic
- fast edits on one surface
- reliable mobile behavior

That foundation matters because it supports the next stages of the journey without changing the product model underneath.

The intended roadmap is parallel and progressive:
- structured board for fast decision-making now
- realistic contextual preview as the next visual layer
- AR and room simulation as the more immersive layer after that

In other words, the board is the system backbone.

It is the clean base that allows the experience to evolve into richer preview modes later while keeping the same setup logic, basket logic, and checkout handoff.

## Product Principles
1. Start on a blank workspace immediately.
2. Keep the builder as the primary surface.
3. Let recommendation act as autofill, not lock-in.
4. Keep the basket modular and independent from the board.
5. Make every major change visible in pricing right away.
6. Add a believable internal review step before the external Monis handoff.

## Future Journey
Two future-facing actions are intentionally surfaced in the builder:
- `Preview in room`
- `AR visualization`

They are marked as under development on purpose.

This is not meant to pretend they are finished.

It is there to make the product roadmap legible:
- ship a polished decision and checkout foundation first
- layer realistic preview on top of the same builder model
- extend that same model into AR or virtual room simulation later

The important point is that these are not separate products.

They are future viewing layers built on top of the same workspace composition system.

## Core State Model
Persisted state includes:
- `intent`
- `answers`
- `selection`
- `basketQuantities`
- `recommendation`

Important behavior:
- `selection` is what appears on the builder board
- `basketQuantities` stores extra purchase intent beyond the board
- resetting to blank clears the board and recommendation context
- resetting to blank does not automatically erase standalone basket intent

## Routing
- `/` = primary workspace builder
- `/setup` = optional autofill tuning route
- `/summary` = checkout review and final handoff
- `/studio` = redirect to `/`

## Engineering Quality
This repo is prepared for review with:
- Biome for formatting, linting, and import organization
- TypeScript type checking
- Vitest for unit coverage
- Playwright for browser flow verification
- Lefthook for Git hook orchestration
- Turbo for repeatable task pipelines
- Changesets for release notes and version discipline
- Commitlint for Conventional Commits

Useful repo references:
- [CONTRIBUTING.md](/Users/adi/Code/frontend-test/CONTRIBUTING.md)
- [monis_move_in_studio_final_guide.md](/Users/adi/Code/frontend-test/monis_move_in_studio_final_guide.md)

## Tech
- Next.js App Router
- React 19
- Tailwind CSS
- Vitest
- Playwright

## Verification
Verified in this repo with:
- `pnpm test`
- `pnpm test:e2e`
- `pnpm build`

Covered behaviors include:
- blank builder entry
- quick autofill reset behavior
- direct board editing
- standalone basket quantities
- internal summary handoff
- mobile sheet and basket flow

## Limits
- no payment integration
- no account system
- no inventory sync
- no backend persistence beyond local storage
- no true real-time 3D or AR renderer yet

## Submission Framing
The strongest way to present this build is:
- as a fast Monis website feature
- as a polished MVP with a clear upgrade path
- as an agile product concept with visible vision, not fake completeness

## Local Install
Use pnpm consistently in this repo:

```bash
pnpm install
pnpm dev
```

If you previously installed dependencies with npm and want to return to the supported pnpm flow, clear the npm artifacts first:

```bash
rm -rf node_modules package-lock.json
pnpm install
```
