# VPP képek

## Mappák

- branding/ – alkalmazásikon és arculat.
- cards/ – kezdőképernyő portál- és játékkártyái, játékonként rendezve.
- backgrounds/ – a figurák mögötti hátterek.
- icons/ui/ – kezelőfelületi ikonok.
- icons/lucide/ – Lucide ikonok, az eredeti licencfájlokkal.
- icons/skylanders/ – elemek, tárgytípusok, mozgások és harci osztályok.
- icons/disney/ – Play Set jelzések, Power Disc és egyéb metaikonok.
- icons/lego/ – képességek és karakter/jármű/gadget ikonok.
- selects/ – a választók saját képei. A részletes útmutató az ottani README.md-ben van.

A karakterkatalógus képei és adatai a szomszédos library/ mappában maradtak.
A meglévő képneveket megőriztük; az új mappák kisbetűs, kötőjeles neveket kaptak.

A képeket legegyszerűbben a projekt gyökeréből indítható képkezelővel módosíthatod:
python image-manager.py

Az Android-forrás és a webexport ugyanebből a struktúrából dolgozik.
A régebbi output csomagok önálló pillanatképek; ez az átrendezés a forrást és a
VPP-Web-20261108-001743 csomagot érinti. Új feltöltéskor a teljes új assets mappát
és a frissített HTML/JS fájlokat együtt másold át.
