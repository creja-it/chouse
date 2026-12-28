---
name: chouse
description: Configure Chouse, the macOS app that customizes Logitech MX Master mice (buttons, gestures, action ring, scrolling, DPI). Use when the user wants to set up or change what their mouse's buttons, swipes, wheel, pointer speed or ring of shortcuts do, asks about Chouse, or says that Chouse isn't working.
---

# Chouse

Configure the user's mouse with the `chouse` command. Changes apply as soon as they're saved.

If `chouse` isn't found, use `/Applications/Chouse.app/Contents/MacOS/chouse`. If that isn't there
either, Chouse isn't installed: offer to install it with `brew install --cask creja-it/tap/chouse`,
or follow https://github.com/creja-it/chouse#install.

## Steps

1. Read what's there: `chouse doctor --json` and `chouse settings list --json`. The list has every
   setting with its value, type, limits and meaning. Trust it over this page.
2. If the user didn't say what they want, ask about the apps they use and what they repeat all day,
   then propose a short setup. Change only what they asked for or agreed to.
3. Apply it, several settings together when there are several.
4. Report what changed, from `changes` in the reply, and tell them what to try on the mouse. You can't press its buttons
   yourself.

## Commands

```sh
chouse settings get buttons.thumb --json
chouse settings set buttons.back.up "key:cmd+t" --json
chouse settings set scroll.mouse.apps.com.apple.Preview 6 --json   # lines per notch in one app
chouse settings unset buttons.back --json                          # back to macOS
chouse actions --json                                              # every action and key name

chouse ring list --json                                            # slots count from 0, clockwise from the top
chouse ring add "app:Notes" --label Notes --icon note.text --at 2 --json
chouse ring move 5 0 --json
chouse ring remove 3 --json
```

`apply` takes a JSON object, from a file or standard input: all of it is saved or none. `null` unsets.
`ring.slot` replaces the whole ring, 2 to 12 slots (use `apply` when starting from an empty ring).

```sh
chouse settings apply - --json <<'JSON'
{
  "mouse.dpi": 1200,
  "buttons.thumb.hold": "ring",
  "ring.slot": [
    {"label": "Copy", "icon": "doc.on.doc", "action": "key:cmd+c"},
    {"label": "Paste", "icon": "doc.on.clipboard", "action": "key:cmd+v"}
  ]
}
JSON
```

With `--json` the reply is one object: `{"ok":true,...}` or `{"ok":false,"error":"..."}`. Exit codes:
0 done, 1 refused (nothing was saved), 2 wrong usage.

## Good to know

- Buttons: `thumb`, `wheel_mode` (behind the wheel), `middle`, `back`, `forward`. Gestures: `tap`,
  `double_tap`, `left`, `right`, `up`, `down`, `hold`. A `null` value means macOS handles that button.
- Giving a gesture to a button that macOS handled also sets its `tap`, so the click keeps working.
- With a `double_tap`, that button's single `tap` waits `gestures.double_tap_ms` before acting.
- The ring opens from a button's `hold` or `double_tap` set to `ring`. If the user doesn't like long presses, use
  `double_tap` and set `hold` to `none`: it opens on the second press, without waiting.
- Icons are SF Symbols names. An unknown one is refused. For an `app:` slot use `app`: it draws the app in ink, or its first letter. `app.native` shows the picture the Finder has. Common symbols are drawn in ink too; the others come from macOS.
- `chouse find "App Name" --json` tells whether an app is installed. Check before using it in `app:`.
- An app's bundle id: `osascript -e 'id of app "Preview"'`.
- To undo, note the values from step 1 before changing them and set them back.
- The file is `~/.config/chouse/config.toml`. Prefer the commands: they validate, and keep comments.

## Be careful

- Never run `chouse` without arguments: it starts the background process and doesn't return.
  `chouse settings` and `chouse ring` alone open windows, and `chouse do ACTION` really performs the
  action. Use them only if the user wants that.
- Show the user any `shell:` action and get a yes before saving it: it will run each time they
  press the button.
- In a sandbox, writing the file or reading the mouse may be blocked, and `doctor` may wrongly say that
  Chouse isn't running. Ask for permission to run `chouse` outside the sandbox.

## When it doesn't work

`chouse doctor --json` says which:

- `running` false: `open -a Chouse` (registers the login agent and starts it).
- `accessibility` false: only the user can allow it, in System Settings > Privacy & Security >
  Accessibility. Open it with
  `open "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility"`.
- `conflicts`: ask the user to quit those programs; they act on the same mouse.
- `file_error`: the file has a mistake, and Chouse goes on with the last good one. Fix that line.
- `mouse_ready` false: the mouse is off, asleep or not connected. Ask the user to move it, then try again.

The log is `~/Library/Logs/chouse.log`.
