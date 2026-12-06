<!-- duckgraph:document version=1 id=doc-tb-prelaunch-call node=7072656c61756e63682d63616c6c -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
源码直接调用 run，没有在这行创建线程。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/tao/TaobaoApplication.java
第 332–332 行；源文件 SHA-256：f01d4a3be7a71fe230b048bbe5f55261f59c8e2d6f5cd5ee5529a2be3a791344

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 471–557 行：s9t.run：共同初始化后，再分主进程和子进程

### s9t.run：共同初始化后，再分主进程和子进程

前面讲隔离进程只展开了 `xui`，这里把三个实现放一起，否则容易漏掉普通子进程

| s9t.a() 条件，按判断顺序                            | 实际对象             | run() 后半段 b()                  |
| --------------------------------------------------- | -------------------- | --------------------------------- |
| 进程名 startsWith(":gpu_process") 或隔离标记为 true | xui / MiniPreLaunch  | 普通分支为空                      |
| 进程名等于包名                                      | v0i / MainPreLaunch  | g → f → iia.q → AB 初始化 → e     |
| 其余                                                | x42 / BasicPreLaunch | f → iia.q → AB 初始化 → zgg.a → e |

前半段 `s9t.c()` 三种都会执行，它准备 `x0s` 崩溃配置，调用 `wbr.b()`，再通过 `s0s.k(...).n()` 取崩溃管理器。如果是 `k1s`，调用它的 `b()`。Java 异常处理这条线还能继续跟到 `k1s.b() → hyf.j() → hyf` 内部异常处理器的 `a() → Thread.setDefaultUncaughtExceptionHandler(this)`，这才是 Java 未捕获异常接管的系统落点。其他崩溃类型还接着走 TCrash/UCCrash 自己的实现，不能把它们统统写成同一个 Thread 方法

这段外面有 `catch (Throwable)`，共同初始化出错打印后还会回到 `run()` 执行 b()。但 b() 自己没有一个统一兜底，所以 b() 里的异常是否继续，要看每个被调方法自己的 catch，不能把前面的 catch 范围扩大

先看主进程多出来的 `v0i.g()`。`ppo.b()` 是单例，f() 保存版本，e() 保存 Application，d() 再去找启动上下文

```text
ppo.d(application)
  → biq.c()
  → Looper.myQueue()
  → 反射 MessageQueue.mMessages
  → 通过 Message.next 遍历消息链表
  → API < 28 用 diq，API >= 28 用 ciq 解析消息
```

这里是偷看主线程消息队列里接下来要启动的组件，不是在启动 Activity。旧系统和新系统 Activity 启动消息格式不同，代码才分成两个解析器；服务和广播还按 114、115、121、113 等消息类型识别。得到 `xhq` 后保存起来，`ppo.g()` 根据它是否来自 Activity 注册崩溃监听，并把 `startup_context` 写入崩溃头。取不到或反射异常就允许上下文为 null，后面的启动代理还会补默认上下文

共同的 `x42.f()` 是热修复入口，先通过 `iia.a(application)` 看渠道是否在海外 TTID 集合里，这里底层是 `Resources.getIdentifier()`、`getString()` 读取 `ttid` 和 `oversea_ttids`，不是一个凭名字猜出来的布尔开关。命中就跳过；否则 `d51.f(new a())` 直接同步 run，并捕获 Throwable

```text
x42.a.run()
  → InstantPatcher.create(application).applyPatch()
  → 没有 patchInfo，返回
  → 基础版本不匹配，主进程清理补丁后返回，子进程直接返回
  → 有资源补丁，MonkeyPatcher.monkeyPatchExistingResources(...)
  → 取补丁 DEX 文件
  → priority 为 0 异步执行；为 1 同步执行；其他值没有这两个调用
  → 补丁加载路径使用 DexClassLoader，再反射加载补丁类和调用补丁加载器
```

所以外面直接 run 不代表里面所有补丁操作也同步完成。DEX 加载落点是 Android `dalvik.system.DexClassLoader`；资源替换要经 `AssetManager` 等系统对象；具体被修的方法由实际补丁决定。后面再遇到 `$ipChange`，就知道它可能是在这里被装上的

`iia.q()` 是系统版本兼容调整，也有两个独立条件

```text
SDK >= 34 且 targetSdk >= 34
  → iia.i() → htz.a() → dalvik.system.ZipPathValidator.clearCallback()

SDK >= 35 且 targetSdk >= 35，并且当前是主进程
  → iia.p() → Application.registerActivityLifecycleCallbacks(...)
  → 后续 Activity 回调中按条件调整 Window
```

第一个是清 ZIP 路径校验回调，不是清 ZIP 缓存。第二个注册的是后续窗口兼容处理，相关实现会反射 `PhoneWindow.mEdgeToEdgeEnforced`，清 `WindowManager.LayoutParams.privateFlags` 的 `0x800` 位，并设置窗口适配行为。这些窗口操作发生在 Activity 的回调里，不是这里已经创建好了窗口

AB 初始化 `com.taobao.android.ab.api.a.c()` 内部还有两路：`ABGlobal.a.ABSwitches.d(...)` 遍历开关源初始化；`EVO.initBeforeExperimentTask(context, false) → q68.d()` 做实验 SDK 第一阶段初始化。后者有已经初始化就返回、C++ 配置启用且开关允许时 `Pie.c(...)`、Java 高优先级数据需要加载时 `qo8.s().v()` 几条分支。这里是业务 SDK 和本地配置读取，不能因为接口名叫 init 就认定已经发了网络请求

ABSwitches 这条还能继续拆，`s1r.b()` 创建 t1r 组合对象，d() 按顺序调用五个开关源

| 实现        | 当前 d(context) 的普通分支                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------- |
| v9h         | 空，不去查询调试文件；查文件是以后 e() 的逻辑                                                                                   |
| rk2         | 获取 ABGlobalBridgeSwitches 系统 SP，用 AtomicReference 保存                                                                    |
| sax         | 首次获取 ab_watcher_indices_switches，读取 age_black_list 放进集合                                                              |
| am8         | 首次读取 ab_watcher_indices_evo 的 evo_migration_enable，再读取 ab_watcher_indices_evo_switches 全量条目，转换为 Boolean 存 Map |
| s1r.a / fzn | 首次创建 x8l，再调用 x8l.d()；CAS 没成功的调用不重复执行初始化                                                                  |

x8l 构造先获取 `ab_watcher_indices`，第一次 d() 会读 status、索引与配置字符串，做本地有效性检查，更新内存索引；重复 d() 则读取一次 status。这里 SP 落点就是前面讲过的 `Application.getSharedPreferences → i1d.b → 父类 → ContextImpl`，getBoolean/getString/getAll 读取已加载的数据，数据未加载完时系统实现可能等待加载，不能把这些读都当成零成本字段访问

普通子进程额外调用的 `zgg.a()` 值得单独记一下，这里面居然还有另一个 Application

```text
zgg.a(application, null)
  → 主进程才调用 lwt.c（当前 BasicPreLaunch 普通子进程路径不满足）
  → 尝试 u9a.b(application)，这一项失败被捕获
  → fx4.m().n(application)
  → BundleInfoManager.instance()
  → ApplicationInvoker.getInstance(包名).invoke(TaoApplication类名, application, null)
  → safeclean.d.i().j(application)
```

`ApplicationInvoker` 先用 ClassLoader.loadClass 加载 `TaoApplication`，newInstance 创建对象，反射调用它继承的 `Application.attach(Context)`，传入原 Application 的 `getBaseContext()`，随后反射调用 onCreate()。这不是系统又创建了一个进程，也不是 Manifest 里换了入口，而是应用自己在当前进程手动构造了另一个 Application 对象。`TaoApplication.onCreate()` 有静态 sInit 防重复，执行父类初始化后再缓存进程名和包名。反射调用失败会把 invoker 的 inited 复原；这里回调参数为 null，因此不会走调用者回调

同一段其他几个调用也要分清当前执行和以后执行：`u9a.b()` 保存 Context，再给线程/任务适配器设置 ger、uxr、he00 实例，本身主要是对象创建和静态字段赋值；`fx4.n()` 获取默认系统 SP，登记一组异常恢复处理器，注册 TCrash Java 异常监听，再把 APK 文件大小、资源里的 ttid、更新版本信息写进崩溃头。当前登记处理器不代表已经执行了异常恢复

`safeclean.d.j()` 通过 `Process.myPid()` 加 `ActivityManager.getRunningAppProcesses()` 重新确认进程名，保存 Application，只在进程名等于包名时才安排 5 秒后的任务。我们这里是普通子进程的 BasicPreLaunch，所以正常不会安排这次主进程清理任务。不能看见 SafeClean 的名字就说子进程启动会立即删除文件

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-prelaunch-call -->
