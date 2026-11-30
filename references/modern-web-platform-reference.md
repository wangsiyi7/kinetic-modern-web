# Modern Web Guidance 1.0 离线核心参考手册

本手册提炼了 `GoogleChrome/modern-web-guidance`（v1.0，对齐 Web Baseline）的高频原生平台模式，供离线环境或 CLI 不可用时查阅。开发时优先采用原生 HTML/CSS 能力替代旧式 JS Hack，并按需添加 `@supports` 渐进增强保护。

---

## 1. View Transitions（丝滑状态与页面形变）

- **同文档 UI 状态过渡**（选项卡、筛选、主题切换、Bento 卡片展开）：
  ```js
  function transitionUI(mutateDom) {
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      mutateDom();
      return;
    }
    document.startViewTransition(() => mutateDom());
  }
  ```
- **共享元素形变**：在 DOM 变更前后为对应元素分配唯一的 `view-transition-name`。切勿让同一时刻渲染的两个元素拥有相同的 `view-transition-name`。
- **跨文档 MPA 导航过渡**：
  ```css
  @view-transition { navigation: auto; }
  ```

---

## 2. CSS 滚动驱动动画（合成器线程运行、零主线程开销）

务必将滚动进度条与入场动画放入 `@supports` 与 `@media (prefers-reduced-motion: no-preference)` 保护中，防止不支持的引擎显示满宽静止条或一直保持 `opacity: 0`：

```css
.scroll-progress-bar {
  display: none;
}

@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    .scroll-progress-bar {
      display: block;
      transform-origin: 0 50%;
      animation: grow-x linear both;
      animation-timeline: scroll(root block);
    }
  }
}

@keyframes grow-x {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal-on-scroll {
      animation: enter-stage cubic-bezier(0.16, 1, 0.3, 1) both;
      animation-timeline: view();
      animation-range: entry 8% cover 28%;
    }
  }
}

@keyframes enter-stage {
  from { opacity: 0; transform: translateY(18px) scale(0.985); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
```

---

## 3. 固有尺寸动画（`interpolate-size`、`::details-content` 与 Grid 降级）

彻底取代 `max-height: 9999px` 技巧和 `scrollHeight` 轮询。对于原生 `<details>` 折叠面板，应在 `@supports (interpolate-size: allow-keywords)` 内针对 `::details-content` 伪元素做过渡，保证旧浏览器仍可正常展开且不会隐藏内容：

```css
:root {
  interpolate-size: allow-keywords;
}

@supports (interpolate-size: allow-keywords) {
  details.spec-drawer::details-content {
    overflow: clip;
    block-size: 0;
    opacity: 0;
    transition:
      block-size 320ms cubic-bezier(0.16, 1, 0.3, 1),
      opacity 220ms ease,
      content-visibility 320ms allow-discrete;
  }

  details.spec-drawer[open]::details-content {
    block-size: auto;
    opacity: 1;
  }
}
```

*通用降级方案*：对于非 `<details>` 的自定义折叠面板，或需严格跨引擎一致动画时，用 Grid 容器从 `grid-template-rows: 0fr` 过渡到 `1fr`（内部子元素设置 `min-height: 0; overflow: clip;`）。

---

## 4. 原生浮层、Invoker Commands 与锚点定位

### 带入场/退场过渡的无障碍模态 `<dialog>`
```html
<button type="button" commandfor="arch-modal" command="show-modal" data-open-dialog="arch-modal">Inspect Node</button>
<dialog id="arch-modal" closedby="any" class="kinetic-dialog">
  <form method="dialog"><button type="submit" aria-label="关闭">关闭</button></form>
  <div class="dialog-body">...</div>
</dialog>
```
*Invoker Commands 说明*：原生 `commandfor` / `command="show-modal"`（以及 `close`、`show-popover`、`toggle-popover`）可在支持的浏览器中免去样板点击监听；当 `'commandForElement' in HTMLButtonElement.prototype` 为 false 时保留轻量 JS 降级监听即可。

```css
.kinetic-dialog {
  opacity: 0;
  transform: translateY(12px) scale(0.97);
  transition:
    opacity 240ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 240ms cubic-bezier(0.16, 1, 0.3, 1),
    overlay 240ms allow-discrete,
    display 240ms allow-discrete;
}
.kinetic-dialog[open] {
  opacity: 1;
  transform: translateY(0) scale(1);
}
@starting-style {
  .kinetic-dialog[open] {
    opacity: 0;
    transform: translateY(12px) scale(0.97);
  }
}
```

### 声明式 Popover + CSS Anchor Positioning
```html
<button popovertarget="latency-tip" class="anchor-btn">P99 遥测</button>
<div id="latency-tip" popover="auto" class="anchored-tip">14.2 ms · 零丢帧</div>
```
```css
.anchor-btn { anchor-name: --telemetry-btn; }
.anchored-tip { margin: 0; inset: auto; }
@supports (position-anchor: --telemetry-btn) {
  .anchored-tip {
    position-anchor: --telemetry-btn;
    position-area: block-end span-inline-end;
    margin-block-start: 8px;
    position-try-fallbacks: flip-block, flip-inline;
  }
}
```

---

## 5. 现代布局：`@container`、`scroll-state()`、`subgrid`、`:has()` 与文本折行

- **容器查询**：在 Bento 槽位上设置 `container-type: inline-size`，使组件依据自身列宽自适应（`@container (min-width: 440px)`），而非仅依赖视口宽度。
- **滚动状态容器查询**：当吸顶元素进入粘滞状态时自动调整样式，并用 `@supports` 保护：
  ```css
  .sticky-stage {
    position: sticky;
    top: 1.5rem;
    container-type: scroll-state;
  }
  @supports (container-type: scroll-state) {
    @container scroll-state(stuck: top) {
      .sticky-stage > .stage-frame {
        border-color: var(--s-border-strong);
      }
    }
  }
  ```
- **CSS Subgrid**：在相邻卡片使用 `grid-template-rows: subgrid; grid-row: span 3;`，让标题、交互画布和底部指标水平对齐。
- **关系选择器 `:has()`**：纯 CSS 驱动原理图高亮与筛选态（如 `.topology:has([data-node="l2"]:hover) [data-edge="l2"] { opacity: 1; }`）。
- **排版打磨**：标题启用 `text-wrap: balance`，正文启用 `text-wrap: pretty`。

---

## 6. 色彩与主题架构（`oklch`、`color-mix`、`light-dark`）

- 使用 `color-scheme: dark light` 与 `light-dark(lightValue, darkValue)` 统一定义语义 Token，避免在媒体查询中重复整份 `:root`。
- 通过 `color-mix(in oklch, var(--s-accent) 24%, transparent)` 或相对颜色语法 `oklch(from var(--s-accent) calc(l + 0.12) c h)` 动态派生悬浮态、激活态与半透明边框色。

---

## 7. 表单、自适应控件与中文输入法安全

- **自动增高 `<textarea>`**：使用 `field-sizing: content; min-block-size: 3rem; max-block-size: 15rem;`，取代会在每次按键触发重排的 `scrollHeight` 计算。
- **交互后校验**：使用 `:user-invalid` 和 `:user-valid` 替代 `:invalid`，避免未填写的必填项在首屏加载时就泛红报错。
- **防 IME 误提交**：在聊天框、搜索框监听回车提交时，必须检查 `!event.isComposing && event.keyCode !== 229`，防止中文/日文/韩文拼音选词确认时意外发出请求。

---

## 8. 性能与核心网页指标（INP / LCP）

- **长任务让出主线程**：超过 `50ms` 的客户端循环使用 `await scheduler?.yield?.()` 分片（降级：`await new Promise(r => setTimeout(r, 0))`）。
- **屏外渲染延迟**：深层长页面区块设置 `content-visibility: auto; contain-intrinsic-size: auto 480px;`。
- **LCP 纪律**：主视觉图片或 Canvas 海报设置 `fetchpriority="high"` 与明确的 `aspect-ratio`，保证 CLS 为 `0`。
