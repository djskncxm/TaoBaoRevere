<!-- duckgraph:document version=1 id=doc-ta-sp-executor node=74612d73702d6578656375746f72 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`lq4.b()` 只在 API ≥ 35 时尝试调整 SP 加载线程池：反射获取 `android.app.SharedPreferencesImpl.sLoadExecutor`，如果原最大线程数为 1，就用 `jrt.a(0.5d)`（普通分支为可用处理器数的两倍）设置 core/max 线程数。

## 注意
反射或设置失败会捕获异常并记录日志，不能看到这里就认定一定改成功了。API ≤ 34 直接返回。

## 依据
- 源码：`decompiled/sources/tb/lq4.java` 第 18–36 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 139–155 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-sp-executor -->
