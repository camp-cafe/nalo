---
title: Omnidex Creatures & Spawn Mechanics
description: "Complete Petit Planet Omnidex overview: Aquatic Fish (139–140), Land Bugs (96–98), Shore-Dwellers (82–87) count variance, 5-factor spawn rules, Rain/Snow-only tables, Weather Clock warning, and all 48 Season of Snowfall (Hexia H84) creatures."
---

## I. Omnidex Categories & Database Count Variance

Version 1.0 of *Petit Planet* features roughly **317 catchable creatures**: **269** in the launch Omnidex plus **48** in the separate **Season of Snowfall (Hexia Zone H84)** seasonal Omnidex [^gamenavi-critters]. Minor differences exist across community databases depending on beta leftovers, datamines, and build snapshots:

| Category | Omnidex Name | Tool | Baseline | Reported Range | Starsea Islet Only | Rain / Snow Only |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Fish** | Aquatic Creatures | Fishing Rod | **139** (72 freshwater / 67 sea) | **139 – 140** | 56 | 3 / 4 |
| **Bugs** | Land Creatures | Insect Net | **96** | **96 – 98** | 28 | 6 / 4 |
| **Shore-Dwellers** | Shore-Dwellers | Shellfish Tongs | **82** | **82 – 87** | 28 | 3 / 2 |
| **Total** | — | — | **317** (incl. 48 Snowfall) | 317 – 325 | 112 | 12 / 10 |

Note: The 67 sea fish consist of 66 saltwater fish plus 1 "Coral Fish" (*Rainbow Parrotfish*); fish habitats span Coastal Waters (67), River (44), Lowland Lake (12), Mountain Lake (12), and Waterfall Downstream (4) [^gamenavi-critters][^meowdb-weather].

---

## II. The 5-Factor Spawn System

Every creature checks **five simultaneous conditions** [^gamenavi-critters][^wiki-spawn]:

| Factor | Allowed Values & Rules |
| :--- | :--- |
| **1. Region** | All regions, **Hexia only**, **Taffeh only** (visit a friend's planet in that galaxy), or a specific Starsea Islet zone (e.g., H84) [^gamenavi-critters] |
| **2. Habitat** | Water: River, Lowland Lake (uninterrupted **6 × 6** water square at height 0–1), Mountain Lake (same at height ≥2, Luca Arbor Lv. 13), Waterfall Downstream, Coastal Waters; Land: Lowlands/Mountains across Tree Trunks, Flowers, Shrubs, Crops, River, Ore, Cliffs, Aerial; Shore: Beach Intertidal Zone only [^wiki-spawn] |
| **3. Season** | Year-round or combinations of Winter, Spring, and Summer. **No creature has an Autumn tag** [^gamenavi-critters] |
| **4. Time of Day** | All Day, Daytime, or Nighttime. Lists switch on the server clock at **06:00** (Day) and **18:00** (Night) [^wiki-spawn][^pptools-fish] |
| **5. Weather** | Any, **Rainy**, or **Snowy**. Weather unlocks at **Luca Arbor Lv. 5** (down from Lv. 9 in beta), allowing Day 1 unlock and snowfall as early as Day 2 [^gamenavi-critters][^meowdb-weather] |

:::caution[Critical Tip: Weather Clock Does NOT Change Spawns!]
The **Weather Clock** moves visual sunrise and sunset between `05:00` and `23:00` (taking effect at `06:00` the next day), but HoYoverse explicitly confirms it **changes lighting only and does not affect animal or plant spawn patterns** [^gamenavi-critters][^meowdb-weather][^pptools-fish]. Night-only species still require real server nighttime (`18:00–06:00`).
:::

### Catching Attempt Milestones

Client `Ecology` table analysis shows some home-planet species unlock after cumulative attempts (failed attempts count; counters **do not reset daily**) [^wiki-spawn]:

| Activity | Attempts | Example Unlock |
| :---: | :---: | :--- |
| **Fishing** | 20 / 45 / 65 | *Sockeye Salmon* / *Golden Rainbow Trout* / *Redmoon Snakehead* |
| **Netting** | 5 / 45 / 65 | *Orchid Mantis* / *Leopard Gecko* / *Aurora Swallowtail* |
| **Beachcombing** | 5 / 25 / 45 | *Spiny Blind Lobster* / *Thorny Oyster* / *Neptune Lobster* |

Certain hidden creatures also require building their matching **Vignettes**—see [Vignettes Encyclopedia & Decorating Skill](/en/archive/vignettes/).

---

## III. Rain-Only (12) & Snow-Only (10) Creatures

All **295** "Any Weather" species stay active regardless of rain or snow; weather-locked species are additive [^meowdb-weather][^gamenavi-critters][^wiki-spawn].

### 1. Rain-Only Creatures (12)

| Name | Type | Habitat | Time | Season | Base Sell |
| :--- | :---: | :--- | :---: | :---: | :---: |
| **Red-Spotted Loach** | Fish | Mountain Lake | Nighttime | — | 36 Dough |
| **Yellow Dappled Koi** | Fish | Mountain Lake | All Day | — | 34 Dough |
| **Yellow Boxfish** | Fish | Coastal Waters | Daytime | — | 38 Dough |
| **Banded Skimmer** | Bug | River | Daytime | Spring, Summer | 39 Dough |
| **Blue Riverdamselfly** | Bug | Aerial | Nighttime | — | 37 Dough |
| **Common Flangetail** | Bug | Aerial | All Day | — | 41 Dough |
| **Giant Helicopter Damselfly** | Bug | Aerial | All Day | — | 16 Dough |
| **Red-Necked Longhorn Beetle** | Bug | Aerial | All Day | — | 16 Dough |
| **White-Lipped Snail** | Bug | Grassland | All Day | — | 12 Dough |
| **Fiddler Crab** | Shore | Intertidal Zone | Daytime | — | 224 Dough |
| **Sea Cactus** | Shore | Intertidal Zone | All Day | — | 52 Dough |
| **Tuberculate Pebble Crab** | Shore | Intertidal Zone | All Day | — | 25 Dough |

### 2. Snow-Only Creatures (10 — All Winter)

| Name | Type | Habitat | Time | Base Sell |
| :--- | :---: | :--- | :---: | :---: |
| **Chum Salmon** | Fish | River | All Day | 33 Dough |
| **Pond Smelt** | Fish | River | All Day | 38 Dough |
| **Cod** | Fish | Coastal Waters | All Day | 43 Dough |
| **Ocean Sunfish** | Fish | Coastal Waters | All Day | 182 Dough |
| **Rosalia Longhorn Beetle** | Bug | Tree Trunk | All Day | 194 Dough |
| **Snowy Window Firefly** | Bug | Aerial | All Day | 42 Dough |
| **Woolly Aphid** | Bug | Aerial | All Day | 12 Dough |
| **Yeti Isopod** | Bug | Ore | All Day | 41 Dough |
| **Bubble-Tip Anemone** | Shore | Intertidal Zone | Daytime | 25 Dough |
| **Keeltail Mantis Shrimp** | Shore | Intertidal Zone | Nighttime | 65 Dough |

---

## IV. Season of Snowfall (Hexia H84) — All 48 Limited Creatures

Discovering all 48 creatures in **Hexia Zone H84** during [Season of Snowfall](/en/chronicle/festivals-snowfall/) (Dec 11, 2026 – Feb 22, 2027) awards exclusive furniture, an **Omni-Tome**, and the limited **Snow-Defying Explorer** title [^hoyolab-snowfall][^critpick-h84]. All 48 appear **All Day, Any Weather** (47 year-round; *White Scarab Beetle* carries a Summer tag in game data) [^starsealog-h84].

**Top 5 Base Sell Prices**: *Giant Isopod* (222) > *Bluefin Tuna* (220) > *Round Bald Crab* (198) > *Sheepshead Wrasse* (192) > *Blackspotted Pike* (191) [^starsealog-h84][^askpetit-h84].

### 1. River Fish (12 · *Over the Flowing Streams: Snowfall*)

| Creature | Habitat | Rarity | Base Sell |
| :--- | :---: | :---: | :---: |
| **Blackspotted Pike** | River | Stellar | 191 Dough |
| **Whitespotted Pike** | River | Stellar | 174 Dough |
| **Giant Freshwater Stingray** | River | Stellar | 173 Dough |
| **Silver Arowana** | River | Stellar | 152 Dough |
| **Mint Tetra** | River | Rare | 45 Dough |
| **Redfin Pickerel** | River | Rare | 42 Dough |
| **Argus Snakehead** | River | Rare | 40 Dough |
| **Burton's Mouthbrooder** | River | Rare | 37 Dough |
| **Shiro Utsuri Koi** | River | Rare | 37 Dough |
| **Lyretail Killifish** | River | Rare | 35 Dough |
| **Red Garra** | River | Common | 20 Dough |
| **Noodlefish** | River | Common | 16 Dough |

### 2. Sea Fish (12 · *Over the Abyssal Deeps: Snowfall*)

| Creature | Habitat | Rarity | Base Sell |
| :--- | :---: | :---: | :---: |
| **Bluefin Tuna** | Coastal Waters | Stellar | 220 Dough |
| **Sheepshead Wrasse** | Coastal Waters | Stellar | 192 Dough |
| **Round Ribbontail Ray** | Coastal Waters | Stellar | 190 Dough |
| **Peacock Flounder** | Coastal Waters | Stellar | 166 Dough |
| **Peacock Sole** | Coastal Waters | Rare | 41 Dough |
| **Orangeside Triggerfish** | Coastal Waters | Rare | 39 Dough |
| **Bluespotted Ribbontail Ray** | Coastal Waters | Rare | 38 Dough |
| **King Salmon** | Coastal Waters | Rare | 38 Dough |
| **Half-And-Half Chromis** | Coastal Waters | Rare | 37 Dough |
| **Leopard Flounder** | Coastal Waters | Rare | 36 Dough |
| **Brown-Marbled Grouper** | Coastal Waters | Common | 20 Dough |
| **Pinktail Triggerfish** | Coastal Waters | Common | 16 Dough |

### 3. Land Creatures (12 · *Entomic Chorus of the Forest: Snowfall*)

| Creature | Habitat | Rarity | Base Sell | Note |
| :--- | :---: | :---: | :---: | :--- |
| **Blizzard Leopard Gecko** | Near Cliffs | Stellar | 180 Dough | — |
| **Great Purple Hairstreak** | Aerial | Stellar | 180 Dough | — |
| **Spotless Ladybug** | Near Shrubs | Rare | 38 Dough | — |
| **Blushing Snail** | Near Flowers | Rare | 37 Dough | — |
| **Gold-Spotted Flower Chafer** | Tree Trunk | Rare | 37 Dough | — |
| **Blue Dasher** | River | Rare | 36 Dough | — |
| **Golden Emperor Moth** | Aerial | Rare | 35 Dough | — |
| **Army Ant** | Grassland | Rare | 32 Dough | — |
| **White Scarab Beetle** | Near Shrubs | Common | 20 Dough | Tagged **Summer** in data |
| **Giant Hornet** | Tree Trunk | Common | 13 Dough | — |
| **Giant Land Snail** | Ore | Common | 13 Dough | — |
| **Pale Grass Blue** | Aerial | Common | 12 Dough | — |

### 4. Shore-Dwellers (12 · *Where the Tides Break: Snowfall*)

| Creature | Habitat | Rarity | Base Sell |
| :--- | :---: | :---: | :---: |
| **Giant Isopod** | Intertidal Zone | Stellar | 222 Dough |
| **Round Bald Crab** | Intertidal Zone | Stellar | 198 Dough |
| **Crystal Crab** | Intertidal Zone | Rare | 68 Dough |
| **Green Abalone** | Intertidal Zone | Rare | 68 Dough |
| **Calico Box Crab** | Intertidal Zone | Rare | 60 Dough |
| **Electric Blue Hermit Crab** | Intertidal Zone | Rare | 60 Dough |
| **Red Swimming Crab** | Intertidal Zone | Rare | 60 Dough |
| **Regal Thorny Oyster** | Intertidal Zone | Rare | 60 Dough |
| **Deep-Sea Clawed Lobster** | Intertidal Zone | Rare | 59 Dough |
| **Calling Fiddler Crab** | Intertidal Zone | Common | 25 Dough |
| **Whiteleg Shrimp** | Intertidal Zone | Common | 25 Dough |
| **Stained Collector Urchin** | Intertidal Zone | Common | 21 Dough |

## See Also

- [Season of Snowfall & Winter Festivals](/en/chronicle/festivals-snowfall/)
- [Vignettes Encyclopedia & Decorating Skill](/en/archive/vignettes/)
- [Mors](/en/neighbors/mors/)

## Sources

[^gamenavi-critters]: GameNavi: *Petit Planet Fishing and Bug Catching* (Dec 10, 2026) · [Original Link](https://gamenavi.net/petit-planet/guides/fishing-and-bug-catching/)
[^meowdb-weather]: NiaMeowDB: *Petit Planet Weather and Seasons: Rain and Snow* · [Original Link](https://meowdb.com/db/petit-planet/weather)
[^wiki-spawn]: Petit Planet Wiki: *Spawn Mechanics* (Dec 28, 2026) · [Original Link](https://petitplanet.wiki/Spawn_Mechanics)
[^pptools-fish]: Petit Planet Tools: *Petit Planet Fishing Guide* · [Original Link](https://petitplanet.tools/fish)
[^hoyolab-snowfall]: HoYoLAB: *The Season of Snowfall is almost here. Are you ready?* (Dec 9, 2026) · [Original Link](https://www.hoyolab.com/article/47743405)
[^starsealog-h84]: Starsea Log: *Petit Planet Season of Snowfall: 48 Creatures* · [Original Link](https://starsealog.com/season-of-snowfall)
[^critpick-h84]: Crit Pick: *Petit Planet Season of Snowfall Creatures: All 48 Listed* · [Original Link](https://critpick.me/petit-planet-season-of-snowfall-creatures/)
[^askpetit-h84]: AskPetitPlanet: *Season of Snowfall 48 Creatures Database & Checklist* (Dec 11, 2026) · [Original Link](https://askpetitplanet.com/wiki/season-of-snowfall/creatures)
