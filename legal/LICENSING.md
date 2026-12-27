# Licensing

Xbox 360 addition, 2026-11-29: the optional firmware includes LGPL-2.1-or-later
libxsm3 and permissively licensed crypto dependencies. Corresponding source and
required notices are supplied in `src/third_party/libxsm3/`; modifications are
documented there. See XBOX360.md. Their source licenses permit use without
separate author permission when the terms are met. This does not independently
clear all legal questions about console authentication constants. Existing
radio-firmware and binary redistribution limitations below still apply.

Updated 2026-11-24. Original VPP contributions are GPL-3.0-or-later;
see LICENSE. Third-party code keeps its own license. This repository is a
source distribution, not a license grant for artwork, brands or proprietary SDK firmware.

## What changed

- Pico Bluetooth now uses Apache NimBLE (Apache-2.0), with a VPP Pico port.
  BTstack is not linked by this build.
- The CYW43 host driver is pinned to its MIT-licensed revision. The proprietary
  radio firmware is NOT included in this repository. Builds obtain it from the
  separately installed Pico SDK 2.3.1. Its rights are not changed by the host
  driver's MIT license or VPP's GPL license.
- The previously flagged save-checksum routines were replaced using published
  format facts and independently checked against a bit-serial CRC oracle.
  This was not a clean-room process: the earlier implementation had been seen.
  The change addresses the identified routines, not a guarantee about every file's history.
- Browser flashers are local, pinned copies. Their notices and the corresponding
  ESP32-S3 stub source are supplied alongside the browser bundle.

## Publishing this source project

Keep LICENSE, THIRD-PARTY-NOTICES.md, third_party license/NOTICE files and the
browser vendor source.zip available. GPL attribution alone is insufficient;
recipients must receive the applicable rights and corresponding source.
Upstream legal headers are retained even where VPP explanatory comments were removed.
The GPL-2.0-or-later and GPL-3.0-or-later firmware references are recorded in the
notices; publishing VPP source under GPL-3.0-or-later preserves that licensing route.

The owner is handling catalog artwork. Catalog data provenance is a separate
unresolved item: no source was supplied. Names and numeric identifiers are factual
data, but that alone does not establish rights to a copied database or its selection.
Confirm an independent compilation or replace any imported database before publishing it.

## Publishing compiled releases later

This package does not distribute APK/UF2/BIN firmware releases. A local successful
build is not binary redistribution clearance. For each binary release, identify
its actual SDK components, carry required notices and make complete corresponding
source and build materials available. In particular, review the radio firmware's
separate terms and its relationship to the distributed image. Merely excluding
the radio blobs from this source repository does not resolve a future combined
binary's obligations. No special permission from upstream authors has been requested.

See RELEASE-STATUS.md for the remaining work and VALIDATION.md for test limits.
Historical reviews under review/ describe earlier versions and are not current instructions.
