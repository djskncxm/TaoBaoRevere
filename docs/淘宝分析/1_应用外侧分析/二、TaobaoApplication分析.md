# TaobaoApplication 分析

重中之重啊，必须好好看看，这东西必须追一条线追到底，否则漏东西是肯定的，开始按生命周期一点点跟，沉下心来跟吧

---

一定会多几个 dex 反编译工具共同的看，有时候也需要直接把 dex 反成 smail 去看，各个工具在实现自己的高级功能的时候很可能就还原错了

```java
public static boolean isMainProcess()
{
	IpChange ipChange = $ipChange;
	return ipChange instanceof IpChange ? ((Boolean)ipChange.ipc$dispatch("97b74977", new Object[0])).booleanValue() : "com.taobao.taobao".equals(getProcessName(sApplication));
}
```

这个逻辑是对的，先获取进程名称再比较是不是淘宝，但是 jeb 直接就给你修成 false 了

```java
public static boolean isMainProcess()
{
	return TaobaoApplication.$ipChange instanceof IpChange ? ((Boolean)TaobaoApplication.$ipChange.ipc$dispatch("97b74977", new Object[0])).booleanValue() : false;
}
```

这个算是一个小点，还有就是对内部类的处理也不一样，这个太多了，就不说了

---

## attachBaseContext

```
TaobaoApplication       ← 重写了 attachBaseContext()
  → PanguApplication    ← 没有重写
  → ApplicationCompat   ← 没有重写
  → Application         ← 继承 ContextWrapper 的实现
  → ContextWrapper      ← attachBaseContext() 的实际实现
  → Contex
```

这个是`super.attachBaseContext`的调用路线，这个不用看，直接是原生方法实现的，随后获取了一些信息

```java
sProcessName = getProcessName(context);
sPackageName = getPackageName(context);
PackageInfo packageInfo = getPackageManager().getPackageInfo(sPackageName, 0);
sAppVersion = packageInfo.versionName;
sVersionCode = Build.VERSION.SDK_INT >= 28 ? jyx.a(packageInfo) : packageInfo.versionCode;
```

1. 进程名称
2. 包名
3. 最常用的基础字段 4. packageName 应用的包名 5. versionCode 应用的内部版本号 6. versionName 面向用户展示的版本名称 7. applicationInfo 应用级别的更多细节
   - `labelRes` / `nonLocalizedLabel`：应用名称。
   - `icon`：应用图标资源 ID。
   - `flags`：应用状态标志（如是否为系统应用、是否在外部存储等）。
   - `metaData`：`AndroidManifest` 中 `<application>` 标签下的 `<meta-data>` 集合。
   8. firstInstallTime 应用**首次安装**的时间戳（毫秒）
   9. lastUpdateTime 应用最后一次更新的时间戳（毫秒）
   10. splitNames 如果应用使用了 Android App Bundle 分包机制，这里会包含所有已安装的 split APK 的名称
11. versionName 就是 3 里面的面向用户版本号
12. 两种获取方式
13. PackageInfo.getLongVersionCode 合并了主版本号和副版本号的长整型版本代码
14. packageInfo.versionCode 这个就是 3 里面的应用内部版本号

```java
sProcessName = getProcessName(context);
sPackageName = getPackageName(context);

if (TextUtils.equals(sProcessName, sPackageName)) {
	i1d.c(context, this.getter);
	this.isIsolatedProcess = false;
} else {
	this.isIsolatedProcess = d51.e(); // 后续进程隔离
}


// 淘宝主进程中的 TaobaoApplication
sProcessName = "com.taobao.taobao";
sPackageName = "com.taobao.taobao";

// channel 进程中的 TaobaoApplication
sProcessName = "com.taobao.taobao:channel";
sPackageName = "com.taobao.taobao";
```

这两个在主进程是应用的，在非主进程有区别，这里有分支判断，用来区分主进程和非主进程的后续逻辑
来看`i1d.c`这个函数

```Java
public static void c(Context context, a aVar)
{
	try {
		Trace.beginSection("IOKnife#init");
		lq4.a(context);
		lq4.b();
		if (!new File(context.getFilesDir(), "fastsp_performance_opt").exists()) {
			List<String> list = b; // 这个b巨傻逼，前面有很多很多东西都在走静态代码块，不只有这一段字面量，签名还有很多很多
			((ArrayList)list).add(exl.KEY);
			((ArrayList)list).add("home_pass_params");
			((ArrayList)list).add("home_device");
		}
		for (String str : (ArrayList)b) {
			f19955a.put(str.hashCode(), ((TaobaoApplication.a)aVar).a(context, str, 0));
		}
	} finally {
		Trace.endSection();
	}
}
```

这段先说它干啥，就是提前获取一批常用的 SharedPreferences，也就是 SP，然后把对象缓存起来，后面用的时候直接取。这里没有写配置，获取到 SP 对象也不代表文件内容已经全部读完了，底层还可能在异步加载

按顺序看，`Trace.beginSection` 和 `Trace.endSection` 是性能追踪的起止标记，`IOKnife#init` 是这段的名字，真正的逻辑从 `lq4.a(context)` 开始

```java
// lq4.a(context) 的核心逻辑，省略反射查找字段的过程
int flags = (Integer) field.get(context); // Context 的 mFlags
if ((flags & 16) == 16) {
    field.set(context, flags & (-17));
}
```

这个 16 就是 `0x10`，`-17` 就是 `~0x10`，所以它只清掉这一位，其他位不动。Android 里这一位对应 `CONTEXT_CREDENTIAL_PROTECTED_STORAGE`，表示凭据加密存储，也就是通常要用户解锁后才能访问的 CE 存储

为啥获取 SP 前要动它？因为 Android 部分版本的 `ContextImpl.getSharedPreferences()` 会根据这个标记检查用户是否已经解锁，逻辑大概是这样，具体还得对对应版本的 Framework 源码

```java
// 简化的系统检查逻辑
if (targetSdkVersion >= 26
        && isCredentialProtectedStorage()
        && !用户正在解锁或已经解锁) {
    throw new IllegalStateException(...);
}
```

清掉这一位，`isCredentialProtectedStorage()` 就是 false，后面的解锁检查也就不走了。结合这里马上批量获取 SP 来看，应该是为了省掉这条检查路径的开销。不过别理解成清掉标记就能解密了，文件还是原来的文件，路径没换，也没变成 DE 存储，用户没解锁时底层该访问不了还是访问不了。这个反射操作失败会被捕获，返回 false，调用处也没有判断返回值

随后是 `lq4.b()`，这个是改 SP 加载线程池的

```java
// 简化逻辑
if (Build.VERSION.SDK_INT <= 34) {
    return;
}

// 反射获取 android.app.SharedPreferencesImpl.sLoadExecutor
if (executor.getMaximumPoolSize() == 1) {
    int size = jrt.a(0.5d);
    executor.setCorePoolSize(size);
    executor.setMaximumPoolSize(size);
}
```

只在 API 35 及以上尝试，而且要求原来的最大线程数是 1。`jrt.a(0.5d)` 普通分支算的是 `availableProcessors() / (1 - 0.5)`，也就是运行时报告的可用处理器数的两倍。意图是让 SP 可以并发加载，反射或者设置失败会捕获异常并记录日志，所以也不能看到这里就认定一定改成功了

再往下是文件判断

```java
if (!new File(context.getFilesDir(), "fastsp_performance_opt").exists()) {
    b.add(exl.KEY);
    b.add("home_pass_params");
    b.add("home_device");
}
```

这里没有读文件内容，只看这个文件存不存在。不存在就多加三个 SP 名称，存在就不加，但前面静态代码块里那批还是会处理，不是有这个文件就整个不加载了

最后这个循环容易看晕，几个东西都叫 a，拆开看

```java
for (String str : (ArrayList)b) {
    f19955a.put(str.hashCode(), ((TaobaoApplication.a)aVar).a(context, str, 0));
}
```

`f19955a` 是一个 `SparseArray<SharedPreferences>`，用 SP 名称的 hashCode 当 key，SP 对象当 value。重点是后面这一串，它现在还在 `i1d.java` 里，但调用的是传进来那个对象的方法，先回头看对象从哪来

```java
// TaobaoApplication 里的字段
private final i1d.a getter = new a();

// attachBaseContext() 主进程分支
i1d.c(context, this.getter);
```

所以对象本来就是 `TaobaoApplication.a`，只是字段和参数声明的类型都是接口 `i1d.a`。当前反编译结果里的这个接口是空的，没有声明下面要调的 `a()` 方法，所以要先强转回具体类型。强转不创建对象，也不是强转完就走父类了

```java
// 拆开之后就是这样
TaobaoApplication.a getter = (TaobaoApplication.a) aVar;
SharedPreferences sp = getter.a(context, str, 0);
f19955a.put(str.hashCode(), sp);
```

接下来才进入 `TaobaoApplication.a` 这个内部类的方法，先忽略热修复分支

```java
public SharedPreferences a(Context context, String str, int i)
{
    return TaobaoApplication.access$001(TaobaoApplication.this, str, i);
}
```

`TaobaoApplication.this` 指的是外面的 Application 对象，不是这个内部类对象。这里普通分支也没用传进来的 context，而是拿外部对象去调 `access$001`

`access$001` 是编译器生成的辅助方法，语义就是调用外部 Application 的父类 SP 实现，相当于内部类里写 `TaobaoApplication.super.getSharedPreferences(str, i)`。jadx 会把这个辅助方法显示成静态方法里面写 `super.getSharedPreferences()`，这个展示不能当成可直接编译的 Java 来理解

```text
i1d.c(context, this.getter)
  → 把 aVar 强转成 TaobaoApplication.a
  → 调用内部类对象的 a(context, str, 0)
  → TaobaoApplication.access$001(外部 Application 对象, str, 0)
  → 调用 TaobaoApplication 父类的 getSharedPreferences(str, 0)
  → 把返回的 SP 对象放进 f19955a
```

所以走父类这件事，是内部的方法实现决定的，和强转本身没关系。这里的 0 就是 `Context.MODE_PRIVATE`

为啥绕这么一圈？因为淘宝自己也重写了 `getSharedPreferences()`，后面通过 Application 获取 SP 时会走 `i1d.b()`，它先查刚才的缓存

```java
// i1d.b()，省略热修复分支
SharedPreferences sp = f19955a.get(str.hashCode());
return sp == null ? ((TaobaoApplication.a)aVar).a(context, str, i) : sp;
```

缓存有就直接返回，没有就通过 getter 走父类获取，避免又绕回淘宝自己重写的方法里递归。注意这里没命中的对象并没有再放进 `f19955a`，这个缓存主要是前面那批预加载的对象

到这里 `i1d.c()` 就跟完了，主进程启动时先尝试调整 Context 标记和 SP 加载线程池，再按名单提前获取 SP 对象并缓存，给后面的配置读取做准备，接下来看分支的另一半，隔离进程分支

```java
} else {
    this.isIsolatedProcess = d51.e();
}
```

这里先纠正一下叫法，进这个 else 只能说明进程名和包名不一样，是非主进程，不能直接说是隔离进程。`d51.e()` 才是在判断当前是不是隔离进程，它也不会创建进程，更不会把当前进程变成隔离进程

```java
public static boolean e()
{
    try {
        Method method = Process.class.getDeclaredMethod("isIsolated", new Class[0]);
        if (method != null) {
            method.setAccessible(true);
            Object result = method.invoke(null, new Object[0]);
            if (result instanceof Boolean) {
                return (Boolean) result;
            }
        }
    } catch (Throwable unused) {
    }
    return Process.myUid() % 100000 >= 99000;
}
```

优先反射调用系统的 `android.os.Process.isIsolated()`，能拿到 Boolean 就直接返回，false 也直接返回，不会继续走下面。只有反射失败或者没拿到 Boolean 才走 UID 判断

后面的 `% 100000` 是去掉 Android 多用户 UID 里的用户编号部分，取出 appId，再判断是不是大于等于 99000。这是它针对隔离 UID 范围做的兜底判断，不要把它当成所有 Android 版本都完整适用的系统实现，所以前面才优先问系统

隔离进程和普通子进程的区别在这里就有用了，普通子进程一般还是应用自己的 UID，隔离进程用系统分配的隔离 UID，不直接拥有应用自己的权限和私有数据访问能力。不能看见进程名带冒号就说它是隔离进程，Manifest 里就有现成的例子

```xml
<service
    android:name="com.taobao.android.uc.service.SandboxedProcessService0"
    android:exported="false"
    android:process=":sandboxed_process0"
    android:isolatedProcess="true"/>
```

旁边的 `SandboxedPrivilegedProcessService0` 虽然也配置了独立进程，但 `isolatedProcess` 是 false。最终这里判断的是当前运行进程的身份，不是拿服务名称猜

接着回到 `attachBaseContext()`，看这个布尔值后面控制了啥，以下还是省略热修复分支

```java
sApplication = this;
if (this.isIsolatedProcess) {
    sProcessName = getProcessNameIsolate(context);
} else if (!s11.h(context)) {
    Process.killProcess(Process.myPid());
    return;
}
```

先保存当前 Application 对象。隔离进程走自己的进程名获取函数，同时跳过 `s11.h(context)`。这个 `s11.h` 是 APK 路径、安装状态以及旧系统 dex2oat、资源相关的检查，不是判断隔离进程的函数；检查不通过才杀当前进程。这里先记住隔离进程不走它，普通进程那条线再单独追

`getProcessNameIsolate()` 也别被名字骗了，不是每次都重新查

```java
public String getProcessNameIsolate(Context context)
{
    if (sProcessName == null) {
        sProcessName = d51.b(context);
    }
    return sProcessName;
}
```

前面已经给 `sProcessName` 赋过值了，只要不是 null，这里就直接用缓存，连空字符串都不会重新查。确实是 null 才走 `d51.b()`，反射 `ActivityThread.currentActivityThread()` 拿对象，再调用它的 `getProcessName()`。反射异常才回退到 `d51.a(context)`，通过 ActivityManager 的进程列表按当前 PID 找名称

再往下看

```java
if (d51.d(sProcessName)) {
    return;
}
s9t.a(this, sPackageName, sProcessName, this.isIsolatedProcess).run();
if (this.isIsolatedProcess) {
    return;
}
```

`d51.d()` 判断进程名非空且以 `:fixdoat` 结尾，是这类特殊进程的提前返回，和隔离判断是两回事。通过之后执行 `s9t.a(...).run()`，注意这里直接调 run，没有创建新线程，还是当前线程执行

`s9t.a()` 是按进程类型选一个预启动对象

```java
// str 是包名，str2 是进程名，z 是 isIsolatedProcess
if (str2.startsWith(":gpu_process") || z) {
    return new xui(application, str, str2);
}
return TextUtils.equals(str, str2)
    ? new v0i(application, str, str2)
    : new x42(application, str, str2);
```

隔离进程这里 z 为 true，会选到 `xui`，这个类的异常字符串里还能看到原名 `com/taobao/tao/MiniPreLaunch`。GPU 那个条件源码写的是 `startsWith(":gpu_process")`，先按原样记，不能自己脑补成判断所有带这个后缀的进程。另外这里直接用了 `str2.startsWith()`，没有判空，不能把前面的进程名兜底当成一定成功

继续跟 run，它实现在父类 `s9t` 里

```java
public void run() {
    c();
    b();
}
```

`c()` 是共同的崩溃监控初始化路径，会准备启动时间、APP_ID、APP_KEY、渠道、当前进程和应用版本这些信息，再交给 `wbr.b(...)`、`s0s.k(...)` 等初始化逻辑，还会获取 `UncaughtCrashManager`。这一段自己有 try/catch，失败打印异常后仍会继续到 b()

`b()` 才是子类各自的逻辑，隔离进程选到的 `xui.b()` 在没有热修复接管时是空的。所以这个 MiniPreLaunch 不是整个 run 都为空，而是执行父类共同的崩溃监控初始化后，没有额外的子类初始化

执行完回到 Application，隔离进程马上 return，后面构建 `b8l` 启动参数、创建 `bootstrap`、调用 `bootstrap.e(this)` 这一整段都跳过。它前面也没进主进程分支，所以不会执行刚才分析的 `i1d.c()` SP 预加载

这条线再往生命周期后面看一眼，`onCreate()` 也有对应判断

```java
super.onCreate();
if (this.isIsolatedProcess) {
    return;
}
initAppBundle();
if (this.bootstrap != null) {
    this.bootstrap.onCreate();
}
```

注意 return 在 `super.onCreate()` 后面，所以父类的初始化还是执行了。这里父类 `PanguApplication.onCreate()` 会调用 `cw6.a(this)`、注册 `CrossActivityLifecycleCallbacks`，并尝试设置 `Global` 的 Context，不能说隔离进程整个 onCreate 什么都没干。跳过的是后面的 AppBundle 初始化和 bootstrap.onCreate()

```text
非主进程
  → d51.e() 判断是不是隔离进程
      → false：继续普通非隔离进程的启动检查和初始化
      → true：
          保存 sApplication，取进程名（已有缓存就直接用）
          跳过 s11.h() 检查
          通过 :fixdoat 提前返回判断后，执行 MiniPreLaunch.run()
          尝试共同的崩溃监控初始化，子类 b() 无额外逻辑
          attachBaseContext() 提前返回，不创建 bootstrap
          后续 onCreate() 执行父类逻辑后返回
```

所以这半边的作用就是识别隔离进程，让它走一条更少初始化的启动路径，避免把普通应用进程那一套 SP 预加载、启动框架和 AppBundle 初始化都带进去。普通子进程如果判断出来不是隔离进程，仍然会继续往后走，不能把这两种混在一起

---

接着把 `attachBaseContext()` 剩下的部分跟完。这里说的 Android 原生先区分一下，Framework 的 Java 方法和 JNI 的 native 方法是两回事，`ContextWrapper.attachBaseContext()` 就是前者，不是 C/C++ 方法。前面写的“原生方法”指的是系统自带实现

还有一个前提，下面分析的都是 APK 里的普通分支。每个函数开头 `$ipChange` 如果被设置成补丁对象，就会改走 `ipc$dispatch()`，那个对象的具体类要在运行时看，不能拿当前 APK 的普通分支当成补丁执行结果

### 先把入口几个系统调用补齐

```text
super.attachBaseContext(context)
  → ContextWrapper.attachBaseContext(context)
  → 检查 mBase 不能重复设置，然后 mBase = context

getProcessName(context)
  → sProcessName 非空就返回缓存
  → context 为 null 返回 "processName:null"
  → d51.c(context)
      API >= 28：vwv.a() → Application.getProcessName()
      旧版本：反射 ActivityThread.currentProcessName()
      反射失败：ActivityManager.getRunningAppProcesses()，按 Process.myPid() 匹配

getPackageName(context)
  → sPackageName 非空就返回缓存
  → context 为 null 返回 "packageName:null"
  → context.getPackageName()，正常落在 ContextImpl 的实现
```

前面这里传的是系统给的 base Context，正常是 `ContextImpl`，不要和后面把 Application 自己作为 Context 传下去混起来。获取版本的 `getPackageManager().getPackageInfo(...)` 进入系统 PackageManager；API 28 以上 `jyx.a(packageInfo)` 实际就是 `PackageInfo.getLongVersionCode()`，低版本读取 `versionCode` 字段。`NameNotFoundException` 分支只把 `sAppVersion` 设为 `"1.0.0"`，没有给 `sVersionCode` 再补一个版本号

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

### 名字叫 ANR 初始化，实际在改 QueuedWork

主进程和普通子进程最后都会到 `x42.e()`，组装 processName、startTime、version 后调用 `com.taobao.android.tbuprofen.adapter.anr.b.a()`。这个函数先设置日志相关配置，再调用 `AsyncSharedPreferences.e()`，所以不能只写“初始化 ANR 监控”就跳过了

```text
API < 26：直接返回
已经优化过：直接返回
否则反射 android.app.QueuedWork
  → 取 sLock、sWork、getHandler()
  → 保存原 Handler
  → synchronized(sLock)
  → 用 ProxyLinkList 替换 sWork
  → 用 ProxyLinkList 替换 sFinishers
  → 创建并启动 HandlerThread("tbp-queued-work-looper")
  → 把 sHandler 换成绑定该线程 Looper 的 Handler
  → 发消息 12331，自检时移除原 Handler 的消息 1
```

为什么碰到 SP 又去改 Handler？系统 SP 的 apply 等异步收尾会用到 `QueuedWork`，生命周期某些阶段要等它完成，主线程可能因此卡住。这里直接改了系统排队和收尾的数据结构，落点是 Framework `QueuedWork` 的静态字段、`HandlerThread.start()`、`Handler.sendMessage()` 和 `removeMessages()`

这里必须看 DEX，jadx 又把字段初始化还原错了。导出的 `ProxyLinkList.isWork` 看着固定是 false，但 `classes.dex` 里无参构造器写 false，带 LinkedList 参数的构造器写的是 true，绝对不是两个构造都为 false

```text
sWork = new ProxyLinkList(原工作列表)  → isWork = true
sFinishers = new ProxyLinkList()     → isWork = false
```

带参构造还会遍历旧列表逐项调用 add()，工作列表的 add() 把任务转给 `mur.b().a(Runnable)`，最终 `ScheduledThreadPoolExecutor.execute()`，这个线程池通过 VExecutors 创建，大小 2，线程名 tbuprofen-thread。finishers 的 add() 则直接返回 true，不保存收尾任务；remove() 直接 true，size() 返回 0。API >= 31 的工作列表在 size() 中还会尝试重新代理 sWork

所以它确实把工作任务转给了自己的线程池，同时让系统的收尾列表看起来为空，不能照着 jadx 写成“所有任务都丢了”。DEX 里两个构造器的 `iput-boolean isWork` 分别紧跟常量 0 和 1，这个差异已经核对，不是按类名推测出来的

失败时 `d()` 会尝试回退：给 sWork、sFinishers 放新的 LinkedList，恢复原 Handler，停止它自己建的 HandlerThread 并重置标志。注意这是新建列表，不是把之前的列表对象原封不动装回去。整个早期 ANR 调用外面还有 catch，所以失败通常不会由这段直接中断 Application 初始化

### 非隔离进程继续：b8l 只是启动参数

```java
b8l params = new b8l();
params.f15072a = sPackageName;
params.b = sProcessName;
params.d = sAppVersion;
params.c = sStartTime;
```

这里只有字段赋值，a 是包名，b 是进程名，c 是启动时间，d 是版本，不要按字段顺序猜。JEB 这里把版本传播成 `"1.0.0"` 的结果前面已经核对过，实际取的是 sAppVersion

随后又判断一次主进程，只有主进程执行内存优化和第二批 SP 预加载，普通子进程会直接跳到 bootstrap

### n1x.a：32 位进程的内存优化

```java
if (c()) {
    return;
}
boolean defaultEnabled = b(map);
if (d(application, defaultEnabled)) new n11().a();
if (Build.VERSION.SDK_INT <= 30) {
    if (e(application, defaultEnabled)) new dos().a();
    if (f(application, defaultEnabled)) new m1x(application).b();
}
```

第一个 c() 判断是不是 64 位进程。API >= 23，`zsw.a()` 最终是 `Process.is64Bit()`；更早的版本反射 `VMRuntime.getRuntime().is64Bit()`，失败默认 true，跳过优化。这里判断的是当前进程位数，不是手机 CPU 支不支持 64 位

`b(map)` 读 appVersion，按点分割超过 3 段就 true，这个结果只影响开关的默认值，不要自行给版本类型取名字。三个开关都读 `MemKeeper` 配置里的字符串，再和 `"true"` 比较

| 开关                     | defaultEnabled 为 true / false 时的默认值 | 动作                                                |
| ------------------------ | ----------------------------------------- | --------------------------------------------------- |
| shouldHookApkMap         | "true" / "false"                          | n11 → \_Patrons.reuseDupApkMap()                    |
| shouldHookTTF            | "true" / "false"                          | dos → \_Patrons.shrinkTTF(new int[0])，仅 API <= 30 |
| shouldHookWebViewFactory | "true" / "false"                          | m1x.b()，仅 API <= 30                               |

前两项在 `_Patrons` 内还检查 native 库是否加载、是否已经执行，没加载或已经执行就返回 0。真正进入的是应用自己的 native `reuseApkMap()` 和 `shrinkTTF(int, int[])`，库名 `patrons`。这是 `libpatrons.so` 的 JNI 边界，不是 Android SDK 方法，Java 只能确认调用意图和参数，不能凭名字就写出它到底 munmap 了哪块内存

WebView 这条更绕：先调用 native `deleteWebViewReservation()`，返回值大于 0 才继续，否则只打印 failed；之后读 `shouldUseNewCookieManager`，默认字符串 true，初始化自带 CookieSyncManager，再反射改 `android.webkit.WebViewFactory.sProviderInstance`

```text
旧 sProviderInstance
  → 包进 z1n 这个 InvocationHandler
  → Proxy.newProxyInstance(... WebViewFactoryProvider ...)
  → 新代理写回 WebViewFactory.sProviderInstance
```

代理以后被调用时，开启 Cookie 开关就把 `getCookieManager()` 指到自带 CookieManagerAdapter；debuggable 条件满足时还代理 `getStatics()`；其他调用保留原 provider，没有原对象才反射 getFactoryClass/getProviderClass，按系统版本构建 provider，再 Method.invoke 转发。这里不是把所有 WebView 方法永久禁用了，而是替换 provider 入口并按需加载

接着按 API 版本反射 `nativeLoadWithRelroFile`，API >= 26 从 `WebViewLibraryLoader` 找，旧系统从 `WebViewFactory` 找，传入 `"~~~ForReleaseWebViewReservation~"` 和 `/dev/null` 这些特殊参数。这才是这一支明确到达的 Android Framework native 入口，实际效果仍受系统实现影响。`m1x.b()` 捕获 Throwable 并打印，所以失败可以继续启动

### 第二批 SP：这次走 FastSP，不是前面那张缓存表

```java
for (String name : j1o0.a(this)) {
    Coordinator.execute(new TaobaoApplication.c(name));
}
```

`j1o0.a()` 创建名称列表，包含 apm、newNav、MetricKitConfig、umid_token_store、Welcome 等。如果 `FastSpFactory.a(context).a()` 为 true，再加 exl.KEY、home_pass_params、home_device，正好和前面 i1d.c() 读文件开关的条件反着来

`Coordinator.execute(Runnable)` 给任务默认优先级 30，交给 `CoordThreadPoolExecutor`。它继承虚拟线程适配层 `StubThreadPoolExecutor`，下面仍以线程池 execute 机制调度，不能把 `execute` 当成当前线程直接 run。`TaobaoApplication.c.run()` 普通分支只有 `m7l.a(外部Application, name, 0)`，这里才开始真正获取配置对象

```text
m7l.a(context, name, mode)
  → ConcurrentHashMap 按完整 name 查缓存，有就返回
  → 没有，按 (hash ^ (hash >>> 16)) & 31 选一把锁
  → synchronized 后再查一遍缓存
  → FastSpFactory.create(context, name, mode)
  → 缓存新对象并返回
```

32 把锁是让不同名字的初始化能并发，同一个锁桶会串行；不是说只有 32 个 SP。这个缓存按完整名称，和前面 `i1d.f19955a` 仅用 hashCode 的 SparseArray 是两张表

FastSpFactory 构造时检查 files/fastsp_performance_opt，创建 files/fast_kv 目录，并定位 shared_prefs。API >= 24 用 `Context.getDataDir()`，低版本从 files 的父目录推。目标路径分别是 `fast_kv/<name>.kv` 和 `shared_prefs/<name>.xml`

不在名单里的名称直接 new BackupFastSp；在它自己的名单里的名称 new xs80。这个名单和 j1o0 的预加载名单不是一回事

```text
xs80 构造
  → fastsp_performance_opt 存在：创建 BackupFastSp
  → 不存在：context.getSharedPreferences(name, mode)
      → 当前 context 是 TaobaoApplication
      → TaobaoApplication.getSharedPreferences()
      → i1d.b() 查前面的系统 SP 缓存
      → 没命中经 getter 调父类 → ContextWrapper → ContextImpl
```

BackupFastSp 这支则是自定义 SharedPreferences 实现，构造时直接 `loadFromDisk()`：有 .bak 就尝试恢复；`c6g.b(xml, kv)` 优先读 kv，没有 kv 才读 xml，两者都没有就空 HashMap。XML 这条明确落到 `FileInputStream → BufferedInputStream → XML解析`，读取异常记录后用空 Map。它不是必须兜回 Android SharedPreferencesImpl，所以“实现 SharedPreferences 接口”和“底层就是系统 SP”要分开看

主线程提交完任务就继续，不在这个 for 里等待全部预加载结束。不过前面的 `n1x.a()` 也用了 `m7l.a("MemKeeper")`，所以 FastSP 工厂有可能在那时已经初始化了，不是一定到这个 for 才创建

### 最后一行之前，bootstrap 在构造时就开始干活了

```java
q41 delegate = new gi2.b(this, params).a();
this.bootstrap = delegate;
delegate.e(this);
```

`gi2.b` 是 Builder，a() 普通分支直接 new gi2。三参构造器多出来的 null 是 synthetic 转发，最后还是进两参构造器，别把它理解成三个不同的启动器

```text
gi2 构造
  → SystemClock.uptimeMillis() 记录时间
  → AtomicBoolean.compareAndSet(false, true)
      首次成功：va7.b(application, params) 选择真正代理
      已经初始化过：va7.c() → rx6 默认代理，只记录日志
  → 无论哪种代理，都调用它的 f(application, params) 绑定应用

gi2.e(this)
  → Trace / 日志 / 时间记录
  → 真正代理.e(this)
```

这里 `e(Context)` 只是 q41 接口约定的生命周期方法，不是又调用一次 Android `attachBaseContext()`。mBase 前面已经绑定好了，bootstrap 用混淆后的 e 来接收“现在进行到 attach 阶段”的通知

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

### 默认代理 rx6：真的只有日志

重复构造 bootstrap 时选到它，构造里记录重复初始化警告，f()、e()、onCreate() 的普通分支都只打日志。这个分支可以到这里结束，没有隐藏着另一次正常初始化

### 隐私代理 b8t：先注册，等配置变化再继续

绑定 f() 时保存 Application 和参数，设置 LauncherRuntime，通过 `b2n.d()` 注册 Welcome SP 的变化监听，再执行 `lc0.d(...)`。e() 时用 `PackageManager.getLaunchIntentForPackage()` 取入口 Intent，保存启动上下文，加 1024 能力位，最后 `Application.registerActivityLifecycleCallbacks(this)`

这一步注册生命周期回调，不会立即创建 Activity。onCreate() 的普通分支为空；SP 后续通知 `shouldcreateprovision` 改变且取反条件通过时，监听器才调用 `b8t.q()`，AtomicBoolean 确保这条回调启动一次，然后走 l()

其中 `lc0.d()` 也不是普通的记录动作，主进程里会通过 `ra.a()` 把 `ActivityThread.mH.mCallback` 包装成隐私消息代理。API < 28 看 Activity 的 100 消息，API >= 28 看 159，另外处理 Service、Receiver 和 Provider 消息；不在关注列表里的消息交给原 Callback。已经同意隐私且不是之前拦过的服务 token，也交还原处理

```text
隐私代理实际拦截时
  Service 的 114 / 115 / 116 / 121 / 122
    → 反射取得 token，调用 IActivityManager.serviceDoneExecuting(...)
    → 记录 token，返回 true 消费消息
  Receiver 的 113
    → BroadcastReceiver.PendingResult.finish()
    → 返回 true
  Provider 的 145
    → 尝试反射 IActivityManager.publishContentProviders(..., emptyList)
    → 返回 true，反射失败会打日志，不能保证系统接口签名兼容
  Activity 的 100 / 159
    → 尝试把目标 Intent 改成包的默认启动 Activity
    → 加 FLAG_ACTIVITY_CLEAR_TOP（67108864）
    → 返回 false，继续走消息处理
```

Activity 重定向也有放行条件：目标本来就是默认入口、params 里 viewMode 为 true、调试多环境组件满足条件，或者取不到默认入口，就不改。这里是拦业务组件并向系统反馈，不是直接把所有系统消息吞掉。底层明确落到了 ActivityThread 的 Handler、PendingResult.finish() 和 IActivityManager 接口

```text
b8t.l()
  → va7.d() 创建正常代理
  → 注销自己的 Activity 回调，暂存并清理回调列表
  → 正常代理.f()、e()、onCreate()
  → 如果已经记录了 Activity，补发 Created / Started / Resumed
```

补发通过 kb0 反射调用 `Application.dispatchActivityCreated/Started/Resumed`，再恢复暂存的列表。这就是为什么它要先记录 Activity：用户同意前后，启动框架接管的时机变了，需要把已经发生的状态补给新注册的监听器。这里是以后事件触发的路径，不是当前 attach 一定会执行到这些 dispatch

### c8t：接管系统消息，等真正需要业务启动时再展开

绑定 f() 进入 d()，先 `fhj.m(application, this, false)`，这条线继续追到 `ra.a()`

```text
ActivityThread.currentActivityThread()
  → 反射 ActivityThread.mH，拿到系统主线程 Handler
  → 反射 Handler.mCallback，取原 Callback
  → fhj 包装原 Callback
  → 新 Callback 写回 mH.mCallback
```

这才是它能在 Activity、Service、Receiver 等消息到来时插入启动流程的原因。不是替换 Looper，也不是新开一个主线程，而是接管系统 Handler 的 Callback 入口。反射失败会记录并返回 false，所以静态看到调用也不能保证机器上安装成功

然后保存 Application、参数和是否主进程，设置 512 位。有 4096 位时提前调用 `tao.f.k()` 准备调度运行时，否则只做 LauncherRuntime.g() 等绑定。提前准备不等于所有初始化任务已经完成

当前 e() 做两件主要事情：TaobaoApplication 实现了 IPC 上下文接口，因此安装 `IPCKnifeImpl`；如果 ppo 还没有启动上下文，补一个 `"<CONTENT_PROVIDER>"` 上下文。最后记录 AttachTime

IPCKnife 的名字也别理解成自己实现 Binder，它接管的是应用注册广播时的调度参数。当前构造把策略设为 2，启动尚未完成时，BOOT_COMPLETED、SCREEN_OFF、SCREEN_ON、USER_PRESENT 这几类过滤器走带 worker Handler 的注册重载，其余直接调用原注册入口

```text
TaobaoApplication.registerReceiver(...)
  → IPC代理
  → TaobaoApplication.b 中的方法
  → access$101 / access$201 / access$301 / access$401
  → TaobaoApplication 父类 registerReceiver(...)
  → ContextWrapper → ContextImpl.registerReceiverInternal(...)
```

这里又是之前 getter 那种内部类加 access$ 方法的写法，只不过换成广播注册。worker Handler 收到含 Runnable 的消息后，会用主线程 Handler.postAtFrontOfQueue 转交回主线程；启动完成后代理的 c() 把标志改为 true，后续注册就直接走原入口。不是说这些广播从此都在工作线程执行

c8t 的完整业务启动放在 l()：接到启动请求后选 va7.d()，绑定真实代理，再执行它的 e()/onCreate()。如果传入的任务队列 xq7 可用，就把两个动作包装为任务提交；否则直接调用。后续主进程 onCreate() 还会设置 100ms 的 Handler 消息尝试触发启动，Activity 触发启动时可以取消该消息。所以当前 attach 返回时，真正的 tao.e/tao.f 可能还没有执行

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

### 回到 attachBaseContext 的出口

```text
热修复接管 → dispatch 后 return
普通分支
  → 绑定系统 Context、获取进程/包/版本
  → 主进程做 i1d.c；非主进程检测隔离身份
  → 隔离进程补取进程名；非隔离进程检查安装，失败 killProcess 后 return
  → :fixdoat 进程 return
  → 按进程选 PreLaunch 并直接 run
  → 隔离进程 return
  → 创建启动参数
  → 主进程：32 位内存优化 + 提交 FastSP 预加载
  → 构造 gi2，选择并绑定代理
  → bootstrap.e(this)
  → attachBaseContext 正常结束
```

这里方法结束，不代表全部启动任务结束，也不代表已经执行了系统后续的 Application.onCreate()。线程池任务、SP 变化监听、ActivityThread 消息代理和 Activity 回调都可能继续工作，后面分析 onCreate 时要接着这些状态看

目前这段已经把 `attachBaseContext()` 本体的分支和启动代理出口展开了，但“所有 SDK、所有任务递归到底”还不能画勾：EVO、TCrash/UCCrash，以及 m-launch / c-a 等任务图下的每个 Launcher 仍各有业务调用树；libpatrons.so 和外部热修复补丁也不能冒充已经还原成 Android 方法。上面写出的 Framework 落点是已找到的入口，遇到这几类边界就按实际边界记，不用一个“最终调用系统方法”把中间没读的代码糊过去

这一段对应的源码入口留在这里，后面继续追不至于找不到

- [s11：安装检查和旧系统修复](../../../decompiled/sources/tb/s11.java)
- [s9t：PreLaunch 分派](../../../decompiled/sources/tb/s9t.java)、[v0i：主进程](../../../decompiled/sources/tb/v0i.java)、[x42：普通进程](../../../decompiled/sources/tb/x42.java)
- [AsyncSharedPreferences：QueuedWork 修改](../../../decompiled/sources/com/taobao/android/tbuprofen/adapter/anr/AsyncSharedPreferences.java)
- [n1x：内存优化入口](../../../decompiled/sources/tb/n1x.java)、[m1x：WebView 代理](../../../decompiled/sources/tb/m1x.java)
- [m7l：FastSP 缓存](../../../decompiled/sources/tb/m7l.java)、[FastSpFactory](../../../decompiled/sources/com/taobao/android/boutique/fastsp/adapter/factory/FastSpFactory.java)
- [gi2：Bootstrap](../../../decompiled/sources/tb/gi2.java)、[va7：代理分派](../../../decompiled/sources/tb/va7.java)
- [b8t：隐私代理](../../../decompiled/sources/tb/b8t.java)、[c8t：延迟启动代理](../../../decompiled/sources/tb/c8t.java)
- [tao.e：常规代理](../../../decompiled/sources/com/taobao/android/launcher/bootstrap/tao/e.java)、[tao.f：NG 代理](../../../decompiled/sources/com/taobao/android/launcher/bootstrap/tao/f.java)
- [ra：ActivityThread 反射入口](../../../decompiled/sources/tb/ra.java)、[sto：MessageQueue 同步屏障](../../../decompiled/sources/tb/sto.java)

不由得感叹大厂对于代码的操作，神奇，奇妙啊

---

## onCreate

接着生命周期往下看，这次先把 Application 自己的 onCreate 走完，里面提交的启动任务先记入口，不继续展开每个 Launcher，否则 Application 还没看完就又跑去别的地方了

```java
public void onCreate()
{
    IpChange ipChange = $ipChange;
    if (ipChange instanceof IpChange) {
        ipChange.ipc$dispatch("18a7a6c2", new Object[] { this });
        return;
    }
    super.onCreate();
    if (this.isIsolatedProcess) {
        return;
    }
    initAppBundle();
    q41 bootstrap = this.bootstrap;
    if (bootstrap != null) {
        bootstrap.onCreate();
    }
}
```

就这几行，分三块：父类初始化、主进程 AppBundle 初始化、把 onCreate 通知给启动代理。开头还是热修复接管，有补丁就 dispatch 后返回，下面讨论普通分支。系统正常创建 Application 时先 attach，再调用 onCreate，通常在主线程执行；不是 attach 最后一行自己直接调用这个方法

### super.onCreate：这次父类不是空的

```text
TaobaoApplication.onCreate()
  → PanguApplication.onCreate()
      → ApplicationCompat 没有重写 onCreate
      → android.app.Application.onCreate()，AOSP 默认实现为空
      → cw6.a(this)
      → registerActivityLifecycleCallbacks(new CrossActivityLifecycleCallbacks())
      → 尝试 Global.setContext(getApplicationContext())
```

前面 attachBaseContext 是一路继承到系统实现，这里不同，`PanguApplication` 自己有逻辑，不能看见 super 就略过

`cw6.a(this)` 获取 `ApplicationInfo.flags`，判断 `(flags & 2) != 0`，这个 2 是 `ApplicationInfo.FLAG_DEBUGGABLE`，结果存到静态布尔值里。后面 `cw6.b()` 就返回它。它检查的是应用是否允许调试，不是设备是否 root，也不是有没有调试器正在连着。底层获取信息经 Application 继承的 ContextWrapper 委托到 base Context，异常被捕获，原缓存值保留

接下来的回调注册有个很容易看漏的动态分派

```java
// 这行虽然写在 PanguApplication 里面
registerActivityLifecycleCallbacks(new CrossActivityLifecycleCallbacks());

// 但 this 实际还是 TaobaoApplication 对象
```

所以它会进入 `TaobaoApplication` 重写的 registerActivityLifecycleCallbacks，不是绕开子类直接找系统

```text
PanguApplication 中调用 registerActivityLifecycleCallbacks(callback)
  → TaobaoApplication.registerActivityLifecycleCallbacks(callback)
      callback 为 null 才尝试把调用栈写进 TCrash 崩溃头
      当前 new 出来的 callback 非 null，不走这段
  → super.registerActivityLifecycleCallbacks(callback)
  → ApplicationCompat.registerActivityLifecycleCallbacks(callback)
  → new ActivityLifecycleCallbacksWrapper(callback)
  → android.app.Application.registerActivityLifecycleCallbacks(wrapper)
```

最后系统把 wrapper 放进 Application 的生命周期监听列表，这里只是注册，不会立即执行 onActivityCreated。wrapper 持有原回调，七个传统 Activity 生命周期事件到来时转发给它，并捕获 Throwable。它还重写 equals/hashCode，让包装同一个回调的对象可以按内部回调比较，这样注销时重新包装也能匹配

`CrossActivityLifecycleCallbacks` 是 PanguApplication 自己做的一层“跨 Activity”统计：Created 时保存 Activity 弱引用并增加创建计数，原计数为 0 才通知跨 Activity 的 onCreated；Destroyed 减到 0 才通知 onDestroyed。Started/Stopped 用另一组计数，分别在 0 → 1 和 1 → 0 时通知。Paused、Resumed、SaveInstanceState 的普通分支为空。这里先记它的职责，实际分发等后续 Activity 生命周期再看

最后 `Global.setContext(getApplicationContext())` 也会先经过子类重写的方法

```text
TaobaoApplication.getApplicationContext()
  → super.getApplicationContext()
  → ContextWrapper → base Context 的 getApplicationContext()
  → 系统返回 null 时用 this 兜底

Global.setContext(context)
  → context 为 null 或静态 sContext 已经有值：返回
  → 否则 sContext = context
```

Global 就是任务模块自己的静态 Context 容器，不是新建一个 Context，也不发起启动任务。这段外面有 catch(Throwable)，但前面的回调注册并不在这个 try 里面，不能说父类整个初始化都吞异常

### 隔离进程到这里退出

```java
super.onCreate();
if (this.isIsolatedProcess) {
    return;
}
```

所以隔离进程已经做过上面的 debuggable 检查、生命周期回调注册和 Context 保存，随后才跳过 AppBundle 和 bootstrap。普通子进程不会因为“不是主进程”就在这里退出，要继续往下走

还有一个细节，attachBaseContext 里提前 return 只结束那个方法，不自动取消系统后续 onCreate。比如 `:fixdoat` 如果进程仍然活着，也可能走这里的父类初始化；它不是主进程，会跳过 initAppBundle 的实际工作，bootstrap 没创建则也跳过代理调用。killProcess 是另一回事，正常结束进程后当然不会继续生命周期

### initAppBundle：看到 Runnable 别急着当异步

```java
private void initAppBundle() {
    // 省略热修复分支
    if (isMainProcess()) {
        d51.f(new AnonymousClass1());
    }
}
```

isMainProcess() 还是前面那条 `"com.taobao.taobao".equals(getProcessName(sApplication))`，普通子进程直接结束这个方法，但结束后还要回到 onCreate 看 bootstrap

`d51.f()` 的实现就是 try 里面 `runnable.run()`，catch(Throwable) 打印异常，没有 Thread.start，也没有 Handler.post。所以主进程在当前线程同步进入这个 Runnable，内部之后注册回调和提交任务才分别算延迟执行

```java
com.taobao.appbundle.a.Companion.a().j(
    com.alibaba.flexa.compat.a.b(TaobaoApplication.this)
        .f(null)
        .g(null)
        .d(true)
        .e(false)
        .b(true)
        .a()
);
```

这串太像密码了，先拆开：`Companion.a()` 取 AppBundle 对象，右边先创建 Flexa 的 Builder，设置参数，最后 a() 构造 Flexa 对象，然后把这个对象传给 AppBundle.j()。Builder.a() 的构造过程本身就做了初始化，不能把它当成只装了一个参数包

| 链式调用            | 实际写入 Builder 字段 | 传到 Flexa 构造器                    |
| ------------------- | --------------------- | ------------------------------------ |
| f(null)             | d = null              | jvc 服务没有传自定义实现，走默认选择 |
| g(null)             | b = null              | qcq 服务没有传自定义实现，走默认实现 |
| d(true)             | e = true              | 第三个布尔参数 z3                    |
| e(false)            | c = false             | 第一个布尔参数 z                     |
| b(true)             | g = true              | 第四个布尔参数 z4                    |
| 没有调用 c(boolean) | f 默认 false          | 第二个布尔参数 z2                    |

跟到当前构造和 `acq.Q()`，能确认传进去的布尔顺序是 false、false、true、true，再加一个根据海外渠道判断出来的值。这里宁可按字段和参数对应着记，也不要凭 d/e/b 给每个开关硬起名字；第一个 z 在当前 Q() 普通实现里甚至没有被使用

### Flexa 构造：先装服务表，再初始化 SplitCompat

构造要求 context 非 null，否则抛 IllegalStateException。这里传的是外部 Application，不为空。随后 `iia.a(sApplication)` 判断海外 TTID，和 attach 阶段热修复入口用的是同一个渠道判断

`d62` 管理两张 Map，一张存接口到对象，一张存接口到构造器：c() 登记实现类的 Constructor，d() 登记现成对象，e() 通过类名反射取得 Constructor。以后调用 a() 才按需要 `Constructor.newInstance()` 并缓存。所以登记类和实例化服务不能混为一谈

当前传入 null 的几项会登记默认实现：l0c 对应 i07，qcq 用 new icq，日志服务 wnc 对应 FlexaLogger。jvc 按渠道选择海外 rk40 或国内 jdq，trd 按渠道登记 GooglePlaySplitInstallManagerFactory 或 t67；其他管理器和适配器也在这里登记。海外路径设置 ok40、mk40 的适配实现，国内路径满足 `n1r.b(context)` 时调用 nk40.f 做 WebView 资源相关适配

接着 `acq.Q(context, false, false, true, true, overseas)` 创建 SplitCompat，并用 AtomicReference 的 CAS 安装单例，已经设置就记录日志返回。这里仍然会先执行 new acq，再尝试 CAS，不是检测完才构造

新建成功时保存渠道和几个标志，海外渠道尝试创建 pk40，然后 y() 继续初始化。y() 在主进程里创建 SplitLoaderInternal、SplitApkChecker 和相关适配器，保存到 SplitLoaderHolder。它还有这样一段

```java
tcq task = new tcq(context);
if (this.d) {
    irt.b().schedule(task, 1L, TimeUnit.SECONDS);
} else {
    task.run();
}
```

this.d 就是前面的 z2，这次传 false，所以这里同步执行。tcq.run() 最后走 `scq.j(context).a(true) → hjq.a(true) → hjq.b()`，创建 StateUpdatedReceiver 并调用 **AndroidX LocalBroadcastManager.registerReceiver()**。这是进程内广播监听，不是 Context.registerReceiver，也不会在这里向 AMS 注册系统广播

国内路径还登记 wbq 的监听，并安排 30 秒后的维护任务；场景服务都存在且 `n1r.v(context)` 满足时，初始化 FeatureSceneInfoGenerator 对应的场景信息。这里任务先记入口，不展开 30 秒后做的事情。海外路径如果 mk40.b() 允许，还会调用对应资源适配器的 a(context)

### AppBundle.j：读组件清单，登记更新监听

Flexa 构造成功后才进 `com.taobao.appbundle.a.j(flexa)`，先保存 Application，再 `BundleInfoManager.instance().init(application)`，随后检查 isFlexaEnabled()

清单初始化也是有分支的：已经 mInit 就返回；Context 或应用版本为空也返回；版本等于 FeatureInfoGenerator.appVersion 就用生成的 Java 清单，否则 `d49.a(context)` 读 assets 下的 `bundleInfo-<版本>.json`。读取落点是 `AssetManager.open()`、InputStream 和 JSON 解析，失败还有尝试回退和由已有 BundleListing 转成 DynamicFeatureInfo 的逻辑

当前 `BundleInfoGenerator` 静态初值里 flexaEnabled 为 true，而 appBundleEnabled 为 false，这是两个字段。j() 检查的是 flexaEnabled，不能拿另一个 false 就断言下面不执行。字段可变，热修复也可能改方法，所以这里说的是 APK 里的初始值

flexaEnabled 为 false，j() 到此结束，但前面 Flexa 构造做过的工作不会撤销。为 true 才继续拿分包管理器，初始化 q48 动态部署配置，它会经 PackageManager 取版本，打开 dynamicdeploy_features 和按版本分开的备份 SP

随后两条路径

```text
q48.a(application) 为 true
  → 当前版本没有 deploy_version_<version> 记录，并且本地部署集合非空
  → 给 bcq 和 rdq 登记回调

否则
  → 取当前动态部署版本
  → s11 缓存的进程名必须等于包名
  → 部署版本非空，feature 集合非空
  → ScheduledExecutorService.schedule(..., 500ms)
  → 再登记一个 bcq 回调
```

没满足条件就不提交这组任务，但两支后面都会继续 k()，不是没有动态更新就不装 ClassLoader。这里 schedule 只是提交，500ms 是调度延迟，不是当前线程睡眠，也不保证精确在半秒时执行

### AppBundle.k：直接改 LoadedApk 的 ClassLoader

```text
application.getClassLoader()
  → TaobaoApplication 重写：海外渠道返回 TaobaoApplication.class.getClassLoader()
  → 其他渠道走父类 ContextWrapper / ContextImpl

InjectClassLoader.Companion.inject(originalClassLoader, application)
  → new InjectClassLoader("", originalClassLoader)
  → 找 LoadedApk
  → 反射 LoadedApk.mClassLoader = 新 ClassLoader
  → Thread.currentThread().setContextClassLoader(新 ClassLoader)
```

新类继承的是 Android `PathClassLoader`，这里 dexPath 传空字符串，原 ClassLoader 作为 parent，不是在这行直接指定一个下载 DEX 的路径。它为之后找不到类、资源或 native 库时的分包处理留了入口

找 LoadedApk 的过程通过 jra：尝试已有 Application 的 mLoadedApk，否则反射 `ActivityThread.currentActivityThread()` 和 `ActivityThread.mPackages`，按包名取 WeakReference 里的 LoadedApk；拿不到还尝试 AppBundle 保存的 Application 的 mLoadedApk。最终字段写入的是 Framework LoadedApk.mClassLoader，同时改当前线程的 contextClassLoader，**没有把已经加载的所有 Class 重新加载一遍**

k() 捕获 Exception 打印。更外层 d51.f() 捕获 Throwable，因此整个 Runnable 内部失败会结束本次 AppBundle 初始化并返回，TaobaoApplication.onCreate() 仍能继续 bootstrap。这个捕获不是事务回滚，前面成功登记的服务或修改过的字段可能还在

回到 j()，最后再用 s11.f() 的进程名和包名比较，符合主进程时创建安装控制相关对象、al9 生命周期监听器，把 SplitLoaderHolder 的活动/Tab 监听接进去，再调用 Application.registerActivityLifecycleCallbacks(al9)。这条注册链同样经过 TaobaoApplication、ApplicationCompat 的包装，最终到系统 Application 的回调列表

至此当前的 initAppBundle 调用结束。下载、安装、Activity 缺类时占位替换等行为是后面回调触发的事，这里先不展开

### bootstrap.onCreate：对象早在 attach 阶段选好了

```java
q41 bootstrap = this.bootstrap;
if (bootstrap != null) {
    bootstrap.onCreate();
}
```

先判 null，没创建过就跳过，并不会在这里补建。正常创建时 this.bootstrap 是 gi2，真正的代理在 gi2 内部，所以 Hook 或打印 this.bootstrap 的类只会看到 gi2，还要看它的 f18856a 才知道这次选的是谁

```java
// gi2.onCreate() 普通分支的顺序
开始 Trace 和日志;
if (this.c) 记录 lifeCycle#onCreate 的 uptimeMillis;
this.f18856a.onCreate();
if (this.c) 记录 lifeCycle#appComplete 的 uptimeMillis;
结束 Trace;
```

c 表示这次是否通过首次初始化 CAS，并不是“是否主进程”。这里没有 try/finally 包住代理，代理抛异常时后面的完成时间和 Trace.end 不一定会执行。appComplete 也只表示这个调用点的结束，不等于所有启动任务都完成了

### 每种代理的 onCreate 都看一遍

| attach 阶段选到的代理         | 这次 onCreate 的普通分支                           |
| ----------------------------- | -------------------------------------------------- |
| rx6 / DefaultAppDelegate      | 只打日志                                           |
| b8t / TaoNGAppPrivacyDelegate | 空，仍然等隐私变化或启动请求                       |
| c8t / TaoNGNextAppDelegate    | 记录时间，然后按主/子进程安排启动观察              |
| tao.e / TaoAppDelegate        | 发调度生命周期事件，按条件提交隐私内核任务         |
| tao.f / TaoNGAppDelegate      | 只有 1024 位满足时提交隐私内核任务，否则无额外操作 |

不要把 b8t 的空 onCreate 理解成应用初始化结束，它已经在 attach 注册好了隐私监听，后续满足条件会自己调用真实代理的 f/e/onCreate。也不要把 tao.f 的短小方法当成没启动，主要调度能力前面已经装好了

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

### tao.e：方法名像 attach，实际在 onCreate 里调

```java
this.c.y().h(LauncherRuntime.g);
h();
this.c.y().d(LauncherRuntime.g);
if (BootstrapMode.d(1024)) {
    this.c.d().p();
}
```

this.c 是 sgg 调度运行时，y() 返回生命周期接口。这里第一个 h(context) 在主进程实现里日志叫 onAppAttach，但实际调用位置就是代理的 onCreate，不能按日志名称把它移回前面的 attachBaseContext

| sgg 实现          | h(context) 对应的任务图入口 | d(context) |
| ----------------- | --------------------------- | ---------- |
| a1i，主进程       | m-a-head，再 m-a-tail       | m-a-c      |
| xi3，channel      | c-create                    | 普通分支空 |
| spo，safemode     | s-a                         | 普通分支空 |
| rsu，UC 相关进程  | u-a                         | 普通分支空 |
| yxq，support/tool | st-a                        | 普通分支空 |
| icx，widget       | wdg-create                  | 普通分支空 |
| bd8，默认         | y() 返回空生命周期实现 j47  | 无业务动作 |

这些名字是分组/任务图入口，不是 Android 方法名。当前生命周期调用到这里会把相应任务交给调度器；具体每个 Launcher 的实现按前面定的范围暂时不展开，也不把“提交”写成“全部完成”

中间那个无参 h() 是 tao.e 自己的方法，读取 LauncherRuntime.k：值为 0 或 4 就返回；其他值调用调度器 `c(null)`，然后把代理的 f 设成 true。主进程 c(Activity) 对应 onSchemaWaked，入口 m-s-w，这里参数明确是 null，不是创建了一个 Activity

最后能力位含 1024 时，走 iqk.p()，主进程实现 a1i.p() 对应 onPrivacyKernelLoad，入口 m-privacy-kernel。tao.f.onCreate() 也只有这个条件分支，所以两种代理都会在对应隐私恢复场景通知调度器，但并不是每次启动都调用 p()

### 把这次生命周期的返回路径合起来

```text
TaobaoApplication.onCreate
  → 热修复接管：dispatch 后返回
  → 普通分支：PanguApplication.onCreate
      系统 Application.onCreate 默认空实现
      缓存 debuggable
      注册包装后的 CrossActivityLifecycleCallbacks
      尝试保存 Global Context
  → 隔离进程：返回
  → 非隔离进程：initAppBundle
      非主进程：跳过
      主进程：同步创建 Flexa、初始化清单和 ClassLoader、登记监听
      Runnable 内失败：捕获后返回，不自动回滚已做的修改
  → bootstrap 为 null：返回
  → 否则 gi2.onCreate
      调实际代理 onCreate，记录时间
      代理按类型注册空闲观察、通知任务调度器或无额外操作
  → 正常返回给调用者
```

到这里 TaobaoApplication 的 onCreate 本体就走完了。最关键的几个实际落点是系统 Application 的生命周期回调注册、Context/PackageManager/AssetManager、LoadedApk.mClassLoader，以及 Handler/MessageQueue。后面的 Activity、分包更新和启动任务要等对应事件再接着看，现在不用为了追一个 onCreate 把全部业务 SDK 都读一遍

源码入口留一下

- [PanguApplication：父类 onCreate 和跨 Activity 回调](../../../decompiled/sources/com/taobao/android/lifecycle/PanguApplication.java)
- [ApplicationCompat：系统回调包装](../../../decompiled/sources/com/taobao/android/compat/ApplicationCompat.java)、[Global：Context 保存](../../../decompiled/sources/com/taobao/android/task/Global.java)
- [Flexa Builder 与构造初始化](../../../decompiled/sources/com/alibaba/flexa/compat/a.java)、[acq：SplitCompat](../../../decompiled/sources/tb/acq.java)
- [AppBundle.j/k](../../../decompiled/sources/com/taobao/appbundle/a.java)、[InjectClassLoader](../../../decompiled/sources/com/taobao/appbundle/runtime/InjectClassLoader.java)
- [gi2：bootstrap.onCreate 包装](../../../decompiled/sources/tb/gi2.java)、[c8t：延迟消息](../../../decompiled/sources/tb/c8t.java)、[jc.k：IdleHandler](../../../decompiled/sources/tb/jc.java)
- [tao.e：生命周期通知](../../../decompiled/sources/com/taobao/android/launcher/bootstrap/tao/e.java)、[tao.f：NG onCreate](../../../decompiled/sources/com/taobao/android/launcher/bootstrap/tao/f.java)
