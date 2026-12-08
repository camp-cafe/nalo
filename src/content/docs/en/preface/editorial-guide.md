---
title: Editorial Guide & Citation Standards
description: Source citation standards, version discrepancy verification procedures, and contribution guidelines via Git for Cafe Untamed · Petit Planet Almanac.
---

> "Every ledger resting on the counter must hold true for whichever traveler opens it next."  
> — Nalo pushed a freshly purchased black leather notebook beneath the warm desk lamp, three different colored highlighters set beside it.

To ensure that *Petit Planet Almanac* (`nalo.cafe`) retains the cozy warmth of a cafe read while standing firm against the tests of time and game version updates when chronicling traveler memories and textual research, all editors and contributors adhere to the following editorial guide and standards when adding or revising entries.

---

## 1. Source Provenance & Attribution Standards

Because *Petit Planet* progressed through multiple closed beta tests (such as the "Habitable Test" and "Connection Test"), overseas Final Beta, and the December 4, 2026 global launch, mechanics and character dialogue frequently evolved between phases. Therefore, this almanac enforces **per-item provenance tracing** for all external details, naturally categorizing source types at the end of each article:

| Source Category | Scope | Formatting & Citation Requirements |
| :--- | :--- | :--- |
| **Official Releases & In-Game Captures** | Official announcements, preview livestreams, developer conference keynotes, official documentaries, gameplay screen recordings, and in-game text screenshots | State **publishing platform, release date (or test phase), and original link** (e.g., `(Official Announcement)`, `(Official Video)`, `(Keynote Transcript)`) |
| **Player Experiences & Community Discussions** | Firsthand player posts or community discussions across TapTap, Miyoushe, Xiaohongshu, Reddit, HoYoLAB, PTT, Bahamut, etc. | State **platform name, author/topic, post date, and original link** (e.g., `(Player Notes)`, `(Player Topic)`, `(Community Discussion)`) |
| **Media Coverage & Community Wikis** | In-depth media interviews, news coverage, wiki entries (e.g., Moegirlpedia, BWIKI), third-party guide databases (e.g., GameNavi, Gameta) | State **outlet/organization name, revision date, category description, and original link** (e.g., `(Media Interview)`, `(Community Wiki Entry)`, `(Guide Tool Site)`) |
| **Pending Verification & Version Ambiguities** | Beta rumors or data points from a single unverified source (such as discrepancy between Final Beta and 1.0 Launch gift affinity values or crop growth cycles) | Must be explicitly tagged beside the entry as **"Pending Verification"** or **"Testing Record / TBD for Launch"**; never present unverified speculation as launch facts |

### Citation Formatting Example (Wiki-Style Dynamic Footnotes)

To preserve an immersive reading experience without cluttering the prose with raw source tags or long URLs, we use **semantic Markdown footnotes**:

- **In-Text Notation**: Place a semantic anchor at the end of the sentence or next to data requiring citation (e.g., `[^yunqi]`). The build system automatically generates clickable `[1]`, `[2]` numeric indices in order of appearance. When paragraphs are added or removed, subsequent numbers shift seamlessly. Clicking an index jumps directly to the matching citation at the end of the page, with a backlink to return to the original reading position.
- **End-of-Page Archive**: Group all full citations under an `## References` section at the end of the article, specifying platform context and links (e.g., `Moegirlpedia: Petit Planet (Rev. 2026-12-02, Community Wiki Entry) · [Original Link](URL)` or `Miyoushe: ... (Player Notes) · [Original Link](URL)`). When guide databases diverge (such as differing bond points, or the beta 75-plot farmland cap versus the launch 90-plot cap), **present both accounts alongside their respective version dates**.
- **Stories & Community Anecdotes**: Attribute quotes or story excerpts at the end of a blockquote or paragraph using smaller text or standard citation formats, e.g., `Source: Xiaohongshu Player Notes (Sept 2026 Connection Test)`.

---

## 2. Verification & Escalation for Pending Entries

When a new version launches or travelers provide live in-game verification, entries marked as "Pending Verification" follow a three-step verification process:

1. **Dual-Source Cross-Check or Live Game Proof**: Once at least **two independent sources** agree (e.g., official update patch notes + clear gameplay recordings) or high-resolution launch client screenshots are provided, the "Pending Verification" tag is removed.
2. **Preserving Historical Version Context**: If a mechanic was altered upon launch (e.g., farmland cap raised from 75 to 90 plots, adjusted neighbor gift preferences), **never wipe historical data outright**. Instead, archive the earlier figures under a "Beta Version History" section or parenthetical remark, preserving a full chronicle of the starsea's evolution.
3. **Neutral Handling of Controversies**: Entries covering community debates (such as AI interaction boundaries, public social anxieties, or differing feedback between domestic and international player bases) must remain journalistic and neutral, documenting authentic voices from both perspectives without emotional editorializing.

---

## 3. Contributing & Errata via Git

The counter at Cafe Untamed welcomes every traveler eager to leave their mark. Whether submitting screenshot records from a late-night counter conversation, correcting a neighbor's +4 favorite gift, or filling in a forgotten milestone in the chronicle, you can submit contributions through our Git repository.

### Suggested Contribution Areas
- **Traveler Stories** (`src/content/docs/en/stories/`): Please include the original post link or anonymized screenshot context (protecting individual privacy and player UIDs), specifying the relevant test phase or launch date.
- **Archive & Mechanic Errata** (`src/content/docs/en/archive/`, `src/content/docs/en/neighbors/`): Specify the current game version and reproduction prerequisites (such as cooking rank, Luca Arbor level, home galaxy).
- **Chronicle & Community Lore** (`src/content/docs/en/chronicle/`): Regional events, overseas community milestones, or lesser-known early official developments are warmly welcomed.

### Submission Process & Formatting Checklist

1. **Fork & Branch**: Pull the latest code from the main repository [camp-cafe/nalo](https://github.com/camp-cafe/nalo) and create a semantic branch for your topic (e.g., `docs/story-midnight-bar` or `fix/villager-gifts`).
2. **Formatting & Typography Standards**:
   - Follow standard English punctuation and capitalization conventions; maintain neat spacing.
   - **CommonMark Bold Formatting Caveat**: When applying bold markdown formatting, ensure proper spacing around punctuation to prevent unparsed asterisk markers (`**`) from leaking into rendered web text.
   - Maintain the calm, gentle tone of "Cafe Untamed Chroniclers": introductions may carry a poetic star-wandering warmth, while factual data and citations must remain rigorous, succinct, and verifiable.
3. **Local Build Verification**: Before submitting your PR, run the local build command to ensure there are no Frontmatter schema errors or broken internal links:

```bash
npm run build
```

4. **Submit a Pull Request / Issue**: In your PR description, briefly summarize changes, source URLs, and verification status (*Official Release* / *Player Account* / *Community Wiki* / *Cross-verified* / *Pending Verification*). If you are unfamiliar with Git workflows, you can also post text and screenshots directly in the repository's [Issues tab](https://github.com/camp-cafe/nalo/issues) or email them to [contact@nalo.cafe](mailto:contact@nalo.cafe); on-duty cafe chroniclers will review, archive, and attribute credit to you.
