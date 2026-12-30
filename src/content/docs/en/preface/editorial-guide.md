---
title: Editorial Guide & Citation Standards
description: Terminology authority, source citation standards, verification workflow, and Git contribution guidelines for nalo.cafe.
---

> "Every ledger resting on the counter must hold true for whichever traveler opens it next."  
> — Nalo pushed a freshly purchased black leather notebook beneath the warm desk lamp, three different colored highlighters set beside it.

To keep *Cafe Untamed · Petit Planet Almanac* (`nalo.cafe`) pleasant to read and reliable across future patches, all editors and contributors follow these guidelines when adding or updating entries.

---

## 1. Terminology & Official Localization Priority

All character, item, currency, facility, and gameplay names follow a strict authority order:

1. **Official miHoYo / HoYoverse releases in each language** (official website, Miyoushe, HoYoLAB, in-game localized text, and official notices) — highest authority.
2. **Primary community wikis per language** (e.g., [BWIKI Petit Planet](https://wiki.biligame.com/xbgd/) for Simplified Chinese; verified live English client text and established English wikis).
3. **Third-party guide sites** — used only as cross-reference leads; never introduce unverified machine translations into canonical entries.

Each language edition stays natural and clean in its own language, matching official localized terminology directly.

---

## 2. Source Provenance & Dynamic Footnotes

Because *Petit Planet* progressed through multiple closed betas (Habitable Test, Star Voyage Test, Connection Test), overseas Final Beta, and the December 4, 2026 global launch, systems and dialogue often shifted between phases. External details are therefore traced and archived via end-of-page footnotes:

| Source Category | Scope | Citation Requirements |
| :--- | :--- | :--- |
| **Official Releases & In-Game Captures** | Announcements, preview streams, developer keynotes, documentaries, gameplay recordings, and screenshots | Note platform, release date (or test phase), and original URL |
| **Player Experiences & Community Discussions** | Firsthand posts across TapTap, Miyoushe, Xiaohongshu, Reddit, HoYoLAB, PTT, Bahamut, etc. | Note platform, author or topic, date, and original URL |
| **Media Coverage & Community Wikis** | Interviews, news coverage, wiki entries, and third-party guide databases | Note outlet or wiki name, revision date, and original URL |
| **Pending Verification & Ambiguities** | Single-source numbers or figures differing between beta tests and launch | Explicitly label as *Pending Verification* or *Beta Record*; never state speculation as launch fact |

### Citation Format

To keep prose readable without inline source clutter, use **semantic Markdown footnotes**:

- **In-Text Notation**: Add a semantic anchor beside facts needing attribution (e.g., `[^yunqi]`). The build automatically renders clickable `[1]`, `[2]` indices in order of appearance, shifting smoothly whenever text changes and linking down to the citation block with a backlink.
- **End-of-Page Archive**: Collect full references under `## References`. When sources disagree (such as the beta 75-plot cap versus the launch 90-plot cap), list both values alongside their version context.
- **Stories & Community Excerpts**: Attribute quotes directly below the excerpt (e.g., `Source: Xiaohongshu Player Notes (Sept 2026 Connection Test)`).
- **In-Game Media Assets**: Credited local assets are stored under `public/game-assets/` with source links recorded in `CREDITS.json`.

---

## 3. Verification & Escalation for Pending Entries

When a patch drops or travelers share live screenshots, entries labeled *Pending Verification* are upgraded through three steps:

1. **Dual-Source Cross-Check or Live Proof**: Once at least two independent sources agree (e.g., official patch notes plus gameplay footage) or clear live screenshots are provided, remove the *Pending Verification* label.
2. **Preserve Historical Context**: When mechanics change post-launch, archive earlier figures under a *Beta History* note rather than silently erasing them.
3. **Neutral Handling of Debates**: Document community disagreements factually, representing genuine perspectives without editorializing.

---

## 4. Contributing & Errata via Git

Every traveler is welcome to help improve the counter ledger—whether adding late-night counter screenshots, updating gift preferences, or submitting chronicle details.

### Suggested Contribution Areas

- **Traveler Stories** (`src/content/docs/en/stories/`): Include original links or anonymized screenshot notes (protecting player privacy and UIDs) and specify the test phase or launch window.
- **Archive & Mechanic Errata** (`src/content/docs/en/archive/`, `src/content/docs/en/neighbors/`, `src/data/`): Include current game version and reproduction conditions (Luca Arbor level, galaxy, weather, or time).
- **Chronicle & Community Lore** (`src/content/docs/en/chronicle/`): Official notices, regional events, and notable community moments are welcome.

### Submission Workflow & Checklist

1. **Fork & Branch**: Pull the latest code from [camp-cafe/nalo](https://github.com/camp-cafe/nalo) and create a descriptive branch (e.g., `docs/story-midnight-bar` or `fix/villager-gifts`).
2. **Typography & Formatting**:
   - Use standard punctuation and consistent spacing.
   - **CommonMark Bold Check**: Avoid wrapping punctuation directly against adjacent text without spaces where parsers might leak literal `**`. Our `astro-build-guard` check automatically scans built HTML for leaked bold markers.
   - Keep tone warm yet restrained: brief warmth in introductions, crisp accuracy in data and references.
3. **Local Build Check**: Run a full build before opening a pull request to verify pages, bold-leak checks, and Pagefind indexing:

```bash
pnpm build
```

4. **Open a Pull Request or Issue**: Briefly summarize changes, source URLs, and verification status. If you prefer not to use Git, post text and screenshots in the [Issues tab](https://github.com/camp-cafe/nalo/issues) or email [contact@nalo.cafe](mailto:contact@nalo.cafe), and editors will archive and credit your contribution.
