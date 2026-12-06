<!-- duckgraph:document version=1 id=doc-tb-install-test node=696e7374616c6c2d74657374 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
隔离进程补取进程名；其他进程才检查 s11.h，失败结束当前进程。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/tao/TaobaoApplication.java
第 323–328 行；源文件 SHA-256：f01d4a3be7a71fe230b048bbe5f55261f59c8e2d6f5cd5ee5529a2be3a791344

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 404–470 行：非隔离进程的 s11.h：先检查这个安装还能不能继续启动

### 非隔离进程的 s11.h：先检查这个安装还能不能继续启动

```java
if (this.isIsolatedProcess) {
    sProcessName = getProcessNameIsolate(context);
} else if (!s11.h(context)) {
    Process.killProcess(Process.myPid());
    return;
}
```

这是主进程和普通子进程都会走的检查，`s11` 的日志名叫 `ApkUtils`。别看见 killProcess 就往反调试上套，先看它判断的到底是什么

`s11.h()` 先保存进程名，再从 `context.getApplicationInfo()` 拿 `sourceDir` 和 `nativeLibraryDir`。`sourceDir` 是安装 APK 的路径，`nativeLibraryDir` 是原生库目录

| 条件                                  | 实际处理                                          |
| ------------------------------------- | ------------------------------------------------- |
| ApplicationInfo 为 null               | 返回 false                                        |
| sourceDir 为 null 或 APK 文件不存在   | `c("InvalidApkPath", context)` 记错误，然后 false |
| nativeLibraryDir 为 null 或目录不存在 | 只打日志，不直接判失败                            |
| APK 存在，API > 22                    | 直接 true，不走下面 Android 5 的修复逻辑          |
| APK 存在，API <= 22                   | 继续查进程和旧系统修复开关                        |

这里文件存在性判断就落到 `java.io.File.exists()`，应用信息来自 Framework Context。错误记录 `s11.c()` 也不是杀进程，它往 `err_log` 这个系统 SP 里读计数，计数小于 3 就加一并 `commit()`；已有计数达到 3 才调用 `s11.j()`，通过 `Notification.Builder` 和 `NotificationManager.notify(123, ...)` 尝试通知“应用安装不完整”。通知失败会捕获异常，最后是否结束进程由外层的 `Process.killProcess()` 决定

旧系统继续枚举 `ActivityManager.getRunningAppProcesses()`，找到自己就更新内部缓存的进程名，发现另一个进程以 `:fixdoat` 结尾就 false。枚举异常被捕获，随后检查自己的进程名是否为空，空就 false；如果自己就是 `:fixdoat`，返回 true。也就是不能把“自己是修复进程”和“别的修复进程正在跑”搞反

API 21、22 再读取默认 SP 中这几个开关，键名后面都拼当前版本号

```text
need_dex2oat_<version> 为 true
  → 打印 show reinstall or fixdexoating....，返回 false
should_reinstall_<version> 为 true
  → 同样返回 false
上面两个都为 false
  → fixdex2oat_<version> 为 true：尝试 s11.e(context)
  → should_checkRes_<version> 为 true：检查和修复资源
  → 没有遇到资源失败条件则返回 true
```

这里又踩到反编译坑了，当前 jadx 的 `s11.h()` 漏掉了成功路径的 return，看 Java 像是 API 21、22 最后都返回 false。直接对 `classes.dex` 的指令，方法内偏移 `0x0174` 是 `return v1`，这里 v1 是 true；`0x0175` 才是失败日志，`0x017b` 返回 false。`should_checkRes` 为 false 和资源校验通过都能跳到 `0x0174`，不能照着 Java 的缩进判断

`s11.e(context)` 这个修复写法也挺绕，反射拿当前 ClassLoader 的 `pathList → dexElements`，遍历里面的 `dexFile`，找 `DexFile.getName()` 含有 taobao 的项，然后用 `DexFile.loadDex(APK路径, codeCache输出路径, 0)` 返回的对象替换该项的 dexFile。这里的系统落点是 `dalvik.system.DexFile.loadDex()`，本方法没有直接执行一个 dex2oat 命令，底下 ART 怎么加载是系统的事；异常只是打印，并没有让 e() 返回修复是否成功

资源检查则是三条路径

```text
s11.b(context)
  → context.getResources().getAssets()
  → 反射 AssetManager.mStringBlocks 和 getCookieName(int)
  → 看资源路径中有没有 taobao
  → 异常会返回 true，属于放行，不是检查成功的证据

b() 为 false
  → s11.a(context)
  → 反射 AssetManager.addAssetPath(sourceDir)
  → 返回 cookie 非 0 算成功，否则 Toast 提示后 false

b() 为 true
  → Resources.getIdentifier("ttidStore", pg1.ATOM_String, "com.taobao.taobao")
  → 结果为 0，Toast 提示后 false
```

这里 `pg1.ATOM_String` 在核对的 DEX 里是大写 `"String"`，不要为了“看着合理”擅自写成小写 string。API 21、22 之外的旧版本通过前面的检查后直接 true。回到外层，失败时执行的就是 Android `Process.myPid()` 和 `Process.killProcess(pid)`，结束的是当前进程

然后 `d51.d(sProcessName)` 再单独判断 `:fixdoat` 后缀，命中直接从 `attachBaseContext()` 返回。它不是启动修复进程的地方，只是让这个进程避开正常业务启动

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-install-test -->
