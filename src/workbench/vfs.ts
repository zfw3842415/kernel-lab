/** A permitted crash outcome, not a prediction of a real file system's recovery.
 * Only explicitly synced changes reach the persistent model. Two inode identities.
 * The temp name is new and exists in the same directory as the old target. */
export const fileOps={write:'write',read:'read',sync:'fsync(file)',rename:'rename',dir:'fsync(dir)',crash:'模拟断电'}
export type FileOp=keyof typeof fileOps
export type Content='版本 A'|'版本 B'|'空内容'
export type FS={temp:boolean;name:'A'|'B';written:boolean;data:boolean;onDisk:'A'|'B';savedTemp:boolean;power:boolean;log:[FileOp,string][];read?:Content;won:string[]}
export const freshFS=():FS=>({temp:false,name:'A',written:false,data:false,onDisk:'A',savedTemp:false,power:true,log:[],won:[]})
export const canFile=(s:FS,k:FileOp)=>s.power&&(k==='write'?!s.written:k==='rename'?s.temp:k==='sync'?s.written&&!s.data:k==='dir'?s.temp!==s.savedTemp||s.name!==s.onDisk:true)
export const persisted=(s:FS):Content=>s.onDisk==='A'?'版本 A':s.data?'版本 B':'空内容'
export const visible=(s:FS):Content=>!s.power?persisted(s):s.name==='A'?'版本 A':'版本 B'
export function applyFile(state:FS,op:FileOp):FS{
  if(!canFile(state,op))return state
  const s={...state,won:[] as string[]}
  let note=''
  switch(op){
    case 'write':
      s.temp=true;s.written=true
      note='在同一目录创建临时文件，写入版本 B。修改进入页缓存，原路径仍指向 A。'
      break
    case 'read':
      s.read=s.temp?'版本 B':visible(s)
      if(s.temp&&!s.data)s.won.push('volatile')
      note='读取 '+(s.temp?'draft.tmp':'report')+' 得到'+s.read+'。读取看到的是当前可见内容，无法证明同步已完成。'
      break
    case 'sync':
      s.data=true
      note='用仍打开的文件描述符同步 B 的数据和必要元数据。最终的目录名称需要单独考虑。'
      break
    case 'rename':
      s.temp=false;s.name='B'
      note='同一目录内用 draft.tmp 原子替换 report。此后新打开 report 将看到 B，父目录还有待同步的变化。'
      break
    case 'dir':
      s.onDisk=s.name;s.savedTemp=s.temp
      note=s.temp?'同步了旧名称和临时名称。随后改名还会再次修改目录。':'同步了替换后的目录项。'+(s.data?'B 此前也已经完成文件同步。':'本模型还没有保存 B 的文件数据。')
      break
    case 'crash':{
      const syncedBefore=state.log.findIndex(([k])=>k==='sync')
      const renamed=state.log.findIndex(([k])=>k==='rename')
      const afterRename=renamed>syncedBefore&&syncedBefore>=0
      if(afterRename&&s.onDisk==='A')s.won.push('rename')
      if(afterRename&&s.onDisk==='B'&&s.data)s.won.push('durable')
      s.power=false;s.temp=s.savedTemp;s.name=s.onDisk;s.written=s.data
      note='内存状态丢失。重新打开 report 得到'+persisted(s)+'。'+(s.onDisk==='A'?'父目录保留着旧名字到 A 的映射。':s.data?'新名称与新数据均已保存。':'这一种可能的恢复结果保留新名字，但文件内容为空。')
      break
    }
  }
  return {...s,log:[...s.log,[op,note]]}
}
