# 真实 VSCode 截图复核

复核来源：远端证据提交 `37160b8f4ee55b01a2d4b9941b5aca422ca9baa2` 的 `vscode-svg-outline.png`，由官方 VSCode 1.148.0 的 Extension Development Host 在 CI 中生成。

已实际查看图像：Explorer 中 example.svg 和 incomplete.svg 右侧显示 `[]`，plain.txt 和 directory.svg 目录没有标记；原生 Outline 展示 svg → g#flow → rect#start，以及 g#nested → 无 id 的 text；源码选中 rect 开始标签，状态栏显示第三行。截图同时保留了测试宿主的原生界面，未替换或合成控件。

最终发布工作流会再次运行真实宿主测试，生成同类截图，并在 host-results.json 记录宿主版本、验证结果、源提交、运行 ID 和各截图 SHA-256。该报告用于把发布截图与实际运行关联。
