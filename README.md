# Kernel Lab · 深入 Linux 内核架构

[打开交互课程](https://zfw3842415.github.io/kernel-lab/) · [全书导航](./COURSE.md) · [Linux 版本对照](https://zfw3842415.github.io/kernel-lab/#/versions) · [源码索引](https://zfw3842415.github.io/kernel-lab/#/source) · [下载示例](https://zfw3842415.github.io/kernel-lab/kernel-examples.zip)

在页头点击九点图标可切换课程，或回到 [CS Labs 课程书架](https://zfw3842415.github.io/cs-labs/) 搜索四门课程的小节与实验。

如果一个线程花了 230 μs 才读完文件，CPU 也忙了 230 μs 吗？打开 [read() 时间线](https://zfw3842415.github.io/kernel-lab/#/lab/trace)，点选读线程的阻塞区间，再切换到热缓存。比较系统调用、CPU、线程和块设备四条轨道，区分执行、等待与排队。

课程按 Wolfgang Mauerer 著、郭旭译的《深入 Linux 内核架构》编排。原书主要讨论 Linux 2.6.24。这里用中文重新讲解机制，将现代实现定位到 [Linux v7.4 源码树](https://github.com/torvalds/linux/tree/v7.4)。2026 年 12 月 27 日核对时，[kernel.org](https://www.kernel.org/) 的 Latest Release 为 7.4，发布日为 2026 年 12 月 20 日。课程固定到该正式标签，便于复核源码和行号。

## 从哪里开始

| 想弄清的问题 | 先动手 | 再追源码 |
| --- | --- | --- |
| 虚拟截止时间最早的任务为何还要等 | [调度资格](https://zfw3842415.github.io/kernel-lab/#/lab/scheduler/eligible) | [2.6 · 公平调度](https://zfw3842415.github.io/kernel-lab/#/lesson/2.6/source) |
| 空闲页足够，申请连续页为什么失败 | [制造碎片](https://zfw3842415.github.io/kernel-lab/#/lab/buddy/fragment) | [3.5 · 物理内存](https://zfw3842415.github.io/kernel-lab/#/lesson/3.5/source) |
| 父子进程相同的虚拟地址能否对应不同页 | [写时复制](https://zfw3842415.github.io/kernel-lab/#/lab/vm) | [4.11 · 缺页处理](https://zfw3842415.github.io/kernel-lab/#/lesson/4.11/source) |
| 保存后突然断电还能看到新文件吗 | [文件写回](https://zfw3842415.github.io/kernel-lab/#/lab/vfs) | [17.14 · 同步](https://zfw3842415.github.io/kernel-lab/#/lesson/17.14/source) |
| 接收端缓存了后来的数据，ACK 为什么停住 | [丢弃第 2 段](https://zfw3842415.github.io/kernel-lab/#/lab/tcp) | [12.9 · 传输层](https://zfw3842415.github.io/kernel-lab/#/lesson/12.9/source) |
| 接收环刚好清空，能否立刻结束轮询 | [收包预算](https://zfw3842415.github.io/kernel-lab/#/lab/napi) | [12.7 · 网络设备](https://zfw3842415.github.io/kernel-lab/#/lesson/12.7/source) |

[实验室](https://zfw3842415.github.io/kernel-lab/#/labs) 有 10 个综合实验和 30 项可验证任务。其中 [io_uring](https://zfw3842415.github.io/kernel-lab/#/lab/uring)、[PSI](https://zfw3842415.github.io/kernel-lab/#/lab/pressure) 和 [eBPF 延迟分布](https://zfw3842415.github.io/kernel-lab/#/lab/observe) 属于原书出版后的扩展。模型在浏览器内运行，每个实验都写明假设和适用范围。内置时间线与延迟样本是教学数据。实测可从 [本机追踪示例](./examples/trace-lab/) 开始。

- [19 章、6 个附录](./COURSE.md) 按 147 节课和 373 个细分主题组织。每节有可操作的演示、分步案例、原理说明、示例、源码导读与两道题。
- 147 个源码入口和 571 个精读位置都附有固定标签及行号。查找 `pick_eevdf` 或 `mm/page_alloc.c` 可直接进入对应的阅读路径。
- [294 道练习](https://zfw3842415.github.io/kernel-lab/#/practice) 支持按章节、收藏、错题和新题组卷。刷新同一个标签页可以续答。
- `Ctrl K`、`⌘ K` 或 `/` 打开搜索。试试 `写时复制`、`1.3.12`、`PDF 153`。菜单可用方向键、回车和 `Esc`。课程演示与综合实验都能进入专注模式。
- 在阅读设置中调整字号、浅色与深色、减弱动态效果。在 [我的学习](https://zfw3842415.github.io/kernel-lab/#/me) 导出或合并学习记录。

## 离线学习与资料边界

[单文件离线课程](https://zfw3842415.github.io/kernel-lab/offline.html) 可通过站点的“下载离线版”保存。浏览器断网后仍可使用课程、实验、题库、本地 PDF 阅读器和示例包。跳往上游资料需要网络。

[原书阅读](https://zfw3842415.github.io/kernel-lab/#/book/17) 使用本机选择的 1,700 页 PDF。页码按文件页顺序编号，其他排版的书页可能无法对齐。全文搜索依赖可提取文字。公开仓库与公开下载均不包含原书文件、书页图像或提取的全文。

应用在本机解析 PDF、CSV、JSON，不会把这些文件提交给服务器。学习记录存放在当前浏览器，文件版和网页版的存储可能彼此独立。更换设备或清除站点数据前，请导出记录。合并时同节笔记保留本机内容，答题以较新的记录为准。

## 开发与验证

使用 Node.js 22.17 或更新的兼容版本和 npm。当前项目以 Vite、React、TypeScript 构建，采用 Google Material Design 3 的布局和动效设计，使用 shadcn/ui、Radix、Embla Carousel、Motion、Sonner 与 PDF.js。

```sh
npm ci
npm run dev
```

```sh
npm test
npm run test:visuals
npm run build
npm run check:release
npm run preview
```

- `npm test` 验证模型、任务、目录、题库、检索、备份及阅读器逻辑。`npm run test:visuals` 对全部演示和主要页面执行服务端渲染检查。
- `npm run build` 输出 `dist/`、单文件 `dist/offline.html`、示例包 `dist/kernel-examples.zip` 及第三方声明。`npm run check:release` 比对 Git 索引、课程导航、示例与发布文件，检查直达链接加载哪些模块及首屏大小。请在干净的 Git 检出目录运行，或先把准备发布的源文件加入暂存区。
- 修改章节或源码指向后，执行 `npm run outline` 同步更新课程清单和轻量目录索引。若有[相应的上游源码包](https://cdn.kernel.org/pub/linux/kernel/v7.x/linux-7.4.tar.xz)，解包后可用 `npm run check:tree -- /path/to/linux-7.4` 独立核对入口和精读行号。
- 部署使用相对资源路径和哈希路由。`main` 留存源码，GitHub Pages 只发布 `gh-pages` 根目录中的 `dist/` 内容。

[资料来源与模型说明](./SOURCES.md) · [第三方声明](./THIRD_PARTY_NOTICES.txt) · 项目作者 [George · @zfw3842415](https://github.com/zfw3842415)

## 阅读配乐

顶栏的音符按钮打开配乐面板。点一首曲目开始循环，再点一次暂停。收起面板或切换章节不会中断播放。支持静音、音量调节和 15、30、60 分钟定时暂停。全新页面默认安静，音量和静音偏好仅保存在本机。当前标签页会记住暂停的位置。

《纸上微光》《窗边》《夜航》用 OpenAI Sound 为 CS Labs 创作，经过响度匹配和循环接缝处理。在线版只在点播时加载所选音轨。离线 HTML 包含三首曲目，断网也能播放。构建时根据 src/reading-tracks.json 校验音轨内容。
