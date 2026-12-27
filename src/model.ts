/** Numbers correspond to the 1,700-page digital edition. No printed page offset. */
export type Topic=[id:string, name:string, page:number]
export type Unit={id:string; name:string; page:number;last:number;topics:Topic[]}
export type Chapter={id:string; name:string; page:number; end:number;units:Unit[]}

export type Question=[prompt:string, options:[string,string,string],correct:0|1|2,why:string]
export type TraceStep=[actor:string, value:string, explanation:string]
export type Lesson={
  id:string
  title:string          // 具体、原创、简短，例“EEVDF 怎么选下一个任务”
  lead:string           // 具体问题或预测，从可观察现象入手
  parts:[heading:string,body:string][] // 至少 3 段，正文用反引号标记短代码，允许 \n\n
  details:string[]      // 按 outline 中 topics 顺序，每一项讲清对应知识点及作用，无三级目录时 []
  example:{label:string;lang:string;code:string;result:string} // Shell、C、伪代码、算例等，结果需解释
  now:string            // 当前 Linux 7.4 及原书 2.6.24 的差异或适用边界
  steps:TraceStep[]     // 4–7 步，独立的具象案例，短实体名、短状态值、解释
  questions:Question[] // 每节两道判断或预测题，正确选项索引从 0 开始
  refs:[label:string,url:string][] // 官方文档、man-pages、源码等绝对 HTTPS 链接
  source:[path:string,symbol:string] // Linux v7.4 树内的准确相对路径与该文件内现存且可搜索的标识符或关键词
}
export type SceneProps={id:string}

export type Reading={question:string; stops:[path:string,line:number,token:string,explain:string][]; answer:string}
