---
title: 音乐地砖图鉴与摆砖原理
description: 《星布谷地》8 音互动石制音乐地砖完整档案：官方中文名与色卡色值、节奏挑战 8 首官方曲目、西薇「礼帽魔术大转盘」获取、踩踩音符地小栖地、实测移速与半格间距及测试期售价差异。
---

:::tip[交互式编曲工坊]
想直接把简谱或 MIDI 排成可走可跑的摆砖蓝图并实时试听？前往站内工具：[音乐地砖编曲 & 摆砖工坊](/tools/music-tiles/)（支持节拍对齐、半格微调与蓝图对照）。
:::

## 一、基础档案与 8 音色卡

**音乐地砖** 是《星布谷地》中的一组可交互地面装饰家具，共 **8 块**，覆盖完整的 C 大调一个八度（`Do` 至高音 `Do'`）。材质均为 **石制**，归类为 **游乐装饰**（日用装饰子类），占地面积 **1 × 1**，区域负荷值为 **100**，角色踩上时即会触发对应音高 [^bwiki-tile-do][^bwiki-furniture]。**8 块地砖均无制作配方** [^recipes-music-zh]。

| 图标与官方名称 | 简谱 | 音名 | 颜色标签 | 参考色值 | 买价 / 卖价 |
| :--- | :---: | :---: | :---: | :--- | :---: |
| <span class="nc-npc-cell"><img src="/game-assets/items/music-tile-do.png" alt="音乐地砖哆" width="32" height="32" loading="lazy" /><strong>音乐地砖哆</strong></span> | `1` | `C4` | 粉色 | `#D589B8` | 80 / 16 碎钱 |
| <span class="nc-npc-cell"><img src="/game-assets/items/music-tile-re.png" alt="音乐地砖唻" width="32" height="32" loading="lazy" /><strong>音乐地砖唻</strong></span> | `2` | `D4` | 紫色 | `#9586C9` | 80 / 16 碎钱 |
| <span class="nc-npc-cell"><img src="/game-assets/items/music-tile-mi.png" alt="音乐地砖咪" width="32" height="32" loading="lazy" /><strong>音乐地砖咪</strong></span> | `3` | `E4` | 蓝色 | `#78B2DF` | 80 / 16 碎钱 |
| <span class="nc-npc-cell"><img src="/game-assets/items/music-tile-fa.png" alt="音乐地砖发" width="32" height="32" loading="lazy" /><strong>音乐地砖发</strong></span> | `4` | `F4` | 青色 | `#74B88A` | 80 / 16 碎钱 |
| <span class="nc-npc-cell"><img src="/game-assets/items/music-tile-so.png" alt="音乐地砖嗦" width="32" height="32" loading="lazy" /><strong>音乐地砖嗦</strong></span> | `5` | `G4` | 绿色 | `#C7CE6B` | 80 / 16 碎钱 |
| <span class="nc-npc-cell"><img src="/game-assets/items/music-tile-la.png" alt="音乐地砖啦" width="32" height="32" loading="lazy" /><strong>音乐地砖啦</strong></span> | `6` | `A4` | 黄色 | `#DFD7A6` | 80 / 16 碎钱 |
| <span class="nc-npc-cell"><img src="/game-assets/items/music-tile-ti.png" alt="音乐地砖西" width="32" height="32" loading="lazy" /><strong>音乐地砖西</strong></span> | `7` | `B4` | 橙色 | `#F5CE62` | 80 / 16 碎钱 |
| <span class="nc-npc-cell"><img src="/game-assets/items/music-tile-do-high.png" alt="音乐地砖高音哆" width="32" height="32" loading="lazy" /><strong>音乐地砖高音哆</strong></span> | `1̇` | `C5` | 红色 | `#E58B8B` | 80 / 16 碎钱 |

颜色、材质与公测卖价（16 碎钱）依据 BWIKI 家具图鉴核对 [^bwiki-furniture]，色值依据游戏实拍取色校准 [^pp-midi]，参考买价见对应数据库 [^meowdb-furniture]。

:::note[考据备注：内测与公测售价及属性差异]
音乐地砖在历次测试中经历过多次调整：最初于「惬意测试」以「室外装饰」登场，隶属梦境主题套装，售价 **10 碎钱**；「最终内测」改为「游乐装饰」，移出套装，品质标为罕见，售价上调至 **70 碎钱** [^wiki-tile-do][^ppgame-furniture]；而 **公测 1.0** 中其稀有度标为 **1**，参考买价 **80 碎钱**、卖价 **16 碎钱** [^meowdb-furniture][^bwiki-furniture]。查阅早期攻略时请注意区分版本口径。
:::

---

## 二、获取途径（星空街市限定）

由于没有制作配方，全部 8 种音高地砖均需前往 **星空街市** 获取（完成「星球站点」码头步骤后找艾莎莎尼出发） [^recipes-music-zh]。

### 1. 阿莱舞台「节奏挑战」

- **开放时间**：公测资料对每日开放窗口的记录略有差异，常见说法为 **19:00 – 07:00** [^mp-boogie-zh][^tooltip-boogie] 或 **19:00 – 12:00**（`12:00 – 19:00` 为「梗力收购」活动） [^recipes-music-zh]，请以星空街市舞台指示牌与街市导览为准。
- **核心机制**：每日所有街市活动共享 **80 街乐果冻** 上限（PC 按 `F5` 在「街市导览」右上角查看）。**达到当日 80 果冻上限后，继续游玩「节奏挑战」即可稳定获得音乐地砖** [^bwiki-aleo][^recipes-music-zh]。
- **组队建议**：最多 4 人同台，按团队总积分档位发放奖励。选择「星空漫游指北」（110 BPM，1 分 04 秒）单局最短、达标分数最低 [^mp-boogie-zh][^tooltip-boogie]。

| 曲目名称 | BPM | 时长 | 音符数（简单 / 普通 / 困难） |
| :--- | :---: | :---: | :---: |
| 星空漫游指北 | 110 | 1:04 | 26 / 34 / 47 |
| 灵光一现总在下午 | 118 | 1:34 | 36 / 54 / 74 |
| 走一起去派对 | 124 | 1:38 | 36 / 58 / 79 |
| 你看窗外阳光正好 | 124 | 1:38 | 40 / 50 / 66 |
| 我们为什么不跳个舞？ | 132 | 1:18 | 36 / 48 / 61 |
| 没有作业的暑假 | 150 | 1:28 | 32 / 47 / 64 |
| 放风进行中 | 170 | 1:28 | 30 / 42 / 48 |
| 飞行、公路与探险的艺术 | 170 | 1:40 | 35 / 54 / 60 |

曲目中文名与音符数核自游戏简体中文数据 [^mp-boogie-zh]，时长数据核自英文节奏挑战指南 [^tooltip-boogie]。

### 2. 西薇「礼帽魔术大转盘」

位于星空街市舞台附近。先在舞台旁的兑换处用街乐果冻兑换 **礼帽魔术券**（剧情中亦称「礼帽魔术礼券」）：每日首张 **免费**，第 2–3 张各 **2** 果冻、第 4–5 张各 **4** 果冻、第 6 张起每张 **8** 果冻，每日限购 **10 张** [^bwiki-exchange][^bwiki-civilla]。

选定 `1–6` 中任意数字并投入 1–5 张券（每张券 1 份礼包，等待 30 秒开奖）：

- **礼帽魔术金礼包**（命中金奖数字）：含 **街乐果冻特饮** 与 5 种 **比波**（优美、诙谐、悲伤、宁静、戏剧比波），不含音乐地砖 [^bwiki-gold-bag]。
- **礼帽魔术银礼包**（命中银奖数字）：包含全部 8 种音乐地砖 **各 ×3**，另含臭臭、甜蜜、幻形、满满闪电、热辣特饮 [^bwiki-silver-bag]。
- **礼帽魔术铜礼包**（未命中金银数字）：包含全部 8 种音乐地砖 **各 ×2** [^bwiki-civilla][^tooltip-wheel]。

（同局开奖若有人中金奖，其余参与玩家可分得礼帽魔术礼券，每日最多 3 张 [^bwiki-civilla][^tooltip-wheel]。）

---

## 三、关联小栖地：「踩踩音符地」

装饰等级达到 **5 级（美学开拓达人）** 后即可解锁并布景 **2 星小栖地「踩踩音符地」** [^bwiki-vignette]：

- **所需物品**：`音乐地砖哆 ×1`、`音乐地砖唻 ×1`、`音乐地砖咪 ×1`。
- **布景规则**：陆地布景，在不超过 **3 × 3** 的区域内，所有地砖必须 **彼此相邻**。
- **布景奖励**：**足迹 ×300**。更多小栖地配方见 [小栖地百科与装饰等级](/archive/vignettes/)。

---

## 四、室内外摆放与批量工具

- **徒手微调**：收起工具保证双手空着，站到地砖旁长按鼠标左键（移动端长按按钮）拖移，按 `Q` / `E` 旋转；长按 `F` 收回背包（短按 `F` 为互动，不会收纳） [^recipes-music-zh]。
- **室内批量**：按 `K` 开启装修模式，在「更多」中打开 **多选模式** 批量平移、旋转或收纳 [^recipes-music-zh]。
- **室外批量**：打开手机中的 **星球建设**，在俯视「物品模式」下搭配多选模式高速铺排长音轨，并可保存为 **星蓝图** 一键摆放；户外铺设超长乐曲时需留意 **区域负荷值** [^bwiki-build][^recipes-music-zh]。

---

## 五、进阶编曲物理机制（实测数据）

以下为核心跑图踩砖的实测物理参数 [^pp-midi]：

| 机制参数 | 实测数值 / 规则 | 编曲意义 |
| :--- | :--- | :--- |
| **走路移速** | **3.85 s / 20 格**（约 5.19 格/秒） | 适合慢歌、抒情曲与高密度乐句 |
| **跑步移速** | **2.70 s / 20 格**（约 7.41 格/秒） | 适合快节奏曲目与拉长空拍 |
| **半格间距** | 最小可按 **0.5 格** 间隔摆放（物理宽度仍占 `1.0` 格） | 利用 `0.5 / 1.5` 格间隔精细对齐切分音与弱拍，消除节奏抽搐 |
| **双列接缝双音** | 站在两列地砖接缝正中行走，可同时触发左右两音 | 一方面保留基础 **和声伴奏**，另一方面可用相邻双白键模拟缺失半音黑键（如 `#F → Fa + Sol`） |

### 入门摆法示例（非游戏内置预设）

- **上行完整八度（8 砖）**：沿直线依次铺设 `哆 – 唻 – 咪 – 发 – 嗦 – 啦 – 西 – 高音哆` [^recipes-music-zh]。
- **《小星星》前两句（14 砖）**：`哆 – 哆 – 嗦 – 嗦 – 啦 – 啦 – 嗦` 接 `发 – 发 – 咪 – 咪 – 唻 – 唻 – 哆`（需 `哆 ×3`、`唻 ×2`、`咪 ×2`、`发 ×2`、`嗦 ×3`、`啦 ×2`） [^recipes-music-zh]。

## 延伸阅读

- 站内工具：[音乐地砖编曲 & 摆砖工坊](/tools/music-tiles/)
- [小栖地百科与装饰等级](/archive/vignettes/)

## 资料来源

[^bwiki-tile-do]: BWIKI：《音乐地砖哆》（2026-12-23 更新） · [原文链接](https://wiki.biligame.com/xbgd/%E9%9F%B3%E4%B9%90%E5%9C%B0%E7%A0%96%E5%93%86)
[^bwiki-furniture]: BWIKI：《家具筛选》（2026-12-24 更新） · [原文链接](https://wiki.biligame.com/xbgd/%E5%AE%B6%E5%85%B7%E7%AD%9B%E9%80%89)
[^bwiki-aleo]: BWIKI：《阿莱》（2026-12-26 更新） · [原文链接](https://wiki.biligame.com/xbgd/%E9%98%BF%E8%8E%B1)
[^bwiki-civilla]: BWIKI：《西薇》（2026-12-26 更新） · [原文链接](https://wiki.biligame.com/xbgd/%E8%A5%BF%E8%96%87)
[^bwiki-exchange]: BWIKI：《星空街市/兑换处》（2026-12-17 更新） · [原文链接](https://wiki.biligame.com/xbgd/%E6%98%9F%E7%A9%BA%E8%A1%97%E5%B8%82/%E5%85%91%E6%8D%A2%E5%A4%84)
[^bwiki-gold-bag]: BWIKI：《礼帽魔术金礼包》（2026-12-26 更新） · [原文链接](https://wiki.biligame.com/xbgd/%E7%A4%BC%E5%B8%BD%E9%AD%94%E6%9C%AF%E9%87%91%E7%A4%BC%E5%8C%85)
[^bwiki-silver-bag]: BWIKI：《礼帽魔术银礼包》（2026-12-26 更新） · [原文链接](https://wiki.biligame.com/xbgd/%E7%A4%BC%E5%B8%BD%E9%AD%94%E6%9C%AF%E9%93%B6%E7%A4%BC%E5%8C%85)
[^bwiki-vignette]: BWIKI：《踩踩音符地》（2026-12-12 更新） · [原文链接](https://wiki.biligame.com/xbgd/%E8%B8%A9%E8%B8%A9%E9%9F%B3%E7%AC%A6%E5%9C%B0)
[^bwiki-build]: BWIKI：《星球建设》（2026-12-28 更新） · [原文链接](https://wiki.biligame.com/xbgd/%E6%98%9F%E7%90%83%E5%BB%BA%E8%AE%BE)
[^mp-boogie-zh]: Miracle Parade：《节奏挑战：曲目、评级与街乐果冻》（简体中文游戏数据） · [原文链接](https://miracleparade.com/chs/guides/beat-boogie)
[^recipes-music-zh]: Petit Planet Recipes：《星布谷地音乐地砖攻略：全8枚音符获取、踩踩音符地与旋律布局》（2026-12-12） · [原文链接](https://petitplanetrecipes.wiki/zh/guides/music-tiles/)
[^meowdb-furniture]: NiaMeowDB：《Petit Planet Furniture List》 · [原文链接](https://meowdb.com/db/petit-planet/furniture)
[^pp-midi]: GitHub · Ryuz1nc：《PetitPlanet-Midi》（实测移速、色卡色值与半格 / 双列接缝机制） · [原文链接](https://github.com/Ryuz1nc/PetitPlanet-Midi)
[^tooltip-boogie]: Tooltip.GG：《Beat Boogie in Petit Planet: all 8 songs and Bazaar Jellies》（2026-12-23） · [原文链接](https://tooltip.gg/petit-planet/guides/beat-boogie/)
[^tooltip-wheel]: Tooltip.GG：《Civilla in Petit Planet: Magic Wheel rules, prizes, tickets》 · [原文链接](https://tooltip.gg/petit-planet/locations/civillas-prize-wheel/)
[^wiki-tile-do]: Petit Planet Wiki：《Music Tile: Do》（最终内测变更记录） · [原文链接](https://petitplanet.wiki/Music_Tile:_Do)
[^ppgame-furniture]: Petit Planet Game Wiki：《Petit Planet Furniture: 1,075 Items》 · [原文链接](https://petitplanetgame.wiki/wiki/furniture/)
