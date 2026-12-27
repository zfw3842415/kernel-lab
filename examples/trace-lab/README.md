# 追踪一次 read()

[打开 Kernel Lab 时间线](https://zfw3842415.github.io/kernel-lab/#/lab/trace)

## 先读样本

- `warm.csv` 与 `cold.csv` 是人为设定的教学样本。`cold.json` 保留了逐段说明。
- 点击时间线里的「导入样本」，选择本目录中的一个 CSV 或 JSON。文件只在本机解析。
- 热缓存样本在 18 µs 时结束。冷缓存样本需要 230 µs，读线程运行了 28 µs，阻塞了 168 µs，又在就绪队列等待了 34 µs。设备工作与线程状态重叠，不能重复相加。
- 站内任务进度用内置场景验证。导入的外部样本只用于观察。

## 在自己机器上测量

在个人可写的空目录中运行，输出文件名可更换。两个例子都只访问自己创建的临时文件，不需要管理权限，不清空系统缓存。输出文件可直接导入课程。

Linux 上使用 C 编译器测量一次 read 调用。

```sh
cc -std=c11 -O2 -Wall -Wextra read_time.c -o read_time
./read_time > one-read.csv
```

也可以用 Python 3 测量三次 os.read 调用。

```sh
python3 read_time.py > three-reads.json
```

程序先写入再回到起点，数据很可能已在缓存中。测量的是用户态观察到的总时长，含函数调用、计时开销和可能的调度延迟。只生成系统调用这条轨道。单凭两次读钟推不出中断、调度或设备活动。若要区分这些环节，可参考内核的 [ftrace 文档](https://docs.kernel.org/trace/ftrace.html) 理解事件来源，再把已有测量整理为下列格式。阅读 [read(2)](https://man7.org/linux/man-pages/man2/read.2.html) 时也应注意合法的短读。

## 文件格式

- UTF-8，最多 500 KiB，1 至 120 个区间。起止时间是相对微秒数，最小值为 0，最大值为 10⁹。每个区间必须有正长度，同一轨道内不能重叠。
- CSV 第一行写 `lane,start_us,end_us,kind,name`。每一行对应一个区间，名称可含逗号，不支持带引号的多行字段。
- JSON 使用数组或含 `spans` 数组的对象。单个元素含 `lane`、`start`、`end`、`kind` 和 `name`，可选 `info`。参照 `cold.json`。
- 轨道可选 `sys`（调用）、`cpu`（CPU 0）、`task`（读线程）与 `io`（块设备）。按实际测量填写，未测到的轨道请留空。
- 类型支持 `call`、`cpu`、`other`、`run`、`block`、`ready`、`request`、`copy`、`exit`。线程统计只累加 `task` 轨道中标为 `run`、`block`、`ready` 的区间。未标注的空白时段没有自动分类。
- 未转换的 ftrace 文本、Perfetto 二进制和内核转储不能直接打开。

作者 George · [项目源码](https://github.com/zfw3842415/kernel-lab)
