#!/bin/sh
# Removes the app and its login agent. Your configuration stays.
label=it.creja.chouse
launchctl bootout "gui/$(id -u)/$label" 2>/dev/null
rm -f "$HOME/Library/LaunchAgents/$label.plist"
rm -rf /Applications/Chouse.app
echo "Removed. Configuration left in ~/.config/chouse."
