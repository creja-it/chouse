#!/bin/sh
# Installs Chouse in /Applications and starts it now and at every login.
set -eu
cd "$(dirname "$0")/.."
for name in Mouser LinearMouse logioptionsplus_agent; do
  if pgrep -xq "$name"; then
    echo "$name is running and would act on the same mouse: quit it (and turn off its login item) first." >&2
    exit 1
  fi
done
sh scripts/bundle.sh
launchctl bootout "gui/$(id -u)/it.creja.chouse" 2>/dev/null || :
rm -rf /Applications/Chouse.app
cp -R dist/Chouse.app /Applications/
sh scripts/login-agent.sh
# The `chouse` command. Never over something that isn't ours.
bin="$HOME/.local/bin"
binary=/Applications/Chouse.app/Contents/MacOS/chouse
mkdir -p "$bin"
if [ "$(readlink "$bin/chouse" || :)" = "$binary" ] || { [ ! -e "$bin/chouse" ] && [ ! -L "$bin/chouse" ]; }; then
  ln -sfn "$binary" "$bin/chouse"
  case ":$PATH:" in
    *":$bin:"*) ;;
    *) echo "Add $bin to your PATH to use the chouse command." ;;
  esac
else
  echo "$bin/chouse is something else: left alone. The command is $binary"
fi
# Agents that already have the skill get this version's.
if [ -e "$HOME/.agents/skills/chouse/SKILL.md" ] || [ -e "$HOME/.claude/skills/chouse/SKILL.md" ]; then
  "$binary" skill install >/dev/null
fi
echo "Running. Allow Chouse in System Settings > Privacy & Security > Accessibility."
echo "To let an AI agent configure your mouse: chouse skill install"
echo "Configuration: ~/.config/chouse/config.toml   Log: ~/Library/Logs/chouse.log"
