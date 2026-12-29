import { useState } from 'react'
import {
  Box, Caption, Chip, Dot, Lab, Legend, Path, Pick, Pop, Sheet, Txt, Wire,
  mark, range, type Hue,
} from './shared'

export function bootDriver(kind:number,placed:boolean){
  return kind===0?'内建可用':kind===1?placed?'早期可加载':'根盘不可达':'未构建'
}
export function Boot(){
  const [kind,setKind]=useState(1), [early,setEarly]=useState(0)
  const has=kind===0||kind===1&&!!early
  const c:Hue=has?'green':'red'
  return <Lab task="根盘上的驱动能否用来发现根盘？" result={bootDriver(kind,!!early)} hue={c}
    note={['内建驱动随内核初始化。假设固件和其余依赖已满足，不需要从早期文件系统另取模块。',early?'模块与依赖都在 initramfs 里，早期用户空间可以先请求加载，再发现控制器和磁盘。':'如果模块只放在目标根盘内，就得先有控制器驱动才能取出该模块，启动会遇到循环依赖。','这个构建没有生成驱动。改变打包策略也无法得到一个不存在的模块。'][kind]}
    controls={<>
      <Pick label="控制器驱动的构建方式" names={['内建 y','模块 m','关闭 n']} value={kind} set={setKind}/>
      <Pick label="早期镜像打包策略" names={['跳过驱动','带上模块和依赖']} value={early} set={setEarly}/>
    </>}>
    <Sheet desc={'控制器驱动'+bootDriver(kind,!!early)} h={163}>
      <Wire a={[103,26]} b={[146,65]} off={kind!==0} dots/>
      <Wire a={[103,105]} b={[146,65]} off={kind!==1||!early} dots/>
      <Wire a={[225,65]} b={[276,65]} c={c} off={!has} dots/>
      {kind===1&&!early&&<Path d="M315 97V145H184V97" c="red" dots/>}
      <Chip x={55} y={26} w={99} label="内核映像" small={kind===0?'含驱动':'无驱动'} c={mark(kind===0,'blue')}/>
      <Chip x={55} y={105} w={99} label="initramfs" small={kind===1&&early?'含模块':'无模块'} c={mark(kind===1&&!!early,'blue')}/>
      <Chip x={185} y={65} w={82} h={64} label="控制器" small={has?'已就绪':'缺驱动'} c={c} edge/>
      <Chip x={315} y={65} w={80} h={64} label="根盘" small={kind===1?'存有模块':'系统文件'} c={has?'violet':'idle'}/>
      {kind===1&&!early&&<Txt x={248} y={128} c="red" bold>先读盘？</Txt>}
    </Sheet>
  </Lab>
}

export function references(read:boolean,write:boolean,fd:boolean){
  return {core:Number(read)+Number(write)+Number(fd),disk:1}
}
export function ModuleRefs(){
  const [reader,setReader]=useState(1), [writer,setWriter]=useState(1), [file,setFile]=useState(0)
  const refs=references(!!reader,!!writer,!!file)
  return <Lab task="先让两个上层模块退出，再试着保持一个设备打开。" result={'核心 C · '+refs.core+' 个外部引用'}
    hue={refs.core?'amber':'green'}
    note={refs.core?'每个已载入的上层模块引用 C 一次。假设打开的设备也通过所有者引用 C，这个引用不会在模块依赖名单里单列成一个模块。':'图中已经没有外部对象引用 C。此时只有 C 持有 B。引用数归零不等于内核已执行卸载，还要满足退出和配置等条件。'}
    controls={<>
      <Pick label="模块 R" names={['已退出','使用 C']} value={reader} set={setReader}/>
      <Pick label="模块 W" names={['已退出','使用 C']} value={writer} set={setWriter}/>
      <Pick label="设备文件" names={['关闭','打开']} value={file} set={setFile}/>
    </>}>
    <Sheet desc={'R、W 和打开文件共持有 C '+refs.core+' 次，C 持有 B 一次'} h={154}>
      {[reader,writer,file].map((active,i)=>{
        const y=26+i*51
        const col=mark(!!active,i===2?'violet':'blue')
        return <g key={i}>
          <Wire a={[90,y]} b={[148,77]} c={col} dots/>
          <Chip x={49} y={y} w={86} label={['R','W','文件'][i]} c={col} edge={!!active}/>
        </g>
      })}
      <Path d="M212 77H267" c="green" dots/>
      <Dot x={180} y={77} r={33} c={refs.core?'amber':'green'}/>
      <Txt x={180} y={77} bold mono size={23}>C</Txt>
      <Dot x={300} y={77} r={33} c="green"/>
      <Txt x={300} y={77} bold mono size={23}>B</Txt>
      <Txt x={180} y={130} c={refs.core?'amber':'green'} bold>{refs.core} 引用</Txt>
      <Txt x={300} y={130} c="green" bold>{refs.disk} 引用</Txt>
    </Sheet>
    <Legend items={[['blue','上层模块'],['violet','打开文件'],['idle','无引用']]}/>
  </Lab>
}

export function linkModule(exported:boolean,initOK:boolean){
  if(!exported)return {fixed:0,init:'未调用',during:0,after:0}
  if(!initOK)return {fixed:3,init:'回滚',during:1,after:0}
  return {fixed:3,init:'完成',during:2,after:2}
}
export function Relocate(){
  const [exported,setExported]=useState(1), [init,setInit]=useState(0)
  const r=linkModule(!!exported,!!init)
  const c:Hue=!exported?'red':!init?'amber':'green'
  return <Lab task="区分链接失败和初始化中的回滚。" result={'init '+r.init+' · 已登记 '+r.after+' 项'} hue={c}
    note={!exported?'模型先解析所有所需符号，再修正引用。所需的 B 没有导出，因此初始化入口一次也没运行。':!init?'两项外部符号都已解析，三个引用位置都得到了修正。第二个接口登记失败后，示例驱动的错误分支负责撤销第一个接口。':'同一符号 A 可以有多个引用位置。引用修正成功后才登记两个接口。这里省略装载策略检查以及架构相关的重定位格式。'}
    controls={<>
      <Pick label="提供方的导出表" names={['仅 A','A 和 B']} value={exported} set={setExported}/>
      <Pick label="第二个接口若被登记" names={['会失败','会成功']} value={init} set={setInit}/>
    </>}>
    <Sheet desc={'需 A、B、A。修正 '+r.fixed+' 处，初始化中最多登记 '+r.during+' 个接口，最终保留 '+r.after+' 个'} h={150}>
      <Txt x={37} y={12} c="idle">导出</Txt>
      <Txt x={158} y={12} c="idle">引用位置</Txt>
      <Txt x={294} y={12} c="idle">接口</Txt>
      {['A','B','A'].map((name,i)=><g key={i}>
        <Wire a={[56,name==='A'?58:116]} b={[109,45+i*40]} c={name==='B'&&!exported?'red':'blue'} dots/>
        <Chip x={155} y={45+i*40} w={96} label={(r.fixed?'已修正 ':'需要 ')+name} c={r.fixed?'blue':i===1?'red':'idle'} mono/>
      </g>)}
      <Dot x={38} y={58} r={18} label="A"/>
      <Dot x={38} y={116} r={18} c={exported?'blue':'red'} label={exported?'B':'×'}/>
      <Wire a={[204,85]} b={[237,85]} c={c} off={!exported}/>
      {range(2).map(i=><Chip key={i} x={295} y={55+i*57} w={113} label={'接口 '+(i+1)}
        small={!exported?'未尝试':r.after?'已登记':i?'失败':'已撤销'} c={exported?i&&!init?'red':c:'idle'} edge={!!exported}/>)}
    </Sheet>
  </Lab>
}

const aliases=['kbd','audio','store']
const types=['键盘','音频','存储']
export function candidateIndex(device:number,installed:number){
  return device===installed||device===0&&installed===2
}
export function Hotplug(){
  const [device,setDevice]=useState(0), [installed,setInstalled]=useState(2), [policy,setPolicy]=useState(1)
  const hit=candidateIndex(device,installed)
  const found=hit&&!!policy
  const c:Hue=found?'green':hit?'amber':'red'
  const group=installed===2?'输入与存储':types[installed]
  return <Lab task="键盘已有候选模块。把自动加载策略改为「跳过」，还会发起加载请求吗？" result={found?'可发起加载':hit?'策略跳过':'没有候选'} hue={c}
    note="用虚构的 demo 总线简写别名。事件提供匹配字符串，已安装的模块索引给出候选。即便策略允许，最终绑定还取决于内核检查、总线匹配和驱动探测。"
    controls={<>
      <Pick label="新设备" names={types} value={device} set={setDevice}/>
      <Pick label="本机的别名集合" names={['键盘','音频','键盘和存储']} value={installed} set={setInstalled}/>
      <Pick label="自动加载策略" names={['跳过','允许']} value={policy} set={setPolicy}/>
    </>}>
    <Sheet desc={'设备别名 demo:'+aliases[device]+'，安装了'+group+'的别名，'+(hit?'匹配':'未匹配')} h={155}>
      {aliases.map((name,i)=>{
        const y=26+51*i, indexed=candidateIndex(i,installed)
        return <g key={name}>
          <Wire a={[104,77]} b={[141,y]} c={device===i?hit?'blue':'red':'idle'} dots/>
          <Wire a={[227,y]} b={[264,77]} c={device===i&&hit?c:'idle'} dots/>
          <Chip x={184} y={y} label={indexed?name+'*':'空'} c={indexed?'blue':'idle'} edge={device===i} w={84} mono/>
        </g>
      })}
      <Chip x={54} y={77} w={101} label="add" small={'demo:'+aliases[device]} c="violet"/>
      <Chip x={309} y={77} w={93} label={policy?'允许':'跳过'} small={found?'请求模块':'无请求'} c={c} edge/>
    </Sheet>
    <Caption>这里的 * 表示允许任意后缀，空槽表示未安装相关别名。</Caption>
  </Lab>
}

export function compatible(useB:boolean,newB:boolean,sameBuild:boolean){
  return {ok:sameBuild&&!(useB&&newB),bMismatch:useB&&newB}
}
export function VersionCheck(){
  const [useB,setUseB]=useState(1), [newB,setNewB]=useState(1), [build,setBuild]=useState(1)
  const {ok,bMismatch}=compatible(!!useB,!!newB,!!build)
  const fields=[
    ['构建标志','SMP',build?'SMP':'UP',!!build],
    ['接口 P','82','82',true],
    ['接口 Q',useB?'46':'未引用',newB?'49':'46',!bMismatch],
  ] as const
  return <Lab task="先选「仅 P」，再切换接口 Q 的版本，观察两项检查。" result={ok?'图中两项检查通过':!build?'构建标志不同':'Q 的版本不符'} hue={ok?'green':'red'}
    note="假设启用符号版本校验，内核发行号相同。数字是缩短的示意值，构建标志只展示一个字段。检查使用的符号版本并不能证明所有运行时行为兼容。"
    controls={<>
      <Pick label="模块使用的符号" names={['仅 P','P 和 Q']} value={useB} set={setUseB}/>
      <Pick label="目标内核的 Q" names={['原版本','改过接口']} value={newB} set={setNewB}/>
      <Pick label="目标内核的构建标志" names={['UP','SMP']} value={build} set={setBuild}/>
    </>}>
    <Sheet desc={'对照构建标志和所用接口。'+(ok?'均匹配':'存在冲突')} h={161}>
      <Txt x={137} y={12} bold>模块要求</Txt>
      <Txt x={290} y={12} bold>内核提供</Txt>
      {fields.map(([name,want,actual,same],i)=>{
        const y=44+i*47
        const skip=i===2&&!useB, col=skip?'idle':mark(same,'green','red')
        return <g key={name}>
          <Box x={3} y={y-21} h={42} w={354} c={col} r={12}/>
          <Txt x={44} y={y} bold>{name}</Txt>
          <Txt x={137} y={y} mono c={col} bold>{want}</Txt>
          <Pop key={actual+want}><Txt x={213} y={y} c={col} bold size={22}>{skip?'·':same?'=':'≠'}</Txt></Pop>
          <Txt x={290} y={y} mono bold>{actual}</Txt>
        </g>
      })}
    </Sheet>
  </Lab>
}
