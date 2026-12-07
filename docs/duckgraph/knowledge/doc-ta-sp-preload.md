<!-- duckgraph:document version=1 id=doc-ta-sp-preload node=74612d73702d7072656c6f6164 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`i1d.c()` 在主进程提前获取一批常用 SharedPreferences：先 `lq4.a(context)` 清 Context 的 CE 存储标志、`lq4.b()` 调整 SP 加载线程池，再按静态名单逐项 `getSharedPreferences`，把返回对象放进 `SparseArray<SharedPreferences>`，key 是名称的 `hashCode()`。

## 细节
- `files/fastsp_performance_opt` 不存在时，额外加入 `exl.KEY`、`home_pass_params`、`home_device`；文件存在只跳过这三项，不跳过静态名单。
- 拿到 SP 对象不等于文件内容已经全部读完，底层仍可能异步加载。

## 依据
- 源码：`decompiled/sources/tb/i1d.java` 第 93–109 行；`decompiled/sources/tb/lq4.java` 第 18、38 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 88–230 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-sp-preload -->
