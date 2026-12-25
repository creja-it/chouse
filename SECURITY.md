# Security

Chouse has the Accessibility permission and can run the commands in its configuration, so we take
reports seriously.

**Please don't open a public issue.** Use
[Report a vulnerability](https://github.com/creja-it/chouse/security/advisories/new), or contact us
through [creja.it](https://creja.it). Say what an attacker could do and how to reproduce it.

Only the latest version gets fixes.

## What to expect from Chouse

- It has no network access: `package.blood` doesn't declare it, so the compiler refuses it.
- It sees the mouse's own reports and scroll events. It never reads the keyboard.
- `shell:` actions run with your user's rights. Treat `~/.config/chouse/config.toml` like a script,
  and read one before copying it from someone else.
