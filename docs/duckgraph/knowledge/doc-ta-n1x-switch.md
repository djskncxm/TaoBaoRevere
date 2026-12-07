<!-- duckgraph:document version=1 id=doc-ta-n1x-switch node=74612d6e31782d737769746368 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`n1x.d()`、`n1x.e()`、`n1x.f()` 三个方法都先调用 `m7l.a(application, "MemKeeper", 0)` 取 MemKeeper SP，再读取 `shouldHookApkMap`、`shouldHookTTF`、`shouldHookWebViewFactory` 三个字符串开关，与 `"true"` 比较后决定是否执行对应优化。

## 注意
`n1x.a()` 本身不直接调用 `m7l.a`；它是通过 `d()`/`e()`/`f()` 间接触发 FastSP 缓存的。`d()` 在主流程中调用，`e()`/`f()` 只在 API ≤ 30 时调用。

## 依据
- 源码：`decompiled/sources/tb/n1x.java` 第 55–80 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 621–629 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-n1x-switch -->
