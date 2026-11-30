# 旧范式 -> 现代原生 API 替换对照表（`legacy-scan` 与视觉升级）

新建界面或重构既有前端仓库时参考此表。请严格遵守 `keepWhen` 兼容守卫，切勿误删用于渐进降级的 `@supports` 或事件兜底代码。

| 领域 | 旧式实现 / 呆滞 AI 模式 | 现代原生平台与动效替换方案 | `keepWhen` / 兼容守卫 |
| :--- | :--- | :--- | :--- |
| **画布与色彩** | `#ffffff` 纯白底 + `#000000` 纯黑字、硬编码 Hex 灰阶 | 3 层 `oklch()` 表面 + `light-dark()` + `color-mix()` 发丝边框 + 微弱 SVG 噪点 | 仅在目标环境包含旧版嵌入式 WebView（<2022）时保留 sRGB Hex 降级 |
| **模态对话框** | `<div class="modal">` + 手动焦点陷阱 + `z-index: 9999` + body `overflow: hidden` | 原生 `<dialog closedby="any">` + `.showModal()`（或 `commandfor`/`command`）+ `@starting-style` + `::backdrop` | 为不支持 `closedby="any"` 的浏览器保留点击遮罩关闭监听；缺失 `'commandForElement'` 时保留 `showModal()` 监听 |
| **提示气泡与菜单** | 为简单锚定菜单引入整套 Popper/Floating-UI JS | HTML `popover="auto"` + CSS Anchor Positioning（`anchor-name`、`position-area`、`position-try-fallbacks`） | 将锚点定位规则包裹在 `@supports (position-anchor: --x)` 内 |
| **手风琴 / 折叠面板** | `max-height: 9999px` CSS Hack 或 JS 读取 `scrollHeight` 行内高度 | `:root { interpolate-size: allow-keywords; }` + `details::details-content` 或 `grid-template-rows: 0fr -> 1fr` | 将 `::details-content` 动画置于 `@supports (interpolate-size: allow-keywords)` 内，或保留 `0fr -> 1fr` 方案 |
| **自适应文本框** | 每次 `input` 事件重置 `el.style.height = 'auto'` 并读 `scrollHeight`（拖垮 INP） | 原生 `field-sizing: content` 配合 `min-block-size` 与 `max-block-size` | 仅在 `@supports not (field-sizing: content)` 时保留 JS 降级 |
| **回车提交** | `if (e.key === 'Enter') submit()`（会打断中文拼音输入法选词！） | `if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229)` | 所有文本输入框与聊天框强制遵守 |
| **表单校验状态** | `input:invalid { border-color: red; }`（页面刚打开就全红报错） | `input:user-invalid` + `aria-describedby` 在用户交互后提示 | 始终优先使用 `:user-invalid` |
| **滚动显隐与进度条** | `window.addEventListener('scroll', () => getBoundingClientRect())` | CSS `animation-timeline: view()` 与 `scroll()`（包裹在 `@supports` + `prefers-reduced-motion: no-preference` 内） | `@supports` 外对进度条默认 `display: none`；仅当触发 JS 状态机时保留轻量 `IntersectionObserver` |
| **选项卡 / 筛选切换** | DOM 生硬瞬切或引入重型动画库 | `document.startViewTransition(() => updateDOM())` + `view-transition-name` | 先判断 `if (!document.startViewTransition)` 与 `prefers-reduced-motion` |
| **页面网格结构** | 通篇重复三等分卡片行（`repeat(3, 1fr)`） | 非对称 12 列 Bento Grid（`span 7 / span 5`、`.bento-subgrid`）+ `@container` + `.scrolly-split` / `.editorial-rail` | `860px` 以下视口优雅折叠为单列 |
| **UI 图标** | 标题和卡片里散落装饰性 Emoji | 清晰的 `1.5px` 描边内联 `<svg>` 原理图 + `01 / 02` 等宽索引标记 | 界面 Chrome 区域零例外 |
