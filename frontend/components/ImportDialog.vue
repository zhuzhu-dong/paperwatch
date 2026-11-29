<script setup lang="ts">
import {uiText} from '../i18n'

import {computed,ref} from 'vue'
interface Preview {issues:string[];items:{index:number;record:Record<string,unknown>;errors:string[]}[]}
const props=defineProps<{request:(url:string,method:string,data:unknown)=>Promise<any>; saved:(topic:string,message:string)=>Promise<void>}>()
const dialog=ref<HTMLDialogElement>(),input=ref<HTMLInputElement>()
const topic=ref(''),name=ref(''),budget=ref(''),error=ref(''),preview=ref<Preview>(),selected=ref<number[]>([])
const payload=ref<{filename:string,content:string}>(),busy=ref(false)
const ready=computed(()=>payload.value&&!busy.value&&(!preview.value||selected.value.length))
function reset(){payload.value=undefined;error.value='';preview.value=undefined;selected.value=[]}
function open(id:string,title:string,limit:string){
  reset();topic.value=id;name.value=title;budget.value=limit
  if(input.value)input.value.value=''
  dialog.value?.showModal()
}
async function load(){
  reset()
  const file=input.value?.files?.[0]
  if(!file)return
  try{
    const pdf=/\.pdf$/i.test(file.name)
    if(!/\.(pdf|html?|json|txt|md)$/i.test(file.name))throw Error(uiText("不支持此格式"))
    if(file.size>(pdf?20000000:262144))throw Error(pdf?uiText("PDF 最大 20 MB"):uiText("文本文件最大 256 KiB"))
    const bytes=await file.arrayBuffer()
    const content=pdf?await new Promise<string>((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(String(reader.result).split(',')[1])
      reader.onerror=()=>reject(Error(uiText("PDF 读取失败")))
      reader.readAsDataURL(file)
    }):new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)
    if(!content.trim()||content.includes('\0'))throw Error(uiText("文件必须包含有效文本"))
    const data={filename:file.name,content}
    const rows=/\.json$/i.test(file.name)?await props.request('/api/topics/'+topic.value+'/reading-list/preview','POST',data):undefined
    if(file!==input.value?.files?.[0])return
    preview.value=rows;payload.value=data
  }catch(e){error.value=e instanceof Error?e.message:String(e)}
}
async function save(){
  if(!ready.value)return
  busy.value=true;error.value=''
  try{
    const reading=!!preview.value
    const response=await props.request('/api/topics/'+topic.value+(reading?'/reading-list':'/documents'),'POST',
      {...payload.value,budget:budget.value,...(reading?{selected:selected.value}:{})})
    dialog.value?.close()
    await props.saved(topic.value,reading?uiText("已保存 ")+response.ids.length+uiText(" 个条目"):response.duplicate?uiText("资料已存在"):response.busy?uiText("已保存，正在排队"):uiText("资料已保存"))
  }catch(e){error.value=e instanceof Error?e.message:String(e)}finally{busy.value=false}
}
defineExpose({open})
</script>
<template>
 <dialog ref="dialog" id="importDialog" aria-labelledby="importTitle" @cancel="busy && $event.preventDefault()">
  <h2 id="importTitle">{{ uiText("导入资料") }}</h2><p>{{name}}</p>
  <label>{{ uiText("选择文件（PDF 最大 20 MB，UTF-8 文本最大 256 KiB）") }}
   <input ref="input" id="noteFile" type="file" accept=".md,.txt,.html,.htm,.pdf,.json" :disabled="busy" @change="load">
  </label>
  <div v-if="preview" id="readingPreview">
   <p v-for="issue in preview.issues" :key="issue">{{issue}}</p>
   <label v-for="item in preview.items" :key="item.index">
    <input type="checkbox" v-model="selected" :value="item.index" :disabled="busy||!!item.errors.length">
    {{[item.record.title,item.record.id,item.record.year,item.record.doi,...item.errors].filter(Boolean).join(' · ')}}
   </label>
  </div>
  <pre v-else-if="payload" id="notePreview">{{/\.pdf$/i.test(payload.filename)?payload.filename:payload.content}}</pre>
  <label>{{ uiText("本次导入总分析预算（美元）") }}<input v-model="budget" inputmode="decimal"></label>
  <p>{{ uiText("分析时会将正文与课题研究问题发送给已配置的模型。") }}</p><p role="alert">{{error}}</p>
  <button id="importNote" class="primary" :disabled="!ready" @click="save">{{busy?uiText("保存中…"):preview?uiText("确认导入所选条目"):uiText("导入并分析")}}</button>
  <button :disabled="busy" @click="dialog?.close()">{{ uiText("关闭") }}</button>
 </dialog>
</template>
