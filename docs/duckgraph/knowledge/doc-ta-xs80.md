<!-- duckgraph:document version=1 id=doc-ta-xs80 node=74612d78733830 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`FastSpFactory` 构造时将 `fastsp_performance_opt` 的存在状态写入静态开关 `xs80.c`。`xs80` 构造器按该开关选择：true 时经 `m8561a()` 获取或创建 `BackupFastSp`；false 时调用 `xs80.c()`，再由该方法调用 `context.getSharedPreferences(name, mode)`。当前 context 是 `TaobaoApplication`，因此会走它重写的 `getSharedPreferences()` → `i1d.b()` 查缓存；未命中再经 getter 调父类 `ContextImpl`。

## 注意
这是 `FastSpFactory.create()` 与 `i1d.b()` 之间的桥；不要把 `new xs80(...)` 当成直接调用 `i1d.b()`，中间还有 `xs80.c()` 和 `TaobaoApplication.getSharedPreferences()`。图中的 `sp-xs80-cache` 用 Trace 表示整段间接链路；动态分派的实际目标是 `TaobaoApplication.getSharedPreferences()`，后者再静态调用 `i1d.b()`。

## 依据
- 源码：`decompiled/sources/tb/xs80.java` 第 153–190、296–325 行；`decompiled/sources/com/taobao/android/boutique/fastsp/adapter/factory/FastSpFactory.java` 第 27–33 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 671–681 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-xs80 -->
