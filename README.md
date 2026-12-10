# DADZERO · AR

Public page for viewing the DADZERO vessel model in augmented reality, opened by QR code.

- iPhone / iPad: AR Quick Look (`.usdz`)
- Android: Google Scene Viewer (`.glb`)
- Computer: shows the QR code (`qr.svg`; `qr-print.png` for print)

Versions (pick one on the page, or open `#<name>` directly):

| Name | Content | Scale |
|---|---|---|
| `dadzero` | Whole ship floating on the water, with interior | 1:100 |
| `dadzero-decks` | Decks lifted apart | 1:100 |
| `deck-lower` | Below deck: engine room, generators, galley, stores | 1:75 |
| `deck-main` | Main deck: event hall with stage, lighting and seating | 1:75 |
| `deck-1` | Deck 1: VIP boxes, café, wheelhouse | 1:75 |
| `deck-2` | Deck 2: restaurant and VIP dining | 1:75 |
| `deck-roof` | Roof and Sun Deck | 1:75 |

The interior layout, colours and lighting are a proposal, not taken from interior drawings.
Model files and posters are generated with `tools/build-ar` in the main project (`node build-ar.mjs`, then `./make-posters.sh`).
