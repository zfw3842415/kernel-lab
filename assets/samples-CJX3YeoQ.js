import{J as o,c as s,x as a}from"./index-CeaZac6W.js";import{l as i}from"./index-MvKz29L5.js";function r(e){return/^python/i.test(e)?"python":/^(bash|shell)$/i.test(e)?"sh":/^C( |$)/.test(e)?"c":"text"}const l=e=>"kernel-"+e.replaceAll(".","-"),m=e=>"# "+e.id+" · "+e.example.label+`
# `+o+s(e.id,"example")+`

`+e.example.code.trimEnd()+`
`;function d(e){const n=e.example,t="`".repeat(3);return["# "+e.id+"　"+e.title,"","[打开示例]("+o+s(e.id,"example")+") · [Linux "+a.tag+" 源码]("+a.blobs+e.source[0]+"#L"+i[e.id]+")","","## "+n.label,"",n.lang,"",t+r(n.lang),n.code,t,"","## 如何解读","",n.result,"","## 版本说明","",e.now,""].join(`
`)}function u(){if(typeof document<"u"){const e=document.getElementById("sample-archive")?.textContent;if(e)return"data:application/zip;base64,"+e}return"./kernel-examples.zip"}export{r as a,u as b,d as e,m as p,l as s};
