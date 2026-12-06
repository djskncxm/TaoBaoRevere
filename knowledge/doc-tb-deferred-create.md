<!-- duckgraph:document version=1 id=doc-tb-deferred-create node=64656665727265642d637265617465 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
主进程安排 100ms 消息用于后续安装空闲观察；不是延迟后直接完成全部业务启动。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/tb/c8t.java
第 172–184 行；源文件 SHA-256：2a074c0b903866b2f01ee9a984b29d89820bd96c612e998de61595edcd42ada1

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 1120–1140 行：c8t：这里安排的到底是什么

### c8t：这里安排的到底是什么

c8t.onCreate() 记录 `ngNextAppCreate` 和 `CreateTime`，再调用 a()

```java
if (!this.g) {        // g 是绑定时缓存的“是否主进程”
    jc.k();
    return;
}
t5r.b("ngPreWarm", "false");
handler.sendEmptyMessageDelayed(100, 100L);
```

普通子进程现在直接进 jc.k()，主进程给主 Looper 的 Handler 发一条 100ms 延迟消息。消息类型 100 到来时，handleMessage() 标记 ngPreWarm 为 true，再调用 jc.k()，其他消息返回 false

继续看 jc.k()，已设置过就返回，否则设置静态标志，然后创建 MessageQueue.IdleHandler。API >= 23 通过 Looper.getMainLooper().getQueue().addIdleHandler() 注册；低版本先 Handler.post 到主线程，再 Looper.myQueue().addIdleHandler()。系统落点就是主线程 MessageQueue 的空闲回调

空闲回调以后执行时，nca.f 为 0 才设置 WARM 并通知观察器，然后返回 false，不继续保留这个 IdleHandler。这不是 100ms 后直接执行完整启动，也不是现在在 onCreate 里阻塞等消息队列空闲。此前 Activity 触发 c8t.l() 时还可能 removeMessages(100)，因此这条延迟消息也不保证一定执行

前面 attach 那节说“100ms 尝试触发启动”，这里再精确一点：**当前直接动作是延迟安装空闲观察，再通知相关观察器**，并不是 Handler 回调里直接调用真实代理的 onCreate。实际业务启动请求仍要结合之前安装的消息代理和观察器来看，这次先停在注册边界

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-deferred-create -->
