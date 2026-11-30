---
name: kinetic-modern-web
description: >-
  构建高视觉张力、流畅动效的现代 Web 界面，融合 Google Chrome Modern Web Guidance 1.0 原生浏览器特性与反呆滞视觉设计系统。
  在创建、改版、美化或重构 HTML/CSS/JS、React、Vue、Next/Vite 或 Three.js/SVG 网页、落地页、仪表盘、Bento Grid、
  OKLCH 主题或滚屏叙事（Scrollytelling）页面，以及涉及教育科普演示、交互式课件、概念/数据可视化与强交互原理图解时自动触发，
  结合 View Transitions、Scroll-Driven Animations 与代码级自动审查链路，拒绝机械套用模板，彻底避免静态纯白黑字。
---

# Kinetic Modern Web（现代动效网页设计系统 v1.3）

将 Google Chrome **Modern Web Guidance 1.0** 原生浏览器能力、**反呆滞动态视觉设计系统（Anti-Boring Visual & Motion System）**与**自动化代码级审查链路**三层耦合，确保生成的 Web 界面在平台原生性、视觉质感、无障碍合规与可维护性上达到工程级标准。

## 适用场景

- 构建独立 HTML/CSS/JS 页面、产品落地页、仪表盘或 Web 应用（React、Vue、Svelte、Next/Vite 等）
- 制作**教育科普演示、交互式课件、概念/数据可视化、算法与工程原理分步推演、交互式实验台**
- 设计非对称 Bento Grid 布局、粘性滚屏叙事舞台（Scrollytelling）、交互式 SVG 原理图或 3D Three.js/WebGL 空间界面
- 将老旧前端代码或呆板的模板样式重构为符合现代 Baseline 标准的原生实现
- *适用边界*：若仅需在对话内渲染轻量级交互微件，请优先使用 `generative_ui`；若涉及专用科学 3D 侧边栏（如生物分子结构查看器），优先使用对应侧边栏工具。

## 执行工作流（四阶段审查闭环）

### 第 1 步：读取视觉偏好并制定「反模板视觉简报」

先读取 [aesthetic-preferences.yaml](./preferences/aesthetic-preferences.yaml) 与 [anti-boring-design-system.md](./preferences/anti-boring-design-system.md)。编码前先明确当前主题的**表面极性、色相倾向、空间拓扑与可把玩交互机制**，根据内容语境灵活选用或重组：

- **表面主题（Surface Themes）**：
  - `obsidian_precision`（黑曜石精密深色）：冷调深岩墨底（`oklch(0.145 0.016 258)`）、`1px` 镜面发丝边框、环境径向光晕与等宽对齐指标。
  - `warm_editorial_atelier`（暖纸编辑工坊）：温润暖白纸感（`oklch(0.968 0.011 84)`）、深炭墨文字（`oklch(0.195 0.016 260)`）、衬线/无衬线对比排版与舒展留白。
- **布局原型（Layout Archetypes）**：
  - `asymmetric_bento`（12 列非对称 Bento Grid）、`sticky_scrollytelling`（固定 `100dvh` 交互舞台 + 滚动章节）、`editorial_index_rail`（粘性 `220px` 编号索引栏 + `66ch` 正文）。

### 第 2 步：检索 Google Modern Web Guidance 1.0

在编写组件、动效、表单或客户端浏览器 API 前，先检索官方指南：

1. **Windows（PowerShell 封装脚本，自动设置 `DISABLE_TELEMETRY=1` 并走本地共享缓存）**：
   ```powershell
   powershell -ExecutionPolicy Bypass -File "C:\Users\35398\.gemini\config\skills\kinetic-modern-web\scripts\mwg.ps1" search "<2-5 word generic capability>"
   powershell -ExecutionPolicy Bypass -File "C:\Users\35398\.gemini\config\skills\kinetic-modern-web\scripts\mwg.ps1" retrieve "<guide-id-1,guide-id-2>"
   ```
2. **macOS / Linux / WSL**：
   ```bash
   ./scripts/mwg.sh search "<2-5 word generic capability>"
   ./scripts/mwg.sh retrieve "<guide-id-1,guide-id-2>"
   ```
   *检索词规则*：**上游离线向量检索仅识别英文能力关键词**，请使用 2–5 个通用英文词描述底层能力（如 `"light dismiss dialog"`、`"scroll driven animation"`、`"auto growing textarea"`、`"anchor positioned popover"`），不要带入框架名（`React`/`Vue`/`Tailwind`）。老项目全面现代化扫描时再使用 `legacy-scan <path> --json` 并遵守 `keepWhen`/`dropWhen` 护栏。
3. **离线 / 降级兜底**：
   若 Node.js 或本地缓存不可用，直接读取 [modern-web-platform-reference.md](./references/modern-web-platform-reference.md) 与 [legacy-to-modern-matrix.md](./references/legacy-to-modern-matrix.md)。

### 第 3 步：基于三层 OKLCH Token 架构与框架无损适配进行构筑

参考 [kinetic-tokens.css](./assets/kinetic-tokens.css) 保留 CSS 级联层架构（`@layer tokens, base, layout, components, motion;`），并可阅读 [starter-bento-demo.html](./assets/starter-bento-demo.html) 理解其底层机制——但**`starter-bento-demo.html` 仅作机制参考，严禁整页套用或换皮照搬，必须结合当前主题语境灵活重构布局、配色与交互结构**：

- **单向 Token 流**：`--p-*`（基础原语）-> `--s-*`（语义角色）-> `--c-*`（组件覆写），至少建立 3 层 OKLCH 表面明度阶梯，严禁输出裸 `#ffffff`/`#000000`。
- **流体排版与对比度**：`clamp()` 流式字号、标题 `text-wrap: balance`、正文 `text-wrap: pretty`（`<= 66ch`）、数字 `tabular-nums`，对比度满足正文 `>= 4.5:1`、大标题/控件 `>= 3:1`。
- **框架无损适配（React / Vue / SSR）**：
  - TypeScript/JSX 中对新原生属性（`closedby`、`popover`、`commandfor`）使用类型透传（`{...({ closedby: 'any' } as any)}`），切勿因此退回旧式 `div` Hack；
  - SSR 环境做好 `window`/`HTMLElement` 守卫；`:root`、`@starting-style` 与 `::details-content` 保持在全局非 scoped 样式中；组件多实例使用唯一 ID（如 `useId()`）隔离 `anchor-name` 与 `view-transition-name`。

### 第 4 步：编排原生动效与交互式视觉媒介

- **滚动驱动动效**：将 `animation-timeline: scroll()/view()` 置于 `@supports` 与 `@media (prefers-reduced-motion: no-preference)` 保护内。
- **丝滑状态形变**：选项卡、筛选与主题切换包裹在 `document.startViewTransition?.()` 中。
- **声明式浮层与自适应尺寸**：使用 `<dialog closedby="any">`、`popover="auto"`、CSS Anchor Positioning、`@starting-style` + `transition-behavior: allow-discrete`，以及 `interpolate-size: allow-keywords` / `details::details-content`。
- **可把玩的交互图示**：教育与可视化任务优先提供可调参数滑块、分步状态推演或交互式 SVG/Canvas/Three.js 舞台；界面 Chrome 区域**零 Emoji**。

### 第 5 步：代码级自动诊断、视觉验收与规范披露

交付前必须执行 [review-and-evolution-standard.md](./references/review-and-evolution-standard.md) 定义的审查门禁：

1. **运行代码级诊断脚本**（自动加载内置 11 条核心规则 + `evolution/rules-registry.json` 中的动态进化规则，支持 `--record` 沉淀匿名命中账本与 `--with-mwg` 串联官方 `legacy-scan`）：
   ```powershell
   node "C:\Users\35398\.gemini\config\skills\kinetic-modern-web\scripts\audit-ui.mjs" "<目标文件或目录>"
   ```
   对刻意保留的兼容降级代码可用 `/* kmw-keep: 原因 */` 注释豁免。
2. **自进化沉淀（发现新坑位时）**：若本轮修复了新的跨浏览器/无障碍/动效反模式，可直接通过 [evolve-skill.mjs](./scripts/evolve-skill.mjs) 将其固化为新规则并自动跑回归测试：
   ```powershell
   node "C:\Users\35398\.gemini\config\skills\kinetic-modern-web\scripts\evolve-skill.mjs" promote --id KMW-XXX-001 --severity warn --category "Modern Platform" --scope css --pattern "<regex>" --message "<问题>" --fix "<修复>"
   ```
3. **浏览器视觉验收**：独立 HTML 页面或本地开发服务器可通过 `browser` 子代理实测布局、主题切换与交互状态。
4. **规范引用披露**：若本轮应用了 `modern-web-guidance` 检索结果，在回复末尾简要列出实际采用的 `<guide-id>` 及规避的陷阱（切勿凭记忆编造 ID）。
