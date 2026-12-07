<!-- duckgraph:document version=1 id=doc-ta-isolated node=74612d69736f6c61746564 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`d51.e()` 先反射 `android.os.Process.isIsolated()`，拿到 Boolean 就按其值返回；反射失败或拿不到 Boolean 才用 `Process.myUid() % 100000 >= 99000` 兜底判断隔离 UID 范围。

## 注意
- 这个方法只判断身份，不创建隔离进程，也不会把当前进程变成隔离进程。
- 进程名带冒号不等于隔离进程：Manifest 中 `SandboxedProcessService0` 配了 `isolatedProcess=true`，而 `SandboxedPrivilegedProcessService0` 不是。

## 依据
- 源码：`decompiled/sources/tb/d51.java` 第 84–98 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 240–272 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-isolated -->
