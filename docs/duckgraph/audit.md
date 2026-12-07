# 边审计记录

这份文件记录本次迁移对“关系边”的自查标准，以及修正过的问题。目的是让图上的 `Call` 只表示源码里真实存在的直接调用，而不是把多跳链路压成一条边。

## 审计规则

- `Call`：`from` 节点对应的方法/代码片段体内，直接出现对 `to` 节点对应方法或构造器的调用。
- `动态分派`：源码通过接口/父类引用调用，实际目标由运行时对象决定；目标节点是其中一个已确认实现。
- `Jump`：条件分支、提前 return、循环等控制流；条件文字必须对应源码表达式。
- `Trace`：分析路径、执行顺序或经过多个未单独建节点的中间方法；不声称直接调用。
- `DataFlow`：数据、配置或对象的传递关系，不声称调用。
- `机制关联`：两个机制之间的配合关系（例如 SP apply 与 QueuedWork），不声称调用或执行顺序。
- `代理选择`、`后续事件`、`后续启动请求`：自定义语义，节点文档里说明具体含义。

## 本次修正

1. **`initAppBundle → Flexa` 曾被画成一条 `Call`。** 实际是 `initAppBundle → d51.f → AnonymousClass1.run → Builder.a → Flexa`；现在新增 `ta-d51-f`、`ta-bundle-runnable`、`ta-flexa-builder-a` 三个节点，按真实调用链连接。
2. **`Flexa → AppBundle.j` 曾被画成一条 `Call`。** `AppBundle.j()` 的直接调用者是 `AnonymousClass1.run()`，不是 Flexa 构造器；现在改为 `AnonymousClass1.run → AppBundle.j`。
3. **`n1x.a → m7l.a` 曾被画成一条 `Call`。** `n1x.a()` 本身不读 SP；是 `n1x.d/e/f` 三个方法各自调用 `m7l.a(application, "MemKeeper", 0)`。现在用 `ta-n1x-switch` 节点承接这一段。
4. **`FastSpFactory.create → i1d.b` 曾被画成一条 `Call`。** 实际是 `create → new xs80 → xs80.c → context.getSharedPreferences → TaobaoApplication.getSharedPreferences → i1d.b`；现在用 `ta-xs80` 节点承接构造器，并把到 `i1d.b` 的间接链路标为 `Trace`。
5. **`onCreate → gi2.onCreate`、`d51.f → AnonymousClass1.run`** 这类接口/父类调用改为 `动态分派`，不再标成 `Call`。
6. **FastSP 提交到 `m7l.a` 之间也曾省略 `TaobaoApplication.c.run()`。** 虽然原来是 `Trace`，仍然容易让人以为提交线程直接调用；现在新增 `ta-fast-runnable`，把 `Coordinator.execute → c.run → m7l.a` 分开表示。
7. **`c8t.onCreate → jc.k` 改为 Trace。** 中间经过 `c8t.a()`，第 192 行调用属于 `a()`，不属于 `onCreate()`。
8. **删除 `IpChange.ipc$dispatch → attachBaseContext` 的动态分派边。** 补丁目标未知；接口节点改绑第 6 行的声明及原型。
9. **同步修正文档与条件文字。** FastSP 任务在 attach 提交；`AppBundle.k()` 局部捕获 Exception 后 `j()` 继续；更新失效引用和 Welcome 方向术语，移除非布尔事件条件。

## 当前 `Call` 边及证据

| 图 | 起点 → 终点 | 源码证据 |
| --- | --- | --- |
| `ta-startup` | 当前线程执行 PreLaunch.run → s9t.a：选择预启动实现 | `TaobaoApplication.java:332` 直接 `s9t.a(...).run()`（这里只算 `s9t.a` 这一跳） |
| `ta-startup` | onCreate → PanguApplication.onCreate | `TaobaoApplication.java:453` 直接 `super.onCreate()` |
| `ta-startup` | onCreate → initAppBundle | `TaobaoApplication.java:457` 直接 `initAppBundle()` |
| `ta-startup` | initAppBundle → d51.f：同步执行 Runnable | `TaobaoApplication.java:257` 直接 `d51.f(new AnonymousClass1())` |
| `ta-startup` | AnonymousClass1.run：构造 Flexa → Flexa.Builder.a：构造 Flexa | `TaobaoApplication.java:80` 直接调用 Builder 的 `a()` |
| `ta-startup` | Flexa.Builder.a：构造 Flexa → Flexa 构造初始化 | `a.java:69` 直接 `new a(...)` |
| `ta-attach-flow` | 隔离 / 安装检查分支 → s11.h：安装可用性检查 | `TaobaoApplication.java:325` 直接 `s11.h(context)` |
| `ta-prelaunch` | s9t.run：先 c 再 b → s9t.c：共同崩溃初始化 | `s9t.java:79` 直接 `c()` |
| `ta-prelaunch` | v0i.b：主进程预启动 → x42.f：热修复入口 | `v0i.java:47` 直接 `f()`（继承自 x42，即 x42.f） |
| `ta-prelaunch` | x42.b：普通子进程预启动 → x42.f：热修复入口 | `x42.java:56` 直接 `f()` |
| `ta-sp` | i1d.c：预取系统 SP → lq4.a：清 Context 存储标志 | `i1d.java:102` 直接 `lq4.a(context)` |
| `ta-sp` | i1d.c：预取系统 SP → lq4.b：调整 SP 线程池 | `i1d.java:103` 直接 `lq4.b()` |
| `ta-sp` | n1x.d/e/f：读取 MemKeeper 开关 → m7l.a：按名称缓存 FastSP | `n1x.java:60/69/78` 三处 `m7l.a(application, "MemKeeper", 0)` |
| `ta-sp` | TaobaoApplication.c.run：FastSP 预加载 → m7l.a：按名称缓存 FastSP | `TaobaoApplication.java:154` 直接 `m7l.a(TaobaoApplication.this, this.e, 0)` |
| `ta-sp` | m7l.a：按名称缓存 FastSP → FastSpFactory.create | `m7l.java:49` 直接 `FastSpFactory.a(context).create(...)` |
| `ta-sp` | FastSpFactory.create → xs80 构造：回退到系统 SP | `FastSpFactory.java:79` 直接 `new xs80(...)` |
| `ta-bootstrap` | gi2 构造：选择代理 → va7.b：主分派入口 | `gi2.java:83` 直接 `va7.b(application, b8lVar)` |
| `ta-bootstrap` | va7.b：主分派入口 → va7.g：非主进程分派 | `va7.java:40` 直接 `g(application, b8lVar)` |
| `ta-bootstrap` | va7.b：主分派入口 → va7.d：常规 / NG 代理 | `va7.java:48` 直接 `d(application)` |
| `ta-bootstrap` | b8t.l：恢复真实代理 → va7.d：常规 / NG 代理 | `b8t.java:92` 直接 `va7.d(this.f15078a)` |
| `ta-oncreate` | onCreate → PanguApplication.onCreate | `TaobaoApplication.java:453` 直接 `super.onCreate()` |
| `ta-oncreate` | onCreate → initAppBundle | `TaobaoApplication.java:457` 直接 `initAppBundle()` |
| `ta-oncreate` | initAppBundle → d51.f：同步执行 Runnable | `TaobaoApplication.java:257` 直接 `d51.f(new AnonymousClass1())` |
| `ta-appbundle` | initAppBundle → d51.f：同步执行 Runnable | `TaobaoApplication.java:257` 直接 `d51.f(new AnonymousClass1())` |
| `ta-appbundle` | AnonymousClass1.run：构造 Flexa → Flexa.Builder.a：构造 Flexa | `TaobaoApplication.java:80` 直接调用 Builder 的 `a()` |
| `ta-appbundle` | Flexa.Builder.a：构造 Flexa → Flexa 构造初始化 | `a.java:69` 直接 `new a(...)` |
| `ta-appbundle` | AnonymousClass1.run：构造 Flexa → AppBundle.j：清单与更新监听 | `TaobaoApplication.java:80` 直接 `Companion.a().j(...)` |
| `ta-appbundle` | AppBundle.j：清单与更新监听 → AppBundle.k：注入 ClassLoader | `appbundle/a.java:217` 直接 `k()` |
| `ta-appbundle` | AppBundle.k：注入 ClassLoader → InjectClassLoader.inject | `appbundle/a.java:257` 直接 `companion.inject(...)` |
| `ta-hotfix` | 补丁加载：fixBaseFeatureClazz → 反射替换：replaceField | `AbstractPatchesLoaderImpl.java:90/94` 直接 `replaceField(...)` |
| `ta-hotfix` | attach 的热修复接管分支 → IpChange.ipc$dispatch 接口 | `TaobaoApplication.java:303` 直接 `ipChange.ipc$dispatch(...)` |

## 当前 `动态分派` 边及原因

| 图 | 起点 → 终点 | 原因 |
| --- | --- | --- |
| `ta-startup` | onCreate → gi2.onCreate：代理转发 | `q41Var.onCreate()` 的静态类型是 q41，实际对象是 gi2 |
| `ta-startup` | d51.f：同步执行 Runnable → AnonymousClass1.run：构造 Flexa | `runnable.run()` 的参数类型是 Runnable，实际对象是 AnonymousClass1 |
| `ta-prelaunch` | s9t.run：先 c 再 b → v0i.b：主进程预启动 | `run()` 里调用父类 `b()`，具体实现由 s9t.a 选出的 v0i/x42/xui 决定 |
| `ta-prelaunch` | s9t.run：先 c 再 b → x42.b：普通子进程预启动 | 同上，目标实现是 x42.b |
| `ta-prelaunch` | s9t.run：先 c 再 b → xui.b：隔离/GPU 预启动 | 同上，目标实现是 xui.b |
| `ta-oncreate` | onCreate → gi2.onCreate：代理转发 | `q41Var.onCreate()` 的静态类型是 q41，实际对象是 gi2 |
| `ta-oncreate` | d51.f：同步执行 Runnable → AnonymousClass1.run：构造 Flexa | `runnable.run()` 的参数类型是 Runnable，实际对象是 AnonymousClass1 |
| `ta-oncreate` | gi2.onCreate：代理转发 → c8t.onCreate：延迟空闲观察 | `gi2` 内部的 `f18856a.onCreate()`，实际代理是 c8t |
| `ta-oncreate` | gi2.onCreate：代理转发 → tao.e.onCreate：通知调度器 | 实际代理是 tao.e |
| `ta-oncreate` | gi2.onCreate：代理转发 → b8t.onCreate：空分支 | 实际代理是 b8t |
| `ta-oncreate` | gi2.onCreate：代理转发 → tao.f.onCreate：1024 位分支 | 实际代理是 tao.f |
| `ta-oncreate` | gi2.onCreate：代理转发 → rx6.onCreate：默认空代理 | 实际代理是 rx6 |
| `ta-appbundle` | d51.f：同步执行 Runnable → AnonymousClass1.run：构造 Flexa | `runnable.run()` 的参数类型是 Runnable，实际对象是 AnonymousClass1 |

## 当前规模

- 代码实体：68
- 图：9
- 节点实例：97
- 关系边：110
- 知识文档：68

## 修正前的历史校验记录

- 用工具自身的 `Project::openDirectory` 加载 `docs/duckgraph/project.xml`：9 张图、全部节点实例、全部知识文档加载成功。
- 每个节点执行一次 `openNodeSource`：源码定位 0 失败。
- 68 篇知识文档逐篇 `parse → serialize`，全部逐字节一致。
- 在临时副本上执行一次真实 `save()` 并重新加载，模型一致。
- Xvfb 下 `--smoke-test` 渲染 5 帧通过。

## 2026-12-07 修正后复验

- `Project::openDirectory` 加载 9 张图、68 个实体、97 个实例和 110 条边；全部实例 `openNodeSource` 成功。
- `ta-ip-interface` 实际定位到 `IpChange.java:6` 的方法声明，已补函数原型。
- 68 篇知识文档加载成功、序列化逐字节一致；知识 ID 与节点 ID 对应正确。
- 临时副本上修改节点标题并保存，再还原标题并保存；重新打开后模型及 68 篇文档与修正后版本一致。原项目未通过工具重写保存。
- 当前 31 条 Call、13 条动态分派与上面的审计表逐条一致；知识文档源码引用行范围检查通过。
- 本次未运行 APK、重新核验 DEX 或执行 GUI smoke test。
