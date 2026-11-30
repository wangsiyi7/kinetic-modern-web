# Kinetic Modern Web (`kinetic-modern-web` v1.2)

一个将 **Google Chrome `modern-web-guidance` (1.0)** 现代浏览器原生特性引擎、**反呆滞动态视觉设计系统（Anti-Boring Visual & Motion System）** 与 **代码级自动化审查链路（`audit-ui.mjs`）** 三层耦合的跨平台 Agent Skill 整合包。

设计理念融合了三大上游标杆项目：
- **`GoogleChrome/modern-web-guidance`**：原生平台检索、Baseline 兼容策略、框架无损适配与引用披露机制；
- **`vercel-labs/agent-skills` (`web-design-guidelines`)**：面向代码的确定性 `file:line` 静态诊断门禁；
- **`anthropics/skills` (`frontend-design`)**：编码前先立意、拒绝模板换皮与 AI 俗套渐变的审美纪律。

---

## 核心文件结构树与依赖关系

```text
kinetic-modern-web/
├── SKILL.md                                     # [核心中枢] 通用 Agent Skill 主入口（5 步闭环 + 渐进式披露索引）
├── README.md                                    # 项目总览、结构树与团队一键部署手册
├── CHANGELOG.md                                 # 语义化版本演进记录（持续迭代日志）
├── LICENSE                                      # MIT 开源许可
├── .gitignore                                   # 排除 node_modules/、vendor/ 与临时诊断报告
│
├── rules/                                       # [全局自动触发层]
│   └── kinetic-modern-web-design.md             # Antigravity 全局账号规则（自动识别网页/教育/可视化/交互任务）
│
├── preferences/                                 # [视觉偏好与设计系统层] <- 由 SKILL.md 第 1 步读取
│   ├── aesthetic-preferences.yaml               # 单一真值配置（OKLCH 表面主题、布局原型、对比度底线、中文字体栈）
│   └── anti-boring-design-system.md             # 反白底黑字、空间拓扑、流式排版、动效与零 Emoji 规范
│
├── references/                                  # [离线知识与审查标准层] <- 由 SKILL.md 第 2/5 步按需读取
│   ├── modern-web-platform-reference.md         # 离线精炼版 Modern Web Guidance 1.0 核心 API 与 @supports 手册
│   ├── legacy-to-modern-matrix.md               # 旧范式 -> 原生 API 替换对照表（含 keepWhen 防误删守卫）
│   └── review-and-evolution-standard.md         # 四阶段审查链路、框架无损适配规范与 Skill 持续进化闭环
│
├── assets/                                      # [Token 与机制参考层] <- 由 SKILL.md 第 3 步参考（严禁整页照搬）
│   ├── kinetic-tokens.css                       # @layer 级联层 + 三层 OKLCH Token + Bento/Scrollytelling/Editorial 布局类
│   └── starter-bento-demo.html                  # 底层机制演示页（View Transition、::details-content、原生 Dialog、SVG）
│
├── scripts/                                     # [可执行工具与审查门禁层]
│   ├── mwg.ps1 / mwg.sh                         # 跨平台封装：禁用遥测，优先调用系统共享缓存中的 modern-web-guidance CLI
│   ├── audit-ui.mjs                             # 零依赖代码级诊断器（11 条确定性规则 + kmw-keep 豁免 + --with-mwg 串联）
│   └── localize-and-install.ps1 / .sh           # 一键拉取共享缓存 + 同步 Skill 至多端 AI 工具 + 部署全局规则
│
└── adapters/                                    # [跨工具规则适配层]
    └── cursor-kinetic-modern-web.mdc            # Cursor 项目级 .cursor/rules/ 适配器
```

### 模块依赖关系图

```mermaid
flowchart TD
    R["rules/kinetic-modern-web-design.md\n(全局自动触发规则)"] -->|自动识别网页/教育/可视化/交互| S["SKILL.md\n(核心执行中枢)"]
    S -->|第 1 步: 视觉简报| P["preferences/\nYAML 配置 + 反呆滞设计规范"]
    S -->|第 2 步: 平台检索| M["scripts/mwg.ps1 / .sh"]
    M -->|优先命中本地共享缓存| C["%LOCALAPPDATA%/modern-web-guidance\n(离线 TF.js + 208 篇指南)"]
    M -.->|离线兜底| REF["references/\n离线平台手册 + 替换对照表"]
    S -->|第 3 步: Token 架构| A["assets/\nkinetic-tokens.css + 机制参考页"]
    P -.->|OKLCH 数值强一致| A
    S -->|第 5 步: 代码级门禁| AUD["scripts/audit-ui.mjs\n(file:line 诊断器)"]
    AUD -.->|--with-mwg 串联| C
    STD["references/review-and-evolution-standard.md\n(四阶段审查 + 进化闭环)"] -.->|定义门禁与演进规则| AUD
```

---

## 团队快速拉取与一键安装

> 需要 Node.js >= 22 以启用本地离线 `modern-web-guidance` 语义检索与 `audit-ui.mjs` 诊断脚本（无 Node 环境时仍可无缝使用内置离线参考文档）。

### Windows (PowerShell)
```powershell
git clone https://github.com/wangsiyi7/kinetic-modern-web.git
cd kinetic-modern-web

# 一键缓存 modern-web-guidance@latest、安装 Skill 到 Antigravity 等已装工具、并部署全局账号规则
powershell -ExecutionPolicy Bypass -File .\scripts\localize-and-install.ps1

# 可选：为所有主流工具创建目录，并同时注入指定项目的 .cursor/rules/
powershell -ExecutionPolicy Bypass -File .\scripts\localize-and-install.ps1 -SyncAllAgents -ProjectRoot "D:\your-web-project"
```

### macOS / Linux / WSL
```bash
git clone https://github.com/wangsiyi7/kinetic-modern-web.git
cd kinetic-modern-web
chmod +x ./scripts/localize-and-install.sh ./scripts/mwg.sh
./scripts/localize-and-install.sh
```

---

## 常用命令行工作流

### 1. 检索 Google Modern Web Guidance 1.0（英文能力词）
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\mwg.ps1 search "light dismiss dialog"
powershell -ExecutionPolicy Bypass -File .\scripts\mwg.ps1 retrieve "light-dismiss-a-dialog"
```

### 2. 运行代码级自动化审查诊断
```powershell
# 审查单个文件或整个前端项目目录
node .\scripts\audit-ui.mjs .\src

# 输出 JSON 报告 + 严格模式（警告也阻断 CI）+ 串联官方 legacy-scan
node .\scripts\audit-ui.mjs .\src --json --strict --with-mwg
```

---

## 如何自定义审美偏好与持续迭代？

1. **微调偏好**：编辑 `preferences/aesthetic-preferences.yaml`（调整 `default_polarity`、OKLCH 色值、字体栈或动效节奏）。
2. **沉淀新规则**：按 `references/review-and-evolution-standard.md` 将新发现的跨浏览器坑位同步固化到 `references/legacy-to-modern-matrix.md` 与 `scripts/audit-ui.mjs`，更新 `CHANGELOG.md` 后推送至本仓库，团队执行 `git pull` + 一键安装脚本即可全员升级。
