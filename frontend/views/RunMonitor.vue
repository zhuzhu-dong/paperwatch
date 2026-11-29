<script setup lang="ts">
import {uiText} from '../i18n'
</script>
<template>
<section id="monitor" hidden><h2>{{ uiText("运行监控") }}</h2>
<button id="live">{{ uiText("实时运行") }}</button><button id="fixture">{{ uiText("固定候选运行") }}</button><button id="stop" :title="uiText('取消当前运行；定时监测按配置继续')">{{ uiText("停止本轮") }}</button>
<div id="estimate" class="note"></div>
<div id="schedule" class="note"></div>
<label>{{ uiText("历史运行") }} <select id="runs"></select></label>
<div id="runProgress"></div><div id="status" aria-live="polite"></div>
<pre id="events"></pre>
<button id="viewBrief" hidden>{{ uiText("阅读简报") }}</button> <a id="brief" hidden download>{{ uiText("下载 Markdown") }}</a>
<div id="deferredPanel"></div>
<div id="historyPanel"></div>
<div id="report"></div>
</section>
</template>
