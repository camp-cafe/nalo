---
title: 06 · 公测满月与沐雪季手账
description: 记录 2026 年 12 月公测满月与首个奇季「沐雪季」期间的真实社区记忆：音乐地砖蓝图与开源转换工具、花卉杂交协作研究、雪人摄影与温泉小憩，以及星礼节与跨年烟火前夜。
---

> “十二月的风吹过吧台门楣时，手账本里忽然多出好多不同的笔迹——有人把谱子画在石砖上，有人拿着方格纸替大家算花期，也有人只是在雪地里滚了两颗雪球，拍了一张热气腾腾的温泉合影。”

2026 年 12 月 4 日《星布谷地》正式公测，一周后又迎来首个现实同步奇季「沐雪季：冬日得闲时」。不到一个月的时间里，中外星海的玩家并没有停留在打卡日常，而是迅速搭起了属于自己的小工具、小实验与冬日聚会。这一卷抄录的，就是这趟公测满月旅途里留下的真实片段。

---

### 一、从“一格一音”到开源转换器：星海里的街市乐师

`2026.12.06–20` · `公测首月` · `GitHub / HoYoLAB / 社区工具`

公测上线刚满两天，海外社区就迎来了第一批“星海乐师”。12 月 7 日，HoYoLAB 创作者 `Lunokai` 整理并发布了三首竖笛按键谱，并在开头诚恳提醒大家：由于当前游戏内乐器还不能切换高低八度，可选曲目大多集中在儿歌，但她承诺找到新的单八度旋律后会继续补写 [^hoyolab-bard]。

与此同时，开源社区开始把目光投向星空街市 **节奏挑战** 与 **西薇** 转盘产出的 8 音石制音乐地砖 [^archive-tiles]。12 月 6 日，`yixiaojiu` 搭建起支持中文、英文与日文的多语种乐谱站 `bugu-tunes`，不仅收拢竖笛与吉他跟弹谱、双人合奏，还专门加入了音乐地砖路线预览与分享码字段 [^gh-bugu]。三天后的 12 月 9 日，`Ryuz1nc` 开源了基于 Rust 与 Tauri 2 的桌面工具 `PetitPlanet-Midi`，把游戏里实测的走路步速（20 格约 3.85 秒）、跑步步速（20 格约 2.70 秒）、半格摆放精度以及<strong>双列接缝踩双音</strong>（利用相邻白键模拟缺失半音）全部写进算法，还一一校准了游戏内 8 块地砖的实拍色值，甚至内置本地离线人声分离与音符识别模型，当天便连续更新了两个版本 [^gh-ppmidi][^gh-ppmidi-rel]。

这份协作很快像乐句一样接力传了下去：12 月 18 日，`xShadowMoon` 发布地砖画生成器 `PetitPlanet-TileArt`，用 29 种路面与 27 种印花把图片拆解成可逐行打卡的铺砖施工图 [^gh-tileart]；12 月 20 日，`yiboTvT` 的 `StarKeys` 分支也加入了音乐地砖蓝图页，并特意在致谢中标明了步速与色卡参考自 `PetitPlanet-Midi` [^gh-starkeys]。

在热烈创作的同时，社区也很清醒地画下了安全边界。`bugu-tunes` 在说明文档中明确提示“自动演奏可能违反游戏规则并带来账号风险”，仅以听谱与蓝图规划为主 [^gh-bugu]；而此前颇受关注的桌面工具箱 `better-petit-planet` 于 12 月 23 日晚挂出警示，记录当晚约 20 点大量玩家在游戏内邮件收到官方安全警告，提醒大家谨慎评估任何第三方自动化辅助工具 [^gh-bpp]。12 月 24 日，作者因毕业设计等学业安排宣布项目暂停维护，也为这股开源热潮留下了一段冷静而克制的注脚 [^gh-bpp]。

---

### 二、推翻“7+1 围花法”：一场坦诚的数据协作实验

`2026.12.14–28` · `沐雪季` · `GitHub / 社区研究`

如果说音乐地砖是把感性的旋律变成坐标，那花卉杂交就是十二月最较真的一场民间科研。12 月 14 日，研究者 `kazari-qwp` 建立开源仓库 `petit-planet-flower-breeding`，向所有种星人征集每日结算数据——规则只有一条朴素的坚持：*无论当天有没有出新苗，都请如实填报，哪怕是 0 株* [^gh-kazari]。

在随后的两周里，这个小仓库记录了一次非常难得的自我修正过程：

| 日期 | 阶段发现与假设更迭 | 样本规模 |
| :--- | :--- | :--- |
| `12.20` | 初步对比“逐株判定”与“逐邻判定”，前者难以解释疏田与密田产量差异 | 86 块田、344 株子代 |
| `12.25` | 补充“先锁定有效配方”候选后，逐邻模型的相对权重骤降 | 合并对比阶段 |
| `12.26` | 冻结前日参数进行盲测，新增 10 组共 92 株实测，结果两套旧预测双双失准（分别高估 5.77σ 与低估 5.30σ） | 171 块田、890 株子代 |
| `12.27` | 纳入允许抽到同色无效对象的 M1、M3 与 M4 模型，正式撤下此前广为流传的“<strong>7+1 围花法</strong>”推荐 | 176 块田、928 株子代 |
| `12.28` | 公开记录累计突破千株（331 株新色、700 株亲本复制），继续向社区征集独立 1+1 对照实验 | 1031 株公开子代 |

最打动人的地方在于研究者对不确定性的坦诚：截至 12 月 26 日的 58 个账号日核对中，团队发现同一账号当天的杂交新色与亲本复制会按品质共用名额——紫色品质连续六天在某位投稿人记录里精确卡在 8 株上限，金色品质也六次触及 6 株；但面对白色品质记录里出现的 3 条反例（11 株、13 株、11 株），仓库没有把它们悄悄删掉，而是注明“白色暂估 10 株，原始读数照实保留” [^gh-kazari]。

12 月 25 日，开发者 `SuiNa233` 依据社区讨论与 `kazari-qwp` 的拟合参数，编写了开源排阵插件 `petit-planet-flower-layout` [^gh-suina]。在升级至 v3 时，作者干脆放弃了“假装已经知道唯一真公式”的旧口径，把 M1 保守模型（单次合格命中出苗率 60.4%）、M3 后验模型（40.6%）与 M0 参考模型（46.6%）并排摆上桌面，让玩家用 3000 日蒙特卡洛模拟同时对自己的花田做压力测试，并在说明里反复强调“这些都是工作模型，不是官方公式，也不保证全局最优” [^gh-suina]。如今，这套研究口径与排阵思路也已汇总进本站的 [花卉杂交实验室](/tools/flower-breeding/) 中。

---

### 三、第一场雪、三个雪人与温泉馆里的“虚弱馆主”

`2026.12.05–17` · `公测首周 → 沐雪季` · `HoYoLAB / 米游社 / TapTap / B站`

技术与表格之外，十二月的手账更多时候属于窗外的初雪。公测第二天（12 月 5 日），HoYoLAB 玩家 `PIp_Mint` 意外走过一颗雪球，发现它居然越滚越大，推着撞上另一颗后竟变成了一座雪人 [^hoyolab-snow1]。同一天，`Alvasterea` 晒出了自己的“今年第一个雪人”，评论区里 `Fentala` 笑着说“瞬间唤醒了过去在其他游戏里捏完美雪人的创伤”，大家又忙着互相对暗号：摇树就能掉雪球、先升露卡树才能解锁下雪天气 [^hoyolab-snow2]。次日，`Tsukasaaaaa_` 忙着测试雪球大小会不会影响雪人造型，结果不小心撞上了 **每日最多堆 3 座** 的限制 [^hoyolab-snow3]；玩家 `Winterfell` 趁热整理了堆雪人指南，建议大家把雪人摆在码头迎接来访的朋友，并晒出自己做好的雪鸭装饰 [^hoyolab-snow4]。12 月 10 日，`Neuvi_babe` 则留下一张排成一排的“雪人全家福” [^hoyolab-snowfam]。

12 月 11 日 06:00（UTC+8），首个冬季奇季 **沐雪季** 正式启程，官方在 Bilibili、TapTap 与 HoYoLAB 同步发布了活动日历与新友邻 **鹤玉**、**绵朵莉**、**热贝尔** 的预告 [^bili-cal][^taptap-snow][^hoyolab-snowfall]。公告评论区里热闹得像候车室：有人高呼“鹤玉等等我，我们马上重逢了”，也有玩家（如 `Teruuun`）温和地留言希望以后能给偏男性化的角色多添置些季节服饰 [^hoyolab-snowfall]。

12 月 16 日 **沐雪季** 故事上卷开放后，社区的相册立刻被温泉蒸汽和雪景填满：

- 米游社攻略作者 `城外的那条鱼` 写下详细手账，记录自己顶着风雪在火盆旁救出鹤玉、拿着铲子挖树救麦威，结果中途力气清零，只好临时拿刚摘的小麦煮了锅谷物粥垫肚子，离开前还不忘提醒后来人“先别急着走，长凳旁和杉树下还藏着两颗漂流星” [^mys-heyu]。
- HoYoLAB 上，`mikachyuu` 晒出在 **有名温泉馆** 的打卡照，一边感叹风景漂亮、一边和评论区笑称鹤玉“弱不禁风又很有戏剧感”，还顺手解答了路人关于发型要在 **络米电视购** 每日蹲刷新的问题 [^hoyolab-inn]。
- 同样在 12 月 16 日，`LyricalIchigo` 在星海旅行途中拍下了一张安静的雪景歇脚照，引得评论区纷纷为长凳上抱着小坐垫喝饮料的 **伊佐奇** 驻足点赞 [^hoyolab-break]；`Hatsune Miku (39|01)` 则晒出冬日温泉感言，直呼“要是能再来杯热可可就完美了” [^hoyolab-cocoa]。次日，`justingjy` 庆祝自己星球迎来了第一场雪 [^hoyolab-firstsnow]，`Nania13` 也上传了节日前夕的双人合影，提前向大家道出新年祝福 [^hoyolab-festive]。

---

### 四、把心愿放进袜子里，与跨年烟火倒计时

`2026.12.14–30` · `星礼节 → 烟火迎新年` · `HoYoLAB / TapTap`

十二月下旬，星海里的节日氛围从独处赏雪转向了彼此寄送期待。12 月 14 日官方发布 **叮铃！星礼节来临** 预告片，评论区里有玩家畅想着“什么时候能有小鸟落到树上筑巢”“拜托以后出打雪仗吧”，也有双修玩家一边喊期待一边调侃自己的日程表排得太满 [^hoyolab-ssd-pv]。12 月 15 日，TapTap 创作者 `虞墨` 写下了不少玩家的心声：

> “星礼节的玩法不复杂：戳气球、寄礼物、等袜子里收到的回礼。真正让人惦记的，是「等别人寄东西」的那几天。它把人和人之间的来往，做成了一份有日期的期待。” [^taptap-ssd]

12 月 16 日活动正式拉开帷幕，玩家 `ᓚ𝓡𝓪𝓿𝓮𝓷𝔀𝓲𝓷𝓰ᓗ` 在 HoYoLAB 整理出完整的阶段指南，叮嘱大家拿星礼铃铛瞄准气球时别乱切工具免得铃铛消失，也顺手记录了一个暖心彩蛋——节日期间每天找友邻聊天，常常能收到免费苹果，刚好可以用来送给最爱苹果的 **云果** [^hoyolab-ssd-guide]。

转眼间，手账翻到了公测满月前夕的 12 月 30 日。HoYoLAB 社区早在 12 月 28 日就有玩家 `江江的江江星的江江` 率先整理出 **烟火迎新年** 四项定时活动的时间表 [^hoyolab-ny-zh]；两天后（12 月 30 日），官方也正式发出公告确认全部细节 [^hoyolab-ny-en]：

- <strong>给自己的一封信</strong>（12 月 31 日 06:00 至 1 月 4 日 05:59）：在家中摆放 **寄念柜**，写下一封寄给明年自己的信，限寄一次且寄出不可修改；
- <strong>邻聚烟火时</strong>（12 月 31 日 18:00 至 1 月 1 日 05:59）：找 **莫白** 邀友邻到海边共赏烟火，可获限定称号「你好，2027」；
- <strong>街市看烟火</strong>（12 月 31 日 23:58 至 1 月 1 日 01:00）：星空街市零点倒计时与跨年第一簇烟火；
- <strong>跃动舞元旦</strong>（1 月 1 日 06:00 至 1 月 2 日 05:59）：和 **艾莎莎尼** 及友邻一起跳健康操，迎接新的一年。

就在这篇手账落笔的这一刻，公告评论区里已经刷满了不同语言的新年问候。风铃声还在继续，吧台上的那本牛皮纸手账，也留好了空白页，等大家把 2027 年的第一缕烟火带回来。

---

## 延伸阅读

- [沐雪季与冬日节庆档案](/chronicle/festivals-snowfall/)
- [音乐地砖编曲 & 摆砖工坊](/tools/music-tiles/) · [音乐地砖图鉴与摆砖原理](/archive/music-tiles/)
- [花卉杂交实验室与花田规划器](/tools/flower-breeding/)

## 资料来源

[^hoyolab-bard]: HoYoLAB · Lunokai：《Petit Planet: Melody Recorder Guide | 3 SONGS you can play + Key Sheets (Bard Edition)》（2026-12-07） · [原文链接](https://www.hoyolab.com/article/47713521)
[^archive-tiles]: 野咖啡 · 星布谷地志：《音乐地砖图鉴与摆砖原理》 · [站内链接](/archive/music-tiles/)
[^gh-bugu]: GitHub · yixiaojiu：《bugu-tunes》（2026-12-06 创建） · [原文链接](https://github.com/yixiaojiu/bugu-tunes)
[^gh-ppmidi]: GitHub · Ryuz1nc：《PetitPlanet-Midi》（2026-12-09 创建） · [原文链接](https://github.com/Ryuz1nc/PetitPlanet-Midi)
[^gh-ppmidi-rel]: GitHub · Ryuz1nc：《PetitPlanet-Midi Releases v1.0.0 / v1.1.0》（2026-12-09） · [原文链接](https://github.com/Ryuz1nc/PetitPlanet-Midi/releases)
[^gh-tileart]: GitHub · xShadowMoon：《PetitPlanet-TileArt》（2026-12-18 创建） · [原文链接](https://github.com/xShadowMoon/PetitPlanet-TileArt)
[^gh-starkeys]: GitHub · yiboTvT：《StarKeys》（2026-12-20 创建） · [原文链接](https://github.com/yiboTvT/StarKeys)
[^gh-bpp]: GitHub · Sonder9999：《better-petit-planet》（2026-12-23 安全警示与 2026-12-24 暂停维护公告） · [原文链接](https://github.com/Sonder9999/better-petit-planet)
[^gh-kazari]: GitHub · kazari-qwp：《petit-planet-flower-breeding》（2026-12-14 创建，统计更新至 2026-12-28） · [原文链接](https://github.com/kazari-qwp/petit-planet-flower-breeding)
[^gh-suina]: GitHub · SuiNa233：《petit-planet-flower-layout》（2026-12-25 创建） · [原文链接](https://github.com/SuiNa233/petit-planet-flower-layout)
[^hoyolab-snow1]: HoYoLAB · PIp_Mint：《Snowman!!》（2026-12-05） · [原文链接](https://www.hoyolab.com/article/47684612)
[^hoyolab-snow2]: HoYoLAB · Alvasterea：《First Snowman》（2026-12-05） · [原文链接](https://www.hoyolab.com/article/47689225)
[^hoyolab-snow3]: HoYoLAB · Tsukasaaaaa_：《Apparently you can only make three snowmen a day?》（2026-12-06） · [原文链接](https://www.hoyolab.com/article/47698791)
[^hoyolab-snow4]: HoYoLAB · Winterfell：《[GUIDE] Make SNOWMEN for MATERIALS BEFORE It is TOO LATE!》（2026-12-06） · [原文链接](https://www.hoyolab.com/article/47707076)
[^hoyolab-snowfam]: HoYoLAB · Neuvi_babe：《My snowman family》（2026-12-10） · [原文链接](https://www.hoyolab.com/article/47744720)
[^bili-cal]: 哔哩哔哩 · 《星布谷地》官方：《「沐雪季」活动日历》（2026-12-11） · [原文链接](https://www.bilibili.com/opus/1280413934509096968)
[^taptap-snow]: TapTap · 《星布谷地》官方：《「沐雪季」即将开启，你准备好了么？》（2026-12-09） · [原文链接](https://www.taptap.cn/moment/879435483883507590)
[^hoyolab-snowfall]: HoYoLAB · Petit Planet 官方：《The Season of Snowfall is almost here. Are you ready?》（2026-12-09） · [原文链接](https://www.hoyolab.com/article/47743405)
[^mys-heyu]: 米游社 · 城外的那条鱼：《星布谷地攻略｜沐雪季上卷①温泉里的风雪与两颗漂流星》（2026-12-15） · [原文链接](https://www.miyoushe.com/planet/article/80300690)
[^hoyolab-inn]: HoYoLAB · mikachyuu：《at heyus hot spring inn》（2026-12-16） · [原文链接](https://www.hoyolab.com/article/47820484)
[^hoyolab-break]: HoYoLAB · LyricalIchigo：《Snowy break》（2026-12-16） · [原文链接](https://www.hoyolab.com/article/47831329)
[^hoyolab-cocoa]: HoYoLAB · Hatsune Miku (39|01)：《Ah... The hot spring in Winters is so soothing and mind refreshing...》（2026-12-16） · [原文链接](https://www.hoyolab.com/article/47823600)
[^hoyolab-firstsnow]: HoYoLAB · justingjy：《First Snowfall》（2026-12-17） · [原文链接](https://www.hoyolab.com/article/47843589)
[^hoyolab-festive]: HoYoLAB · Nania13：《Feeling Festive with Hubby》（2026-12-17） · [原文链接](https://www.hoyolab.com/article/47850272)
[^hoyolab-ssd-pv]: HoYoLAB · Petit Planet 官方：《Petit Planet Gameplay Trailer | Starry Surprise Day》（2026-12-14） · [原文链接](https://www.hoyolab.com/article/47798202)
[^taptap-ssd]: TapTap · 虞墨：《星布谷地星礼节，明天 6 点开启》（2026-12-15） · [原文链接](https://www.taptap.cn/moment/881890838282502211)
[^hoyolab-ssd-guide]: HoYoLAB · ᓚ𝓡𝓪𝓿𝓮𝓷𝔀𝓲𝓷𝓰ᓗ：《[Full Event Guide] Jingle! It's Starry Surprise Day!》（2026-12-16） · [原文链接](https://www.hoyolab.com/article/47814532)
[^hoyolab-ny-zh]: HoYoLAB · 江江的江江星的江江：《煙火迎新年 四個活動》（2026-12-28） · [原文链接](https://www.hoyolab.com/article/47969428)
[^hoyolab-ny-en]: HoYoLAB · Petit Planet 官方：《"New Year Fireworks" Event Details》（2026-12-30） · [原文链接](https://www.hoyolab.com/article/47991532)
