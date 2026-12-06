<!-- duckgraph:document version=1 id=doc-tb-deferred node=6465666572726564 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
通过 fhj/ra 尝试替换 ActivityThread.mH.mCallback，不是替换 Looper，也不保证反射安装成功。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/tb/c8t.java
第 218–238 行；源文件 SHA-256：2a074c0b903866b2f01ee9a984b29d89820bd96c612e998de61595edcd42ada1

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 775–807 行：c8t：接管系统消息，等真正需要业务启动时再展开

### c8t：接管系统消息，等真正需要业务启动时再展开

绑定 f() 进入 d()，先 `fhj.m(application, this, false)`，这条线继续追到 `ra.a()`

```text
ActivityThread.currentActivityThread()
  → 反射 ActivityThread.mH，拿到系统主线程 Handler
  → 反射 Handler.mCallback，取原 Callback
  → fhj 包装原 Callback
  → 新 Callback 写回 mH.mCallback
```

这才是它能在 Activity、Service、Receiver 等消息到来时插入启动流程的原因。不是替换 Looper，也不是新开一个主线程，而是接管系统 Handler 的 Callback 入口。反射失败会记录并返回 false，所以静态看到调用也不能保证机器上安装成功

然后保存 Application、参数和是否主进程，设置 512 位。有 4096 位时提前调用 `tao.f.k()` 准备调度运行时，否则只做 LauncherRuntime.g() 等绑定。提前准备不等于所有初始化任务已经完成

当前 e() 做两件主要事情：TaobaoApplication 实现了 IPC 上下文接口，因此安装 `IPCKnifeImpl`；如果 ppo 还没有启动上下文，补一个 `"<CONTENT_PROVIDER>"` 上下文。最后记录 AttachTime

IPCKnife 的名字也别理解成自己实现 Binder，它接管的是应用注册广播时的调度参数。当前构造把策略设为 2，启动尚未完成时，BOOT_COMPLETED、SCREEN_OFF、SCREEN_ON、USER_PRESENT 这几类过滤器走带 worker Handler 的注册重载，其余直接调用原注册入口

```text
TaobaoApplication.registerReceiver(...)
  → IPC代理
  → TaobaoApplication.b 中的方法
  → access$101 / access$201 / access$301 / access$401
  → TaobaoApplication 父类 registerReceiver(...)
  → ContextWrapper → ContextImpl.registerReceiverInternal(...)
```

这里又是之前 getter 那种内部类加 access$ 方法的写法，只不过换成广播注册。worker Handler 收到含 Runnable 的消息后，会用主线程 Handler.postAtFrontOfQueue 转交回主线程；启动完成后代理的 c() 把标志改为 true，后续注册就直接走原入口。不是说这些广播从此都在工作线程执行

c8t 的完整业务启动放在 l()：接到启动请求后选 va7.d()，绑定真实代理，再执行它的 e()/onCreate()。如果传入的任务队列 xq7 可用，就把两个动作包装为任务提交；否则直接调用。后续主进程 onCreate() 还会设置 100ms 的 Handler 消息尝试触发启动，Activity 触发启动时可以取消该消息。所以当前 attach 返回时，真正的 tao.e/tao.f 可能还没有执行

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-deferred -->
