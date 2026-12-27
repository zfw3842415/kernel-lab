import { useState } from 'react'
import {
  Act, Box, Caption, Chip, Commands, Dial, Dot, Lab, Legend, Path, Pick, Pop,
  Reset, Sheet, Txt, Wire, mark, type Hue,
} from './shared'

const tasks=[{name:'终端',host:731,local:11},{name:'工具',host:758,local:28}]
export function self(caller:number,view:number){
  return view===0?tasks[caller].local:tasks[caller].host
}
export function Who(){
  const [caller,setCaller]=useState(0), [view,setView]=useState(0)
  const pid=self(caller,view)
  return <Lab task="固定访问者，切换 procfs 所属的 PID 命名空间。"
    result={'self → '+pid}
    note="图中两个进程都属于同一个子 PID 命名空间，并可从父空间编号。假设它们能分别访问这两份 procfs。切换访问者或目录所属的命名空间，路径解析结果都可能改变。"
    controls={<>
      <Pick label="谁打开 /proc/self" names={['终端进程','命令行工具']} value={caller} set={setCaller}/>
      <Pick label="这份 procfs 对应" names={['子空间','父空间']} value={view} set={setView}/>
    </>}>
    <Sheet desc={tasks[caller].name+'的 self 在'+(view?'父':'子')+'空间解析为 '+pid} h={160}>
      <Box x={7} y={6} h={148} w={224} c={mark(!!view,'violet')} edge/>
      <Box x={17} y={32} h={112} w={144} c={mark(!view,'blue')} edge/>
      <Txt x={119} y={18} c={mark(!!view,'violet')} bold>父 PID 空间</Txt>
      <Txt x={89} y={45} c={mark(!view,'blue')} bold>子 PID 空间</Txt>
      {tasks.map(({name,local,host},i)=>{
        const y=76+i*45
        return <g key={name}>
          <Txt x={46} y={y} c={mark(i===caller,'green')} bold>{name}</Txt>
          <Wire a={[126,y]} b={[174,y]} c="idle"/>
          <Dot x={108} y={y} label={local} r={18} c={mark(caller===i&&!view,'blue')}/>
          <Dot x={193} y={y} label={host} r={19} c={mark(caller===i&&!!view,'violet')}/>
        </g>
      })}
      {view?<Wire a={[215,76+caller*45]} b={[260,91]} c="violet" dots/>:
        <Path d={caller?'M108 139V145H244V99H260':'M108 58V53H244V83H260'} c="blue" dots/>}
      <Chip x={307} y={91} w={95} label="self" small={'PID '+pid} c={view?'violet':'blue'} edge/>
    </Sheet>
  </Lab>
}

const records=['A1↵','B2789↵','C3↵']
const row=records.join('')
export function fragment(pos:number,length:number){
  const bytes=row.slice(pos,pos+length)
  return {str:bytes||'EOF',end:pos+bytes.length}
}
export function Sequence(){
  const [n,setN]=useState(5),[pos,setPos]=useState(0),[last,setLast]=useState('')
  function read(){
    const r=fragment(pos,n)
    setPos(r.end);setLast(r.str)
  }
  const take=Math.min(n,row.length-pos)
  return <Lab task="让一次读取跨过换行，再拼出完整记录。" result={last?'上次返回 '+last:'待读 '+row.length+' B'}
    note={'↵ 表示一个换行字节。这里固定三条记录，按需生成连续字节流。下一次从字节 '+pos+' 开始，无须让迭代器按用户缓冲区长度分割原始记录。'}
    controls={<>
      <Dial label="本次最多读取" lo={1} hi={7} unit=" B" value={n} set={setN}/>
      <Commands label="读取格式化记录">
        <Act main run={read}>读一次</Act><Reset run={()=>{setN(5);setLast('');setPos(0)}}/>
      </Commands>
    </>}>
    <Sheet desc={'三条记录共 '+row.length+' 字节，已返回 '+pos+' 字节，下次可取 '+take+' 字节'} h={129}>
      {records.map((s,i)=>{
        const start=records.slice(0,i).join('').length
        const col:Hue=(['blue','violet','green'] as const)[i]
        return <g key={s}>
          <Box x={7+start*29} y={4} w={29*s.length-3} h={29} c={col}/>
          <Txt x={5+(start+s.length/2)*29} y={19} c={col} bold>记录 {i}</Txt>
        </g>
      })}
      {row.split('').map((ch,i)=><g key={i}>
        <Box x={7+i*29} y={45} w={26} h={32} c={i<pos?'idle':i<pos+take?'blue':'violet'} edge={i>=pos&&i<pos+take}/>
        <Txt x={20+i*29} y={61} c={i<pos?'idle':'blue'} mono bold>{ch}</Txt>
      </g>)}
      <Box x={7+pos*29} y={84} w={Math.max(0,take*29-3)} h={5} c="blue" solid/>
      <Txt x={6} y={111} align="start" c="idle">已返回 {pos} B</Txt>
      <Txt x={354} y={111} align="end" c="blue">下次可取 {take} B</Txt>
    </Sheet>
  </Lab>
}

export function AttrView(){
  const [path,setPath]=useState(0),[attr,setAttr]=useState(0),[online,setOnline]=useState(1)
  const attrs=['mtu','ifindex'], vals=['1400','9']
  return <Lab task="从两个视图读同一个接口，再模拟枚举后设备消失。" result={online?attrs[attr]+' → '+vals[attr]+'↵':'新查找 · ENOENT'}
    hue={online?'green':'red'}
    note={online?'图中设备名和读数是教学样例。class 下的链接指向设备层次中的对象。选择属性后，内核根据同一对象格式化文本，换行是结果的一部分。':'假设两个目录入口都已移除，程序此时才按路径重新打开属性。旧的枚举结果不能保证后续访问成功，已经打开的文件还可能有不同的回调行为。'}
    controls={<>
      <Pick label="入口视图" names={['class 链接','devices 路径']} value={path} set={setPath}/>
      <Pick label="文本属性" names={attrs} value={attr} set={setAttr}/>
      <Pick label="对象状态" names={['已移除','已登记']} value={online} set={setOnline}/>
    </>}>
    <Sheet desc={'两个视图均指向 lab0，'+(online?'选择属性 '+attrs[attr]:'设备已移除')} h={134}>
      {['class','devices'].map((v,i)=><g key={i}>
        <Wire a={[101,32+i*69]} b={[146,67]} c={mark(path===i,online?'blue':'red')} dots/>
        <Chip x={53} y={32+i*69} w={97} label={v} small={i?'设备目录':'网络类别'} c={mark(path===i,'blue')}/>
      </g>)}
      {attrs.map((v,i)=><g key={i}>
        <Wire a={[213,67]} b={[258,32+i*69]} c={mark(attr===i&&!!online)} dots/>
        <Chip x={304} y={32+i*69} w={98} label={v} small={online?vals[i]+'↵':'不可见'} c={mark(i===attr&&!!online)} mono/>
      </g>)}
      <Chip x={179} y={67} w={74} h={64} label="lab0" small={online?'同一对象':'已移除'} c={online?'violet':'red'} edge/>
    </Sheet>
  </Lab>
}

export type Value=string|null
export function xattr(current:Value,update:Value,mode:number){
  if(update===null&&current===null)return {value:current,status:'ENODATA'}
  if(update!==null&&mode===1&&current!==null)return {value:current,status:'EEXIST'}
  if(update!==null&&mode===2&&current===null)return {value:current,status:'ENODATA'}
  return {value:update,status:update===null?'已移除':update===''?'已写入空值':'已写入 '+update}
}
export function Labels(){
  const [files,setFiles]=useState<Value[]>(['red',null]),[entry,setEntry]=useState(1)
  const [mode,setMode]=useState(0),[message,setMessage]=useState('初始值')
  const which=entry===2?1:0
  function change(value:Value){
    const out=xattr(files[which],value,mode)
    setMessage(['a','b','c'][entry]+' · '+out.status)
    setFiles(files.map((v,i)=>i===which?out.value:v))
  }
  function reset(){setFiles(['red',null]);setEntry(1);setMode(0);setMessage('初始值')}
  return <Lab task="通过 b 写入空值，再经 a 尝试仅新建。" result={message} hue={message.includes(' · E')?'amber':'blue'}
    note="a 和 b 是硬链接，c 是只复制正文得到的新文件。user.tag 长度为 0 时名字仍存在。删除操作不使用写入标志。示例假定文件系统支持该属性且调用者有操作权限。"
    controls={<>
      <Pick label="操作路径" value={entry} names={['a','b','c']} set={setEntry}/>
      <Pick label="写入条件" value={mode} names={['不限','仅新建','仅替换']} set={setMode}/>
      <Commands label="设置 user.tag">
        <Act run={()=>change('sun')} main>写 sun</Act><Act run={()=>change('')}>写空值</Act>
        <Act run={()=>change(null)}>删除属性</Act><Reset run={reset}/>
      </Commands>
    </>}>
    <Sheet desc={'a 和 b 共用属性 '+(files[0]??'未设置')+'，c 的属性 '+(files[1]??'未设置')} h={152}>
      {['a','b','c'].map((name,i)=><g key={name}>
        <Wire a={[47,23+52*i]} b={[106,i===2?120:43]} c={mark(entry===i,'blue')} dots/>
        <Dot x={29} y={23+52*i} r={18} label={name} c={mark(entry===i,'blue')}/>
      </g>)}
      {files.map((v,i)=>{
        const y=i===0?43:120
        return <g key={i}>
          <Wire a={[205,y]} b={[239,y]} c={mark(i===which,'violet')}/>
          <Chip x={155} y={y} w={100} label={'inode '+(56+i)} small={i?'正文副本':'共享对象'} c={mark(i===which,'violet')}/>
          <Pop key={String(v)}><Chip x={294} y={y} w={119} label="user.tag" mono c={v===null?'idle':'green'}
            small={v===null?'无此属性':v===''?'已存在 · 0 B':v+' · '+v.length+' B'} edge={v!==null}/></Pop>
        </g>
      })}
    </Sheet>
  </Lab>
}

const people=['属主','命名用户','匹配组','其他']
const rights=['r','w','x']
export function acl(who:number,mask:number,want:number){
  const base=[7,6,5,4][who], useMask=who===1||who===2
  const effective=useMask?base&mask:base
  return {base,useMask,effective,allow:(effective&want)===want}
}
function bits(n:number){
  return rights.map((v,i)=>n&(4>>i)?v:'-').join('')
}
export function Acl(){
  const [who,setWho]=useState(1), [mask,setMask]=useState(4), [want,setWant]=useState(1)
  const {base,useMask,effective,allow}=acl(who,mask,4>>want)
  return <Lab task="让命名用户获得写权限，再比较属主的结果。" result={bits(effective)+' · '+(allow?'允许':'拒绝')} hue={allow?'green':'red'}
    note={useMask?'假设调用者只命中图示一项。命名用户或匹配组的有效权限是该项与 mask 的按位交集。命名用户命中后即使权限不足，也不会再试 other。':'属主和 other 都不经过 mask。图中只推演访问 ACL，省略目录遍历、挂载和额外安全策略。'}
    controls={<>
      <Pick label="匹配的条目" value={who} names={people} set={setWho}/>
      <Dial label="mask" hi={7} value={mask} set={setMask} format={bits}/>
      <Pick label="请求的权限" names={['读','写','执行']} value={want} set={setWant}/>
    </>}>
    <Sheet desc={people[who]+'权限 '+bits(base)+(useMask?' 与掩码 '+bits(mask):' 不受掩码限制')+'，有效值 '+bits(effective)} h={160}>
      <Box x={112+want*82} y={4} w={70} h={151} r={18} edge c={allow?'green':'red'}/>
      {[base,mask,effective].map((v,i)=>{
        const y=27+i*51
        return <g key={i}>
          <Txt x={8} y={y} bold align="start">{[people[who],useMask?'∩ mask':'跳过 mask','有效权限'][i]}</Txt>
          {rights.map((letter,j)=>{
            const active=!!(v&(4>>j)), skipped=i===1&&!useMask
            return <Chip x={147+j*82} y={y} key={letter} label={skipped?'·':active?letter:'–'} mono edge={j===want}
              w={59} h={37} size={18} c={skipped?'idle':i===2?mark(active,'green',j===want?'red':'idle'):mark(active,i?'violet':'blue')}/>
          })}
        </g>
      })}
    </Sheet>
    <Legend items={[['blue','条目给出'],['violet','掩码允许'],['green','实际生效']]}/>
    <Caption>r 是读，w 是写，x 是执行。高亮列表示本次请求。</Caption>
  </Lab>
}
