# Welcome 流程分析

也是成功开始看实际代码了，上一篇是对 APK 早期开始的探索，这篇是真开始研究淘宝的启动页面了
也是从生命周期先入手看，尤其是`onCreate`方法的执行

---

`Welcome.onCreate()` 里面没多少实际页面逻辑，主要交给了 `welController`。先通过 `HostController.create()` 选实现，再调用 `onPreCreate()`。如果这里返回 true，就只调用父类的 `onCreate()` 然后返回；否则继续调用 Controller 的 `onCreate()`。

所以得先看 `HostController`，它下面有 A、B 两个实现。A 主要做启动检查和跳转，B 可以直接让 Welcome 承载主界面。这里先沿 B 往下看，但正常点桌面图标也不能直接认定一定选 B。

B 里面通过 `uor.b()` 创建主界面 Controller，再调用它的 `onCreate()`。大致接到这里：

```text
BController → uor.b() → ATB / BTBMainController
→ TBFragmentTabHost → HomepageFragment
```

ATB 直接初始化 TabHost，BTB 中间多一层 `TBMainFragment`。`uor.b()` 本身并没有创建首页，首页类名是在导航配置里注册的，选中首页 Tab 后，由 `doTabChanged()` 里的 `Fragment.instantiate()` 创建对象，再由 FragmentManager 推进生命周期。

还有个容易卡住的值是 `LauncherRuntime.m`。JEB 和 JADX 对照后，赋值在 `LauncherRuntime.f()`，JADX 写的是 `m = z`，搜完整类名会漏掉。它读取启动框架保存的 `abilities`，条件相当于：

```java
m = 有全新安装位(1024) || 没有NG调度位(8) || 有Themis冷启动位(4);
```

这是条件示意。有 8、没有 1024 和 4 时 m 为 false，`createController()` 才选 B。8 的写入追到了 `va7.d()`，通过 `BootstrapMode.i(8)` 加进去。具体启动时怎么选出这些能力还没追完，先记在这里。
