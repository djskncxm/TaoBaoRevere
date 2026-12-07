<!-- duckgraph:document version=1 id=doc-ta-memory node=74612d6d656d6f7279 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`n1x.a()` 只对 32 位进程执行内存优化；64 位进程直接返回。它按 `MemKeeper` 配置决定三项动作：
- `shouldHookApkMap`：`n11` → `_Patrons.reuseDupApkMap()`。
- `shouldHookTTF`：`dos` → `_Patrons.shrinkTTF(new int[0])`，仅 API ≤ 30。
- `shouldHookWebViewFactory`：`m1x.b()`，仅 API ≤ 30。

## 边界
`_Patrons` 进入应用自己的 native 库 `libpatrons.so`。Java 只能确认调用意图和参数，不能凭方法名断言具体 munmap 了哪块内存；native 行为是后续分析边界。

## 路径说明
`n1x.a()` 本身不直接读 SP；三个开关的读取发生在 `n1x.d()`、`n1x.e()`、`n1x.f()` 里，它们各自调用 `m7l.a(application, "MemKeeper", 0)`。图中用 `ta-n1x-switch` 节点承接这一段。

## 依据
- 源码：`decompiled/sources/tb/n1x.java` 第 16–37 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 605–642 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-memory -->
