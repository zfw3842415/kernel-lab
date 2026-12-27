import { useState } from 'react'
import {
  Act, Box, Caption, Chip, Commands, Dial, Dot, Lab, Legend, Path, Pick,
  Pop, Reset, Sheet, Txt, Wire, mark, range, type Hue,
} from './shared'

export function mountStats(second:boolean,bind:boolean){
  return {instances:1+Number(second),mounts:1+Number(second)+Number(bind)}
}
export function Mounts(){
  const [second,setSecond]=useState(0), [bind,setBind]=useState(1)
  const {instances,mounts}=mountStats(!!second,!!bind)
  return <Lab task="用同一种类型造出 2 个实例、3 个挂载。" result={'1 类型 · '+instances+' 实例 · '+mounts+' 挂载'}
    hue={mark(instances===2&&mounts===3,'green','blue')}
    note="只统计图中的 tmpfs。另建 tmpfs 会得到独立的文件树。把 /work 的子目录绑定到 /mirror 则只增加一个可见入口，改动仍会落到树 A 上。"
    controls={<>
      <Pick label="第二个 tmpfs" names={['不创建','挂到 /log']} value={second} set={setSecond}/>
      <Pick label="/work/cache" names={['原地使用','绑定到 /mirror']} value={bind} set={setBind}/>
    </>}>
    <Sheet desc={'tmpfs 有 '+instances+' 个独立实例及 '+mounts+' 个挂载'} h={156}>
      <Wire a={[80,78]} b={[139,48]} dots/>
      <Wire a={[80,78]} b={[139,129]} dots off={!second}/>
      <Wire a={[213,48]} b={[259,25]} c="green"/>
      <Wire a={[213,48]} b={[259,77]} c="violet" off={!bind}/>
      <Wire a={[213,129]} b={[259,129]} c="green" off={!second}/>
      <Chip x={42} y={78} w={77} label="tmpfs" small="注册类型"/>
      <Chip x={176} y={48} w={75} label="树 A" small="实例 1"/>
      <Chip x={176} y={129} w={75} label="树 B" c={mark(!!second,'blue')} small={second?'实例 2':'未创建'} dash={!second} edge={!second}/>
      <Chip x={307} y={25} w={96} label="/work" mono c="green"/>
      <Chip x={307} y={77} w={96} label="/mirror" c={mark(!!bind,'violet')} mono edge={!!bind}/>
      <Chip x={307} y={129} w={96} label="/log" c={mark(!!second)} mono/>
    </Sheet>
    <Legend items={[['green','普通挂载'],['violet','绑定挂载'],['idle','未启用']]}/>
  </Lab>
}

export function linkLifetime(a:boolean,b:boolean,fd:boolean){
  const nlink=Number(a)+Number(b)
  return {nlink,held:nlink>0||fd,follow:a}
}
export function Names(){
  const [a,setA]=useState(true),[b,setB]=useState(true),[fd,setFd]=useState(true)
  const {nlink,held,follow}=linkLifetime(a,b,fd)
  const col:Hue=held?nlink?'green':'amber':'idle'
  return <Lab task="删除两个名字，保留打开文件，最后关闭它。" result={'链接数 '+nlink+' · '+(held?'对象仍在':'可回收')} hue={col}
    note={!held?'假设没有其他句柄和映射。文件失去最后一个名字和打开引用后，文件系统可以安排回收。指向 a 的符号链接本身仍可存在。':!a?'符号链接保存的是路径 a。即使 b 或打开文件仍能接触同一对象，跟随 s 也已无法找到 a。':'a、b 是指向同一 inode 的硬链接。符号链接 s 只记录 a 这个名字。打开文件可以维持对象寿命，却不记入硬链接数。'}
    controls={<Commands label="修改名字和引用">
      <Act run={()=>setA(false)} disabled={!a} main>移除 a</Act>
      <Act run={()=>setB(false)} disabled={!b}>移除 b</Act>
      <Act run={()=>setFd(false)} disabled={!fd}>关闭 fd</Act>
      <Reset run={()=>{setA(true);setB(true);setFd(true)}}/>
    </Commands>}>
    <Sheet desc={'符号链接 s '+(follow?'可达':'悬空')+'，硬链接 '+nlink+'，打开文件 '+Number(fd)} h={161}>
      <Wire a={[94,29]} b={[131,29]} c={follow?'violet':'red'} dots/>
      <Wire a={[170,29]} b={[243,76]} off={!a} dots/>
      <Wire a={[170,87]} b={[243,76]} off={!b} dots/>
      <Path d="M168 137H300V102" off={!fd} c="green" dots/>
      <Chip x={49} y={29} w={91} label="s → a" small={follow?'可跟随':'已悬空'} c={follow?'violet':'red'}/>
      <Dot x={151} y={29} r={19} label={a?'a':'×'} c={mark(a,'blue')}/>
      <Dot x={151} y={87} r={19} label={b?'b':'×'} c={mark(b,'blue')}/>
      <Chip x={106} y={137} w={125} label={fd?'fd 7 · 打开':'fd 7 · 已关'} c={mark(fd)}/>
      <Chip x={299} y={76} w={111} label="inode 67" small={held?'正文“夏”':'可回收'} c={col} mono edge/>
    </Sheet>
  </Lab>
}

const text='ABCDEFGHIJ'
type FdState={shared:number;single:number;message:string}
const start:FdState={shared:0,single:0,message:'尚未读取'}
export function nextOffset(state:FdState,fd:3|4|5|'pread',n:number){
  const slot=fd===4?'single':'shared'
  const at=fd==='pread'?1:state[slot]
  const bytes=text.slice(at,at+n)
  return {...state,[slot]:fd==='pread'?state[slot]:at+bytes.length,
    message:(fd==='pread'?'pread':'fd '+fd)+' → '+(bytes||'EOF')}
}
export function Offsets(){
  const [state,setState]=useState(start),[n,setN]=useState(2)
  const read=(fd:3|4|5|'pread')=>setState(v=>nextOffset(v,fd,n))
  return <Lab task="先读 fd 3，再读副本 5，最后读另一打开文件 4。" result={state.message}
    note="两条带状图表示同一正文的两个读位置。3 与 5 共用打开文件 F，4 单独使用 G。pread 固定从偏移 1 开始，读完保留 F 的原位置。"
    controls={<>
      <Dial label="读取长度" lo={1} hi={5} value={n} unit=" B" set={setN}/>
      <Commands label="读取同一文件">
        <Act main run={()=>read(3)}>读 3</Act><Act run={()=>read(5)}>读 5</Act><Act run={()=>read(4)}>读 4</Act>
        <Act run={()=>read('pread')}>pread 3</Act><Reset run={()=>{setState(start);setN(2)}}/>
      </Commands>
    </>}>
    <Sheet desc={'fd 3 和 5 的偏移 '+state.shared+'，fd 4 的偏移 '+state.single} h={157}>
      {[state.shared,state.single].map((pos,i)=>{
        const c=i?'violet':'blue'
        const y=47+i*78
        return <g key={i}>
          <Txt x={5} y={y-29} align="start" c={c} bold>{i?'G · fd 4':'F · fd 3、5'}</Txt>
          <Txt x={353} y={y-29} align="end" c={c} bold>偏移 {pos}</Txt>
          {range(10).map(j=><g key={j}>
            <Box x={11+j*34} y={y-13} w={31} h={28} c={j<pos?c:'idle'}/>
            <Txt x={26+j*34} y={y} mono c={j<pos?c:'idle'}>{text[j]}</Txt>
          </g>)}
          <Box x={7+pos*34} y={y-16} h={34} w={4} c={c} solid/>
        </g>
      })}
    </Sheet>
  </Lab>
}

export function pathTarget(dirfd:boolean,mounted:boolean,search:boolean){
  if(dirfd&&!search)return 'EACCES'
  return dirfd?mounted?'新树的 q':'原树的 q':'家目录的 q'
}
export function PathWalk(){
  const [from,setFrom]=useState(1),[mount,setMount]=useState(1),[allow,setAllow]=useState(1)
  const result=pathTarget(!!from,!!mount,!!allow)
  const denied=result==='EACCES', active=!from?0:denied?-1:mount?1:2
  return <Lab task="打开相对路径 log/q，比较工作目录和目录描述符。" result={result} hue={denied?'red':'green'}
    note={denied?'虽然已经持有 /srv 的目录描述符，向下查找仍须满足目录搜索权限。假定没有绕过它的特权。':!from?'从 /home 开始查找，/srv 下的挂载和权限都不在这条路径上。':mount?'查找到 /srv/log 时跨过挂载点，下一分量在新树里查找。旧目录项仍在，沿当前路径不可见。':'未覆盖 /srv/log，最后一个路径分量在原目录的文件系统内查找。假设其他权限均满足。'}
    controls={<>
      <Pick label="openat 起点" names={['工作目录','dirfd 6']} value={from} set={setFrom}/>
      <Pick label="/srv/log 上方" names={['无挂载','有新树']} value={mount} set={setMount}/>
      <Pick label="可否搜索 /srv" names={['拒绝','允许']} value={allow} set={setAllow}/>
    </>}>
    <Sheet desc={'查找 log/q，起点 '+(from?'/srv':'/home')+'，结果 '+result} h={156}>
      <Chip x={50} y={27} w={93} label="/home" small="工作目录" c={mark(!from,'blue')}/>
      <Chip x={50} y={105} w={93} label="/srv" small="dirfd 6" c={denied?'red':mark(!!from,'blue')}/>
      <Wire a={[97,27]} b={[142,27]} off={!!from} dots/>
      <Wire a={[97,105]} b={[142,105]} off={!from} c={denied?'red':'blue'} dots/>
      <Chip x={173} y={27} w={63} label="log" mono c={mark(!from,'blue')}/>
      <Chip x={173} y={105} w={63} label={denied?'拒绝':'log'} mono c={denied?'red':mark(!!from,'blue')}/>
      {['家目录','新树','原树'].map((name,i)=><g key={i}>
        <Wire a={[205,i?105:27]} b={[251,27+51*i]} c={mark(i===active)} dots/>
        <Chip x={303} y={27+51*i} w={104} label={name+' / q'} c={mark(i===active)} edge={i===active}/>
      </g>)}
    </Sheet>
  </Lab>
}

type Cache={resident:number[];ptes:number[];io:number;faults:number;message:string}
const cold:Cache={resident:[],ptes:[],io:0,faults:0,message:'缓存为空'}
export function touch(s:Cache,page:number,map:boolean):Cache {
  const hit=s.resident.includes(page), mapped=s.ptes.includes(page), fault=map&&!mapped
  return {
    resident:hit?s.resident:[...s.resident,page],
    ptes:fault?[...s.ptes,page]:s.ptes,
    io:s.io+Number(!hit),faults:s.faults+Number(fault),
    message:'页 '+page+' · '+(map?fault?'缺页，':'有映射，':'')+(map&&mapped?'直接访问':hit?'缓存命中':'读盘'),
  }
}
export function PageCache(){
  const [cache,setCache]=useState(cold), [page,setPage]=useState(1)
  return <Lab task="先普通读，再连续访问同一页映射两次。" result={cache.message} hue="green"
    note="假设页面起初未缓存，映射已经建立，各页独立按需装入，无预读或回收。普通读会填充页缓存，第一次经映射访问仍可能需要缺页处理来建立页表项。"
    controls={<>
      <Pick label="页号" names={['0','1','2','3']} value={page} set={setPage}/>
      <Commands label="选择访问方式">
        <Act main run={()=>setCache(v=>touch(v,page,false))}>普通读</Act>
        <Act run={()=>setCache(v=>touch(v,page,true))}>访问映射</Act>
        <Reset run={()=>{setCache(cold);setPage(1)}}/>
      </Commands>
    </>}>
    <Sheet desc={'常驻页 '+(cache.resident.join('、')||'无')+'，已映射页 '+(cache.ptes.join('、')||'无')} h={159}>
      <Box x={86+page*68} y={3} w={64} h={152} edge c="blue"/>
      {['页表项','页缓存','磁盘'].map((name,i)=><Txt x={42} y={26+53*i} key={name} bold>{name}</Txt>)}
      {range(4).map(i=>{
        const x=118+i*68, pte=cache.ptes.includes(i), res=cache.resident.includes(i)
        return <g key={i}>
          <Wire a={[x,115]} b={[x,95]} c={mark(res,'blue')} vertical/>
          <Wire a={[x,63]} b={[x,42]} c={mark(pte,'green')} vertical/>
          <Pop key={'pte'+pte}><Chip x={x} y={26} w={55} label={pte?'有效':'缺席'} c={mark(pte)}/></Pop>
          <Pop key={'res'+res}><Chip x={x} y={79} w={55} label={res?'常驻':'空'} c={mark(res,'blue')}/></Pop>
          <Chip x={x} y={132} w={55} label={'页 '+i} c="violet"/>
        </g>
      })}
    </Sheet>
    <Caption>累计设备读取 {cache.io} 次，文件映射缺页 {cache.faults} 次。</Caption>
  </Lab>
}
