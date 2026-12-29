import { useState } from 'react'
import {
  Act, Box, Caption, Chip, Commands, Dial, Dot, Lab, Legend, Path, Pick,
  Pop, Reset, Sheet, Txt, Wire, ink, mark, num, range, type Hue,
} from './shared'

export function dma(rate:number,batch:number){
  return {alerts:rate/batch,wait:num((batch-1)*1000/rate)}
}
export function Samples(){
  const [clock,setClock]=useState(0), [size,setSize]=useState(2)
  const rate=[1000,2000][clock], batch=[1,4,8,16][size]
  const {alerts,wait}=dma(rate,batch)
  const wave=range(32).map(i=>(i+1)%batch?'h9':'h3v-20h3v20h3').join('')
  return <Lab task="将采样率调到 2 kHz，再调整每批样本数。让每秒通知少于 150 次，首个样本最多等 8 ms。" result={alerts+' 次/秒 · 等 '+wait+' ms'}
    hue={mark(alerts<150&&wait<=8,'green','amber')}
    note={'假设 DMA 连续填满一批才通知一次。每批的第一个样本要再等 '+(batch-1)+' 个周期。这里只算攒批时间，未计中断和调度开销。'}
    controls={<>
      <Pick label="采样率" names={['1 kHz','2 kHz']} value={clock} set={setClock}/>
      <Pick label="每批样本数" names={['1','4','8','16']} value={size} set={setSize}/>
    </>}>
    <Sheet desc={'32 个样本分成 '+32/batch+' 批，每批末尾通知一次'} h={136}>
      <Txt x={4} y={27} align="start" c="blue" bold>采样</Txt>
      <Txt x={4} y={61} align="start" c="violet" bold mono>DMA</Txt>
      <Txt x={4} y={100} align="start" c="green" bold mono>IRQ</Txt>
      {range(32).map(i=><Box key={i} x={62+i*9} y={14} w={6} h={25} r={3} c="blue" solid/>)}
      <g key={batch}>
        {range(32/batch).map(i=><Pop key={i} delay={i*12}>
          <Box x={62+i*9*batch} y={49} w={9*batch-3} h={23} r={6} c="violet" edge/>
          {batch>1&&<Txt x={60.5+(i+.5)*9*batch} y={60} c="violet">{batch}</Txt>}
        </Pop>)}
        <path d={'M60 108'+wave} fill="none" stroke={ink('green')} strokeWidth={2} strokeLinejoin="round"/>
      </g>
      <Path d="M60 124H347l-6 -5m6 5l-6 5" c="blue" dots/>
    </Sheet>
    <Caption>从左到右共 32 个样本，历时 {32000/rate} ms。尖峰表示完成通知。</Caption>
  </Lab>
}

const slots=[
  ['灯 A','灯 B','灯 C','','屏 A','屏 B','屏 C','屏 D'],
  ['','','旋钮','滑杆','','','',''],
  ['整盘','分区 1','分区 2','','','','',''],
]
export function resolveDevice(row:number,minor:number){return slots[row][minor] || null}
export function DeviceTable(){
  const [row,setRow]=useState(0), [minor,setMinor]=useState(2)
  const target=resolveDevice(row,minor), major=[240,250,240][row]
  const labels=['字符 240','字符 250','块 240']
  return <Lab task="保留次设备号 2，只切换设备表。"
    result={(row===2?'b':'c')+' '+major+':'+minor+' → '+(target||'空槽')} hue={target?'green':'red'}
    note={target?'查找先区分字符或块设备，再用主、次设备号定位。这里所有条目都是虚构的登记记录，同一个次设备号在不同表的含义由相应驱动决定。':'所选编号在这张示意表中没有登记。即使文件系统里留着同号设备节点，名字也不能补齐缺失的驱动。'}
    controls={<>
      <Pick label="类型与主设备号" names={labels} value={row} set={setRow}/>
      <Dial label="次设备号" hi={7} value={minor} set={setMinor}/>
    </>}>
    <Sheet desc={'选中'+labels[row]+'，第 '+minor+' 列，'+(target||'未登记')} h={150}>
      <Box x={79+minor*35} y={3} w={33} h={142} r={15} c="blue"/>
      <Box x={1} y={31+row*40} w={357} h={36} c="blue"/>
      {range(8).map(i=><Txt x={95+i*35} y={15} key={i} c={mark(i===minor,'blue')} bold mono>{i}</Txt>)}
      {slots.map((v,j)=><g key={j}>
        <Txt x={37} y={49+j*40} c={mark(j===row,'blue')} bold>{labels[j]}</Txt>
        {v.map((name,i)=><Dot key={i} r={13} x={95+i*35} y={49+j*40}
          c={name?'green':i===minor&&j===row?'red':'idle'} label={name?'●':'–'}/>)}
      </g>)}
    </Sheet>
    <Legend items={[['green','已登记'],['idle','空槽'],['blue','所选行列']]}/>
  </Lab>
}

export function OpenOps(){
  const [kind,setKind]=useState(1), [online,setOnline]=useState(1)
  const files=['普通文件','字符设备','块设备']
  const fail=kind!==0 && online===0
  const op=['文件系统','字符驱动','块设备层'][kind]
  return <Lab task="先移除设备登记，再打开普通文件。" hue={fail?'red':'green'}
    result={fail?'open 失败':op+'承接读取'}
    note={fail?'设备节点的 inode 仍然存在。示例假设没有按需加载等补救手段，找不到有效后端就不能返回可用的描述符。':[
      '普通文件直接沿文件系统提供的操作表读取。这里把存储盘和实验用的两个设备分开，切换实验设备不会拔掉文件系统的后端盘。',
      '字符设备打开时先通过通用入口找 cdev，再把这个打开文件的操作表换成驱动提供的那一套。图中省略了驱动内部的可选分派。',
      '块特殊文件经通用块文件操作访问设备。它和字符设备的 cdev 查找走不同路径。'][kind]}
    controls={<>
      <Pick label="路径终点" names={files} value={kind} set={setKind}/>
      <Pick label="实验设备的登记" names={['缺失','可用']} value={online} set={setOnline}/>
    </>}>
    <Sheet desc={files[kind]+'经 '+op+(fail?' 打开失败':' 提供文件操作')} h={155}>
      {['普通 inode','字符入口','块入口'].map((label,i)=>{
        const y=25+i*52
        return <g key={label}>
          <Wire a={[68,77]} b={[112,y]} off={i!==kind} dots/>
          <Wire a={[200,y]} b={[253,y]} off={i!==kind} c={fail?'red':'green'} dots/>
          <Chip x={156} y={y} w={88} label={label} c={mark(i===kind,'blue')}/>
          <Chip x={304} y={y} w={100} label={i&&!online?'找不到设备':['文件系统','驱动 f_op','块设备层'][i]}
            c={i===kind?fail?'red':'green':'idle'} edge={i===kind}/>
        </g>
      })}
      <Chip x={35} y={77} w={66} label="open" small="VFS" mono/>
    </Sheet>
  </Lab>
}

export function charRead(queue:string,n:number,ended:boolean){
  const got=queue.slice(0,n)
  return {out:got|| (ended?'EOF':'EAGAIN'),rest:queue.slice(n)}
}
export function CharQueue(){
  const [queue,setQueue]=useState('ABC'), [out,setOut]=useState('等待读取')
  const [ended,setEnded]=useState(false), [n,setN]=useState(5), [next,setNext]=useState(3)
  function read(){
    const r=charRead(queue,n,ended)
    setQueue(r.rest)
    setOut(queue?r.out+' · '+r.out.length+' B':r.out)
  }
  function put(){
    setQueue(queue+range(3).map(i=>String.fromCharCode(65+(i+next)%26)).join(''))
    setNext(next+3)
  }
  function reset(){setQueue('ABC');setOut('等待读取');setEnded(false);setNext(3);setN(5)}
  return <Lab task="连续读两次，再结束输入并读第三次。" result={'上次读 · '+out}
    hue={out==='EAGAIN'?'amber':out==='EOF'?'violet':'green'}
    note="这是一个非阻塞字符流的约定。只要还有字节就先返回可读部分。队列空时，生产者仍在线就报告 EAGAIN，输入已结束才返回 0。"
    controls={<>
      <Dial label="每次请求" lo={1} hi={8} value={n} set={setN} unit=" B"/>
      <Commands label="控制字节流">
        <Act run={read} main>读一次</Act>
        <Act run={put} disabled={ended||queue.length>7}>送入 3 B</Act>
        <Act run={()=>setEnded(true)} disabled={ended}>结束输入</Act><Reset run={reset}/>
      </Commands>
    </>}>
    <Sheet desc={'队列内容 '+(queue||'空')+'，'+(ended?'输入已结束':'生产者在线')} h={112}>
      <Txt x={11} y={13} align="start" bold c="blue">队首</Txt>
      <Txt x={348} y={13} align="end" c={ended?'amber':'green'}>{ended?'输入已结束':'仍可写入'}</Txt>
      {range(10).map(i=><Box key={i} x={11+34*i} y={35} w={31} h={36} dash edge c="idle"/>)}
      {queue.split('').map((s,i)=><Chip key={next-queue.length+i} x={26+34*i} y={53}
        w={31} label={s} h={36} mono edge c={mark(i<n,'green','blue')}/>)}
      <Box x={11} y={79} h={5} w={34*n-3} solid c="blue"/>
      <Txt x={11} y={99} c="blue" align="start">请求 {n} B</Txt>
      <Txt x={348} y={99} align="end" c="green">可取 {Math.min(n,queue.length)} B</Txt>
    </Sheet>
  </Lab>
}

export function pairBio(gap:number,limitKiB:number,sameOp:boolean){
  const reason=!sameOp?'读写方向不同':gap!==0?'扇区不连续':limitKiB<8?'超出请求上限':'满足合并条件'
  return {reason,merge:sameOp&&gap===0&&limitKiB>=8}
}
export function Bio(){
  const [gap,setGap]=useState(2), [op,setOp]=useState(0), [limit,setLimit]=useState(1)
  const {reason,merge}=pairBio(gap,limit?8:4,!op)
  const end=16+gap
  return <Lab task="让两个 4 KiB 的 BIO 进入同一条请求。" result={reason+' · '+(merge?1:2)+' 条'} hue={merge?'green':'amber'}
    note="每格代表一个 512 B 扇区。假设两次提交到达同一待合并队列，其他限制均满足。真实调度时机、设备边界和段数限制都可能让连续请求保持分离。"
    controls={<>
      <Dial label="两段间隔" value={gap} hi={4} unit=" 扇区" set={setGap}/>
      <Pick label="第二个 BIO" value={op} names={['读','写']} set={setOp}/>
      <Pick label="单请求上限" value={limit} names={['4 KiB','8 KiB']} set={setLimit}/>
    </>}>
    <Sheet desc={'第 0 至 7 扇区读，第 '+(8+gap)+' 至 '+(end-1)+' 扇区'+(op?'写':'读')+'，'+reason} h={139}>
      <Txt x={76} y={14} c="blue" bold>读 0–7</Txt>
      <Txt x={12+16.8*(12+gap)} y={14} c="violet" bold>{op?'写':'读'} {8+gap}–{end-1}</Txt>
      {range(20).map(i=><Box x={12+16.8*i} key={i} y={29} w={14} h={27} r={4} c={i<8?'blue':i>=8+gap&&i<end?'violet':'idle'} edge={i<8||i>=8+gap&&i<end}/>)}
      <Wire a={[78,59]} b={[merge?156:93,95]} dots vertical/>
      <Wire a={[12+16.8*(12+gap),59]} b={[merge?204:267,95]} dots vertical c="violet"/>
      <Chip x={merge?180:93} y={114} w={merge?246:141} label={merge?'读 8 KiB · 0–15':'读 4 KiB'} c={merge?'green':'blue'} edge/>
      {!merge&&<Chip x={267} y={114} w={141} label={op?'写 4 KiB':'读 4 KiB'} c="violet" edge/>}
    </Sheet>
  </Lab>
}

const hex=(n:number)=>'0x'+n.toString(16).toUpperCase().padStart(2,'0')
export function reserve(start:number,length:number){
  const end=start+length-1
  const overlap=Math.max(0,Math.min(95,end)-Math.max(32,start)+1)
  return {end,overlap,inside:start>=0&&end<128}
}
export function Resources(){
  const [at,setAt]=useState(95), [length,setLength]=useState(16)
  const {end,overlap,inside}=reserve(at,length)
  const c:Hue=!inside?'amber':overlap?'red':'green'
  return <Lab task="只移动一个字节，消除边界冲突。"
    result={!inside?'超出父窗口':overlap?'重合 '+overlap+' B':'可申请 '+length+' B'} hue={c}
    note={'父窗口可用偏移为 0x00 到 0x7F。申请区间包含两端，末址为 '+hex(at)+' + '+length+' − 1 = '+hex(end)+'。取得独占资源和把它映射到内核地址空间是两步。'}
    controls={<>
      <Dial label="申请起点" hi={127} value={at} set={setAt} format={hex}/>
      <Dial label="申请长度" lo={1} hi={32} unit=" B" value={length} set={setLength}/>
      <Commands label="精调起点">
        <Act run={()=>setAt(at-1)} disabled={at===0}>起点 −1 B</Act>
        <Act main run={()=>setAt(at+1)} disabled={at===127}>起点 +1 B</Act>
        <Reset run={()=>{setAt(95);setLength(16)}}/>
      </Commands>
    </>}>
    <Sheet desc={'固定占用 0x20 至 0x5F，申请 '+hex(at)+' 至 '+hex(end)} h={142}>
      <Box x={20} y={29} w={256} h={87} edge dash/>
      <Box x={276} y={29} w={64} h={87} dash edge c="amber"/>
      <Txt x={308} y={48} c="amber" bold>越界</Txt>
      <Box x={84} y={35} w={128} h={27} c="violet" edge/>
      <Txt x={148} y={49} c="violet" bold mono>0x20…0x5F</Txt>
      <Box x={20+at*2} y={73} w={2*length} h={31} r={4} c={c} edge/>
      {overlap>0&&<Pop><Box x={20+Math.max(at,32)*2} y={60} w={2*overlap} h={29} solid c="red" r={1}/></Pop>}
      {[0,32,96,127].map(v=><Txt x={21+2*v} key={v} y={12} c="idle" mono>{hex(v)}</Txt>)}
      <Txt x={Math.min(290,Math.max(70,20+2*at+length))} y={131} c={c} mono bold>{hex(at)}…{hex(end)}</Txt>
    </Sheet>
    <Legend items={[['violet','已占用'],[c,'本次申请']]}/>
  </Lab>
}

export function probe(hasDriver:boolean,clock:boolean){
  return !hasDriver?'无匹配':!clock?'延后探测':'已绑定'
}
export function Usb(){
  const [driver,setDriver]=useState(1), [ready,setReady]=useState(0)
  const r=probe(!!driver,!!ready)
  const c:Hue=!driver?'red':!ready?'amber':'green'
  return <Lab task="分别模拟没有匹配项和驱动主动延期。" result={'音频 · '+r} hue={c}
    note={!driver?'接口 1 出现在总线上，但没有可匹配的驱动。单独让时钟就绪不会增加候选。':!ready?'驱动已经匹配，但依赖的时钟尚未就绪。假设 probe 返回 -EPROBE_DEFER，内核可以在依赖就绪后重试。':'图中假定已触发重试且驱动初始化成功。两个接口可以独立绑定，键盘从始至终都能工作。'}
    controls={<>
      <Pick label="音频驱动" names={['未注册','已注册']} value={driver} set={setDriver}/>
      <Pick label="外部时钟" names={['缺失','就绪']} value={ready} set={setReady}/>
    </>}>
    <Sheet desc={'键盘已绑定，音频'+r} h={171}>
      <Wire a={[76,72]} b={[129,29]} c="blue"/>
      <Wire a={[76,72]} b={[129,107]} c="blue"/>
      <Wire a={[209,29]} b={[258,29]} c="green" dots/>
      <Wire a={[209,107]} b={[258,107]} c={c} off={!driver} dots/>
      <Path d="M207 153H305V132" c={ready?'green':'amber'} off={!driver}/>
      <Chip x={41} y={72} w={74} label="USB" small="复合设备"/>
      <Chip x={168} y={29} w={82} label="键盘" small="接口 0"/>
      <Chip x={168} y={107} w={82} label="音频" small="接口 1"/>
      <Chip x={305} y={29} w={101} label="HID" c="green" small="已绑定" edge/>
      <Chip x={305} y={107} w={101} label={driver?'probe':'无候选'} c={c} small={r} edge/>
      <Chip x={168} y={153} w={85} label={ready?'时钟就绪':'等待时钟'} c={ready?'green':'amber'}/>
    </Sheet>
  </Lab>
}
