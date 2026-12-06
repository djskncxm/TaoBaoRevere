<!-- duckgraph:document version=1 id=doc-tb-privacy-resume node=707269766163792d726573756d65 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
后续事件触发，注销/暂存回调后绑定真实代理并补发生命周期。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/tb/b8t.java
第 83–99 行；源文件 SHA-256：c9f7f32e694ff687751f7fae581022b92a43dfe79b613d993538cd4bb42a0286

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 738–774 行：隐私代理 b8t：先注册，等配置变化再继续

### 隐私代理 b8t：先注册，等配置变化再继续

绑定 f() 时保存 Application 和参数，设置 LauncherRuntime，通过 `b2n.d()` 注册 Welcome SP 的变化监听，再执行 `lc0.d(...)`。e() 时用 `PackageManager.getLaunchIntentForPackage()` 取入口 Intent，保存启动上下文，加 1024 能力位，最后 `Application.registerActivityLifecycleCallbacks(this)`

这一步注册生命周期回调，不会立即创建 Activity。onCreate() 的普通分支为空；SP 后续通知 `shouldcreateprovision` 改变且取反条件通过时，监听器才调用 `b8t.q()`，AtomicBoolean 确保这条回调启动一次，然后走 l()

其中 `lc0.d()` 也不是普通的记录动作，主进程里会通过 `ra.a()` 把 `ActivityThread.mH.mCallback` 包装成隐私消息代理。API < 28 看 Activity 的 100 消息，API >= 28 看 159，另外处理 Service、Receiver 和 Provider 消息；不在关注列表里的消息交给原 Callback。已经同意隐私且不是之前拦过的服务 token，也交还原处理

```text
隐私代理实际拦截时
  Service 的 114 / 115 / 116 / 121 / 122
    → 反射取得 token，调用 IActivityManager.serviceDoneExecuting(...)
    → 记录 token，返回 true 消费消息
  Receiver 的 113
    → BroadcastReceiver.PendingResult.finish()
    → 返回 true
  Provider 的 145
    → 尝试反射 IActivityManager.publishContentProviders(..., emptyList)
    → 返回 true，反射失败会打日志，不能保证系统接口签名兼容
  Activity 的 100 / 159
    → 尝试把目标 Intent 改成包的默认启动 Activity
    → 加 FLAG_ACTIVITY_CLEAR_TOP（67108864）
    → 返回 false，继续走消息处理
```

Activity 重定向也有放行条件：目标本来就是默认入口、params 里 viewMode 为 true、调试多环境组件满足条件，或者取不到默认入口，就不改。这里是拦业务组件并向系统反馈，不是直接把所有系统消息吞掉。底层明确落到了 ActivityThread 的 Handler、PendingResult.finish() 和 IActivityManager 接口

```text
b8t.l()
  → va7.d() 创建正常代理
  → 注销自己的 Activity 回调，暂存并清理回调列表
  → 正常代理.f()、e()、onCreate()
  → 如果已经记录了 Activity，补发 Created / Started / Resumed
```

补发通过 kb0 反射调用 `Application.dispatchActivityCreated/Started/Resumed`，再恢复暂存的列表。这就是为什么它要先记录 Activity：用户同意前后，启动框架接管的时机变了，需要把已经发生的状态补给新注册的监听器。这里是以后事件触发的路径，不是当前 attach 一定会执行到这些 dispatch

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-privacy-resume -->
