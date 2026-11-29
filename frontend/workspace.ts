import {uiText} from './i18n'
import {createApp, defineComponent, h, reactive, ref} from 'vue'
import EvidencePanel from "./components/EvidencePanel.vue"
import {createRouter, createWebHistory} from 'vue-router'

import Shell from './WorkspaceShell.vue'
const paths = ['/', '/home', '/login', '/register', '/settings', '/library', '/monitor',
  '/topics/new', '/topics/:topic/edit', '/topics/:topic/overview', '/topics/:topic/monitor',
  '/topics/:topic/library/:tab(papers|notes|qa|meetings)', '/:pathMatch(.*)*']
export const router = createRouter({history:createWebHistory(),
  routes:paths.map(path=>({path,component:Shell}))})
export function detailLink(key:string, id:string|null) {
  const url = new URL(location.href)
  if(id) url.searchParams.set(key,id)
  else {url.searchParams.delete(key); url.searchParams.delete('line')}
  return router.push(url.pathname + url.search)
}
export interface Entry { id:string; title:string; status:string; summary?:string }
export function cards(element:string, onSelect:(id:string)=>void){
  const rows=ref<Entry[]>([])
  const query=ref('')
  createApp(defineComponent({setup:()=>()=>{
    const visible=rows.value.filter(row=>(row.title+' '+(row.summary||'')).toLowerCase().includes(query.value.toLowerCase()))
    const search=element==='docCards'?h('input',{type:'search',placeholder:uiText("搜索当前课题资料"),
      'aria-label':uiText("搜索当前课题资料"),value:query.value,
      onInput:(event:Event)=>{query.value=(event.target as HTMLInputElement).value}}):null
    return h('div',{class:'entry-list'},[search,...visible.map(row=>
      h('button',{class:'entry-card',key:row.id,onClick:()=>onSelect(row.id)},[
        h('strong',row.title),h('small',row.status),row.summary?h('p',row.summary):null
      ])),visible.length?null:h('p',{class:'note'},element==='docCards'?uiText("暂无匹配资料"):uiText("暂无匹配论文"))])
  }})).mount('#'+element)
  return (entries:Entry[])=>{rows.value=entries}
}
const labels:Record<string,string>={completed:uiText("已完成"),running:uiText("处理中"),error:uiText("失败"),cancelled:uiText("已停止"),interrupted:uiText("已中断"),partial:uiText("部分完成"),verified:uiText("已核查"),queued:uiText("排队中")}
export function statusLabel(value:string){return labels[value]||value}
export const progress=reactive({step:0,status:'',phase:'',counts:[] as {status:string,count:number}[]})
const milestones = [uiText("准备中"),uiText("发现论文"),uiText("初筛"),uiText("核查"),uiText("整理简报"),uiText("已完成")]
export function updateStage(stages:string[],status:string){
  for(const stage of stages){
    let step=0
    if (/matrix|compar|brief/.test(stage)) step=4
    else if (/verify|pdf|analy|read|fulltext/.test(stage)) step=3
    else if (/triage|screen/.test(stage)) step=2
    else if (/arxiv|discovery|expand/.test(stage)) step=1
    progress.step=Math.max(progress.step,step)
  }
  if(status==='completed')progress.step=5
}
export function mountProgress(){
 createApp(defineComponent({setup:()=>()=>progress.status?h('div',{class:'run-progress'},[
   h('progress',{value:progress.step,max:5,'aria-label':uiText("本轮阶段进度"),'aria-valuetext':milestones[progress.step]}),
   h('p',{'aria-live':'polite'},[statusLabel(progress.status),progress.phase||milestones[progress.step],
     ...progress.counts.map(c=>statusLabel(c.status)+' '+c.count)].filter(Boolean).join(' · '))
 ]):null})).mount('#runProgress')
}

export function mountEvidence(){
 return createApp(EvidencePanel).mount('#evidencePanel') as unknown as {show:(title:string,quote:string,url?:string)=>void}
}
