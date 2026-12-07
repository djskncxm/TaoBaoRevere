# 待验证与继续分析

这些是原文明确留下的边界，不是本次新增结论。

- 热修复：需要运行时确认目标类 `$ipChange` 是否非空、实际补丁类、补丁 DEX 是否加载；不能从加载器存在推断已装补丁。
- 补丁加载：`priority` 0 异步 / 1 同步，外层 `d51.f()` 同步 run 不代表所有补丁操作同步完成。
- `LauncherRuntime.m`：能力位 1024/8/4 的组合如何产生、完整启动场景如何选出能力组合，原文未追完。
- 任务调度：m-launch / c-a 等任务图下每个 Launcher、EVO、TCrash/UCCrash 未展开。
- Native：`libpatrons.so` 的 `reuseApkMap`、`shrinkTTF`、WebView 相关 native 入口只能确认 Java 调用意图和参数，不能按名称断言具体内存行为。
- 反编译差异：`s11.h()` 的成功返回、`ProxyLinkList.isWork` 的构造差异已按 DEX 记录，但本次没有重新提取指令核验。
- Manifest：Provider 提前初始化、NetworkService/MTOP 的实际链路、组件数量统计未重做。
- Welcome：A/B Controller 的具体场景、`LauncherRuntime.m` 的能力来源、动态运行结果未展开；当前只保留入口节点。
- 全局：本次没有运行 APK、动态调试或重新核验 DEX；所有流程均为静态阅读结论。
