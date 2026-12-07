<!-- duckgraph:document version=1 id=doc-ta-sp-cache node=74612d73702d6361636865 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`i1d.b()` 先查 `f19955a.get(str.hashCode())`，命中直接返回；未命中通过 getter（`TaobaoApplication.a`）调父类 `getSharedPreferences`，避免递归回到淘宝自己重写的方法。

## 注意
未命中的 SP 不会写回 `f19955a`；这个缓存主要保存前面 `i1d.c()` 预加载的那批对象。

## 依据
- 源码：`decompiled/sources/tb/i1d.java` 第 83–91 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 220–228 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-sp-cache -->
