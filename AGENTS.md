# 单词小岛 (Word Island) — Agent Guide

> 本文档面向 AI 编程助手。项目主要使用中文进行界面展示，代码注释和文档也以中文为主。
> 如需了解产品需求，请查看 `docs/prd.md`；如需了解系统架构，请查看 `docs/architecture.md`。

---

## 项目概述

**单词小岛**是一款面向儿童的互动式英语启蒙 Web 应用。用户通过探索不同的"岛屿"主题（如水果、动物、交通等），学习英语单词的发音、拼读和例句。应用包含以下核心功能：

- **岛屿探索**：主界面展示多个主题岛屿，点击已解锁的岛屿进入学习场景。
- **互动学习**：在场景中学习单词，支持自动语音朗读、自然拼读拆解（phonic chunks）、例句展示。
- **打地鼠游戏**：听完单词发音后，在限定时间内点击对应水果图片的地鼠，检验学习成果。
- **宠物庄园**：通过游戏获得食物，喂养宠物使其成长进化。
- **Onboarding 流程**：首次进入应用时引导用户设置昵称。

---

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | React 19 + TypeScript |
| 构建工具 | Vite 7.2.4 |
| 路由 | `react-router` v7 (BrowserRouter) |
| 样式 | Tailwind CSS v3.4.19 + PostCSS + Autoprefixer |
| UI 组件库 | shadcn/ui (New York 风格，40+ 组件，基于 Radix UI) |
| 图标 | `lucide-react` |
| 3D 渲染 | `three` + `@types/three`（星空场景） |
| 表单/校验 | `react-hook-form` + `zod` |
| 图表 | `recharts` |
| 动画 | CSS Keyframes、Canvas 2D、`lottie-web` |
| 语音 | Web Speech API (`SpeechSynthesisUtterance`) |
| 主题/暗色模式 | `next-themes` |

---

## 项目结构

```
word-land/
├── app/                          # 前端应用代码（Vite + React）
│   ├── public/assets/            # 静态资源（图片、场景背景、游戏素材、食物等）
│   │   ├── fruits/               # 水果单词图片
│   │   ├── game/                 # 打地鼠游戏素材（地鼠、洞、草地背景）
│   │   ├── food/                 # 宠物食物图片
│   │   ├── pets/                 # 宠物庄园背景
│   │   └── *.png / *.jpg         # 岛屿、宠物、场景背景图
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/               # shadcn/ui 组件（40+ 个，如 button, card, dialog 等）
│   │   │   ├── BottomNav.tsx     # 底部固定导航栏
│   │   │   ├── GameResult.tsx    # 游戏结束结果展示弹窗
│   │   │   ├── IslandCard.tsx    # 岛屿卡片组件
│   │   │   ├── IslandExplorer.tsx# 岛屿网格布局
│   │   │   ├── OceanScene.tsx    # Canvas 2D 动态海洋背景
│   │   │   ├── PetCompanion.tsx  # 右下角浮动宠物伙伴
│   │   │   ├── SpaceScene.tsx    # Three.js 星空背景
│   │   │   ├── StatusBar.tsx     # 顶部状态栏（昵称、星星、金币）
│   │   │   └── WordCard.tsx      # 单词学习卡片弹窗
│   │   ├── data/
│   │   │   └── words.json        # 静态单词数据（id, text, meaning, phonicChunks, exampleSent 等）
│   │   ├── hooks/
│   │   │   └── use-mobile.ts     # 检测是否为移动设备的 Hook
│   │   ├── lib/
│   │   │   └── utils.ts          # `cn()` 工具函数（clsx + tailwind-merge）
│   │   ├── pages/
│   │   │   ├── Home.tsx          # 首页（岛屿选择）
│   │   │   ├── LearnPage.tsx     # 学习页面（水果小岛场景）
│   │   │   ├── GamePage.tsx      # 打地鼠游戏页面
│   │   │   ├── OnboardingPage.tsx# 首次进入引导页
│   │   │   └── PetEstate.tsx     # 宠物庄园页面
│   │   ├── App.tsx               # 根组件（路由配置）
│   │   ├── App.css               # App 级样式
│   │   ├── index.css             # 全局样式、CSS 变量、Tailwind directives、自定义动画
│   │   └── main.tsx              # 应用入口（createRoot + StrictMode + BrowserRouter）
│   ├── components.json           # shadcn/ui 配置
│   ├── index.html                # HTML 入口
│   ├── package.json              # 依赖与脚本
│   ├── vite.config.ts            # Vite 配置（含 `@` -> `./src` 别名）
│   ├── tailwind.config.js        # Tailwind 主题扩展（颜色、圆角、动画、阴影等）
│   ├── postcss.config.js         # PostCSS 配置（tailwindcss + autoprefixer）
│   ├── tsconfig.json             # TypeScript 配置
│   ├── tsconfig.app.json         # TypeScript App 配置
│   ├── tsconfig.node.json        # TypeScript Node 配置
│   └── eslint.config.js          # ESLint 配置（typescript-eslint + react-hooks + react-refresh）
│
├── docs/                         # 项目文档
│   ├── prd.md                    # 产品需求文档（PRD）
│   └── architecture.md           # 系统架构设计文档
│
├── AGENTS.md                     # 本文件：AI 编程助手指南
└── README.md                     # 项目主说明文档
```

---

## 构建与开发命令

所有开发命令在 `app/` 目录下执行：

```bash
cd app

# 安装依赖
npm install

# 启动开发服务器（端口 3000）
npm run dev

# 生产构建（先类型检查，再 Vite 构建）
npm run build

# 预览生产构建
npm run preview

# ESLint 检查
npm run lint
```

---

## 代码组织与架构

### 路由结构

应用使用 `BrowserRouter`，路由定义在 `src/App.tsx`：

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | `Home` | 首页，首次访问自动重定向到 `/onboarding` |
| `/onboarding` | `OnboardingPage` | 三步引导：欢迎 → 设置昵称 → 问候 |
| `/learn/:topicId` | `LearnPage` | 学习场景（目前仅实现 `fruit` 主题） |
| `/game/:gameType` | `GamePage` | 打地鼠游戏（目前仅 `whack-a-mole`） |
| `/estate` | `PetEstate` | 宠物庄园 |

### 状态管理

**无全局状态管理库**。状态管理方式：
- **React 内置 Hooks**：`useState`、`useEffect`、`useRef`、`useCallback`。
- **localStorage**：持久化用户数据：
  - `word_island_visited`: 标记是否已完成 onboarding
  - `word_island_nickname`: 用户昵称
  - `word_island_pet`: 宠物状态（成长阶段、成长点数、食物库存）
- **组件内部状态**：学习进度（`learnedWords` Set）、游戏状态机（`idle | playing | result`）等。

### 数据流

- 单词数据来自静态 JSON 文件 `src/data/words.json`，直接 import 使用。
- 游戏题目从单词库中随机抽取。
- 学习进度仅在内存中维护（页面刷新后重置），宠物状态通过 localStorage 持久化。

---

## 关键开发约定

### 样式规范

- **静态样式**：优先使用 Tailwind CSS utility classes。
- **动态/复杂样式**：使用内联 `style` 属性，尤其是需要动态计算的值（如动画延迟、transform、渐变色）。
- **自定义 CSS**：
  - 全局基础样式和 CSS 变量定义在 `src/index.css` 的 `@layer base` 中。
  - 组件级关键帧动画通常直接写在组件文件内的 `<style>{`...`}</style>` 标签中（尤其是需要动态控制的动画）。
  - 部分复用动画（如 `.page-enter`、`.float-animation`）定义在 `src/index.css` 的 `@layer components` 中。
- **颜色主题**：使用 CSS 变量（HSL 格式），并通过 Tailwind 的 `colors` 配置映射到 `border`、`primary`、`accent` 等语义化名称。实际视觉风格偏向深蓝色海洋主题，辅以金色（`#FFCC00`）和青绿色（`#4ECDC4`）。

### 组件编写规范

- 全部使用函数组件 + Hooks。
- 大量使用 `useRef` 管理：
  - DOM 引用（canvas、宠物容器）
  - 定时器 ID（`setInterval`、`setTimeout`），并在 `useEffect` 清理函数中清除
  - `SpeechSynthesis` 实例，确保在组件卸载时 `cancel()`
- 事件处理函数使用 `useCallback` 缓存，避免不必要的重渲染。
- **图片元素**统一设置 `draggable={false}`，防止移动端默认拖拽行为干扰交互。
- **触摸优化**：全局 CSS 设置 `touch-action: manipulation`、`-webkit-tap-highlight-color: transparent`、`user-select: none`。
- **严格模式**：TypeScript 开启 `strict: true`、`noUnusedLocals: true`、`noUnusedParameters: true`。代码中不应有未使用的变量。

### 语音交互

应用大量使用 Web Speech API 进行英语发音：
- 朗读单词时使用 `SpeechSynthesisUtterance`，设置 `lang: 'en-US'`。
- 不同场景调整 `rate`（语速）和 `pitch`（音调）：
  - 正常朗读：`rate: 0.8~0.9`
  - 慢速拼读：`rate: 0.4~0.5`
  - 游戏反馈：`rate: 1.2`
- **重要**：每次播放新语音前必须调用 `synth.cancel()`，避免队列堆积。

### 动画设计模式

- 页面进入动画：使用 `page-enter` + `stagger-N`（N=1~5）类名实现交错入场。
- 浮动动画：`.float-animation`（3s ease-in-out infinite）。
- 宠物弹跳：`.pet-bounce`（2s ease-in-out infinite）。
- 按钮/卡片交互：使用 `cubic-bezier(0.34, 1.56, 0.64, 1)` 实现弹性效果。
- 游戏元素：大量使用内联 `style` 中的 `transition` 和条件渲染结合 CSS keyframes。

---

## 测试策略

**当前项目中没有测试文件和测试框架。** 建议在添加核心游戏逻辑或数据转换函数时补充单元测试。

---

## 部署相关

- **输出目录**：Vite 默认输出到 `app/dist/` 目录。
- **base 路径**：`vite.config.ts` 中设置了 `base: './'`，支持相对路径部署。
- **无服务端渲染 (SSR)**，纯静态前端应用，可部署到任何静态托管服务（Vercel、Netlify、GitHub Pages 等）。
- **Node.js 版本**：要求 Node.js 20。

---

## 安全与注意事项

- 应用面向儿童，**无用户认证机制**，所有数据存储在客户端 localStorage 中。
- **无后端 API**，所有内容均为静态资源，不存在 XSS 注入向量（但仍需避免在 `dangerouslySetInnerHTML` 中直接使用不可信数据）。
- 语音合成依赖浏览器自带的 Web Speech API，不同浏览器支持度有差异（Chrome/Edge 支持较好）。
- 资源路径使用绝对路径 `/assets/...`，部署时需确保静态资源可访问。

---

## 扩展建议

- **新主题岛屿**：在 `src/data/words.json` 中按 `topic` 字段添加新单词，在 `IslandExplorer.tsx` 的 `islands` 数组中新增岛屿配置，并解锁对应路由。
- **新游戏类型**：可在 `GamePage.tsx` 中根据 `gameType` 参数扩展不同的游戏模式。
- **持久化学习进度**：如需保存学习进度，可参照 `PetEstate` 中 `localStorage` 的使用方式，将 `learnedWords` 持久化。
