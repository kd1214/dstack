# dstack

[English](README.md) | **简体中文**

> **物理扁平、`5×3` 阶段与范围正交、组合优于重写、回归驱动演进**的个人/可分享 Agent 工程技能栈（遵循 [Agent Skills](https://agentskills.io) 标准）。

`dstack` 拒绝 60 个技能的大而全巨石架构与总控路由锁死，将高阶工程纪律——多形态结构比选、真实运行面取证、可复现实锤对抗审查、隔离竞技场原型对比、零污染断点交接——浓缩为 **9 个严格遵循 `<简单动词>-<直接宾语>` 的技能**（9 个互不重复的首词动词：`/pla`、`/ver`、`/rev`、`/shi`、`/wri`、`/tun`、`/try`、`/tra`、`/syn`，任意 IDE 输入 3 键唯一命中），并与头部开源技能无缝组合。

---

## 一、场景速查：你现在卡在哪？（含自动 vs 手动触发说明）

| 当前痛点 / 研发处境 | 使用 Skill | 范围 | 触发方式 | 如何触发（自动触发条件 vs 手动 `/skill`） |
| :--- | :--- | :--- | :--- | :--- |
| 目标清楚，怕 Agent 上来就乱改文件、选错状态结构或漏算下游影响面 | `plan-change` | `core` | **自动为主** *(或 `/plan-change`)* | 说“先别改代码，规划/设计下这个多文件改动/重构/迁移”时自动命中 |
| 2~3 个技术方案/库拿不准，烦透了 AI 纸上谈兵列优缺点空话表格 | `try-prototype` | `extra` | **建议手动** (`/try-prototype`) | 敲 `/try-prototype`（或明确说“不改源码，在 `/tmp` 写原型实测对比 A 和 B”才自动触发；泛泛问“哪个库好”默认只口头答） |
| 刚接手陌生复杂模块，或准备删改一段看不懂的历史诡异兜底代码 | `trace-code` | `extra` | **建议手动** (`/trace-code`) | 敲 `/trace-code`（或明确要求“追跨文件 `file:line` 调用链 + `git log -S` 考古”；刻意收紧以防干扰日常简单代码问答） |
| 怕 Agent 靠“编译过了/Mock 单测绿了”就宣称完工，或留下 AI 废话代码 | `verify-work` | `core` | **半自动** *(关键节点建议 `/verify-work`)* | 说“完工验收/实测证明能跑/清理 diff 糟粕”时自动命中；但单靠“写完 X 功能”模型容易跳过，提交前显式敲 `/verify-work` 最稳 |
| 需要只读挑刺审查某个 PR/分支/仓库，或核实别人的 PR 评论对不对 | `review-code` | `core` | **自动为主** *(或 `/review-code`)* | 说“帮我 review 下这个 PR/分支/仓库代码”或“核实下 PR 上这几条评审意见对不对”时自动命中 |
| 代码已验过，想安全切分原子 Commit 并生成不带废话的高信噪比 PR | `ship-pr` | `core` | **半自动** *(发 PR 建议 `/ship-pr`)* | 说“切分原子 commit 并创建/更新 PR”时自动命中；若只说“提交并推送”模型常直接裸跑 `git commit`，想走护栏与 PR 模板时敲 `/ship-pr` |
| 上下文快满（85%+）、准备切模型/切工具、或今天下班明天接着干 | `write-handoff` | `core` | **自动为主** *(或 `/write-handoff`)* | 说“上下文快满了/切换会话/今天先到这，写一份断点交接单”时自动命中（压缩当前对话 `/compact` 不会误触） |
| 某个已装 skill 漏触发、误触发，或没拦住 Agent 偷懒犯错 | `tune-skill` | `core` | **自动为主** *(或 `/tune-skill`)* | 说“刚才某个 skill 漏触发/误触发/没拦住问题，补回归用例微调一下”时自动命中 |
| 新项目没 `AGENTS.md`，或存量 `CLAUDE.md` 膨胀成三百行过期目录树 | `sync-rules` | `extra` | **自动为主** *(或 `/sync-rules`)* | 说“初始化/精简/同步 `AGENTS.md` 或 `CLAUDE.md`”或“把这个仓库的坑沉淀进规则”时自动命中 |

> **自动触发的底层原理**：遵循 `agentskills.io` 规范，已安装的每个技能只把 `name` + `description` 注入系统提示词。当你的自然语言意图命中某技能的 `Use when ...` 条件（且未落入 `Do NOT use ...` 排除边界）时，Agent 会**自动读取该 `SKILL.md` 并按流程执行**；由于大模型在简短指令（如“干完了，提交吧”）上容易漏触发，**全部 9 个技能均支持随时通过 `/<技能名>` 手动精准点名**（9 个互不重复的 3 字母前缀：`/pla`、`/try`、`/tra`、`/ver`、`/rev`、`/shi`、`/wri`、`/tun`、`/syn`）。

---

## 二、技能目录（由 `scripts/validate.mjs` 守护防漂移）

<!-- dstack-catalog:start -->
| Skill | Stage | Scope | 定位 |
| :--- | :--- | :--- | :--- |
| `plan-change` | `plan` | `core` | 改前规划：比选 >=2 种数据/接口形态、盘点影响面与风险优先切片（小改动自动降级 5 行速览） |
| `verify-work` | `verify` | `core` | 完工自验：直击真实运行面取证（拒绝仅靠编译/Mock 代理指标）、Diff 审计与代码/文本去 AI 糟粕 |
| `review-code` | `verify` | `core` | 只读审代码：强制附复现或调用链实锤、浅模块结构检查，以及反盲目讨好的外部 PR 评论核实 |
| `ship-pr` | `ship` | `core` | 安全发 PR：Git 暂存护栏（禁 `git add .` 与密钥混入）、原子 Commit 切分与含实证/风险提示的 PR |
| `write-handoff` | `ship` | `core` | 写交接单：严格分离已验证事实、关键决策与死胡同（默认纯对话输出，按需落盘零 Git 污染） |
| `tune-skill` | `tune` | `core` | 调优技能：回归驱动闭环（先写 JSON 回归用例，优先下沉为结构/脚本校验，再微调文本过 L0 门禁） |
| `try-prototype` | `plan` | `extra` | 试写原型：严格隔离在 `/tmp` 或临时 worktree 实测比选 1-3 个方案，并嫁接落选方案亮点 |
| `trace-code` | `plan` | `extra` | 追代码链路：只读追踪跨文件 `file:line` 真实执行流（动态盲区诚实标 `UNTRACED`）+ Git 历史考古 |
| `sync-rules` | `tune` | `extra` | 同步项目规则：在 `<=100` 行预算内维护实测 `exit 0` 命令、真实冒烟配方与项目雷区（`AGENTS.md`） |
<!-- dstack-catalog:end -->

---

## 三、完整使用流程与五大高频实战场景

### 全链路协作流（`Plan → Build → Verify → Ship + Tune`）

```mermaid
flowchart LR
  G["上游: grill-me<br/>(需求目标未清)"] --> P0["try-prototype (extra)<br/>(/tmp 多方案实测竞技)"]
  T0["trace-code (extra)<br/>(陌生代码与历史溯源)"] --> P1["plan-change (core)<br/>(形态比选 + 影响面 + 切片)"]
  P0 --> P1
  G --> P1
  P1 --> B["上游: tdd / diagnosing-bugs<br/>(编码实现与根因排错)"]
  B --> V1["verify-work (core)<br/>(真实运行面取证 + 去糟粕)"]
  V1 --> V2["review-code (core)<br/>(可选：只读对抗审查)"]
  V1 --> S1["ship-pr (core)<br/>(原子提交 + 高信噪比 PR)"]
  V2 --> S1
  B -. "中断 / 上下文快满" .-> S2["write-handoff (core)<br/>(冷启动断点交接单)"]
  T1["sync-rules (extra)<br/>(<=100 行 AGENTS.md)"] -. "提供真实冒烟配方" .-> V1
  T2["tune-skill (core)<br/>(回归用例 -> 修补 -> 门禁)"] -. "持续校准技能" .-> P1
```

### 五大实战场景步骤拆解

#### 场景 1：日常中大型特性开发或重构（核心主干闭环）
1. **厘清产品决策（仅当需求模糊时）**：调用上游 `/grill-me` 拷问清楚产品边界。
2. **锁定工程方案**：调用 **`/plan-change`**（或直接说 *“先别改代码，规划下把鉴权从 JWT 迁到 Session……”*）。
   - 若仅涉及单模块 `≤3` 个文件且无公共契约影响，自动降级为 **5 行 Quick Plan**，零文书负担。
   - 若涉及跨模块/状态变更，强制画出 **≥2 种真实类型/接口签名** 比选，消灭布尔标志位泥潭，按 `references/blast-radius.md` 核查历史包袱与下游调用方，输出风险优先的垂直切片。
3. **编码实现**：配合上游 `/tdd` 或常规编码逐个切片落地。
4. **真实运行面验收与清扫**：调用 **`/verify-work`**。审查 `git diff`，按 `references/anti-slop.md` 剔除废话注释、单次透传包装与文档 AI 腔；不仅跑类型/单测，更强制触达**真实运行面**（实际跑一次 CLI、打一次本地接口或查落盘产物），输出结构化验收回执。
5. **安全打包发 PR**：调用 **`/ship-pr`**。拦截 `.env*` 与临时测试残留，显式按文件路径切分原子 Commit，推送并生成包含 **改动动机、实测证据、不可逆合并风险与回滚路径** 的干净 PR。

#### 场景 2：技术选型二选一 / 多方案拿不准（`Arena` 竞技与嫁接流）
- **触发方式**：*“先别动项目代码，在 `/tmp` 写两个原型实测对比 SQLite FTS5 和内存倒排索引在 10 万条中文数据下的延迟与代码复杂度。”* → **`/try-prototype`**。
- **执行机制**：严守 `plan` 阶段不改业务工作区铁律，在 `/tmp/dstack-proto-*`（或临时 `git worktree`）搭建统一测试标尺，并行跑完各候选方案后给出带基线解释的实测对比，选出最强底座，并**将落选方案中更优的边界处理或接口设计嫁接（Graft）到最终方案**，无缝移交 `/plan-change`。

#### 场景 3：接手陌生老项目 & 排查诡异历史 Bug
1. **建立项目说明书**：首次进入仓库运行 **`/sync-rules`**，实跑验证构建/测试脚本，提炼一份 `≤100` 行、零目录树废话的 `AGENTS.md`（内置供 `verify-work` 使用的真实冒烟验证配方）。
2. **摸清链路与历史祖训**：运行 **`/trace-code`**（*“把订单退款从 HTTP 入口经消息队列到落库的完整 `file:line` 调用链追出来，并用 `git log -S` 查清为什么会有那段 `sleep(250)` 兜底”*）。所有跳转必须有已读代码行号，动态反射盲区诚实标 `UNTRACED`，绝不靠函数名瞎猜。
3. **根因修复与实证收口**：用上游 `/diagnosing-bugs` 锁定红→绿复现命令修好根因，再交给 **`/verify-work`** 做真实运行面验收。

#### 场景 4：审查他人 / 子 Agent 代码，或应对外部 PR Review 质疑
- **模式 A（只读对抗式找茬）**：*“Review 下这个分支的改动，只报你能拿出复现或完整失败路径的真问题。”* → **`/review-code`** 全程只读（大 PR 自动派独立无偏见的对抗子 Agent），双视角排查行为/安全漏洞与浅模块结构异味（`references/review-lenses.md`），无实锤的猜测与格式挑刺一律丢弃。
- **模式 B（反讨好核实外部评论）**：*“PR 上有个 Reviewer 说这里空字符串会崩，先核实他说的对不对，别急着改。”* → **`/review-code`** 先追真实上游调用与类型约束，给出 `must-fix` / `consider` / `dismissed（附证伪代码行号）` 裁决，彻底杜绝盲目认错把好代码改坏。

#### 场景 5：上下文逼近上限断点续传 & 技能翻车微调
- **跨会话冷启动交接**：调用 **`/write-handoff`**。输出 `≤60` 行快照，严格隔离“已验证事实”、“关键决策”、“已踩死胡同（勿重复）”与“下一步原子命令”；需落盘时自动写入 `$(git rev-parse --git-dir)/dstack-handoff.md`，做到 `git status` 零污染。
- **技能翻车进化**：调用 **`/tune-skill`**。先向 `evals/<skill>/` 追加触发或行为回归 JSON，优先检查能否通过脚本/门禁结构化卡死，再外科手术式微调 `SKILL.md` 并跑通 `npm run validate` + `npm test`。

---

## 四、9 大技能硬约束详解

### `core` 核心骨架（已用 6/8 配额 —— 推荐全局常驻）

1. **[`plan-change`](skills/plan-change/SKILL.md)**（`stage: plan` · `scope: core`）
   - **核心咬合力**：严格只读；小改动自动降级 5 行速览；复杂改动强制画出 **≥2 种具体数据结构/签名形态**、单一状态源（拒绝布尔状态泥潭）、**先减后加（Subtract Before You Add）**，并结合 [blast-radius.md](skills/plan-change/references/blast-radius.md) 核查切斯特顿栅栏历史提交与下游契约。
2. **[`verify-work`](skills/verify-work/SKILL.md)**（`stage: verify` · `scope: core`）
   - **核心咬合力**：最后一次修改后必须重跑真实校验命令；**真实运行面优于代理指标**（编译通过和全 Mock 单测只是代理指标，本地可跑时必须实测真实 CLI/接口/产物）；项目存在 `docs/feature-map.md` 时自动对照验证并在需求改版时随单同步（严禁回归失败时偷偷降标放水）；按 [anti-slop.md](skills/verify-work/references/anti-slop.md) 清理代码冗余与文档 AI 腔。
3. **[`review-code`](skills/review-code/SKILL.md)**（`stage: verify` · `scope: core`）
   - **核心咬合力**：严格只读；**“没证穿的发现只是个人观点”**（每条问题必须附 `/tmp` 非破坏性复现输出或完整 `file:line` 失败路径）；结合 [review-lenses.md](skills/review-code/references/review-lenses.md) 兼顾逻辑安全漏洞与 Ousterhout 浅模块透传检查；内置反盲从 PR 评论评估模式。
4. **[`ship-pr`](skills/ship-pr/SKILL.md)**（`stage: ship` · `scope: core`）
   - **核心咬合力**：未验收禁止抢发；严禁 `git add .` / `-A` / `--no-verify` / 盲目 `--force`；自动拦截密钥与临时脏文件；按逻辑切原子 Commit；生成零废话 PR（动机摘要 + 实测证据 + 不可逆合并风险与回滚说明，无 `gh` 环境自动退化为本地提交 + 可粘贴正文）。
5. **[`write-handoff`](skills/write-handoff/SKILL.md)**（`stage: ship` · `scope: core`）
   - **核心咬合力**：事实与假设硬隔离；完整保留“决策依据 + 已败死胡同”；工作区零 Git 污染（默认纯对话输出，按需存入 `<git-dir>/dstack-handoff.md`）。
6. **[`tune-skill`](skills/tune-skill/SKILL.md)**（`stage: tune` · `scope: core`）
   - **核心咬合力**：确定性三步反查本地 `dstack` 源仓（`cwd` → 链式软链 `realpath` → `$DSTACK_REPO`）；**结构优先、文字兜底**；先写回归 JSON 再改 `SKILL.md`；无本地源仓时自动降级为消费者保护模式（严禁直接改写 `~/.agents/skills/` 下的拷贝文件）。

### `extra` 通用选装包（3 个高价值低频技能 —— 按需单装）

7. **[`try-prototype`](skills/try-prototype/SKILL.md)**（`stage: plan` · `scope: extra`）
   - **核心咬合力**：严格限制在 `/tmp/dstack-proto-*` 或临时 `git worktree` 运行（工作区零修改）；支持单点技术探针与 2~3 方案 **Arena 并行竞技 + 优胜底座嫁接（Grafting）**，报性能指标强制带基线与机理解释。
8. **[`trace-code`](skills/trace-code/SKILL.md)**（`stage: plan` · `scope: extra`）
   - **核心咬合力**：严格只读；每一跳必须附真实已读 `file:line`（动态分发盲区显式标 `UNTRACED`，严禁靠猜补齐）；结合 `git log -S/-L` 挖出老代码真实历史约束；严格排除单文件简单问答防误触发。
9. **[`sync-rules`](skills/sync-rules/SKILL.md)**（`stage: tune` · `scope: extra`）
   - **核心咬合力**：**结构优先、文字兜底**（4 级防呆阶梯 + 旧错反证与规则退场）；硬控 `AGENTS.md` `≤ 100` 行且严禁抄录 `ls` 目录树；所有写入命令必须实跑确认 `exit 0`；自动沉淀真实冒烟配方（多入口复杂应用自动生成/巡检用户视角的 `docs/feature-map.md`）与当次踩坑雷区，`CLAUDE.md` 统一收敛为 `@AGENTS.md` 轻量指针。

---

## 五、安装方案（按需挑选，拒绝全家桶污染）

### 1. 安装 `dstack` 核心骨架（6 个 `core` 技能，推荐全局）

使用显式 `--skill` 列表安装，确保选装技能不会无意识灌入全局常驻上下文：

```bash
npx skills add kd1214/dstack -g \
  --skill plan-change \
  --skill verify-work \
  --skill review-code \
  --skill ship-pr \
  --skill write-handoff \
  --skill tune-skill
```

### 2. 按需选装 `extra` 技能或项目级 `stack` 技术栈技能

```bash
# 跨项目选装技能（可全局单装，也可在大型/陌生项目中按需安装）
npx skills add kd1214/dstack -g \
  --skill try-prototype \
  --skill trace-code \
  --skill sync-rules
```

> **物理防呆隔离**：`skills/` 目录严格只存放跨项目通用的 `core` 与 `extra` 技能；未来的特定技术栈 `stack` 技能物理隔离在 `stacks/<stack>/skills/<stack>-<name>/` 下，确保常规 `-g` 安装永远不会把特定框架规则污染到全局环境。按项目挂载技术栈技能时使用：
> ```bash
> npx skills add https://github.com/kd1214/dstack/tree/main/stacks/<stack>
> # 或：npx skills add kd1214/dstack --full-depth --skill '<stack>-*'
> ```

### 3. 推荐配套开源基底栈（组合优于重写）

`dstack` 刻意留空通用构建与排错能力，直接组合头部开源单品：

```bash
# 开放式需求拷问（位于 plan-change 上游；附带 grilling 依赖）
npx skills add mattpocock/skills -g --skill grill-me --skill grilling

# 严格红-绿-重构 TDD（补齐 build 阶段）
npx skills add mattpocock/skills -g --skill tdd

# 根因排错闭环（以下两者全局只装其一，切勿同时安装！）
npx skills add mattpocock/skills -g --skill diagnosing-bugs
# 多服务复杂缺陷替代选项：
# npx skills add obra/superpowers -g --skill systematic-debugging

# 从零创建新 Skill 与 L2 深度 A/B 盲测/描述寻优
npx skills add anthropics/skills -g --skill skill-creator

# 可选：pstack 零依赖轻量单品（用于纯非代码文章/RFC 去 AI 腔，或泛对话意图复述对齐）
npx skills add backnotprop/pstack -g --skill unslop --skill in-your-own-words
```

> **防冲突提示**：
> - **Bug 排错二选一**：`mattpocock/skills` 的 `diagnosing-bugs`（单命令红→绿复现闭环，可将外部依赖收敛至仅 2 个仓库）与 `obra/superpowers` 的 `systematic-debugging` 触发边界完全重合，**全局只装其中一个**。
> - **完工验证勿重装**：已装 `dstack` 的 `verify-work` 时，**不要同时安装** `obra/superpowers` 的 `verification-before-completion`。
> - **规划三段分工**：产品目标未清用 `grill-me` → 技术路线需跑代码比选用 `try-prototype` → 目标与路线已清锁改动边界用 `plan-change`。

---

## 六、`5×3` 分层体系与可控演进宪章

### 1. 正交 `stage × scope`（`metadata.stage` × `metadata.scope`）

所有技能遵循 `agentskills.io` 一层扁平目录规范，通过 `metadata` 下两个正交字段建立清晰秩序（不在磁盘建空占位目录，不在通用技能名加阶段前缀）：

- **5 个纯动词研发阶段（`stage`）**：
  - `plan`：改前规划、链路追踪与隔离原型（铁律：绝不修改当前工作区业务源码）
  - `build`：编码实现与缺陷修复（零自研，组合上游 `tdd` + `diagnosing-bugs`）
  - `verify`：真实运行面自验、去糟粕与只读对抗审查（铁律：无实证不放行，不扩需求）
  - `ship`：向外交付与移交（安全原子提交发 PR，或跨会话冷启动交接）
  - `tune`：持续校准 `dstack` 技能/评测集与业务仓库 `AGENTS.md` 规则
- **3 级安装范围（`scope`）**：
  - `core`（硬上限 ≤ 8，当前 6/8）：跨项目每日高频骨架；双词动宾短名（`<verb>-<noun>`）。
  - `extra`：跨项目按需选装工具；双词动宾短名（`<verb>-<noun>`）。
  - `stack`（**严禁全局装**）：按项目挂载于 `stacks/<stack>/skills/<stack>-<name>/`，强制 `<stack>-` 前缀便于 `/` 菜单聚类与 CLI 过滤。

### 2. 防膨胀与可控进化铁律

1. **三次痛点法则（Rule of Three）**：同一工作流手动教 Agent ≥ 3 次且开源无干净单品，才允许新增技能。
2. **原则不下山**：设计原则与审查清单统一收进技能内的 `references/*.md`，绝不拆成几十个顶层 `principle-*` 技能。
3. **结构优先，文字兜底**：重复出现的错误优先下沉为 `scripts/validate.mjs`、单测或模板字段，代码拦不住的才写文字规则。
4. **体积与描述红线**：`SKILL.md` 正文 ≤ 300 行（硬上限 500 行）；`description` 必须单行双引号包裹（内部引用用单引号 `'...'`，禁转义 `\"`、块标量 `|`/`>` 与尖括号 `<`/`>`）、同时包含 `Use when` 与 `Do NOT use`，建议 ≤ 550 字符（硬上限 700 字符）。
5. **阶梯式进化闭环（L0 → L1 → L2）**：
   - **L0 静态门禁**：`npm run validate` + `npm test`（零依赖、0 Token、<1s）。
   - **L1 翻车微回归**：日常踩坑调用 `tune-skill`，先追加 `evals/<name>/triggers.json` 或 `evals.json`，再修补 `SKILL.md`。
   - **L2 深度盲测**：大改版前显式将根级 `evals/<name>/` 喂给 `anthropics/skills` 的 `skill-creator`（严禁在技能目录内建 `evals/`）。
6. **原生 Git 退场与工具延后线**：不建 `archive/` 目录（废弃直接 `git rm -r` + `retire(<old>): <reason>` 提交）；仅当 `skills/` 达到 **≥ 12 个**时才引入 `profiles.json` 或插件市场清单。

---

## 七、维护者开发指南

前置要求：**Node.js >= 20.11.0**（零 npm 依赖）。

```bash
# 1. 运行 L0 静态门禁（校验全部 9 个技能、evals 与中英 README 目录一致性）
npm run validate

# 2. 运行零依赖 node:test 单元测试（覆盖 validate 与 dev-link 全部边界）
npm test

# 3. 将本仓 skills/* 软链到 ~/.agents/skills/（遇非软链目录默认中止防误删；自动清理本仓改名/退役留下的失效旧软链）
npm run dev:link
```

> **多宿主提示**：若宿主扫描独立目录（如 `~/.claude/skills/`），先用一次 `npx skills` 建立到 `~/.agents/skills/` 的软链即可——`tune-skill` 会通过 `realpath` 自动穿透链式软链定位本仓；无软链环境可设置 `DSTACK_REPO=/abs/path/to/dstack` 触发维护者模式。

---

## 开源协议

[MIT](LICENSE)
