<!-- duckgraph:document version=1 id=doc-ta-kill node=74612d6b696c6c -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`s11.h(context)` 失败时，外层执行 `Process.killProcess(Process.myPid())` 并 return，结束的是当前进程。

## 注意
不要仅凭 `killProcess` 就判定为反调试；先看 `s11.h()` 检查的是 APK 路径、安装状态和旧系统修复条件。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 325–327 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 415、467 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-kill -->
