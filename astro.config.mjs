import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import preact from '@astrojs/preact';
import { unified } from '@astrojs/markdown-remark';
import rehypeWikiFootnotes from './src/plugins/rehype-wiki-footnotes.mjs';
import rehypeTableWrap from './src/plugins/rehype-table-wrap.mjs';
import buildGuard from './src/plugins/astro-build-guard.mjs';

export default defineConfig({
  site: 'https://nalo.cafe',
  markdown: {
    processor: unified({
      rehypePlugins: [[rehypeWikiFootnotes, { mode: 'alpha' }], rehypeTableWrap],
    }),
  },
  integrations: [
    preact(),
    buildGuard(),
    starlight({
      title: {
        'zh-CN': '野咖啡 · 星布谷地志',
        en: 'Cafe Untamed · Petit Planet Almanac',
      },
      description: '以星空街市野咖啡馆为起点，记录《星布谷地》的星海编年、友邻人物志与风物手账。',
      defaultLocale: 'root',
      locales: {
        root: {
          label: '简体中文',
          lang: 'zh-CN',
        },
        en: {
          label: 'English',
          lang: 'en',
        },
      },
      logo: {
        src: './src/assets/cafe-logo.svg',
      },
      favicon: '/cafe.svg',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/camp-cafe/nalo' },
      ],
      customCss: [
        './src/styles/tokens.css',
        './src/styles/starlight-custom.css',
        './src/styles/wiki-theme.css',
      ],
      components: {
        SiteTitle: './src/components/SiteTitle.astro',
        PageFrame: './src/components/PageFrame.astro',
        Header: './src/components/Header.astro',
        Sidebar: './src/components/Sidebar.astro',
        Footer: './src/components/Footer.astro',
        MobileTableOfContents: './src/components/MobileTableOfContents.astro',
      },
      sidebar: [
        {
          label: '百科与工坊',
          translations: { en: 'Wiki & Tools' },
          items: [
            { label: '百科总目录', translations: { en: 'Encyclopedia Portal' }, slug: 'wiki' },
            { label: '实用工具工坊', translations: { en: 'Tools Workshop' }, slug: 'tools' },
            { label: '音乐地砖编曲工坊', translations: { en: 'Music Tile Composer' }, slug: 'tools/music-tiles' },
            { label: '花卉杂交计算与沙盘', translations: { en: 'Flower Breeding Lab' }, slug: 'tools/flower-breeding' },
            { label: '生物图鉴筛选器', translations: { en: 'Catch Now' }, slug: 'tools/catch-now' },
            { label: '露卡树成长规划器', translations: { en: 'Luca Arbor Planner' }, slug: 'tools/luca-arbor' },
          ],
        },
        {
          label: '星海编年史',
          translations: { en: 'Starsea Chronicle' },
          items: [
            {
              label: '版本与大事件',
              translations: { en: 'Versions & Milestones' },
              items: [
                { label: '测试至公测大事记', translations: { en: 'Beta to Launch Timeline' }, slug: 'chronicle/timeline' },
                { label: '2026 公测开服档案', translations: { en: '2026 Launch Archive' }, slug: 'chronicle/launch-notes' },
                { label: '官方公告与热修归档', translations: { en: 'Official Patches & Fixes' }, slug: 'chronicle/launch-patches' },
              ],
            },
            {
              label: '现实同步节日录',
              translations: { en: 'Real-Time Festivals' },
              items: [
                { label: '沐雪季与冬日节庆档案', translations: { en: 'Season of Snowfall & Winter Festivals' }, slug: 'chronicle/festivals-snowfall' },
              ],
            },
            {
              label: '幕后访谈与考据',
              translations: { en: 'Behind the Scenes & Tech' },
              items: [
                { label: '幕后访谈与技术考据', translations: { en: 'Interviews & Tech Notes' }, slug: 'chronicle/behind-the-scenes' },
              ],
            },
            {
              label: '社区记忆与名场面',
              translations: { en: 'Community Memes & Moments' },
              items: [
                { label: '社区记忆与名场面', translations: { en: 'Community Memes & Moments' }, slug: 'chronicle/community-memes' },
              ],
            },
          ],
        },
        {
          label: '街市人物志',
          translations: { en: 'Neighbors & Characters' },
          items: [
            {
              label: '街市主理人与伙伴',
              translations: { en: 'Galactic Bazaar Crew' },
              items: [
                { label: '娜洛（野咖啡店主）', translations: { en: 'Nalo (Cafe Untamed)' }, slug: 'neighbors/nalo' },
                { label: '星空街市常驻伙伴', translations: { en: 'Galactic Bazaar Staff' }, slug: 'neighbors/plaza-ai' },
              ],
            },
            {
              label: '星球常驻伙伴',
              translations: { en: 'Planet Base Partners' },
              items: [
                { label: '莫白（Mobai）', translations: { en: 'Mobai' }, slug: 'neighbors/mobai' },
                { label: '艾莎莎尼（Elsasani）', translations: { en: 'Elsasani' }, slug: 'neighbors/elsasani' },
                { label: '格连（Glenn）', translations: { en: 'Glenn' }, slug: 'neighbors/glenn' },
                { label: '墨尔斯（Mors）', translations: { en: 'Mors' }, slug: 'neighbors/mors' },
                { label: '崔西（Trixie）', translations: { en: 'Trixie' }, slug: 'neighbors/trixie' },
              ],
            },
            {
              label: '动物友邻图鉴',
              translations: { en: 'Animal Neighbors' },
              items: [
                { label: '动物友邻与星海伙伴图鉴', translations: { en: 'Neighbors Overview' }, slug: 'neighbors/villagers' },
                { label: '动物友邻深度档案与好感指南', translations: { en: 'Bond & Gift Guide' }, slug: 'neighbors/villager-profiles' },
                {
                  label: '禾夏星系',
                  translations: { en: 'Hexia Galaxy' },
                  items: [
                    { label: '云果（Yunguo）', translations: { en: 'Yunguo' }, slug: 'neighbors/yunguo' },
                    { label: '伊佐奇（Isaki）', translations: { en: 'Isaki' }, slug: 'neighbors/isaki' },
                    { label: '多杰朗（Dorjelang）', translations: { en: 'Dorjelang' }, slug: 'neighbors/dorjelang' },
                    { label: '蛮蛮（Manna）', translations: { en: 'Manna' }, slug: 'neighbors/manna' },
                    { label: '鹤玉（Heyu）', translations: { en: 'Heyu' }, slug: 'neighbors/heyu' },
                  ],
                },
                {
                  label: '塔法星系',
                  translations: { en: 'Taffeh Galaxy' },
                  items: [
                    { label: '萨飞里（Safiri）', translations: { en: 'Safiri (Msafiri)' }, slug: 'neighbors/safiri' },
                    { label: '哈佩诺（Harpeno）', translations: { en: 'Harpeno' }, slug: 'neighbors/harpeno' },
                    { label: '缇卡（Tika）', translations: { en: 'Tika' }, slug: 'neighbors/tika' },
                  ],
                },
                {
                  label: '诺森星系（含雪落季）',
                  translations: { en: 'Norvan Galaxy (Snowfall)' },
                  items: [
                    { label: '绵朵莉（Medowlyn）', translations: { en: 'Medowlyn' }, slug: 'neighbors/medowlyn' },
                    { label: '热贝尔（Rebella）', translations: { en: 'Rebella' }, slug: 'neighbors/rebella' },
                    { label: '幻雪（Frostia）', translations: { en: 'Frostia' }, slug: 'neighbors/frostia' },
                  ],
                },
                {
                  label: '帕夏星系',
                  translations: { en: 'Pashah Galaxy' },
                  items: [
                    { label: '纳蕾娜（Nerina）', translations: { en: 'Nerina' }, slug: 'neighbors/nerina' },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: '旅人故事集',
          translations: { en: 'Traveler Stories' },
          items: [
            { label: '故事集序言', translations: { en: 'Preface' }, slug: 'stories/preface' },
            { label: '01 · 跨时空的重逢与记忆', translations: { en: '01 · Reunions & Inherited Memories' }, slug: 'stories/reunion' },
            { label: '02 · 深夜吧台与情绪树洞', translations: { en: '02 · Midnight Bar Confessions' }, slug: 'stories/midnight-bar' },
            { label: '03 · 街市偶遇与社交破冰', translations: { en: '03 · Bazaar Encounters & Icebreakers' }, slug: 'stories/icebreaker' },
            { label: '04 · 整活、梗文化与边界测试', translations: { en: '04 · Shenanigans & AI Boundaries' }, slug: 'stories/shenanigans' },
            { label: '05 · 星海回响与真实争议', translations: { en: '05 · Echoes & Community Debates' }, slug: 'stories/echoes' },
            { label: '06 · 公测满月与沐雪季手账', translations: { en: '06 · Launch Month & Snowfall Memories' }, slug: 'stories/snowfall-memories' },
          ],
        },
        {
          label: '风物与生活手账',
          translations: { en: 'Flora & Living Almanac' },
          items: [
            {
              label: '咖啡馆、农作与料理图鉴',
              translations: { en: 'Cafe, Farming & Cooking' },
              items: [
                { label: '野咖啡饮品与店规记载', translations: { en: 'Cafe Untamed Menu & Rules' }, slug: 'archive/cafe-menu' },
                { label: '农作杂交、露卡树与料理图鉴', translations: { en: 'Hybrids, Luca Arbor & Recipes' }, slug: 'archive/farming-and-cooking' },
              ],
            },
            {
              label: '星球生态与基建',
              translations: { en: 'Planet Ecology & Building' },
              items: [
                { label: '星球生态与核心玩法', translations: { en: 'Planet Ecology & Core Loops' }, slug: 'archive/planet-life' },
                { label: '万象馆生物与刷新机制总览', translations: { en: 'Omnidex Creatures & Spawn Mechanics' }, slug: 'archive/creatures-overview' },
                { label: '小栖地百科与装饰等级', translations: { en: 'Vignettes & Decorating Skill' }, slug: 'archive/vignettes' },
                { label: '音乐地砖图鉴与摆砖原理', translations: { en: 'Music Tiles Guide & Physics' }, slug: 'archive/music-tiles' },
                { label: '魔发小铺与染发机制指南', translations: { en: 'Spellbound Salon & Hair Dye' }, slug: 'archive/hair-dye' },
                { label: '商店与货币图鉴', translations: { en: 'Shops & Currencies' }, slug: 'archive/shops-and-currencies' },
              ],
            },
            {
              label: '星海航行与星屿',
              translations: { en: 'Starsea Voyages & Islets' },
              items: [
                { label: '星海航行与星屿档案', translations: { en: 'Starsea Voyages & Islets' }, slug: 'archive/starsea-voyages' },
              ],
            },
          ],
        },
        {
          label: '关于我们',
          translations: { en: 'About' },
          items: [
            {
              label: '志书序言与规划',
              translations: { en: 'Preface & Roadmap' },
              items: [
                { label: '关于《星海志》与野咖啡馆', translations: { en: 'About This Almanac' }, slug: 'preface/about' },
                { label: '后续内容扩展架构', translations: { en: 'Content Roadmap' }, slug: 'preface/roadmap' },
              ],
            },
            {
              label: '编纂凡例与投稿',
              translations: { en: 'Editorial Guide' },
              items: [
                { label: '编纂凡例与资料引用规范', translations: { en: 'Editorial & Citation Guide' }, slug: 'preface/editorial-guide' },
              ],
            },
          ],
        },
      ],
    }),
  ],
});
