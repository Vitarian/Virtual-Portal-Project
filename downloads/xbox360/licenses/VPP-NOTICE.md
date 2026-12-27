# Xbox 360 source notices

libxsm3: https://github.com/InvoxiPlayGames/libxsm3
Revision: a085709cce5fe0da19f4a5213f7b6f325d3aff7a, LGPL-2.1-or-later.
Copyright 2022-2023 InvoxiPlayGames; usbdsec also credits 2013 oct0xor.
VPP modifications dated 2026-11-29: xsm3.c resets cached key state on USB reset
and uses the board hardware random generator instead of time-seeded rand().
excrypt_sha.c removes an unused duplicate local variable that prevented compilation.
The disabled debug macro in xsm3.c is a no-op instead of an unused expression.
VPP supplies a separate transport adapter.
Keep the legal headers and all license files in this directory.

ExCrypt: https://github.com/emoose/ExCrypt, BSD-3-Clause, copyright 2020 emoose.
DES ancestry: https://github.com/fffaraz/cppDES, MIT, copyright 2014 Faraz Fallahi.
SHA-1 ancestry: https://github.com/mohaps/TinySHA1, ISC-style grant,
copyright 2012-22 Saurav Mohapatra; based on Boost UUID SHA-1,
copyright 2007 Andy Tompkins, Boost Software License 1.0.

USB descriptor layout and authentication sequence adapted from
https://github.com/Ellerbach/LegoDimensions at
e2ad5a4b1486fa163d19e0d1c221cfffe9a9e058, MIT,
copyright Laurent Ellerbach and contributors. See LegoDimensions-MIT.txt.
Skylanders framing reference: https://github.com/sanjay900/portal_of_flipper.
Infinity device facts: https://github.com/jvprat/libdibase/wiki/Hardware.
Infinity framing reference: https://github.com/LucasLhomme/DisneyInfinityPortal.
Skylanders descriptor field values also follow the documented device layout
in portal_of_flipper. No source from these last three projects is copied into
the adapter. Endpoint addresses are remapped consistently to fit both MCUs.

The combined VPP source is distributed under GPL-3.0-or-later with the
included library retaining LGPL-2.1-or-later. Provide the exact corresponding
source, notices and build materials with binaries so recipients can rebuild
with a modified library. Build-time downloads do not remove these obligations.
The library's copyright grant does not independently clear every legal issue
concerning console authentication constants. This is experimental interoperability
software, not an assurance of legal clearance or hardware certification.

Non-legal comments were removed on 2026-11-29 to follow VPP source style;
license headers and the notices in this directory are retained.
