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
echo "Running. Allow Chouse in System Settings > Privacy & Security > Accessibility."
echo "Configuration: ~/.config/chouse/config.toml   Log: ~/Library/Logs/chouse.log"
