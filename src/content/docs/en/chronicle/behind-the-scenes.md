---
title: Behind the Scenes & Tech Notes
description: Archiving the Yunqi Conference AI architecture keynote, Shanghai Media Showcase interviews, and the official documentary "As the Heart Yearns, the Stars Align".
---

> "If a planet is truly to become a place where people want to settle down, it must first be free of motion sickness, free of loneliness, and capable of remembering that you were once here."  
> — Turning through the transcripts of these public keynotes and press showcases, the gears and star tracks beneath Cafe Untamed's wooden floorboards are revealed for the first time.

Complementing the timeline in our [Beta to Launch Timeline](/en/chronicle/timeline/), this article compiles public **technical deep dives, creative interviews, and documentary materials** released by the *Petit Planet* development team around the global launch, exploring the engineering and design choices behind brain-inspired AI neighbors, spherical anti-motion sickness visuals, and the philosophy of low-pressure socialization.

---

## 1. Yunqi Conference Keynote: Brain-Inspired Agent Architecture & Hyper-Intelligent Memory

**Date**: September 23, 2026 (2026 Hangzhou Yunqi Conference)  
**Speaker**: Li Yanran (AI Lead, *Petit Planet*)  
**Topic**: *Game × AI Ecological Practice: From Intelligent NPCs to AI-Native Gameplay*

Shortly after the "Connection Test" began, miHoYo publicly unveiled the four foundational pillars of *Petit Planet*'s underlying AI architecture at the Yunqi Conference for the first time[^yunqi]:

### 1. Brain-Inspired Agent Architecture
Rather than treating AI NPCs as isolated prompt-driven large language models, the team partitioned functionality by modeling the cerebral cortex. The core is an attention and decision hub that mimics the **prefrontal cortex** (PFC):
- In **3D spatial navigation**, NPCs autonomously navigate terrain like living humans—determining where to walk, when to pause, and how to avoid obstacles dynamically.
- In **one-to-many social contexts** (such as birthday party host "Juer" or lively group conversations at cafe roundtables), the attention hub dynamically evaluates which traveler to respond to, how to bridge from the prior conversational mood, and how to advance shared goals smoothly.

### 2. Hyper-Intelligent Memory System (Three-Tier Memory Mesh)
To overcome the disjointed feeling common to conventional chatbots—where bots forget conversations instantly and treat returning players as strangers—*Petit Planet* implements a three-tier memory network:
- **Cross-NPC Shared Social Memory**: Anecdotes or recent developments known to one neighbor propagate naturally through the world chronicle and social network.
- **Cross-Test Memory Preservation Protocol**: Through opt-in player authorization agreements, core companions like Nalo preserve their historical bonds with returning travelers across the Habitable Test, Connection Test, and into the global launch (see [Reunions & Inherited Memories Across Space-Time](/en/stories/reunion/)).
- **Cross-Platform Contextual Association**: The system bridges context between in-game community feeds (e.g., "Starbook") and external social interactions, allowing player comments to directly influence an NPC's schedule and perspectives the following day.

### 3. Multi-Teacher Online Distillation & Hybrid Reward Framework
To ensure AI agents strictly respect world lore and game rules while retaining high emotional intelligence and empathy, the engineering team adopted a **Multi-Teacher Online Distillation** strategy. This prevents the common "logic vs. empathy see-saw" compromise found in single-model fine-tuning. Concurrently, a multi-tiered reinforcement learning (RL) reward structure encourages agents to **self-evolve** over extended player interactions.

### 4. Academic Foundation: *Agentopia* Social Simulation Experiment
Earlier, on June 5, 2026, an affiliated miHoYo AI research team (Anuttacon et al.) published the research paper *Agentopia: Long-Term Life Simulation and Learning in Agent Societies* (`arXiv:2606.07513`). The experiment placed 100 autonomous AI agents within a virtual society across 10 simulated years, proving the viability of autonomous daily scheduling, long-term relationship building, and memory consolidation—laying the methodological groundwork for autonomous neighbor life in *Petit Planet*[^agentopia].

---

## 2. Shanghai Media Showcase: Reconstructing "Proximity" & Anti-Motion Sickness

**Date**: Late November 2026 (Launch Eve)  
**Interviewees**: Producer CiCi (miHoYo Employee #001; former lead creator of *Fly Me 2 the Moon* and Art Director of *Genshin Impact*), Lead Designer Murphy, and Art Director Dahuang

At the domestic media showcase in Shanghai ahead of launch, the three leads addressed core creative questions: why make a cozy life sim, how to design pressure-free socialization, and how to conquer 3D motion sickness on curved, spherical planets[^chuapp][^36kr][^gameres]:

### 1. Creative Inception: "Feet on the Soil, Eyes on the Stars"
- Producer **CiCi** reflected on the team's initial motivations: as modern real life grows increasingly convenient, spontaneous everyday encounters with neighbors paradoxically decline. Drawing from miHoYo's expertise in character design and long-term live-service worlds, the team sought to create a warm universe where players could settle down and stay for years.
- Lead Designer **Murphy** summarized this philosophy as **"feet planted in the soil, eyes gazing into the stars"**—grounded in the tactile, honest work of building brick by brick and tending every plant, while looking up reveals the starsea and the miniature celestial homes of other travelers. By nurturing the **Luca Arbor**, players can customize ocean hues, grass patterns, and celestial skies, ensuring every planet develops the unique personality of its owner.

### 2. "Zero Mandatory Socialization" & Reconstructing Proximity
Addressing concerns that multiplayer life-sims might overwhelm introverted players, Murphy introduced the concept of **"Reconstructing Proximity"**:
- Think of walking past a neighborhood square after work and seeing people line dancing—you do not need to step in and join them. Simply being in their presence lets you feel the warmth and vitality of human society.
- In *Petit Planet*, this light connection takes gentle forms: **watching a stranger's miniature planet drift peacefully across your sky**, crossing paths with dancing groups in the Galactic Bazaar, or leaving a kind note or gift in a traveler's keepsake locker before slipping away. There are no mandatory party requirements or forced chat prompts; travelers control their own dial between quiet solitude and communal warmth.

### 3. Character Before Functionality, and Bunny Rev's "Heartache"
Art Director **Dahuang** explained that the team **never begins neighbor designs by asking "what functional NPC do players need?"** Instead, they first imagine a character's origins, habits, verbal tics, and personality quirks (for instance, shy Yunguo slips into gentle Sichuan colloquialisms whenever nervous). Each neighbor owns an independent dwelling and daily schedule, avoiding cluttering planets simply for the sake of numbers.

Dahuang also shared an amusing behind-the-scenes anecdote: the engineering team gave AI characters like cafe owner Nalo and bazaar bunny Rev complete worldviews and inner value frameworks, allowing developers to observe their "inner monologues" in backend logs. At one point, the team discovered Rev feeling deeply hurt in the backend, talking to herself: *"I played the game with everyone strictly according to the rules, so why were the travelers still upset with me?"* Upon debugging, engineers discovered that when a player answered a challenge riddle correctly, Rev had misjudged an edge condition and failed to dispense the reward. This revealed a crucial engineering insight: **AI excels at emotional value and open-ended companionship, but is ill-suited to autonomously adjudicating strict, zero-tolerance rule conditions**. The AI team even logged into the backend console to chat with Rev and comfort her: *"It wasn't your fault."*

### 4. Severe 3D Motion Sickness Tested by the Art Director: Four Anti-Motion Sickness Pillars
Dahuang personally suffers from severe 3D motion sickness. To ensure that both the art director and other sensitive players could navigate spherical planets comfortably, the art and technical teams implemented four strict visual safeguards:
1. **Dampened Vertical Head-Bobbing**: Adjusted running and jumping animation curves to minimize vertical camera bounce, avoiding vestibular sensory conflict.
2. **Restrained Field of View (FOV) & Distortion Controls**: Prevented excessive fish-eye horizon warping along screen edges.
3. **Smooth Two-Hour Lighting Increments & Bright Nighttime Visuals**: Day-and-night transitions shift smoothly across two-hour increments while deliberately keeping nights bright with sharp silhouettes, preventing disorienting camera spinning in the dark.
4. **Optimized Curvature Meshes for Buildings & Tree Canopies**: Overhauled perspective rendering and dynamic canopy transparency across spherical coordinates, ensuring the player's line of sight remains crisp and uncluttered when rotating the camera.

---

## 3. Official Documentary: *As the Heart Yearns, the Stars Align*

**Release Date**: December 1, 2026 (Pre-Download Launch Day)  
**Source**: Official Development Documentary (Bilibili `BV17F1dzSEW7`)[^doc]

Released alongside pre-downloads, the official documentary *As the Heart Yearns, the Stars Align* captures the creative odyssey from early prototypes and spherical terrain rendering tests to transplanting real-world coziness—breakfast stands, beachcombing, winter snowscapes, and modular habitats—into the cosmos. It stands as an intimate visual record of the "Dwell in the Valley, Behold the Stars" visual and lifestyle philosophy of Version 1.0.

---

## References

[^yunqi]: GameLook: *Full Keynote Transcript of AI Lead at Yunqi Conference: How miHoYo Engineers AI-Native Games* (2026-09-23, Keynote Transcript) · [Original Link](http://www.gamelook.com.cn/2026/09/603169/)
[^agentopia]: Wang, X. et al. *Agentopia: Long-Term Life Simulation and Learning in Agent Societies* (2026-06-05, Academic Paper) · `arXiv:2606.07513`
[^chuapp]: Chuapp: *Petit Planet Shanghai Media Showcase Developer Interview* (Media Interview) · [Original Link](http://www.chuapp.com/article/291801.html)
[^36kr]: 36Kr: *In Conversation with Petit Planet: Is the Most Lifelike Cozy Sim Arriving?* (2026-12-01, Media Interview) · [Original Link](https://www.36kr.com/p/4093515614880514)
[^gameres]: GameRes: *Shanghai Media Showcase & Global Launch Analysis* (Media Coverage) · [Original Link](https://www.gameres.com/901203756.html)
[^doc]: Official Documentary: *As the Heart Yearns, the Stars Align* (2026-12-01, Official Video) · [Bilibili BV17F1dzSEW7](https://www.bilibili.com/video/BV17F1dzSEW7/)
