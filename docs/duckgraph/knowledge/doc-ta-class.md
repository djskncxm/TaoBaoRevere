<!-- duckgraph:document version=1 id=doc-ta-class node=74612d636c617373 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`TaobaoApplication` 继承 `PanguApplication`，并实现 IPC 上下文接口；启动分析的两个主入口是 `attachBaseContext()` 和 `onCreate()`。所有生命周期方法开头都有 `$ipChange` 热修复接管分支。

## 关键点
- `attachBaseContext()`：绑定系统 Context、读取进程/包/版本、区分主进程与隔离进程、安装检查、PreLaunch、主进程内存优化与 FastSP、构造 bootstrap。
- `onCreate()`：先执行父类，隔离进程提前返回；非隔离进程初始化 AppBundle，再通知 bootstrap。
- `isMainProcess()` 的 JADX/JEB 还原不同：JEB 把进程名比较分支还原成 `false`，不能按 JEB 版本理解。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 46 行起。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 1–27、30–41 行。
- 性质：静态阅读反编译文本；未运行 APK 验证热修复是否实际接管。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-class -->
