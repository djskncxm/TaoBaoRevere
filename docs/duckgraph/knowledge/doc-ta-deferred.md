<!-- duckgraph:document version=1 id=doc-ta-deferred node=74612d6465666572726564 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`c8t.d()` 绑定延迟启动代理：`fhj.m(application, this, false)` 这条线继续到 `ra.a()`，反射取得 `ActivityThread.mH` 和 `mCallback`，包装后写回。随后保存 Application、参数和是否主进程，设置 512 位；有 4096 位时提前调用 `tao.f.k()` 准备调度运行时，否则只做 `LauncherRuntime.g()` 等绑定。

## 注意
反射失败会记录并返回 false，静态看到调用不能保证机器上安装成功。当前 attach 返回时，真正的 `tao.e/tao.f` 可能还没有执行。

## 依据
- 源码：`decompiled/sources/tb/c8t.java` 第 218–239 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 775–806 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-deferred -->
