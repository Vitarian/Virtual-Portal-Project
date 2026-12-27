# Firmware files for the original installer

After building all four editions, run `node scripts/stage_firmware.mjs` from the
project root. It validates and copies the outputs to both website/downloads and
docs/downloads for local testing. These binary files are ignored by Git.
Optional arguments select the Pico and ESP artifact directories, respectively.

Place matching, locally built files at these paths, then run `python scripts/build_site.py`:

- `downloads/vpp_picow_wifi_only.uf2`
- `downloads/vpp_picow_bluetooth_only.uf2`
- `downloads/esp32s3-wifi/bootloader.bin`
- `downloads/esp32s3-wifi/partition-table.bin`
- `downloads/esp32s3-wifi/vpp_s3_wifi.bin`
- `downloads/esp32s3-bluetooth/bootloader.bin`
- `downloads/esp32s3-bluetooth/partition-table.bin`
- `downloads/esp32s3-bluetooth/vpp_s3_bluetooth.bin`

For ESP32-S3, rename each build's application `vpp_s3_firmware.bin` to the listed
edition-specific name. Keep all three files from the same build together.
The source package does not supply these binaries. Review LICENSING.md before
publishing compiled releases. Local testing does not require uploading anything.

## Xbox 360 (experimental)

Build all four editions with `--console xbox360`, then run
`node scripts/stage_firmware.mjs --xbox360`. The same filenames are placed
under `downloads/xbox360/`. Choose Xbox 360 in the existing installer.
See the project XBOX360.md for test limits and source-license requirements.
