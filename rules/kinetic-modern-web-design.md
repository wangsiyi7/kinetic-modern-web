---
trigger: always_on
description: "在生成网页、教育科普演示、数据/概念可视化或强交互界面时，自动识别并应用现代动态网页设计系统与 Google Modern Web Guidance 核心规范，杜绝机械套模板。"
---

# 现代动态网页与交互可视化全局准则

## 1. 自动识别与触发规则（重点覆盖教育、可视化与交互性）

当用户的提示词涉及以下任意一类需求时，**必须自动触发识别**，优先激活并参考 `~/.gemini/config/skills/kinetic-modern-web/SKILL.md`（及其本地 `scripts/mwg.ps1` / `references/` 规范）：

1. **网页与前端生成 / 改版 / 美化**：创建或重构 HTML/CSS/JS、React、Vue、Next/Vite 页面、落地页、仪表盘、专题页或 Web 应用。
2. **教育与科普内容**：教学演示、交互式课件、知识点图解、算法/数学/物理/工程原理讲解、步骤拆解与动态演进演示（即便用户未显式提及“写网页”或“HTML/CSS”）。
3. **可视化与交互体验**：数据可视化、系统架构图、交互式 SVG 原理图、可调参数实验台、Canvas/Three.js 3D 展示或滚屏叙事（Scrollytelling）。

> **协同边界**：若任务已有专用科学 3D 侧边栏查看器（如生物分子结构查看器），优先使用对应侧边栏工具；若仅在对话内输出轻量交互微件（`generative_ui`），同样应沿用本规则中的色彩深度、排版比例与交互清晰度标准。

## 2. 现代动态网页设计系统与 Google 平台核心精髓

- **原生浏览器能力优先（Modern Web Guidance 1.0 精髓）**：用现代 Web 平台原生特性替代冗余旧式 JS Hack——`document.startViewTransition?.()` 处理状态切换，CSS `animation-timeline: scroll()/view()` 驱动合成器动效，`<dialog closedby="any">` 与 `popover="auto"` + CSS Anchor Positioning 实现顶层浮层，`@starting-style` + `transition-behavior: allow-discrete` 处理入场/退场，`interpolate-size: allow-keywords` / `details::details-content` 实现固有尺寸过渡，`@container` 与 `subgrid` 构建自适应网格，`:has()` 驱动纯 CSS 状态联动，表单使用 `field-sizing: content`、`:user-invalid` 与中文输入法安全判断（`!e.isComposing && e.keyCode !== 229`）。所有渐进特性均须使用 `@supports` 与 `@media (prefers-reduced-motion: reduce)` 妥善保护。
- **反呆滞视觉与色彩深度**：严禁平涂 `#FFFFFF` 纯白底配 `#000000` 纯黑字。使用三层感知均匀 `oklch()` 表面明度阶梯（画布 / 表面 / 抬升层）、`color-mix()` 镜面发丝边框与柔和环境氛围；使用 `clamp()` 流式字阶、`text-wrap: balance/pretty`、`66ch` 舒适行宽与 `tabular-nums` 等宽数字；满足对比度底线（正文 `>= 4.5:1`，大标题/控件 `>= 3:1`）；界面 Chrome 区域零 Emoji，统一采用 `1.5px` 描边内联 `<svg>` 或 `01 / 02` 编号索引。

## 3. 拒绝机械套模板，灵活内化与语境原创

- **严禁整页照搬样板**：`starter-bento-demo.html` 与预设色板仅用于展示底层 Token 与机制原理，**绝不可完整套用或简单换皮复制**；不得在不同项目中重复输出千篇一律的三等分卡片或固定 Bento 结构。
- **按主题语境灵活创作**：结合内容领域、目标受众与信息密度，自主推导最契合的色彩极性、色相倾向、字体搭配、空间拓扑（非对称 Bento、粘性滚屏叙事、编辑型索引栏或自由交互画布）与动效节奏。
- **教育与可视化任务以“可把玩的因果机制”为核心**：将抽象概念转化为可操作滑块、分步状态推演、联动高亮原理图或实时曲线，让动效与视觉层级直接服务于“理解与探索”，而非无意义的装饰炫技。
