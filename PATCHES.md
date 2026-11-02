# Local patches on top of upstream 0.3.0

Upstream: `yoyo406/pi-agent-modes` (npm `pi-agent-modes`) — **GitHub repo is 404
(private/deleted) as of 2026-11-02; npm latest is 0.3.0, no fix for the issues
below.** This repo is the working copy; `extensions/index.ts` carries local
patches.

## Problem (upstream 0.3.0)

Plan-board steps are only marked complete when the model emits literal
`[DONE:n]` tags in its reply. If the model forgets (very common), every step
stays unchecked forever, and because `planExecuting` is true the board
widget is never cleared (it only clears when all steps are completed) — the
checklist sticks to the bottom of the session.

## Local patch (commit `650b530`)

In `extensions/index.ts` only:

1. **Live activity line** — `tool_execution_start` / `tool_execution_end`
   hooks render `▶ <tool> · <arg summary>` under the step checklist while a
   plan is tracked (real-time, no model cooperation needed).
2. **Streaming `[DONE:n]` scan** — `message_update` hook (700 ms throttle)
   checks steps off as soon as the tag appears in the stream, instead of
   waiting for `message_end`.
3. **Board auto-hides when all steps are done** — `planWidgetVisible()`
   returns false once every step is checked, regardless of mode/executing.
4. **Manual commands**
   - `/mode plan done <n|all>` — mark step(s) complete (board clears when
     all are done).
   - `/mode plan dismiss` — abandon the tracked plan and clear the board.

## Workflow

```bash
# after editing source in this repo:
python F:/home/pi-agent-modes/sync.py     # copies into pi's node_modules
# then in pi: /reload
```

Smoke test (dependency symlinks in `node_modules/` are created manually, see
git history / this note):

```bash
cd F:/home/pi-agent-modes && node test/smoke.mjs
```

## If upstream ever publishes a fix

Re-baseline: replace the package files with the new npm tarball, `git commit`,
then re-apply the patch (or keep `650b530` as a reference diff:
`git show 650b530`).

## DLP note (this machine)

Always edit/sync via `python` (plain-UTF-8 writes). Never use pi's
`write`/`edit` tools on these files — DLP would turn them into an encrypted
container that Node cannot load.
