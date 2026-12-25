# Contributing

Bug reports from other mice and connections help most: Chouse is developed on one MX Master 3S.
Include your mouse, how it connects (Bolt, Unifying or Bluetooth), your macOS version, the output of
`chouse doctor` and the end of `~/Library/Logs/chouse.log`.

To work on the code:

```sh
blood pkg fetch    # once
blood check
blood test
blood build chouse.main -o chouse
./chouse ring      # preview the ring
blood build chouse.settings.main -o chouse-settings
```

- Quit the installed Chouse before running your build, or it exits with "already running":
  `launchctl bootout gui/$(id -u)/it.creja.chouse`. `sh scripts/install.sh` starts it again.
- Keep logic that doesn't need macOS in the pure files, with a test.
- C callbacks only queue. The loop in `main.blood` owns the state.
- No polling, and no network capability in `package.blood`.
- A new configuration key goes in `config.blood`, `default_config.blood`, the settings window
  and the README.
