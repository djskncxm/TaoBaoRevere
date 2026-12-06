<!-- duckgraph:document version=1 id=doc-tb-tao-f node=74616f2d66 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
ScheduleComposer 和能力位决定任务配置，不能把当前调用视为仅注册不执行。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/android/launcher/bootstrap/tao/f.java
第 270–282 行；源文件 SHA-256：2e5dbcb0e7b9f4f086c58a9adbbd2f879c90b5ab7253625a26aefb6abe931ceb

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 808–835 行：tao.e 和 tao.f：接到的是业务启动框架，不是系统 Application

### tao.e 和 tao.f：接到的是业务启动框架，不是系统 Application

两种代理都会把 Application 和 b8l 保存下来，构造调度运行时 sgg，区别是 tao.e 走常规生命周期调度，tao.f 走 ScheduleComposer。调度器按进程选实现：主进程 a1i，channel 是 xi3，safemode 是 spo，名称含 PROCESS_UC_SUFFIX 的是 rsu，support/tool 是 yxq，包含 widget 标记的是 icx，其余 bd8；空进程名直接抛 IllegalArgumentException，具体分派在 sgg.z()

任务来源也能跟到具体类：`k6a.a()` 对 channel 用 ri3，对 safemode 用 opo，其余用 lhg；lhg 把任务名 hashCode 映射到实际 Launcher 包装类，并缓存对象。这里不是 Android 通过反射替我们调了个隐藏 Application，而是淘宝自己维护一张启动任务表

tao.e 的 e() 首先 `va7.e() → UTDevice.setCollectDelayTime(60000L)`，这是设置采集延迟，不是 sleep 60 秒。然后因为当前 Application 是 PanguApplication，进入 g()：注册启动状态、调用 sgg.Q()、注册两组跨 Activity 生命周期回调、保存登录广播回调

```text
tao.e.g()
  → b.j() 主进程设置启动 watchdog
      → Handler(Coordinator.getWorkerLooper(), callback)
      → Handler.sendEmptyMessageDelayed(...)
      → Coordinator 的 worker 是 HandlerThread("SKI_Worker")
  → sgg.Q()
      主进程 a1i：提交 m-launch 任务图
      channel xi3：提交 c-a 任务图
      widget icx：提交 wdg-a 任务图
      spo / rsu / yxq / bd8：Q() 普通分支为空
  → PanguApplication.registerCrossActivityLifecycleCallback(...)
```

Q() 不能全部当成空实现，也不能把所有进程的任务都算到本次启动。sgg 的任务调度会用 `ScheduledExecutorService.schedule()` 和同步执行入口，实际 Launcher 的业务由任务图决定。注册跨 Activity 回调是放入 PanguApplication 自己的列表，真正由它此前注册到 `Application.registerActivityLifecycleCallbacks()` 的回调再分发

tao.f 的 e() 同样设置 UT 延迟，但进入自己的 i()，`AppNGStateRegister.j() → sto.a() 创建的 ghj` 负责调度。前面的 j() 会调用父类安装 watchdog，并设置启动能力位，然后 `ghj.n()` 保存 Application、注册系统 ActivityLifecycleCallbacks，再按能力位选择 k0i 或 lpt 来配置启动任务

这套调度后面用到 `Handler.post()`、`postAtFrontOfQueue()`、`postDelayed()`、同步屏障、Activity 和 Fragment 生命周期回调。屏障是为了控制同步消息与异步消息的调度，不是让主线程凭空多出一条线程。这里注册的回调以后才会到来，当前调用里还会配置甚至开始执行部分任务，不能因为有回调就把整个 tao.f 当成“只注册不执行”

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-tao-f -->
