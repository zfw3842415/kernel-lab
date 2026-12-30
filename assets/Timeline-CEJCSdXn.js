import{r as p,j as n,bE as X,bF as T,bG as K,aU as q,a0 as J,am as _,_ as $,aF as nn,K as en}from"./ui-DovA5ni_.js";import{u as sn,S as an,M as tn,C as rn,L as An,w as ln,d as on}from"./shared-CFLkDJe9.js";import{P as cn}from"./Playback-QRPabSA8.js";import{S as dn,C as un,v as W}from"./index-C2Ytyahp.js";import"./Presentation-BUWkBIl1.js";const D={"cold.csv":`lane,start_us,end_us,kind,name
sys,0,10,call,查找与提交
cpu,0,12,cpu,读线程执行
task,0,12,run,运行
io,10,180,request,设备请求
sys,10,214,call,系统调用尚未返回
task,12,180,block,阻塞等待读取
cpu,12,214,other,其他工作
task,180,214,ready,就绪，等待 CPU
task,214,230,run,继续运行
cpu,214,230,cpu,读线程恢复执行
sys,214,228,copy,复制结果
sys,228,230,exit,read 返回
`,"cold.json":`{
  "spans": [
    {
      "lane": "sys",
      "start": 0,
      "end": 10,
      "kind": "call",
      "name": "查找与提交",
      "info": "页缓存里缺目标数据，文件系统准备向后端设备请求数据。"
    },
    {
      "lane": "cpu",
      "start": 0,
      "end": 12,
      "kind": "cpu",
      "name": "读线程执行",
      "info": "CPU 先执行查找、提交和等待准备。注意设备请求和线程切出的起点不同。"
    },
    {
      "lane": "task",
      "start": 0,
      "end": 12,
      "kind": "run",
      "name": "运行",
      "info": "请求提交前后都需要少量 CPU 工作。"
    },
    {
      "lane": "io",
      "start": 10,
      "end": 180,
      "kind": "request",
      "name": "设备请求",
      "info": "从下发到完成共 170 μs，前 2 μs 与线程仍在运行的时间重叠。"
    },
    {
      "lane": "sys",
      "start": 10,
      "end": 214,
      "kind": "call",
      "name": "系统调用尚未返回",
      "info": "这段墙钟时间包含提交后的处理、阻塞和唤醒后的排队。CPU 不必一直执行这个调用。"
    },
    {
      "lane": "task",
      "start": 12,
      "end": 180,
      "kind": "block",
      "name": "阻塞等待读取",
      "info": "线程在第 12 μs 被切出，直到第 180 μs 完成事件将它唤醒，阻塞时长为 168 μs。"
    },
    {
      "lane": "cpu",
      "start": 12,
      "end": 214,
      "kind": "other",
      "name": "其他工作",
      "info": "CPU 可执行其他任务，也可能处理设备中断。这一段不能全部计入 read 线程的 CPU 时间。"
    },
    {
      "lane": "task",
      "start": 180,
      "end": 214,
      "kind": "ready",
      "name": "就绪，等待 CPU",
      "info": "数据已经可用。读线程从被唤醒到调度切入又等了 34 μs。"
    },
    {
      "lane": "task",
      "start": 214,
      "end": 230,
      "kind": "run",
      "name": "继续运行",
      "info": "线程切回 CPU，重新检查数据状态，再完成数据复制和返回。"
    },
    {
      "lane": "cpu",
      "start": 214,
      "end": 230,
      "kind": "cpu",
      "name": "读线程恢复执行",
      "info": "第二段运行用时 16 μs，与前一段相加为 28 μs。"
    },
    {
      "lane": "sys",
      "start": 214,
      "end": 228,
      "kind": "copy",
      "name": "复制结果",
      "info": "请求完成后继续处理就绪的缓存数据。"
    },
    {
      "lane": "sys",
      "start": 228,
      "end": 230,
      "kind": "exit",
      "name": "read 返回",
      "info": "总时长 230 μs，按读线程拆分为运行 28、阻塞 168、就绪 34 μs。跨轨道区间不能直接相加。"
    }
  ]
}
`},mn="data:application/zip;base64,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",v=[["sys","read()"],["cpu","CPU 0"],["task","读线程"],["io","块设备"]],b={call:["调用","blue"],cpu:["执行","blue"],other:["其他工作","violet"],run:["运行","green"],block:["阻塞","amber"],ready:["就绪","violet"],request:["设备请求","red"],copy:["复制","green"],exit:["返回","blue"]},U=t=>v.find(([A])=>A===t)?.[1]??t,l=(t,A,r,i,o,s)=>({lane:t,start:A,end:r,kind:i,name:o,info:s}),hn=[l("sys",0,2,"call","进入 read","从线程发出系统调用开始计时。这里模拟普通文件的缓冲读取。"),l("cpu",0,18,"cpu","CPU 处理读请求","这段时间读线程一直在这颗 CPU 上运行，包含系统调用内的工作。"),l("task",0,18,"run","运行","没有因为存储请求而被切走，线程运行时间与本次调用时长相同。"),l("sys",2,7,"call","页缓存命中","内核在页缓存中找到有效数据，无需发起块请求。"),l("sys",7,16,"copy","拷贝到用户空间","从已经驻留的页复制目标字节，更新文件位置。"),l("sys",16,18,"exit","read 返回","在第 18 μs 返回。本次设备轨为空，命中缓存仍需查找和复制。")],pn=[l("sys",0,10,"call","查找与提交","页缓存里缺目标数据，文件系统准备向后端设备请求数据。"),l("cpu",0,12,"cpu","读线程执行","CPU 先执行查找、提交和等待准备。注意设备请求和线程切出的起点不同。"),l("task",0,12,"run","运行","请求提交前后都需要少量 CPU 工作。"),l("io",10,180,"request","设备请求","从下发到完成共 170 μs，前 2 μs 与线程仍在运行的时间重叠。"),l("sys",10,214,"call","系统调用尚未返回","这段墙钟时间包含提交后的处理、阻塞和唤醒后的排队。CPU 不必一直执行这个调用。"),l("task",12,180,"block","阻塞等待读取","线程在第 12 μs 被切出，直到第 180 μs 完成事件将它唤醒，阻塞时长为 168 μs。"),l("cpu",12,214,"other","其他工作","CPU 可执行其他任务，也可能处理设备中断。这一段不能全部计入 read 线程的 CPU 时间。"),l("task",180,214,"ready","就绪，等待 CPU","数据已经可用。读线程从被唤醒到调度切入又等了 34 μs。"),l("task",214,230,"run","继续运行","线程切回 CPU，重新检查数据状态，再完成数据复制和返回。"),l("cpu",214,230,"cpu","读线程恢复执行","第二段运行用时 16 μs，与前一段相加为 28 μs。"),l("sys",214,228,"copy","复制结果","请求完成后继续处理就绪的缓存数据。"),l("sys",228,230,"exit","read 返回","总时长 230 μs，按读线程拆分为运行 28、阻塞 168、就绪 34 μs。跨轨道区间不能直接相加。")];function fn(t){const A=Math.max(...t.map(i=>i.end)),r=i=>t.filter(o=>o.lane==="task"&&o.kind===i).reduce((o,s)=>o+s.end-s.start,0);return{total:A,running:r("run"),blocked:r("block"),ready:r("ready"),hasTask:t.some(i=>i.lane==="task")}}function xn(t,A){if(t==="warm"&&A.kind==="exit")return"hit";if(t==="cold"&&A.kind==="block")return"disk";if(t==="cold"&&A.kind==="ready")return"ready"}function kn(t){const[A,...r]=t.split(/\r?\n/);if(A.trim().toLowerCase()!=="lane,start_us,end_us,kind,name")throw Error("CSV 首行需要 lane,start_us,end_us,kind,name。可下载样本作参考。");return r.filter(i=>i.trim()).map(i=>{const[o,s,d,j,...x]=i.split(",").map(C=>C.trim());return{lane:o,start:s?Number(s):NaN,end:d?Number(d):NaN,kind:j,name:x.join(",")}})}function jn(t){const A=t.trim();if(!A||A.length>512e3)throw Error("请选择非空且小于 500 KB 的样本。");let r;if(A[0]==="["||A[0]==="{")try{const s=JSON.parse(A);r=Array.isArray(s)?s:s?.spans}catch{throw Error("JSON 格式不正确。请检查引号、逗号和括号。")}else r=kn(A);if(!Array.isArray(r)||r.length<1||r.length>120)throw Error("样本应包含 1 至 120 个时间区间。");const i=r.map((s,d)=>{if(!s||typeof s!="object"||!v.some(([x])=>x===s.lane)||typeof s.kind!="string"||!Object.hasOwn(b,s.kind))throw Error("第 "+(d+1)+" 个区间的轨道或类型不受支持。");if(!Number.isFinite(s.start)||!Number.isFinite(s.end)||s.start<0||s.end<=s.start||s.end>1e9)throw Error("第 "+(d+1)+" 个时间区间无效。请使用从 0 开始的相对微秒数，终点必须大于起点。");if(typeof s.name!="string"||!s.name.trim()||s.name.length>64)throw Error("每个区间需要 1 至 64 个字符的名称。");const j=typeof s.info=="string"&&s.info.trim()?s.info.slice(0,320):"本机导入的时间区间。轨道含义和计时精度以采集方式为准。";return l(s.lane,s.start,s.end,s.kind,s.name.trim(),j)}).sort((s,d)=>s.start-d.start),o={};for(const s of i){if(s.start<(o[s.lane]??0))throw Error(U(s.lane)+" 轨道存在重叠区间。请拆分并发事件后再导入。");o[s.lane]=s.end}return i}const G=[["warm","热缓存"],["cold","冷缓存"]],k=t=>t>0&&t<.001?String(Number((t*1e3).toPrecision(3)))+" ns":on(t,3)+" μs",Z=t=>k(t.end-t.start);function wn(){const[t,A]=p.useState("cold"),[r,i]=p.useState(0),[o,s]=p.useState([]),[d,j]=p.useState(""),[x,C]=p.useState(""),[c,N]=p.useState(1),I=p.useRef(null),O=p.useRef(null),P=sn(),m=t==="warm"?hn:t==="cold"?pn:o,y=fn(m),{total:h}=y,S=h>=1e6?1e6:h>=1e3?1e3:h>=1?1:.001,z=S===1?"μs":S===1e3?"ms":S===1e6?"s":"ns",Y=e=>String(Number((h*e/(c*4*S)).toPrecision(4))),E=e=>100*e/h+"%",u=m[r],F=m.map((e,a)=>[String(a),k(e.start)+" · "+U(e.lane)+" · "+e.name]);function g(e){i(e),ln("trace",[xn(t,m[e])])}function B(e){A(e),i(0),N(1),C("")}function Q(){B("cold")}p.useEffect(()=>{const e=O.current;if(!e)return;const a=e.querySelector(".trace-inner");if(!a)return;function f(V){const R=a.clientWidth*u.start/h,H=e.scrollLeft+e.clientWidth;(c===1||R<e.scrollLeft+2||R+32>H)&&e.scrollTo({left:Math.max(0,R-e.clientWidth*.16),behavior:!V||P?"instant":"smooth"})}f(!0);const w=new ResizeObserver(()=>f(!1));return w.observe(a),()=>w.disconnect()},[u,P,c,h]);async function M(e){try{if(e.size>512e3)throw Error("样本应小于 500 KiB。");const a=jn(await e.text());s(a),j(e.name),B("local"),en.success("已在本机读取 "+a.length+" 个区间")}catch(a){C(a instanceof Error?a.message:"读取失败，请选择 CSV 或 JSON。")}}const L=e=>y.hasTask?k(e):"未采集";return n.jsxs(n.Fragment,{children:[n.jsxs(an,{name:"read() · 事件时间线",reset:Q,children:[n.jsxs("div",{className:"trace-top",children:[n.jsx(dn,{label:"样本",value:t,onChange:B,options:o.length?[...G,["local","本地样本"]]:G}),n.jsxs("button",{className:"kl-link",onClick:()=>I.current?.click(),children:[n.jsx(X,{size:17}),"导入样本"]}),n.jsx("input",{type:"file",hidden:!0,ref:I,accept:".csv,.json,text/csv,application/json",onChange:e=>{const a=e.currentTarget.files?.[0];e.currentTarget.value="",a&&M(a)}})]}),x&&n.jsx("p",{role:"alert",className:"trace-err",children:x}),n.jsx(tn,{items:[["从零到终点",k(h),"blue"],["线程运行",L(y.running),"green"],["线程阻塞",L(y.blocked),"amber"],["就绪排队",L(y.ready),"violet"]]}),m.length>1&&n.jsx(cn,{label:"事件",at:r,last:m.length-1,seek:g,ms:2900,describe:e=>F[e][1],control:t+d}),n.jsxs("div",{className:"wb-panel trace-view",children:[n.jsxs("div",{className:"trace-tools",children:[n.jsx("span",{title:t==="local"?d:void 0,children:t==="local"?d:"教学样本"}),n.jsxs("small",{children:["刻度 · ",z]}),n.jsx("button",{className:"kl-icon","aria-label":"缩小时间线",disabled:c===1,onClick:()=>N(c/2),children:n.jsx(T,{size:18})}),n.jsxs("b",{children:[c,"×"]}),n.jsx("button",{className:"kl-icon","aria-label":"放大时间线",disabled:c>=16,onClick:()=>N(c*2),children:n.jsx(K,{size:18})})]}),n.jsxs("div",{className:"trace-layout",children:[n.jsx("div",{className:"trace-labels",children:v.map(([e,a])=>n.jsx("span",{children:a},e))}),n.jsx("div",{className:"trace-scroll",tabIndex:0,role:"region","aria-label":"时间线轨道",ref:O,onKeyDown:e=>{if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;e.preventDefault();const a=Math.max(0,Math.min(m.length-1,r+(e.key==="ArrowLeft"?-1:1)));g(a),e.currentTarget.querySelector('[data-interval="'+a+'"]')?.focus({preventScroll:!0})},children:n.jsxs("div",{className:"trace-inner",style:{width:100*c+"%"},children:[n.jsx("div",{className:"trace-ticks",children:Array.from({length:c*4+1},(e,a)=>n.jsx("span",{style:{left:100*a/(c*4)+"%"},children:Y(a)},a))}),v.map(([e])=>n.jsxs("div",{className:"trace-lane",style:{backgroundSize:25/c+"% 100%"},children:[!m.some(a=>a.lane===e)&&n.jsx("small",{children:t==="local"?"未采集":"无请求"}),m.map((a,f)=>{if(a.lane!==e)return null;const w=(a.end-a.start)/h;return n.jsx("button",{"data-interval":f,onClick:()=>g(f),"data-tone":b[a.kind][1],style:{left:E(a.start),width:E(a.end-a.start)},"aria-label":U(a.lane)+" · "+a.name+"，"+Z(a),title:a.name+" · "+Z(a),"aria-pressed":f===r,children:n.jsx("span",{children:w*c>.18?a.name:b[a.kind][0]})},f)})]},e)),n.jsx("div",{className:"trace-crossline",style:{left:E(u.start)}})]})})]}),n.jsxs("div",{className:"trace-active","data-tone":b[u.kind][1],children:[n.jsxs("div",{children:[n.jsx("strong",{children:u.name}),n.jsx("b",{children:Z(u)})]}),n.jsxs("small",{children:[U(u.lane),"　",k(u.start)," → ",k(u.end)]}),n.jsx("p",{role:"status",children:u.info})]},t+r)]}),n.jsx(un,{label:"选择时间区间",value:String(r),options:F,onChange:e=>g(+e)}),n.jsx(rn,{children:t==="local"?"只汇总已标注的线程状态区间。没有对应标注时，不推断 CPU 或设备时长。":"按区间起点排序。点选区间或按左右方向键切换事件，比较同一时刻其他轨道的工作。横向重叠的时间不能相加。"})]}),n.jsxs("div",{className:"wb-actions",children:[n.jsxs("a",{href:mn,download:"trace-lab.zip",className:"kl-btn",children:[n.jsx(q,{size:17}),"下载追踪实验包"]}),n.jsxs("button",{className:"kl-link",onClick:()=>W("read-cold.csv",D["cold.csv"],"text/csv"),children:[n.jsx(J,{size:17}),"CSV 样本"]}),n.jsxs("button",{className:"kl-link",onClick:()=>W("read-cold.json",D["cold.json"],"application/json"),children:[n.jsx(J,{size:17}),"JSON 样本"]})]}),n.jsxs("details",{className:"wb-formula",children:[n.jsxs("summary",{children:[n.jsx(_,{size:17}),"怎样导入自己的测量？",n.jsx($,{size:17})]}),n.jsx("p",{children:"解压实验包，按 README 使用 C 或 Python 读取临时文件。程序只测用户态调用时长，输出可直接导入。每个文件最多 500 KiB、120 个区间，仅在本机解析。"}),n.jsxs("code",{children:["lane,start_us,end_us,kind,name",n.jsx("br",{}),"sys,0,16.8,call,read 4096 B"]}),n.jsx("p",{children:"CSV 按上方列序。JSON 可用数组或带 spans 数组的对象。每段包含 lane、start、end、kind、name，可附 info。时间为相对微秒，单一轨道内不能有重叠区间。"}),n.jsxs("p",{children:["轨道标识为 sys、cpu、task 和 io。类型可用 ",Object.keys(b).join("、"),"。线程统计只取 task 轨道上的 run、block、ready。"]}),n.jsxs("a",{className:"kl-textlink",href:"#/lesson/13.3",children:["复习系统调用入口 ",n.jsx(nn,{size:16})]})]}),n.jsx(An,{children:"内置的冷、热缓存时序是人为设计的教学样本，设备与线程活动可能重叠。导入功能读取课程定义的 CSV 和 JSON，不直接解析 ftrace 原文、Perfetto 二进制文件或内核转储。导入的样本不计入内置任务进度。"})]})}export{wn as default};
