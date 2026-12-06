<!-- duckgraph:document version=1 id=doc-tb-delegate-process node=64656c65676174652d70726f63657373 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
channel 特殊出口保留在代码里，但原笔记指出当前普通 ADaemon 实现固定返回 true，不能把该出口说成已实际发生。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/tb/va7.java
第 87–99 行；源文件 SHA-256：082e469f7f6efdd413419caf8e889ad1defcfef0f32789c86380e796aaffe82a

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 710–733 行：va7 选择代理：所有出口放一起看

### va7 选择代理：所有出口放一起看

先 `BootstrapMode.g(application)` 初始化启动模式，再按下面顺序选

| 顺序 | 条件                                                            | 返回对象                                        |
| ---- | --------------------------------------------------------------- | ----------------------------------------------- |
| 1    | channel 进程，且 ADaemon.optChannelSyncLaunch(context) 为 false | tao.e / TaoAppDelegate                          |
| 2    | 其他非主进程                                                    | c8t / TaoNGNextAppDelegate                      |
| 3    | 主进程且 b2n.e(application) 为 false                            | b8t / TaoNGAppPrivacyDelegate                   |
| 4    | 主进程，隐私条件通过，va7.f(application) 为 false               | va7.d() 再选 tao.e 或 tao.f                     |
| 5    | 主进程，隐私条件通过，va7.f(application) 为 true                | c8t；BootstrapMode.p() 为 true 时先加 4096 标志 |

注意 channel 的特殊判断在隐私判断前面，不能把主进程的全部限制套到它身上

不过继续看 `ADaemon.optChannelSyncLaunch()`，当前 APK 普通分支只执行 `o41.c(context)` 保存/初始化应用上下文，然后固定返回 true。因此表里第 1 个出口是分派器保留的条件分支，在这份未被热修复改写的实现下不会命中，channel 实际选 c8t。不能只看方法名像个开关，就写成当前能任意切换的远程配置

隐私条件 `b2n.e()` 实际是 `!Welcome配置.getBoolean("shouldcreateprovision", true)`。默认 true 取反后是 false，因此首次没有配置会进隐私代理；开关变成 false 才表示可以继续正常启动

BootstrapMode 不是系统的启动模式，它把能力位放在启动 Intent 的 extras 里。初始从 `ngNotPhone` 配置或者设备类型判断决定用 32768 还是 16，`p()` 检查的就是 16；`ngDeliQueueOff` 还能附加 536870912。别把这些值和 Android Intent.FLAG\_\* 混在一起

`va7.f()` 有三个短路条件：API > 34，或者 p() 不成立，或者 a(context) 不成立，任意一个满足就 true。都不满足才 false。`va7.a()` 要求启动类型为 0 或 1，且 `sto.b()` 可用；类型 1 会直接加 262144 位返回 true，类型 0 继续检查首页路由或 Themis 启动条件。`va7.d()` 只有 p() 和 a() 都成立才选 tao.f，否则选 tao.e

这里 `sto.b()` 可用也有具体含义：API >= 23，并且反射拿到了 `MessageQueue.postSyncBarrier()` 和 `removeSyncBarrier(int)`。它是在确认消息同步屏障能力，不是检查某个类是否随便存在。后续调度时 `sto.c()/f()` 就会对主 Looper 的 MessageQueue 调用这两个系统方法

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-delegate-process -->
