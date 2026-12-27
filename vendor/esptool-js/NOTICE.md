# Browser flasher dependencies

esptool-js 0.6.1, commit c2956c5aac35d7ef24d614b734590263662eb8d8, Apache-2.0.
VPP modification: only the ESP32-S3 stub is included. Other VPP boards use picoflash.
Build: run `npm ci --ignore-scripts` and `npm run build` in third_party/esptool-js.

The S3 stub is GPL-2.0-or-later, from esptool-legacy-flasher-stub v1.3.0.
The adjacent source.zip contains its source, build scripts and license, as well as
the modified JavaScript loader and its runtime dependencies. Keep source.zip
available alongside bundle.js when hosting this flasher.

Runtime dependency versions:
- atob-lite 2.0.0
- pako 2.1.0
- tslib 2.8.1
