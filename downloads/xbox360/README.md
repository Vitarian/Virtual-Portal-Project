# Xbox 360 firmware (experimental)

2026-12-01 `sky-gap1`: after successfully submitting a Skylanders command
reply over Xbox USB, discard older queued status packets and suppress periodic
status for 100 ms. Later replies restart this interval; slot changes cannot
bypass it. This addresses a timing difference seen against the USB reference:
https://github.com/sanjay900/portal_of_flipper/blob/master/helpers/pof_usb.h
The user still observed retries with `sky-active1`; console confirmation of
this timing change is pending. No third-party implementation was copied.
The captured Camo dump has valid header and newer primary save checksums;
the older primary area fails checksums. The figure data was not modified.
Run Build-Xbox360.bat and reflash. Disney and standard USB are unchanged.

2026-11-30 `sky-active1`: Xbox Skylanders now obeys A activation/deactivation
and R reset, suppresses status/read/write replies while inactive, discards
queued stale replies on state transitions, and announces loaded figures on
reactivation without changing their data. Repeated activation is idempotent.
The console trace showed 15 resets in 29 seconds; this fixes a protocol
omission, but console confirmation is still required. Standard USB and Disney
behavior are unchanged. Run Build-Xbox360.bat and reflash.

2026-11-30: The user reports that `sky-presence1` still cycles figure detection.
`sky-trace1` adds ESP Wi-Fi `skyDebug` command counters and `skyTrace`
to `/api/status`, without changing game protocol behavior. Trace entries are
[direction (0 receive, 1 send), payload length, first seven payload bytes],
oldest first, limited to 16 entries. Repeated identical outgoing status states
are omitted (the rolling status counter is ignored). These are diagnostic
snapshots; no authentication material or full figure blocks are included.
Run Build-Xbox360.bat and reflash before collecting status during the fault.

2026-11-30 Skylanders presence fix: Xbox read/write replies now derive the
figure-present bit from the loaded slot, instead of echoing request flags.
Absent slots return no figure data and reject writes without changing storage.
Standard USB behavior is unchanged. Tests cover every slot and block, input
flag variations, and stable status after insertion/removal: 21,426 Xbox and
20,930 standard checks pass. Run Build-Xbox360.bat, then reflash; ESP Wi-Fi
reports `20261130-sky-presence1`. Console confirmation of this fix is pending.

2026-11-30 Skylanders fix: accept short Xbox packets (including the observed
4-byte `0B 14` packet) and pass only the received payload length to the command
handler. Disney framing is unchanged. Run Build-Xbox360.bat and reflash.
The ESP Wi-Fi status build marker becomes `20261130-sky-short1`.
The new transport tests pass 2,966 checks at O3 and Os; console confirmation
of this Skylanders fix is pending. The user confirmed the previous Disney
activation-sequence fix works on their console.

## One-click Windows build

Double-click `Build-Xbox360.bat` in the project root. It builds Pico W and
ESP32-S3, both Wi-Fi and Bluetooth, then validates and copies all four editions
into `website/downloads/xbox360/` and `docs/downloads/xbox360/`.
It stops on a failed build before staging. Tool paths match the development PC
and can be edited in the batch file. Python, Node.js and the SDKs must be installed.

2026-11-30 source fix: the Xbox Disney activation reply now echoes the request
sequence and recalculates its checksum. A 256-sequence regression test failed
255 cases before the fix and passes afterwards. Standard USB behavior is preserved.
The fix must be built and staged with the batch file before testing on the console.

Diagnostic build `20261129-diag1` is currently provided for **ESP32-S3 Wi-Fi only**.
Its `/api/status` includes `usbProfile`, `xboxBuild`, `usbDiag` and `xboxDiag`.
The counters distinguish USB enumeration, XSM3 requests/rejections, generated
challenge responses and game packets. Generated responses do not prove that
the console accepted authentication. Other staged builds remain at the prior revision.

2026-11-29 authentication fix: accept XSM3 requests addressed with `wIndex=0x0103`
as well as `0x0003`. The previous build incorrectly rejected the former and
could therefore fail to appear as a usable portal. Reflash the updated Xbox
build; this fix still requires confirmation on the reported Infinity 1.0 console.

Separate firmware builds add an Xbox 360 USB transport for Skylanders,
LEGO Dimensions and Disney Infinity. The existing webapp still selects the
game and loads figures. Standard USB remains the default build.

## Try it

1. Open the existing installer and choose **Flash device**.
2. Select your board, **Xbox 360 (experimental)** and Wi-Fi or Bluetooth.
3. Flash the device. For Pico W, hold BOOTSEL while connecting USB to the PC.
   The direct UF2 download in the dialog can also be copied to RPI-RP2.
4. Connect the board to the Xbox 360 with a USB data cable. Use the ESP32-S3's
   native USB port, not a USB-to-serial-only connector.
5. Connect the webapp or Android app over the selected radio transport.
   Select the game family, allow the board to restart, then load a figure.
   If the console retains the old portal identity, reconnect USB and restart
   the game after selecting its family.

To return to the previous USB behavior, flash **Standard USB**.
The Xbox build includes XSM3 authentication and does not assume that RGH/JTAG
disables accessory authentication. No donor controller is used by this implementation.

## Build

Use the same Pico SDK 2.3.1 or ESP-IDF 5.5.6 environment as the standard build:

```sh
python scripts/build_firmware.py pico wifi --console xbox360
python scripts/build_firmware.py pico bluetooth --console xbox360
python scripts/build_firmware.py esp wifi --console xbox360
python scripts/build_firmware.py esp bluetooth --console xbox360
node scripts/stage_firmware.mjs --xbox360
```

Artifacts are in `.artifacts/<board>/<transport>/xbox360/`. Staging validates
all four builds before copying them into `website/downloads/xbox360/` and
`docs/downloads/xbox360/`. Standard firmware files are not overwritten.
Those binary downloads remain gitignored, as with the existing local builds.
Review binary redistribution requirements in LICENSING.md before publishing them.

### Windows PowerShell with the existing tool installation

From the project root, prepare a Pico build shell:

```powershell
$env:PICO_SDK_PATH="$env:USERPROFILE/.pico-sdk/sdk/2.3.1"
$env:Path="$env:USERPROFILE/.pico-sdk/cmake/v4.3.4/bin;$env:USERPROFILE/.pico-sdk/ninja/v1.13.2;$env:USERPROFILE/.pico-sdk/toolchain/15_2_Rel1/bin;"+$env:Path
python scripts/build_firmware.py pico wifi --console xbox360
python scripts/build_firmware.py pico bluetooth --console xbox360
```

For ESP32-S3, open a separate PowerShell in the project root:

```powershell
$env:IDF_PATH='C:/Espressif/frameworks/esp-idf-v5.5.6'
$env:IDF_TOOLS_PATH='C:/Espressif'
$env:IDF_PYTHON_ENV_PATH='C:/Espressif/python_env/idf5.5_py3.11_env'
. "$env:IDF_PATH/export.ps1"
& "$env:IDF_PYTHON_ENV_PATH/Scripts/python.exe" scripts/build_firmware.py esp wifi --console xbox360
& "$env:IDF_PYTHON_ENV_PATH/Scripts/python.exe" scripts/build_firmware.py esp bluetooth --console xbox360
```

These paths match the development machine. On another machine, install the SDKs
with their dependencies and adjust the tool paths. No Arduino IDE is involved.
Use a complete Pico SDK checkout including its submodules. Omit `--console xbox360`
to build the standard USB edition. Build directories and output folders are separate.

## Validation and limits

`python scripts/test_xbox360.py` compiles and executes the real adapter and
crypto code as ARM code with mocked USB. It checks three device identities,
framing, malformed request lengths/checksums, endpoint handling, authentication
init/verify and reset between different console challenges, plus SHA-1 and DES
known-answer vectors. It requires ARM GCC, Unicorn and pyelftools.

This does **not** establish that a real Xbox 360 or any game accepts this build.
No Xbox console was available for testing. Test each game family on hardware
before treating this as a supported release. Existing game emulation limitations
still apply; Skylanders speaker/audio streaming is not implemented.
Endpoint addresses are consistently remapped to fit the two MCU USB controllers;
the Xbox profiles use the existing game command implementations.

## Licenses

VPP remains GPL-3.0-or-later. The XSM3 library is LGPL-2.1-or-later;
its crypto dependencies carry BSD, MIT, ISC-style and Boost notices.
Source and required notices are included in `src/third_party/libxsm3/`.
Separate author permission is not required when these license terms are met.
Attribution alone is insufficient: publish corresponding source and build
materials alongside distributed binaries so the library can be modified and rebuilt.
This source-license compliance does not independently settle legal questions
about console authentication constants or change existing radio-firmware terms.
