# The Lantern Keeper's Twin Atlas — Spot the Seven Lies in Every Painted Realm

A spot-the-difference game in plain static files. Open `game/index.html` in a desktop
browser (or `node serve.ts`, then http://localhost:8080). No network, no build step.

Four painted realms — Dawn Market of Bells, Port of Paper Sails, the Clockwork Garden,
and the boss Observatory of the Ninth Bell. Each realm's right-hand twin hides lies:
recoloured, vanished, mirrored, stretched, shifted or retuned props, and impostors.
Click a difference in either picture to stamp it with a marker ring; the big counter
tracks how many remain. Chain finds for combo score, spend hints (H) to circle a hiding
lie, hold the Echo Lens (L or right mouse) to ghost one twin over the other, and beat
the clock — wrong clicks burn 5 seconds.

Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
