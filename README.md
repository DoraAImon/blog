# DoraAImon's Blog（哆啦AI梦）

基于 **VitePress (Vue 3 + TypeScript)** 搭建的个人技术与思考博客，部署在 **GitHub Pages**（零服务器成本，每次 `push` 自动构建上线）。

- **在线地址**：[https://doraaimon.github.io/blog/](https://doraaimon.github.io/blog/)
- **GitHub 主页**：[https://github.com/DoraAImon](https://github.com/DoraAImon)
- **核心特性**：亮/暗黑双模式 · 全屏动态极光网格 Hero（支持一键换壁纸） · 毛玻璃卡片 · KaTeX 数学公式 · Mermaid 架构图 · Shiki 代码高亮（含 `cuda/cu/cuh`） · 图片点击灯箱 · 本地全文搜索（`Ctrl + K`） · 自动目录（TOC） · Giscus 评论区（按需开启）

---

## 快速导航

- [一、目录结构与常用文件直达](#一目录结构与常用文件直达)
- [二、写作规范（发新文章必看）](#二写作规范发新文章必看)
- [三、站点配置全项说明（site.ts）](#三站点配置全项说明sitets)
- [四、开源资源库维护（resources.ts）](#四开源资源库维护resourcests)
- [五、进阶定制（导航、样式、图标、关于页）](#五进阶定制导航样式图标关于页)
- [六、跨平台工程规范（Windows / Git / Linux）](#六跨平台工程规范windows--git--linux)
- [七、部署、日常发布与本地预览](#七部署日常发布与本地预览)

---

## 一、目录结构与常用文件直达

```text
00_Blog/
├── .github/workflows/deploy.yml   # GitHub Actions 自动构建与部署（Node 24）
├── .gitattributes                 # 跨平台换行符规范（统一 LF，Windows 脚本保留 CRLF）
├── .editorconfig                  # 编辑器统一编码与缩进规范
├── docs/
│   ├── .vitepress/
│   │   ├── config.mts             # VitePress 核心配置（导航、搜索、高亮、KaTeX、Mermaid）
│   │   ├── data/
│   │   │   ├── site.ts            # 【最常改】站点信息、座右铭、壁纸、分类配色、Giscus
│   │   │   └── resources.ts       # 【资源库】开源项目与工具链接列表
│   │   └── theme/                 # 自定义主题样式、数据加载器与 Vue 组件
│   │       ├── style.css          # 全局主题色、毛玻璃变量、卡片与导航样式
│   │       ├── posts.data.ts      # 构建期扫描文章、统计字数与阅读时间
│   │       ├── Layout.vue         # 全局布局插槽（进度条、头图、版权、上下篇、评论、页脚）
│   │       └── components/        # 各页面与交互组件
│   ├── posts/                     # 【写文章放这里】按 年/月 目录归放
│   │   └── 2026/
│   │       └── 12/
│   ├── public/                    # 静态资源（构建后原样复制到站点根目录）
│   │   ├── favicon.png            # 浏览器标签页图标（128x128 圆形透明 PNG）
│   │   ├── favicon.ico            # 标签页图标兼容格式（64x64 ICO）
│   │   └── images/
│   │       └── avatar.png         # 主站头像（首页 Hero + 顶部导航 Logo + 文章底栏小头像）
│   ├── index.md                   # 首页
│   ├── categories.md              # 分类与标签
│   ├── archives.md                # 归档时间轴（年份 → 月份两级分组）
│   ├── resources.md               # 开源资源库
│   └── about.md                   # 关于我
├── package.json
└── tsconfig.json
```

### 常用文件快捷直达

| 用途 | 点击直达 |
| :--- | :--- |
| 站点信息、座右铭、壁纸、分类配色、Giscus 开关 | [docs/.vitepress/data/site.ts](docs/.vitepress/data/site.ts) |
| 开源资源库链接维护 | [docs/.vitepress/data/resources.ts](docs/.vitepress/data/resources.ts) |
| VitePress 核心配置（导航、搜索、代码高亮别名、KaTeX、Mermaid） | [docs/.vitepress/config.mts](docs/.vitepress/config.mts) |
| 全局主题色、毛玻璃与响应式样式 | [docs/.vitepress/theme/style.css](docs/.vitepress/theme/style.css) |
| GitHub Actions 自动部署工作流 | [.github/workflows/deploy.yml](.github/workflows/deploy.yml) |
| 跨平台换行符规范 | [.gitattributes](.gitattributes) |
| 编辑器缩进与编码规范 | [.editorconfig](.editorconfig) |
| 博主头像 | [docs/public/images/avatar.png](docs/public/images/avatar.png) |
| 关于我页面 | [docs/about.md](docs/about.md) |
| 依赖与脚本配置 | [package.json](package.json) |
| 示例文章 1（CUDA + KaTeX 公式） | [docs/posts/2026/12/cuda-online-softmax.md](docs/posts/2026/12/cuda-online-softmax.md) |
| 示例文章 2（推理引擎 + Mermaid 图） | [docs/posts/2026/12/llm-inference-engine-architecture.md](docs/posts/2026/12/llm-inference-engine-architecture.md) |
| 示例文章 3（哲学随想） | [docs/posts/2026/12/systems-and-philosophy.md](docs/posts/2026/12/systems-and-philosophy.md) |

---

## 二、写作规范（发新文章必看）

### 1. 文件存放与命名规则

- **常规单文件文章**：按 **`docs/posts/YYYY/MM/<slug>.md`** 存放（例：[docs/posts/2026/12/cuda-online-softmax.md](docs/posts/2026/12/cuda-online-softmax.md)）。
  - `<slug>` 建议用小写英文 + 短横线（如 `kv-cache-notes.md`），URL 更短、分享不乱码。
  - **改分类不影响 URL**，只要不移动文件路径，历史链接永久有效。
- **多图文章（推荐“文图同目录”）**：新建子目录 `docs/posts/YYYY/MM/<slug>/index.md`，配图放同级目录并直接用相对路径引用 `![说明](./fig1.png)`。

> 底层加载器 [docs/.vitepress/theme/posts.data.ts](docs/.vitepress/theme/posts.data.ts) 会递归扫描 `posts/**/*.md`，无需手动登记任何文章清单。

### 2. 文章 Frontmatter 全字段说明

每篇 `.md` 文章最顶部需用 `---` 包裹 YAML 元信息：

```yaml
---
title: 文章标题
date: 2026-12-30
category: AI Infra
tags:
  - CUDA
  - 推理引擎
description: 文章摘要（不填会自动从正文前 140 字生成）
cover: /images/demo.png   # 可选封面图（不填会自动生成对应分类的科技感渐变封面）
featured: false           # 是否展示在首页「精选推荐」（最多展示最新 3 篇）
draft: false              # 设为 true 则构建时隐藏（草稿模式）
comment: true             # 设为 false 可关闭本篇文章底部评论区
---
```

| 字段 | 必填 | 类型 | 默认值 | 说明 |
| :--- | :---: | :--- | :--- | :--- |
| `title` | 是 | `string` | `'未命名文章'` | 文章标题，用于列表、详情头图与页面标题 |
| `date` | 是 | `YYYY-MM-DD` | `2026-01-01` | 发布日期，决定首页与归档页（年 → 月）排序 |
| `category` | 推荐 | `string` | `'计算机与工程'` | 所属分类；填入新分类名会自动在分类页生成对应筛选按钮 |
| `tags` | 可选 | `string[]` | `[]` | 文章标签，用于分类页横向筛选与卡片标签展示 |
| `description` | 可选 | `string` | 自动截取正文 | 首页与分类页卡片显示的 2 行摘要 |
| `cover` | 可选 | `string` | 自动渐变封面 | 支持 `/images/xxx.png`（本地）或 `https://...`（外链） |
| `featured` | 可选 | `boolean` | `false` | 设为 `true` 时会出现在首页「精选推荐」画廊 |
| `draft` | 可选 | `boolean` | `false` | 设为 `true` 时仅保存在仓库中，**不会**发布到网页 |
| `comment` | 可选 | `boolean` | `true` | 设为 `false` 时隐藏本篇文章底部评论区 |

### 3. Markdown 扩展语法速查

- **插入图片**：
  - 公共图片放在 [docs/public/images/](docs/public/images/)，正文写 `![描述](/images/demo.png)`（部署时会自动处理 `/blog/` 前缀）；
  - 同目录图片写 `![描述](./fig.png)`；
  - 正文图片默认支持点击灯箱放大；如果某张图不想启用放大，写 `<img src="/images/demo.png" class="no-zoom" />`。
- **KaTeX 数学公式**（构建期渲染，零额外客户端 JS 负担）：
  - 行内公式：`$E = mc^2$` 或 `\(E = mc^2\)`
  - 块级公式：`$$ ... $$`、`\[ ... \]` 或 ```` ```math ```` 代码块
- **Mermaid 架构图**（自动跟随亮/暗黑模式重新渲染）：
  - 使用 ```` ```mermaid ```` 代码块，支持流程图、时序图、类图等。
- **代码高亮**（Shiki 引擎，自动带行号 + 一键复制）：
  - 亮色主题 `github-light`，暗色主题 `one-dark-pro`；
  - 已内置语言别名：`cuda`、`cu`、`cuh` 均自动映射为 `cpp` 高亮。
- **自动目录与统计**：
  - 右侧目录（TOC）自动抓取 `##` 和 `###` 标题；
  - 字数统计（中文按字、英文按词）与预计阅读时间（按 `350 字/分钟` 估算）自动计算，无需手填。

---

## 三、站点配置全项说明（site.ts）

所有站点个人信息、视觉开关和评论配置都集中在 [docs/.vitepress/data/site.ts](docs/.vitepress/data/site.ts)，**日常修改通常只需要编辑这一个文件**。

### 1. 基础信息与部署路径

| 字段 | 当前值 / 示例 | 说明 |
| :--- | :--- | :--- |
| `base` | `'/blog/'` | GitHub Pages 路径前缀。项目仓库（`<用户名>.github.io/blog`）填 `'/blog/'`；若改为主站仓库（`<用户名>.github.io`）或绑定根域名，改为 `'/'` |
| `title` | `"DoraAImon's Blog"` | 站点主标题（导航栏、首页 Hero、浏览器标题） |
| `subtitle` | `'代码、思考与数字花园'` | 首页副标题与页脚展示文案 |
| `description` | `'哆啦AI梦（DoraAImon）的...'` | SEO `<meta name="description">` 描述 |
| `author` | `'哆啦AI梦'` | 作者名（首页、文章底栏、版权卡片、页脚） |
| `email` | `'1971801006@qq.com'` | 联系邮箱（首页点击复制按钮、页脚、关于我） |
| `githubUsername` | `'DoraAImon'` | GitHub 用户名 |
| `repoName` | `'blog'` | 仓库名称 |
| `githubUrl` | `'https://github.com/DoraAImon'` | GitHub 主页链接（导航栏、首页、页脚、关于我） |
| `avatar` | `'/images/avatar.png'` | 主站头像路径（留存于 `docs/public/images/`） |
| `createTime` | `'2022-08-28 16:30:30'` | 建站起始时间，用于页脚实时计算「我的博客已营业」 |

### 2. 首页视觉与打字机座右铭

| 字段 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `heroBgLight` | `''`（留空） | 亮色模式首页自定义壁纸。留空时使用**全屏 CSS 动态极光流体网格 + 细点阵**；填入 `'/images/bg-light.jpg'` 等路径会自动切换为壁纸 + 深色遮罩 + 浅白文字 |
| `heroBgDark` | `''`（留空） | 暗色模式首页自定义壁纸（规则同上） |
| `mottos` | `string[]` | 首页打字机循环播放的座右铭数组，可任意增删句子 |

### 3. 分类与自动渐变封面

- `defaultCategories`：默认展示在首页快捷入口和分类页的一级分类（当前为 `['AI Infra', '计算机与工程', '哲学与随想']`）。即使某分类下暂时没有文章也会显示。
- `categoryMeta`：为每个分类定义自动封面的视觉风格：
  - `gradient`：CSS 渐变背景（用于无 `cover` 图时的自动封面）
  - `glow`：封面角落柔光色
  - `accent`：强调色
  - `badge`：封面上显示的短英文徽章（如 `AI INFRA`）
  - `tagline`：分类简短副说明
- `defaultCategoryMeta`：当你在某篇文章里填写了未预先登记的新分类名时，自动使用此兜底配色。

### 4. Giscus 评论区配置（基于 GitHub Discussions）

默认处于关闭状态（`enabled: false`），文章底部会显示轻量的就绪提示。开启步骤：

1. 在 GitHub 仓库打开 **Settings → General → Features → Discussions**；
2. 前往 [giscus.app](https://giscus.app/zh-CN)，输入 `DoraAImon/blog`，选择分类（如 `Announcements`）；
3. 将页面生成的 `repoId`、`categoryId` 填入 [docs/.vitepress/data/site.ts](docs/.vitepress/data/site.ts) 的 `giscus` 对象，并把 `enabled` 设为 `true` 即可。

| 字段 | 说明 |
| :--- | :--- |
| `enabled` | 是否启用评论区（`true` / `false`） |
| `repo` | 仓库全名，如 `'DoraAImon/blog'` |
| `repoId` | 从 giscus.app 获取的仓库 ID |
| `category` | Discussions 分类名（推荐 `'Announcements'`） |
| `categoryId` | 从 giscus.app 获取的分类 ID |
| `mapping` | 评论绑定方式，默认 `'pathname'`（可选 `'url'` / `'title'` / `'og:title'`） |
| `reactionsEnabled` | 是否开启点赞/表情（`'1'` 开启，`'0'` 关闭） |
| `emitMetadata` | 是否上报元数据（通常 `'0'`） |
| `inputPosition` | 评论框位置（`'top'` 顶部 / `'bottom'` 底部） |
| `lang` | 界面语言，默认 `'zh-CN'` |

---

## 四、开源资源库维护（resources.ts）

编辑 [docs/.vitepress/data/resources.ts](docs/.vitepress/data/resources.ts) 中的 `resourceList` 数组即可增删卡片。资源库页面的筛选 Tab 会根据 `category` 字段**自动生成**。

**维护原则**：只收录原仓库/官方文档链接与个人简评，**不要**把外部开源仓库代码拉进本博客仓库（避免仓库膨胀和构建变慢）。

```ts
{
  name: 'vLLM',
  category: '推理引擎',
  url: 'https://github.com/vllm-project/vllm',
  repo: 'vllm-project/vllm',
  description: '一句话简评…',
  tags: ['LLM', 'PagedAttention']
}
```

| 字段 | 必填 | 说明 |
| :--- | :---: | :--- |
| `name` | 是 | 项目或站点名称 |
| `category` | 是 | 分类名（用于顶部筛选 Tab） |
| `url` | 是 | 跳转地址（点击在新标签页打开） |
| `repo` | 否 | GitHub `owner/repo` 短标识，显示在标题下方 |
| `description` | 是 | 个人简评 |
| `tags` | 是 | 关键词标签数组 |

---

## 五、进阶定制（导航、样式、图标、关于页）

- **顶部导航栏 / 搜索 / 代码高亮 / TOC**：修改 [docs/.vitepress/config.mts](docs/.vitepress/config.mts)
  - `themeConfig.nav`：调整顶部菜单项名称或顺序；
  - `markdown.languageAlias`：为冷门语言补充 Shiki 高亮别名（目前已配 `cuda` / `cu` / `cuh` → `cpp`）；
  - `markdown.theme`：修改亮/暗黑代码高亮主题；
  - `themeConfig.outline`：控制右侧目录抓取的标题层级（默认 `[2, 3]`）。
- **主题色与毛玻璃质感**：修改 [docs/.vitepress/theme/style.css](docs/.vitepress/theme/style.css) 顶部的 `:root`（亮色）与 `.dark`（暗色）CSS 变量：
  - `--vp-c-brand-1/2/3`：全局主品牌色；
  - `--sq-glass-bg`、`--sq-glass-bg-strong`、`--sq-glass-border`：毛玻璃卡片透明度与高光边框；
  - `--sq-hero-bg`、`--sq-bg`：首屏与文章区域底色。
- **更换头像与标签页图标**：
  - 头像：直接替换 [docs/public/images/avatar.png](docs/public/images/avatar.png)（建议 1:1 正方形 PNG）；
  - 标签页图标：同步替换 `docs/public/favicon.png`（推荐 128×128 圆形透明 PNG）与 `docs/public/favicon.ico`（推荐 64×64 ICO），推送后按 **`Ctrl + F5`** 强制刷新浏览器缓存。
- **关于我页面**：直接编辑 [docs/about.md](docs/about.md)，GitHub 与 Email 链接会自动从 `site.ts` 读取，无需重复填写。

---

## 六、跨平台工程规范（Windows / Git / Linux）

仓库内置两份规范文件，避免 Windows 开发与 Linux 云端构建（GitHub Actions）产生换行符或编码冲突：

- [.gitattributes](.gitattributes)：所有文本文件统一使用 **LF** 换行符（消除 Windows 下 `LF will be replaced by CRLF` 告警），`*.bat`/`*.cmd`/`*.ps1` 保留 **CRLF**，图片与字体标记为 `binary`。
- [.editorconfig](.editorconfig)：VS Code 等编辑器默认使用 `UTF-8`、`LF`、2 空格缩进与文件末尾空行；Markdown 文件保留行尾双空格换行。

---

## 七、部署、日常发布与本地预览

### 1. 自动部署原理

[.github/workflows/deploy.yml](.github/workflows/deploy.yml) 已全部升级为 **Node.js 24 原生 Actions**：
- 每次推送到 `main` 分支（或在 GitHub **Actions** 页面手动点击 `Run workflow`）都会自动安装依赖、执行 `npm run docs:build` 并发布到 GitHub Pages。
- 首次启用时，确保仓库 **Settings → Pages → Build and deployment → Source** 选择了 **GitHub Actions**。

### 2. 日常发文推送（3 条命令）

```powershell
git add .
git commit -m "post: 添加文章标题"
git push
```

### 3. 覆盖远程 Git 历史（仅在重置历史记录时使用）

```powershell
git push --force -u origin main
```

### 4. 可选：本地实时预览

如想在本地写文章时实时看效果：

1. 安装 [Node.js 24 LTS](https://nodejs.org/)；
2. 在本目录执行：
   ```powershell
   npm install
   npm run docs:dev
   ```
3. 提交前可运行 `npm run docs:build` 提前校验打包与死链。
