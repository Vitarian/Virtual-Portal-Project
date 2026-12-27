# Választóképek

## Saját képek helye

- themes/ – témák
- button-sizes/ – gombméretek
- connections/ – Bluetooth / Wi-Fi
- image-targets/ – képszerkesztő célpontjai
- games/ – játékok
- filters/ – játék-, kategória- és Toy Set szűrők
- lego-abilities/ – LEGO képességek
- lego-builds/ – LEGO jármű- és gadgetváltozatok
- skylanders-paths/ – fejlesztési utak
- skylanders-villains/ – villain-választó
- skylanders-evolved/ – korábbi Evolved-választó képei, megőrizve
- shared/ – több választó által használt közös képek

Az index.json köti a képhelyeket a fájlokhoz, a labels.json tartalmazza az átírt
neveket. Az app belső azonosítói változatlanok; csak a képek mappái lettek rendezve.

## Sablonok

A .placeholder.svg sablonok külön az _templates/ mappában vannak, ugyanezzel a
mappaszerkezettel. Nem az éles képek között, és nem jelennek meg az appban.
Például _templates/filters/trapteam-trap.placeholder.svg alapján a saját kép:
filters/trapteam-trap.png vagy filters/trapteam-trap.svg.

A normál választóképek 256 × 156 pixelesek. A meglévő karakterképeket használó
villain-választó négyzetes képhelyet használ. PNG és SVG közül a PNG elsődleges.

A képkezelő automatikusan az új helyekre ment és kezeli a közös hivatkozásokat.
A megjelenített név független a fájlnévtől. Mentés után új APK vagy webexport kell.
