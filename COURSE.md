# 深入 Linux 内核架构 · 课程导航

[课程首页](https://zfw3842415.github.io/kernel-lab/) · [版本对照](https://zfw3842415.github.io/kernel-lab/#/versions) · [源码索引](https://zfw3842415.github.io/kernel-lab/#/source) · [练习](https://zfw3842415.github.io/kernel-lab/#/practice)

19 章和 6 个附录共有 147 节课、373 项细分主题和 294 道练习。页码按 1,700 页 PDF 的文件顺序标注。原书不随仓库发布。

## 综合实验

- [CPU 调度](https://zfw3842415.github.io/kernel-lab/#/lab/scheduler)　[缩短响应时间](https://zfw3842415.github.io/kernel-lab/#/lab/scheduler/priority) · [按权重分时](https://zfw3842415.github.io/kernel-lab/#/lab/scheduler/weight) · [验证调度资格](https://zfw3842415.github.io/kernel-lab/#/lab/scheduler/eligible)
- [伙伴分配器](https://zfw3842415.github.io/kernel-lab/#/lab/buddy)　[拆出两页](https://zfw3842415.github.io/kernel-lab/#/lab/buddy/split) · [制造外部碎片](https://zfw3842415.github.io/kernel-lab/#/lab/buddy/fragment) · [还原一整块](https://zfw3842415.github.io/kernel-lab/#/lab/buddy/merge)
- [虚拟地址翻译](https://zfw3842415.github.io/kernel-lab/#/lab/vm)　[首次访问](https://zfw3842415.github.io/kernel-lab/#/lab/vm/miss) · [命中 TLB](https://zfw3842415.github.io/kernel-lab/#/lab/vm/tlb) · [触发写时复制](https://zfw3842415.github.io/kernel-lab/#/lab/vm/cow)
- [文件写回](https://zfw3842415.github.io/kernel-lab/#/lab/vfs)　[看见脏页](https://zfw3842415.github.io/kernel-lab/#/lab/vfs/volatile) · [检查目录项](https://zfw3842415.github.io/kernel-lab/#/lab/vfs/rename) · [保留新版本](https://zfw3842415.github.io/kernel-lab/#/lab/vfs/durable)
- [TCP 可靠传输](https://zfw3842415.github.io/kernel-lab/#/lab/tcp)　[建立连接](https://zfw3842415.github.io/kernel-lab/#/lab/tcp/open) · [观察累计确认](https://zfw3842415.github.io/kernel-lab/#/lab/tcp/gap) · [填补空洞](https://zfw3842415.github.io/kernel-lab/#/lab/tcp/recover)
- [网卡收包](https://zfw3842415.github.io/kernel-lab/#/lab/napi)　[触发中断](https://zfw3842415.github.io/kernel-lab/#/lab/napi/interrupt) · [用尽预算](https://zfw3842415.github.io/kernel-lab/#/lab/napi/budget) · [重新开启中断](https://zfw3842415.github.io/kernel-lab/#/lab/napi/finish)
- [追踪一次 read()](https://zfw3842415.github.io/kernel-lab/#/lab/trace)　[缓存命中](https://zfw3842415.github.io/kernel-lab/#/lab/trace/hit) · [定位等待](https://zfw3842415.github.io/kernel-lab/#/lab/trace/disk) · [排队到运行](https://zfw3842415.github.io/kernel-lab/#/lab/trace/ready)
- [异步读写](https://zfw3842415.github.io/kernel-lab/#/lab/uring)　[批量提交](https://zfw3842415.github.io/kernel-lab/#/lab/uring/batch) · [乱序完成](https://zfw3842415.github.io/kernel-lab/#/lab/uring/order) · [复用槽位](https://zfw3842415.github.io/kernel-lab/#/lab/uring/wrap)
- [资源压力](https://zfw3842415.github.io/kernel-lab/#/lab/pressure)　[交错等待](https://zfw3842415.github.io/kernel-lab/#/lab/pressure/separate) · [同时停顿](https://zfw3842415.github.io/kernel-lab/#/lab/pressure/together) · [排除休眠](https://zfw3842415.github.io/kernel-lab/#/lab/pressure/idle)
- [延迟分布](https://zfw3842415.github.io/kernel-lab/#/lab/observe)　[跨核配对](https://zfw3842415.github.io/kernel-lab/#/lab/observe/pair) · [合并计数](https://zfw3842415.github.io/kernel-lab/#/lab/observe/merge) · [定位长尾](https://zfw3842415.github.io/kernel-lab/#/lab/observe/tail)

共 30 项任务。以下源码链接对应 Linux v7.4，每节还带有独立的源码精读。

## [第 1 章　简介和概述](https://zfw3842415.github.io/kernel-lab/#/course/1)

第 17–59 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/1) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/1)

### [1.1　内核的任务](https://zfw3842415.github.io/kernel-lab/#/lesson/1.1)

一次 read 里，内核做了哪些决定　·　第 19 页

[`ksys_read`](https://github.com/torvalds/linux/blob/v7.4/fs/read_write.c#L685) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/1.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/19/1.1)

### [1.2　实现策略](https://zfw3842415.github.io/kernel-lab/#/lesson/1.2)

模块和用户态服务隔开了什么　·　第 20 页

[`fuse_dev_read`](https://github.com/torvalds/linux/blob/v7.4/fs/fuse/dev.c#L1589) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/1.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/20/1.2)

### [1.3　内核的组成部分](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3)

从文件到网络，追踪同一块数据　·　第 21–51 页

[`kref_put`](https://github.com/torvalds/linux/blob/v7.4/include/linux/kref.h#L62) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/21/1.3)

- [1.3.1　进程、进程切换、调度](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.1)　第 21 页
- [1.3.2　UNIX进程](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.2)　第 22 页
- [1.3.3　地址空间与特权级别](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.3)　第 25 页
- [1.3.4　页表](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.4)　第 30 页
- [1.3.5　物理内存的分配](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.5)　第 32 页
- [1.3.6　计时](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.6)　第 35 页
- [1.3.7　系统调用](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.7)　第 36 页
- [1.3.8　设备驱动程序、块设备和字符设备](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.8)　第 37 页
- [1.3.9　网络](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.9)　第 37 页
- [1.3.10　文件系统](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.10)　第 38 页
- [1.3.11　模块和热插拔](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.11)　第 39 页
- [1.3.12　缓存](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.12)　第 40 页
- [1.3.13　链表处理](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.13)　第 40 页
- [1.3.14　对象管理和引用计数](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.14)　第 43 页
- [1.3.15　数据类型](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.15)　第 47 页
- [1.3.16　本书的局限性](https://zfw3842415.github.io/kernel-lab/#/lesson/1.3/1.3.16)　第 50 页

### [1.4　为什么内核是特别的](https://zfw3842415.github.io/kernel-lab/#/lesson/1.4)

为什么一个整数也要小心读取　·　第 52–53 页

[`get_unaligned_le32`](https://github.com/torvalds/linux/blob/v7.4/include/linux/unaligned.h#L21) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/1.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/52/1.4)

### [1.5　行文注记](https://zfw3842415.github.io/kernel-lab/#/lesson/1.5)

从简图回到真正执行的内核代码　·　第 54–58 页

[`CONFIG_FUSE_FS`](https://github.com/torvalds/linux/blob/v7.4/fs/Makefile#L102) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/1.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/54/1.5)

## [第 2 章　进程管理和调度](https://zfw3842415.github.io/kernel-lab/#/course/2)

第 60–188 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/2) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/2)

### [2.1　进程优先级](https://zfw3842415.github.io/kernel-lab/#/lesson/2.1)

nice 值怎样换算成 CPU 份额　·　第 61–63 页

[`sched_prio_to_weight`](https://github.com/torvalds/linux/blob/v7.4/kernel/sched/core.c#L10666) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/2.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/61/2.1)

### [2.2　进程生命周期](https://zfw3842415.github.io/kernel-lab/#/lesson/2.2)

从等待、唤醒到退出，怎样读任务状态　·　第 64–67 页

[`TASK_INTERRUPTIBLE`](https://github.com/torvalds/linux/blob/v7.4/include/linux/sched.h#L108) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/2.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/64/2.2)

### [2.3　进程表示](https://zfw3842415.github.io/kernel-lab/#/lesson/2.3)

一个任务为何能有好几个编号　·　第 68–96 页

[`struct task_struct`](https://github.com/torvalds/linux/blob/v7.4/include/linux/sched.h#L836) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/2.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/68/2.3)

- [2.3.1　进程类型](https://zfw3842415.github.io/kernel-lab/#/lesson/2.3/2.3.1)　第 74 页
- [2.3.2　命名空间](https://zfw3842415.github.io/kernel-lab/#/lesson/2.3/2.3.2)　第 75 页
- [2.3.3　进程ID号](https://zfw3842415.github.io/kernel-lab/#/lesson/2.3/2.3.3)　第 84 页
- [2.3.4　进程关系](https://zfw3842415.github.io/kernel-lab/#/lesson/2.3/2.3.4)　第 95 页

### [2.4　进程管理相关的系统调用](https://zfw3842415.github.io/kernel-lab/#/lesson/2.4)

fork、exec 与 wait 的分工　·　第 97–123 页

[`copy_process`](https://github.com/torvalds/linux/blob/v7.4/kernel/fork.c#L2013) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/2.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/97/2.4)

- [2.4.1　进程复制](https://zfw3842415.github.io/kernel-lab/#/lesson/2.4/2.4.1)　第 97 页
- [2.4.2　内核线程](https://zfw3842415.github.io/kernel-lab/#/lesson/2.4/2.4.2)　第 115 页
- [2.4.3　启动新程序](https://zfw3842415.github.io/kernel-lab/#/lesson/2.4/2.4.3)　第 118 页
- [2.4.4　退出进程](https://zfw3842415.github.io/kernel-lab/#/lesson/2.4/2.4.4)　第 123 页

### [2.5　调度器的实现](https://zfw3842415.github.io/kernel-lab/#/lesson/2.5)

唤醒之后，谁决定下一次任务切换　·　第 124–152 页

[`__schedule`](https://github.com/torvalds/linux/blob/v7.4/kernel/sched/core.c#L7253) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/2.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/124/2.5)

- [2.5.1　概观](https://zfw3842415.github.io/kernel-lab/#/lesson/2.5/2.5.1)　第 124 页
- [2.5.2　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/2.5/2.5.2)　第 127 页
- [2.5.3　处理优先级](https://zfw3842415.github.io/kernel-lab/#/lesson/2.5/2.5.3)　第 136 页
- [2.5.4　核心调度器](https://zfw3842415.github.io/kernel-lab/#/lesson/2.5/2.5.4)　第 143 页

### [2.6　完全公平调度类](https://zfw3842415.github.io/kernel-lab/#/lesson/2.6)

EEVDF 怎样选出下一个任务　·　第 153–168 页

[`pick_eevdf`](https://github.com/torvalds/linux/blob/v7.4/kernel/sched/fair.c#L1132) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/2.6/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/153/2.6)

- [2.6.1　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/2.6/2.6.1)　第 153 页
- [2.6.2　CFS操作](https://zfw3842415.github.io/kernel-lab/#/lesson/2.6/2.6.2)　第 154 页
- [2.6.3　队列操作](https://zfw3842415.github.io/kernel-lab/#/lesson/2.6/2.6.3)　第 160 页
- [2.6.4　选择下一个进程](https://zfw3842415.github.io/kernel-lab/#/lesson/2.6/2.6.4)　第 162 页
- [2.6.5　处理周期性调度器](https://zfw3842415.github.io/kernel-lab/#/lesson/2.6/2.6.5)　第 164 页
- [2.6.6　唤醒抢占](https://zfw3842415.github.io/kernel-lab/#/lesson/2.6/2.6.6)　第 165 页
- [2.6.7　处理新进程](https://zfw3842415.github.io/kernel-lab/#/lesson/2.6/2.6.7)　第 167 页

### [2.7　实时调度类](https://zfw3842415.github.io/kernel-lab/#/lesson/2.7)

实时 FIFO 和 RR 何时换人　·　第 169–173 页

[`task_tick_rt`](https://github.com/torvalds/linux/blob/v7.4/kernel/sched/rt.c#L2544) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/2.7/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/169/2.7)

- [2.7.1　性质](https://zfw3842415.github.io/kernel-lab/#/lesson/2.7/2.7.1)　第 169 页
- [2.7.2　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/2.7/2.7.2)　第 169 页
- [2.7.3　调度器操作](https://zfw3842415.github.io/kernel-lab/#/lesson/2.7/2.7.3)　第 171 页

### [2.8　调度器增强](https://zfw3842415.github.io/kernel-lab/#/lesson/2.8)

多核、组配额和抢占怎样影响延迟　·　第 174–187 页

[`throttle_cfs_rq`](https://github.com/torvalds/linux/blob/v7.4/kernel/sched/fair.c#L7151) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/2.8/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/174/2.8)

- [2.8.1　SMP调度](https://zfw3842415.github.io/kernel-lab/#/lesson/2.8/2.8.1)　第 174 页
- [2.8.2　调度域和控制组](https://zfw3842415.github.io/kernel-lab/#/lesson/2.8/2.8.2)　第 179 页
- [2.8.3　内核抢占和低延迟相关工作](https://zfw3842415.github.io/kernel-lab/#/lesson/2.8/2.8.3)　第 181 页

## [第 3 章　内存管理](https://zfw3842415.github.io/kernel-lab/#/course/3)

第 189–385 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/3) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/3)

### [3.1　概述](https://zfw3842415.github.io/kernel-lab/#/lesson/3.1)

内存够多，为什么仍可能分配失败　·　第 190–193 页

[`get_page_from_freelist`](https://github.com/torvalds/linux/blob/v7.4/mm/page_alloc.c#L3811) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/3.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/190/3.1)

### [3.2　(N)UMA模型中的内存组织](https://zfw3842415.github.io/kernel-lab/#/lesson/3.2)

节点、内存域与 NUMA 本地性　·　第 194–216 页

[`managed_pages`](https://github.com/torvalds/linux/blob/v7.4/include/linux/mmzone.h#L1079) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/3.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/194/3.2)

- [3.2.1　概述](https://zfw3842415.github.io/kernel-lab/#/lesson/3.2/3.2.1)　第 194 页
- [3.2.2　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/3.2/3.2.2)　第 196 页

### [3.3　页表](https://zfw3842415.github.io/kernel-lab/#/lesson/3.3)

怎样把一个虚拟地址拆成页表索引　·　第 217–225 页

[`pte_index`](https://github.com/torvalds/linux/blob/v7.4/include/linux/pgtable.h#L49) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/3.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/217/3.3)

- [3.3.1　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/3.3/3.3.1)　第 217 页
- [3.3.2　页表项的创建和操作](https://zfw3842415.github.io/kernel-lab/#/lesson/3.3/3.3.2)　第 225 页

### [3.4　初始化内存管理](https://zfw3842415.github.io/kernel-lab/#/lesson/3.4)

启动早期，谁为分配器分配内存　·　第 226–272 页

[`memblock_free_all`](https://github.com/torvalds/linux/blob/v7.4/mm/memblock.c#L2461) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/3.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/226/3.4)

- [3.4.1　建立数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/3.4/3.4.1)　第 226 页
- [3.4.2　特定于体系结构的设置](https://zfw3842415.github.io/kernel-lab/#/lesson/3.4/3.4.2)　第 235 页
- [3.4.3　启动过程期间的内存管理](https://zfw3842415.github.io/kernel-lab/#/lesson/3.4/3.4.3)　第 262 页

### [3.5　物理内存的管理](https://zfw3842415.github.io/kernel-lab/#/lesson/3.5)

伙伴系统怎样拆出一块连续内存　·　第 273–345 页

[`__free_one_page`](https://github.com/torvalds/linux/blob/v7.4/mm/page_alloc.c#L935) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/3.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/273/3.5)

- [3.5.1　伙伴系统的结构](https://zfw3842415.github.io/kernel-lab/#/lesson/3.5/3.5.1)　第 273 页
- [3.5.2　避免碎片](https://zfw3842415.github.io/kernel-lab/#/lesson/3.5/3.5.2)　第 276 页
- [3.5.3　初始化内存域和结点数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/3.5/3.5.3)　第 286 页
- [3.5.4　分配器API](https://zfw3842415.github.io/kernel-lab/#/lesson/3.5/3.5.4)　第 293 页
- [3.5.5　分配页](https://zfw3842415.github.io/kernel-lab/#/lesson/3.5/3.5.5)　第 302 页
- [3.5.6　释放页](https://zfw3842415.github.io/kernel-lab/#/lesson/3.5/3.5.6)　第 324 页
- [3.5.7　内核中不连续页的分配](https://zfw3842415.github.io/kernel-lab/#/lesson/3.5/3.5.7)　第 329 页
- [3.5.8　内核映射](https://zfw3842415.github.io/kernel-lab/#/lesson/3.5/3.5.8)　第 338 页

### [3.6　slab分配器](https://zfw3842415.github.io/kernel-lab/#/lesson/3.6)

小对象怎样复用同一组页　·　第 346–381 页

[`refill_sheaf`](https://github.com/torvalds/linux/blob/v7.4/mm/slub.c#L2908) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/3.6/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/346/3.6)

- [3.6.1　备选分配器](https://zfw3842415.github.io/kernel-lab/#/lesson/3.6/3.6.1)　第 347 页
- [3.6.2　内核中的内存管理](https://zfw3842415.github.io/kernel-lab/#/lesson/3.6/3.6.2)　第 349 页
- [3.6.3　slab分配的原理](https://zfw3842415.github.io/kernel-lab/#/lesson/3.6/3.6.3)　第 351 页
- [3.6.4　实现](https://zfw3842415.github.io/kernel-lab/#/lesson/3.6/3.6.4)　第 356 页
- [3.6.5　通用缓存](https://zfw3842415.github.io/kernel-lab/#/lesson/3.6/3.6.5)　第 378 页

### [3.7　处理器高速缓存和TLB控制](https://zfw3842415.github.io/kernel-lab/#/lesson/3.7)

改过页表后，为何还要同步 TLB　·　第 382–384 页

[`flush_tlb_mm_range`](https://github.com/torvalds/linux/blob/v7.4/arch/x86/mm/tlb.c#L1407) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/3.7/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/382/3.7)

## [第 4 章　进程虚拟内存](https://zfw3842415.github.io/kernel-lab/#/course/4)

第 386–462 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/4) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/4)

### [4.1　简介](https://zfw3842415.github.io/kernel-lab/#/lesson/4.1)

预留了 64 MiB，内存用量为何没涨这么多　·　第 387 页

[`struct vm_area_struct`](https://github.com/torvalds/linux/blob/v7.4/include/linux/mm_types.h#L961) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/387/4.1)

### [4.2　进程虚拟地址空间](https://zfw3842415.github.io/kernel-lab/#/lesson/4.2)

读懂 maps 里的布局和空隙　·　第 388–395 页

[`generic_get_unmapped_area`](https://github.com/torvalds/linux/blob/v7.4/mm/mmap.c#L703) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/388/4.2)

- [4.2.1　进程地址空间的布局](https://zfw3842415.github.io/kernel-lab/#/lesson/4.2/4.2.1)　第 388 页
- [4.2.2　建立布局](https://zfw3842415.github.io/kernel-lab/#/lesson/4.2/4.2.2)　第 392 页

### [4.3　内存映射的原理](https://zfw3842415.github.io/kernel-lab/#/lesson/4.3)

共享映射和私有映射会写到哪里　·　第 396–397 页

[`filemap_fault`](https://github.com/torvalds/linux/blob/v7.4/mm/filemap.c#L3578) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/396/4.3)

### [4.4　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/4.4)

从 VMA 索引找到对应的文件范围　·　第 398–407 页

[`mm_mt`](https://github.com/torvalds/linux/blob/v7.4/include/linux/mm_types.h#L1231) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/398/4.4)

- [4.4.1　树和链表](https://zfw3842415.github.io/kernel-lab/#/lesson/4.4/4.4.1)　第 398 页
- [4.4.2　虚拟内存区域的表示](https://zfw3842415.github.io/kernel-lab/#/lesson/4.4/4.4.2)　第 399 页
- [4.4.3　优先查找树](https://zfw3842415.github.io/kernel-lab/#/lesson/4.4/4.4.3)　第 403 页

### [4.5　对区域的操作](https://zfw3842415.github.io/kernel-lab/#/lesson/4.5)

一次权限修改为何能把 VMA 一分为三　·　第 408–416 页

[`can_vma_merge_after`](https://github.com/torvalds/linux/blob/v7.4/mm/vma.c#L270) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/408/4.5)

- [4.5.1　将虚拟地址关联到区域](https://zfw3842415.github.io/kernel-lab/#/lesson/4.5/4.5.1)　第 408 页
- [4.5.2　区域合并](https://zfw3842415.github.io/kernel-lab/#/lesson/4.5/4.5.2)　第 410 页
- [4.5.3　插入区域](https://zfw3842415.github.io/kernel-lab/#/lesson/4.5/4.5.3)　第 412 页
- [4.5.4　创建区域](https://zfw3842415.github.io/kernel-lab/#/lesson/4.5/4.5.4)　第 414 页

### [4.6　地址空间](https://zfw3842415.github.io/kernel-lab/#/lesson/4.6)

文件页怎样连接两个地址空间　·　第 417–418 页

[`struct address_space`](https://github.com/torvalds/linux/blob/v7.4/include/linux/fs.h#L472) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.6/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/417/4.6)

### [4.7　内存映射](https://zfw3842415.github.io/kernel-lab/#/lesson/4.7)

mmap 和 munmap 怎样改写区域　·　第 419–429 页

[`do_mmap`](https://github.com/torvalds/linux/blob/v7.4/mm/mmap.c#L338) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.7/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/419/4.7)

- [4.7.1　创建映射](https://zfw3842415.github.io/kernel-lab/#/lesson/4.7/4.7.1)　第 419 页
- [4.7.2　删除映射](https://zfw3842415.github.io/kernel-lab/#/lesson/4.7/4.7.2)　第 423 页
- [4.7.3　非线性映射](https://zfw3842415.github.io/kernel-lab/#/lesson/4.7/4.7.3)　第 425 页

### [4.8　反向映射](https://zfw3842415.github.io/kernel-lab/#/lesson/4.8)

准备回收一页，怎样找到它的使用者　·　第 430–436 页

[`rmap_walk`](https://github.com/torvalds/linux/blob/v7.4/mm/rmap.c#L3150) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.8/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/430/4.8)

- [4.8.1　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/4.8/4.8.1)　第 430 页
- [4.8.2　建立逆向映射](https://zfw3842415.github.io/kernel-lab/#/lesson/4.8/4.8.2)　第 432 页
- [4.8.3　使用逆向映射](https://zfw3842415.github.io/kernel-lab/#/lesson/4.8/4.8.3)　第 433 页

### [4.9　堆的管理](https://zfw3842415.github.io/kernel-lab/#/lesson/4.9)

free 之后，堆为什么没有缩小　·　第 437–440 页

[`start_brk`](https://github.com/torvalds/linux/blob/v7.4/include/linux/mm_types.h#L1343) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.9/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/437/4.9)

### [4.10　缺页异常的处理](https://zfw3842415.github.io/kernel-lab/#/lesson/4.10)

缺页异常怎样分流到修复或信号　·　第 441–448 页

[`handle_mm_fault`](https://github.com/torvalds/linux/blob/v7.4/mm/memory.c#L6976) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.10/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/441/4.10)

### [4.11　用户空间缺页异常的校正](https://zfw3842415.github.io/kernel-lab/#/lesson/4.11)

匿名页和文件页怎样完成第一次访问　·　第 449–455 页

[`do_wp_page`](https://github.com/torvalds/linux/blob/v7.4/mm/memory.c#L4480) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.11/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/449/4.11)

- [4.11.1　按需分配/调页](https://zfw3842415.github.io/kernel-lab/#/lesson/4.11/4.11.1)　第 450 页
- [4.11.2　匿名页](https://zfw3842415.github.io/kernel-lab/#/lesson/4.11/4.11.2)　第 453 页
- [4.11.3　写时复制](https://zfw3842415.github.io/kernel-lab/#/lesson/4.11/4.11.3)　第 453 页
- [4.11.4　获取非线性映射](https://zfw3842415.github.io/kernel-lab/#/lesson/4.11/4.11.4)　第 455 页

### [4.12　内核缺页异常](https://zfw3842415.github.io/kernel-lab/#/lesson/4.12)

内核中的缺页何时可以恢复　·　第 456–459 页

[`fixup_exception`](https://github.com/torvalds/linux/blob/v7.4/arch/x86/mm/extable.c#L299) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.12/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/456/4.12)

### [4.13　在内核和用户空间之间复制数据](https://zfw3842415.github.io/kernel-lab/#/lesson/4.13)

用户复制函数返回 3，究竟拷了多少　·　第 460–461 页

[`copy_from_user`](https://github.com/torvalds/linux/blob/v7.4/include/linux/uaccess.h#L218) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/4.13/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/460/4.13)

## [第 5 章　锁与进程间通信](https://zfw3842415.github.io/kernel-lab/#/course/5)

第 463–518 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/5) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/5)

### [5.1　控制机制](https://zfw3842415.github.io/kernel-lab/#/lesson/5.1)

最后一张票为何会卖出两次　·　第 464–467 页

[`lock_acquire`](https://github.com/torvalds/linux/blob/v7.4/kernel/locking/lockdep.c#L5899) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/5.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/464/5.1)

- [5.1.1　竞态条件](https://zfw3842415.github.io/kernel-lab/#/lesson/5.1/5.1.1)　第 464 页
- [5.1.2　临界区](https://zfw3842415.github.io/kernel-lab/#/lesson/5.1/5.1.2)　第 465 页

### [5.2　内核锁机制](https://zfw3842415.github.io/kernel-lab/#/lesson/5.2)

选锁前，先问谁能睡眠、谁能回收　·　第 468–487 页

[`synchronize_rcu`](https://github.com/torvalds/linux/blob/v7.4/kernel/rcu/tree.c#L3494) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/5.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/468/5.2)

- [5.2.1　对整数的原子操作](https://zfw3842415.github.io/kernel-lab/#/lesson/5.2/5.2.1)　第 469 页
- [5.2.2　自旋锁](https://zfw3842415.github.io/kernel-lab/#/lesson/5.2/5.2.2)　第 471 页
- [5.2.3　信号量](https://zfw3842415.github.io/kernel-lab/#/lesson/5.2/5.2.3)　第 473 页
- [5.2.4　RCU机制](https://zfw3842415.github.io/kernel-lab/#/lesson/5.2/5.2.4)　第 475 页
- [5.2.5　内存和优化屏障](https://zfw3842415.github.io/kernel-lab/#/lesson/5.2/5.2.5)　第 478 页
- [5.2.6　读者/写者锁](https://zfw3842415.github.io/kernel-lab/#/lesson/5.2/5.2.6)　第 480 页
- [5.2.7　大内核锁](https://zfw3842415.github.io/kernel-lab/#/lesson/5.2/5.2.7)　第 481 页
- [5.2.8　互斥量](https://zfw3842415.github.io/kernel-lab/#/lesson/5.2/5.2.8)　第 482 页
- [5.2.9　近似的per-CPU计数器](https://zfw3842415.github.io/kernel-lab/#/lesson/5.2/5.2.9)　第 484 页
- [5.2.10　锁竞争与细粒度锁](https://zfw3842415.github.io/kernel-lab/#/lesson/5.2/5.2.10)　第 486 页

### [5.3　System V进程间通信](https://zfw3842415.github.io/kernel-lab/#/lesson/5.3)

用 System V IPC 交接缓冲区　·　第 488–505 页

[`do_semtimedop`](https://github.com/torvalds/linux/blob/v7.4/ipc/sem.c#L2220) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/5.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/488/5.3)

- [5.3.1　System V机制](https://zfw3842415.github.io/kernel-lab/#/lesson/5.3/5.3.1)　第 488 页
- [5.3.2　信号量](https://zfw3842415.github.io/kernel-lab/#/lesson/5.3/5.3.2)　第 488 页
- [5.3.3　消息队列](https://zfw3842415.github.io/kernel-lab/#/lesson/5.3/5.3.3)　第 500 页
- [5.3.4　共享内存](https://zfw3842415.github.io/kernel-lab/#/lesson/5.3/5.3.4)　第 505 页

### [5.4　其他IPC机制](https://zfw3842415.github.io/kernel-lab/#/lesson/5.4)

信号、管道和套接字传递什么　·　第 506–517 页

[`anon_pipe_read`](https://github.com/torvalds/linux/blob/v7.4/fs/pipe.c#L301) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/5.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/506/5.4)

- [5.4.1　信号](https://zfw3842415.github.io/kernel-lab/#/lesson/5.4/5.4.1)　第 506 页
- [5.4.2　管道和套接字](https://zfw3842415.github.io/kernel-lab/#/lesson/5.4/5.4.2)　第 516 页

## [第 6 章　设备驱动程序](https://zfw3842415.github.io/kernel-lab/#/course/6)

第 519–623 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/6) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/6)

### [6.1　I/O体系结构](https://zfw3842415.github.io/kernel-lab/#/lesson/6.1)

谁搬数据，谁通知完成　·　第 520–525 页

[`dma_map_single_attrs`](https://github.com/torvalds/linux/blob/v7.4/include/linux/dma-mapping.h#L527) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/6.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/520/6.1)

### [6.2　访问设备](https://zfw3842415.github.io/kernel-lab/#/lesson/6.2)

设备号怎样把路径连到驱动　·　第 526–538 页

[`MINORBITS`](https://github.com/torvalds/linux/blob/v7.4/include/linux/kdev_t.h#L7) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/6.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/526/6.2)

- [6.2.1　设备文件](https://zfw3842415.github.io/kernel-lab/#/lesson/6.2/6.2.1)　第 526 页
- [6.2.2　字符设备、块设备和其他设备](https://zfw3842415.github.io/kernel-lab/#/lesson/6.2/6.2.2)　第 526 页
- [6.2.3　使用ioctl进行设备寻址](https://zfw3842415.github.io/kernel-lab/#/lesson/6.2/6.2.3)　第 529 页
- [6.2.4　主从设备号的表示](https://zfw3842415.github.io/kernel-lab/#/lesson/6.2/6.2.4)　第 531 页
- [6.2.5　注册](https://zfw3842415.github.io/kernel-lab/#/lesson/6.2/6.2.5)　第 533 页

### [6.3　与文件系统关联](https://zfw3842415.github.io/kernel-lab/#/lesson/6.3)

特殊 inode 怎样接入文件操作　·　第 539–542 页

[`init_special_inode`](https://github.com/torvalds/linux/blob/v7.4/fs/inode.c#L2700) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/6.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/539/6.3)

- [6.3.1　inode中的设备文件成员](https://zfw3842415.github.io/kernel-lab/#/lesson/6.3/6.3.1)　第 539 页
- [6.3.2　标准文件操作](https://zfw3842415.github.io/kernel-lab/#/lesson/6.3/6.3.2)　第 540 页
- [6.3.3　用于字符设备的标准操作](https://zfw3842415.github.io/kernel-lab/#/lesson/6.3/6.3.3)　第 540 页
- [6.3.4　用于块设备的标准操作](https://zfw3842415.github.io/kernel-lab/#/lesson/6.3/6.3.4)　第 541 页

### [6.4　字符设备操作](https://zfw3842415.github.io/kernel-lab/#/lesson/6.4)

短读、暂时无数据与文件尾　·　第 543–547 页

[`chrdev_open`](https://github.com/torvalds/linux/blob/v7.4/fs/char_dev.c#L372) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/6.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/543/6.4)

- [6.4.1　表示字符设备](https://zfw3842415.github.io/kernel-lab/#/lesson/6.4/6.4.1)　第 543 页
- [6.4.2　打开设备文件](https://zfw3842415.github.io/kernel-lab/#/lesson/6.4/6.4.2)　第 543 页
- [6.4.3　读写操作](https://zfw3842415.github.io/kernel-lab/#/lesson/6.4/6.4.3)　第 546 页

### [6.5　块设备操作](https://zfw3842415.github.io/kernel-lab/#/lesson/6.5)

从 BIO 到多队列块请求　·　第 548–585 页

[`blk_mq_submit_bio`](https://github.com/torvalds/linux/blob/v7.4/block/blk-mq.c#L3115) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/6.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/548/6.5)

- [6.5.1　块设备的表示](https://zfw3842415.github.io/kernel-lab/#/lesson/6.5/6.5.1)　第 549 页
- [6.5.2　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/6.5/6.5.2)　第 551 页
- [6.5.3　向系统添加磁盘和分区](https://zfw3842415.github.io/kernel-lab/#/lesson/6.5/6.5.3)　第 562 页
- [6.5.4　打开块设备文件](https://zfw3842415.github.io/kernel-lab/#/lesson/6.5/6.5.4)　第 564 页
- [6.5.5　请求结构](https://zfw3842415.github.io/kernel-lab/#/lesson/6.5/6.5.5)　第 567 页
- [6.5.6　BIO](https://zfw3842415.github.io/kernel-lab/#/lesson/6.5/6.5.6)　第 570 页
- [6.5.7　提交请求](https://zfw3842415.github.io/kernel-lab/#/lesson/6.5/6.5.7)　第 572 页
- [6.5.8　I/O调度](https://zfw3842415.github.io/kernel-lab/#/lesson/6.5/6.5.8)　第 581 页
- [6.5.9　ioctl的实现](https://zfw3842415.github.io/kernel-lab/#/lesson/6.5/6.5.9)　第 584 页

### [6.6　资源分配](https://zfw3842415.github.io/kernel-lab/#/lesson/6.6)

地址区间的占用与映射　·　第 586–592 页

[`request_resource`](https://github.com/torvalds/linux/blob/v7.4/kernel/resource.c#L300) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/6.6/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/586/6.6)

- [6.6.1　资源管理](https://zfw3842415.github.io/kernel-lab/#/lesson/6.6/6.6.1)　第 586 页
- [6.6.2　I/O内存](https://zfw3842415.github.io/kernel-lab/#/lesson/6.6/6.6.2)　第 589 页
- [6.6.3　I/O端口](https://zfw3842415.github.io/kernel-lab/#/lesson/6.6/6.6.3)　第 591 页

### [6.7　总线系统](https://zfw3842415.github.io/kernel-lab/#/lesson/6.7)

设备出现后，哪个驱动接手　·　第 593–622 页

[`really_probe`](https://github.com/torvalds/linux/blob/v7.4/drivers/base/dd.c#L653) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/6.7/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/593/6.7)

- [6.7.1　通用驱动程序模型](https://zfw3842415.github.io/kernel-lab/#/lesson/6.7/6.7.1)　第 593 页
- [6.7.2　PCI总线](https://zfw3842415.github.io/kernel-lab/#/lesson/6.7/6.7.2)　第 601 页
- [6.7.3　USB](https://zfw3842415.github.io/kernel-lab/#/lesson/6.7/6.7.3)　第 612 页

## [第 7 章　模块](https://zfw3842415.github.io/kernel-lab/#/course/7)

第 624–685 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/7) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/7)

### [7.1　概述](https://zfw3842415.github.io/kernel-lab/#/lesson/7.1)

驱动何时成为内核的一部分　·　第 625–626 页

[`module_init`](https://github.com/torvalds/linux/blob/v7.4/include/linux/module.h#L89) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/7.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/625/7.1)

### [7.2　使用模块](https://zfw3842415.github.io/kernel-lab/#/lesson/7.2)

读懂模块依赖与运行状态　·　第 627–637 页

[`m_show`](https://github.com/torvalds/linux/blob/v7.4/kernel/module/procfs.c#L74) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/7.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/627/7.2)

- [7.2.1　添加和移除](https://zfw3842415.github.io/kernel-lab/#/lesson/7.2/7.2.1)　第 627 页
- [7.2.2　依赖关系](https://zfw3842415.github.io/kernel-lab/#/lesson/7.2/7.2.2)　第 630 页
- [7.2.3　查询模块信息](https://zfw3842415.github.io/kernel-lab/#/lesson/7.2/7.2.3)　第 632 页
- [7.2.4　自动加载](https://zfw3842415.github.io/kernel-lab/#/lesson/7.2/7.2.4)　第 633 页

### [7.3　插入和删除模块](https://zfw3842415.github.io/kernel-lab/#/lesson/7.3)

从 ELF 文件到可调用的模块　·　第 638–670 页

[`load_module`](https://github.com/torvalds/linux/blob/v7.4/kernel/module/main.c#L3452) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/7.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/638/7.3)

- [7.3.1　模块的表示](https://zfw3842415.github.io/kernel-lab/#/lesson/7.3/7.3.1)　第 638 页
- [7.3.2　依赖关系和引用](https://zfw3842415.github.io/kernel-lab/#/lesson/7.3/7.3.2)　第 644 页
- [7.3.3　模块的二进制结构](https://zfw3842415.github.io/kernel-lab/#/lesson/7.3/7.3.3)　第 648 页
- [7.3.4　插入模块](https://zfw3842415.github.io/kernel-lab/#/lesson/7.3/7.3.4)　第 656 页
- [7.3.5　移除模块](https://zfw3842415.github.io/kernel-lab/#/lesson/7.3/7.3.5)　第 668 页

### [7.4　自动化与热插拔](https://zfw3842415.github.io/kernel-lab/#/lesson/7.4)

热插拔事件和按需加载　·　第 671–676 页

[`__request_module`](https://github.com/torvalds/linux/blob/v7.4/kernel/module/kmod.c#L133) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/7.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/671/7.4)

- [7.4.1　kmod 实现的自动加载](https://zfw3842415.github.io/kernel-lab/#/lesson/7.4/7.4.1)　第 671 页
- [7.4.2　热插拔](https://zfw3842415.github.io/kernel-lab/#/lesson/7.4/7.4.2)　第 673 页

### [7.5　版本控制](https://zfw3842415.github.io/kernel-lab/#/lesson/7.5)

版本号相同，为何模块仍不兼容　·　第 677–684 页

[`check_version`](https://github.com/torvalds/linux/blob/v7.4/kernel/module/version.c#L13) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/7.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/677/7.5)

- [7.5.1　校验和方法](https://zfw3842415.github.io/kernel-lab/#/lesson/7.5/7.5.1)　第 678 页
- [7.5.2　版本控制函数](https://zfw3842415.github.io/kernel-lab/#/lesson/7.5/7.5.2)　第 682 页

## [第 8 章　虚拟文件系统](https://zfw3842415.github.io/kernel-lab/#/course/8)

第 686–766 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/8) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/8)

### [8.1　文件系统类型](https://zfw3842415.github.io/kernel-lab/#/lesson/8.1)

挂载表和文件系统类型表有何不同　·　第 687–688 页

[`register_filesystem`](https://github.com/torvalds/linux/blob/v7.4/fs/filesystems.c#L99) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/8.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/687/8.1)

### [8.2　通用文件模型](https://zfw3842415.github.io/kernel-lab/#/lesson/8.2)

名字消失后，打开的文件还在吗　·　第 689–693 页

[`vfs_link`](https://github.com/torvalds/linux/blob/v7.4/fs/namei.c#L5904) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/8.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/689/8.2)

- [8.2.1　inode](https://zfw3842415.github.io/kernel-lab/#/lesson/8.2/8.2.1)　第 689 页
- [8.2.2　链接](https://zfw3842415.github.io/kernel-lab/#/lesson/8.2/8.2.2)　第 691 页
- [8.2.3　编程接口](https://zfw3842415.github.io/kernel-lab/#/lesson/8.2/8.2.3)　第 692 页
- [8.2.4　将文件作为通用接口](https://zfw3842415.github.io/kernel-lab/#/lesson/8.2/8.2.4)　第 693 页

### [8.3　VFS的结构](https://zfw3842415.github.io/kernel-lab/#/lesson/8.3)

三个描述符究竟共享几个偏移　·　第 694–722 页

[`f_pos`](https://github.com/torvalds/linux/blob/v7.4/include/linux/fs.h#L1282) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/8.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/694/8.3)

- [8.3.1　结构概观](https://zfw3842415.github.io/kernel-lab/#/lesson/8.3/8.3.1)　第 694 页
- [8.3.2　inode](https://zfw3842415.github.io/kernel-lab/#/lesson/8.3/8.3.2)　第 696 页
- [8.3.3　特定于进程的信息](https://zfw3842415.github.io/kernel-lab/#/lesson/8.3/8.3.3)　第 702 页
- [8.3.4　文件操作](https://zfw3842415.github.io/kernel-lab/#/lesson/8.3/8.3.4)　第 708 页
- [8.3.5　目录项缓存](https://zfw3842415.github.io/kernel-lab/#/lesson/8.3/8.3.5)　第 715 页

### [8.4　处理VFS对象](https://zfw3842415.github.io/kernel-lab/#/lesson/8.4)

从路径分量走到打开文件　·　第 723–754 页

[`path_openat`](https://github.com/torvalds/linux/blob/v7.4/fs/namei.c#L5007) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/8.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/723/8.4)

- [8.4.1　文件系统操作](https://zfw3842415.github.io/kernel-lab/#/lesson/8.4/8.4.1)　第 723 页
- [8.4.2　文件操作](https://zfw3842415.github.io/kernel-lab/#/lesson/8.4/8.4.2)　第 744 页

### [8.5　标准函数](https://zfw3842415.github.io/kernel-lab/#/lesson/8.5)

读取和缺页怎样共享缓存　·　第 755–765 页

[`filemap_fault`](https://github.com/torvalds/linux/blob/v7.4/mm/filemap.c#L3578) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/8.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/755/8.5)

- [8.5.1　通用读取例程](https://zfw3842415.github.io/kernel-lab/#/lesson/8.5/8.5.1)　第 755 页
- [8.5.2　失效机制](https://zfw3842415.github.io/kernel-lab/#/lesson/8.5/8.5.2)　第 758 页
- [8.5.3　权限检查](https://zfw3842415.github.io/kernel-lab/#/lesson/8.5/8.5.3)　第 761 页

## [第 9 章　Ext文件系统族](https://zfw3842415.github.io/kernel-lab/#/course/9)

第 767–844 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/9) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/9)

### [9.1　简介](https://zfw3842415.github.io/kernel-lab/#/lesson/9.1)

文件字节怎样变成磁盘布局　·　第 768–769 页

[`ext4_map_blocks`](https://github.com/torvalds/linux/blob/v7.4/fs/ext4/inode.c#L783) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/9.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/768/9.1)

### [9.2　Ext2文件系统](https://zfw3842415.github.io/kernel-lab/#/lesson/9.2)

在 Ext2 中定位 inode 和数据块　·　第 770–836 页

[`ext2_get_block`](https://github.com/torvalds/linux/blob/v7.4/fs/ext2/inode.c#L765) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/9.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/770/9.2)

- [9.2.1　物理结构](https://zfw3842415.github.io/kernel-lab/#/lesson/9.2/9.2.1)　第 771 页
- [9.2.2　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/9.2/9.2.2)　第 778 页
- [9.2.3　创建文件系统](https://zfw3842415.github.io/kernel-lab/#/lesson/9.2/9.2.3)　第 799 页
- [9.2.4　文件系统操作](https://zfw3842415.github.io/kernel-lab/#/lesson/9.2/9.2.4)　第 801 页

### [9.3　Ext3文件系统](https://zfw3842415.github.io/kernel-lab/#/lesson/9.3)

日志提交和写回原位的时间差　·　第 837–843 页

[`jbd2_journal_recover`](https://github.com/torvalds/linux/blob/v7.4/fs/jbd2/recovery.c#L282) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/9.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/837/9.3)

- [9.3.1　概念](https://zfw3842415.github.io/kernel-lab/#/lesson/9.3/9.3.1)　第 837 页
- [9.3.2　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/9.3/9.3.2)　第 839 页

## [第 10 章　无持久存储的文件系统](https://zfw3842415.github.io/kernel-lab/#/course/10)

第 845–936 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/10) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/10)

### [10.1　proc文件系统](https://zfw3842415.github.io/kernel-lab/#/lesson/10.1)

读取 /proc 时观察的是谁　·　第 847–899 页

[`proc_pid_lookup`](https://github.com/torvalds/linux/blob/v7.4/fs/proc/base.c#L3480) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/10.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/847/10.1)

- [10.1.1　/proc的内容](https://zfw3842415.github.io/kernel-lab/#/lesson/10.1/10.1.1)　第 848 页
- [10.1.2　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/10.1/10.1.2)　第 858 页
- [10.1.3　初始化](https://zfw3842415.github.io/kernel-lab/#/lesson/10.1/10.1.3)　第 863 页
- [10.1.4　装载proc文件系统](https://zfw3842415.github.io/kernel-lab/#/lesson/10.1/10.1.4)　第 866 页
- [10.1.5　管理/proc数据项](https://zfw3842415.github.io/kernel-lab/#/lesson/10.1/10.1.5)　第 870 页
- [10.1.6　读取和写入信息](https://zfw3842415.github.io/kernel-lab/#/lesson/10.1/10.1.6)　第 876 页
- [10.1.7　进程相关的信息](https://zfw3842415.github.io/kernel-lab/#/lesson/10.1/10.1.7)　第 880 页
- [10.1.8　系统控制机制](https://zfw3842415.github.io/kernel-lab/#/lesson/10.1/10.1.8)　第 888 页

### [10.2　简单的文件系统](https://zfw3842415.github.io/kernel-lab/#/lesson/10.2)

把动态记录变成可分批读取的文件　·　第 900–912 页

[`seq_read_iter`](https://github.com/torvalds/linux/blob/v7.4/fs/seq_file.c#L172) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/10.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/900/10.2)

- [10.2.1　顺序文件](https://zfw3842415.github.io/kernel-lab/#/lesson/10.2/10.2.1)　第 900 页
- [10.2.2　用libfs编写文件系统](https://zfw3842415.github.io/kernel-lab/#/lesson/10.2/10.2.2)　第 905 页
- [10.2.3　调试文件系统](https://zfw3842415.github.io/kernel-lab/#/lesson/10.2/10.2.3)　第 908 页
- [10.2.4　伪文件系统](https://zfw3842415.github.io/kernel-lab/#/lesson/10.2/10.2.4)　第 911 页

### [10.3　sysfs](https://zfw3842415.github.io/kernel-lab/#/lesson/10.3)

顺着 sysfs 找到对象与属性　·　第 913–935 页

[`sysfs_create_file_ns`](https://github.com/torvalds/linux/blob/v7.4/fs/sysfs/file.c#L367) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/10.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/913/10.3)

- [10.3.1　概述](https://zfw3842415.github.io/kernel-lab/#/lesson/10.3/10.3.1)　第 913 页
- [10.3.2　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/10.3/10.3.2)　第 914 页
- [10.3.3　装载文件系统](https://zfw3842415.github.io/kernel-lab/#/lesson/10.3/10.3.3)　第 920 页
- [10.3.4　文件和目录操作](https://zfw3842415.github.io/kernel-lab/#/lesson/10.3/10.3.4)　第 923 页
- [10.3.5　向sysfs添加内容](https://zfw3842415.github.io/kernel-lab/#/lesson/10.3/10.3.5)　第 932 页

## [第 11 章　扩展属性和访问控制表](https://zfw3842415.github.io/kernel-lab/#/course/11)

第 937–970 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/11) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/11)

### [11.1　扩展属性](https://zfw3842415.github.io/kernel-lab/#/lesson/11.1)

扩展属性怎样跟着文件移动　·　第 938–955 页

[`vfs_getxattr`](https://github.com/torvalds/linux/blob/v7.4/fs/xattr.c#L451) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/11.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/938/11.1)

- [11.1.1　到虚拟文件系统的接口](https://zfw3842415.github.io/kernel-lab/#/lesson/11.1/11.1.1)　第 939 页
- [11.1.2　Ext3中的实现](https://zfw3842415.github.io/kernel-lab/#/lesson/11.1/11.1.2)　第 946 页
- [11.1.3　Ext2中的实现](https://zfw3842415.github.io/kernel-lab/#/lesson/11.1/11.1.3)　第 955 页

### [11.2　访问控制表](https://zfw3842415.github.io/kernel-lab/#/lesson/11.2)

ACL 里的写权限为什么没生效　·　第 956–969 页

[`posix_acl_permission`](https://github.com/torvalds/linux/blob/v7.4/fs/posix_acl.c#L381) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/11.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/956/11.2)

- [11.2.1　通用实现](https://zfw3842415.github.io/kernel-lab/#/lesson/11.2/11.2.1)　第 956 页
- [11.2.2　Ext3中的实现](https://zfw3842415.github.io/kernel-lab/#/lesson/11.2/11.2.2)　第 961 页
- [11.2.3　Ext2中的实现](https://zfw3842415.github.io/kernel-lab/#/lesson/11.2/11.2.3)　第 969 页

## [第 12 章　网络](https://zfw3842415.github.io/kernel-lab/#/course/12)

第 971–1076 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/12) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/12)

### [12.1　互联的计算机](https://zfw3842415.github.io/kernel-lab/#/lesson/12.1)

跨网段送达时，每一跳交给谁　·　第 972 页

[`ip_route_output_flow`](https://github.com/torvalds/linux/blob/v7.4/net/ipv4/route.c#L2977) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/12.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/972/12.1)

### [12.2　ISO/OSI和TCP/IP参考模型](https://zfw3842415.github.io/kernel-lab/#/lesson/12.2)

从应用字节算到链路帧　·　第 973–976 页

[`udp_hdr`](https://github.com/torvalds/linux/blob/v7.4/include/linux/udp.h#L21) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/12.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/973/12.2)

### [12.3　通过套接字通信](https://zfw3842415.github.io/kernel-lab/#/lesson/12.3)

监听描述符和连接描述符各做什么　·　第 977–985 页

[`do_accept`](https://github.com/torvalds/linux/blob/v7.4/net/socket.c#L2022) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/12.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/977/12.3)

- [12.3.1　创建套接字](https://zfw3842415.github.io/kernel-lab/#/lesson/12.3/12.3.1)　第 978 页
- [12.3.2　使用套接字](https://zfw3842415.github.io/kernel-lab/#/lesson/12.3/12.3.2)　第 979 页
- [12.3.3　数据报套接字](https://zfw3842415.github.io/kernel-lab/#/lesson/12.3/12.3.3)　第 985 页

### [12.4　网络实现的分层模型](https://zfw3842415.github.io/kernel-lab/#/lesson/12.4)

协议层之间靠什么交接　·　第 986–987 页

[`inet_create`](https://github.com/torvalds/linux/blob/v7.4/net/ipv4/af_inet.c#L260) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/12.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/986/12.4)

### [12.5　网络命名空间](https://zfw3842415.github.io/kernel-lab/#/lesson/12.5)

两个 localhost 能否同时用同一端口　·　第 988–990 页

[`copy_net_ns`](https://github.com/torvalds/linux/blob/v7.4/net/core/net_namespace.c#L557) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/12.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/988/12.5)

### [12.6　套接字缓冲区](https://zfw3842415.github.io/kernel-lab/#/lesson/12.6)

sk_buff 如何给协议头留空间　·　第 991–997 页

[`skb_push`](https://github.com/torvalds/linux/blob/v7.4/include/linux/skbuff.h#L2817) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/12.6/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/991/12.6)

- [12.6.1　使用套接字缓冲区管理数据](https://zfw3842415.github.io/kernel-lab/#/lesson/12.6/12.6.1)　第 992 页
- [12.6.2　管理套接字缓冲区数据](https://zfw3842415.github.io/kernel-lab/#/lesson/12.6/12.6.2)　第 996 页

### [12.7　网络访问层](https://zfw3842415.github.io/kernel-lab/#/lesson/12.7)

网卡突发流量怎样分批处理　·　第 998–1015 页

[`net_rx_action`](https://github.com/torvalds/linux/blob/v7.4/net/core/dev.c#L8203) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/12.7/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/998/12.7)

- [12.7.1　网络设备的表示](https://zfw3842415.github.io/kernel-lab/#/lesson/12.7/12.7.1)　第 998 页
- [12.7.2　接收分组](https://zfw3842415.github.io/kernel-lab/#/lesson/12.7/12.7.2)　第 1004 页
- [12.7.3　发送分组](https://zfw3842415.github.io/kernel-lab/#/lesson/12.7/12.7.3)　第 1014 页

### [12.8　网络层](https://zfw3842415.github.io/kernel-lab/#/lesson/12.8)

IP 包到站后是接收还是转发　·　第 1016–1036 页

[`ip_local_deliver`](https://github.com/torvalds/linux/blob/v7.4/net/ipv4/ip_input.c#L256) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/12.8/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1016/12.8)

- [12.8.1　IPv4](https://zfw3842415.github.io/kernel-lab/#/lesson/12.8/12.8.1)　第 1016 页
- [12.8.2　接收分组](https://zfw3842415.github.io/kernel-lab/#/lesson/12.8/12.8.2)　第 1019 页
- [12.8.3　交付到本地传输层](https://zfw3842415.github.io/kernel-lab/#/lesson/12.8/12.8.3)　第 1020 页
- [12.8.4　分组转发](https://zfw3842415.github.io/kernel-lab/#/lesson/12.8/12.8.4)　第 1022 页
- [12.8.5　发送分组](https://zfw3842415.github.io/kernel-lab/#/lesson/12.8/12.8.5)　第 1023 页
- [12.8.6　netfilter](https://zfw3842415.github.io/kernel-lab/#/lesson/12.8/12.8.6)　第 1027 页
- [12.8.7　IPv6](https://zfw3842415.github.io/kernel-lab/#/lesson/12.8/12.8.7)　第 1034 页

### [12.9　传输层](https://zfw3842415.github.io/kernel-lab/#/lesson/12.9)

TCP 怎样确认乱序到达的字节　·　第 1037–1053 页

[`tcp_data_queue`](https://github.com/torvalds/linux/blob/v7.4/net/ipv4/tcp_input.c#L5683) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/12.9/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1037/12.9)

- [12.9.1　UDP](https://zfw3842415.github.io/kernel-lab/#/lesson/12.9/12.9.1)　第 1037 页
- [12.9.2　TCP](https://zfw3842415.github.io/kernel-lab/#/lesson/12.9/12.9.2)　第 1039 页

### [12.10　应用层](https://zfw3842415.github.io/kernel-lab/#/lesson/12.10)

一条 recv 怎样找到接收队列　·　第 1054–1064 页

[`sock_alloc_file`](https://github.com/torvalds/linux/blob/v7.4/net/socket.c#L550) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/12.10/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1054/12.10)

- [12.10.1　socket 数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/12.10/12.10.1)　第 1054 页
- [12.10.2　套接字和文件](https://zfw3842415.github.io/kernel-lab/#/lesson/12.10/12.10.2)　第 1058 页
- [12.10.3　socketcall 系统调用](https://zfw3842415.github.io/kernel-lab/#/lesson/12.10/12.10.3)　第 1060 页
- [12.10.4　创建套接字](https://zfw3842415.github.io/kernel-lab/#/lesson/12.10/12.10.4)　第 1062 页
- [12.10.5　接收数据](https://zfw3842415.github.io/kernel-lab/#/lesson/12.10/12.10.5)　第 1063 页
- [12.10.6　发送数据](https://zfw3842415.github.io/kernel-lab/#/lesson/12.10/12.10.6)　第 1064 页

### [12.11　内核内部的网络通信](https://zfw3842415.github.io/kernel-lab/#/lesson/12.11)

Netlink 如何拼回一份完整列表　·　第 1065–1075 页

[`netlink_dump`](https://github.com/torvalds/linux/blob/v7.4/net/netlink/af_netlink.c#L2290) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/12.11/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1065/12.11)

- [12.11.1　通信函数](https://zfw3842415.github.io/kernel-lab/#/lesson/12.11/12.11.1)　第 1065 页
- [12.11.2　netlink机制](https://zfw3842415.github.io/kernel-lab/#/lesson/12.11/12.11.2)　第 1066 页

## [第 13 章　系统调用](https://zfw3842415.github.io/kernel-lab/#/course/13)

第 1077–1113 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/13) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/13)

### [13.1　系统程序设计基础](https://zfw3842415.github.io/kernel-lab/#/lesson/13.1)

一次库函数调用会进几次内核　·　第 1078–1085 页

[`ksys_read`](https://github.com/torvalds/linux/blob/v7.4/fs/read_write.c#L685) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/13.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1078/13.1)

- [13.1.1　追踪系统调用](https://zfw3842415.github.io/kernel-lab/#/lesson/13.1/13.1.1)　第 1078 页
- [13.1.2　支持的标准](https://zfw3842415.github.io/kernel-lab/#/lesson/13.1/13.1.2)　第 1081 页
- [13.1.3　重启系统调用](https://zfw3842415.github.io/kernel-lab/#/lesson/13.1/13.1.3)　第 1083 页

### [13.2　可用的系统调用](https://zfw3842415.github.io/kernel-lab/#/lesson/13.2)

按内核对象挑选系统调用　·　第 1086–1091 页

[`sys_openat`](https://github.com/torvalds/linux/blob/v7.4/arch/x86/entry/syscalls/syscall_64.tbl#L269) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/13.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1086/13.2)

### [13.3　系统调用的实现](https://zfw3842415.github.io/kernel-lab/#/lesson/13.3)

跟踪 read 从寄存器到用户缓冲区　·　第 1092–1112 页

[`vfs_read`](https://github.com/torvalds/linux/blob/v7.4/fs/read_write.c#L534) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/13.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1092/13.3)

- [13.3.1　系统调用的结构](https://zfw3842415.github.io/kernel-lab/#/lesson/13.3/13.3.1)　第 1092 页
- [13.3.2　访问用户空间](https://zfw3842415.github.io/kernel-lab/#/lesson/13.3/13.3.2)　第 1101 页
- [13.3.3　追踪系统调用](https://zfw3842415.github.io/kernel-lab/#/lesson/13.3/13.3.3)　第 1102 页

## [第 14 章　内核活动](https://zfw3842415.github.io/kernel-lab/#/course/14)

第 1114–1172 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/14) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/14)

### [14.1　中断](https://zfw3842415.github.io/kernel-lab/#/lesson/14.1)

从设备请求找到 IRQ 处理函数　·　第 1115–1149 页

[`handle_level_irq`](https://github.com/torvalds/linux/blob/v7.4/kernel/irq/chip.c#L689) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/14.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1115/14.1)

- [14.1.1　中断类型](https://zfw3842415.github.io/kernel-lab/#/lesson/14.1/14.1.1)　第 1115 页
- [14.1.2　硬件IRQ](https://zfw3842415.github.io/kernel-lab/#/lesson/14.1/14.1.2)　第 1117 页
- [14.1.3　处理中断](https://zfw3842415.github.io/kernel-lab/#/lesson/14.1/14.1.3)　第 1117 页
- [14.1.4　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/14.1/14.1.4)　第 1120 页
- [14.1.5　中断电流处理](https://zfw3842415.github.io/kernel-lab/#/lesson/14.1/14.1.5)　第 1130 页
- [14.1.6　初始化和分配IRQ](https://zfw3842415.github.io/kernel-lab/#/lesson/14.1/14.1.6)　第 1135 页
- [14.1.7　处理IRQ](https://zfw3842415.github.io/kernel-lab/#/lesson/14.1/14.1.7)　第 1137 页

### [14.2　软中断](https://zfw3842415.github.io/kernel-lab/#/lesson/14.2)

一个软中断位能代表多少工作　·　第 1150–1154 页

[`ksoftirqd`](https://github.com/torvalds/linux/blob/v7.4/kernel/softirq.c#L1125) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/14.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1150/14.2)

- [14.2.1　开启软中断处理](https://zfw3842415.github.io/kernel-lab/#/lesson/14.2/14.2.1)　第 1152 页
- [14.2.2　软中断守护进程](https://zfw3842415.github.io/kernel-lab/#/lesson/14.2/14.2.2)　第 1153 页

### [14.3　tasklet](https://zfw3842415.github.io/kernel-lab/#/lesson/14.3)

tasklet 为什么会合并重复调度　·　第 1155–1158 页

[`tasklet_struct`](https://github.com/torvalds/linux/blob/v7.4/include/linux/interrupt.h#L695) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/14.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1155/14.3)

- [14.3.1　创建tasklet](https://zfw3842415.github.io/kernel-lab/#/lesson/14.3/14.3.1)　第 1155 页
- [14.3.2　注册tasklet](https://zfw3842415.github.io/kernel-lab/#/lesson/14.3/14.3.2)　第 1156 页
- [14.3.3　执行tasklet](https://zfw3842415.github.io/kernel-lab/#/lesson/14.3/14.3.3)　第 1156 页

### [14.4　等待队列和完成量](https://zfw3842415.github.io/kernel-lab/#/lesson/14.4)

等待条件、完成信号和后台工作　·　第 1159–1171 页

[`wait_for_completion_timeout`](https://github.com/torvalds/linux/blob/v7.4/kernel/sched/completion.c#L170) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/14.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1159/14.4)

- [14.4.1　等待队列](https://zfw3842415.github.io/kernel-lab/#/lesson/14.4/14.4.1)　第 1159 页
- [14.4.2　完成量](https://zfw3842415.github.io/kernel-lab/#/lesson/14.4/14.4.2)　第 1165 页
- [14.4.3　工作队列](https://zfw3842415.github.io/kernel-lab/#/lesson/14.4/14.4.3)　第 1167 页

## [第 15 章　时间管理](https://zfw3842415.github.io/kernel-lab/#/course/15)

第 1173–1250 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/15) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/15)

### [15.1　概述](https://zfw3842415.github.io/kernel-lab/#/lesson/15.1)

定时器到期与程序醒来差多久　·　第 1174–1177 页

[`hrtimer_start_range_ns`](https://github.com/torvalds/linux/blob/v7.4/kernel/time/hrtimer.c#L1528) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/15.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1174/15.1)

- [15.1.1　定时器的类型](https://zfw3842415.github.io/kernel-lab/#/lesson/15.1/15.1.1)　第 1174 页
- [15.1.2　配置选项](https://zfw3842415.github.io/kernel-lab/#/lesson/15.1/15.1.2)　第 1177 页

### [15.2　低分辨率定时器的实现](https://zfw3842415.github.io/kernel-lab/#/lesson/15.2)

jiffies 超时怎样放进定时器轮　·　第 1178–1191 页

[`mod_timer`](https://github.com/torvalds/linux/blob/v7.4/kernel/time/timer.c#L1194) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/15.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1178/15.2)

- [15.2.1　定时器激活与进程统计](https://zfw3842415.github.io/kernel-lab/#/lesson/15.2/15.2.1)　第 1178 页
- [15.2.2　处理jiffies](https://zfw3842415.github.io/kernel-lab/#/lesson/15.2/15.2.2)　第 1181 页
- [15.2.3　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/15.2/15.2.3)　第 1182 页
- [15.2.4　动态定时器](https://zfw3842415.github.io/kernel-lab/#/lesson/15.2/15.2.4)　第 1184 页

### [15.3　通用时间子系统](https://zfw3842415.github.io/kernel-lab/#/lesson/15.3)

从硬件计数推回单调时间　·　第 1192–1208 页

[`ktime_get`](https://github.com/torvalds/linux/blob/v7.4/kernel/time/timekeeping.c#L995) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/15.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1192/15.3)

- [15.3.1　概述](https://zfw3842415.github.io/kernel-lab/#/lesson/15.3/15.3.1)　第 1192 页
- [15.3.2　配置选项](https://zfw3842415.github.io/kernel-lab/#/lesson/15.3/15.3.2)　第 1194 页
- [15.3.3　时间表示](https://zfw3842415.github.io/kernel-lab/#/lesson/15.3/15.3.3)　第 1194 页
- [15.3.4　用于时间管理的对象](https://zfw3842415.github.io/kernel-lab/#/lesson/15.3/15.3.4)　第 1196 页

### [15.4　高分辨率定时器](https://zfw3842415.github.io/kernel-lab/#/lesson/15.4)

高分辨率定时器怎样避免周期漂移　·　第 1209–1226 页

[`hrtimer_forward`](https://github.com/torvalds/linux/blob/v7.4/kernel/time/hrtimer.c#L1089) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/15.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1209/15.4)

- [15.4.1　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/15.4/15.4.1)　第 1209 页
- [15.4.2　设置定时器](https://zfw3842415.github.io/kernel-lab/#/lesson/15.4/15.4.2)　第 1215 页
- [15.4.3　实现](https://zfw3842415.github.io/kernel-lab/#/lesson/15.4/15.4.3)　第 1217 页
- [15.4.4　周期时钟仿真](https://zfw3842415.github.io/kernel-lab/#/lesson/15.4/15.4.4)　第 1223 页
- [15.4.5　切换到高分辨率定时器](https://zfw3842415.github.io/kernel-lab/#/lesson/15.4/15.4.5)　第 1225 页

### [15.5　动态时钟](https://zfw3842415.github.io/kernel-lab/#/lesson/15.5)

NO_HZ 怎样跳过空闲节拍　·　第 1227–1240 页

[`tick_nohz_idle_enter`](https://github.com/torvalds/linux/blob/v7.4/kernel/time/tick-sched.c#L1214) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/15.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1227/15.5)

- [15.5.1　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/15.5/15.5.1)　第 1227 页
- [15.5.2　低分辨率系统下的动态时钟](https://zfw3842415.github.io/kernel-lab/#/lesson/15.5/15.5.2)　第 1229 页
- [15.5.3　高分辨率系统下的动态时钟](https://zfw3842415.github.io/kernel-lab/#/lesson/15.5/15.5.3)　第 1234 页
- [15.5.4　停止和启动周期时钟](https://zfw3842415.github.io/kernel-lab/#/lesson/15.5/15.5.4)　第 1235 页

### [15.6　广播模式](https://zfw3842415.github.io/kernel-lab/#/lesson/15.6)

本地时钟停了，谁来叫醒 CPU　·　第 1241–1242 页

[`tick_broadcast_mask`](https://github.com/torvalds/linux/blob/v7.4/kernel/time/tick-broadcast.c#L28) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/15.6/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1241/15.6)

### [15.7　定时器相关系统调用的实现](https://zfw3842415.github.io/kernel-lab/#/lesson/15.7)

alarm 和 CPU 定时器在等哪种时间　·　第 1243–1247 页

[`do_setitimer`](https://github.com/torvalds/linux/blob/v7.4/kernel/time/itimer.c#L225) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/15.7/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1243/15.7)

- [15.7.1　时间基准](https://zfw3842415.github.io/kernel-lab/#/lesson/15.7/15.7.1)　第 1243 页
- [15.7.2　alarm 和setitimer 系统调用](https://zfw3842415.github.io/kernel-lab/#/lesson/15.7/15.7.2)　第 1243 页
- [15.7.3　获取当前时间](https://zfw3842415.github.io/kernel-lab/#/lesson/15.7/15.7.3)　第 1246 页

### [15.8　管理进程时间](https://zfw3842415.github.io/kernel-lab/#/lesson/15.8)

为什么进程 CPU 时间能超过墙上时间　·　第 1248–1249 页

[`account_user_time`](https://github.com/torvalds/linux/blob/v7.4/kernel/sched/cputime.c#L125) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/15.8/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1248/15.8)

## [第 16 章　页缓存和块缓存](https://zfw3842415.github.io/kernel-lab/#/course/16)

第 1251–1302 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/16) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/16)

### [16.1　页缓存的结构](https://zfw3842415.github.io/kernel-lab/#/lesson/16.1)

文件偏移如何找到页缓存　·　第 1253–1256 页

[`filemap_read`](https://github.com/torvalds/linux/blob/v7.4/mm/filemap.c#L2816) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/16.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1253/16.1)

- [16.1.1　管理和查找缓存的页](https://zfw3842415.github.io/kernel-lab/#/lesson/16.1/16.1.1)　第 1253 页
- [16.1.2　回写修改的数据](https://zfw3842415.github.io/kernel-lab/#/lesson/16.1/16.1.2)　第 1255 页

### [16.2　块缓存的结构](https://zfw3842415.github.io/kernel-lab/#/lesson/16.2)

一页数据里为什么还有多个块　·　第 1257–1258 页

[`struct buffer_head`](https://github.com/torvalds/linux/blob/v7.4/include/linux/buffer_head.h#L59) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/16.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1257/16.2)

### [16.3　地址空间](https://zfw3842415.github.io/kernel-lab/#/lesson/16.3)

address_space 怎样连接文件与 folio　·　第 1259–1272 页

[`i_pages`](https://github.com/torvalds/linux/blob/v7.4/include/linux/fs.h#L474) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/16.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1259/16.3)

- [16.3.1　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/16.3/16.3.1)　第 1259 页
- [16.3.2　页树](https://zfw3842415.github.io/kernel-lab/#/lesson/16.3/16.3.2)　第 1262 页
- [16.3.3　地址空间操作](https://zfw3842415.github.io/kernel-lab/#/lesson/16.3/16.3.3)　第 1266 页

### [16.4　页缓存的实现](https://zfw3842415.github.io/kernel-lab/#/lesson/16.4)

页缓存未命中后，预读怎样接力　·　第 1273–1283 页

[`page_cache_sync_ra`](https://github.com/torvalds/linux/blob/v7.4/mm/readahead.c#L577) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/16.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1273/16.4)

- [16.4.1　分配页](https://zfw3842415.github.io/kernel-lab/#/lesson/16.4/16.4.1)　第 1273 页
- [16.4.2　查找页](https://zfw3842415.github.io/kernel-lab/#/lesson/16.4/16.4.2)　第 1274 页
- [16.4.3　在页上等待](https://zfw3842415.github.io/kernel-lab/#/lesson/16.4/16.4.3)　第 1276 页
- [16.4.4　对整页的操作](https://zfw3842415.github.io/kernel-lab/#/lesson/16.4/16.4.4)　第 1277 页
- [16.4.5　页缓存预读](https://zfw3842415.github.io/kernel-lab/#/lesson/16.4/16.4.5)　第 1279 页

### [16.5　块缓存的实现](https://zfw3842415.github.io/kernel-lab/#/lesson/16.5)

缓冲头怎样把脏块交给回写　·　第 1284–1301 页

[`mark_buffer_dirty`](https://github.com/torvalds/linux/blob/v7.4/fs/buffer.c#L999) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/16.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1284/16.5)

- [16.5.1　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/16.5/16.5.1)　第 1284 页
- [16.5.2　操作](https://zfw3842415.github.io/kernel-lab/#/lesson/16.5/16.5.2)　第 1286 页
- [16.5.3　页缓存和块缓存的交互](https://zfw3842415.github.io/kernel-lab/#/lesson/16.5/16.5.3)　第 1286 页
- [16.5.4　独立的缓冲区](https://zfw3842415.github.io/kernel-lab/#/lesson/16.5/16.5.4)　第 1293 页

## [第 17 章　数据同步](https://zfw3842415.github.io/kernel-lab/#/course/17)

第 1303–1351 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/17) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/17)

### [17.1　概述](https://zfw3842415.github.io/kernel-lab/#/lesson/17.1)

写回、回收和交换分别改变什么　·　第 1304–1306 页

[`balance_dirty_pages`](https://github.com/torvalds/linux/blob/v7.4/mm/page-writeback.c#L1793) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1304/17.1)

### [17.2　pdflush机制](https://zfw3842415.github.io/kernel-lab/#/lesson/17.2)

旧 pdflush 为什么需要多个工作者　·　第 1307–1308 页

[`wb_workfn`](https://github.com/torvalds/linux/blob/v7.4/fs/fs-writeback.c#L2506) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1307/17.2)

### [17.3　启动新线程](https://zfw3842415.github.io/kernel-lab/#/lesson/17.3)

空闲多久才改变旧线程池规模　·　第 1309 页

[`create_worker`](https://github.com/torvalds/linux/blob/v7.4/kernel/workqueue.c#L2999) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1309/17.3)

### [17.4　线程初始化](https://zfw3842415.github.io/kernel-lab/#/lesson/17.4)

把工作者登记为空闲时要防什么　·　第 1310–1311 页

[`wb_init`](https://github.com/torvalds/linux/blob/v7.4/mm/backing-dev.c#L515) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1310/17.4)

### [17.5　执行实际工作](https://zfw3842415.github.io/kernel-lab/#/lesson/17.5)

提交回写工作不等于写入完成　·　第 1312–1313 页

[`wb_queue_work`](https://github.com/torvalds/linux/blob/v7.4/fs/fs-writeback.c#L180) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1312/17.5)

### [17.6　周期性刷出](https://zfw3842415.github.io/kernel-lab/#/lesson/17.6)

周期检查不等于定时落盘　·　第 1314 页

[`wb_check_old_data_flush`](https://github.com/torvalds/linux/blob/v7.4/fs/fs-writeback.c#L2388) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.6/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1314/17.6)

### [17.7　相关的数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/17.7)

读懂脏页指标、回写预算与阈值　·　第 1315–1320 页

[`struct writeback_control`](https://github.com/torvalds/linux/blob/v7.4/include/linux/writeback.h#L43) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.7/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1315/17.7)

- [17.7.1　页状态](https://zfw3842415.github.io/kernel-lab/#/lesson/17.7/17.7.1)　第 1315 页
- [17.7.2　回写控制](https://zfw3842415.github.io/kernel-lab/#/lesson/17.7/17.7.2)　第 1317 页
- [17.7.3　可调参数](https://zfw3842415.github.io/kernel-lab/#/lesson/17.7/17.7.3)　第 1319 页

### [17.8　中央控制](https://zfw3842415.github.io/kernel-lab/#/lesson/17.8)

回写调度怎样挑出一批工作　·　第 1321–1322 页

[`wb_do_writeback`](https://github.com/torvalds/linux/blob/v7.4/fs/fs-writeback.c#L2470) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.8/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1321/17.8)

### [17.9　超级块同步](https://zfw3842415.github.io/kernel-lab/#/lesson/17.9)

为什么文件系统还要单独同步　·　第 1323 页

[`sync_filesystem`](https://github.com/torvalds/linux/blob/v7.4/fs/sync.c#L30) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.9/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1323/17.9)

### [17.10　inode同步](https://zfw3842415.github.io/kernel-lab/#/lesson/17.10)

脏 inode 如何在几条队列间移动　·　第 1324–1331 页

[`writeback_sb_inodes`](https://github.com/torvalds/linux/blob/v7.4/fs/fs-writeback.c#L2026) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.10/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1324/17.10)

- [17.10.1　遍历超级块](https://zfw3842415.github.io/kernel-lab/#/lesson/17.10/17.10.1)　第 1324 页
- [17.10.2　考察超级块inode](https://zfw3842415.github.io/kernel-lab/#/lesson/17.10/17.10.2)　第 1325 页
- [17.10.3　回写单个inode](https://zfw3842415.github.io/kernel-lab/#/lesson/17.10/17.10.3)　第 1328 页

### [17.11　拥塞](https://zfw3842415.github.io/kernel-lab/#/lesson/17.11)

为什么拥塞的开启和解除不用同一条线　·　第 1332–1337 页

[`blk_mq_submit_bio`](https://github.com/torvalds/linux/blob/v7.4/block/blk-mq.c#L3115) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.11/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1332/17.11)

- [17.11.1　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/17.11/17.11.1)　第 1332 页
- [17.11.2　阈值](https://zfw3842415.github.io/kernel-lab/#/lesson/17.11/17.11.2)　第 1332 页
- [17.11.3　拥塞状态的设置和清除](https://zfw3842415.github.io/kernel-lab/#/lesson/17.11/17.11.3)　第 1334 页
- [17.11.4　在拥塞队列上等待](https://zfw3842415.github.io/kernel-lab/#/lesson/17.11/17.11.4)　第 1336 页

### [17.12　强制回写](https://zfw3842415.github.io/kernel-lab/#/lesson/17.12)

写得比设备快时谁会慢下来　·　第 1338–1339 页

[`balance_dirty_pages`](https://github.com/torvalds/linux/blob/v7.4/mm/page-writeback.c#L1793) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.12/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1338/17.12)

### [17.13　膝上模式](https://zfw3842415.github.io/kernel-lab/#/lesson/17.13)

旧 laptop mode 想省掉哪次唤醒　·　第 1340–1341 页

[`laptop_mode_handler`](https://github.com/torvalds/linux/blob/v7.4/mm/page-writeback.c#L2218) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.13/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1340/17.13)

### [17.14　用于同步控制的系统调用](https://zfw3842415.github.io/kernel-lab/#/lesson/17.14)

按持久化目标选择同步接口　·　第 1342 页

[`vfs_fsync_range`](https://github.com/torvalds/linux/blob/v7.4/fs/sync.c#L178) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.14/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1342/17.14)

### [17.15　完全同步](https://zfw3842415.github.io/kernel-lab/#/lesson/17.15)

完整同步为什么分成发起与等待　·　第 1343–1350 页

[`sync_inodes_one_sb`](https://github.com/torvalds/linux/blob/v7.4/fs/sync.c#L74) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/17.15/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1343/17.15)

- [17.15.1　inode的同步](https://zfw3842415.github.io/kernel-lab/#/lesson/17.15/17.15.1)　第 1345 页
- [17.15.2　单个文件的同步](https://zfw3842415.github.io/kernel-lab/#/lesson/17.15/17.15.2)　第 1346 页
- [17.15.3　内存映射的同步](https://zfw3842415.github.io/kernel-lab/#/lesson/17.15/17.15.3)　第 1349 页

## [第 18 章　页面回收和页交换](https://zfw3842415.github.io/kernel-lab/#/course/18)

第 1352–1446 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/18) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/18)

### [18.1　概述](https://zfw3842415.github.io/kernel-lab/#/lesson/18.1)

回收一页要付出什么代价　·　第 1353–1357 页

[`folio_check_references`](https://github.com/torvalds/linux/blob/v7.4/mm/vmscan.c#L972) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/18.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1353/18.1)

- [18.1.1　可换出页](https://zfw3842415.github.io/kernel-lab/#/lesson/18.1/18.1.1)　第 1354 页
- [18.1.2　页颠簸](https://zfw3842415.github.io/kernel-lab/#/lesson/18.1/18.1.2)　第 1354 页
- [18.1.3　页交换算法](https://zfw3842415.github.io/kernel-lab/#/lesson/18.1/18.1.3)　第 1355 页

### [18.2　Linux内核中的页面回收和页交换](https://zfw3842415.github.io/kernel-lab/#/lesson/18.2)

从内存压力追到回收结果　·　第 1358–1361 页

[`shrink_node`](https://github.com/torvalds/linux/blob/v7.4/mm/vmscan.c#L6464) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/18.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1358/18.2)

- [18.2.1　交换区的组织](https://zfw3842415.github.io/kernel-lab/#/lesson/18.2/18.2.1)　第 1358 页
- [18.2.2　检查内存使用情况](https://zfw3842415.github.io/kernel-lab/#/lesson/18.2/18.2.2)　第 1359 页
- [18.2.3　选择要换出的页](https://zfw3842415.github.io/kernel-lab/#/lesson/18.2/18.2.3)　第 1360 页
- [18.2.4　处理缺页异常](https://zfw3842415.github.io/kernel-lab/#/lesson/18.2/18.2.4)　第 1360 页
- [18.2.5　缩减内核缓存](https://zfw3842415.github.io/kernel-lab/#/lesson/18.2/18.2.5)　第 1361 页

### [18.3　管理交换区](https://zfw3842415.github.io/kernel-lab/#/lesson/18.3)

交换区如何分配一个槽位　·　第 1362–1373 页

[`SYSCALL_DEFINE2(swapon`](https://github.com/torvalds/linux/blob/v7.4/mm/swapfile.c#L3785) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/18.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1362/18.3)

- [18.3.1　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/18.3/18.3.1)　第 1362 页
- [18.3.2　创建交换区](https://zfw3842415.github.io/kernel-lab/#/lesson/18.3/18.3.2)　第 1368 页
- [18.3.3　激活交换区](https://zfw3842415.github.io/kernel-lab/#/lesson/18.3/18.3.3)　第 1369 页

### [18.4　交换缓存](https://zfw3842415.github.io/kernel-lab/#/lesson/18.4)

两次缺页能共用一次读取吗　·　第 1374–1388 页

[`swap_cache_get_folio`](https://github.com/torvalds/linux/blob/v7.4/mm/swap_state.c#L93) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/18.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1374/18.4)

- [18.4.1　标识换出页](https://zfw3842415.github.io/kernel-lab/#/lesson/18.4/18.4.1)　第 1376 页
- [18.4.2　交换缓存的结构](https://zfw3842415.github.io/kernel-lab/#/lesson/18.4/18.4.2)　第 1379 页
- [18.4.3　添加新页](https://zfw3842415.github.io/kernel-lab/#/lesson/18.4/18.4.3)　第 1382 页
- [18.4.4　搜索一页](https://zfw3842415.github.io/kernel-lab/#/lesson/18.4/18.4.4)　第 1388 页

### [18.5　数据回写](https://zfw3842415.github.io/kernel-lab/#/lesson/18.5)

一次换出中的两次等待　·　第 1389–1390 页

[`swap_writeout`](https://github.com/torvalds/linux/blob/v7.4/mm/page_io.c#L204) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/18.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1389/18.5)

### [18.6　页面回收](https://zfw3842415.github.io/kernel-lab/#/lesson/18.6)

扫描了八页，为何只回收两页　·　第 1391–1424 页

[`shrink_folio_list`](https://github.com/torvalds/linux/blob/v7.4/mm/vmscan.c#L1162) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/18.6/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1391/18.6)

- [18.6.1　概述](https://zfw3842415.github.io/kernel-lab/#/lesson/18.6/18.6.1)　第 1391 页
- [18.6.2　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/18.6/18.6.2)　第 1394 页
- [18.6.3　确定页的活动程度](https://zfw3842415.github.io/kernel-lab/#/lesson/18.6/18.6.3)　第 1398 页
- [18.6.4　收缩内存域](https://zfw3842415.github.io/kernel-lab/#/lesson/18.6/18.6.4)　第 1403 页
- [18.6.5　隔离LRU页和集中回收](https://zfw3842415.github.io/kernel-lab/#/lesson/18.6/18.6.5)　第 1407 页
- [18.6.6　收缩活动页链表](https://zfw3842415.github.io/kernel-lab/#/lesson/18.6/18.6.6)　第 1411 页
- [18.6.7　回收不活动页](https://zfw3842415.github.io/kernel-lab/#/lesson/18.6/18.6.7)　第 1416 页

### [18.7　交换令牌](https://zfw3842415.github.io/kernel-lab/#/lesson/18.7)

颠簸时，先让谁完成工作　·　第 1425–1429 页

[`lru_gen_min_ttl`](https://github.com/torvalds/linux/blob/v7.4/mm/vmscan.c#L4389) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/18.7/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1425/18.7)

### [18.8　处理交换缺页异常](https://zfw3842415.github.io/kernel-lab/#/lesson/18.8)

预读下一页，划算吗　·　第 1430–1434 页

[`do_swap_page`](https://github.com/torvalds/linux/blob/v7.4/mm/memory.c#L5004) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/18.8/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1430/18.8)

- [18.8.1　换入页](https://zfw3842415.github.io/kernel-lab/#/lesson/18.8/18.8.1)　第 1430 页
- [18.8.2　读取数据](https://zfw3842415.github.io/kernel-lab/#/lesson/18.8/18.8.2)　第 1432 页
- [18.8.3　交换预读](https://zfw3842415.github.io/kernel-lab/#/lesson/18.8/18.8.3)　第 1433 页

### [18.9　发起内存回收](https://zfw3842415.github.io/kernel-lab/#/lesson/18.9)

谁替这次分配腾出空间　·　第 1435–1441 页

[`static int kswapd(`](https://github.com/torvalds/linux/blob/v7.4/mm/vmscan.c#L7649) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/18.9/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1435/18.9)

- [18.9.1　用kswapd 进行周期性内存回收](https://zfw3842415.github.io/kernel-lab/#/lesson/18.9/18.9.1)　第 1435 页
- [18.9.2　在严重内存不足时换出页](https://zfw3842415.github.io/kernel-lab/#/lesson/18.9/18.9.2)　第 1440 页

### [18.10　收缩其他缓存](https://zfw3842415.github.io/kernel-lab/#/lesson/18.10)

回收缓存对象，能腾出几页　·　第 1442–1445 页

[`shrinker_alloc`](https://github.com/torvalds/linux/blob/v7.4/mm/shrinker.c#L697) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/18.10/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1442/18.10)

- [18.10.1　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/18.10/18.10.1)　第 1442 页
- [18.10.2　注册和删除收缩器](https://zfw3842415.github.io/kernel-lab/#/lesson/18.10/18.10.2)　第 1443 页
- [18.10.3　收缩缓存](https://zfw3842415.github.io/kernel-lab/#/lesson/18.10/18.10.3)　第 1444 页

## [第 19 章　审计](https://zfw3842415.github.io/kernel-lab/#/course/19)

第 1447–1475 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/19) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/19)

### [19.1　概述](https://zfw3842415.github.io/kernel-lab/#/lesson/19.1)

把多行审计记录拼成一次操作　·　第 1448–1449 页

[`audit_log_start`](https://github.com/torvalds/linux/blob/v7.4/kernel/audit.c#L1913) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/19.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1448/19.1)

### [19.2　审计规则](https://zfw3842415.github.io/kernel-lab/#/lesson/19.2)

把审计需求翻成可检验的条件　·　第 1450–1451 页

[`audit_rule_change`](https://github.com/torvalds/linux/blob/v7.4/kernel/auditfilter.c#L1128) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/19.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1450/19.2)

### [19.3　实现](https://zfw3842415.github.io/kernel-lab/#/lesson/19.3)

审计上下文怎样变成可查询的记录　·　第 1452–1474 页

[`audit_log_exit`](https://github.com/torvalds/linux/blob/v7.4/kernel/auditsc.c#L1653) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/19.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1452/19.3)

- [19.3.1　数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/19.3/19.3.1)　第 1452 页
- [19.3.2　初始化](https://zfw3842415.github.io/kernel-lab/#/lesson/19.3/19.3.2)　第 1461 页
- [19.3.3　处理请求](https://zfw3842415.github.io/kernel-lab/#/lesson/19.3/19.3.3)　第 1461 页
- [19.3.4　记录事件](https://zfw3842415.github.io/kernel-lab/#/lesson/19.3/19.3.4)　第 1463 页
- [19.3.5　系统调用审计](https://zfw3842415.github.io/kernel-lab/#/lesson/19.3/19.3.5)　第 1466 页

## [附录 A　体系结构相关知识](https://zfw3842415.github.io/kernel-lab/#/course/A)

第 1476–1510 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/A) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/A)

### [A.1　概述](https://zfw3842415.github.io/kernel-lab/#/lesson/A.1)

同一行内核代码，换颗 CPU 怎样执行　·　第 1477 页

[`context_switch`](https://github.com/torvalds/linux/blob/v7.4/kernel/sched/core.c#L5552) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/A.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1477/A.1)

### [A.2　数据类型](https://zfw3842415.github.io/kernel-lab/#/lesson/A.2)

同一个 long 究竟占几字节　·　第 1478 页

[`__u32`](https://github.com/torvalds/linux/blob/v7.4/include/uapi/asm-generic/int-ll64.h#L27) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/A.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1478/A.2)

### [A.3　对齐](https://zfw3842415.github.io/kernel-lab/#/lesson/A.3)

偏一个字节也能读到整数吗　·　第 1479 页

[`get_unaligned_le32`](https://github.com/torvalds/linux/blob/v7.4/include/linux/unaligned.h#L21) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/A.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1479/A.3)

### [A.4　内存页面](https://zfw3842415.github.io/kernel-lab/#/lesson/A.4)

九千字节会跨过几张页　·　第 1480 页

[`PAGE_SHIFT`](https://github.com/torvalds/linux/blob/v7.4/include/vdso/page.h#L13) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/A.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1480/A.4)

### [A.5　系统调用](https://zfw3842415.github.io/kernel-lab/#/lesson/A.5)

第四个系统调用参数去了哪儿　·　第 1481 页

[`do_syscall_64`](https://github.com/torvalds/linux/blob/v7.4/arch/x86/entry/syscall_64.c#L84) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/A.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1481/A.5)

### [A.6　字符串处理](https://zfw3842415.github.io/kernel-lab/#/lesson/A.6)

五个字节能装下 Linux 吗　·　第 1482–1484 页

[`strscpy`](https://github.com/torvalds/linux/blob/v7.4/include/linux/string.h#L110) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/A.6/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1482/A.6)

### [A.7　线程表示](https://zfw3842415.github.io/kernel-lab/#/lesson/A.7)

线程暂停时，寄存器存到哪里　·　第 1485–1502 页

[`thread_struct`](https://github.com/torvalds/linux/blob/v7.4/arch/x86/include/asm/processor.h#L466) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/A.7/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1485/A.7)

- [A.7.1　IA-32](https://zfw3842415.github.io/kernel-lab/#/lesson/A.7/A.7.1)　第 1485 页
- [A.7.2　IA-64](https://zfw3842415.github.io/kernel-lab/#/lesson/A.7/A.7.2)　第 1488 页
- [A.7.3　ARM](https://zfw3842415.github.io/kernel-lab/#/lesson/A.7/A.7.3)　第 1491 页
- [A.7.4　Sparc64](https://zfw3842415.github.io/kernel-lab/#/lesson/A.7/A.7.4)　第 1492 页
- [A.7.5　Alpha](https://zfw3842415.github.io/kernel-lab/#/lesson/A.7/A.7.5)　第 1495 页
- [A.7.6　Mips](https://zfw3842415.github.io/kernel-lab/#/lesson/A.7/A.7.6)　第 1497 页
- [A.7.7　PowerPC](https://zfw3842415.github.io/kernel-lab/#/lesson/A.7/A.7.7)　第 1498 页
- [A.7.8　AMD64](https://zfw3842415.github.io/kernel-lab/#/lesson/A.7/A.7.8)　第 1500 页

### [A.8　位操作和字节序](https://zfw3842415.github.io/kernel-lab/#/lesson/A.8)

第八位在内存的哪一边　·　第 1503–1505 页

[`cpu_to_be16`](https://github.com/torvalds/linux/blob/v7.4/include/linux/byteorder/generic.h#L96) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/A.8/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1503/A.8)

- [A.8.1　位操作](https://zfw3842415.github.io/kernel-lab/#/lesson/A.8/A.8.1)　第 1503 页
- [A.8.2　不同字节序之间的转换](https://zfw3842415.github.io/kernel-lab/#/lesson/A.8/A.8.2)　第 1503 页

### [A.9　页表](https://zfw3842415.github.io/kernel-lab/#/lesson/A.9)

沿虚拟地址逐层找页表项　·　第 1506 页

[`pgd_offset`](https://github.com/torvalds/linux/blob/v7.4/include/linux/pgtable.h#L150) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/A.9/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1506/A.9)

### [A.10　杂项](https://zfw3842415.github.io/kernel-lab/#/lesson/A.10)

校验和算到一半，线程被切走了　·　第 1507–1509 页

[`get_current`](https://github.com/torvalds/linux/blob/v7.4/arch/x86/include/asm/current.h#L20) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/A.10/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1507/A.10)

- [A.10.1　校验和计算](https://zfw3842415.github.io/kernel-lab/#/lesson/A.10/A.10.1)　第 1507 页
- [A.10.2　上下文切换](https://zfw3842415.github.io/kernel-lab/#/lesson/A.10/A.10.2)　第 1507 页
- [A.10.3　查找当前进程](https://zfw3842415.github.io/kernel-lab/#/lesson/A.10/A.10.3)　第 1508 页

## [附录 B　使用源代码](https://zfw3842415.github.io/kernel-lab/#/course/B)

第 1511–1554 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/B) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/B)

### [B.1　内核源代码的组织](https://zfw3842415.github.io/kernel-lab/#/lesson/B.1)

从一次文件读取找到五个目录　·　第 1512–1513 页

[`vfs_read`](https://github.com/torvalds/linux/blob/v7.4/fs/read_write.c#L534) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/B.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1512/B.1)

### [B.2　用Kconfig进行配置](https://zfw3842415.github.io/kernel-lab/#/lesson/B.2)

配置选了 y，为什么只能编成模块　·　第 1514–1527 页

[`sym_calc_value`](https://github.com/torvalds/linux/blob/v7.4/scripts/kconfig/symbol.c#L448) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/B.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1514/B.2)

- [B.2.1　配置文件示例](https://zfw3842415.github.io/kernel-lab/#/lesson/B.2/B.2.1)　第 1515 页
- [B.2.2　Kconfig的语言要素](https://zfw3842415.github.io/kernel-lab/#/lesson/B.2/B.2.2)　第 1518 页
- [B.2.3　处理配置信息](https://zfw3842415.github.io/kernel-lab/#/lesson/B.2/B.2.3)　第 1524 页

### [B.3　用Kbuild编译内核](https://zfw3842415.github.io/kernel-lab/#/lesson/B.3)

两份 C 文件，怎样连成一个驱动　·　第 1528–1535 页

[`obj-y`](https://github.com/torvalds/linux/blob/v7.4/scripts/Makefile.build#L14) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/B.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1528/B.3)

- [B.3.1　使用Kbuild系统](https://zfw3842415.github.io/kernel-lab/#/lesson/B.3/B.3.1)　第 1528 页
- [B.3.2　Makefile的结构](https://zfw3842415.github.io/kernel-lab/#/lesson/B.3/B.3.2)　第 1530 页

### [B.4　有用的工具](https://zfw3842415.github.io/kernel-lab/#/lesson/B.4)

从一行差异追到改动的理由　·　第 1536–1546 页

[`MAINTAINERS`](https://github.com/torvalds/linux/blob/v7.4/scripts/get_maintainer.pl#L419) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/B.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1536/B.4)

- [B.4.1　LXR](https://zfw3842415.github.io/kernel-lab/#/lesson/B.4/B.4.1)　第 1536 页
- [B.4.2　patch 和diff](https://zfw3842415.github.io/kernel-lab/#/lesson/B.4/B.4.2)　第 1538 页
- [B.4.3　git](https://zfw3842415.github.io/kernel-lab/#/lesson/B.4/B.4.3)　第 1541 页

### [B.5　调试和分析内核](https://zfw3842415.github.io/kernel-lab/#/lesson/B.5)

调试器指到的这一行可信吗　·　第 1547–1551 页

[`kgdb_register_io_module`](https://github.com/torvalds/linux/blob/v7.4/kernel/debug/debug_core.c#L1106) · [3 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/B.5/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1547/B.5)

- [B.5.1　GDB和DDD](https://zfw3842415.github.io/kernel-lab/#/lesson/B.5/B.5.1)　第 1547 页
- [B.5.2　本地内核](https://zfw3842415.github.io/kernel-lab/#/lesson/B.5/B.5.2)　第 1549 页
- [B.5.3　KGDB](https://zfw3842415.github.io/kernel-lab/#/lesson/B.5/B.5.3)　第 1550 页

### [B.6　用户模式Linux](https://zfw3842415.github.io/kernel-lab/#/lesson/B.6)

在 Linux 进程里运行另一个内核　·　第 1552–1553 页

[`SUBARCH`](https://github.com/torvalds/linux/blob/v7.4/arch/um/Makefile#L10) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/B.6/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1552/B.6)

## [附录 C　有关C语言的注记](https://zfw3842415.github.io/kernel-lab/#/course/C)

第 1555–1616 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/C) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/C)

### [C.1　GNU C编译器如何工作](https://zfw3842415.github.io/kernel-lab/#/lesson/C.1)

一行 C 去了哪条机器指令　·　第 1556–1586 页

[`__always_inline`](https://github.com/torvalds/linux/blob/v7.4/include/linux/compiler_attributes.h#L55) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/C.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1556/C.1)

- [C.1.1　从源代码到机器码程序](https://zfw3842415.github.io/kernel-lab/#/lesson/C.1/C.1.1)　第 1556 页
- [C.1.2　汇编和链接](https://zfw3842415.github.io/kernel-lab/#/lesson/C.1/C.1.2)　第 1561 页
- [C.1.3　过程调用](https://zfw3842415.github.io/kernel-lab/#/lesson/C.1/C.1.3)　第 1561 页
- [C.1.4　优化](https://zfw3842415.github.io/kernel-lab/#/lesson/C.1/C.1.4)　第 1567 页
- [C.1.5　内联函数](https://zfw3842415.github.io/kernel-lab/#/lesson/C.1/C.1.5)　第 1575 页
- [C.1.6　属性](https://zfw3842415.github.io/kernel-lab/#/lesson/C.1/C.1.6)　第 1575 页
- [C.1.7　内联汇编](https://zfw3842415.github.io/kernel-lab/#/lesson/C.1/C.1.7)　第 1578 页
- [C.1.8　__builtin 函数](https://zfw3842415.github.io/kernel-lab/#/lesson/C.1/C.1.8)　第 1583 页
- [C.1.9　指针运算](https://zfw3842415.github.io/kernel-lab/#/lesson/C.1/C.1.9)　第 1585 页

### [C.2　内核的标准数据结构和技术](https://zfw3842415.github.io/kernel-lab/#/lesson/C.2)

把对象摘出链表，就能释放吗　·　第 1587–1615 页

[`list_add_tail`](https://github.com/torvalds/linux/blob/v7.4/include/linux/list.h#L204) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/C.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1587/C.2)

- [C.2.1　引用计数器](https://zfw3842415.github.io/kernel-lab/#/lesson/C.2/C.2.1)　第 1587 页
- [C.2.2　指针类型转换](https://zfw3842415.github.io/kernel-lab/#/lesson/C.2/C.2.2)　第 1588 页
- [C.2.3　对齐问题](https://zfw3842415.github.io/kernel-lab/#/lesson/C.2/C.2.3)　第 1589 页
- [C.2.4　位运算](https://zfw3842415.github.io/kernel-lab/#/lesson/C.2/C.2.4)　第 1590 页
- [C.2.5　预处理器技巧](https://zfw3842415.github.io/kernel-lab/#/lesson/C.2/C.2.5)　第 1595 页
- [C.2.6　杂项](https://zfw3842415.github.io/kernel-lab/#/lesson/C.2/C.2.6)　第 1596 页
- [C.2.7　双链表](https://zfw3842415.github.io/kernel-lab/#/lesson/C.2/C.2.7)　第 1599 页
- [C.2.8　散列表](https://zfw3842415.github.io/kernel-lab/#/lesson/C.2/C.2.8)　第 1606 页
- [C.2.9　红黑树](https://zfw3842415.github.io/kernel-lab/#/lesson/C.2/C.2.9)　第 1606 页
- [C.2.10　基数树](https://zfw3842415.github.io/kernel-lab/#/lesson/C.2/C.2.10)　第 1609 页

## [附录 D　系统启动](https://zfw3842415.github.io/kernel-lab/#/course/D)

第 1617–1639 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/D) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/D)

### [D.1　IA-32系统上与体系结构相关的设置](https://zfw3842415.github.io/kernel-lab/#/lesson/D.1)

内核启动前，处理器要准备什么　·　第 1618–1619 页

[`go_to_protected_mode`](https://github.com/torvalds/linux/blob/v7.4/arch/x86/boot/main.c#L178) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/D.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1618/D.1)

### [D.2　高层初始化](https://zfw3842415.github.io/kernel-lab/#/lesson/D.2)

从 start_kernel 走到用户态 PID 1　·　第 1620–1638 页

[`start_kernel`](https://github.com/torvalds/linux/blob/v7.4/init/main.c#L1057) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/D.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1620/D.2)

- [D.2.1　子系统初始化](https://zfw3842415.github.io/kernel-lab/#/lesson/D.2/D.2.1)　第 1620 页

## [附录 E　ELF二进制格式](https://zfw3842415.github.io/kernel-lab/#/course/E)

第 1640–1672 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/E) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/E)

### [E.1　布局和结构](https://zfw3842415.github.io/kernel-lab/#/lesson/E.1)

ELF 文件只有一页，内存为何要两页　·　第 1641–1651 页

[`load_elf_binary`](https://github.com/torvalds/linux/blob/v7.4/fs/binfmt_elf.c#L829) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/E.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1641/E.1)

- [E.1.1　ELF头](https://zfw3842415.github.io/kernel-lab/#/lesson/E.1/E.1.1)　第 1642 页
- [E.1.2　程序头表](https://zfw3842415.github.io/kernel-lab/#/lesson/E.1/E.1.2)　第 1644 页
- [E.1.3　节](https://zfw3842415.github.io/kernel-lab/#/lesson/E.1/E.1.3)　第 1647 页
- [E.1.4　符号表](https://zfw3842415.github.io/kernel-lab/#/lesson/E.1/E.1.4)　第 1649 页
- [E.1.5　字符串表](https://zfw3842415.github.io/kernel-lab/#/lesson/E.1/E.1.5)　第 1650 页

### [E.2　内核中的数据结构](https://zfw3842415.github.io/kernel-lab/#/lesson/E.2)

一条重定位记录怎样找到目标　·　第 1652–1671 页

[`Elf64_Rela`](https://github.com/torvalds/linux/blob/v7.4/include/uapi/linux/elf.h#L194) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/E.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1652/E.2)

- [E.2.1　数据类型](https://zfw3842415.github.io/kernel-lab/#/lesson/E.2/E.2.1)　第 1652 页
- [E.2.2　头部](https://zfw3842415.github.io/kernel-lab/#/lesson/E.2/E.2.2)　第 1652 页
- [E.2.3　字符串表](https://zfw3842415.github.io/kernel-lab/#/lesson/E.2/E.2.3)　第 1661 页
- [E.2.4　符号表](https://zfw3842415.github.io/kernel-lab/#/lesson/E.2/E.2.4)　第 1661 页
- [E.2.5　重定位项](https://zfw3842415.github.io/kernel-lab/#/lesson/E.2/E.2.5)　第 1664 页
- [E.2.6　动态链接](https://zfw3842415.github.io/kernel-lab/#/lesson/E.2/E.2.6)　第 1669 页

## [附录 F　内核开发过程](https://zfw3842415.github.io/kernel-lab/#/course/F)

第 1673–1699 页 · [章节回顾](https://zfw3842415.github.io/kernel-lab/#/review/F) · [本章练习](https://zfw3842415.github.io/kernel-lab/#/practice/F)

### [F.1　简介](https://zfw3842415.github.io/kernel-lab/#/lesson/F.1)

从一次失败开始参与内核开发　·　第 1674 页

[`MAINTAINERS`](https://github.com/torvalds/linux/blob/v7.4/Documentation/process/howto.rst#L314) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/F.1/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1674/F.1)

### [F.2　内核代码树和开发的结构](https://zfw3842415.github.io/kernel-lab/#/lesson/F.2)

一项改动如何走到主线　·　第 1675–1680 页

[`linux-next`](https://github.com/torvalds/linux/blob/v7.4/Documentation/process/2.Process.rst#L293) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/F.2/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1675/F.2)

- [F.2.1　命令链](https://zfw3842415.github.io/kernel-lab/#/lesson/F.2/F.2.1)　第 1676 页
- [F.2.2　开发周期](https://zfw3842415.github.io/kernel-lab/#/lesson/F.2/F.2.2)　第 1677 页
- [F.2.3　在线资源](https://zfw3842415.github.io/kernel-lab/#/lesson/F.2/F.2.3)　第 1680 页

### [F.3　补丁的结构](https://zfw3842415.github.io/kernel-lab/#/lesson/F.3)

让补丁自己说明为什么改　·　第 1681–1690 页

[`Signed-off-by`](https://github.com/torvalds/linux/blob/v7.4/Documentation/process/submitting-patches.rst#L461) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/F.3/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1681/F.3)

- [F.3.1　技术问题](https://zfw3842415.github.io/kernel-lab/#/lesson/F.3/F.3.1)　第 1681 页
- [F.3.2　提交和审阅](https://zfw3842415.github.io/kernel-lab/#/lesson/F.3/F.3.2)　第 1686 页

### [F.4　Linux和学术界](https://zfw3842415.github.io/kernel-lab/#/lesson/F.4)

论文里的改进，换一组负载还成立吗　·　第 1691–1698 页

[`workingset_refault`](https://github.com/torvalds/linux/blob/v7.4/mm/workingset.c#L548) · [4 处精读](https://zfw3842415.github.io/kernel-lab/#/lesson/F.4/source) · [原书定位](https://zfw3842415.github.io/kernel-lab/#/book/1691/F.4)

- [F.4.1　一些例子](https://zfw3842415.github.io/kernel-lab/#/lesson/F.4/F.4.1)　第 1693 页
- [F.4.2　采用研究成果](https://zfw3842415.github.io/kernel-lab/#/lesson/F.4/F.4.2)　第 1694 页
