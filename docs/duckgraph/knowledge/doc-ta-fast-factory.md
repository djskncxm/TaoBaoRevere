<!-- duckgraph:document version=1 id=doc-ta-fast-factory node=74612d666173742d666163746f7279 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`FastSpFactory` 构造时检查 `files/fastsp_performance_opt`，创建 `files/fast_kv` 目录，并定位 `shared_prefs`；`create()` 根据名称名单和文件开关选择实现：不在名单里 `new BackupFastSp()`，在名单里 `new xs80(...)`。

## 分支
- `xs80`：`fastsp_performance_opt` 存在 → 创建 `BackupFastSp`；不存在 → `context.getSharedPreferences(name, mode)`（当前 context 是 TaobaoApplication，会走 `i1d.b()` 查系统 SP 缓存，未命中再经 getter 调父类）。
- `BackupFastSp`：自定义 SharedPreferences 实现，构造时直接 `loadFromDisk()`；有 `.bak` 先尝试恢复，`c6g.b(xml, kv)` 优先读 kv，没有 kv 才读 xml，两者都没有就空 HashMap。

## 注意
“实现 SharedPreferences 接口”和“底层就是系统 SP”要分开看；`BackupFastSp` 不是必须兜回 `SharedPreferencesImpl`。`xs80` 这一跳在图中单独用 `ta-xs80` 节点表示，避免把 `FastSpFactory.create()` 画成直接调用 `i1d.b()`。

## 依据
- 源码：`decompiled/sources/com/taobao/android/boutique/fastsp/adapter/factory/FastSpFactory.java` 第 72–85 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 667–681 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-fast-factory -->
