# Contributing

Thanks for looking. Small fixes can go straight to a pull request; for anything bigger, open an issue
first so we can agree on the idea before you spend time on it.

## Reports help most

Chouse is developed on one MX Master 3S over Bluetooth. If you have another mouse, or a Bolt or
Unifying receiver, tell us how it goes, even if it just works. The
[bug form](https://github.com/creja-it/chouse/issues/new?template=bug.yml) asks for what we need.

## Set up

You need macOS 15+ on Apple Silicon, the Xcode Command Line Tools and
[Blood](https://github.com/anomalyco/blood#get-started) 0.0.28.

```sh
blood pkg fetch    # once
blood check        # types and ownership
blood test
blood build chouse.main -o chouse
./chouse ring      # preview the ring
blood build chouse.settings.main -o chouse-settings
```

Quit the installed Chouse before running your build as the agent, or it exits with "already running":

```sh
launchctl bootout gui/$(id -u)/it.creja.chouse
```

`sh scripts/install.sh` builds, installs and starts it again.

## Find your way

| | |
|---|---|
| `src/core` | pure logic, with its tests alongside |
| `src/macos` | everything that talks to macOS |
| `src/app` | command line and agent loop |
| `settings` | the settings window, a separate package |

[docs/architecture.md](docs/architecture.md) explains how they fit together, and where to add an
action or a configuration key.

## House rules

- Logic that doesn't need macOS goes in `src/core`, with a test. Nothing there may have a `needs`.
- C callbacks only queue. The loop in `src/app/agent.blood` owns the state.
- No polling and no network.
- One file, one job. Comments say why, not what.
- Everything configurable in `config.toml` or the settings window must also be configurable from the CLI (`src/core/options.blood`, `chouse settings`), and reflected in `skills/chouse/SKILL.md`.
- No new dependency without talking about it first.

## Pull requests

- One change per pull request. Branches, commits and titles follow
  [Conventional Commits](https://www.conventionalcommits.org): `feat/double-tap`,
  `feat: add a double tap`. We mostly use `feat`, `fix`, `docs`, `refactor`, `test`, `ci` and `chore`.
- `blood check`, `blood test` and `blood lint` pass. `blood-lint.json` turns off `unwired_export`, because
  it doesn't follow C callbacks and calls the functions behind them unused.
- CI runs on Linux and doesn't link the app. If you touch the bindings, `package.blood` or
  `scripts/bundle.sh`, run `sh scripts/bundle.sh` on your Mac too.
- Say which mouse and connection you tried it on. Tests can't press a real button.
- If users will notice, add a line under "Unreleased" in [CHANGELOG.md](CHANGELOG.md).

Contributions are released under the [MIT License](LICENSE). Please be kind: the
[code of conduct](CODE_OF_CONDUCT.md) applies everywhere in the project.
