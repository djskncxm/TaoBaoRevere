<!-- duckgraph:document version=1 id=doc-ta-fast-cache node=74612d666173742d6361636865 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`m7l.a(context, name, mode)`：先按完整名称查 `ConcurrentHashMap`，有就返回；没有则按 `(hash ^ (hash >>> 16)) & 31` 选一把锁，`synchronized` 后再查一次缓存，仍未命中才 `FastSpFactory.create(context, name, mode)`，最后缓存新对象并返回。

## 注意
- 32 把锁是让不同名称的初始化能并发，同一个锁桶会串行；不代表只有 32 个 SP。
- 这个缓存按完整名称，和前面 `i1d.f19955a` 只用 hashCode 的 SparseArray 是两张表。

## 依据
- 源码：`decompiled/sources/tb/m7l.java` 第 32–54 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 656–665 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-fast-cache -->
