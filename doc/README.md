# PJ1 Phase 1 项目文档

实现日期：2026-11-27。项目：CLI 版 SVG 编辑器。协作工具：Codex。

## 1. 范围与使用方式

实现作业 Phase 1 的 `rect / circle / ellipse / line / text / g` 六种类型，以及全部 19 个命令。`box` 为后续插件阶段目标，本次不实现，创建时按约定报 unknown shape type。

运行方式和示例见根目录 [README.md](../README.md)。需要 Node.js 22.18+；验证环境为 Node.js 24.22.3，TypeScript 6.0.3，Node 类型定义 25.9.5。Node 的类型擦除仅负责运行 TypeScript，**不代替类型检查**；独立的 `tools/typecheck.mjs` 调用编译器 API 执行 `strict` 检查。

## 2. 架构方案

### 2.1 模块划分与职责

| 模块 | 主要类或文件 | 职责 |
|---|---|---|
| `src/domain/` | `Shape`、`GeometryShape`、六种具体图形、`SvgDocument` | 图形行为、几何校验、树结构、唯一 id、父子关系、顺序与结构操作；不访问文件或终端 |
| `src/application/` | `Command`、`EditCommand`、`History`、`Session`、`DocumentStore`、`Arguments` | 用例契约、会话、历史与文档切换、参数校验、存储端口 |
| `src/commands/` | 每条命令一个具体类 | 封装一条操作；编辑命令统一进入事务式历史执行入口 |
| `src/factory/` | `ShapeFactory`、`ShapeProvider` | 唯一的图形名到实现的映射，集中处理 CLI 参数和 SVG 属性的构造 |
| `src/presentation/` | `TreeRenderer` | 纯文本树与明细生成；不直接输出到终端 |
| `src/infrastructure/` | `SvgCodec`、`XmlElement`、`TransformNormalizer`、`FileDocumentStore` | XML 解析/编码、受限变换归一化、真实文件读写 |
| `src/cli/` | `Tokenizer`、`CommandRouter`、`Cli`、`Repl` | 分词、命令分发、统一错误边界、交互终端和脚本回放 |
| `src/main.ts` | 组合入口 | 创建并注入工厂、编码器、存储适配器、会话和 CLI |
| `test/` | 功能/集成测试、内存存储替身 | 验证行为、失败原子性、真实文件与子进程交互 |
| `tools/`、`.github/workflows/` | 类型和架构检查、CI 配置 | 可复现的质量检查 |
| `vendor/sax/` | 原版 sax-js 1.6.1 与最小类型声明 | 第三方 XML 解析器，避免自行用正则解析 XML；许可证保留 |

一类一文件规则针对自有 `src/` 实现：类名与文件名相同；接口 `ShapeProvider` 独立成文件；`main.ts` 仅负责组合。

### 2.2 组件图（PlantUML）

独立可渲染文件：[architecture.puml](architecture.puml)。下方与该文件表达同一依赖关系。

```plantuml
@startuml
top to bottom direction
package "CLI" as CLI
package "Commands" as CMD
package "Application" as APP
package "Domain" as DOMAIN
package "Factory" as FACTORY
package "Presentation" as VIEW
package "Infrastructure" as IO
package "main.ts" as MAIN
CLI --> CMD
CLI --> APP
CLI --> FACTORY
CMD --> APP
CMD --> DOMAIN
CMD --> FACTORY
CMD --> VIEW
APP --> DOMAIN
FACTORY --> DOMAIN
VIEW --> DOMAIN
IO --> APP
IO --> DOMAIN
IO --> FACTORY
MAIN ..> CLI
MAIN ..> IO
MAIN ..> APP
MAIN ..> FACTORY
@enduml
```

### 2.3 设计模式及代码落地

**Command（必须项）**：`Command.execute(Session)` 为统一入口。具体类如 `MoveCommand`、`GroupCommand` 和 `SaveCommand` 封装命令的参数与行为。`CommandRouter` 只将名字映射为命令对象，不实现编辑逻辑。编辑类继承 `EditCommand`，由 `Session.edit()` 交给 `History` 调用 `apply()`；查询和 IO 命令通过各自用例执行，不混入编辑撤销栈。

**Composite**：`Shape` 提供 `move/scale/set/clone/children` 等统一协议。`Rect/Circle/Ellipse/Line/Text` 封装自身几何行为；`Group` 持有私有子节点并递归委派移动、缩放和克隆。命令不按图形标签分别处理移动与缩放。删除通过 `SvgDocument` 操作树链接，叶子和整棵容器子树走同一入口。普通 `g` 的公共样式写在组上，子节点按 SVG 继承规则生效，不强制覆盖已有子样式。

**Memento，与 Command 配合**：每条成功编辑记录操作前后文档快照。撤销恢复 before，重做恢复 after。选择快照而非每种命令各写一套逆操作，是为了正确恢复分组、父子归属、全部子孙、原始顺序及浮点值，同时避免逆向浮点运算的累积误差。

代价是每次编辑耗费 O(N) 级别的文档复制与历史存储；当前教学规模优先选择可验证的正确性。实现中的递归查找/校验可能让复制和分组达到 O(N²)，不承诺大型文档性能。后续可以在保留 Command 协议的前提下改为结构共享快照或差量 Memento。

**Factory**：构造逻辑集中到 `ShapeFactory` 的六个 provider 描述中；CLI 创建和 SVG 导入共享一套构造映射。当前是内置描述表，不声称已完成动态插件系统。

**依赖倒置 / 存储适配器**：应用层定义抽象 `DocumentStore`；`FileDocumentStore` 实现真实文件读写，测试中 `MemoryDocumentStore` 作为替身。`Session` 不直接依赖文件系统或 XML 解析器。

### 2.4 依赖方向规则

以下允许同模块内部依赖；表中的依赖仅指跨模块 import。

| 模块 | 允许依赖 | 理由 |
|---|---|---|
| domain | 无外层模块 | 业务模型必须独立于终端、用例与文件 |
| application | domain | 用例和历史操作文档，存储端口由应用拥有 |
| factory | domain | 工厂只构造模型，不访问会话和终端 |
| presentation | domain | 格式化只读模型，不改变状态 |
| commands | application、domain、factory、presentation | 具体操作编排；构造图形或生成查询文本 |
| infrastructure | application、domain、factory；vendor | 实现应用端口并完成模型与 XML 的转换 |
| cli | application、commands、factory；Node 终端/脚本 IO | 外层输入与输出适配，不直接依赖 SVG 文件适配器 |
| main.ts | 所有需要组合的模块 | 唯一的组合根 |

`domain/application/factory/presentation/commands` 不允许引入 `node:fs`、终端输出或进程访问。应用层不能反向依赖 infrastructure。`Repl` 读取命令脚本属于 CLI 输入适配，不是 SVG 文档存储。

自动检查工具 `tools/check-architecture.mjs` 检查自有源码的静态相对 import、类名/文件名一致性，以及内层的 Node IO 引用。它是可执行的基础约束，不宣称能证明所有动态行为或任意形式的隐藏依赖。

### 2.5 变化点假设与预留

| 预计变化 | 本次预留或取舍 | 原因 |
|---|---|---|
| 新图形、后续 `box` 插件 | `Shape` 多态协议与 `ShapeProvider` 描述；创建/读回共用工厂 | 命令无需知道具体叶子类型；当前不实现 box 内部结构或插件加载 |
| 新命令 | 每个具体 Command 独立文件，统一 execute 协议 | 可独立添加和测试行为 |
| 终端改为 GUI/agent | 几何、历史、存储与输入分离 | 新输入适配器可以复用应用用例；当前不提前实现 GUI |
| SVG 改为其他存储 | 抽象 `DocumentStore` | 更换适配器不修改 Session |
| 大型文档撤销性能 | History 集中管理快照 | 未来可替换保存策略；当前不引入复杂增量恢复 |
| 树/明细显示变化 | 纯 `TreeRenderer` | 输出变化不影响图形行为或 SVG 编码 |

**按名字分派的两个待重构点**：`CommandRouter` 的命令名映射、`ShapeFactory` 的类型名映射。Phase 1 仍集中保留这两处，按作业要求标为待重构。后续将替换成外部注册机制及能力/schema 校验，避免增加插件时修改内置表。其他地方不使用 `switch(tag)` 分派图形行为；容器能力通过类协议处理。属性名校验不是图形类型分派。

## 3. 关键行为与边界决策

### 3.1 事务和历史

1. 分词/命令解析成功后，编辑在当前文档的**克隆**上执行。
2. `apply` 全部成功才发布新文档、增加一个 undo 单元并清空 redo。
3. 任意异常由 CLI 统一输出一行 `error:`；草稿被丢弃。失败不会改变当前文档、默认路径或历史栈。
4. `undo/redo` 恢复完整快照，不重新解析或执行输入命令。
5. 成功的 `init/read/save/canvas w h` 清空历史并设屏障；undo 和 redo 都输出 `error: undo not allowed after io command`。
6. 下一条**成功的编辑命令**重新解禁，但 IO 之前的历史不恢复。`tree/show/help/canvas` 查询以及失败命令不改历史。

这里的失败原子性是对预期校验、XML、文件错误的进程内保证，不涵盖断电或进程被强行结束。

### 3.2 树结构与顺序

- id 全文档唯一、区分大小写；CLI id 必填，非空且不含空白。内部根节点不暴露为可寻址图形。
- `create ... in gid` 支持全部六种类型；目标必须存在且为 `g`。
- `group` 先检查重复 id、重复选择和祖先/子孙冲突，再修改草稿。
- “保持相对顺序”按分组前文档的深度优先绘制顺序理解，**不按命令参数顺序**。
- 需求未明确跨父级分组的新组归属：本实现约定，同父级时新组占首个被选元素的槽位；跨父级时新组放到根级、插在首个被选元素所属顶层节点的位置。未被选的原容器仍保留。
- `addto` 将目标移为最后一个子节点；拒绝把自己或祖先移入后代。
- `ungroup` 只允许解散非根级普通组，子元素原序占据组所在槽位；根级组按作业要求拒绝。
- `front` 表示绘制到同级最上方，对应 SVG 子列表最后；`back` 对应列表最前。撤销可恢复原位置。
- 几何宽、高、半径及 stroke-width 不得为负；允许零尺寸与负坐标。数值必须有限，缩放因子必须为正。

### 3.3 SVG 读写范围

- 使用严格 SAX XML 解析，支持六种内置元素及嵌套 `g`；XML 文本实体、CDATA、中文和空 text 可读回。序列化正确转义文本与属性，输出 SVG 命名空间与 viewBox。
- 首先扫描所有显式 id，再给缺 id 的元素分配标签名+最小可用正整数，避免与文件后面尚未处理的 id 冲突。警告仅在整个读取成功后发布。
- 可保存解析后的额外普通属性，例如 `font-size` 和 `text-anchor`；但 `set` 仍严格遵守作业白名单。
- 保存使用同目录临时文件，完整写入后重命名替换；失败清理临时文件。只在保存成功后更新默认路径与历史屏障。
- `save` 不带参数使用当前默认路径；读取成功后该路径为读取路径，显式另存成功后更新为另存路径。
- 宽高支持无单位数值或 px。缺省宽高按 800×600。保留合法的原 viewBox；初建文档保存时生成 `0 0 width height`。`canvas` 修改宽高，不改外部导入的自定义 viewBox。
- 额外支持 `translate` 和正的等比 `scale`，按 SVG 运算顺序归一化**几何坐标**；与 CLI 的 scale 一致，不额外缩放字号、描边宽度。这不等同于完整的任意 transform 视觉保真。
- 旋转、倾斜、非等比变换、path、defs/use、嵌套 tspan、DOCTYPE、自定义实体等超出本阶段导入范围，明确报错。不能作为通用 SVG 无损编辑器使用。
- `ungroup` 只执行题目规定的结构提升；若组设置了被子节点继承的样式，解组后继承来源随之改变。未实现通用 SVG 样式展开或 CSS 计算。

## 4. 与 AI 协作的过程记录

以下是本次真实发生的关键讨论和迭代摘要，不是虚构多轮开发史，也不把本次对话替换成伪造的人类审查记录。

| 阶段 | 讨论/发现 | 确认和调整 |
|---|---|---|
| 需求阅读 | Codex 读取本机 phase_cli_1.md，初次终端输出中文乱码 | 显式设置 UTF-8 输出后重读全文，确认 TypeScript/OOP、Command、两处分派、box 阶段边界及特殊 ungroup 规则 |
| 交付方式 | 用户明确要求一次大提交，随后要求直接开始开发 | 按该明确选择开发后统一提交；不伪造逐步提交。用户后续说明“暂时不推送”，因此只形成本地仓库与 final 标签 |
| 架构与历史 | 普通逐条逆操作需要单独恢复分组前父级、顺序、子孙及浮点数 | 采用 Command + 完整快照；所有编辑先执行在草稿上，成功才发布；添加递归溢出测试验证先修改的兄弟节点也会回滚 |
| 分组歧义 | 原需求未指定跨父级分组的新组位置、参数顺序和绘制顺序冲突时如何处理 | 选取原文档绘制顺序；将新组归属规则明确写入 3.2，并测试同父级、跨父级和祖先冲突 |
| 环境依赖 | 标准包管理器未在 PATH，访问包仓库连接失败 | 使用本机已有 Node、sax-js 和编译器完成验证；将 XML 解析器原样随源码提供并保留许可证，运行/功能测试无需下载依赖 |
| 首轮测试 | 44 项中一项预期将“一个组+六个子元素”错误计为 8 | 核对 XML 后修正测试为 7；没有修改实现去迁就错误预期 |
| 往返稳定性 | 修正计数后，同一测试进一步暴露根属性插入顺序导致再次保存文本不稳定 | 在编码入口按属性名排序；保留严格编码一致性断言，再次保存结果现已稳定 |
| 类型验证 | 初期复用环境编译器时，Node 类型声明没有自动进入检查范围 | tsconfig 显式声明 `types: ["node"]`，在工程目录用独立编译器 API 检查工具验证；运行时类型擦除不能算类型检查通过 |
| 交付检查 | 需交付真实可复现的功能和架构验证 | 完成功能/集成测试、严格类型检查、依赖/类文件名检查；仓库与文档保持同一最终版本 |

当前文档不声称本地单次提交满足原作业“分步推进，禁止 one-shot”的历史要求，也不声称已经推送远程。两者均按本次用户明确选择处理。开发过程讨论在本节如实留存。

## 5. 一致性自查

### 5.1 模块划分

实际 `src/` 与 2.1 的七个模块及组合根一致。图形类均独立文件，几何行为位于模型内，没有把 Shape 退化为仅公共数据的结构。字段主要使用 JavaScript `#private`，读取子列表和属性时返回复制值，命令通过行为方法编辑。

修订记录：最初计划使用外部安装的 sax 运行依赖，因环境连接失败改为 `vendor/sax` 原样依赖及本地类型绑定；增加 `THIRD_PARTY_NOTICES.md`。类型检查工具采用编译器 API，便于独立执行与报告。上述变更已纳入模块表与依赖图的说明；第三方依赖不属于自有面向对象类。

### 5.2 依赖方向

`tools/check-architecture.mjs` 对实际源文件扫描通过；当前未发现违反 2.4 的静态依赖。抽查如下：

| 抽查代码 | 实际依赖 | 与方案的关系 |
|---|---|---|
| `Session.ts` | domain、History、DocumentStore、EditCommand | 未引入文件适配器或 fs，符合应用层规则 |
| `MoveCommand.ts` | EditCommand、SvgDocument | 调用 Shape.move，不按标签分派 |
| `Group.ts` | Shape | 递归操作子节点，未引入 CLI/存储 |
| `FileDocumentStore.ts` | DocumentStore、SvgCodec、SvgDocument、Node 文件 API | 文件 IO 在基础设施层，符合规则 |
| `TreeRenderer.ts` | Shape、SvgDocument | 只返回字符串，不输出或修改模型 |
| `main.ts` | 工厂、编码器、文件适配器、Session、CLI | 外层组合根创建依赖 |

两个有意保留的集中分派表已在 2.5 标注为后续待重构项，不声称 Phase 1 已做到零内核改动插件扩展。

## 6. 功能完整性和质量保证

### 6.1 功能覆盖矩阵

| 要求 | 实现位置 | 自动验证要点 |
|---|---|---|
| init/read/save/canvas | 对应命令、Session、FileDocumentStore | 默认画布、读回、默认保存路径、尺寸、失败不切换文档 |
| 六种 create 与 `in` | CreateCommand、ShapeFactory、SvgDocument.add | 几何、嵌套、缺参、未知类型、目标容器类型 |
| move/scale/set | 对应命令、Shape 子类 | 叶子和组、多层递归、全部几何属性、样式及文本白名单 |
| delete | DeleteCommand、SvgDocument.delete | 删除子树、撤销整棵恢复 |
| group/ungroup/addto | 对应命令、SvgDocument | 同/跨父级顺序、槽位恢复、根级解组限制、防环 |
| front/back | 对应命令、SvgDocument.reorder | 仅同级变化、绘制顺序、可撤销 |
| tree/show/help | 对应命令、TreeRenderer | 树中内联几何、子树、父级、属性、查询不改历史 |
| undo/redo | History、EditCommand、Session | 一命令一单元、分组原子性、新编辑清 redo、IO 屏障 |
| id 与错误约定 | SvgDocument、SvgCodec、Cli | 大小写敏感、全局唯一、预留显式 id、补号警告、统一单行错误 |
| XML 与文件质量 | SvgCodec、FileDocumentStore | 中文、转义、空文本、命名空间、重复 id、损坏 XML、真实磁盘读写 |
| CLI 交互入口 | Repl、Tokenizer、子进程测试 | 引号、注释、标准输入、stderr、退出码、脚本回放 |
| OOP 与依赖 | 源码、架构检查工具 | 一类一文件、内层 IO 隔离、模块依赖约束 |

### 6.2 检查命令

```sh
npm install
npm run check
```

无需开发依赖即可单独验证功能和架构：

```sh
node --test test/*.test.ts
node tools/check-architecture.mjs
node src/main.ts --script examples/flowchart.cli
```

本次实际结果：**44 项自动化测试全部通过**；**TypeScript 6.0.3 严格类型检查为 0 diagnostics**；**46 个自有 TypeScript 源文件、107 个允许的模块 import 检查通过**。测试覆盖的是可执行行为，不以“调用没有抛错”替代结果断言；大量失败场景比较完整序列化快照，并继续执行 undo/redo 检验历史未污染。

测试包括真实临时文件及真实 CLI 子进程；临时目录由测试独立创建，结束后删除。脚本测试将输出改写到临时目录，不污染版本管理中的样例文件。CI 工作流已提供，但本次未推送，因此没有远端 CI 执行记录。未执行浏览器人工视觉验收，XML 的可读回与结构验证不等于浏览器视觉保真证明。

### 6.3 局限与后续事项

- 后续按需要接入远程仓库并推送 main 与 final；当前无远端地址。
- 尚无动态图形/命令插件加载，box 按阶段边界保持不支持。
- 大型文档的查找、克隆和历史占用尚未优化；未进行压力测试或异常断电恢复测试。
- SVG 导入和解组的样式/变换边界见 3.3，未实现完整 CSS、任意仿射变换和通用 SVG 规范。
- 架构检查采用静态 import 扫描，不是完整编译器级依赖证明；需要结合代码审查理解行为。

上述局限不作为已完成的功能宣传，也不以占位实现冒充后续阶段功能。
