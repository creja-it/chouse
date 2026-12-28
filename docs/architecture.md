# Architecture

The agent is one process that sleeps until something happens. C callbacks only queue what they saw; one
loop, in `src/app/agent.blood`, owns all the state and decides what to do.

```mermaid
flowchart LR
    mouse([Mouse]) -- HID++ reports --> devices[devices + hidpp]
    devices -- button and movement --> agent[agent loop]
    file([config.toml]) -- saved --> agent
    agent <--> gesture[gesture]
    agent --> perform[perform]
    agent --> ring[ring]
    scroll([Scroll events]) --> tap[tap] --> apps([Apps])
    agent -. settings .-> tap
```

## Folders

| Folder | What belongs there | May use |
|---|---|---|
| `src/core` | Decisions: gestures, the HID++ protocol, configuration, shapes. No side effects, tested. | nothing else |
| `src/macos` | Everything that talks to macOS: bindings, devices, event tap, ring window, actions. | `core` |
| `src/app` | The program: command line, configuration file, the agent loop. | `core`, `macos` |
| `settings` | The settings window: a package and a program of its own. | `core`, `config_file` |

The three in `src` share the `chouse` namespace, as Blood packages do, so the folders are a convention.
Effects aren't: a Blood function that touches the outside world must say so with `needs`. No function
in `src/core` does, and CI checks it.

### `src/core`

| File | |
|---|---|
| `gesture` | One button becomes a tap, a double tap, a swipe, a long press or a ring selection. |
| `hidpp` | The HID++ 2.0 conversation with a mouse. Takes and returns bytes; never opens a device. |
| `scroll` | How a scroll event changes. |
| `action`, `names` | What a button can do, its text form, and how it is named and drawn. |
| `config`, `options` | The settings, the views other modules need, and pure in-place edits by key. |
| `config_parser`, `default_config` | TOML to `Config`, and the file written on first run. |
| `apps` | Which app a name stands for. |
| `icons`, `icon_art` | Which drawing stands for a symbol or an app, and its outlines. `icon_art` and `settings/icon_tris` are generated: change `scripts/icons/list.txt` and run `scripts/icons/draw.ts`. |
| `setup_status` | What the agent tells the setup window, as one line of text. |
| `ink`, `geometry` | The hand-inked shapes of the ring. |
| `deadline` | The earlier of two optional deadlines. |

### `src/macos`

| File | |
|---|---|
| `bindings` | Every C and Objective-C call. New ones also go in `package.blood`. |
| `devices` | Finds Logitech devices and carries reports to and from `hidpp`. |
| `tap` | Rewrites scroll events. |
| `ring` | The ring's window. |
| `perform` | Carries out an `Action`. |
| `apps` | Finds and opens apps, and their icons. |
| `menu_bar` | The optional icon in the menu bar. |
| `permission` | The Accessibility permission. |

### `src/app`

| File | |
|---|---|
| `main` | The command line. |
| `agent` | The background process. |
| `commands` | `settings` window, `doctor`, `ring` preview and `do`. |
| `cli` | `settings list\|get\|set\|unset\|apply`, `ring list\|add\|remove\|move`, `actions`, `check` and `skill`. |
| `config_file` | Finds, reads and watches `config.toml`. |
| `setup` | The notes the agent and the window leave each other during the first run. |

### `settings`

The window is a separate program because Blood's `ui` brings along Metal and more memory than the
agent needs. The two never talk directly: the window edits `config.toml`, keeping its comments, and the
agent notices that the file changed. The first run uses the same channel, see below.

| File | |
|---|---|
| `model` | What the window shows and how each choice edits the file. No side effects, tested. |
| `pages`, `picker`, `widgets` | What it looks like. |
| `look` | The window's colors, from the ring's. |
| `main` | Opens the window, reads and writes the file. |
| `tour` | The first run as steps: what each knows and which comes next. No side effects, tested. |
| `tour_pages`, `mouse_art` | What the first run looks like. |
| `tour_run` | What it does to the Mac: listens to the agent, runs the AI, closes the old app. |
| `imports` | Mouser and LinearMouse settings as changes to Chouse's. |
| `ai` | What is asked of an AI, and how its answer is read. |
| `proposal` | Changes as rows to accept or refuse. |

### The first run

While `setup/pending` exists next to `config.toml`, setup isn't finished and the window shows it. The
agent creates it when it finds no configuration, and already watches that folder.

| `setup/` | Written by | |
|---|---|---|
| `pending` | agent, or "Set up again" | The window opens on the first run. |
| `ask` | window | Show the system's permission request now. |
| `practice` | window | Report gestures instead of carrying them out. Ignored if the window is gone. |
| `status` | agent | Permission, mouse, and the last gesture. |
| `ai/` | window | The request to an AI and its answer. |

The AI is the user's own `claude` or `codex`, started without tools, in an empty folder, and told to
answer with JSON. Its answer goes through the same checks as `chouse settings apply`, `shell:` actions
start switched off, and nothing is written before the user accepts. The window looks at these files
three times a second, only on the steps that wait for something. The agent doesn't.

## Rules that keep it small

- **Callbacks only queue.** They run inside macOS, sometimes with a deadline. Only the scroll tap does
  its work in place, because the event is waiting for it, and it allocates nothing.
- **Time is an argument.** `gesture` and `hidpp` receive `now` and say when they want to be called
  again (`deadline`), so tests need no clock and the process never polls.
- **No network.** `package.blood` doesn't list the capability, so the compiler refuses it.
- **A bad configuration is an error.** An unknown key is never ignored, and a broken file never
  replaces the settings in use.

## Adding things

**An action.** A case in `Action` and its name in `src/core/action.blood`, what it does in
`src/macos/perform.blood`, a row in the README.

**A configuration key.** A field in `src/core/config.blood`, its reading and limits in
`config_parser.blood`, its metadata in `src/core/options.blood` (so `chouse settings` exposes it to
the CLI), a commented line in `default_config.blood`, a control in `settings`, a test, the README,
and `skills/chouse/SKILL.md` if it adds a new concept.

**Agent instructions.** `skills/chouse/SKILL.md` is bundled into the app and installed by
`chouse skill install`. It points to `chouse settings list` and `chouse actions` rather than
repeating them, and keeps only `name` and `description` in its frontmatter so every agent reads it.

**Another mouse.** If it speaks HID++ 2.0 it may already work: run `chouse doctor`. The control ids
of the buttons are in `src/core/hidpp.blood`, and the devices looked for in `src/macos/devices.blood`.
