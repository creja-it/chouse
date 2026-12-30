# Changelog

What changes for people who use Chouse. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

- Lists in the settings window glide when you turn a notched wheel, instead of jumping.

## 0.3.1 - 2026-12-29

- Swipes and ring selection ignore the first raw movement report after a press, which carries pointer motion from before the button went down and could fire a swipe in the wrong direction.

## 0.3.0 - 2026-12-29

- A first run worth the name. Opening Chouse for the first time explains the permission, shows the action ring on your own mouse, and builds a setup from a few words about how you work, with Claude Code or Codex if you have one of them, or any AI chat by copy and paste. Nothing changes until you accept it, one row at a time.
- Coming from another app: the setup reads Mouser and LinearMouse settings, closes the app that shares your mouse while you try Chouse, and offers to move it to the Trash at the end, with a copy of its settings kept. Logi Options+ is closed and shown in the Finder; its settings can't be read.
- The settings window follows the colors of your ring, there are two more inks, and "Set up again" is under Mouse.
- The ring can open from a double tap too, on the second press, for those who don't like long presses.
- Icons drawn in the same ink as the ring, with a little blood in them, in the ring, the settings and the first run: 140 symbols and about 120 apps, and the first letter for any other app. SF Symbols without a drawing still work. `icon = "app.native"` shows the picture the Finder has.
- Apps open faster, and by the name people use: `app:T3 Code` finds `T3 Code (Nightly)`. `chouse find` tells which app a name stands for.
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
