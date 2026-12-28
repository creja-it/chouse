#!/bin/sh
# Builds dist/Chouse.app.
# CODESIGN_IDENTITY: a certificate name or hash. Without one the signature is ad hoc, and macOS
# asks for the Accessibility permission again after every rebuild.
set -eu
cd "$(dirname "$0")/.."
command -v blood >/dev/null || PATH="$HOME/.blood/bin:$PATH"
blood pkg fetch
app=dist/Chouse.app
rm -rf "$app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp assets/icon.icns scripts/login-agent.sh skills/chouse/SKILL.md THIRD_PARTY.md "$app/Contents/Resources/"
# For size: a quarter smaller, and nothing here is busy long enough to notice the difference in speed.
blood build chouse.main --opt s -o "$app/Contents/MacOS/chouse"
settings="$app/Contents/Applications/Chouse Settings.app"
mkdir -p "$settings/Contents/MacOS" "$settings/Contents/Resources"
cp assets/icon.icns "$settings/Contents/Resources/"
blood build chouse.settings.main --opt s -o "$settings/Contents/MacOS/chouse-settings"
version=$("$app/Contents/MacOS/chouse" version | cut -d' ' -f2)
cat > "$app/Contents/Info.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>it.creja.chouse</string>
<key>CFBundleName</key><string>Chouse</string>
<key>CFBundleExecutable</key><string>chouse</string>
<key>CFBundleIconFile</key><string>icon</string>
<key>NSHumanReadableCopyright</key><string>© 2026 Creja. MIT License.</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>$version</string>
<key>CFBundleVersion</key><string>$version</string>
<key>LSMinimumSystemVersion</key><string>15.0</string>
<key>LSUIElement</key><true/>
</dict></plist>
EOF
cat > "$settings/Contents/Info.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>it.creja.chouse.settings</string>
<key>CFBundleName</key><string>Chouse Settings</string>
<key>CFBundleExecutable</key><string>chouse-settings</string>
<key>CFBundleIconFile</key><string>icon</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>$version</string>
<key>CFBundleVersion</key><string>$version</string>
<key>LSMinimumSystemVersion</key><string>15.0</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
EOF
codesign --force --options runtime ${CODESIGN_IDENTITY:+--timestamp} --sign "${CODESIGN_IDENTITY:--}" "$settings"
codesign --force --options runtime ${CODESIGN_IDENTITY:+--timestamp} --sign "${CODESIGN_IDENTITY:--}" "$app"
echo "built $app"
