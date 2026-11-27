# PJ1 SVG Editor — Phase 2

TypeScript CLI SVG 编辑器与 VSCode 扩展，继续开发于 Phase 1 的同一仓库。

## 运行

需要 Node.js 22.18+，推荐 Node.js 24；运行时 XML 解析器已附带。

```sh
npm run cli
npm run cli -- --config plugins.config.json
npm run cli -- --no-plugins
```

默认启用 `stats`、`dir`、`box` 和两种树标签。`--no-plugins` 保留 Phase 1 的六种图形与 19 条命令。交互输入 `help`；相对文件路径以启动时工作目录为基准。

## 检查

```sh
npm install
npm run check
npm run test:vscode
node tools/metrics.mjs final p2
```

真实 VSCode 测试需桌面显示环境，Linux CI 使用 Xvfb。扩展开发入口位于 `vscode-extension/`，已提供 F5 启动配置和示例 SVG。

## 交付入口

- [项目文档：架构、扩展点、装配与验证](doc/README.md)
- [四条 ADR](doc/adr/)
- [Git 历史自动生成的指标](docs/metrics/README.md)
- [运行证据、真实 VSCode 截图与兼容日志](docs/evidence/)
- [Phase 1 归档说明](doc/phase1-README.md)

OCP 对照分支为 `demo/box-code` 和 `demo/box-config`。`final` 为 Phase 1 基线，`p2` 为最终通过验证的 Phase 2 版本；不移动已有标签。
