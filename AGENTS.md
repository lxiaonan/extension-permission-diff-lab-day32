<!-- TRELLIS:START -->
# Trellis Instructions

These instructions are for AI assistants working in this project.

This project is managed by Trellis. The working knowledge you need lives under `.trellis/`:

- `.trellis/workflow.md` — development phases, when to create tasks, skill routing
- `.trellis/spec/` — package- and layer-scoped coding guidelines (read before writing code in a given layer)
- `.trellis/workspace/` — per-developer journals and session traces
- `.trellis/tasks/` — active and archived tasks (PRDs, research, jsonl context)

If a Trellis command is available on your platform (e.g. `/trellis:finish-work`, `/trellis:continue`), prefer it over manual steps. Not every platform exposes every command.

If you're using Codex or another agent-capable tool, additional project-scoped helpers may live in:
- `.agents/skills/` — reusable Trellis skills
- `.codex/agents/` — optional custom subagents

Managed by Trellis. Edits outside this block are preserved; edits inside may be overwritten by a future `trellis update`.

<!-- TRELLIS:END -->

# Project Agent Notes

## Purpose

Extension Permission Diff Lab is a local-first browser tool for reviewing browser extension update risk by comparing old and new `manifest.json` files.

## Main Files

- `src/main.ts`: browser-side manifest parsing, diffing, risk scoring, local history, export behavior, and UI rendering.
- `src/style.css`: industrial three-pane workbench layout, responsive behavior, and accessibility focus states.
- `vite.config.ts`: GitHub Pages base path for this repository.
- `docs/BEGINNER-GUIDE.md`: bilingual step-by-step guide for non-technical users.
- `README.md`: bilingual overview, design pass, implementation scope, and workflow.

## Frontend Design Pass

- Target user: developers, IT admins, team leads, and operators reviewing browser extension updates.
- Aesthetic direction: industrial security bench with dense review lanes, carbon header, paper work surfaces, and acid-green decision controls.
- Typography: Aptos/Segoe UI for UI text and Cascadia Mono/Consolas for JSON and review memos.
- Color tokens: carbon, paper, acid green, risk red, warning orange, and scope blue via CSS variables.
- Layout strategy: import rail, central diff reader, and memo/history inspector. The product is a task-shaped workbench rather than a card grid.
- Motion plan: restrained hover lift and focus-visible rings only, because review stability matters more than decorative movement.
- Anti-generic rule: all modules map to the review workflow: input, diff, decision, export, and history.

## Guardrails

- Keep all manifest processing local in the browser.
- Do not imply live marketplace scanning unless it is actually implemented.
- Preserve bilingual UI and documentation.
- Preserve `docs/screenshot.png` and `docs/demo.gif`, or regenerate them if the UI changes materially.
- Keep risk scoring understandable and deterministic.

## Future Improvements

- Add drag-and-drop unpacked extension folder import.
- Add Firefox manifest compatibility hints.
- Add a maintained permission explanation dictionary based on browser vendor docs.
