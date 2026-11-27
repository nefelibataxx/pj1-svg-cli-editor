# PJ1 Phase 2：插件实践与插件式重构

项目仍使用同一仓库。Phase 1 材料保留在 [phase1-README.md](phase1-README.md) 与 Git `final` 基线；本阶段不移动已有标签。最终验证版本用 `p2` 标识。

## 1. 运行与材料入口

需要 Node.js 22.18+，推荐 24。运行 CLI 无需下载运行依赖；开发检查使用 `npm install`。

```sh
npm run cli                                  # 代码装配：内置能力 + 四个可选插件包
npm run cli -- --config plugins.config.json   # 配置装配：同一插件与注册路径
npm run cli -- --no-plugins                   # 仅 Phase 1 内置能力
npm run check                                # 类型、所有 CLI 测试、架构及扩展解析测试
npm run test:vscode                          # 下载官方 VSCode 并运行真实宿主测试
node tools/verify-ocp.mjs
node tools/verify-transcripts.mjs
node tools/metrics.mjs final p2
```

Linux 真实宿主需要图形显示服务，CI 使用 `xvfb-run -a npm run test:vscode`。直接开发扩展的 F5 配置见 [扩展说明](../vscode-extension/README.md)。

| 材料 | 路径 |
|---|---|
| 内核与公开 API | `src/api.ts`、`src/domain`、`src/application`、`src/extensions` |
| 宿主、代码装配与加载器 | `src/host`；顶层 `src/main.ts` |
| 内置能力及新增插件 | `plugins/builtin-shapes`、`builtin-commands`、`stats`、`dir`、`shape-box`、`tree-star` |
| VSCode 源码与可直接启动的构建 | `vscode-extension/src`、`vscode-extension/dist` |
| OCP 演示分支 | `demo/box-code`、`demo/box-config` |
| 会话输入、预期输出 | `doc/transcript/*.txt`、`doc/transcript/expected/` |
| 机器生成的差异与兼容证据 | `docs/evidence/ocp-proof.json`、`transcript-results.json` |
| 行数、文件职责与复杂度 | `docs/metrics/README.md`、`report.json`，由工具从 Git 生成 |
| 真实宿主证据 | `docs/evidence/host-results.json` 和三个 PNG；生成来源为 GitHub Actions 的官方 VSCode 测试宿主 |

## 2. VSCode 扩展实践

### 职责、注册与回调

VSCode 负责 Explorer、原生 Outline、源码编辑、文本位置到光标的导航、文档变化调度和扩展生命周期。扩展负责判断文件是否为 SVG 普通文件、返回装饰信息，以及将 XML 转换成带层次和源码范围的 DocumentSymbol。

`activate(context)` 创建两个 provider 实例，通过 `window.registerFileDecorationProvider` 和 `languages.registerDocumentSymbolProvider` 注册，并把返回的 Disposable 放入 subscriptions。VSCode 在需要显示 Explorer 项或刷新大纲时回调 provider；扩展不维护第二套 Explorer/Outline，也不监听键盘模拟导航。

`SvgFileDecorationProvider` 使用 workspace.fs.stat，只有 `.svg` 普通文件返回 `[]`，大小写不敏感；目录不装饰，不向父目录传播。不写文件名或文件内容。`SvgDocumentSymbolProvider` 每次解析当前 getText，不缓存旧文档；符号 name 含标签名和可选 id，range 覆盖完整元素，selectionRange 对准开始标签名。XML 未完成或损坏时返回空数组，后续输入合法内容仍可恢复。

### Decorator / Adapter 对照

文件装饰在视觉目的上类似 Decorator：不改变资源本身而增加展示信息。但这里不是经典的“装饰类实现与被包装对象相同接口，并把调用转发给被包装对象”。provider 不包装一个文件对象来转发读写，而是实现 VSCode 的回调接口，由宿主组合附加信息。因此不能仅因名称 FileDecoration 就声称完整套用了 GoF Decorator。

大纲 provider 更接近 Adapter：源侧为 XML 解析结果和字符偏移，目标侧为 VSCode DocumentSymbol/Range 协议；provider 转换层次、名称和坐标。两种功能均利用对象组合和控制反转。CLI 的 TreeDecorator 则是明确的可组合行尾标签策略，允许并行提供多个标签，也不等同于递归包装整个 Shape。

### 复用评估

复用了同一版严格 SAX 解析器及 XML 实体语义，没有复用 Phase 1 的可编辑模型或 SvgCodec：编辑器大纲必须保留无 id 元素和源文件精确偏移，允许暂时不完整文本，且应显示根及任意 XML 标签；CLI 则会补 id、约束图形集合并做几何归一化，模型还丢失原始源码范围。直接复用会错误改写语义并无法定位。新的 SvgOutlineParser 只生成 OutlineNode，纯解析器可独立测试。

### 真实验证与截图

本机桌面控制超时，未把参考图或合成图伪装成截图。后改用隔离 CI 的官方 VSCode 扩展测试宿主；`tools/run-vscode-host.cjs` 使用 @vscode/test-electron，`vscode-extension/test/host.cjs` 在真实 API 中验证装饰、嵌套层次、第三行 selectionRange、编辑更新、损坏输入恢复和磁盘 SVG 字节不变。Linux 虚拟显示中截图，结果随最终验证提交保存。

![SVG 文件装饰](../docs/evidence/vscode-svg-badge.png)

![原生大纲与第三行源码范围](../docs/evidence/vscode-svg-outline.png)

![未完成 XML，宿主仍正常运行](../docs/evidence/vscode-svg-incomplete.png)

测试定位证明的是 provider 交付的 selectionRange 和编辑器选中范围；截图配合展示实际宿主，不把它扩大为完整手工鼠标验收记录。最初未能在本机完成“先观察宿主再实现”的步骤；宿主交互行为在 CI 集成阶段补验，此项过程顺序偏差如实记录。

API 依据：[VSCode API](https://code.visualstudio.com/api/references/vscode-api)、[语言功能接口](https://code.visualstudio.com/api/language-extensions/programmatic-language-features)。

## 3. Phase 1 → Phase 2 架构

Phase 1 在工厂、命令路由器中固定枚举，TreeRenderer 和 set 直接执行自身规则。Phase 2 把具体图形与命令移入内置插件；内核仅保留图形协议、文档/事务、四个扩展契约和注册查询。默认宿主装入内置六类图形和原有 19 条命令，再按代码或配置装入可选插件。

### 重构前（PlantUML）

```plantuml
@startuml
package CLI
package Commands
package Application
package Domain
package "Fixed ShapeFactory" as Factory
package Infrastructure
CLI --> Commands
Commands --> Application
Commands --> Domain
Commands --> Factory
Application --> Domain
Factory --> Domain
Infrastructure --> Factory
@enduml
```

### 重构后（PlantUML）

```plantuml
@startuml
top to bottom direction
package "Host / codePlugins / PluginLoader" as Host
package "PluginRegistrar" as Registrar
package "Public API / four contracts" as API
package "Kernel / registry / document / history" as Kernel
package "Builtin plugins" as Builtins
package "stats / dir / shape-box / tree-star" as Plugins
package "CLI / SVG adapters" as Adapters
Host --> Registrar
Host --> Builtins
Host --> Plugins
Registrar --> API
Registrar --> Kernel
Builtins --> API
Plugins --> API
Kernel --> API
Adapters --> Kernel
@enduml
```

API 是内核侧的公开边界，不是独立运行时包。`src/api.ts` 导出公开领域抽象与契约；插件只能导入这个入口及自己的包，不允许导入私有内核实现、宿主或其他插件。内核不依赖 plugins；宿主允许依赖两侧以完成组合。`tools/check-architecture.mjs` 实际扫描这些约束和一类一文件规则；插件入口 index.ts 允许承载该包的单个激活类，文件名是包入口例外。

## 4. 可核验的扩展点清单

| 内核接口 | 职责与内核调用位置 | 现有类实现 | 未装可选插件时 | 契约违反时的处理 |
|---|---|---|---|---|
| `ShapeProvider`（`src/extensions/ShapeProvider.ts`） | `ShapeFactory.create()` 以 name 找 provider；`fromSvg()` 按 supports 和 priority 选择恢复器 | 内置 PrimitiveProvider、GroupProvider；BoxProvider | 六种默认类型保留；box 报 unknown shape type；data-kind 的 g 可降级读回 | 注册检查名称、方法、有限优先级；返回非 Shape 或错误 id 报 invalid shape provider result；同最高优先级报 ambiguous；创建/读回异常不发布文档 |
| `Command`（`src/application/Command.ts`） | `CommandRouter.parse()` 查询原型的 name 和 create(args)，`Cli.run()` 调用 execute | 内置命令类；StatsCommand；DirCommand | 原 19 条命令和 help；stats/dir 返回 unknown command，help 无可选条目 | 注册必须有 help/create/execute；非法 create 返回值报 invalid command result；执行异常统一为单行 error。编辑插件必须使用公开 EditCommand 参与事务 |
| `TreeDecorator`（`src/extensions/TreeDecorator.ts`） | `TreeRenderer.tree()` 的 labels() 对根行和每个节点按注册顺序调用 decorate | ModifiedStar；BoxTypeDecorator | 不追加标签，原 tree 输出逐字节不变 | 抛错报 tree decorator failed；非字符串、换行或修改渲染草稿报 invalid tree decorator result；只在整个 tree 成功后返回输出 |
| `AttributeHandler`（`src/extensions/AttributeHandler.ts`） | SetCommand 经注入 services 调用 `ExtensionRegistry.set()`，先 handles 再 apply | BoxAttributeHandler | 无命中时走原 Shape.set，原白名单保持；rect.label 仍报 unknown attribute | 注册校验稳定名和方法；handles 变更文档会报错；多命中拒绝；apply 抛错不 fallback，草稿/历史整体回滚 |

注册时同类别名称全局唯一，错误为 `error: duplicate registration: category/name`。不要求跨类别名称唯一。命令的语法/help 文案由命令实例提供，动态 help 会追加已装入可选命令自己的文案；无可选命令时保留 Phase 1 的整段 help。

## 5. 装配方式、配置与加载器

### A：代码装配

`src/host/codePlugins.ts` 创建 StatsPlugin、DirPlugin、ShapeBoxPlugin、TreeStarPlugin，读取各包 package.json，并统一经过 PluginRegistrar.install。新增代码插件只改这一顶层文件，不修改内核或既有插件。

### B：配置装配

```json
{
  "plugins": [
    { "module": "./plugins/stats" },
    { "module": "./plugins/dir" },
    { "module": "./plugins/shape-box", "options": { "fill": "#4a90d9" } },
    { "module": "./plugins/tree-star" }
  ]
}
```

相对路径以配置文件所在目录为基准；包名由运行环境的标准模块解析查找，可使用已安装的 JS 包。相对 TypeScript 源包可直接由 Node 运行；发布到 node_modules 的包建议提供编译 JS，避免 Node 对依赖目录 TypeScript 擦除的限制。enabled:false 不解析、不求值、不注册。options 原样按对象传递（复制并冻结顶层）；box 支持字符串 fill 选项，其余当前插件不需要选项。

每包用 contributes 的 shapes、commands、decorators、attributes 列出稳定名称，缺省为空。两个装配入口均调用同一 Registrar，不能通过代码装配绕过清单校验。加载器没有具体包名映射或条件导入。

| 失败 | 精确前缀/格式 | 启动结果 |
|---|---|---|
| 顶层解析不到 | `error: plugin not found: <module>` | 继续下一项 |
| 没有 default | `error: plugin has no default export: <module>` | 本插件无注册，继续 |
| 清单不匹配 | `error: plugin manifest mismatch: <name> (declared: ..., registered: ...)` | 丢弃暂存 |
| 激活/模块求值/传递依赖失败 | `error: plugin failed to activate: <name> (<reason>)` | 丢弃暂存，保留已有成功项 |
| 同类重名 | `error: duplicate registration: <category>/<name>` | 当前插件全部拒绝 |
| 配置语法或结构无效 | `error: invalid plugin config` | 不加载可选项，以默认内置能力启动 |

错误通过宿主 stderr 报告，但插件加载错误不终止 REPL。契约不是不可信代码沙箱，文件副作用或任意修改进程不在回滚范围。详见 [ADR 004](adr/004-plugin-loading.md)。

## 6. 核心设计决策

- [ADR 001：属性冲突、纯查询与原子事务](adr/001-attribute-transactions.md)。多命中拒绝；一次 set 一个 undo 单元。
- [ADR 002：box 所有权、子部件 id、读回降级](adr/002-box-readback.md)。已安装但损坏的 box 拒绝整次读取；未安装则降级 g。
- [ADR 003：dirty 按内容比较、祖先传播、标签顺序](adr/003-dirty-labels.md)。新节点立即标星，undo 回保存点消星；默认 `(box) *`。
- [ADR 004：暂存激活与清单校验时机](adr/004-plugin-loading.md)。A/B 经过同一事务注册路径。

继续使用 Command + Memento：重构没有把历史恢复分散给插件。Composite 的容器能力通过公开 Group/Shape 协议表达，box 的特殊性仅在新插件中实现。属性扩展不会把 label 塞进内核白名单。

### dir 的 Adapter 角色

| 角色 | 接口/类 | 职责 |
|---|---|---|
| Target | DirectoryAccess、DirectoryEntry（内核公开契约） | 当前目录和直接子项的抽象 |
| Adaptee | Node fs.readdirSync、process.cwd | 平台目录访问 API |
| Adapter | NodeDirectoryAccess | 将 Dirent 映射为目录/文件/链接/其他项 |
| Client | DirCommand | 参数规则、稳定排序、文本格式和错误翻译，只依赖 Target |

目录在前、文件其次，组内按 JS 字符串序比较，不依赖系统 locale；隐藏项保留。链接显示 `[LINK]`，其他特殊项 `[OTHER]`，均不遍历目标。read/save 不调用 chdir。目录读取失败仍不影响 SVG 文档、保存基线和历史。独立替身与临时目录验证见 test/dir.test.ts、test/phase2.test.ts。

## 7. OCP、兼容性与独立测试证据

`demo/box-code` 的接入提交只增加 shape-box 包、其独立测试并修改 `src/host/codePlugins.ts`。`demo/box-config` 从相同命令插件阶段分叉，只增加同一个包及测试并修改 plugins.config.json，没有修改既有运行代码。它是实际替代装配方案的独立提交，不伪装为顺序发生的另一段开发史。

```sh
git diff --name-status demo/box-code^ demo/box-code
git diff --name-status demo/box-config^ demo/box-config
node tools/verify-ocp.mjs
```

验证脚本同时确认被排除路径实际存在，检查既有内核/插件差异为空。GitHub 克隆后可使用 origin/demo/... 远端分支名，脚本会自动识别。两个演示分支还被实际检出为临时源码树执行 box 会话并比较完整 stdout、stderr 和退出码。

`tools/verify-transcripts.mjs` 从 Git `final` 物化原版源码，对可选插件全部禁用的当前版本进行逐字节比较；远端 final 尚未补建时使用对应 Phase 1 提交作为基线。还分别用代码和配置装配执行 cli-1、box、stats/dir 会话。输入文件不含提示符或示例输出；预期日志独立保存。dir 在内容固定的临时目录执行，所有日志都写在该目录之外。没有用“无输出 diff”替代实际执行。

独立插件测试可分别运行包中的 npm test；stats、dir、box、modified-star 的单元测试不依赖其他可选插件。集成测试覆盖全装配、禁用默认、属性回滚、必要部件保护、加载器全部失败路径与恢复。模块求值失败与传递依赖失败有独立断言，避免误报顶层 not found。

## 8. 指标、一致性与 AI 检查修正

指标以 [生成报告](../docs/metrics/README.md) 为准。`tools/metrics.mjs` 从 Git 历史读取真实文件，分类统计 kernel/assembly/plugins；VSCode 单独分类。排除依赖、类型声明、测试、工具和构建产物。逐函数用 TypeScript AST 计算 `1 + if/三目/循环/case/catch/&&/||/??` 的 McCabe 近似，嵌套函数分别计数。没有手填行数或复杂度。它用于说明复杂度的转移，不保证所有指标都会降低。

阶段提交包括扩展实践、四个扩展点、首次指标、命令插件、box 双装配证明、树标签、契约测试和收尾材料。GitHub API 上传会重建提交元数据，故本地和远端对象 SHA 可以不同；阶段消息/顺序和源码树按实际开发同步，不伪造开发步骤。演示脚本按分支引用定位，避免依赖仅本地可见的 SHA。

| 实际检查/发现 | 修正与依据 |
|---|---|
| SAX 解析器原有最小类型声明没有源码位置字段 | 补充实际存在的 position/startTagPosition 声明，并用源码切片验证 selection/full range，而非猜测行号 |
| 将原来直接 new 的工厂重构后，旧测试尚未注入内置插件 | 测试支持层统一装配默认内置能力；测试断言保留，重新运行原 44 项行为测试 |
| 图形参数校验若改用通用 arity 文案会改变 Phase 1 错误反馈 | 内置 provider 保留原 invalid parameters 文案；另用真实 final 会话检查完整输出 |
| 只在 happy path 注册插件不能说明开闭原则或回滚成立 | 暂存注册、清单校验、重名、部分失败及传递依赖用例；保留 A/B 两个可执行差异提交 |
| 本机编辑器无法启动/桌面控制超时 | 改由 CI 官方 VSCode 验证并截图；没有使用附件参考图作为自己的运行结果 |
| 仅设置星号集合不能保证 undo 回到保存点消星 | 选用内容快照比较，按子树传播；验证保存→编辑→undo，以及两个实例状态隔离 |
| 后续新增插件可能悄悄引入私有依赖 | 架构脚本限制插件只导入 public API 与自身包；当前全部通过 |

实际目录与架构说明一致。自有实现维持类封装和多态；没有在内核中枚举 box/stats/dir/标签名。加载器与宿主分开，新增插件不改加载器。未实现不可信插件沙箱、卸载或大型文档性能优化；Phase 1 导入规范范围与几何缩放语义继续保留。

## 9. 最终验收状态

最终状态以 `p2` 提交、对应 Actions 结果、host-results.json 和机器生成报告共同核对。CI 成功后才记录真实宿主截图并创建 p2；如果标签已存在，工作流拒绝移动。Phase 1 的远端 final 若尚不存在，只补建到原 Phase 1 提交，不覆盖任何已有标签。

不能仅凭本地解析单元测试断言 VSCode UI 通过，也不能把阶段分支未执行的空 diff 作为证明。本仓库分别提供这些验证层次及其输出，供验收者复跑。
