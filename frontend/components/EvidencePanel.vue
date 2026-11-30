<script setup lang="ts">
import {uiText} from '../i18n'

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
  <dialog ref="panel" class="evidence-panel" :aria-label="uiText('原文证据')">
    <header><h2>{{evidence.title}}</h2><button @click="panel?.close()">{{ uiText("关闭") }}</button></header>
    <blockquote>{{evidence.quote}}</blockquote>
    <a v-if="evidence.url" :href="evidence.url" :target="evidence.url.startsWith('/') ? '_self' : '_blank'" rel="noopener">{{ uiText("打开来源") }}</a>
  </dialog>
</template>
