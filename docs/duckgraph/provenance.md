# 来源与覆盖范围

本项目按 `docs/淘宝分析/` 现有长文整理；原文不改动，节点文档只保留结论和行号指针。

## 原始长文

| 文档 | 行数 | SHA-256 |
| --- | ---: | --- |
| `docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` | 1201 | `92e1e6fe384b95c8b05aacb865fe5bcce514a402829bb5bad3e0bfcb8897848e` |
| `docs/淘宝分析/1_应用外侧分析/一、Manifest分析.md` | 65 | `14c52ed95c2022e058993fb304b7f22d55d4e296b32baea3ceab98edc5bc583b` |
| `docs/淘宝分析/1_应用外侧分析/三、Welcome分析.md` | 27 | `0c44eec00c67dda5de73a5f0493f5ed6673ef0aedb6ed8aace0910c46f22c5a0` |
| `docs/淘宝分析/淘宝全量分析.md` | 55 | `13d7d16e46c3940c7ff92f4b2a88fe26d59892218aa677baaab57ac051921be7` |
| `docs/淘宝分析/杂项/热修复IpChange.md` | 96 | `265aa2393ff66ad97f233bf152a06f993b824a72a5121b49500d57655f3cf909` |

## 反编译源码

- 根目录：`decompiled/sources/`（JADX 输出）与 `decompiled/resources/AndroidManifest.xml`。
- `docs/duckgraph/project.xml` 中的源码路径是 `../../decompiled/...`，即相对 `docs/` 的 `../decompiled/...`。
- `decompiled/` 在 `.gitignore` 中，不随 Git 提交；图节点通过相对路径引用它。
- 函数节点原型由源码方法声明行到方法体前的文本提取；代码片段节点使用 `line`/`endLine`。

## 生成方式与边界

- 本次迁移只做静态整理：没有运行 APK、没有动态调试、没有重新核验 DEX。
- 原文中的反编译差异（如 `s11.h()` 的成功返回、`ProxyLinkList.isWork`）按原文记录保留，未重新提取指令。
- 节点理解状态全部保留为 `unread`，由使用者自行设置。
