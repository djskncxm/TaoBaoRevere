# 待验证与继续分析

这些是已有笔记留下的边界，不代表本次新发现。

- LauncherRuntime.m：能力位 8 的写入已经追到 va7.d；具体启动场景如何选出能力组合仍待补齐。
- 热修复：需要运行时确认目标类 $ipChange 是否非空、实际补丁类和 ClassLoader；不能从加载器存在推断已装补丁。
- 反编译差异：s11.h 的成功返回和 ProxyLinkList.isWork 的构造差异保留原笔记 DEX 证据说明，本次未重新提取指令。
- 任务调度：m-launch / c-a 等图下的每个 Launcher、EVO、TCrash/UCCrash 不在本次展开范围。
- Native：libpatrons.so 的具体行为尚不能由 Java 调用名证明。
- Manifest：Provider 提前初始化、NetworkService/MTOP 的实际链路留待专题；原笔记的组件数量未重做统计。
- Welcome：A 路径、各 Controller 的具体场景与动态运行结果仍可继续补充。
