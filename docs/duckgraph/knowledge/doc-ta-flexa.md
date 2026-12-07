<!-- duckgraph:document version=1 id=doc-ta-flexa node=74612d666c657861 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`Flexa` 构造（`com.alibaba.flexa.compat.a`）要求 context 非 null，随后注册服务表和默认实现（l0c→i07、qcq→new icq、wnc→FlexaLogger、jvc 按渠道选 rk40/jdq、trd 按渠道选 GooglePlaySplitInstallManagerFactory/t67），再创建 `SplitCompat` 并用 AtomicReference CAS 安装单例。

## 注意
- 登记类和实例化服务是两件事：`d62` 的 c()/d()/e() 只登记 Constructor/对象，以后调用 a() 才按需 `newInstance()`。
- 当前 `acq.Q(context, false, false, true, true, overseas)` 的第二个布尔 z2=false，使 `tcq` 任务同步执行；`tcq.run()` 最终经 `hjq` 创建 `StateUpdatedReceiver` 并调用 AndroidX `LocalBroadcastManager.registerReceiver()`，不是系统 `Context.registerReceiver`。
- 国内路径的 30 秒维护任务只记入口，本次未展开。

## 依据
- 源码：`decompiled/sources/com/alibaba/flexa/compat/a.java` 第 142–200 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 1010–1033 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-flexa -->
