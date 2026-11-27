# PJ1 SVG Tools

Explorer 中为 `.svg` 普通文件增加 `[]` 装饰；不更名、不改内容、不向父目录传播。原生 Outline 提供根元素、组和叶子的嵌套符号及源码范围；文档修改后由 VSCode 重新调用 provider，不缓存旧文本；损坏或未完成 XML 返回空大纲。

在仓库根执行 `npm install`、`node tools/build-extension.mjs`，然后用 VSCode 打开此目录并按 F5（见 `.vscode/launch.json`）。也可执行 `code --extensionDevelopmentPath=<此目录绝对路径> <examples目录>`。使用 Explorer 的大纲区域，打开 example.svg 并点击 rect#start。

独立解析测试：`node --test vscode-extension/test/*.test.cjs`（先构建）。真实宿主验证入口：`test/host.cjs`，通过 `--extensionTestsPath` 运行；宿主结果和实际截图见主文档证据章节。

扩展附带同版 sax-js；许可证与类型声明来源见仓库 THIRD_PARTY_NOTICES.md。构建仅需根项目的 TypeScript，不依赖 CLI 应用模型。
