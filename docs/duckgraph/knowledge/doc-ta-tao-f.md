<!-- duckgraph:document version=1 id=doc-ta-tao-f node=74612d74616f2d66 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`tao.f` 是 NG 启动代理：构造 `ScheduleComposer`，`e()` 走 `AppNGStateRegister.j()` → `ghj`，按能力位选择 `k0i` 或 `lpt` 配置启动任务；`onCreate()` 只在 `BootstrapMode.d(1024)` 成立时提交隐私内核任务。

## 注意
它同样使用 Handler.post/postAtFrontOfQueue/postDelayed 和同步屏障；注册回调不等于所有任务已经完成，也不能因为有回调就把整个 tao.f 当成“只注册不执行”。

## 依据
- 源码：`decompiled/sources/com/taobao/android/launcher/bootstrap/tao/f.java` 第 271–284、357–363 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 808–834、1108–1118 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-tao-f -->
