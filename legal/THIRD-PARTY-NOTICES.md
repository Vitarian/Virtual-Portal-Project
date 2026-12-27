# Third-party components

Updated 2026-11-24. Original VPP contributions are GPL-3.0-or-later.
Preserve upstream licenses and copyright notices. The table identifies the
changed dependencies; historical provenance records remain under review/.

| Component | Pinned revision / terms | Use |
| --- | --- | --- |
| CYW43 host driver | fa9627e6076c61b58632289a36fcab4811f32c3a; MIT | Pico host driver; third_party/cyw43-driver |
| Apache NimBLE | e13f4c27621a70a2dd30fe090c26cadeae947e15; Apache-2.0 plus upstream notices | Pico Bluetooth; third_party/nimble |
| Pico SDK | 2.3.1; BSD-3-Clause core, dependencies differ | Separately installed; modified polling adapter retains BSD notice |
| mbedTLS | Pico SDK 2.3.1 bundled revision; Apache-2.0 | NimBLE Secure Connections crypto |
| picoflash | 0.1.5 / 9f647ee9c46a21f4d1efc2d272f19be6cd309d1d; MIT | website/vendor/picoflash; non-legal comments removed |
| esptool-js | 0.6.1 / c2956c5aac35d7ef24d614b734590263662eb8d8; Apache-2.0 | Local browser bundle; modified to include only the supported ESP32-S3 stub |
| esptool-legacy-flasher-stub | v1.3.0; GPL-2.0-or-later | Source/build files in third_party and website/vendor/esptool-js/source.zip |
| atob-lite, pako, tslib | Exact versions and license copies in website/vendor/esptool-js | Bundled browser runtime dependencies; source under third_party/browser-dependencies |
| ESP-IDF | 5.5.6; Apache-2.0 core, individual terms differ | Separately installed ESP32-S3 SDK; includes NimBLE |
| TinyUSB | MIT | Pico SDK and vendored ESP component; preserve VPP-PATCHES.md |
| lwIP | BSD-3-Clause | Pico Wi-Fi |
| AndroidX / Android dependencies | Per-component notices in licenses/ and historical inventory | Android; binary inventory must match final build |
| Material Icons | Apache-2.0 | UI icons, bundled license |
| Lucide / Feather | ISC / MIT notices retained | UI icons |
| SkylandersPortalEmulator | GPL-3.0-or-later; Alexander Shaffer | Historical portal/USB reference; existing GPL obligations retained |
| Dolphin Infinity | GPL-2.0-or-later; Dolphin Emulator Project | Historical Infinity reference; existing obligations retained |
| Bob Jenkins smallprng | Public-domain declaration | Infinity RNG; licenses/Bob-Jenkins-smallprng-PROVENANCE.txt |
| nfc.toys algorithms | Vitorio Miliano, CC0 declarations | NFC interoperability algorithms |
| Ellerbach/LegoDimensions | MIT reference | Historical protocol reference |
| RPCS3 | Behavioral reference | Skylanders timing; no new imported code in this revision |

The checksum replacement uses format facts from Brandon L. Wilson's
"The Skylanders Portal Demystified", mirrored at
https://gist.github.com/skylandersNFC/5c9fb3debc11c1ea194ed6ddc9fb8faf .
No license is inferred for silicontrip/SkyReader from this attribution.

The CYW43 radio-chip firmware is a separate proprietary dependency supplied by
the installed SDK, not included or relicensed here. BTstack is no longer linked.
The copied Pico polling adapter is modified to omit BTstack initialization;
the copied Apache no-op log adapter explicitly discards its unused parameter.

Catalog images are being handled by the owner. Catalog compilation provenance
remains unverified. See LICENSING.md and RELEASE-STATUS.md; historical reports
do not supersede those current files.
# Xbox 360 addition (2026-11-29)

The optional Xbox 360 firmware links libxsm3 (LGPL-2.1-or-later), including
ExCrypt (BSD-3-Clause), cppDES ancestry (MIT) and TinySHA1/Boost ancestry
(ISC-style grant and Boost Software License 1.0). Exact source, legal headers,
license texts, upstream revision and modification notices are included in
`src/third_party/libxsm3/`. The USB descriptor layout/authentication sequence
uses the MIT-licensed LegoDimensions reference; its notice is included there.
VPP's adapter remains GPL-3.0-or-later. See XBOX360.md for scope and test limits.

