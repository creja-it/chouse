#!/bin/sh
# Removes the app, its login agent, the command and the skill. Your configuration stays.
label=it.creja.chouse
launchctl bootout "gui/$(id -u)/$label" 2>/dev/null
rm -f "$HOME/Library/LaunchAgents/$label.plist"
binary=/Applications/Chouse.app/Contents/MacOS/chouse
[ -x "$binary" ] && "$binary" skill uninstall >/dev/null 2>&1
[ "$(readlink "$HOME/.local/bin/chouse" 2>/dev/null)" = "$binary" ] && rm -f "$HOME/.local/bin/chouse"
rm -rf /Applications/Chouse.app
echo "Removed. Configuration left in ~/.config/chouse."
