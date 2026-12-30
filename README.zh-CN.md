# dstack

[English](README.md) | **简体中文**

> **物理扁平、逻辑分层、组合优于重写、回归驱动演进**的个人/可分享 Agent 工程技能栈。

`dstack` 不试图重写一套 60 个技能的大而全框架，而是聚焦**高个人偏好、跨项目高频、零总控路由**的核心骨架，与生态内打磨成熟的开源技能直接组合使用。

---

## 一、你现在卡在哪？（场景速查）

| 当前痛点 | 使用 Skill | 典型时机 |
| :--- | :--- | :--- |
| 想法基本清楚，怕 Agent 上来就乱改代码/漏影响面 | `scope-design` | 动手改多文件功能或重构前 |
| 怕 Agent 口头宣称“已修好/测试通过”或留下 AI 糟粕 | `verify-evidence` | 提交、开 PR、或 debug 收尾前 |
| 上下文快满、切换模型/会话、隔天断点续传 | `session-handoff` | 跨会话/跨工具交接现场时 |
| 某个 skill 漏触发、误触发、或没拦住 Agent 偷懒 | `evolve-skill` | 真实翻车后做回归驱动微调 |

---

## 二、技能目录（由 `scripts/validate.mjs` 守护防漂移）

<!-- dstack-catalog:start -->
| Skill | Layer | Tier | 定位 |
| :--- | :--- | :--- | :--- |
| `scope-design` | `frame` | `core` | 改动前定界、Blast Radius 盘点与最小垂直切片（小改动自动降级 5 行速览） |
| `verify-evidence` | `verify` | `core` | 完工前真实命令取证、Diff 审查与去 AI 糟粕（De-slop） |
| `session-handoff` | `flow` | `core` | 跨会话/跨工具结构化断点快照（默认纯输出，落盘零 Git 污染） |
| `evolve-skill` | `meta` | `core` | 翻车驱动微进化：先写 JSON 回归用例，再外科手术式修补并过门禁 |
<!-- dstack-catalog:end -->

---

## 三、安装方案（按需安装，拒绝全家桶污染）

### 1. 安装 `dstack` 核心骨架（推荐全局）

使用显式 `--skill` 列表安装，避免未来仓库扩充 `extended` 技能时无意识全量灌入全局环境：

```bash
npx skills add kd1214/dstack -g \
  --skill scope-design \
  --skill verify-evidence \
  --skill session-handoff \
  --skill evolve-skill
```

> **物理防呆说明**：`skills/` 目录严格只存放可全局安装的 `core` 与 `extended` 技能；未来的特定技术栈 `domain` 技能会隔离在 `domains/<stack>/skills/<stack>-<name>/` 下，确保常规 `-g` 安装永远不会把专有领域技能污染到全局上下文。按项目挂载领域技能时使用：
> ```bash
> npx skills add https://github.com/kd1214/dstack/tree/main/domains/<stack>
> # 或：npx skills add kd1214/dstack --full-depth --skill '<stack>-*'
> ```

### 2. 推荐配套开源基底栈（组合优于重写）

`dstack` 刻意留空通用工程能力，推荐按需直接从头部开源仓库单装：

```bash
# 深度需求拷问（开放式需求探索，位于 scope-design 上游；附带上游 grilling 依赖）
npx skills add mattpocock/skills -g --skill grill-me --skill grilling

# 严格红-绿-重构 TDD（补齐 build 层）
npx skills add mattpocock/skills -g --skill tdd

# 复杂缺陷系统化根因排错（收尾由 dstack 的 verify-evidence 自然承接）
npx skills add obra/superpowers -g --skill systematic-debugging

# 从零创建新 Skill 与 L2 深度 A/B 评测/触发优化
npx skills add anthropics/skills -g --skill skill-creator
```

> **防冲突提示**：
> - 已安装 `dstack` 的 `verify-evidence` 时，**不要同时安装** `obra/superpowers` 的 `verification-before-completion`（二者职责重合，`verify-evidence` 已覆盖完工前验证语义）。
> - `grill-me` 负责需求/产品决策尚未明确时的开放式追问；目标明确后交由 `scope-design` 锁定工程边界与影响面。

---

## 四、远期分层与演进宪章

### 1. 逻辑分层（`metadata.layer` × `metadata.tier`）

所有技能严格遵循 `agentskills.io` 物理一层扁平规范，通过标准 `metadata` 的 2 个正交键组织心智地图（不在磁盘建空目录，不在核心技能名加编码前缀）：

- **5 个互斥主层（`layer`）**：
  - `frame`：定界与设计（绝不修改业务源码）
  - `build`：构建与修复（v1 零自研，优先组合开源 `tdd` / `systematic-debugging`）
  - `verify`：验证、审查与去糟粕（不扩需求）
  - `flow`：跨阶段状态流转与交付协作（交接、PR 打包等）
  - `meta`：治理 `dstack` 自身技能、evals 与项目 `AGENTS.md`
- **3 级作用域（`tier`）**：
  - `core`（上限 ≤8）：跨项目高频，推荐全局安装；双词动作短名（`<action>-<noun>`）。
  - `extended`：通用但按需单装；双词动作短名。
  - `domain`（**严禁全局装**）：按项目挂载于 `domains/<stack>/skills/<stack>-<name>/`，强制 `<stack>-` 前缀便于 IDE `/` 菜单聚类与 CLI glob 过滤。

### 2. 防失控与可控进化铁律

1. **三次痛点法则（Rule of Three）**：同一规则手动教 Agent ≥3 次且开源无满意解，才允许新增 skill。
2. **原则不下山**：编码原则与检查清单统一放进对应技能的 `references/*.md`，绝不拆成独立顶层 `principle-*` skill。
3. **体积与描述红线**：`SKILL.md` 正文 ≤300 行（硬上限 500 行）；`description` 必须单行双引号包裹（内部引用使用单引号 `'...'` 而非转义 `\"`，禁 `|`/`>` 块标量与 `<`/`>` 尖括号）、含 `Use when` 与 `Do NOT use`，建议 ≤550 字符（硬上限 700 字符），兼顾防漏触发与 `skill-creator` 优化回路。
4. **阶梯式进化闭环（L0 → L1 → L2）**：
   - **L0 静态门禁**：`npm run validate`（零依赖、0 Token、<1s），校验 Flat YAML、`evals/*.json` Schema、`references/` 链接、`README` 索引一致性与容量上限。
   - **L1 翻车微回归**：日常踩坑调用 `evolve-skill`，先追加 `evals/<name>/triggers.json` 或 `evals.json`，再外科手术式改 `SKILL.md`。
   - **L2 深度盲测**：大改版前显式传入根级 `evals/<name>/triggers.json` / `evals.json` 给外部 `anthropics/skills` 的 `skill-creator`（严禁在技能目录内建 `evals/`）。日常 6 条 L1 种子用 `scripts.run_eval` 或 `scripts.run_loop --holdout 0`，扩充至 16–20 条平衡样本后再开启默认 `--holdout 0.4` 寻优。
5. **原生 Git 退场**：不建 `archive/` 目录（避免空目录与递归误扫）。废弃技能直接 `git rm -r skills/<old> evals/<old>`，提交 `retire(<old>): <reason>` 并按需打轻量 Tag `retired/<old>-YYYYMMDD`。
6. **工具链延后触发线**：仅当 `skills/` 达到 **≥12 个**时，再引入声明式 `profiles.json` 或 `.claude-plugin/marketplace.json`。

---

## 五、维护者开发指南

前置要求：**Node.js >= 20.11.0**（零 npm 依赖）。

```bash
# 1. 运行 L0 静态门禁校验
npm run validate

# 2. 运行零依赖 node:test 单元测试（覆盖 validate 与 dev:link）
npm test

# 3. 将本仓 skills/* 软链到 ~/.agents/skills/（预检遇非软链目录默认中止防误删；覆盖既有拷贝安装请加 -- --force）
npm run dev:link
```

> **多宿主提示**：若你使用同时扫描独立目录（如 `~/.claude/skills/`）的宿主，可先用一次 `npx skills` 建立宿主目录到 `~/.agents/skills/` 的软链——`evolve-skill` 会通过 `realpath` 自动穿透 `~/.claude/skills/<name> -> ~/.agents/skills/<name> -> <dstack>/skills/<name>` 链式软链；若处于不支持软链的环境，设置环境变量 `DSTACK_REPO=/abs/path/to/dstack` 即可让 `evolve-skill` 自动命中 Maintainer Mode。

---

## 开源协议

[MIT](LICENSE)
