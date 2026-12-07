<!-- duckgraph:document version=1 id=doc-ta-context-flags node=74612d636f6e746578742d666c616773 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`lq4.a(context)` 反射读取 `Context.mFlags`，如果 `0x10` 位（`CONTEXT_CREDENTIAL_PROTECTED_STORAGE`）为 1，就用 `flags & ~0x10` 清掉这一位。

## 注意
- 清标记让 `isCredentialProtectedStorage()` 为 false，从而绕开部分系统版本 `getSharedPreferences()` 的解锁检查；这不等于解密文件，也不改变文件路径或切换成 DE 存储。
- 反射失败会被捕获并返回 false，调用处没有判断返回值。

## 依据
- 源码：`decompiled/sources/tb/lq4.java` 第 38–58 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 116–137 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-context-flags -->
