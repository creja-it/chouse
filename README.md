<img src="assets/icon.svg" width="120" alt="">

# Chouse

**Mouse Manipulation, written in Blood.**

[![CI](https://github.com/creja-it/chouse/actions/workflows/ci.yml/badge.svg)](https://github.com/creja-it/chouse/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-DC1F3A)](LICENSE)
![macOS 15+](https://img.shields.io/badge/macOS-15%2B-0A0A0A)

<img src="assets/ring.png" width="720" alt="The action ring in red ink on black and in blue ink on paper, with a drop on the chosen icon">

The parts of Logi Options+ worth keeping, for MX Master mice on macOS. One small background
process, written entirely in [Blood](https://github.com/anomalyco/blood).

- **Buttons and gestures.** Tap, double tap, swipe in four directions or hold: the thumb button, the one behind
  the wheel, middle, back and forward.
- **Action ring.** Hold a button, or press it twice, and a ring of shortcuts opens around the pointer. Move towards one
  and let go; let go in the middle to cancel.
- **Separate scrolling.** Direction and speed for the mouse and for the trackpad, with per-app
  values.
- **Settings window.** Everything above, by clicking. Open it from the icon in the menu bar.
- **Quiet.** About 12 MB of memory with the menu bar icon, 2 MB without it, and more once the
  ring has been opened. It sleeps until something happens, and never polls. It has no network
  access: the package doesn't declare it, so the compiler refuses it.

> [!WARNING]
> Early days, on a pre-alpha language. Developed with an MX Master 3S. It connects over Bluetooth;
> Logi Bolt and Unifying receivers are implemented but not yet tried.

## Install

You need macOS 15+ on Apple Silicon.

```sh
brew install --cask creja-it/tap/chouse
```

Open Chouse once, and it starts at every login. The first time, a window takes you through it, in
about two minutes:

- the Accessibility permission, and a first try of the action ring on your own mouse;
- your setup, from a few words about how you work: your own Claude Code or Codex turns them into a
  proposal, or any AI chat by copy and paste. You accept or refuse each row before anything changes;
- coming from Mouser or LinearMouse, the settings Chouse understands. An app that shares the mouse is
  closed while you try, because two would fight over it, and can go to the Trash at the end. Logi
  Options+ settings can't be read, and it's yours to remove.

You can skip it, and find it again in the settings, under Mouse. What you write goes only to the AI you
pick, which runs as its own program with your account: Chouse itself still has no network access.
Each step is noted in `~/Library/Logs/chouse.log`, without what you wrote.

You can also download the app from the [releases](https://github.com/creja-it/chouse/releases) and
move it to Applications.

### From source

With the Xcode Command Line Tools and [Blood](https://github.com/anomalyco/blood#get-started) 0.0.26:

```sh
git clone https://github.com/creja-it/chouse && cd chouse
sh scripts/install.sh
```

Building often? Set `CODESIGN_IDENTITY` to a certificate of yours, or macOS asks for the permission
again after each rebuild. `sh scripts/uninstall.sh` removes everything but your configuration.

## Configure

<img src="assets/settings.png" width="720" alt="The settings window: the thumb button, with an action for a click, each swipe and a hold">

Choose Settings… from the icon in the menu bar, or open Chouse again. Changes apply right away. The
icon is optional: turn it off under Mouse, and opening Chouse still brings up the settings.

The window is a separate program that edits `~/.config/chouse/config.toml` and keeps your comments.
You can edit the file yourself too. It's written, with comments, on first run, and changes apply
when you save.

```toml
[scroll.mouse]
reverse_vertical = true
lines = 2                # per notch; 0 keeps macOS acceleration

[scroll.mouse.apps]
"com.apple.Preview" = 6

[scroll.trackpad]
speed = 1.0

[app]
menu_bar = true          # the icon in the menu bar

[buttons.thumb]
tap = "mission_control"
double_tap = "screenshot"
left = "space_left"
right = "space_right"
hold = "ring"

[buttons.back]
tap = "back"
up = "key:cmd+t"

[[ring.slot]]            # 2 to 12, clockwise from the top
label = "Notes"
icon = "app"             # the app in ink, "app.native" for the Finder's picture, or any SF Symbol
action = "app:Notes"
```

The ring's look is four values under `[ring]`: `accent`, `background`, `icons` and `opacity`. The
default is Blood's red ink on black. For blue ink on paper:

```toml
[ring]
accent = "#1F4FD1"
background = "#FFFDF2"
icons = "#111827"
```

| Action | |
|---|---|
| `mission_control` `app_expose` `show_desktop` `launchpad` `space_left` `space_right` | macOS |
| `play_pause` `next_track` `previous_track` `mute` `volume_up` `volume_down` | media |
| `middle_click` `back` `forward` | mouse buttons |
| `screenshot` | select an area, copy it |
| `key:cmd+shift+4` `app:Safari` `url:https://…` `shell:…` | anything else |
| `none`, `ring` (only for `hold` and `double_tap`) | |

### From the terminal

```sh
chouse settings list                                  # every setting, its value and its limits
chouse settings set buttons.back.up "key:cmd+t"
chouse settings unset buttons.back                    # back to macOS
chouse settings apply setup.json                      # many at once, all or none
chouse ring add "app:Notes" --icon note.text --at 0
```

`chouse settings` opens the window, `check` validates the file (or a draft), `ring` previews the
ring, `do ACTION` tries an action and `doctor` looks for permissions, mice and conflicting programs;
`chouse help` has the rest. Commands that answer take `--json`, and exit 0 when done, 1 when
refused, 2 when misused. Homebrew puts `chouse` on your `PATH`, and `scripts/install.sh` links it in
`~/.local/bin`; the binary is `/Applications/Chouse.app/Contents/MacOS/chouse`.

### With an AI agent

```sh
chouse skill install
```

Then ask your agent: *"Set up my mouse with Chouse. Ask me how I work first."* The command puts one
[skill](skills/chouse/SKILL.md) in `~/.agents/skills`, for Codex, Gemini CLI, Antigravity, OpenCode,
Cursor and Copilot, and in `~/.claude/skills`, for Claude Code. `npx skills add creja-it/chouse`
works too. For any other agent that can run commands: *"Run `chouse skill` and follow it to set up
my mouse."*

## How it works

Buttons speak HID++ 2.0: Chouse asks the mouse to send its buttons, and the movement while one is
down, to software, so the pointer stays still during a gesture. An event tap rewrites scroll events.
C callbacks only queue, and one loop owns all the state.

```text
src/core     pure logic, tested: gestures, HID++, configuration, shapes
src/macos    everything that talks to macOS
src/app      command line and agent loop
settings     the settings window, a program of its own: only it links Blood's `ui`
```

More in [docs/architecture.md](docs/architecture.md).

## Contributing

Reports from other mice and receivers are the most useful thing you can send.
[CONTRIBUTING.md](CONTRIBUTING.md) has the setup and the house rules, and
[CHANGELOG.md](CHANGELOG.md) what changed. Security problems go [here](SECURITY.md).

## License

Made by [Lucio Cocorullo](https://github.com/luciococorullo) at [Creja](https://creja.it).
[MIT licensed](LICENSE). Not affiliated with Logitech. The icons come from Blood Icons, Lucide and Simple Icons: see [THIRD_PARTY.md](THIRD_PARTY.md).
