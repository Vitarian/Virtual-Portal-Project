# Release status

2026-11-29 addition: experimental Xbox 360 firmware is implemented and builds
for both boards and both radio editions. It is selectable in the existing
flasher. Local test binaries are staged separately under downloads/xbox360 and
remain gitignored. See XBOX360.md and VALIDATION.md. Real-console acceptance is
unverified; the publication conditions below still apply.

Updated 2026-11-24. This is a complete VPP source project with an Android app,
Pico W and ESP32-S3 builds, a web app, and a generated GitHub Pages flasher.
No remote repository was created and nothing was published.

## Completed in this revision

- Replaced Pico BTstack with Apache NimBLE and retained Bluetooth support.
- Pinned the MIT CYW43 host driver; use separately installed SDK radio firmware.
- Replaced the identified save-checksum implementation and added independent tests.
- Bundled browser flashing libraries, licenses, runtime dependency notices and
  the ESP32-S3 GPL stub's source/build material for same-site download.
- Preserved the previous package and original source backups.

## Before uploading

1. Finish the artwork replacements/rights review assigned to the owner, including
   the four trophy images identified in review/ARTWORK-SOURCES.md.
2. Establish that the catalog is independently compiled, or replace imported
   database content. The statement that no source is available is not evidence
   of either independent creation or infringement. This remains unverified.
3. Retain all supplied licenses, notices and browser vendor source downloads.
   Upload the clean project folder, not the entire development workspace.

## Before calling hardware support verified

Test Pico BLE pairing, encryption, reconnect after reboot, interrupted bond-save
recovery and Android data transfers on a physical board. Re-pair once after
upgrading from BTstack. Test real browser USB/serial flashing and console behavior.
Emulator tests and successful builds do not establish physical compatibility.

## Before distributing compiled firmware or APK releases

Complete the binary-specific source/notice and radio-firmware review described
in LICENSING.md. This source package deliberately includes no prebuilt application
firmware or APK. No blanket claim of legal immunity or binary clearance is made.
