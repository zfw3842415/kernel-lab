import type {Tone} from './site'
import {chapterId} from './course'

export type LabId='scheduler'|'buddy'|'vm'|'vfs'|'tcp'|'napi'|'trace'|'uring'|'pressure'|'observe'
export type Goal={id:string;name:string;prompt:string;hint:string;lesson:string}
export type Lab={id:LabId;modern?:boolean;name:string;short:string;tone:Tone;headline:string;description:string;label:string;links:[string,string][];goals:Goal[]}
const goal=(id:string,name:string,prompt:string,hint:string,lesson:string):Goal=>({id,name,prompt,hint,lesson})
export const labs:Lab[]=[
  {id:'scheduler',name:'CPU 调度',short:'调度',tone:'blue',label:'EEVDF',headline:'下一个时间片属于谁？',description:'调整三个任务的权重和请求时长，对比虚拟时间、调度资格和截止时间。',links:[['EEVDF 文档','https://docs.kernel.org/scheduler/sched-eevdf.html'],['公平调度类源码','https://github.com/torvalds/linux/blob/v7.4/kernel/sched/fair.c']],goals:[
    goal('priority','缩短响应时间','让 C 的首次请求最短，观察它第一个获得 CPU。','把 C 的请求改成 1 ms，另外两项设置为 3 ms 或更长，重跑一次。','2.6'),
    goal('weight','按权重分时','把 B 的权重调到 A 的两倍，观察 24 ms 后两者得到的 CPU 时间。','选用同样的请求时长，令 A 和 C 权重为 1，B 权重为 2，再运行到 24 ms。','2.5'),
    goal('eligible','验证调度资格','找出一次截止时间较早，却因提前用完份额而暂时落选的任务。','三个权重均为 1，A 请求 1 ms，B、C 请求 5 ms，先让 A 运行。','2.1'),
  ]},
  {id:'buddy',name:'伙伴分配器',short:'分配',tone:'green',label:'Buddy',headline:'空闲页够，为什么分配失败？',description:'在 32 个页框中分配、释放和合并。观察块的地址对齐如何影响大块分配。',links:[['物理内存','https://docs.kernel.org/mm/physical_memory.html'],['页分配器源码','https://github.com/torvalds/linux/blob/v7.4/mm/page_alloc.c']],goals:[
    goal('split','拆出两页','从一块空闲内存中分配两个连续页，找出其伙伴。','初始阶数为 5，申请 order 1，沿左侧拆分四次。','3.5'),
    goal('fragment','制造外部碎片','在还有 16 个空闲页时，让 8 页的连续分配失败。','试用“交错占用”预设，再申请 order 3。','3.2'),
    goal('merge','还原一整块','释放已分配块，让空闲链表中只剩一个 order 5 块。','在图上选择一个已占用块并释放。两个同阶、空闲、互为伙伴的块才能合并。','3.5'),
  ]},
  {id:'vm',name:'虚拟地址翻译',short:'地址',tone:'violet',label:'MMU',headline:'一次读写怎样找到物理页？',description:'拆分 48 位用户地址，跟踪四级页表，触发首次缺页、TLB 命中和写时复制。',links:[['页表层次','https://docs.kernel.org/mm/page_tables.html'],['内存概念','https://docs.kernel.org/admin-guide/mm/concepts.html']],goals:[
    goal('miss','首次访问','读取一个已分配虚拟区域中尚未驻留的页，查看缺页后重新执行的指令。','在进程 P 中读取初始地址，按“访问”。','4.10'),
    goal('tlb','命中 TLB','连续访问同一进程、同一个页中的两个不同字节。','第一次读取后只修改最低的 12 位偏移，再读一次。','3.7'),
    goal('cow','触发写时复制','让两个进程先共享同一物理页，再写入子进程，检查两个物理页号。','先由 P 读入一页，执行 fork，切换到子进程 Q，选择写入并访问原地址。','4.7'),
  ]},
  {id:'vfs',name:'文件写回',short:'写回',tone:'amber',label:'VFS',headline:'返回成功，文件就安全了吗？',description:'让文件内容从页缓存走向存储，比较 write、fsync、rename 和目录同步。',links:[['VFS 文档','https://docs.kernel.org/filesystems/vfs.html'],['fsync(2)','https://man7.org/linux/man-pages/man2/fsync.2.html']],goals:[
    goal('volatile','看见脏页','写入临时文件，在没有执行同步时读取它。','先 write，再 read，比较进程看到的内容与设备上的记录。','16.4'),
    goal('rename','检查目录项','同步临时文件后把它改名，模拟此时掉电会留下的旧目录项。','执行 write、文件 fsync、rename，然后在目录同步前模拟断电。','17.14'),
    goal('durable','保留新版本','让替换后的新数据和新名字一起经受本模型中的断电。','按顺序写入、同步文件、改名、同步父目录，最后模拟断电。','17.15'),
  ]},
  {id:'tcp',name:'TCP 可靠传输',short:'传输',tone:'red',label:'TCP',headline:'缺一段数据，接收端会确认到哪里？',description:'跟踪序列号，丢弃报文段，再用重传填补接收队列中的空洞。',links:[['TCP 规范 RFC 9293','https://www.rfc-editor.org/rfc/rfc9293.html'],['重传超时 RFC 6298','https://www.rfc-editor.org/rfc/rfc6298.html']],goals:[
    goal('open','建立连接','让两端完成三次握手，找到首个数据字节的序列号。','逐次推进三条报文，SYN 自身占用一个序列号。','12.3'),
    goal('gap','观察累计确认','让第二段丢失，再观察后续数据到达时接收端的 ACK。','选中丢弃第 2 段，完成握手，发送至少 3 段。','12.9'),
    goal('recover','填补空洞','在丢包场景下触发一次超时重传，让全部数据得到确认。','保持丢弃第 2 段，发送完第 4 段，继续推进到重传和确认。','12.6'),
  ]},
  {id:'napi',name:'网卡收包',short:'收包',tone:'green',label:'NAPI',headline:'一轮轮询可以处理多少个包？',description:'调节到达量和接收预算，追踪中断、NAPI 轮询、积压和丢包。',links:[['NAPI 文档','https://docs.kernel.org/networking/napi.html'],['网络核心源码','https://github.com/torvalds/linux/blob/v7.4/net/core/dev.c']],goals:[
    goal('interrupt','触发中断','向空的接收环注入一批包，记录真正触发的中断次数。','一次注入多个包，观察中断状态和待处理数。','14.1'),
    goal('budget','用尽预算','让一次轮询处理整份预算，仍有包留在接收环里。','注入 8 个包后用预算 3 轮询一次。','12.7'),
    goal('finish','重新开启中断','处理完积压并完成轮询，把收包交还给下一次中断。','反复轮询直至工作量小于预算。如果恰好等于预算，再轮询一次。','14.2'),
  ]},
  {id:'trace',name:'追踪一次 read()',short:'追踪',tone:'blue',label:'Trace',headline:'read() 的时间花在哪里？',description:'在 CPU、线程和设备时间线上对照页缓存命中和存储等待，读取本地跟踪样本。',links:[['ftrace 文档','https://docs.kernel.org/trace/ftrace.html'],['read(2)','https://man7.org/linux/man-pages/man2/read.2.html']],goals:[
    goal('hit','缓存命中','选择热缓存，找到 read 返回的时刻。','在事件栏切到最后一项，检查是否出现块请求。','13.3'),
    goal('disk','定位等待','在冷缓存场景中找出读线程离开 CPU 等待设备的区间。','切换冷缓存，选中时间线上的阻塞区间。','6.5'),
    goal('ready','排队到运行','找出设备完成后，被唤醒的读线程还在等待 CPU 的区间。','比较唤醒事件和调度切入事件之间的时间。','2.2'),
  ]},
  {id:'uring',modern:true,name:'异步读写',short:'异步 I/O',tone:'violet',label:'io_uring',headline:'先提交的请求一定先返回吗？',description:'在提交环与完成环之间移动请求，跟踪批量提交、乱序完成和队列回绕。',links:[
    ['io_uring(7)','https://man7.org/linux/man-pages/man7/io_uring.7.html'],
    ['提交入口','https://github.com/torvalds/linux/blob/v7.4/io_uring/io_uring.c#L2849'],
    ['提交项 SQE','https://github.com/torvalds/linux/blob/v7.4/include/uapi/linux/io_uring.h#L32'],
    ['完成项 CQE','https://github.com/torvalds/linux/blob/v7.4/include/uapi/linux/io_uring.h#L501']
  ],goals:[
    goal('batch','批量提交','把三个独立的读请求一次提交给内核。','点击“提交 3 项”，观察提交环的头和尾。','13.2'),
    goal('order','乱序完成','让后提交的读先完成，用编号找回结果。','提交初始三个请求，在执行中选择 #2 或 #3。','8.5'),
    goal('wrap','复用槽位','取回部分结果，再准备新请求，直到 SQ 尾回到用过的槽位。','提交前三项，完成并取回第一个请求，再连续点两次“准备读取”。','6.1'),
  ]},
  {id:'pressure',modern:true,name:'资源压力',short:'资源压力',tone:'amber',label:'PSI',headline:'线程等得一样久，应用停多久？',description:'调整两条线程的等待区间，比较 I/O 停顿时间和线程各自的等待时间。',links:[
    ['PSI 统计口径','https://docs.kernel.org/accounting/psi.html'],
    ['cgroup v2','https://docs.kernel.org/admin-guide/cgroup-v2.html'],
    ['内核状态判断','https://github.com/torvalds/linux/blob/v7.4/kernel/sched/psi.c#L243'],
    ['导出压力指标','https://github.com/torvalds/linux/blob/v7.4/kernel/sched/psi.c#L1246']
  ],goals:[
    goal('separate','交错等待','让 A、B 每条各等四格，合计 800 ms，同时让 full 为零。','使两行的等待格互不重叠，另一行保持可运行。可以从“交错等待”示例开始。','10.1'),
    goal('together','同时停顿','总等待仍为 800 ms，让两条线程同时停顿 400 ms。','选择“同时等待”，比较 some 和 full。','18.9'),
    goal('idle','排除休眠','让一条线程休眠，另一条等待 I/O，观察 full 指标。','切到“休眠”后编辑对应格子，或点击“一条休眠”。','2.3'),
  ]},
  {id:'observe',modern:true,name:'延迟分布',short:'延迟分布',tone:'blue',label:'eBPF',headline:'线程换了 CPU，还能算出延迟吗？',description:'用合成事件模拟跟踪点与 eBPF 映射，比较单核计数和合并后的长尾分布。',links:[
    ['Tracepoints','https://docs.kernel.org/trace/tracepoints.html'],
    ['BPF 数组映射','https://docs.kernel.org/bpf/map_array.html'],
    ['调用与返回事件','https://github.com/torvalds/linux/blob/v7.4/include/trace/events/syscalls.h#L18'],
    ['读取每 CPU 数组','https://github.com/torvalds/linux/blob/v7.4/kernel/bpf/arraymap.c#L339']
  ],goals:[
    goal('pair','跨核配对','观察一次读在不同 CPU 进入和返回，判断该给哪一侧计数。','推进到第 3 对事件，比较起点与终点的线程号和 CPU。','13.1'),
    goal('merge','合并计数','统计全部样本，先看一个 CPU，再切回合并视图。','点“统计全部”，选择 CPU 0 或 CPU 1，再选“合并”。','5.1'),
    goal('tail','定位长尾','找出耗时达到 128 μs 的慢调用。','统计全部事件，在合并视图中点击下界为 128 的桶。','19.1'),
  ]},
]
export const labMap=new Map<string,Lab>(labs.map(l=>[l.id,l]))
export const goals=labs.flatMap(lab=>lab.goals.map(g=>({...g,lab,key:lab.id+'/'+g.id})))
export const byGoal=new Map(goals.map(g=>[g.key,g]))
const match:Record<string,LabId>={'1':'trace','2':'scheduler','3':'buddy','4':'vm','5':'trace','6':'napi','7':'trace','8':'vfs','9':'vfs','10':'pressure','11':'vfs','12':'tcp','13':'uring','14':'napi','15':'scheduler','16':'vfs','17':'vfs','18':'pressure','19':'observe',A:'vm',B:'trace',C:'buddy',D:'scheduler',E:'vm',F:'trace'}
export function relatedLab(id:string){return goals.find(g=>g.lesson===id)??goals.find(g=>g.lab.id===match[chapterId(id)])!}
