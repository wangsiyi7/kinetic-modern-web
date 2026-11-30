<div align="center">

<img src="./assets/repo-banner.svg" alt="Kinetic Modern Web v1.2 Banner" width="100%" />

<br />

# Kinetic Modern Web

**融合 Google Chrome Modern Web Guidance 1.0、反呆滞 OKLCH 动态视觉系统与零依赖代码审查门禁的跨平台 Agent Skill**

[![Version](https://img.shields.io/badge/version-1.3.0-0ea5e9?style=flat-square)](./CHANGELOG.md)
[![License](https://img.shields.io/badge/license-MIT-10b981?style=flat-square)](./LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D22-334155?style=flat-square)](#快速开始30-秒接入)
[![Audit Gate](https://img.shields.io/badge/audit--ui.mjs-14%20rules-f59e0b?style=flat-square)](#四阶段代码审查链路)
[![Self-Evolving](https://img.shields.io/badge/evolution-CI%20%2B%20registry-8b5cf6?style=flat-square)](#定制与持续进化闭环)
[![Telemetry](https://img.shields.io/badge/telemetry-disabled-64748b?style=flat-square)](#快速开始30-秒接入)

[快速开始](#快速开始30-秒接入) · [为什么需要它](#为什么需要三层耦合) · [多端 Agent 支持](#多端-ai-编程工具支持) · [四阶段审查链路](#四阶段代码审查链路) · [文件结构与依赖](#核心文件结构与依赖关系) · [持续进化](#定制与持续进化闭环)

</div>

---

## 为什么需要三层耦合？

AI 编程助手生成前端界面时，通常会同时陷入**底层 API 过时**、**审美呆滞套模板**和**交付缺乏确定性检查**三个陷阱。`kinetic-modern-web` 吸收了三个 GitHub 标杆项目的工程精髓，形成完整闭环：

| 痛点维度 | 常见 AI 输出问题 | 本项目的工程解法 | 吸收的上游标杆思想 |
| :--- | :--- | :--- | :--- |
| **01 / 平台能力层** | 用数百行旧式 JS Hack 模拟弹窗、锚点浮层、手风琴和滚动监听，拖垮 INP 且不兼容输入法 | 编码前通过本地共享缓存检索 **Modern Web Guidance 1.0**（208 篇 Baseline 指南），优先使用 `<dialog closedby="any">`、`popover`、Anchor Positioning、`View Transitions`、`animation-timeline`、`interpolate-size` | [`GoogleChrome/modern-web-guidance`](https://github.com/GoogleChrome/modern-web-guidance) |
| **02 / 视觉与交互层** | `#FFFFFF` 纯白底配 `#000000` 纯黑字、三等分卡片堆砌、满屏 Emoji、机械照搬同一套模板 | 三层感知均匀 `oklch()` 材质阶梯、镜面发丝边框、流式 `clamp()` 排版、非对称 Bento / 粘性滚屏 / 编辑索引栏，并强制**语境原创**与教育/可视化场景自动触发 | [`anthropics/skills`](https://github.com/anthropics/skills) (`frontend-design`) |
| **03 / 审查门禁层** | 全靠大模型口头自查，容易漏掉 `@supports` 保护、非法逻辑属性、未防护的中文回车提交等隐患 | 内置零依赖静态诊断器 `scripts/audit-ui.mjs`，以 `file:line` / `--json` 格式执行 11 项确定性检查，支持 `kmw-keep` 豁免与 `--with-mwg` 串联 `legacy-scan` | [`vercel-labs/agent-skills`](https://github.com/vercel-labs/agent-skills) (`web-design-guidelines`) |

---

## 快速开始（30 秒接入）

> [!NOTE]
> 推荐本机安装 **Node.js >= 22** 以启用本地离线 `modern-web-guidance` 向量检索与 `audit-ui.mjs` 诊断脚本；若处于无 Node 环境，Skill 会自动无缝降级至内置的 `references/` 离线核心手册。

### Windows (PowerShell)

```powershell
git clone https://github.com/wangsiyi7/kinetic-modern-web.git
cd kinetic-modern-web

# 一键完成：共享缓存 modern-web-guidance@latest + 安装 Skill + 部署 Antigravity 全局自动触发规则
powershell -ExecutionPolicy Bypass -File .\scripts\localize-and-install.ps1
```

可选：同时为本机全部主流 AI 工具创建目录，并向指定项目注入 Cursor 规则：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\localize-and-install.ps1 -SyncAllAgents -ProjectRoot "D:\your-web-project"
```

### macOS / Linux / WSL

```bash
git clone https://github.com/wangsiyi7/kinetic-modern-web.git
cd kinetic-modern-web
chmod +x ./scripts/localize-and-install.sh ./scripts/mwg.sh
./scripts/localize-and-install.sh
```

> [!TIP]
> **零目录膨胀设计**：`modern-web-guidance@latest` 默认安装于系统共享缓存（Windows 为 `%LOCALAPPDATA%\modern-web-guidance`，macOS/Linux 为 `~/.cache/modern-web-guidance`）并默认开启 `DISABLE_TELEMETRY=1`。Skill 本体目录始终保持轻量化（< 100 KB），同步多端工具不会重复拷贝 `node_modules`。

---

## 多端 AI 编程工具支持

| AI 编程工具 | Skill 安装路径 | 配套规则 / 触发方式 |
| :--- | :--- | :--- |
| **Google Antigravity** | `~/.gemini/config/skills/kinetic-modern-web/` | 自动部署全局规则 `~/.gemini/config/rules/kinetic-modern-web-design.md`（网页、教育科普、可视化、强交互提示词自动触发） |
| **Claude Code** | `~/.claude/skills/kinetic-modern-web/` | 原生识别 `SKILL.md` 渐进式披露 |
| **OpenAI Codex** | `~/.codex/skills/kinetic-modern-web/` | 原生识别 `SKILL.md` 与 `scripts/` |
| **Cursor** | `~/.cursor/skills/kinetic-modern-web/` | 通过 `-ProjectRoot` 注入 `.cursor/rules/kinetic-modern-web.mdc` |
| **Gemini CLI / 通用 `.agents`** | `~/.gemini/skills/` 与 `~/.agents/skills/` | 遵循标准 `SKILL.md` 目录规范 |

---

## 四阶段代码审查链路

```mermaid
flowchart LR
    S1["Stage 1<br/>视觉立意 &amp; MWG 检索"] --> S2["Stage 2<br/>OKLCH 与框架无损生成"]
    S2 --> S3["Stage 3<br/>audit-ui.mjs 代码诊断"]
    S3 --> S4["Stage 4<br/>浏览器验收 &amp; 规范披露"]
    S4 -.->|缺陷沉淀与版本升级| S1
```

### 命令行工作流示例

```powershell
# 1. 检索 Google Modern Web Guidance 1.0（使用 2-5 个通用英文能力词）
powershell -ExecutionPolicy Bypass -File .\scripts\mwg.ps1 search "light dismiss dialog"
powershell -ExecutionPolicy Bypass -File .\scripts\mwg.ps1 retrieve "light-dismiss-a-dialog"

# 2. 对生成的前端文件或目录执行代码级诊断
node .\scripts\audit-ui.mjs .\src

# 3. CI / 严格模式：输出 JSON + 警告阻断 + 串联官方 legacy-scan
node .\scripts\audit-ui.mjs .\src --json --strict --with-mwg
```

示例诊断输出：

```text
[kinetic-modern-web audit] Scanned 2 file(s): 0 error(s), 0 warning(s)
  [PASS] All deterministic code-level checks passed.
```

<details>
<summary><strong>展开查看 <code>scripts/audit-ui.mjs</code> 内置的 11 条确定性审查规则</strong></summary>

| 规则编号 | 级别 | 作用域 | 检测目标与修复建议 |
| :--- | :---: | :--- | :--- |
| `KMW-COLOR-001` | `warn` | CSS / 内联样式 | 拦截裸用 `#fff`/`#000` 或 `rgb(255,255,255)`，引导改用三层 `oklch()` 语义 Token |
| `KMW-CSS-001` | `error` | CSS / 内联样式 | 拦截非法混用逻辑与物理方向属性（如 `margin-block-top`），改为 `-start`/`-end` |
| `KMW-ACCORDION-001` | `warn` | CSS / 内联样式 | 拦截 `max-height: 9999px` 折叠 Hack，改为 `interpolate-size` + `::details-content` 或 `0fr -> 1fr` |
| `KMW-FORM-001` | `warn` | CSS / 内联样式 | 拦截首屏即误报的 `:invalid`，替换为交互后生效的 `:user-invalid` |
| `KMW-FORM-002` | `warn` | JS / TS | 拦截输入事件中读取 `scrollHeight` 算高（损害 INP），改用 `field-sizing: content` |
| `KMW-IME-001` | `error` | JS / TS | 拦截缺失 `!e.isComposing && e.keyCode !== 229` 的回车提交监听，防止打断中文拼音选词 |
| `KMW-OVERLAY-001` | `warn` | CSS / 内联样式 | 提示 `z-index: 9999+` 传统叠层，优先使用原生 Top-Layer `<dialog>` 或 `popover` |
| `KMW-COMPAT-001` | `error` | 文件级 CSS | 拦截未包裹在 `@supports (animation-timeline: ...)` 内的滚动驱动动画 |
| `KMW-COMPAT-002` | `warn` | 文件级 CSS | 提示未包裹在 `@supports` 内的 CSS Anchor Positioning 规则 |
| `KMW-A11Y-001` | `warn` | 文件级 CSS | 提示定义了动效却缺失 `@media (prefers-reduced-motion)` 保护的样式表 |
| `KMW-EMOJI-001` | `warn` | HTML / JSX / Vue / Svelte | 检测界面标记中的装饰性 Emoji，统一改用 `1.5px` 描边内联 `<svg>` 或 `01 / 02` 编号 |

> 对刻意保留的渐进降级代码，可在行尾添加 `/* kmw-keep: 原因 */` 或 `// kmw-keep: 原因` 注释豁免，避免误删安全降级路径。

</details>

---

## 核心文件结构与依赖关系

```text
kinetic-modern-web/
├── SKILL.md                                     # [核心中枢] 通用 Agent Skill 主入口（5 步闭环）
├── README.md / CHANGELOG.md / LICENSE           # 展示文档、版本迭代日志与 MIT 许可
├── rules/
│   └── kinetic-modern-web-design.md             # [全局自动触发层] Antigravity 账号级规则（覆盖网页/教育/可视化/交互）
├── preferences/                                 # [视觉偏好与设计系统层]
│   ├── aesthetic-preferences.yaml               # 单一真值配置（OKLCH 主题、布局原型、对比度底线、中文字体栈）
│   └── anti-boring-design-system.md             # 反纯白黑字、非对称节奏、流式排版与 AI 俗套黑名单
├── references/                                  # [离线手册与审查进化标准层]
│   ├── modern-web-platform-reference.md         # 离线精炼版 Modern Web Guidance 1.0 核心 API 手册
│   ├── legacy-to-modern-matrix.md               # 旧范式 -> 原生 API 替换对照表（含 keepWhen 守卫）
│   └── review-and-evolution-standard.md         # 四阶段审查链路、React/Vue/SSR 无损适配与持续进化标准
├── assets/                                      # [Token 与机制参考层]（严禁整页照搬套壳）
│   ├── kinetic-tokens.css                       # @layer 级联层 + 三层 OKLCH Token + 三大布局原型类
│   ├── starter-bento-demo.html                  # 底层机制演示页（View Transitions / ::details-content / Dialog / SVG）
│   └── repo-banner.svg                          # 仓库顶部矢量架构封面图
├── scripts/                                     # [可执行工具与审查门禁层]
│   ├── mwg.ps1 / mwg.sh                         # 跨平台 CLI 封装（自动禁遥测 + 命中共享缓存）
│   ├── audit-ui.mjs                             # 零依赖代码级静态诊断器（动态加载 evolution/ 规则）
│   ├── evolve-skill.mjs                         # 自进化引擎（test 回归 / report 健康报告 / check-upstream / promote 晋升）
│   └── localize-and-install.ps1 / .sh           # 一键本地化缓存、跨工具同步与全局规则部署
├── evolution/                                   # [数据驱动自进化层]
│   ├── rules-registry.json                      # 声明式动态规则注册表（免改源码扩展审查规则）
│   ├── pitfalls-ledger.jsonl                    # 匿名坑位命中账本（--record 自动追加）
│   ├── upstream-state.json                      # 上游 modern-web-guidance 版本基线状态
│   └── fixtures/                                # 黄金正/反例回归测试样本
├── .github/workflows/
│   └── ci-and-evolution.yml                     # CI 回归门禁 + 每周一上游 Baseline 漂移自动巡检
└── adapters/
    └── cursor-kinetic-modern-web.mdc            # Cursor 项目级规则适配器
```

<details>
<summary><strong>展开查看模块依赖拓扑图（Mermaid）</strong></summary>

```mermaid
flowchart TD
    R["rules/kinetic-modern-web-design.md<br/>全局自动触发规则"] -->|自动识别网页/教育/可视化/交互| S["SKILL.md<br/>核心执行中枢"]
    S -->|第 1 步: 视觉立意| P["preferences/<br/>YAML 配置 + 反呆滞规范"]
    S -->|第 2 步: 平台检索| M["scripts/mwg.ps1 / .sh"]
    M -->|命中共享缓存| C["LOCALAPPDATA/modern-web-guidance<br/>离线 TF.js + 208 篇指南"]
    M -.->|离线兜底| REF["references/<br/>离线平台手册 + 替换对照表"]
    S -->|第 3 步: Token 架构| A["assets/<br/>kinetic-tokens.css + 机制参考页"]
    P -.->|OKLCH 数值强一致| A
    S -->|第 5 步: 代码门禁| AUD["scripts/audit-ui.mjs<br/>file:line 诊断器"]
    AUD -.->|--with-mwg 串联| C
    STD["references/review-and-evolution-standard.md<br/>审查标准 + 进化闭环"] -.->|定义门禁与演进规范| AUD
```

</details>

---

## 定制与持续进化闭环

1. **按团队或个人口味微调审美**：直接修改 [`preferences/aesthetic-preferences.yaml`](./preferences/aesthetic-preferences.yaml) 中的 `default_polarity`（`dark-first` / `warm-paper-first` / `context-adaptive`）、`surface_themes` OKLCH 色值或动效节奏。
2. **数据驱动的自进化引擎**（`evolution/` + `scripts/evolve-skill.mjs` + GitHub Actions CI，详见 [`references/review-and-evolution-standard.md`](./references/review-and-evolution-standard.md)）：
   ```powershell
   # 运行黄金正/反例回归测试（确保零误报 + 全部内置/进化规则准确命中）
   node .\scripts\evolve-skill.mjs test

   # 查看进化健康报告（规则总数、账本高频坑位、上游基线版本）
   node .\scripts\evolve-skill.mjs report

   # 检测上游 modern-web-guidance@latest 是否存在版本漂移
   node .\scripts\evolve-skill.mjs check-upstream

   # 一键将新发现的反模式晋升为永久规则（自动写入 rules-registry.json 并跑回归测试）
   node .\scripts\evolve-skill.mjs promote --id KMW-XXX-001 --severity warn --category "Modern Platform" --scope css --pattern "<regex>" --message "<问题>" --fix "<修复>"
   ```
   仓库已内置 `.github/workflows/ci-and-evolution.yml`，每次 Push/PR 自动运行回归门禁，每周一自动检测上游 `modern-web-guidance` 版本漂移。

---

## 致谢与许可

- 本项目在架构与规范上参考并致谢 [`GoogleChrome/modern-web-guidance`](https://github.com/GoogleChrome/modern-web-guidance)、[`vercel-labs/agent-skills`](https://github.com/vercel-labs/agent-skills) 与 [`anthropics/skills`](https://github.com/anthropics/skills)。
- 采用 [MIT License](./LICENSE) 开源许可。
