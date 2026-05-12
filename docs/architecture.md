# 「单词小岛」系统架构设计文档

> 文档版本：v2.0
> 更新日期：2026-05-12
> 架构师：高见远（Gao）
> 变更说明：从 Taro+Vue3 架构更新为 React+Vite 架构，以匹配实际实现

---

## 一、技术选型确认

### 1.1 核心技术栈

| 类别 | 技术选型 | 确认状态 | 说明 |
|------|----------|----------|------|
| 框架 | React 19 + TypeScript | ✅ 确认 | 函数组件 + Hooks，类型安全，生态丰富 |
| 构建工具 | Vite 7.2.4 | ✅ 确认 | 极速 HMR，生产构建优化 |
| 路由 | React Router v7 | ✅ 确认 | BrowserRouter，声明式路由配置 |
| 样式 | Tailwind CSS v3.4.19 | ✅ 确认 | Utility-first，高度可定制 |
| UI 库 | shadcn/ui | ✅ 确认 | 40+ 组件，基于 Radix UI，支持主题定制 |
| 动画 | CSS3 + Canvas 2D + Three.js + lottie-web | ✅ 确认 | 多层次动画方案 |
| 语音 | Web Speech API | ✅ 确认 | 免费可用，兼容性好，无需后端支持 |
| 本地存储 | localStorage | ✅ 确认 | 第一阶段需求，支持离线 |

### 1.2 开发工具

| 工具 | 版本要求 | 用途 |
|------|----------|------|
| Node.js | >= 20.x | 运行环境 |
| npm | >= 10.x | 包管理 |
| VS Code | 最新版 | IDE |

### 1.3 技术选型评估

实际采用 React + Vite 方案，理由如下：

1. **React 19**：函数组件 + Hooks 模式简洁直观，TypeScript 支持成熟，适合中小型交互应用
2. **Vite**：开发体验极佳，冷启动和热更新速度快于 webpack
3. **Tailwind CSS**：Utility-first 方式与动态样式需求高度契合，无需管理大量 CSS 文件
4. **shadcn/ui**：基于 Radix UI 的无头组件，可完全自定义样式，符合项目独特视觉需求
5. **Web Speech API**：免费、无需后端，但需注意兼容性降级处理

---

## 二、项目结构设计

```
word-land/
├── app/                           # 前端应用目录
│   ├── public/assets/             # 静态资源
│   │   ├── fruits/                # 水果单词图片
│   │   ├── game/                  # 打地鼠游戏素材
│   │   ├── food/                  # 宠物食物图片
│   │   ├── pets/                  # 宠物图片
│   │   └── *.png / *.jpg          # 场景背景图
│   │
│   ├── src/                       # 源码目录
│   │   ├── components/            # 公共组件
│   │   │   ├── ui/                # shadcn/ui 组件（40+）
│   │   │   ├── BottomNav.tsx      # 底部导航栏
│   │   │   ├── GameResult.tsx     # 游戏结算
│   │   │   ├── IslandCard.tsx     # 小岛卡片
│   │   │   ├── IslandExplorer.tsx # 岛屿网格布局
│   │   │   ├── OceanScene.tsx     # Canvas 2D 海洋背景
│   │   │   ├── PetCompanion.tsx   # 浮动宠物伙伴
│   │   │   ├── SpaceScene.tsx     # Three.js 星空背景
│   │   │   ├── StatusBar.tsx      # 顶部状态栏
│   │   │   └── WordCard.tsx       # 单词卡片弹窗
│   │   │
│   │   ├── pages/                 # 页面组件
│   │   │   ├── Home.tsx           # 宇宙首页
│   │   │   ├── LearnPage.tsx      # 单词学习页
│   │   │   ├── GamePage.tsx       # 打地鼠游戏页
│   │   │   ├── OnboardingPage.tsx # 首次引导页
│   │   │   └── PetEstate.tsx      # 宠物庄园页
│   │   │
│   │   ├── data/                  # 静态数据
│   │   │   └── words.json         # 单词数据
│   │   │
│   │   ├── hooks/                 # 自定义 Hooks
│   │   │   └── use-mobile.ts      # 移动设备检测
│   │   │
│   │   ├── lib/                   # 工具函数
│   │   │   └── utils.ts           # cn() 工具（clsx + tailwind-merge）
│   │   │
│   │   ├── App.tsx                # 根组件（路由配置）
│   │   ├── App.css                # App 级样式
│   │   ├── index.css              # 全局样式、CSS 变量、Tailwind directives
│   │   └── main.tsx               # 应用入口
│   │
│   ├── components.json            # shadcn/ui 配置
│   ├── index.html                 # HTML 入口
│   ├── package.json               # 项目依赖
│   ├── vite.config.ts             # Vite 配置
│   ├── tailwind.config.js         # Tailwind 主题扩展
│   ├── postcss.config.js          # PostCSS 配置
│   ├── tsconfig.json              # TypeScript 配置
│   └── eslint.config.js           # ESLint 配置
│
├── docs/                          # 文档目录
│   ├── prd.md                     # 产品需求文档
│   └── architecture.md            # 架构设计文档（本文件）
│
├── AGENTS.md                      # AI 编程助手指南
└── README.md                      # 项目说明
```

---

## 三、文件列表

### 3.1 核心文件清单

| 序号 | 文件路径 | 用途 | 依赖 |
|------|----------|------|------|
| 1 | `app/package.json` | 项目依赖配置 | 无 |
| 2 | `app/vite.config.ts` | Vite 构建配置 | 无 |
| 3 | `app/tsconfig.json` | TypeScript 配置 | 无 |
| 4 | `app/tailwind.config.js` | Tailwind 主题配置 | 无 |
| 5 | `app/postcss.config.js` | PostCSS 配置 | 无 |
| 6 | `app/index.html` | HTML 入口 | 无 |
| 7 | `app/src/main.tsx` | 应用入口 | App.tsx |
| 8 | `app/src/App.tsx` | 根组件 + 路由 | pages/* |
| 9 | `app/src/App.css` | App 级样式 | 无 |
| 10 | `app/src/index.css` | 全局样式 + CSS 变量 | 无 |
| 11 | `app/src/data/words.json` | 单词数据 | 无 |
| 12 | `app/src/lib/utils.ts` | 工具函数 | clsx, tailwind-merge |
| 13 | `app/src/hooks/use-mobile.ts` | 移动设备检测 | 无 |
| 14 | `app/src/components/ui/*` | shadcn/ui 组件 | Radix UI |
| 15 | `app/src/components/BottomNav.tsx` | 底部导航 | lucide-react |
| 16 | `app/src/components/GameResult.tsx` | 游戏结算 | shadcn/ui |
| 17 | `app/src/components/IslandCard.tsx` | 岛屿卡片 | shadcn/ui |
| 18 | `app/src/components/IslandExplorer.tsx` | 岛屿布局 | IslandCard |
| 19 | `app/src/components/OceanScene.tsx` | 海洋背景动画 | Canvas 2D |
| 20 | `app/src/components/PetCompanion.tsx` | 浮动宠物 | lottie-web |
| 21 | `app/src/components/SpaceScene.tsx` | 星空背景 | Three.js |
| 22 | `app/src/components/StatusBar.tsx` | 状态栏 | lucide-react |
| 23 | `app/src/components/WordCard.tsx` | 单词卡片弹窗 | Web Speech API |
| 24 | `app/src/pages/Home.tsx` | 宇宙首页 | IslandExplorer |
| 25 | `app/src/pages/LearnPage.tsx` | 单词学习页 | WordCard, SpaceScene |
| 26 | `app/src/pages/GamePage.tsx` | 打地鼠游戏 | GameResult |
| 27 | `app/src/pages/OnboardingPage.tsx` | 首次引导 | OceanScene |
| 28 | `app/src/pages/PetEstate.tsx` | 宠物庄园 | PetCompanion |

---

## 四、核心模块设计

### 4.1 路由设计

```tsx
// app/src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/learn/:topicId" element={<LearnPage />} />
        <Route path="/game/:gameType" element={<GamePage />} />
        <Route path="/estate" element={<PetEstate />} />
      </Routes>
    </BrowserRouter>
  )
}
```

**路由跳转逻辑**：
- 应用启动时检查 `localStorage` 是否有用户数据
- 无数据 → 重定向到 `/onboarding`（首次引导）
- 有数据 → 展示 `/`（宇宙首页）

### 4.2 状态管理设计

**无全局状态管理库**，采用 React 内置 Hooks + localStorage 方案。

#### 用户状态（localStorage）

```typescript
// localStorage keys
const STORAGE_KEYS = {
  VISITED: 'word_island_visited',      // boolean
  NICKNAME: 'word_island_nickname',    // string
  PET: 'word_island_pet',              // PetState object
}

// PetState 结构
interface PetState {
  stage: 'baby' | 'teen' | 'adult'
  growthPoints: number
  foods: Record<string, number>
}
```

#### 页面级状态（useState）

```typescript
// 学习页面
const [learnedWords, setLearnedWords] = useState<Set<string>>(new Set())

// 游戏页面
const [gameState, setGameState] = useState<'idle' | 'playing' | 'result'>('idle')
const [score, setScore] = useState(0)
const [timeRemaining, setTimeRemaining] = useState(60)
```

### 4.3 数据模型设计

#### 单词类型（words.json）

```typescript
// app/src/data/words.json

interface Word {
  id: string
  text: string           // 单词文本，如 "apple"
  meaning: string        // 中文释义，如 "苹果"
  topic: string          // 主题，如 "fruit"
  image: string          // 图片路径
  phonicChunks: string[] // 音节拆分，如 ["ap", "ple"]
  exampleSent: string    // 例句
  exampleMeaning: string // 例句翻译
  scenePosition: {       // 场景中的位置
    x: number
    y: number
    scale: number
  }
}
```

#### 主题类型

```typescript
interface Topic {
  id: string
  name: string
  icon: string
  background: string
  unlockCondition: {
    stars?: number
    previousTopic?: string
  }
  words: string[]
}
```

### 4.4 自定义 Hooks 设计

#### useSpeech（语音合成 Hook）

```typescript
// 内联于 WordCard.tsx 和 GamePage.tsx

import { useRef, useCallback } from 'react'

function useSpeech() {
  const synthRef = useRef(window.speechSynthesis)

  const speak = useCallback((text: string, rate: number = 0.85) => {
    const synth = synthRef.current
    synth.cancel() // 清除队列
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = rate
    synth.speak(utterance)
  }, [])

  const stop = useCallback(() => {
    synthRef.current.cancel()
  }, [])

  return { speak, stop }
}
```

---

## 五、关键流程时序图

### 5.1 首次访问流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant A as App.tsx
    participant S as localStorage

    U->>A: 打开应用
    A->>S: 检查 word_island_visited
    S-->>A: 返回 false/空
    A->>U: 重定向到 /onboarding
    U->>A: 完成引导（设置昵称）
    A->>S: 写入 visited + nickname
    A->>U: 跳转宇宙首页 /
```

### 5.2 单词学习流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant L as LearnPage
    participant WC as WordCard
    participant SS as SpeechSynthesis

    U->>L: 点击小岛进入学习页
    L->>L: 加载主题场景（SpaceScene）
    U->>L: 点击场景物品
    L->>WC: 弹出单词卡片
    WC->>SS: 播放单词发音
    SS-->>U: 🔊 "apple"
    U->>WC: 点击"慢速拼读"
    WC->>SS: 按音节朗读（rate: 0.5）
    SS-->>U: 🔊 "ap...ple"
    U->>WC: 点击"我会了"
    WC-->>L: 关闭卡片，标记已学
    L->>U: 显示进度更新
```

### 5.3 打地鼠游戏流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant G as GamePage
    participant SS as SpeechSynthesis
    participant GR as GameResult

    U->>G: 点击"开始闯关"
    G->>G: 初始化单词列表（随机10题）
    G->>G: 开始计时（60秒）
    loop 每道题
        G->>SS: 播放单词发音
        SS-->>U: 🔊 "apple"
        U->>G: 点击图片选项
        alt 正确
            G->>U: ✅ 动画+音效
        else 错误
            G->>U: ❌ 温和提示
        end
    end
    G->>G: 时间结束/题目完成
    G->>GR: 显示结算弹窗
    GR->>U: 星级评价+奖励
```

### 5.4 宠物喂养流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant E as PetEstate
    participant S as localStorage

    U->>E: 进入宠物庄园
    E->>S: 读取 word_island_pet
    S-->>E: 返回宠物数据
    U->>E: 点击"投喂"
    E->>E: 检查食物库存
    alt 有食物
        E->>S: 更新宠物状态
        E->>U: 播放进食动画
        alt 成长点达标
            E->>U: 🎉 进化动画
        end
    else 无食物
        E->>U: 提示"去游戏获取食物"
    end
```

---

## 六、依赖包列表

### 6.1 生产依赖

| 包名 | 版本 | 用途 |
|------|------|------|
| react | ^19.0.0 | React 核心 |
| react-dom | ^19.0.0 | React DOM 渲染 |
| react-router-dom | ^7.0.0 | 路由管理 |
| tailwindcss | ^3.4.19 | CSS 工具类框架 |
| @radix-ui/* | 最新版 | 无头 UI 组件基座（shadcn/ui 依赖） |
| lucide-react | 最新版 | 图标库 |
| three | 最新版 | 3D 渲染（星空场景） |
| @types/three | 最新版 | Three.js 类型定义 |
| lottie-web | 最新版 | Lottie 动画播放 |
| recharts | 最新版 | 图表组件 |
| react-hook-form | 最新版 | 表单管理 |
| zod | 最新版 | 数据校验 |
| next-themes | 最新版 | 主题/暗色模式 |
| class-variance-authority | 最新版 | 组件变体管理 |
| clsx | 最新版 | 条件类名合并 |
| tailwind-merge | 最新版 | Tailwind 类名冲突解决 |

### 6.2 开发依赖

| 包名 | 版本 | 用途 |
|------|------|------|
| vite | ^7.2.4 | 构建工具 |
| @vitejs/plugin-react | 最新版 | React Fast Refresh |
| typescript | ^5.9.0 | TypeScript |
| @types/react | 最新版 | React 类型定义 |
| @types/react-dom | 最新版 | React DOM 类型定义 |
| eslint | 最新版 | 代码检查 |
| @typescript-eslint/* | 最新版 | TypeScript ESLint 规则 |
| eslint-plugin-react-hooks | 最新版 | React Hooks 规则 |
| eslint-plugin-react-refresh | 最新版 | React Refresh 规则 |

---

## 七、共享知识/约定

### 7.1 命名规范

- **文件夹**: kebab-case (如 `word-card/`)
- **React 组件**: PascalCase (如 `WordCard.tsx`)
- **TS 文件**: camelCase (如 `useSpeech.ts`)
- **类型/接口**: PascalCase (如 `Word`, `PetState`)
- **常量**: UPPER_SNAKE_CASE (如 `STORAGE_PREFIX`)
- **CSS 类名**: Tailwind utility classes 为主

### 7.2 组件约定

1. 全部使用函数组件 + Hooks
2. Props 使用 TypeScript 接口定义
3. 事件处理使用 `useCallback` 缓存
4. 动态样式优先使用内联 `style`，静态样式用 Tailwind
5. 图片统一设置 `draggable={false}`

### 7.3 样式约定

```css
/* 核心配色（index.css CSS 变量） */
--background: 222 47% 11%     /* 深蓝背景 */
--primary: 45 100% 50%        /* 金色强调 #FFCC00 */
--accent: 174 55% 55%         /* 青绿色 #4ECDC4 */

/* 字体 */
font-family: 'Nunito', 'Quicksand', sans-serif

/* 圆角 */
border-radius: 16px  /* 卡片 */
border-radius: 8px   /* 按钮 */
```

---

## 八、待明确事项

| 序号 | 问题 | 建议 | 紧急程度 |
|------|------|------|----------|
| 1 | 宠物 Lottie 动画来源 | 使用 LottieFiles 免费资源或自行制作 | 中 |
| 2 | 单词发音音频方案 | Web Speech API 实时合成，或预录本地音频 | 中 |
| 3 | 水果图片素材来源 | 使用免费图标库如 Flaticon，或自行设计 | 低 |
| 4 | 新主题岛屿内容 | 动物、交通等主题单词和场景图 | 中 |
| 5 | 游戏时长和题数 | 10题/局，每题8秒，共80秒 | 低 |
| 6 | 宠物进化所需食物数 | 每阶段5份，共15份进化完成 | 低 |
| 7 | 横竖屏适配策略 | 固定竖屏，PC 居中手机尺寸 | 中 |

---

> **下一步**：如需新增功能，请参考 `AGENTS.md` 中的扩展建议和开发约定。

---

## 九、文档变更记录

| 版本 | 日期 | 变更内容 | 作者 |
|------|------|----------|------|
| v1.0 | 2026-05-11 | 初始版本，Taro+Vue3 架构设计 | 高见远（Gao） |
| v2.0 | 2026-05-12 | 更新为 React+Vite 架构，匹配实际实现 | 高见远（Gao） |
