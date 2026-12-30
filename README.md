# 野咖啡 · 星布谷地志 | Cafe Untamed · Petit Planet Almanac

[nalo.cafe](https://nalo.cafe) · [GitHub Repository](https://github.com/camp-cafe/nalo)

一部以《星布谷地》（*Petit Planet*）星空街市东南角「野咖啡」为起点，记录游戏星海编年、版本变迁、友邻人物志、旅人故事与风物手账的非官方中英双语游戏志。

An unofficial, bilingual (ZH-CN / EN) fan almanac & lore archive for *Petit Planet* (《星布谷地》), centered on Cafe Untamed and barista Nalo in the Galactic Bazaar.

---

## 站点特色 / Features

- **中英双语支持 / Bilingual (ZH-CN & EN)**：中文位于根路径 `/`，英文位于 `/en/`，全站导航、侧边栏、页脚与条目完整对照。
- **五大卷目体系 / Five Core Volumes**：
  - **卷一 · 星海编年史（Starsea Chronicle）**：测试至公测大事记、开服档案、幕后访谈与社区名场面。
  - **卷二 · 街市人物志（Neighbors & Characters）**：野咖啡店主娜洛、星空街市与星球常驻伙伴、四大星系 12 位动物友邻档案与送礼指南。
  - **卷三 · 旅人故事集（Traveler Stories）**：玩家记忆重逢、深夜吧台树洞、街市破冰、整活边界与社区回响。
  - **卷四 · 风物与生活手账（Flora & Living Almanac）**：野咖啡饮品与店规、农作杂交与露卡树生态、料理图鉴、星球生态与星海航行。
  - **卷五 · 关于我们与凡例（About & Editorial Guide）**：编纂原则、Wiki 式动态角标引用规范、内容规划与共建指引。
- **阅读体验优化 / Reading Experience**：基于 Astro + Starlight 定制暖阳 / 星夜双主题、响应式顶栏与移动端抽屉菜单、Pagefind 全站离线搜索。

## 技术栈 / Tech Stack

- **框架**：[Astro](https://astro.build/) + [Starlight](https://starlight.astro.build/) + [Preact](https://preactjs.com/)（交互工具岛）
- **Markdown 扩展**：`@astrojs/markdown-remark` + 自定义 [`rehype-wiki-footnotes.mjs`](./src/plugins/rehype-wiki-footnotes.mjs) 动态角标插件 + [`astro-build-guard.mjs`](./src/plugins/astro-build-guard.mjs) 静态产物防泄露校验
- **数据层**：`src/data/*.json` 结构化双语游戏数据（统一契约见 `src/data/types.ts`）
- **搜索与部署**：内置 Pagefind 静态搜索索引，纯静态构建输出至 `dist/`，通过 [`wrangler.jsonc`](./wrangler.jsonc) 部署至 Cloudflare Workers 静态资源

## 本地开发与构建 / Local Development

环境要求：**Node.js >= 20**（推荐 Node 22/24）与 **pnpm**。

```bash
# 安装依赖 / Install dependencies
pnpm install

# 启动开发服务器 / Start dev server (http://localhost:4321)
pnpm dev

# 对局域网开放调试 / Start dev server on 0.0.0.0
pnpm dev -- --host 0.0.0.0

# 构建生产静态版本 / Build production site (outputs to dist/)
pnpm build

# 预览生产构建产物 / Preview production build
pnpm preview
```

## 目录结构 / Project Structure

```text
.
├── astro.config.mjs              # Astro、Preact 与 Starlight 核心配置
├── wrangler.jsonc                # Cloudflare Workers 静态资源部署配置
├── public/                       # 静态资源（cafe.svg、public/icons/ 等）
└── src/
    ├── assets/                   # 站点图标与媒体资源
    ├── components/
    │   ├── wiki/                 # 百科通用组件（Infobox、Navbox、EvidenceBadge、ResetCountdown 等）
    │   └── tools/                # Preact 交互工具（音乐地砖编曲器、花卉杂交计算与沙盘等）
    ├── content/docs/             # 中英文双语文档、百科与工具入口页（英文位于 en/）
    ├── data/                     # 结构化双语 JSON 数据与 TypeScript 契约
    ├── plugins/                  # 自定义 Markdown / 构建校验插件
    └── styles/                   # tokens.css 设计令牌与 starlight-custom.css
```

## 参与共建与联系 / Contributing & Contact

欢迎通过以下方式提交资料补充、勘误或建议：

- **GitHub**：在 [camp-cafe/nalo](https://github.com/camp-cafe/nalo) 提交 Issue 或 Pull Request（投稿前请参考站内「[编纂凡例与资料引用规范](https://nalo.cafe/preface/editorial-guide/)」/「[Editorial Guide](https://nalo.cafe/en/preface/editorial-guide/)」）。
- **Email**：[contact@nalo.cafe](mailto:contact@nalo.cafe)

## 许可协议与版权声明 / License & Disclaimer

- **网站源码（Source Code）**：本仓库中的站点源码、组件与插件遵循 [MIT License](./LICENSE)。
- **原创内容（Original Content）**：除另有声明外，本站原创文字与整理资料遵循 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)（署名-非商业性使用-相同方式共享 4.0 国际许可协议）。
- **游戏版权声明（Game Assets）**：《星布谷地》（*Petit Planet*）及其相关游戏素材、角色设定、音频与视觉商标著作权归 **米哈游（miHoYo / HoYoverse）** 所有。本站为非营利性同好游戏志与玩家记忆档案馆，与米哈游官方无商业附属关系。
