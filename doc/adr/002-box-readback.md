# ADR 002：box 的所有权与读回

状态：采用。

box 使用 `<id>-rect` 和 `<id>-label`。新增子树统一经过 SvgDocument.add 的全局 id 校验。Box 自己封装必需子部件，内部叶子使用本插件定义的 GeometryShape 子类，独立测试不需要内置图形插件。

保存为普通 `<g data-kind="box">`。BoxProvider 的读回优先级为 100，普通 g 为 0；同优先级多匹配报歧义错误。未安装 box 时由普通 GroupProvider 读回，保留 metadata，降级为 g。有插件但必要子部件缺失或类型错误时，明确拒绝整次读取。重复 id 在所有 provider 恢复之前统一拒绝，不以降级绕过唯一性。

Group 公开 assertDetachable 能力钩子；Box 拒绝删除或移走两个必要部件，整个 box 仍可移动、缩放、删除、分组，并允许额外嵌套内容。必要部件的 front/back 也因摘取保护被拒绝。ungroupable 为 false，解组返回 composite-shape 错误。

取舍：拒绝损坏结构比猜测修复更可预测；不禁止直接修改部件的几何或文字属性。

验证：test/box.test.ts、test/phase2.test.ts；创建冲突、无插件降级、损坏读回和子部件保护。
