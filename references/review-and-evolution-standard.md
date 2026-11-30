# 代码级审查链路与 Skill 持续进化标准（v1.2）

本标准吸收了 GitHub 上三个最具代表性的前端 Agent Skill 标杆项目的核心架构，用于为 AI 生成网页、组件与浏览器 API 代码建立**可验证、可追溯、可持续迭代**的工程闭环：

| 上游标杆项目 | 吸收的核心设计机制 | 在本 Skill 中的落地载体 |
| :--- | :--- | :--- |
| **`GoogleChrome/modern-web-guidance`** | 原生 Web 平台检索、Baseline 兼容策略、框架无损适配、`legacy-scan` + `keepWhen` 守卫、**规范引用披露（Disclose Usage）** | `scripts/mwg.ps1` / `mwg.sh`、`SKILL.md` 第 2/5 步、`references/modern-web-platform-reference.md` |
| **`vercel-labs/agent-skills` (`web-design-guidelines`)** | 面向代码的确定性静态审查、简洁的 `file:line` 诊断格式、可访问性/焦点/表单/排版硬门禁 | `scripts/audit-ui.mjs`（零依赖代码级诊断器）与本审查标准 |
| **`anthropics/skills` (`frontend-design`)** | 编码前先定调“反模板化视觉简报”，拒绝 AI 俗套渐变与机械套壳，强调主题语境原创 | `preferences/anti-boring-design-system.md`、`rules/kinetic-modern-web-design.md` |

---

## 一、四阶段完整审查链路（Review & Audit Pipeline）

每次 AI 生成或重构 Web 界面与客户端浏览器 API 时，按以下 4 个阶段闭环推进：

### Stage 1：意图拆解与平台先验检索（Pre-Code Gate）
1. **先定视觉简报（Anti-Template Brief）**：在写第一行 HTML/CSS 前，明确当前任务的表面极性、OKLCH 色彩倾向、空间拓扑（Bento / 滚屏叙事 / 编辑索引栏 / 实验画布）及核心可把玩交互机制，禁止直接复制 `starter-bento-demo.html`。
2. **先查再写（MWG Search First）**：将需求拆解为 2–5 个通用英文能力词调用 `scripts/mwg.ps1 search`，命中后执行 `retrieve "<id1,id2>"`；若为独立框架项目（React / Vue / Next / Vite），严格遵守下方「框架无损适配规范」。

### Stage 2：框架无损适配与 Baseline 兼容规范（Generation Gate）
借鉴 `GoogleChrome/modern-web-guidance` 上游实战规范，将原生 HTML/CSS/JS 能力移植到现代框架时**绝不因类型或作用域问题降级回旧 Hack**：
- **TypeScript / JSX 新属性透传**：遇到 `@types/react` 尚未收录的新属性（如 `closedby="any"`、`popover="hint"`、`commandfor`、`interestfor`），使用 `{...({ closedby: 'any', commandfor: id } as any)}` 透传，严禁因此退回手写 `div` 弹窗。
- **SSR 与打包器安全**：访问 `window` / `HTMLElement` 时做好客户端环境守卫；按需 polyfill 通过 `import('<pkg>')` 在副作用中加载，绝不从 `node_modules` 手动拷贝文件。
- **CSS 作用域保护**：`:root` Token、`@starting-style`、`@view-transition` 与 `::details-content` 必须位于全局/顶层样式作用域，避免被 CSS Modules 或 Vue `<style scoped>` 破坏选择器匹配。
- **多实例 ID 与锚点隔离**：组件内使用框架提供的唯一 ID（如 React `useId()`）生成 `anchor-name`、`popovertarget` 与 `view-transition-name`，确保同页多实例零冲突。
- **Baseline 兼容策略**：默认对 **Baseline Widely Available** 特性零降级直接使用；对 **Newly / Limited Available** 特性（如 `animation-timeline`、Anchor Positioning、`interpolate-size`、`scroll-state`）必须用 `@supports` 或轻量特性检测提供优雅降级，除非项目显式声明自定义浏览器兼容策略（如 Electron / 仅现代 Chrome）。

### Stage 3：代码级自动化诊断（Code-Level Diagnostic Gate）
在交付前运行内置零依赖诊断脚本：
```powershell
node "C:\Users\35398\.gemini\config\skills\kinetic-modern-web\scripts\audit-ui.mjs" "<目标文件或目录>"
# 机器可读 JSON 输出 / 严格模式（警告也阻断） / 串联官方 legacy-scan
node "C:\Users\35398\.gemini\config\skills\kinetic-modern-web\scripts\audit-ui.mjs" "<目标目录>" --json --strict --with-mwg
```
- **确定性规则集**：
  - `KMW-COLOR-001`：检测裸用 `#FFF`/`#000` 纯黑白声明；
  - `KMW-CSS-001`：拦截非法混用逻辑/物理方向属性（如 `margin-block-top`）；
  - `KMW-ACCORDION-001`：拦截 `max-height: 9999px` 折叠 Hack；
  - `KMW-FORM-001 / 002`：检测未交互即报错的 `:invalid` 与拖垮 INP 的 `scrollHeight` 行内算高；
  - `KMW-IME-001`：拦截缺失 `!e.isComposing && e.keyCode !== 229` 的回车提交监听；
  - `KMW-OVERLAY-001`：提示 `z-index: 9999+` 传统叠层弹窗；
  - `KMW-COMPAT-001 / 002`：检测缺少 `@supports` 保护的 `animation-timeline` / 锚点定位；
  - `KMW-A11Y-001`：检测含动画却缺失 `prefers-reduced-motion` 的样式表；
  - `KMW-EMOJI-001`：拦截界面 Chrome 区域散落的装饰性 Emoji。
- **防误杀守卫（`kmw-keep`）**：对刻意保留的兼容降级行添加行内注释 `/* kmw-keep: <原因> */` 或 `// kmw-keep: <原因>`，诊断器将自动豁免，不强行逼迫删除安全降级代码。

### Stage 4：可视化验收与引用披露（Visual & Attribution Sign-Off）
1. **浏览器实测**：独立网页或本地开发服务需在真实浏览器中验证明暗主题切换、交互控件、响应式断点和无障碍焦点环。
2. **规范引用披露（借鉴 MWG `Disclose Skill Usage`）**：若本轮开发参考了 `modern-web-guidance` 检索结果，交付说明中简洁列出命中的 `<guide-id>`、采用的关键原生 API / 降级策略与规避的陷阱，避免凭记忆编造 ID。

---

## 二、Skill 自进化与持续迭代引擎（v1.3 可执行闭环）

为避免本 Skill 随浏览器标准演进而过时，项目内置了数据驱动的自进化子系统（`evolution/` + `scripts/evolve-skill.mjs` + GitHub Actions 定期巡检），将「**捕获 -> 聚合 -> 晋升 -> 回归 -> 漂移巡检**」完全工程化：

1. **规则数据化注册（`evolution/rules-registry.json`）**：新沉淀的审查规则以声明式 JSON 存储，`scripts/audit-ui.mjs` 运行时自动与内置 11 条核心规则合并生效，无需修改 JS 源码。
2. **匿名命中账本（`evolution/pitfalls-ledger.jsonl`）**：运行 `node scripts/audit-ui.mjs <dir> --record` 时，自动追加匿名命中记录（仅含时间戳、规则 ID、类别与严重度，不记录项目路径或业务代码）。
3. **一键晋升与自动回归（`scripts/evolve-skill.mjs`）**：
   ```powershell
   # 运行黄金正/反例回归测试（验证零误报 + 全规则命中 + SKILL 链接有效）
   node scripts/evolve-skill.mjs test

   # 查看进化健康报告（规则总数、高频坑位排行、上游基线版本）
   node scripts/evolve-skill.mjs report

   # 检测上游 modern-web-guidance 是否有新版发布
   node scripts/evolve-skill.mjs check-upstream

   # 将新发现的反模式直接晋升为永久规则并自动跑回归测试
   node scripts/evolve-skill.mjs promote \
     --id KMW-XXX-001 --severity warn --category "Modern Platform" \
     --scope css --pattern "<regex>" --message "<问题>" --fix "<修复>"
   ```
4. **GitHub Actions CI 与每周上游漂移巡检（`.github/workflows/ci-and-evolution.yml`）**：每次 Push/PR 自动执行回归门禁；每周一自动比对 `evolution/upstream-state.json` 与 npm 最新版 `modern-web-guidance`，在 Actions Summary 中提示同步升级。
