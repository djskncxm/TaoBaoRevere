<!-- duckgraph:document version=1 id=doc-ta-fixdoat node=74612d666978646f6174 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`d51.d(sProcessName)` 判断进程名非空且以 `:fixdoat` 结尾；命中时 `attachBaseContext()` 直接 return，让该进程避开正常业务启动。

## 注意
它不是启动修复进程的地方，只是让当前修复进程提前结束 attach 流程。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 329–331 行；`decompiled/sources/tb/d51.java` 第 61–68 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 305–314、469 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-fixdoat -->
