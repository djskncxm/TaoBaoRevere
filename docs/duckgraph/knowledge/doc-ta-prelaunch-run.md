<!-- duckgraph:document version=1 id=doc-ta-prelaunch-run node=74612d7072656c61756e63682d72756e -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`s9t.run()` 的实现是 `c(); b();`：
- `c()`：三种实现共同的崩溃监控初始化，内部有 try/catch，失败打印异常后仍继续 `b()`。
- `b()`：子类各自的逻辑；`b()` 自己没有一个统一兜底，异常是否继续要看每个被调方法自己的 catch。

## 注意
不能把 `c()` 的 catch 范围扩大成覆盖 `b()` 的全部逻辑。

## 依据
- 源码：`decompiled/sources/tb/s9t.java` 第 73–76 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 330–341、471–483 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-prelaunch-run -->
