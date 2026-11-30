<script setup lang="ts">
import {uiText as t} from '../i18n'
</script>
<template>
<section id="monitor" hidden>
  <header class="section-head"><h2>{{ t("调查进展") }}</h2><div class="actions">
    <button id="live" class="primary">{{ t("开始调查") }}</button><button id="stop" hidden :title="t('取消当前运行；定时监测按配置继续')">{{ t("停止本轮") }}</button>
  </div></header>
  <div class="monitor-schedule"><p id="schedule"></p><button id="stopTracking" hidden>{{ t("停止持续监测") }}</button></div>
  <label class="run-picker">{{ t("查看哪次调查") }}<select id="runs"></select></label>
  <div id="runEmpty" class="empty">{{ t("还没有调查记录。开始调查后，可以在这里查看进展和阅读简报。") }}</div>
  <div id="runProgress"></div><div id="runDecisions" aria-live="polite"></div>
  <div id="unfinishedPapers"></div>
  <div class="actions"><button id="viewBrief" class="primary" hidden>{{ t("阅读简报") }}</button><a id="brief" hidden download>{{ t("下载 Markdown") }}</a></div>
  <div id="report" class="report"></div>
  <details class="fold"><summary>{{ t("历史调查与延期论文") }}</summary><div id="historyPanel"></div><div id="deferredPanel"></div></details>
  <details class="fold"><summary>{{ t("运行明细与技术记录") }}</summary><div id="estimate" class="note"></div><div id="status" class="note"></div><button id="fixture">{{ t("固定候选运行") }}</button><pre id="events"></pre></details>
</section>
</template>
