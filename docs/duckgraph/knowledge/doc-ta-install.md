<!-- duckgraph:document version=1 id=doc-ta-install node=74612d696e7374616c6c -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`s11.h()` 是安装可用性检查。它从 `ApplicationInfo` 取 `sourceDir` 与 `nativeLibraryDir`，检查 APK 路径/文件是否存在；API > 22 直接返回 true，API ≤ 22 才继续检查运行进程、dex2oat/资源修复开关。

## 关键分支
- ApplicationInfo 为 null、sourceDir 为 null 或 APK 不存在：记录错误并返回 false。
- nativeLibraryDir 缺失只打日志，不直接失败。
- 旧系统发现另一个 `:fixdoat` 进程时返回 false；自己就是修复进程时返回 true。
- 失败记录通过 `s11.c()` 往 `err_log` 计数，达到 3 次才尝试通知；是否结束进程由外层 `killProcess` 决定。

## 反编译坑
当前 JADX 的 `s11.h()` 漏掉成功路径的 `return v1`，看起来像 API 21/22 最后都返回 false。按 DEX，方法内偏移 `0x0174` 是 `return v1`（true），`0x0175` 才是失败日志，`0x017b` 返回 false。

## 依据
- 源码：`decompiled/sources/tb/s11.java` 第 300–376 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 404–467 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-install -->
