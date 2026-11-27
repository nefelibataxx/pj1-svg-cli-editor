# PJ1 Phase 1 — SVG CLI 编辑器

TypeScript 面向对象实现；支持六种基础图形、嵌套容器、SVG 读写、撤销与重做。

## 运行

需要 **Node.js 22.18+**，推荐 Node.js 24。直接运行无需安装依赖，XML 解析器已随源码提供并保留许可证。

```sh
node src/main.ts
```

也可以使用作业约定的命令：

```sh
npm run cli
npm run demo
```

进入交互模式后输入 `help` 查看语法。输入结束用 Ctrl+D；Windows 可用 Ctrl+Z 后回车。

```text
init 800 600
create g scene
create rect r1 10 20 100 50 red in scene
create text title 20 45 "你好 SVG" in scene
move scene 50 20
undo
redo
tree
save demo.svg
```

保存后的 SVG 可直接用浏览器打开。相对路径相对于**启动程序时的当前目录**。

## 脚本与测试

```sh
node src/main.ts --script examples/flowchart.cli
node --test test/*.test.ts
node tools/check-architecture.mjs
```

安装开发依赖后，可执行严格类型检查和完整检查：

```sh
npm install
npm run typecheck
npm run check
```

`npm run check` 顺序执行严格 TypeScript 检查、功能/集成测试、架构规则检查。错误输出到 stderr，批量模式出现错误后继续处理后续行，最终退出码为 1；无错误时为 0。

## 提交材料

- [项目文档](doc/README.md)：架构方案、PlantUML 图、AI 协作记录、一致性自查、功能覆盖和质量保证。
- [架构图源码](doc/architecture.puml)。
- [第三方依赖说明](THIRD_PARTY_NOTICES.md)。
- `test/`：自动化测试；`examples/`：可回放脚本及外部 SVG 样例。

本地 Git 为本次要求的一次最终提交，标记为 `final`。压缩包保留 `.git`；解压后可验证：

```sh
git log --oneline --decorate
git show final --stat
git status --short
```

按本次明确选择暂不推送远程。以后推送已有仓库时：

```sh
git remote add origin <仓库地址>
git push -u origin main
git push origin final
```

本项目是 Phase 1 的受限 SVG 编辑器，并非通用 SVG 工具；支持范围及边界见项目文档。
