# ADR 001：属性处理器、冲突与事务

状态：采用。

`handles(shape, attribute)` 接收草稿中的公开 Shape，必须无副作用；`apply(shape, attribute, value, document)` 通过公开方法修改该草稿及子部件。处理器有稳定注册名。框架在 handles 前后比较文档 fingerprint；检测到修改即报错。多个处理器同时命中时拒绝，错误列出注册顺序下的名字，不引入隐式优先级或覆盖。

SetCommand 仍是一个 EditCommand。History 先克隆文档，在草稿上查询和应用；只有完整成功才发布文档并更新历史。处理器部分修改后抛错时，丢弃草稿；原文档和 undo/redo 均不变，也不执行默认 set。无命中时沿用原 Shape.set 白名单。

取舍：完整快照更容易验证复合修改的原子性，成本为文档复制；不以每个处理器自行补偿替代框架事务。插件为可信代码，不承诺隔离任意进程或文件副作用。

验证：test/phase2.test.ts 的属性冲突、handles 纯度、部分失败及 redo 保留用例。
