#!/bin/sh
# Starts Chouse now and at every login. install.sh runs it, and so does the app when opened by hand.
# $1: the app, /Applications/Chouse.app by default.
set -eu
app=$(cd "${1:-/Applications/Chouse.app}" && pwd -P)
case $app in
  # Where macOS runs a downloaded app from until it's moved: gone after it quits.
  */AppTranslocation/*) echo "Move Chouse to Applications first." >&2; exit 1 ;;
esac
label=$(/usr/libexec/PlistBuddy -c "Print CFBundleIdentifier" "$app/Contents/Info.plist")
plist="$HOME/Library/LaunchAgents/$label.plist"
launchctl bootout "gui/$(id -u)/$label" 2>/dev/null || :
mkdir -p "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
cat > "$plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$label</string>
<key>ProgramArguments</key><array><string>$app/Contents/MacOS/chouse</string></array>
<key>AssociatedBundleIdentifiers</key><array><string>$label</string></array>
<key>RunAtLoad</key><true/>
<key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
<key>ProcessType</key><string>Interactive</string>
<key>StandardErrorPath</key><string>$HOME/Library/Logs/chouse.log</string>
</dict></plist>
EOF
launchctl bootstrap "gui/$(id -u)" "$plist"
