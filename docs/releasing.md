# Releasing

For maintainers. You need a "Developer ID Application" certificate in the keychain, and once:

```sh
xcrun notarytool store-credentials chouse    # asks for the Apple ID, team and app password
```

Then, for each version:

1. Change `VERSION` in `src/app/main.blood` and `version` in `package.blood`, and give the
   "Unreleased" notes in `CHANGELOG.md` their number and date. Merge that.
2. Build, sign and notarize:

   ```sh
   CODESIGN_IDENTITY="Developer ID Application: …" NOTARY_PROFILE=chouse sh scripts/release.sh
   ```

3. Publish `dist/Chouse-VERSION.zip` as the GitHub release `vVERSION`.
4. Copy `dist/chouse.rb` to `Casks/chouse.rb` in `creja-it/homebrew-tap`.
5. Try it: `brew install --cask creja-it/tap/chouse`.

`packaging/chouse.rb` is the cask's template. Change it here, not in the tap.
