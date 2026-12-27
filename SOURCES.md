# 课程来源与实验约定

## 书籍与版本

Wolfgang Mauerer 著，郭旭译，《深入 Linux 内核架构》，图灵程序设计丛书。课程按中文数字版的 19 章与附录 A–F 组织，页码与 1,700 页的文件顺序对应。用[课程清单](./COURSE.md)可从每章进入小节、细分主题、源码或原书位置。公开内容为重新编写的讲解、问题、例子、程序和图示。原书由读者在本机选择。

原书主要以 Linux 2.6.24 为线索。2026 年 12 月 27 日核对 [Linux Kernel Archives](https://www.kernel.org/) 和[发布数据](https://www.kernel.org/releases.json)时，最新正式发行版为 Linux 7.4，发布日为 2026 年 12 月 20 日。课程固定使用 [v7.4](https://github.com/torvalds/linux/tree/v7.4)。后续发布候选版、旧系列维护版和发行版回移补丁需要分别辨认。

课程按[上游源码包](https://cdn.kernel.org/pub/linux/kernel/v7.x/linux-7.4.tar.xz)核对函数、字段和行号。存档 SHA-256 为 `59e4a4492710120c2bbbb4308a230137d40e5c3addfda656ef443153f02c5db6`，参见[同目录校验清单](https://cdn.kernel.org/pub/linux/kernel/v7.x/sha256sums.asc)。使用 `npm run check:tree -- /path/to/linux-7.4` 可以在本机逐行复核。文档站和 man-pages 会继续修订，精确的实现细节以课程链接中的固定版本和相应配置为准。

部分历史资料保留了原始版本。第 17 章用 [v2.6.24 的 pdflush](https://github.com/torvalds/linux/blob/v2.6.24/mm/pdflush.c) 解释老线程池，再对照 [v7.4 的后台回写](https://github.com/torvalds/linux/blob/v7.4/fs/fs-writeback.c)。[移除旧 laptop_mode 功能的提交](https://github.com/torvalds/linux/commit/64dd89ae01f2708a508e028c28b7906e4702a9a7)解释了兼容名称与实际行为的差异。

## 读实验时先确认什么

| 实验 | 推演假设与核对依据 |
| --- | --- |
| CPU 调度 | 只算同一公平队列中持续可运行的三个实体。先判断资格，再比较虚拟截止时间。简化了抢占、层级、延迟出队等条件。见 [EEVDF](https://docs.kernel.org/scheduler/sched-eevdf.html)、[早期 CFS](https://docs.kernel.org/scheduler/sched-design-CFS.html) 及 [fair.c](https://github.com/torvalds/linux/blob/v7.4/kernel/sched/fair.c)。 |
| 伙伴分配器 | 只保留一个 32 页区域，突出阶数、对齐和合并。真实分配会遇到分区、水位与迁移类型等限制。见[物理内存](https://docs.kernel.org/mm/physical_memory.html)和[页分配实现](https://github.com/torvalds/linux/blob/v7.4/mm/page_alloc.c)。 |
| 虚拟地址翻译 | 采用 4 KiB 基础页和四级 x86-64 用户地址实例，固定了示例页框号。见[页表](https://docs.kernel.org/mm/page_tables.html)、[内存概念](https://docs.kernel.org/admin-guide/mm/concepts.html)与 [Maple Tree](https://docs.kernel.org/core-api/maple_tree.html)。 |
| 文件写回 | 模拟同目录替换文件，把文件数据和父目录持久化分开。图中只展示一种可能的恢复结果。见 [VFS](https://docs.kernel.org/filesystems/vfs.html)、[fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html) 和 [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html)。 |
| TCP 可靠传输 | 观察序号、累计确认和超时重传。例子采用立即确认与固定分段，不复现所有拥塞控制、SACK 和恢复策略。见 [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html) 与 [RFC 6298](https://www.rfc-editor.org/rfc/rfc6298.html)。 |
| 网卡收包 | 用单队列与接收预算说明轮询。恰好耗尽预算且队列已空时，示例选择再轮询一轮。另一种合规方式见 [NAPI 文档](https://docs.kernel.org/networking/napi.html)。 |
| 追踪一次 read() | 模型并列呈现线程、CPU、设备和调用轨道。内置数字为构造数据。自带 C 与 Python 程序只测调用经过的时间。见 [read(2)](https://man7.org/linux/man-pages/man2/read.2.html)、[ftrace](https://docs.kernel.org/trace/ftrace.html) 及[样本说明](./examples/trace-lab/README.md)。 |
| 异步读写 | 本例每请求只产生一条完成项，固定偏移，应用主动限制未取回的请求总数。独立请求可乱序完成，按 user_data 关联结果。见 [io_uring(7)](https://man7.org/linux/man-pages/man7/io_uring.7.html)、[io_uring_enter(2)](https://man7.org/linux/man-pages/man2/io_uring_enter.2.html) 和[内核 UAPI](https://github.com/torvalds/linux/blob/v7.4/include/uapi/linux/io_uring.h)。 |
| 资源压力 | 单 CPU 窗口内，至少一条线程等待 I/O 时计入 some，全部活跃线程都因此停顿时计入 full。区间比值与真实的衰减平均值有区别。见 [PSI](https://docs.kernel.org/accounting/psi.html)、[cgroup v2](https://docs.kernel.org/admin-guide/cgroup-v2.html) 和[状态计算](https://github.com/torvalds/linux/blob/v7.4/kernel/sched/psi.c#L243)。 |
| 延迟分布 | 合成配对事件以线程号关联，用返回 CPU 分桶。额外保留原始值来计算最近秩 P95。见[跟踪点](https://docs.kernel.org/trace/tracepoints.html)、[BPF 数组](https://docs.kernel.org/bpf/map_array.html) 和[直方图触发器](https://docs.kernel.org/trace/histogram.html)。后者展示内核中另一种聚合方式。 |

更多版本差异见[版本对照](https://zfw3842415.github.io/kernel-lab/#/versions)。块设备和回收章节还可对照 [blk-mq](https://docs.kernel.org/block/blk-mq.html)、[SLUB](https://docs.kernel.org/admin-guide/mm/slab.html)、[多代 LRU](https://docs.kernel.org/mm/multigen_lru.html)。每节的“版本与源码”给出具体阅读位置、问题与推理。

## 界面和实现

- 信息层级、导航、触控和动效参考 [Google Material Design 3](https://m3.material.io/)、[菜单指南](https://m3.material.io/components/menus/guidelines)、[动效指南](https://m3.material.io/styles/motion/overview) 与 [Google Design 交互研究](https://design.google/library/expressive-material-design-google-research)。这是独立课程项目。
- 交互叙事参考 [Well-Kept Secrets](https://well-kept-secrets.vercel.app/)，分轨时间线参考 [Perfetto](https://perfetto.dev/) 的系统跟踪视图。主页分层图、实验图和课程演示均由本站代码绘制。
- [shadcn/ui Dropdown Menu](https://ui.shadcn.com/docs/components/radix/dropdown-menu) 与 [Select](https://ui.shadcn.com/docs/components/radix/select) 提供菜单和选择控件。[Embla Carousel](https://github.com/davidjerleke/embla-carousel) 支持滑动浏览，[Sonner](https://github.com/emilkowalski/sonner) 显示操作反馈。
- 本机阅读器基于 [Mozilla PDF.js](https://github.com/mozilla/pdf.js)。第三方软件、字体、图标和解码组件的许可信息见[第三方声明](./THIRD_PARTY_NOTICES.txt)。

项目作者 [George · @zfw3842415](https://github.com/zfw3842415)　·　[项目源码](https://github.com/zfw3842415/kernel-lab)
