<!-- duckgraph:document version=1 id=doc-ta-delegate-select node=74612d64656c65676174652d73656c656374 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`va7.b()` 先初始化 `BootstrapMode`，再按固定顺序选择代理：
1. channel 进程且 `ADaemon.optChannelSyncLaunch(context)` 为 false → `tao.e`。
2. 其他非主进程 → `c8t`。
3. 主进程且 `b2n.e(application)` 为 false → `b8t` 隐私代理。
4. 主进程、隐私条件通过、`va7.f(application)` 为 false → `va7.d()` 再选 `tao.e` 或 `tao.f`。
5. 主进程、隐私条件通过、`va7.f(application)` 为 true → `c8t`，`BootstrapMode.p()` 为 true 时先加 4096 位。

## 注意
当前 APK 的 `ADaemon.optChannelSyncLaunch()` 普通实现固定返回 true，所以第 1 个出口不会命中；channel 实际选 `c8t`。

## 依据
- 源码：`decompiled/sources/tb/va7.java` 第 34–54 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 710–732 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-delegate-select -->
