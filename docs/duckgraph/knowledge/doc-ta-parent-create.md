<!-- duckgraph:document version=1 id=doc-ta-parent-create node=74612d706172656e742d637265617465 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`PanguApplication.onCreate()` 不是空实现：
1. 调用系统 `Application.onCreate()`（AOSP 默认空）。
2. `cw6.a(this)` 读取 `ApplicationInfo.flags & 2`（FLAG_DEBUGGABLE）并缓存。
3. `registerActivityLifecycleCallbacks(new CrossActivityLifecycleCallbacks())`。
4. 尝试 `Global.setContext(getApplicationContext())`。

## 注意
- 这里的 `this` 实际是 `TaobaoApplication`，所以第 3 步会动态分派到 TaobaoApplication 重写的 `registerActivityLifecycleCallbacks()`，不是绕开子类直接找系统。
- 注册只把 wrapper 放进 Application 的生命周期监听列表，不会立即执行 onActivityCreated。
- `Global` 是任务模块的静态 Context 容器，不是新建 Context，也不发起启动任务。

## 依据
- 源码：`decompiled/sources/com/taobao/android/lifecycle/PanguApplication.java` 第 203–216 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 900–955 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-parent-create -->
