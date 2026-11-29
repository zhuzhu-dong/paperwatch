<script setup lang="ts">
import {nextTick,ref} from 'vue'
const panel=ref<HTMLDialogElement>()
const evidence=ref({title:'',quote:'',url:''})
async function show(title:string,quote:string,url=''){
  evidence.value={title,quote,url}
  await nextTick()
  if (!panel.value?.open) panel.value?.showModal()
}
defineExpose({show})
</script>
<template>
  <dialog ref="panel" class="evidence-panel" aria-label="原文证据">
    <header><h2>{{evidence.title}}</h2><button @click="panel?.close()">关闭</button></header>
    <blockquote>{{evidence.quote}}</blockquote>
    <a v-if="evidence.url" :href="evidence.url" target="_blank" rel="noopener">打开来源</a>
  </dialog>
</template>
