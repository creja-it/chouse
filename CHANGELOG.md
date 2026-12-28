# Changelog

What changes for people who use Chouse. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

- Double tap: every button takes one more action, `double_tap`, also in the settings window. Where it's set, a single tap waits `gestures.double_tap_ms` (250) before acting.

## 0.2.0 - 2026-12-28

- CLI commands for scripts and AI agents: `settings list|get|set|unset|apply`, `ring list|add|remove|move`, `actions`, draft validation in `check`, and `--json` output with stable exit codes (`0` done, `1` refused, `2` misused) including `doctor --json`.
- Built-in agent skill (`skills/chouse/SKILL.md`) with `chouse skill [install|uninstall]` for `~/.agents/skills` and `~/.claude/skills`.
- `scripts/install.sh` now links `chouse` into `~/.local/bin` and refreshes an installed skill; `scripts/uninstall.sh` removes both.

## 0.1.0 - 2026-12-25

First version.

- Tap, swipe and hold on the thumb, wheel mode, middle, back and forward buttons.
- An action ring around the pointer, with 2 to 12 slots.
- Separate scrolling for mouse and trackpad, with per-app values.
- A settings window, which keeps the comments in your configuration file.
- An optional icon in the menu bar.
- A configuration file that applies when saved.
- `settings`, `check`, `doctor`, `ring` and `do` commands.
