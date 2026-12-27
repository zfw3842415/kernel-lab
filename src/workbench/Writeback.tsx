import {useState} from 'react'
import {ArrowDown,ArrowRight,Check,DatabaseZap,File,FileCheck,FolderOpen,HardDrive,MemoryStick,Power,RotateCcw} from 'lucide-react'
import {applyFile,canFile,fileOps,freshFS,persisted,visible,type FileOp} from './vfs'
import {Caption,EventList,Stage,Limits,win} from './shared'
import './writeback.css'
const actions:FileOp[]=['write','read','sync','rename','dir']
function ObjectTile({name,value,active,tag}:{name:string;value:string;active:boolean;tag:string}){
  return <div className="fs-object" data-used={active} key={name+value+tag}>
    {active?<FileCheck size={23}/>:<File size={23}/>}
    <span><small>{name}</small><strong>{value}</strong></span>
    <span>{tag}</span>
  </div>
}
export default function Writeback(){
  const [state,put]=useState(freshFS)
  const s=state,dirty=s.written&&!s.data
  const dirDirty=s.power&&(s.name!==s.onDisk||s.savedTemp!==s.temp)
  const last=s.log.at(-1)
  function act(op:FileOp){
    const next=applyFile(s,op)
    if(next===s)return
    put(next);win('vfs',next.won)
  }
  function reset(){put(freshFS())}
  const note=last?.[1]??'开始时 report 指向已经保存的版本 A。先写入临时文件，再选择文件同步、改名和目录同步的时机。'
  return <>
    <Stage name="从页缓存到持久存储" reset={reset}>
      <div className="fs-pipeline" data-online={s.power} key={s.power?'power':'crash'}>
        <div className="fs-plane" data-tone="blue">
          <div className="wb-set"><h3><MemoryStick size={20}/>{s.power?'内存中的可见状态':'重启后重新打开'}</h3>
            <small>{s.power?dirty?'存在脏页':dirDirty?'目录有变化':'无待写数据':'易失内容已清空'}</small></div>
          <div className="fs-pair">
            <ObjectTile name="名称 · report" value={visible(s)} active={s.name==='B'} tag={dirDirty?'目录待同步':'已登记'}/>
            <ObjectTile name="名称 · draft.tmp" value={s.temp?(s.power||s.data?'版本 B':'空内容'):'无此名称'} active={s.temp} tag={s.temp?dirty?'脏页':'已同步':s.power&&s.name==='B'?'已改名':'—'}/>
          </div>
        </div>
        <div className="fs-transit" key={s.log.length}>
          <div data-sync={last?.[0]==='dir'} data-dirty={dirDirty}><ArrowDown size={19}/>目录同步</div>
          <div data-sync={last?.[0]==='sync'} data-dirty={dirty}><ArrowDown size={19}/>文件同步</div>
        </div>
        <div className="fs-plane" data-tone="green">
          <div className="wb-set"><h3><HardDrive size={20}/>存储中的可恢复状态</h3><small>仅记录显式同步</small></div>
          <div className="fs-pair">
            <ObjectTile name="父目录 · report" value={'指向 '+s.onDisk} active={s.onDisk==='B'} tag={s.savedTemp?'还有临时名':'仅正式名'}/>
            <ObjectTile name="文件 B 的内容" value={s.data?'版本 B':s.onDisk==='B'?'空内容':'尚未保存'} active={s.data} tag={s.data?'已保存':'—'}/>
          </div>
        </div>
        <div className="fs-result"><FolderOpen size={20}/><span>{s.power?'此刻断电后可能读到':'本次恢复结果'}</span><ArrowRight size={17}/><b key={persisted(s)}>{persisted(s)}</b></div>
      </div>
      <div className="fs-commands">
        {actions.map(op=><button key={op} className={'kl-btn '+(op==='write'&&!s.written?'':'secondary')} onClick={()=>act(op)} disabled={!canFile(s,op)}>
          <code>{fileOps[op]}</code>
          {s.log.some(entry=>entry[0]===op)&&<Check size={16}/>}
        </button>)}
      </div>
      <div className="fs-crash">
        {s.power?<button className="kl-btn" onClick={()=>act('crash')}><Power size={18}/>模拟断电</button>:
          <button className="kl-btn" onClick={reset}><RotateCcw size={18}/>重新实验</button>}
        <span><DatabaseZap size={17}/>操作只影响当前模型</span>
      </div>
      <Caption tone={!s.power?'red':'blue'} key={s.log.length}><b>{last?fileOps[last[0]]:'初始状态'}　</b>{note}</Caption>
    </Stage>
    {s.log.length>0&&<EventList entries={s.log.map(([k,v])=>[fileOps[k],v])}/>}
    <Limits>这里推演同一目录中用新文件替换旧文件的一种恢复结果，假设所有调用成功，没有后台写回。断电前没同步的内容可能丢失。现实中还要检查错误、文件系统和设备的持久性保证，不能从这里推断每次崩溃的唯一结果。图中的 B 数据可表示已落盘而未挂接的对象，恢复后未必仍可通过路径访问。</Limits>
  </>
}
