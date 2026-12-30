---
title: Music Tiles Guide & Layout Physics
description: "Complete Petit Planet Music Tiles reference: all 8 Stone notes, exact color palette hex codes, Beat Boogie & Civilla's Magic Wheel sources, Musical Steps Vignette, walk/run speeds, half-tile spacing, seam double-notes, and beta vs launch price discrepancy."
---

:::tip[Interactive Tool]
Want to turn melodies or MIDI files into playable, color-coded tile blueprints with live audio preview? Try our [Music Tile Composer](/en/tools/music-tiles/).
:::

## I. Overview & 8-Note Color Palette

**Music Tiles** are eight interactive **Stone** floor tiles in the **Playground Decor** type (`1.0 × 1.0` footprint) spanning a full C-major octave from `Do` to `Do (High)`. Stepping onto a tile triggers its pitch, and **none of the eight tiles have a DIY crafting recipe** [^recipes-music][^meowdb-furniture].

| Solfege | Jianpu | Pitch | Official Name | DB Color Label | In-Game Swatch & Reference Hex | Buy / Sell (Launch 1.0) |
| :---: | :---: | :---: | :--- | :---: | :--- | :---: |
| **Do** | `1` | `C4` | Music Tile: Do | Pink | Sakura Pink-Purple `#D589B8` | 80 / 16 Dough |
| **Re** | `2` | `D4` | Music Tile: Re | Purple | Lavender Purple `#9586C9` | 80 / 16 Dough |
| **Mi** | `3` | `E4` | Music Tile: Mi | Blue | Sky Blue `#78B2DF` | 80 / 16 Dough |
| **Fa** | `4` | `F4` | Music Tile: Fa | Teal | Mint Green `#74B88A` | 80 / 16 Dough |
| **So** | `5` | `G4` | Music Tile: So | Green | Sprout Lime `#C7CE6B` | 80 / 16 Dough |
| **La** | `6` | `A4` | Music Tile: La | Yellow | Cream Champagne `#DFD7A6` | 80 / 16 Dough |
| **Ti** | `7` | `B4` | Music Tile: Ti | Orange | Warm Gold `#F5CE62` | 80 / 16 Dough |
| **Do'** | `1̇` | `C5` | Music Tile: Do (High) | Red | Coral Pink `#E58B8B` | 80 / 16 Dough |

Reference hex codes are sampled from in-game captures [^pp-midi]; database color labels and Launch 1.0 pricing reflect launch-build references [^recipes-music][^meowdb-furniture].

:::note[Beta vs. Launch Price & Metadata Discrepancy]
Music Tiles were reworked across test phases: released in the *Coziness Test* as Outdoor Decor inside the *Wonderland Dream* set (sell price **10 Dough**), moved to Playground Decor as set-less Uncommon items selling for **70 Dough** in the *Final Beta Test* [^wiki-tile-do][^ppgame-furniture], and listed at Launch 1.0 as Rarity **1** with an **80 Dough** buy price and **16 Dough** sell price [^recipes-music][^meowdb-furniture]. Always verify which build an external database mirrors.
:::

---

## II. How to Get Music Tiles (Galactic Bazaar)

All eight notes come exclusively from two activities at the **Galactic Bazaar** (visit via Elsasani at your pier after building the pier step of *Planet Station*) [^recipes-music].

### 1. Beat Boogie at Aleo's Stage

- **Schedule**: Reports differ slightly on the daily window—listed as **19:00–07:00** [^tooltip-boogie] or **19:00–12:00** (with *Pitch & Profit* at `12:00–19:00`) [^recipes-music]. Follow the live stage signpost in-game.
- **Reward Trigger**: Bazaar activities share a daily **80 Bazaar Jellies** cap (PC: press `F5` for the Bazaar Guide). **Once you hit the 80 Jellies cap, playing Beat Boogie awards Music Tiles instead** [^tooltip-boogie][^recipes-music].
- **Party Tip**: Team scores (up to 4 players) set rewards; *The Wanderer's Guide to the Starsea* is the shortest song (1:04) with the lowest thresholds [^tooltip-boogie].

| Song | BPM | Length | Beats (Easy / Normal / Hard) |
| :--- | :---: | :---: | :---: |
| The Wanderer's Guide to the Starsea | 110 | 1:04 | 26 / 34 / 47 |
| Homework-Free Summer | 150 | 1:28 | 32 / 47 / 64 |
| Out and About | 170 | 1:28 | 30 / 42 / 48 |
| Why Don't We Dance? | 132 | 1:18 | 36 / 48 / 61 |
| 3 PM Eureka | 118 | 1:34 | 36 / 54 / 74 |
| Wheels, Wings, and Wanderlust | 170 | 1:40 | 35 / 54 / 60 |
| Let's Go! Party Patrol! | 124 | 1:38 | 36 / 58 / 79 |
| Another Beautiful Day | 124 | 1:38 | 40 / 50 / 66 |

### 2. Civilla's Hat-Trick Magic Wheel (Prize Wheel)

Find **Civilla** to the left of the stage. Redeem **Hat-Trick Magic Tickets** at the Prize Kiosk using Bazaar Jellies: your first ticket is **0** (when holding 0), the next two cost 2 each, the next two 4 each, then 8 each (cap: 10 tickets/day) [^tooltip-wheel].

Pick a number from `1–6`, spend 1–5 tickets (1 prize bundle per ticket, 30-second draw):

- **Gold Prize** (exact match): *Bazaar Jelly Special* & *Beepo* variants (no tiles) [^tooltip-wheel].
- **Silver Prize** (exactly 2 away): Includes all 8 Music Tiles at **×3 each** [^tooltip-wheel].
- **Bronze Prize** (any other number): Includes all 8 Music Tiles at **×2 each** [^tooltip-wheel].

If anyone in the 30-second round hits Gold, all other participants receive 1 bonus free ticket (up to 3/day) [^tooltip-wheel].

---

## III. Related Vignette: Musical Steps

Owning the first three pitches unlocks the 2-star **Musical Steps** Vignette [^recipes-music][^gamenavi-vignettes]:

- **Required**: `Music Tile: Do ×1`, `Re ×1`, `Mi ×1`.
- **Rule**: All three placed adjacent to each other inside a `3 × 3` area.
- **Reward**: **300 Footprints**. See [Vignettes Encyclopedia & Decorating Skill](/en/archive/vignettes/).

---

## IV. Indoor & Outdoor Bulk Layout Controls

- **On-foot adjustment**: Unequip tools, hold Left Mouse (or touch) to lift/drag, press `Q` / `E` to rotate; hold `F` to store (a quick `F` tap only interacts) [^recipes-music].
- **Indoors (`K`)**: Open Decorating Mode with `K` on PC and toggle **Multi-Select Mode** under *More* to shift, rotate, or store entire rows [^recipes-music].
- **Outdoors (Planetmaker)**: Use overhead Item Mode and Multi-Select Mode to build long walkways quickly or save them as **Custom Blueprints**. Monitor **Area Load** when building long outdoor tracks in dense zones [^recipes-music].

---

## V. Measured Speed, Half-Tile Spacing & Seam Chords

Measured timing and placement physics for playable tracks [^pp-midi]:

| Mechanic | Measured Value / Rule | Composer Impact |
| :--- | :--- | :--- |
| **Walk Speed** | **3.85 s / 20 tiles** (~5.19 tiles/s) | Ideal for ballads and dense melodies |
| **Run Speed** | **2.70 s / 20 tiles** (~7.41 tiles/s) | Ideal for upbeat tracks and wider rests |
| **Half-Tile Spacing** | **0.5-tile** placement increment (physical width remains `1.0`) | Aligns syncopation and off-beats smoothly (`0.5 / 1.5` gaps) |
| **Seam Double-Notes** | Walk down the seam between two adjacent columns to fire both notes | Plays **2-note chords** or approximates missing sharps/flats (e.g., `#F → Fa + Sol`) |

### Starter Patterns (Community Examples)

- **Ascending Octave (8 tiles)**: `Do – Re – Mi – Fa – So – La – Ti – Do (High)` in a straight line [^recipes-music].
- **"Twinkle, Twinkle, Little Star" Opening (14 tiles)**: `Do – Do – So – So – La – La – So` then `Fa – Fa – Mi – Mi – Re – Re – Do` (`Do ×3`, `Re ×2`, `Mi ×2`, `Fa ×2`, `So ×3`, `La ×2`) [^recipes-music].

## See Also

- Interactive Tool: [Music Tile Composer](/en/tools/music-tiles/)
- [Vignettes Encyclopedia & Decorating Skill](/en/archive/vignettes/)

## Sources

[^recipes-music]: Petit Planet Recipes: *Petit Planet Music Tiles: All 8 Notes, How to Get & Layout* (Dec 12, 2026) · [Original Link](https://petitplanetrecipes.wiki/guides/music-tiles/)
[^meowdb-furniture]: NiaMeowDB: *Petit Planet Furniture List* · [Original Link](https://meowdb.com/db/petit-planet/furniture)
[^pp-midi]: GitHub · Ryuz1nc: *PetitPlanet-Midi* (measured speeds, palette hex codes & seam double-note mechanics) · [Original Link](https://github.com/Ryuz1nc/PetitPlanet-Midi)
[^tooltip-boogie]: Tooltip.GG: *Beat Boogie in Petit Planet: all 8 songs and Bazaar Jellies* (Dec 23, 2026) · [Original Link](https://tooltip.gg/petit-planet/guides/beat-boogie/)
[^tooltip-wheel]: Tooltip.GG: *Civilla in Petit Planet: Magic Wheel rules, prizes, tickets* · [Original Link](https://tooltip.gg/petit-planet/locations/civillas-prize-wheel/)
[^wiki-tile-do]: Petit Planet Wiki: *Music Tile: Do* (Final Beta Test change history) · [Original Link](https://petitplanet.wiki/Music_Tile:_Do)
[^ppgame-furniture]: Petit Planet Game Wiki: *Petit Planet Furniture: 1,075 Items* · [Original Link](https://petitplanetgame.wiki/wiki/furniture/)
[^gamenavi-vignettes]: GameNavi: *Petit Planet Vignettes List* (Dec 9, 2026) · [Original Link](https://gamenavi.net/petit-planet/guides/vignettes/)
