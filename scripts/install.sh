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
label=it.creja.chouse
plist="$HOME/Library/LaunchAgents/$label.plist"
launchctl bootout "gui/$(id -u)/$label" 2>/dev/null || :
rm -rf /Applications/Chouse.app
cp -R dist/Chouse.app /Applications/
mkdir -p "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
cat > "$plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$label</string>
<key>ProgramArguments</key><array><string>/Applications/Chouse.app/Contents/MacOS/chouse</string></array>
<key>AssociatedBundleIdentifiers</key><array><string>$label</string></array>
<key>RunAtLoad</key><true/>
<key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
<key>ProcessType</key><string>Interactive</string>
<key>StandardErrorPath</key><string>$HOME/Library/Logs/chouse.log</string>
</dict></plist>
EOF
launchctl bootstrap "gui/$(id -u)" "$plist"
echo "Running. Allow Chouse in System Settings > Privacy & Security > Accessibility."
echo "Configuration: ~/.config/chouse/config.toml   Log: ~/Library/Logs/chouse.log"
