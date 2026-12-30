---
title: 06 · Launch Month & Snowfall Memories
description: Authentic community moments from December 2026's launch month and Season of Snowfall — Music Tile MIDI blueprints, collaborative flower-breeding math, snowman photography, hot spring pauses, Starry Surprise Day, and New Year Fireworks anticipation.
---

> "When the December breeze brushed past the cafe doorway, dozens of new handwritings suddenly filled our notebook—some sketching sheet music onto stone tiles, some mapping flower mutations on graph paper, and others simply rolling two snowballs into a snowman or snapping a steamy photo by the hot spring."

*Petit Planet* launched globally on December 4, 2026, followed just one week later by its first real-time seasonal chapter, *Season of Snowfall: A Leisurely Winter Day*. In less than a month, travelers across the starsea moved well beyond daily checklists, building open-source tools, running patient math experiments, and turning their wintry planets into cozy gathering spots. This volume preserves those real December moments.

---

### I. From "One Tile, One Note" to Open-Source Converters: The Bazaar Bards

`2026.12.06–20` · `Launch Month` · `GitHub / HoYoLAB / Community Tools`

Two days after launch, the starsea's first bards were already transcribing tunes. On December 7, HoYoLAB creator `Lunokai` shared three keyboard key sheets for the Melody Recorder, cheerfully noting that because in-game instruments couldn't switch octaves yet, most feasible arrangements began as nursery songs—while promising to expand the catalog as more one-octave melodies turned up [^hoyolab-bard].

Around the same time, open-source builders turned toward the 8-note stone Music Tiles earned from Aleo's **Beat Boogie** rhythm challenge and Civilla's prize wheel [^archive-tiles]. On December 6, `yixiaojiu` launched `bugu-tunes`, a multilingual (English, Simplified Chinese, Japanese) score library supporting recorder and guitar practice, duets, and interactive Music Tile path previews with shareable `blueprint_codes` [^gh-bugu]. Three days later on December 9, `Ryuz1nc` released `PetitPlanet-Midi` (Rust + Tauri 2 + ONNX), encoding measured movement speeds (`3.85 s / 20 tiles` walking, `2.70 s / 20 tiles` running), `0.5`-tile half-step precision, and **dual-row seam double-notes** (stepping down the seam between two adjacent tiles to sound chords or approximate missing sharps), matched to exact in-game hex colors for all eight tiles alongside offline AI vocal separation and note transcription [^gh-ppmidi][^gh-ppmidi-rel].

The creative relay kept growing: on December 18, `xShadowMoon` published `PetitPlanet-TileArt`, turning uploaded pictures into row-by-row construction charts across 29 path tiles and 27 stamps using `CIEDE2000` color matching [^gh-tileart]. On December 20, `yiboTvT`'s `StarKeys` fork added a dedicated Music Tile blueprint mode, explicitly crediting `PetitPlanet-Midi` for its palette, step speeds, and grid logic [^gh-starkeys].

Alongside the enthusiasm came sober boundary-setting. `bugu-tunes` warned plainly that auto-play features may violate game rules and risk account penalties, keeping its core experience focused on listening, practice, and layout planning [^gh-bugu]. Meanwhile, the desktop toolbox `better-petit-planet` posted an urgent caution on December 23 noting that around 20:00 that evening, large numbers of players received official in-game safety warning mails over third-party automation tools; the following day (December 24), its maintainer paused development to focus on graduation coursework, leaving a candid marker of where the community drew its line [^gh-bpp].

---

### II. Retiring the "7+1" Layout: An Honest Data Experiment

`2026.12.14–28` · `Season of Snowfall` · `GitHub / Community Research`

If Music Tiles turned melodies into coordinates, flower breeding became December's most earnest grassroots science project. On December 14, researcher `kazari-qwp` opened `petit-planet-flower-breeding` and invited Stargazers to submit daily plot results under one simple principle: *please report honestly even if nothing sprouted—zero is a valid data point* [^gh-kazari].

Over the following two weeks, the repository documented an unusually transparent chain of self-correction:

| Date | Hypothesis Milestone | Dataset Scale |
| :--- | :--- | :--- |
| `12.20` | Compared per-plant vs. per-neighbor models; per-plant struggled to explain sparse vs. dense plots | 86 plots, 344 sprouts |
| `12.25` | Added a "lock valid recipe first" candidate; per-neighbor weight collapsed | Comparative refit |
| `12.26` | Froze prior parameters and tested 10 new groups (92 sprouts); both old forecasts missed badly (`+5.77σ` and `-5.30σ`) | 171 plots, 890 sprouts |
| `12.27` | Introduced M1, M3, and M4 allowing invalid same-color draws; officially retired the popular **"7+1 surrounding"** layout recommendation | 176 plots, 928 sprouts |
| `12.28` | Public log crossed 1,000 sprouts (331 new hybrids, 700 parent clones), still inviting isolated `1+1` control plots | 1,031 public sprouts |

What stood out most was how openly the contributors handled uncertainty. Across 58 account-days checked through December 26, new hybrids and parent clones appeared to share daily caps by quality tier—one contributor hit exactly 8 Purple sprouts for six straight days (Dec 21–26) despite shifting hybrid-to-clone ratios, while Gold hit 6 six times. Yet when three White-tier records came in at 11, 13, and 11 against a provisional cap of 10, the repository refused to quietly prune them, keeping all three counterexamples visible for review [^gh-kazari].

On December 25, developer `SuiNa233` built `petit-planet-flower-layout` around those community findings [^gh-suina]. In v3, the tool deliberately stopped pretending there was a single proven formula, instead placing M1 conservative (`60.4%` target-pair sprout rate), M3 posterior (`40.6%`), and M0 valid-neighbor-only (`46.6%`) side by side for 3,000-day Monte Carlo stress tests—repeatedly reminding players that these are working models, not official code [^gh-suina]. Those same comparative models now power our site's [Flower Breeding Lab](/en/tools/flower-breeding/).

---

### III. First Snowfall, Three Snowmen, and Heyu's Hot Spring Inn

`2026.12.05–17` · `Launch Week → Season of Snowfall` · `HoYoLAB / Miyoushe / TapTap / Bilibili`

Beyond spreadsheets and blueprints, December belonged first and foremost to the snow. On December 5—just one day after launch—HoYoLAB player `PIp_Mint` bumped into a snowball, noticed it rolling larger, and accidentally assembled a snowman [^hoyolab-snow1]. The same day, `Alvasterea` posted "My first very snowman of the year," drawing laughs from `Fentala` about nostalgic *"Animal Crossing"* snowman-building trauma while trading tips on shaking trees for snowballs and unlocking weather via the Luka Tree [^hoyolab-snow2]. By December 6, `Tsukasaaaaa_` bumped into the **three-snowmen-per-day cap** while testing whether size changed the sculpture [^hoyolab-snow3], and `Winterfell` published a guide encouraging travelers to line their docks with snowmen and craft the Fluffy Snowdrift snowy duck before winter ended [^hoyolab-snow4]. On December 10, `Neuvi_babe` shared a proud portrait of "My snowman family" [^hoyolab-snowfam].

On December 11 at 06:00 (UTC+8), *Season of Snowfall* arrived, accompanied by official calendar posts on Bilibili, TapTap, and HoYoLAB introducing Hexia H84 Zone and new neighbors Heyu, Medowlyn, and Rebella [^bili-cal][^taptap-snow][^hoyolab-snowfall]. Comment sections read like a departure lounge: travelers like `YuEri` cheered for reuniting with Heyu, while `Teruuun` kindly asked for more masculine seasonal clothing options in future updates [^hoyolab-snowfall].

Once Part 1 of the seasonal story opened on December 16, feeds filled with hot spring steam and quiet winter snapshots:

- On Miyoushe, guide writer `城外的那条鱼` turned the walkthrough into a cozy travelogue—rescuing Heyu from a snow mound beside the brazier, digging a cedar tree to free Maiwei, cooking wheat porridge when stamina hit zero, and reminding readers not to leave before grabbing the two hidden wandering stars beside the bench and cedar tree [^mys-heyu].
- On HoYoLAB, `mikachyuu` posted photos *"at heyus hot spring inn,"* laughing with commenters about Heyu being "frail and dramatic" while pointing a curious reader toward Loomix Mart's daily reset for hairstyles [^hoyolab-inn].
- Also on December 16, `LyricalIchigo` captured a peaceful islet pause in *"Snowy break,"* where commenters (`Starlight_Fairy` and `Lina Line`) swooned over Isaki sitting on a bench with his little cushion and a drink [^hoyolab-break], while `Hatsune Miku (39|01)` daydreamed about sipping hot cocoa in the winter hot spring [^hoyolab-cocoa]. A day later, `justingjy` marked J-Moon's first snowfall [^hoyolab-firstsnow] and `Nania13` shared a festive portrait wishing everyone a joyful New Year [^hoyolab-festive].

---

### IV. Gifts in the Stocking & Counting Down to New Year Fireworks

`2026.12.14–30` · `Starry Surprise Day → New Year Fireworks` · `HoYoLAB / TapTap`

In the second half of December, the winter mood shifted from solo snow walks to waiting on gifts from afar. When the official *Starry Surprise Day* trailer went live on December 14, commenters wished for birds nesting in trees and future snowball fights, while joking about juggling cozy events alongside *Genshin Impact* updates [^hoyolab-ssd-pv]. The next day on TapTap, writer `虞墨` captured why the modest festival lingered in players' minds:

> "The event itself is simple: pop balloons, mail a gift, and wait for what arrives inside your stocking. What really stays with you are the days spent waiting for someone else to send something—turning human connection into an anticipation with a date on it." [^taptap-ssd]

When the festival opened on December 16, HoYoLAB player `ᓚ𝓡𝓪𝓿𝓮𝓷𝔀𝓲𝓷𝓰ᓗ` assembled a thorough three-phase guide—warning players not to swap tools while aiming a Starry Surprise Bell, and highlighting the charming easter egg that neighbors hand out free apples each day, perfect for boosting Yunguo's bond [^hoyolab-ssd-guide].

Now, on December 30, the notebook turns to launch month's finale. Two days after HoYoLAB player `江江的江江星的江江` posted an early Chinese summary of all four *New Year Fireworks* activities [^hoyolab-ny-zh], the official *Petit Planet* account published the full event details [^hoyolab-ny-en] on December 30:

- **Dear Future Me** (Dec 31, 06:00 – Jan 4, 05:59): Place an Epistolarian's Desk in your home and mail one uneditable Star Note to your future self;
- **Fireworks with Neighbors** (Dec 31, 18:00 – Jan 1, 05:59): Talk to Mobai to invite neighbors to watch fireworks by the sea and earn the exclusive title *"Hello, 2027"*;
- **Bazaar Fireworks Show** (Dec 31, 23:58 – Jan 1, 01:00): Gather with friends at the Galactic Bazaar for the midnight countdown and the first fireworks of the new year;
- **Jumpstart the New Year** (Jan 1, 06:00 – Jan 2, 05:59): Join Elsasani and your neighbors for a morning group workout to earn Lucasprout ×80.

As these lines go into the notebook, the official comment section is already filling with New Year wishes in multiple languages. The wind chimes by Cafe Untamed keep ringing, and blank pages sit waiting for everyone to bring back memories of 2027's first fireworks.

---

## Further Reading

- [Season of Snowfall & Winter Festivals](/en/chronicle/festivals-snowfall/)
- [Music Tile Composer](/en/tools/music-tiles/) · [Music Tiles Guide](/en/archive/music-tiles/)
- [Flower Breeding Lab](/en/tools/flower-breeding/)

## Sources

[^hoyolab-bard]: HoYoLAB · Lunokai: *Petit Planet: Melody Recorder Guide | 3 SONGS you can play + Key Sheets (Bard Edition)* (2026-12-07) · [Source](https://www.hoyolab.com/article/47713521)
[^archive-tiles]: Cafe Untamed Almanac: *Music Tiles Guide* · [Internal Link](/en/archive/music-tiles/)
[^gh-bugu]: GitHub · yixiaojiu: `bugu-tunes` (created 2026-12-06) · [Source](https://github.com/yixiaojiu/bugu-tunes)
[^gh-ppmidi]: GitHub · Ryuz1nc: `PetitPlanet-Midi` (created 2026-12-09) · [Source](https://github.com/Ryuz1nc/PetitPlanet-Midi)
[^gh-ppmidi-rel]: GitHub · Ryuz1nc: `PetitPlanet-Midi` Releases v1.0.0 / v1.1.0 (2026-12-09) · [Source](https://github.com/Ryuz1nc/PetitPlanet-Midi/releases)
[^gh-tileart]: GitHub · xShadowMoon: `PetitPlanet-TileArt` (created 2026-12-18) · [Source](https://github.com/xShadowMoon/PetitPlanet-TileArt)
[^gh-starkeys]: GitHub · yiboTvT: `StarKeys` (created 2026-12-20) · [Source](https://github.com/yiboTvT/StarKeys)
[^gh-bpp]: GitHub · Sonder9999: `better-petit-planet` (2026-12-23 safety caution & 2026-12-24 maintenance pause) · [Source](https://github.com/Sonder9999/better-petit-planet)
[^gh-kazari]: GitHub · kazari-qwp: `petit-planet-flower-breeding` (created 2026-12-14, records through 2026-12-28) · [Source](https://github.com/kazari-qwp/petit-planet-flower-breeding)
[^gh-suina]: GitHub · SuiNa233: `petit-planet-flower-layout` (created 2026-12-25) · [Source](https://github.com/SuiNa233/petit-planet-flower-layout)
[^hoyolab-snow1]: HoYoLAB · PIp_Mint: *Snowman!!* (2026-12-05) · [Source](https://www.hoyolab.com/article/47684612)
[^hoyolab-snow2]: HoYoLAB · Alvasterea: *First Snowman* (2026-12-05) · [Source](https://www.hoyolab.com/article/47689225)
[^hoyolab-snow3]: HoYoLAB · Tsukasaaaaa_: *Apparently you can only make three snowmen a day?* (2026-12-06) · [Source](https://www.hoyolab.com/article/47698791)
[^hoyolab-snow4]: HoYoLAB · Winterfell: *[GUIDE] Make SNOWMEN for MATERIALS BEFORE It is TOO LATE!* (2026-12-06) · [Source](https://www.hoyolab.com/article/47707076)
[^hoyolab-snowfam]: HoYoLAB · Neuvi_babe: *My snowman family* (2026-12-10) · [Source](https://www.hoyolab.com/article/47744720)
[^bili-cal]: Bilibili · Official *Petit Planet* Account: *Season of Snowfall Event Calendar* (2026-12-11) · [Source](https://www.bilibili.com/opus/1280413934509096968)
[^taptap-snow]: TapTap · Official *Petit Planet* Account: *Season of Snowfall Preview* (2026-12-09) · [Source](https://www.taptap.cn/moment/879435483883507590)
[^hoyolab-snowfall]: HoYoLAB · Official *Petit Planet*: *The Season of Snowfall is almost here. Are you ready?* (2026-12-09) · [Source](https://www.hoyolab.com/article/47743405)
[^mys-heyu]: Miyoushe · 城外的那条鱼: *Season of Snowfall Story Part 1 Guide* (2026-12-15) · [Source](https://www.miyoushe.com/planet/article/80300690)
[^hoyolab-inn]: HoYoLAB · mikachyuu: *at heyus hot spring inn* (2026-12-16) · [Source](https://www.hoyolab.com/article/47820484)
[^hoyolab-break]: HoYoLAB · LyricalIchigo: *Snowy break* (2026-12-16) · [Source](https://www.hoyolab.com/article/47831329)
[^hoyolab-cocoa]: HoYoLAB · Hatsune Miku (39|01): *Ah... The hot spring in Winters is so soothing and mind refreshing...* (2026-12-16) · [Source](https://www.hoyolab.com/article/47823600)
[^hoyolab-firstsnow]: HoYoLAB · justingjy: *First Snowfall* (2026-12-17) · [Source](https://www.hoyolab.com/article/47843589)
[^hoyolab-festive]: HoYoLAB · Nania13: *Feeling Festive with Hubby* (2026-12-17) · [Source](https://www.hoyolab.com/article/47850272)
[^hoyolab-ssd-pv]: HoYoLAB · Official *Petit Planet*: *Petit Planet Gameplay Trailer | Starry Surprise Day* (2026-12-14) · [Source](https://www.hoyolab.com/article/47798202)
[^taptap-ssd]: TapTap · 虞墨: *Starry Surprise Day Preview Commentary* (2026-12-15) · [Source](https://www.taptap.cn/moment/881890838282502211)
[^hoyolab-ssd-guide]: HoYoLAB · ᓚ𝓡𝓪𝓿𝓮𝓷𝔀𝓲𝓷𝓰ᓗ: *[Full Event Guide] Jingle! It's Starry Surprise Day!* (2026-12-16) · [Source](https://www.hoyolab.com/article/47814532)
[^hoyolab-ny-zh]: HoYoLAB · 江江的江江星的江江: *煙火迎新年 四個活動* (2026-12-28) · [Source](https://www.hoyolab.com/article/47969428)
[^hoyolab-ny-en]: HoYoLAB · Official *Petit Planet*: *"New Year Fireworks" Event Details* (2026-12-30) · [Source](https://www.hoyolab.com/article/47991532)
