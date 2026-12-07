<!-- duckgraph:document version=1 id=doc-ta-create node=74612d637265617465 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`onCreate()` 分四段：热修复接管 → `super.onCreate()` → 隔离进程 return → `initAppBundle()` → `bootstrap.onCreate()`。

## 注意
- `return` 在 `super.onCreate()` 之后，所以隔离进程仍然执行父类的 debuggable 缓存、Activity 生命周期回调注册和 Global Context 保存；跳过的是 AppBundle 和 bootstrap.onCreate()。
- `bootstrap` 为 null 时直接跳过，不会在这里补建。
- 系统正常创建 Application 时先 attach 再 onCreate，不是 attach 最后一行自己调用 onCreate。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 446–462 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 874–968、1170–1192 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-create -->
