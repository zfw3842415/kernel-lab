import {useState} from 'react'
import {Check,GitBranch,GitCommitHorizontal,GitMerge,Split,Tag,X} from 'lucide-react'
import {Actions,Arrow,Badge,Choice,Experiment,Label,Options,Scale,delay,percent,range} from './ui'
import {branchState,patchNotes,sampleTrials,workload} from './tools'

export function Report() {
  const [count,setCount]=useState(20),[confound,setConfound]=useState(0)
  const r=sampleTrials(count,!!confound)
  return <Experiment tip="把重复轮次缩到两轮，再换掉候选环境的配置。这样的报告能说明多少问题？"
    tools={<><Scale label="每组重复" value={count} min={1} max={20} onChange={setCount} unit=" 轮"/>
      <Options label="对比条件" items={['相同配置','候选改了配置']} value={confound} onChange={setConfound}/></>}
    color={confound?'amber':'blue'}
    answer={<><strong>候选观察到 {r.failures}/{count} 次失败，样本占比 {+(100*r.failures/count).toFixed(1)}%。</strong> {confound?'版本和配置同时变化，无法把差异单独归给版本。':r.failures?'这是回归线索。还需缩小变化范围，核实复现条件。':'这几轮没复现，不能由此排除偶发故障。'} 数据来自预设序列。</>}>
    {[r.base,r.trial].map((runs,k)=><div key={k} className="pl-rail">
      <Label aside={k&&confound?'配置 B':'配置 A'}>{k?'候选版本':'正常基线'} · 清空队列</Label>
      <div className="pl-trials">{range(20).map(i=><span data-tone={i>=count?'plain':runs[i]?'amber':'green'} key={i}>
        {i>=count?'·':runs[i]?<X aria-label={'第 '+(i+1)+' 轮失败'} className="pl-pop" size={16}/>:<Check className="pl-pop" aria-label={'第 '+(i+1)+' 轮通过'} size={16}/>}
      </span>)}</div>
    </div>)}
    <div className="pl-row pl-rule"><Badge color="green">✓ 队列已空</Badge><Badge color="amber">× 剩 1 项</Badge><Badge color="plain">· 未采样</Badge></div>
  </Experiment>
}

const releases=['进入开发树','参加跨树集成','主线已接收','正式标签包含','评估稳定回移']
export function Trees() {
  const [stage,setStage]=useState(1),[fix,setFix]=useState(0)
  const r=branchState(stage,!!fix)
  const labels=['子系统树','linux-next','主线接收','正式发布','稳定分支']
  const statuses=[true,r.integrated,r.accepted,r.released,r.stable]
  const notes=['提交已进入子系统开发树。','集成快照包含改动，主线尚未接收。','主线已接收，正式发布前仍可能回退。','示例中的正式标签已经包含此提交。',fix?'假定旧系列受影响且已完成回移与验证。':'普通新功能未按稳定修复处理。']
  return <Experiment tip="选取一个开发节点，再比较普通功能和符合回移条件的修复。哪些分支已经有了这项改动？"
    tools={<><Options label="变更类型" items={['普通功能','合适的修复']} value={fix} onChange={setFix}/>
      <Choice label="观察时刻" options={releases.map((item,i)=>[String(i),item])} value={String(stage)} onChange={s=>setStage(+s)}/></>}
    answer={<><strong>{notes[stage]}</strong> linux-next 用于集成检验，主线通常从维护者的树接收提交。图中表示一种可能经历的流程，各分支并无自动同步保证。</>}>
    <div className="pl-git">
      <svg aria-hidden viewBox="0 0 100 250" preserveAspectRatio="none">
        <g fill="none" strokeWidth="3">
          <path d="M18 25 Q18 50 50 50 T82 75" vectorEffect="non-scaling-stroke" stroke={r.integrated?'var(--violet)':'var(--outline)'}/>
          <path d="M18 25 V125 V175" vectorEffect="non-scaling-stroke" stroke="var(--outline)"/>
          <path d="M18 125 Q18 196 50 196 T82 225" vectorEffect="non-scaling-stroke" stroke="var(--outline)" strokeDasharray="4 5"/>
          {r.accepted&&<path key={stage} className="pl-trace" pathLength="1" d={'M18 25 V'+(r.released?175:125)} vectorEffect="non-scaling-stroke" stroke="var(--blue)"/>}
          {r.stable&&<path className="pl-trace" pathLength="1" d="M18 125 Q18 196 50 196 T82 225" vectorEffect="non-scaling-stroke" stroke="var(--green)"/>}
        </g>
      </svg>
      {labels.map((name,i)=>{
        const Icon=[GitBranch,Split,GitMerge,Tag,GitCommitHorizontal][i]
        return <button type="button" aria-pressed={stage===i} key={i} data-tone={statuses[i]?i===1?'violet':i===4?'green':'blue':'plain'} onClick={()=>setStage(i)}>
          <i><Icon size={17}/></i><b>{name}</b><small>{statuses[i]?'有此改动':stage===4&&i===4?'未回移':'未确认'}</small>
        </button>
      })}
    </div>
  </Experiment>
}

const bins=['提交说明','修订备注','删去此行']
export function Review() {
  const [focus,setFocus]=useState(0)
  const [answers,setAnswers]=useState<number[]>([-1,-1,-1,-1])
  const item=patchNotes[focus],selected=answers[focus]
  const correct=patchNotes.filter((note,i)=>note.category===answers[i]).length
  return <Experiment tip="逐行选中草稿，判断应该保留在提交历史、只作修订备注，还是删去。可以随时改选。"
    tools={<Actions>{patchNotes.map((_,i)=><button type="button" key={i} aria-pressed={focus===i} onClick={()=>setFocus(i)}
      className={focus===i?'mdl-action':'mdl-tonal'}>第 {i+1} 行</button>)}</Actions>}
    color={selected<0?'blue':selected===item.category?'green':'amber'}
    answer={<><strong>{selected<0?'这行草稿适合放在哪里？':selected===item.category?'放置正确。':'再看一下这行的用途。'}</strong> {selected<0?'选取下方位置，看看谁会在将来用到这条信息。':item.why} 已正确归类 {correct} / 4 行。</>}>
    <div className="pl-review">
      <Label aside={'草稿 '+(focus+1)+' / 4'}>demo · 队列边界修复</Label>
      <p className="pl-pop" key={focus}>{item.text}</p>
    </div>
    <div className="pl-row"><Arrow down key={selected}/></div>
    <div className="pl-bins">{bins.map((name,k)=>
      <button type="button" key={name} className="pl-slot" data-tone={selected===k?(k===item.category?'green':'amber'):'plain'} aria-pressed={selected===k}
        onClick={()=>setAnswers(answers.map((n,i)=>i===focus?k:n))}>
        <b>{name}</b>
        <span>{answers.includes(k)?answers.map((v,i)=>v===k?<i key={i} className="pl-pop" style={delay(i)}>{i+1}</i>:null):'·'}</span>
      </button>)}</div>
    <small className="pl-note">数字表示放入这一栏的草稿行号。</small>
  </Experiment>
}

export function Research() {
  const [share,setShare]=useState(10),[stat,setStat]=useState(1)
  const old=workload(share,false),next=workload(share,true)
  const reading=[old,next].map(r=>stat?r.p99:r.mean)
  const delta=reading[1]-reading[0]
  return <Experiment tip="调高任务乙的请求占比。比较平均值和 p99，看看新策略在哪一组样本中退化。"
    tools={<><Scale label="任务乙占比" min={0} max={100} value={share} unit="%" onChange={setShare}/>
      <Options label="总体统计量" items={['平均延迟','p99 延迟']} value={stat} onChange={setStat}/></>}
    color={delta>0?'amber':'green'}
    answer={<><strong>总体{stat?' p99':'平均延迟'}{Math.abs(delta)<1e-8?'持平':(delta>0?'变慢 ':'变快 ')+Math.abs(delta).toFixed(2)+' ms'}。</strong> 单独测乙，p99 从 40 ms 变为 60 ms。{stat?'合并 10,000 个假设样本后取第 9,900 个值。':'按请求数对各档延迟加权。'} 即使总体改善，也需报告单项退化。</>}>
    <Label aside="越靠右越慢">延迟分布 · 圆面积随请求数增加</Label>
    <div className="pl-distribution">
      {[old,next].map((series,i)=><div key={i} className="pl-samples">
        <span>{i?'候选':'基线'}</span>
        <div>{series.entries.map(({count,ms},k)=>count>0&&<i key={ms} data-tone={k>=2?'violet':'blue'}
          style={{left:percent(ms/60),width:(5+34*Math.sqrt(count/10000))+'px',top:k%2?'66%':'30%'}}
          title={ms+' ms · '+count+' 次'}><span className="sr-only">{ms} 毫秒共 {count} 次</span></i>)}
          <b style={{left:percent(reading[i]/60)}}/>
        </div>
        <code>{stat?reading[i]:reading[i].toFixed(2)} ms</code>
      </div>)}
      <div className="pl-sample-scale">{[0,15,30,45,60].map(n=><span key={n}>{n}</span>)}</div>
    </div>
    <div className="pl-row"><Badge>甲 {100-share}%</Badge><Badge color="violet">乙 {share}%</Badge><Badge color="plain">竖线 · {stat?'总体 p99':'总体均值'}</Badge></div>
    <small className="pl-note">各任务 98% 为较快一档，2% 为较慢一档。甲 7 / 8 → 6 / 7 ms，乙 22 / 40 → 25 / 60 ms。</small>
  </Experiment>
}
