# 从 Git 历史生成的指标

生成命令：`node tools/metrics.mjs final HEAD`。源码提交：fe023cec163f6e91a1a96d1f7e4590243c5fea28；基线：3f284f0abad0229a0918a50ee3f8e0beb0077af8。

| 分类 | 文件数 | 行数 | 圈复杂度总和 | 复杂度增量 |
|---|---:|---:|---:|---:|
| kernel | 45 → 28 | 807 → 689 | 370 → 349 | -21 |
| assembly | 1 → 5 | 9 → 109 | 0 → 61 | 61 |
| plugins | 0 → 48 | 0 → 517 | 0 → 205 | 205 |
| vscode | 0 → 5 | 0 → 74 | 0 → 25 | 25 |

复杂度为逐函数 AST 计算的 McCabe 近似，条件规则见 report.json；不是第三方分析器的等价结果。依赖、声明、测试、构建产物排除；VSCode 独立列出，不加入 CLI 增量。

| 文件 | 分类 | 职责 | 行数 | 圈复杂度 |
|---|---|---|---:|---:|
| plugins/builtin-commands/AddToCommand.ts | plugins | 提供注册的扩展能力 (AddToCommand) | 11 | 3 |
| plugins/builtin-commands/BackCommand.ts | plugins | 提供注册的扩展能力 (BackCommand) | 11 | 3 |
| plugins/builtin-commands/BuiltinCommandsPlugin.ts | plugins | 提供注册的扩展能力 (BuiltinCommandsPlugin) | 45 | 2 |
| plugins/builtin-commands/CanvasCommand.ts | plugins | 提供注册的扩展能力 (CanvasCommand) | 9 | 4 |
| plugins/builtin-commands/CreateCommand.ts | plugins | 提供注册的扩展能力 (CreateCommand) | 20 | 8 |
| plugins/builtin-commands/DeleteCommand.ts | plugins | 提供注册的扩展能力 (DeleteCommand) | 11 | 3 |
| plugins/builtin-commands/FrontCommand.ts | plugins | 提供注册的扩展能力 (FrontCommand) | 11 | 3 |
| plugins/builtin-commands/GroupCommand.ts | plugins | 提供注册的扩展能力 (GroupCommand) | 11 | 4 |
| plugins/builtin-commands/HelpCommand.ts | plugins | 提供注册的扩展能力 (HelpCommand) | 29 | 4 |
| plugins/builtin-commands/InitCommand.ts | plugins | 提供注册的扩展能力 (InitCommand) | 9 | 5 |
| plugins/builtin-commands/MoveCommand.ts | plugins | 提供注册的扩展能力 (MoveCommand) | 11 | 3 |
| plugins/builtin-commands/ReadCommand.ts | plugins | 提供注册的扩展能力 (ReadCommand) | 9 | 3 |
| plugins/builtin-commands/RedoCommand.ts | plugins | 提供注册的扩展能力 (RedoCommand) | 9 | 3 |
| plugins/builtin-commands/SaveCommand.ts | plugins | 提供注册的扩展能力 (SaveCommand) | 9 | 3 |
| plugins/builtin-commands/ScaleCommand.ts | plugins | 提供注册的扩展能力 (ScaleCommand) | 11 | 3 |
| plugins/builtin-commands/SetCommand.ts | plugins | 提供注册的扩展能力 (SetCommand) | 14 | 4 |
| plugins/builtin-commands/ShowCommand.ts | plugins | 提供注册的扩展能力 (ShowCommand) | 12 | 4 |
| plugins/builtin-commands/TreeCommand.ts | plugins | 提供注册的扩展能力 (TreeCommand) | 12 | 4 |
| plugins/builtin-commands/UndoCommand.ts | plugins | 提供注册的扩展能力 (UndoCommand) | 9 | 3 |
| plugins/builtin-commands/UngroupCommand.ts | plugins | 提供注册的扩展能力 (UngroupCommand) | 11 | 3 |
| plugins/builtin-commands/index.ts | plugins | 提供注册的扩展能力 (module) | 1 | 0 |
| plugins/builtin-shapes/BuiltinShapesPlugin.ts | plugins | 提供注册的扩展能力 (BuiltinShapesPlugin) | 18 | 6 |
| plugins/builtin-shapes/Circle.ts | plugins | 提供注册的扩展能力 (Circle) | 8 | 3 |
| plugins/builtin-shapes/Ellipse.ts | plugins | 提供注册的扩展能力 (Ellipse) | 8 | 3 |
| plugins/builtin-shapes/GroupProvider.ts | plugins | 提供注册的扩展能力 (GroupProvider) | 11 | 6 |
| plugins/builtin-shapes/Line.ts | plugins | 提供注册的扩展能力 (Line) | 8 | 3 |
| plugins/builtin-shapes/PrimitiveProvider.ts | plugins | 提供注册的扩展能力 (PrimitiveProvider) | 24 | 16 |
| plugins/builtin-shapes/Rect.ts | plugins | 提供注册的扩展能力 (Rect) | 8 | 3 |
| plugins/builtin-shapes/Text.ts | plugins | 提供注册的扩展能力 (Text) | 14 | 6 |
| plugins/builtin-shapes/index.ts | plugins | 提供注册的扩展能力 (module) | 1 | 0 |
| plugins/dir/DirCommand.ts | plugins | 提供注册的扩展能力 (DirCommand) | 15 | 10 |
| plugins/dir/DirPlugin.ts | plugins | 提供注册的扩展能力 (DirPlugin) | 8 | 2 |
| plugins/dir/NodeDirectoryAccess.ts | plugins | 提供注册的扩展能力 (NodeDirectoryAccess) | 8 | 6 |
| plugins/dir/index.ts | plugins | 提供注册的扩展能力 (module) | 1 | 0 |
| plugins/shape-box/Box.ts | plugins | 提供注册的扩展能力 (Box) | 16 | 23 |
| plugins/shape-box/BoxAttributeHandler.ts | plugins | 提供注册的扩展能力 (BoxAttributeHandler) | 10 | 6 |
| plugins/shape-box/BoxProvider.ts | plugins | 提供注册的扩展能力 (BoxProvider) | 17 | 6 |
| plugins/shape-box/BoxRect.ts | plugins | 提供注册的扩展能力 (BoxRect) | 6 | 3 |
| plugins/shape-box/BoxText.ts | plugins | 提供注册的扩展能力 (BoxText) | 9 | 6 |
| plugins/shape-box/BoxTypeDecorator.ts | plugins | 提供注册的扩展能力 (BoxTypeDecorator) | 6 | 2 |
| plugins/shape-box/ShapeBoxPlugin.ts | plugins | 提供注册的扩展能力 (ShapeBoxPlugin) | 10 | 3 |
| plugins/shape-box/index.ts | plugins | 提供注册的扩展能力 (module) | 1 | 0 |
| plugins/stats/StatsCommand.ts | plugins | 提供注册的扩展能力 (StatsCommand) | 13 | 7 |
| plugins/stats/StatsPlugin.ts | plugins | 提供注册的扩展能力 (StatsPlugin) | 3 | 1 |
| plugins/stats/index.ts | plugins | 提供注册的扩展能力 (module) | 1 | 0 |
| plugins/tree-star/ModifiedStar.ts | plugins | 提供注册的扩展能力 (ModifiedStar) | 14 | 11 |
| plugins/tree-star/TreeStarPlugin.ts | plugins | 提供注册的扩展能力 (TreeStarPlugin) | 3 | 1 |
| plugins/tree-star/index.ts | plugins | 提供注册的扩展能力 (module) | 1 | 0 |
| src/api.ts | kernel | 组合或公开API (module) | 15 | 0 |
| src/application/Arguments.ts | kernel | 执行用例、事务与历史 (Arguments) | 13 | 10 |
| src/application/Command.ts | kernel | 执行用例、事务与历史 (Command) | 11 | 2 |
| src/application/DocumentStore.ts | kernel | 执行用例、事务与历史 (DocumentStore) | 5 | 0 |
| src/application/EditCommand.ts | kernel | 执行用例、事务与历史 (EditCommand) | 8 | 1 |
| src/application/History.ts | kernel | 执行用例、事务与历史 (History) | 29 | 8 |
| src/application/Session.ts | kernel | 执行用例、事务与历史 (Session) | 47 | 15 |
| src/cli/Cli.ts | kernel | 输入分词、命令路由与终端 (Cli) | 13 | 5 |
| src/cli/CommandRouter.ts | kernel | 输入分词、命令路由与终端 (CommandRouter) | 13 | 6 |
| src/cli/Repl.ts | kernel | 输入分词、命令路由与终端 (Repl) | 28 | 15 |
| src/cli/Tokenizer.ts | kernel | 输入分词、命令路由与终端 (Tokenizer) | 16 | 12 |
| src/domain/GeometryShape.ts | kernel | 封装图形与文档不变量 (GeometryShape) | 34 | 13 |
| src/domain/Group.ts | kernel | 封装图形与文档不变量 (Group) | 28 | 19 |
| src/domain/Shape.ts | kernel | 封装图形与文档不变量 (Shape) | 37 | 25 |
| src/domain/SvgDocument.ts | kernel | 封装图形与文档不变量 (SvgDocument) | 100 | 67 |
| src/extensions/AttributeHandler.ts | kernel | 公开扩展契约及注册调用 (module) | 7 | 0 |
| src/extensions/BuiltinServices.ts | kernel | 公开扩展契约及注册调用 (module) | 10 | 0 |
| src/extensions/DirectoryAccess.ts | kernel | 公开扩展契约及注册调用 (module) | 2 | 0 |
| src/extensions/ExtensionRegistry.ts | kernel | 公开扩展契约及注册调用 (ExtensionRegistry) | 43 | 37 |
| src/extensions/PluginContext.ts | kernel | 公开扩展契约及注册调用 (module) | 12 | 0 |
| src/extensions/ShapeProvider.ts | kernel | 公开扩展契约及注册调用 (module) | 9 | 0 |
| src/extensions/TreeDecorator.ts | kernel | 公开扩展契约及注册调用 (module) | 4 | 0 |
| src/factory/ShapeFactory.ts | kernel | 按注册能力创建与读回图形 (ShapeFactory) | 23 | 12 |
| src/host/PluginLoader.ts | assembly | 默认装配与插件加载校验 (PluginLoader) | 37 | 29 |
| src/host/PluginRegistrar.ts | assembly | 默认装配与插件加载校验 (PluginRegistrar) | 25 | 20 |
| src/host/codePlugins.ts | assembly | 默认装配与插件加载校验 (module) | 11 | 2 |
| src/host/createRuntime.ts | assembly | 默认装配与插件加载校验 (module) | 27 | 10 |
| src/infrastructure/FileDocumentStore.ts | kernel | XML及文件系统适配 (FileDocumentStore) | 25 | 6 |
| src/infrastructure/SvgCodec.ts | kernel | XML及文件系统适配 (SvgCodec) | 91 | 53 |
| src/infrastructure/TransformNormalizer.ts | kernel | XML及文件系统适配 (TransformNormalizer) | 19 | 17 |
| src/infrastructure/XmlElement.ts | kernel | XML及文件系统适配 (XmlElement) | 13 | 7 |
| src/main.ts | assembly | 组合或公开API (module) | 9 | 0 |
| src/presentation/TreeRenderer.ts | kernel | 生成结构树和明细 (TreeRenderer) | 34 | 19 |
| vscode-extension/src/OutlineNode.ts | vscode | SVG编辑器界面适配 (OutlineNode) | 15 | 5 |
| vscode-extension/src/SvgDocumentSymbolProvider.ts | vscode | SVG编辑器界面适配 (SvgDocumentSymbolProvider) | 16 | 3 |
| vscode-extension/src/SvgFileDecorationProvider.ts | vscode | SVG编辑器界面适配 (SvgFileDecorationProvider) | 11 | 7 |
| vscode-extension/src/SvgOutlineParser.ts | vscode | SVG编辑器界面适配 (SvgOutlineParser) | 21 | 9 |
| vscode-extension/src/extension.ts | vscode | SVG编辑器界面适配 (module) | 11 | 1 |
