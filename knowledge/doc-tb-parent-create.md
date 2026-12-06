<!-- duckgraph:document version=1 id=doc-tb-parent-create node=706172656e742d637265617465 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
debuggable 缓存、生命周期包装注册和 Global Context 保存；注册不意味着立即触发生命周期。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/android/lifecycle/PanguApplication.java
第 202–216 行；源文件 SHA-256：66b4b24957941bf549c7718aa4242abadaf718564e000b7b4f686a503a355168

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 900–956 行：super.onCreate：这次父类不是空的

### super.onCreate：这次父类不是空的

```text
TaobaoApplication.onCreate()
  → PanguApplication.onCreate()
      → ApplicationCompat 没有重写 onCreate
      → android.app.Application.onCreate()，AOSP 默认实现为空
      → cw6.a(this)
      → registerActivityLifecycleCallbacks(new CrossActivityLifecycleCallbacks())
      → 尝试 Global.setContext(getApplicationContext())
```

前面 attachBaseContext 是一路继承到系统实现，这里不同，`PanguApplication` 自己有逻辑，不能看见 super 就略过

`cw6.a(this)` 获取 `ApplicationInfo.flags`，判断 `(flags & 2) != 0`，这个 2 是 `ApplicationInfo.FLAG_DEBUGGABLE`，结果存到静态布尔值里。后面 `cw6.b()` 就返回它。它检查的是应用是否允许调试，不是设备是否 root，也不是有没有调试器正在连着。底层获取信息经 Application 继承的 ContextWrapper 委托到 base Context，异常被捕获，原缓存值保留

接下来的回调注册有个很容易看漏的动态分派

```java
// 这行虽然写在 PanguApplication 里面
registerActivityLifecycleCallbacks(new CrossActivityLifecycleCallbacks());

// 但 this 实际还是 TaobaoApplication 对象
```

所以它会进入 `TaobaoApplication` 重写的 registerActivityLifecycleCallbacks，不是绕开子类直接找系统

```text
PanguApplication 中调用 registerActivityLifecycleCallbacks(callback)
  → TaobaoApplication.registerActivityLifecycleCallbacks(callback)
      callback 为 null 才尝试把调用栈写进 TCrash 崩溃头
      当前 new 出来的 callback 非 null，不走这段
  → super.registerActivityLifecycleCallbacks(callback)
  → ApplicationCompat.registerActivityLifecycleCallbacks(callback)
  → new ActivityLifecycleCallbacksWrapper(callback)
  → android.app.Application.registerActivityLifecycleCallbacks(wrapper)
```

最后系统把 wrapper 放进 Application 的生命周期监听列表，这里只是注册，不会立即执行 onActivityCreated。wrapper 持有原回调，七个传统 Activity 生命周期事件到来时转发给它，并捕获 Throwable。它还重写 equals/hashCode，让包装同一个回调的对象可以按内部回调比较，这样注销时重新包装也能匹配

`CrossActivityLifecycleCallbacks` 是 PanguApplication 自己做的一层“跨 Activity”统计：Created 时保存 Activity 弱引用并增加创建计数，原计数为 0 才通知跨 Activity 的 onCreated；Destroyed 减到 0 才通知 onDestroyed。Started/Stopped 用另一组计数，分别在 0 → 1 和 1 → 0 时通知。Paused、Resumed、SaveInstanceState 的普通分支为空。这里先记它的职责，实际分发等后续 Activity 生命周期再看

最后 `Global.setContext(getApplicationContext())` 也会先经过子类重写的方法

```text
TaobaoApplication.getApplicationContext()
  → super.getApplicationContext()
  → ContextWrapper → base Context 的 getApplicationContext()
  → 系统返回 null 时用 this 兜底

Global.setContext(context)
  → context 为 null 或静态 sContext 已经有值：返回
  → 否则 sContext = context
```

Global 就是任务模块自己的静态 Context 容器，不是新建一个 Context，也不发起启动任务。这段外面有 catch(Throwable)，但前面的回调注册并不在这个 try 里面，不能说父类整个初始化都吞异常

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-parent-create -->
