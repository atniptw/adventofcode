# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Single-package TypeScript (strict ESM) solutions for [Advent of Code](https://adventofcode.com/).

## Commands

```bash
npm run start-day <year> <day>   # scaffold day-<DD>.ts + day-<DD>.spec.ts + inputs/day-<DD>.txt, then fetch input
npm run solve <year> <day> [1|2] # build + run a day's solution against its input file (omit part for both)
npm run fetch-input <year> <day> # (re)download puzzle input; uses AOC_SESSION from .env
npm run get-problem <year> <day> # fetch + save puzzle prompt text to src/<year>/problems/day-<DD>.md
npm run submit <year> <day> <part> [answer] # compute (or take) an answer, confirm, then submit it
npm run check-day <year> <day>   # validate a day: files exist, exports present, input non-empty, build status
npm run list-days [year]         # status overview of implemented days
npm run help                     # list all CLI commands

npm run check                    # format:check && typecheck && lint && test — run before considering work done
```

## Architecture

- `src/<year>/day-<DD>.ts` — one file per puzzle day, must export `part1(input: string[]): number` and `part2(input: string[]): number`. When a puzzle's answer isn't a number (e.g. coordinates like `12,22`), return a `string` instead; the solve/submit scripts stringify the result either way. Input is the puzzle input split into lines (blank lines preserved); parse it internally rather than expecting pre-parsed data.
- `src/<year>/day-<DD>.spec.ts` — colocated Vitest spec (not under a separate `test/` dir), importing from `./day-DD.js` (note the `.js` extension on a `.ts` import — required by ESM/NodeNext resolution). Uses `describe` + `test.each` with `{ input, expected }` fixtures; new scaffolds start with `test.todo.each`. Each function under test (`part1`, `part2`, and any exported helper) gets its own nested `describe('<fn>', ...)` inside `describe('Day DD', ...)`, so one function's tests can run alone: `npx vitest run day-DD -t "Day DD > <fn> >"`.
- `src/<year>/inputs/day-DD.txt` — personal puzzle input, git-ignored (AoC forbids sharing inputs). Never add these to git even via `git add -A`.
- `src/<year>/problems/day-DD.md` — fetched puzzle prompt text, and `day-DD.state.json` — local submission-tracking state (solved status, accepted answer, wrong guesses per part). Both git-ignored; puzzle text isn't allowed to be redistributed either.
- `src/utils/` — shared helpers, all re-exported from `src/utils/index.ts`:
  - `index.ts` has `getOrThrow`, `isDefined` — use these instead of ad hoc `!`/`??` checks to satisfy `noUncheckedIndexedAccess`
  - Helpers get added here as new days need them, and pruned when they end up with zero callers (see `git log -- src/utils/`) — don't assume a helper exists without checking the current file; this list can drift.

## Conventions specific to this repo

- Day files use zero-padded two-digit numbers everywhere: `day-01.ts` … `day-25.ts`.
- Solutions are plain functions with no shared state between part1/part2 — each re-parses `input` independently.
- TS config is strict, including `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, and `noPropertyAccessFromIndexSignature` — array/object indexing returns `T | undefined`; handle it explicitly (or use the `src/utils` helpers) rather than asserting.
- ESLint enables type-aware rules (`strict-boolean-expressions`, `no-explicit-any`, `consistent-type-imports`, `no-floating-promises`, etc.) against `tsconfig.eslint.json`. Non-null assertions (`!`) are allowed by config and used in a handful of day files, but prefer explicit checks in new code.
- `AOC_SESSION` (from `.env`, see `.env.example`) is required for automatic input fetching; never commit `.env` or puzzle inputs.
- `AOC_GITHUB_USERNAME` and `AOC_CONTACT_EMAIL` (also from `.env`) are required by every script that talks to adventofcode.com — they build the outgoing `User-Agent` per AoC's automation etiquette; scripts exit with an error if either is unset.
- `submit` tracks solved/wrong-answer state per day/part locally (see `src/<year>/problems/day-DD.state.json` above) and refuses to resubmit an answer already known wrong or already correct.
