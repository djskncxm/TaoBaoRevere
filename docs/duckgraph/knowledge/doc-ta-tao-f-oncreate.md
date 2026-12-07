<!-- duckgraph:document version=1 id=doc-ta-tao-f-oncreate node=74612d74616f2d662d6f6e637265617465 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`tao.f.onCreate()` 只有 `BootstrapMode.d(1024)` 成立时调用 `this.c.d().p()` 提交隐私内核任务，否则没有额外操作。

## 注意
方法很短不代表没有启动；主要调度能力在 `e()` 和构造阶段已经装好。也不是每次启动都会调用 `p()`。

## 依据
- 源码：`decompiled/sources/com/taobao/android/launcher/bootstrap/tao/f.java` 第 357–363 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 1108–1118、1168 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-tao-f-oncreate -->
