<!-- duckgraph:document version=1 id=doc-ta-attach node=74612d617474616368 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`attachBaseContext()` 是启动总闸，按固定顺序完成：系统 Context 绑定 → 进程/包/版本 → 主进程或非主进程分类 → 安装检查/隔离分支 → PreLaunch → 主进程内存优化与第二批 FastSP → 构造并绑定 bootstrap。

## 关键顺序
1. `super.attachBaseContext(context)`，随后读取 `sProcessName`、`sPackageName`、`sAppVersion`、`sVersionCode`。
2. 主进程走 `i1d.c()` 预取 SP；非主进程走 `d51.e()` 判断隔离身份。
3. 非隔离进程执行 `s11.h()` 安装检查，失败 `killProcess` 后返回。
4. `:fixdoat` 进程提前返回；其他进程执行 `s9t.a(...).run()`。
5. 隔离进程在 PreLaunch 后返回；非隔离进程构造 `b8l`，主进程再做 `n1x.a()` 和 FastSP 提交，最后 `new gi2.b(...).a()` 并 `bootstrap.e(this)`。

## 边界
- 方法返回不代表启动任务全部完成；线程池任务、SP 监听、ActivityThread 消息代理和 Activity 回调都可能继续工作。
- 这是 APK 普通分支；`$ipChange` 被补丁替换时走 `ipc$dispatch()`，结果要看运行时补丁。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 299–355 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 30–374、836–856 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-attach -->
