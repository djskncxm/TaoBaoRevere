<!-- duckgraph:document version=1 id=doc-tb-queuedwork node=717565756564776f726b -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
替换工作/收尾列表及 Handler；构造器 isWork 差异来自原笔记 DEX 核对，尚未由本次复核。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/android/tbuprofen/adapter/anr/AsyncSharedPreferences.java
第 216–302 行；源文件 SHA-256：032e8d4068a2855e171756ae07ec6cae4d03510b13ebc659401a938bee8eb851

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 558–590 行：名字叫 ANR 初始化，实际在改 QueuedWork

### 名字叫 ANR 初始化，实际在改 QueuedWork

主进程和普通子进程最后都会到 `x42.e()`，组装 processName、startTime、version 后调用 `com.taobao.android.tbuprofen.adapter.anr.b.a()`。这个函数先设置日志相关配置，再调用 `AsyncSharedPreferences.e()`，所以不能只写“初始化 ANR 监控”就跳过了

```text
API < 26：直接返回
已经优化过：直接返回
否则反射 android.app.QueuedWork
  → 取 sLock、sWork、getHandler()
  → 保存原 Handler
  → synchronized(sLock)
  → 用 ProxyLinkList 替换 sWork
  → 用 ProxyLinkList 替换 sFinishers
  → 创建并启动 HandlerThread("tbp-queued-work-looper")
  → 把 sHandler 换成绑定该线程 Looper 的 Handler
  → 发消息 12331，自检时移除原 Handler 的消息 1
```

为什么碰到 SP 又去改 Handler？系统 SP 的 apply 等异步收尾会用到 `QueuedWork`，生命周期某些阶段要等它完成，主线程可能因此卡住。这里直接改了系统排队和收尾的数据结构，落点是 Framework `QueuedWork` 的静态字段、`HandlerThread.start()`、`Handler.sendMessage()` 和 `removeMessages()`

这里必须看 DEX，jadx 又把字段初始化还原错了。导出的 `ProxyLinkList.isWork` 看着固定是 false，但 `classes.dex` 里无参构造器写 false，带 LinkedList 参数的构造器写的是 true，绝对不是两个构造都为 false

```text
sWork = new ProxyLinkList(原工作列表)  → isWork = true
sFinishers = new ProxyLinkList()     → isWork = false
```

带参构造还会遍历旧列表逐项调用 add()，工作列表的 add() 把任务转给 `mur.b().a(Runnable)`，最终 `ScheduledThreadPoolExecutor.execute()`，这个线程池通过 VExecutors 创建，大小 2，线程名 tbuprofen-thread。finishers 的 add() 则直接返回 true，不保存收尾任务；remove() 直接 true，size() 返回 0。API >= 31 的工作列表在 size() 中还会尝试重新代理 sWork

所以它确实把工作任务转给了自己的线程池，同时让系统的收尾列表看起来为空，不能照着 jadx 写成“所有任务都丢了”。DEX 里两个构造器的 `iput-boolean isWork` 分别紧跟常量 0 和 1，这个差异已经核对，不是按类名推测出来的

失败时 `d()` 会尝试回退：给 sWork、sFinishers 放新的 LinkedList，恢复原 Handler，停止它自己建的 HandlerThread 并重置标志。注意这是新建列表，不是把之前的列表对象原封不动装回去。整个早期 ANR 调用外面还有 catch，所以失败通常不会由这段直接中断 Application 初始化

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-queuedwork -->
