import type {Plugin} from 'vite'

// Resolve the hashed filenames from Rollup. Start loading the current page
// alongside React, without preloading the corpus for a lab, index or PDF.
const routes:Record<string,string>={
  course:'Courses',review:'Courses',book:'Reader',lesson:'Lesson',lab:'Bench',
  practice:'Practice',versions:'Reference',source:'Reference',me:'MyStudy',
}
export function routeHints():Plugin{
  return {
    name:'kernel-lab-route-hints',
    apply:'build',
    transformIndexHtml:{
      order:'post',
      handler(html,{bundle}){
        if(!bundle)return html
        const files=Object.values(bundle).filter(item=>item.type==='chunk')
        function dependencies(file:string,set=new Set<string>()){
          if(!set.has(file)){
            set.add(file)
            const chunk=files.find(f=>f.fileName===file)
            chunk?.imports.forEach(dep=>dependencies(dep,set))
          }
          return set
        }
        const base=dependencies(files.find(f=>f.isEntry)!.fileName)
        const names:string[]=[]
        const manifest:Record<string,number[]>={}
        for(const [route,name] of Object.entries(routes)){
          const page=files.find(f=>f.name===name)
          if(!page)throw Error('Missing route '+name)
          manifest[route]=[...dependencies(page.fileName)].filter(file=>!base.has(file)).map(file=>{
            if(!names.includes(file))names.push(file)
            return names.indexOf(file)
          })
        }
        const script=`(()=>{
          const files=${JSON.stringify(names)},pages=${JSON.stringify(manifest)},seen=new Set();
          function request(){
            const root=document.querySelector('[data-initial-page]');
            if(!root)return;
            const name=location.hash.replace(/^#\\/?/,'').split('/')[0];
            document.documentElement.classList.toggle('inner-route',!!name&&name!=='home'&&name!=='main-content');
            if(!Object.hasOwn(pages,name))return;
            for(const n of pages[name]){
              if(seen.has(n))continue;
              seen.add(n);
              const link=document.createElement('link');
              link.rel='modulepreload'; link.crossOrigin='anonymous'; link.href='./'+files[n];
              document.head.append(link);
            }
          }
          request();
          window.addEventListener('hashchange',request);
          window.addEventListener('kernel-ready',()=>window.removeEventListener('hashchange',request),{once:true});
          const prompt=document.getElementById('kernel-start-late');
          if(prompt){
            const timer=setTimeout(()=>{prompt.hidden=false},9000);
            prompt.querySelector('button').addEventListener('click',()=>location.reload());
            window.addEventListener('kernel-ready',()=>clearTimeout(timer),{once:true});
          }
        })()`
        return {html,tags:[{tag:'script',attrs:{id:'kernel-route-hints'},injectTo:'body',children:script}]}
      },
    },
  }
}
