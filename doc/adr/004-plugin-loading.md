# ADR 004：加载与声明校验采用暂存注册

状态：采用。

代码装配和配置装配共同调用 PluginRegistrar.install。activate 只能向暂存 ExtensionRegistry 注册；成功后先比较 contributes 四类别名称集合，再原子提交到主注册表。缺省类别为空；重复声明、重复同类注册、无效接口或 activate 异常都拒绝本插件。原先成功插件不回滚，后续插件继续加载。

类别为 shapes/commands/decorators/attributes，跨类别允许同名，同类禁止。声明顺序不参与集合校验，但实际注册/装入顺序保留，决定标签顺序。配置按数组顺序处理，enabled:false 完全跳过。options 被 structuredClone 后冻结顶层再传入 activate；不影响调用方对象。

加载器先解析顶层模块路径，再读最近的 package.json 并动态 import。相对路径以配置目录为基准，包名由 createRequire(configPath).resolve 解析；不包含具体插件名称映射。顶层找不到才报 plugin not found；已解析模块求值失败或缺少传递依赖均报 failed to activate。配置整体语法或结构无效时不尝试任何可选项，以默认内置能力继续运行。

取舍：不提供卸载、异步激活并行或不可信插件沙箱；默认导出可为插件类或实例，普通函数若不是可构造插件按契约失败。模块求值副作用不属于注册回滚范围。

验证：test/phase2.test.ts 覆盖四类失败、传递依赖失败、重名、回滚、跳过、options 与继续启动。
