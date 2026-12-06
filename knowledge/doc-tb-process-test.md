<!-- duckgraph:document version=1 id=doc-tb-process-test node=70726f636573732d74657374 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
TextUtils.equals(sProcessName, sPackageName) 控制第一批 SP 预取或隔离进程检测。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/tao/TaobaoApplication.java
第 316–321 行；源文件 SHA-256：f01d4a3be7a71fe230b048bbe5f55261f59c8e2d6f5cd5ee5529a2be3a791344

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 30–380 行：attachBaseContext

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

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-process-test -->
